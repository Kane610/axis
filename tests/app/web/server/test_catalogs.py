"""Test the server's ACAP and firmware catalogs and their writes."""

import asyncio
from io import BytesIO
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.application import operations
from app.application.errors import OperationError, StorageError
from app.application.records import (
    ConnectionSettings,
    DeviceRecord,
)
from app.application.sessions import shared_session
from app.web import server
from app.web.cache import DeviceViewCache
from app.web.server import (
    catalogs as server_catalogs,
    commands as server_commands,
    settings as server_settings,
    uploads as server_uploads,
)

from tests.app.application.helpers import create_archive, create_package
from tests.app.web.helpers import HEADERS, TOKEN, command, connect, offline_request

if TYPE_CHECKING:
    from collections.abc import Callable
    from pathlib import Path
    from typing import Any

    from aiohttp.test_utils import TestClient

    from app.application.storage import DeviceRegistry


async def test_catalog_discards_scans_when_folder_changes(
    registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Retry a scan if settings changed, and report repeated changes."""
    catalog = server_catalogs._AcapCatalog(registry)
    folders = MagicMock(side_effect=["old", "new", "new", "new", "new", "new"])
    monkeypatch.setattr(registry, "web_acap_folder", folders)
    scan = MagicMock(return_value={"packages": [], "errors": []})
    monkeypatch.setattr(server_catalogs, "scan_folder", scan)
    result = await catalog.scan()
    assert result["folder"] == "new"
    assert scan.call_args_list[0].args == ("old",)
    assert scan.call_args_list[1].args == ("new",)

    folders.side_effect = ["one", "two", "three", "four", "five", "six"]
    with pytest.raises(OperationError, match="folder changed during scanning"):
        await catalog.scan()


async def test_catalog_background_reports_settings_failure(
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Log settings errors without terminating periodic catalog scans."""
    catalog = server_catalogs._AcapCatalog(registry)
    scan = AsyncMock(side_effect=StorageError("unavailable"))
    monkeypatch.setattr(catalog, "scan", scan)
    monkeypatch.setattr(
        server_catalogs.asyncio, "sleep", AsyncMock(side_effect=asyncio.CancelledError)
    )
    with pytest.raises(asyncio.CancelledError):
        await catalog.run()
    assert "ACAP catalog could not read server settings" in caplog.text
    scan.assert_awaited_once()


async def test_catalog_cleanup_cancels_pending_scan(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Cancel the shielded scan when the web application shuts down."""
    started = asyncio.Event()
    release = asyncio.Event()

    async def blocked_scan(self: server_catalogs._AcapCatalog) -> dict[str, Any]:
        started.set()
        await release.wait()
        return {"folder": None, "packages": [], "errors": [], "error": ""}

    monkeypatch.setattr(server_catalogs._AcapCatalog, "_scan", blocked_scan)
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765))
    await asyncio.wait_for(started.wait(), 2)
    await client.close()
    assert not release.is_set()


async def test_acap_catalog_command_returns_the_last_scan(client: TestClient) -> None:
    """Read the packages found earlier without asking for a new scan."""
    socket = await connect(client)
    scanned = (await command(socket, type="acap/scan"))["result"]
    assert (await command(socket, type="acap/catalog"))["result"] == scanned
    assert scanned["packages"] == []
    await socket.close()


async def test_catalog_commands_validate_device(registry: DeviceRegistry) -> None:
    """Reject application updates without a valid device identifier."""
    with pytest.raises(ValueError, match=r"^$"):
        await server_commands._execute(
            offline_request(registry, {"type": "device/acap-updates", "device": ""})
        )


def test_catalog_folder_permission_failure(
    registry: DeviceRegistry, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Reject folder settings if its directory cannot be read."""
    monkeypatch.setattr(
        server_catalogs.os, "scandir", MagicMock(side_effect=PermissionError)
    )
    with pytest.raises(OperationError, match="Cannot read ACAP folder"):
        server_settings._configure_server(
            registry,
            {
                "type": "server/configure",
                "interfaces": None,
                "acap_folder": str(tmp_path),
            },
        )


def test_snapshot_rejects_nonregular_growing_and_unreadable_packages(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Snapshot preflight rejects invalid source files and read failures."""
    path = tmp_path / "package.eap"
    path.touch()
    with (
        BytesIO() as snapshot,
        pytest.raises(server_catalogs.PackageError, match="non-empty regular"),
    ):
        server_uploads._snapshot_acap(str(tmp_path), path.name, "a" * 64, snapshot)
    path.write_bytes(b"content")
    with monkeypatch.context() as patch:
        patch.setattr(server_catalogs, "MAX_PACKAGE_SIZE", 4)
        patch.setattr(
            server_catalogs.os,
            "fstat",
            MagicMock(return_value=MagicMock(st_mode=0o100644, st_size=1)),
        )
        with (
            BytesIO() as snapshot,
            pytest.raises(server_catalogs.PackageError, match="exceeds"),
        ):
            server_uploads._snapshot_acap(str(tmp_path), path.name, "a" * 64, snapshot)
    with monkeypatch.context() as patch:
        source = MagicMock()
        source.__enter__.return_value = source
        source.read.side_effect = OSError("private")
        patch.setattr(server_catalogs, "open_package", lambda *_: source)
        patch.setattr(
            server_catalogs.os,
            "fstat",
            MagicMock(return_value=MagicMock(st_mode=0o100644, st_size=1)),
        )
        with (
            BytesIO() as snapshot,
            pytest.raises(
                server_catalogs.PackageError, match="check folder permissions"
            ),
        ):
            server_uploads._snapshot_acap(str(tmp_path), path.name, "a" * 64, snapshot)


async def test_acap_updates_require_auth_confirmation_and_unchanged_file(
    client: TestClient,
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Only hand the reviewed package snapshot to the verified update operation."""
    folder = tmp_path / "acaps"
    folder.mkdir()
    path = folder / "package.eap"
    create_package(path, signed=True)
    registry.update_web_settings(None, str(folder))
    socket = await connect(client)
    result = await command(socket, type="acap/scan")
    digest = result["result"]["packages"][0]["digest"]
    check = AsyncMock(return_value=[])
    monkeypatch.setattr(operations, "application_updates", check)
    assert await command(socket, type="device/acap-updates", device="SERIAL") == {
        "id": 1,
        "result": [],
    }
    assert check.await_args.args[1][0].digest == digest
    update = AsyncMock()
    monkeypatch.setattr(operations, "update_application", update)
    headers = {**HEADERS, "X-Axis-Token": TOKEN}
    body = {
        "device": "SERIAL",
        "filename": path.name,
        "digest": digest,
        "version": "1.0.0",
        "status": "Running",
        "vendor": "Vendor",
        "confirmed": True,
        "warnings": ["Vendor differs from the installed application."],
    }
    response = await client.post("/api/application-update", json=body, headers=HEADERS)
    assert response.status == 403
    response = await client.post(
        "/api/application-update", json={**body, "confirmed": False}, headers=headers
    )
    assert response.status == 400
    response = await client.post(
        "/api/application-update", json={**body, "warnings": "ignored"}, headers=headers
    )
    assert response.status == 400
    response = await client.post(
        "/api/application-update",
        json={**body, "filename": "../package.eap"},
        headers=headers,
    )
    assert response.status == 400
    update.assert_not_awaited()
    response = await client.post("/api/application-update", json=body, headers=headers)
    assert response.status == 200
    assert update.await_args.args[0].serial == "SERIAL"
    assert update.await_args.args[2].digest == digest
    assert update.await_args.kwargs["reviewed_warnings"] == (
        "Vendor differs from the installed application.",
    )
    assert update.await_args.kwargs["reviewed_vendor"] == "Vendor"
    response = await client.post(
        "/api/application-update", json={**body, "version": ""}, headers=headers
    )
    assert response.status == 200
    assert update.await_args.args[3] == ""
    update.side_effect = OperationError(
        "Installation outcome is unknown. Check applications before trying again.",
        outcome_unknown=True,
    )
    response = await client.post("/api/application-update", json=body, headers=headers)
    assert response.status == 400
    assert (await response.json())["error"]["outcome_unknown"] is True
    assert update.await_count == 3
    update.side_effect = OperationError(
        "Vendor ID mismatch.", outcome_unknown=True, device_code=27
    )
    response = await client.post("/api/application-update", json=body, headers=headers)
    assert (await response.json())["error"]["device_code"] == 27
    replace_app = AsyncMock()
    monkeypatch.setattr(operations, "replace_catalog_application", replace_app)
    replace_body = {**body, "remove": True, "install_warnings": []}
    response = await client.post(
        "/api/application-replace",
        json={**replace_body, "remove": "yes"},
        headers=headers,
    )
    assert response.status == 400
    replace_app.assert_not_awaited()
    response = await client.post(
        "/api/application-replace", json=replace_body, headers=headers
    )
    assert response.status == 200
    assert replace_app.await_args.kwargs["remove"] is True
    assert replace_app.await_args.kwargs["reviewed_install_warnings"] == ()
    create_package(path)
    response = await client.post("/api/application-update", json=body, headers=headers)
    assert response.status == 400
    assert "changed" in (await response.json())["error"]["message"]
    assert update.await_count == 4
    response = await client.post(
        "/api/application-replace", json=replace_body, headers=headers
    )
    assert response.status == 400
    assert replace_app.await_count == 1
    await socket.close()


async def test_firmware_catalog_upgrade_uses_reviewed_snapshot(
    client: TestClient,
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Require confirmation and unchanged bytes before the device operation."""
    path = tmp_path / "P_1_2.bin"
    path.write_bytes(b"firmware")
    saved = registry.resolve("SERIAL")
    saved.model = "P"
    registry.upsert(saved)
    socket = await connect(client)
    result = await command(
        socket, type="server/configure", firmware_folder=str(tmp_path)
    )
    assert result["result"]["firmware_folder"] == str(tmp_path)
    result = await command(socket, type="firmware/scan")
    image = result["result"]["images"][0]
    assert result["result"]["matches"]["SERIAL"][0]["reason"] == "filename"
    body = {
        "device": "SERIAL",
        "filename": path.name,
        "digest": image["digest"],
        "confirmed": True,
        "options": {
            "previous": {},
            "factory_default_mode": "none",
            "auto_commit": "default",
            "auto_rollback": "default",
        },
    }
    upgrade = AsyncMock()
    monkeypatch.setattr(operations, "upgrade_firmware", upgrade)
    headers = {**HEADERS, "X-Axis-Token": TOKEN}
    response = await client.post(
        "/api/firmware-catalog-upgrade", json=body, headers=HEADERS
    )
    assert response.status == 403
    response = await client.post(
        "/api/firmware-catalog-upgrade",
        json={**body, "confirmed": False},
        headers=headers,
    )
    assert response.status == 400
    response = await client.post(
        "/api/firmware-catalog-upgrade", json=body, headers=headers
    )
    assert response.status == 200
    assert upgrade.await_args.kwargs["reviewed_image"].digest == image["digest"]
    path.write_bytes(b"changed")
    response = await client.post(
        "/api/firmware-catalog-upgrade", json=body, headers=headers
    )
    assert response.status == 400
    assert "changed" in (await response.json())["error"]["message"]
    assert upgrade.await_count == 1
    await socket.close()


async def test_firmware_catalog_handles_changed_folder_and_scan_errors(
    registry: DeviceRegistry, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Report inaccessible folders and avoid caching results for changed settings."""
    catalog = server_catalogs._FirmwareCatalog(registry)
    registry.update_web_settings(
        None,
        None,
        firmware_folder=str(tmp_path / "missing"),
        update_firmware_folder=True,
    )
    assert "Cannot read" in (await catalog.read())["error"]
    assert "Cannot read" in (await catalog.read())["error"]
    monkeypatch.setattr(
        registry,
        "web_firmware_folder",
        MagicMock(side_effect=["a", "b", "c", "d", "e", "f"]),
    )
    with pytest.raises(OperationError, match="changed during scanning"):
        await catalog.scan()
    assert not catalog.initialized


async def test_firmware_catalog_wire_response(
    client: TestClient, wire_results: dict[str, object]
) -> None:
    """Keep the empty catalog response aligned with the shared wire fixture."""
    socket = await connect(client)
    assert (await command(socket, type="firmware/catalog"))["result"] == wire_results[
        "firmware/catalog"
    ]
    await socket.close()


async def test_parking_a_device_is_reported_with_the_catalog(
    client: TestClient, registry: DeviceRegistry
) -> None:
    """Park a device's notice at a version, report it, and unpark it."""
    socket = await connect(client)
    parked = await command(
        socket, type="firmware/park", device="SERIAL", version="13.0.123"
    )
    assert parked["result"]["devices"]["SERIAL"]["parked"] == "13.0.123"
    assert registry.web_firmware_parked() == {"SERIAL": "13.0.123"}
    unparked = await command(socket, type="firmware/park", device="SERIAL", version="")
    assert unparked["result"]["devices"]["SERIAL"]["parked"] == ""
    assert registry.web_firmware_parked() == {}
    for fields in [
        {"version": "13.0"},
        {"device": "", "version": "13.0"},
        {"device": "SERIAL"},
        {"device": "SERIAL", "version": 13},
    ]:
        assert "error" in await command(socket, type="firmware/park", **fields)
    await socket.close()


async def test_firmware_catalog_filters_known_hardware_mismatches(
    client: TestClient,
    registry: DeviceRegistry,
    tmp_path: Path,
    wire_results: dict[str, object],
) -> None:
    """Use cached hardware IDs to avoid showing a known conflicting image."""
    for hardware in ("ABC", "DEF"):
        create_archive(
            tmp_path / f"{hardware}.bin",
            "w:gz",
            {"Release": "1.2", "Products": [{"ProdNbr": "M1", "HardwareID": hardware}]},
        )
    registry.update_web_settings(
        None, None, firmware_folder=str(tmp_path), update_firmware_folder=True
    )
    information = dict(wire_results["device/health"]["device_information"])
    information["serial_number"] = "SERIAL"
    information["hardware_id"] = "ABC"
    DeviceViewCache(registry.path).write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "product": "Camera",
            "model": "M1",
            "firmware_version": "1.0",
            "observed_at": "2026-01-01T00:00:00+00:00",
            "device_information": information,
        },
        1,
    )
    socket = await connect(client)
    result = (await command(socket, type="firmware/scan"))["result"]
    assert [item["image"]["filename"] for item in result["matches"]["SERIAL"]] == [
        "ABC.bin"
    ]
    await socket.close()


async def test_firmware_catalog_filters_versions_and_labels_unknown(
    client: TestClient, registry: DeviceRegistry, tmp_path: Path
) -> None:
    """Offer newer, older and unorderable images, never the installed version.

    Older images are for a reviewed downgrade and never join a batch update.
    """
    for filename, version in (
        ("old.bin", "12.9"),
        ("equal.bin", "12.10.0"),
        ("new.bin", "12.11"),
    ):
        create_archive(
            tmp_path / filename,
            "w:gz",
            {"Release": version, "Products": [{"ProdNbr": "M1", "HardwareID": "ABC"}]},
        )
    registry.update_web_settings(
        None, None, firmware_folder=str(tmp_path), update_firmware_folder=True
    )
    registry.upsert(
        DeviceRecord("S2", ConnectionSettings("camera2", "u", "p"), model="M1")
    )
    cache = DeviceViewCache(registry.path)
    cache.write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "product": "Camera",
            "model": "M1",
            "firmware_version": "12.10",
            "observed_at": "2026-01-01T00:00:00+00:00",
        },
        1,
    )
    cache.invalidate_device("SERIAL")
    socket = await connect(client)
    result = (await command(socket, type="firmware/scan"))["result"]
    assert {
        item["image"]["filename"]: item["comparison"]
        for item in result["matches"]["SERIAL"]
    } == {"new.bin": "newer", "old.bin": "older"}
    older = next(
        item["image"]
        for item in result["matches"]["SERIAL"]
        if item["comparison"] == "older"
    )
    refused = await command(
        socket,
        type="firmware/updates-start",
        confirmed=True,
        concurrency=1,
        devices=[
            {
                "device": "SERIAL",
                "filename": older["filename"],
                "digest": older["digest"],
                "previous": {"active_firmware_version": "12.10"},
            }
        ],
    )
    assert "error" in refused
    assert {
        item["image"]["filename"]: item["comparison"]
        for item in result["matches"]["S2"]
    } == {"old.bin": "unknown", "equal.bin": "unknown", "new.bin": "unknown"}
    assert result["devices"]["SERIAL"]["firmware_version"] == "12.10"
    await socket.close()


async def test_firmware_catalog_stops_pending_scan_on_shutdown(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Cancel a still-running scan when the web application shuts down."""
    started = asyncio.Event()
    stopped = asyncio.Event()

    async def hold(_catalog: server_catalogs._FirmwareCatalog) -> dict[str, Any]:
        started.set()
        try:
            await asyncio.Event().wait()
        finally:
            stopped.set()
        return {}

    monkeypatch.setattr(server_catalogs._FirmwareCatalog, "_scan", hold)
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765))
    await asyncio.wait_for(started.wait(), 2)
    await client.close()
    assert stopped.is_set()


async def test_firmware_catalog_background_reports_storage_failure(
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """An invalid registry does not silently stop background scanning."""
    catalog = server_catalogs._FirmwareCatalog(registry)
    monkeypatch.setattr(
        catalog, "scan", AsyncMock(side_effect=StorageError("bad settings"))
    )
    task = asyncio.create_task(catalog.run())
    await asyncio.sleep(0)
    task.cancel()
    await asyncio.gather(task, return_exceptions=True)
    assert "could not read server settings" in caplog.text


def test_firmware_snapshot_limits_and_errors(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Reject invalid or growing files and report snapshot I/O errors."""
    path = tmp_path / "P_1_2.bin"
    path.write_bytes(b"123")
    with path.open("rb") as source:
        image = server_catalogs.inspect_image(source, path.name)
    path.write_bytes(b"")
    with (
        BytesIO() as snapshot,
        pytest.raises(server_catalogs.FirmwareCatalogError, match="non-empty"),
    ):
        server_uploads._snapshot_firmware(
            str(tmp_path), path.name, image.digest, snapshot
        )
    path.write_bytes(b"123")
    monkeypatch.setattr(server_catalogs, "MAX_IMAGE_SIZE", 2)
    monkeypatch.setattr(
        server_catalogs.os,
        "fstat",
        MagicMock(return_value=MagicMock(st_mode=0o100644, st_size=1)),
    )
    with (
        BytesIO() as snapshot,
        pytest.raises(server_catalogs.FirmwareCatalogError, match="exceeds"),
    ):
        server_uploads._snapshot_firmware(
            str(tmp_path), path.name, image.digest, snapshot
        )
    monkeypatch.setattr(
        server_catalogs, "open_image", MagicMock(side_effect=OSError("private path"))
    )
    with (
        BytesIO() as snapshot,
        pytest.raises(
            server_catalogs.FirmwareCatalogError, match="check folder permissions"
        ),
    ):
        server_uploads._snapshot_firmware(
            str(tmp_path), path.name, image.digest, snapshot
        )


async def test_catalog_firmware_write_failures_and_exclusivity(
    client: TestClient,
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Reject missing folders, changed settings, concurrent writes and uncertain results."""
    path = tmp_path / "P_1_2.bin"
    path.write_bytes(b"firmware")
    with path.open("rb") as source:
        image = server_catalogs.inspect_image(source, path.name)
    body = {
        "device": "SERIAL",
        "filename": path.name,
        "digest": image.digest,
        "confirmed": True,
        "options": {
            "previous": {},
            "factory_default_mode": "none",
            "auto_commit": "default",
            "auto_rollback": "default",
        },
    }
    headers = {**HEADERS, "X-Axis-Token": TOKEN}
    endpoint = "/api/firmware-catalog-upgrade"
    response = await client.post(endpoint, json=[], headers=headers)
    assert response.status == 400
    response = await client.post(endpoint, json=body, headers=headers)
    assert "No firmware folder" in (await response.json())["error"]["message"]
    registry.update_web_settings(
        None, None, firmware_folder=str(tmp_path), update_firmware_folder=True
    )
    original = server_uploads._snapshot_firmware

    def snapshot(*args: Any) -> Any:
        result = original(*args)
        registry.update_web_settings(
            None, None, firmware_folder=None, update_firmware_folder=True
        )
        return result

    monkeypatch.setattr(server_uploads, "_snapshot_firmware", snapshot)
    response = await client.post(endpoint, json=body, headers=headers)
    assert "folder changed" in (await response.json())["error"]["message"]
    registry.update_web_settings(
        None, None, firmware_folder=str(tmp_path), update_firmware_folder=True
    )
    monkeypatch.setattr(server_uploads, "_snapshot_firmware", original)
    started, release = asyncio.Event(), asyncio.Event()

    async def hold(*args: object, **kwargs: object) -> None:
        started.set()
        await release.wait()
        msg = "Outcome unknown."
        raise OperationError(msg, outcome_unknown=True)

    monkeypatch.setattr(operations, "upgrade_firmware", hold)
    first = asyncio.create_task(client.post(endpoint, json=body, headers=headers))
    try:
        await asyncio.wait_for(started.wait(), 2)
        response = await client.post(endpoint, json=body, headers=headers)
        assert response.status == 409
    finally:
        release.set()
        response = await first
    assert (await response.json())["error"]["outcome_unknown"] is True
    monkeypatch.setattr(
        server_uploads,
        "_snapshot_firmware",
        MagicMock(side_effect=OSError("private path")),
    )
    response = await client.post(endpoint, json=body, headers=headers)
    assert (await response.json())["error"][
        "message"
    ] == "Cannot prepare firmware for upload."


async def test_catalog_write_validates_requests_and_serializes_uploads(
    client: TestClient,
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Reject malformed requests, missing folders, and concurrent uploads."""
    headers = {**HEADERS, "X-Axis-Token": TOKEN}
    body = {
        "device": "SERIAL",
        "filename": "package.eap",
        "digest": "a" * 64,
        "version": "1.0",
        "status": "Running",
        "vendor": "Vendor",
        "warnings": [],
        "confirmed": True,
    }
    response = await client.post("/api/application-update", json=[], headers=headers)
    assert response.status == 400
    response = await client.post(
        "/api/application-update", json={**body, "status": ""}, headers=headers
    )
    assert response.status == 400
    response = await client.post("/api/application-update", json=body, headers=headers)
    assert "No ACAP folder" in (await response.json())["error"]["message"]

    folder = tmp_path / "acaps"
    folder.mkdir()
    path = folder / "package.eap"
    create_package(path, signed=True)
    registry.update_web_settings(None, str(folder))
    with path.open("rb") as package:
        body["digest"] = server_catalogs.inspect_package(package, path.name).digest
    started = asyncio.Event()
    release = asyncio.Event()

    async def hold_update(*args: object, **kwargs: object) -> None:
        started.set()
        await release.wait()

    monkeypatch.setattr(operations, "update_application", hold_update)
    first = asyncio.create_task(
        client.post("/api/application-update", json=body, headers=headers)
    )
    try:
        await asyncio.wait_for(started.wait(), 2)
        response = await client.post(
            "/api/application-update", json=body, headers=headers
        )
        assert response.status == 409
        assert "upload is in progress" in (await response.json())["error"]["message"]
    finally:
        release.set()
        response = await first
        assert response.status == 200


async def test_catalog_write_rejects_folder_change_during_snapshot(
    client: TestClient,
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Do not perform writes if the catalog folder changes after snapshotting."""
    folder = tmp_path / "acaps"
    folder.mkdir()
    path = folder / "package.eap"
    create_package(path, signed=True)
    registry.update_web_settings(None, str(folder))
    with path.open("rb") as package:
        digest = server_catalogs.inspect_package(package, path.name).digest
    original = server_uploads._snapshot_acap

    def snapshot(*args: Any) -> Any:
        package = original(*args)
        registry.update_web_settings(None, None)
        return package

    monkeypatch.setattr(server_uploads, "_snapshot_acap", snapshot)
    install = AsyncMock()
    monkeypatch.setattr(operations, "install_catalog_application", install)
    response = await client.post(
        "/api/application-catalog-install",
        json={
            "device": "SERIAL",
            "filename": path.name,
            "digest": digest,
            "warnings": [],
            "confirmed": True,
        },
        headers={**HEADERS, "X-Axis-Token": TOKEN},
    )
    assert response.status == 400
    assert "folder changed" in (await response.json())["error"]["message"]
    install.assert_not_awaited()


async def test_acap_scan_reports_folder_failure(
    client: TestClient, registry: DeviceRegistry, tmp_path: Path
) -> None:
    """Expose a disappeared folder rather than reporting an empty catalog."""
    registry.update_web_settings(None, str(tmp_path / "missing"))
    socket = await connect(client)
    result = await command(socket, type="acap/scan")
    assert "Cannot read ACAP folder" in result["result"]["error"]
    result = await command(socket, type="device/acap-updates", device="SERIAL")
    assert result["error"]["code"] == "validation"
    # The server's folder is at fault, so there is no device request to look at.
    assert "Device requests" not in result["error"]["message"]
    await socket.close()


@pytest.mark.parametrize(
    ("name", "operation"),
    [
        ("device/acap-updates", "application_updates"),
        ("device/acap-install-candidates", "application_install_candidates"),
    ],
)
async def test_package_comparisons_share_device_connections(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, name: str, operation: str
) -> None:
    """Keep the device connection open for the next read, like other device views."""
    sessions = []

    async def compare(*_args: object) -> list[object]:
        sessions.append(shared_session(False))
        return []

    monkeypatch.setattr(operations, operation, compare)
    socket = await connect(client)
    for _ in range(2):
        assert (await command(socket, type=name, device="SERIAL"))["result"] == []
    assert sessions[0] is not None
    assert sessions[0] is sessions[1]
    await socket.close()


async def test_catalog_install_uses_reviewed_snapshot_and_confirmation(
    client: TestClient,
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Require authentication, confirmation, and an unchanged package for catalog installs."""
    folder = tmp_path / "acaps"
    folder.mkdir()
    path = folder / "package.eap"
    create_package(path, signed=True)
    registry.update_web_settings(None, str(folder))
    socket = await connect(client)
    digest = (await command(socket, type="acap/scan"))["result"]["packages"][0][
        "digest"
    ]
    check = AsyncMock(return_value=[])
    monkeypatch.setattr(operations, "application_install_candidates", check)
    assert (
        await command(socket, type="device/acap-install-candidates", device="SERIAL")
    )["result"] == []
    assert check.await_args.args[1][0].digest == digest
    install = AsyncMock()
    monkeypatch.setattr(operations, "install_catalog_application", install)
    body = {
        "device": "SERIAL",
        "filename": path.name,
        "digest": digest,
        "confirmed": True,
        "warnings": ["AXIS OS compatibility is unknown."],
    }
    headers = {**HEADERS, "X-Axis-Token": TOKEN}
    response = await client.post(
        "/api/application-catalog-install", json=body, headers=HEADERS
    )
    assert response.status == 403
    response = await client.post(
        "/api/application-catalog-install",
        json={**body, "confirmed": False},
        headers=headers,
    )
    assert response.status == 400
    install.assert_not_awaited()
    response = await client.post(
        "/api/application-catalog-install", json=body, headers=headers
    )
    assert response.status == 200
    assert install.await_args.args[2].digest == digest
    assert install.await_args.kwargs["reviewed_warnings"] == (
        "AXIS OS compatibility is unknown.",
    )
    create_package(path)
    response = await client.post(
        "/api/application-catalog-install", json=body, headers=headers
    )
    assert response.status == 400
    assert "changed" in (await response.json())["error"]["message"]
    install.assert_awaited_once()
    await socket.close()
