"""Test listing the applications on all saved devices, and reading them again."""

import asyncio
from datetime import UTC, datetime
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.application import operations
from app.application.concurrency import DEVICES_AT_ONCE
from app.application.errors import ErrorKind, OperationError, StorageError
from app.application.records import ConnectionSettings, DeviceRecord, HealthSnapshot
from app.web.cache import DeviceViewCache

from tests.app.application.helpers import create_package
from tests.app.web.helpers import command, connect

if TYPE_CHECKING:
    from pathlib import Path
    from typing import Any

    from aiohttp import ClientWebSocketResponse
    from aiohttp.test_utils import TestClient

    from app.application.storage import DeviceRegistry

READ_AT = 1796670000000


def application(version: str) -> dict[str, object]:
    """Describe the application that ``create_package`` builds a package for."""
    return {
        "name": "example",
        "nice_name": "Example",
        "status": "Running",
        "version": version,
        "signature_status": None,
    }


def health(record: DeviceRecord, serial: str | None = None) -> HealthSnapshot:
    """Describe a device that suits the package from ``create_package``."""
    names = (
        "brand build_date firmware_version hardware_id product_full_name "
        "product_number product_short_name product_type product_variant "
        "serial_number soc soc_serial_number web_url"
    )
    return HealthSnapshot(
        "12.10",
        "M1",
        datetime(2026, 1, 1, tzinfo=UTC),
        "Camera",
        serial or record.serial,
        record.summary(),
        dict.fromkeys(names.split(), "") | {"architecture": "armv7hf"},
    )


@pytest.fixture
def packages(registry: DeviceRegistry, tmp_path: Path) -> Path:
    """Choose an ACAP folder with version 2.0.0 of the application."""
    folder = tmp_path / "packages"
    folder.mkdir()
    create_package(folder / "example.eap", signed=True)
    registry.update_web_settings(None, str(folder))
    return folder


async def finished(socket: ClientWebSocketResponse) -> dict[str, Any]:
    """Wait until a check has read every device, and return the list."""
    async with asyncio.timeout(5):
        while True:
            answer = await command(socket, type="applications/overview")
            if not answer["result"]["remaining"]:
                return answer["result"]
            await asyncio.sleep(0.01)


async def test_lists_saved_applications_without_contacting_devices(
    client: TestClient,
    registry: DeviceRegistry,
    packages: Path,
    wire_results: dict[str, Any],
) -> None:
    """Compare what was last read with the folder, as the shared fixture shows."""
    registry.upsert(
        DeviceRecord("UNREAD", ConnectionSettings("other.local", "root", "secret"))
    )
    cache = DeviceViewCache(registry.path)
    record = registry.resolve("SERIAL")
    details = operations.normalize_payload(health(record))
    cache.write_view("SERIAL", "health", details, READ_AT)
    cache.write_view("SERIAL", "applications", [application("1.0.0")], READ_AT)
    socket = await connect(client)
    result = (await command(socket, type="applications/overview"))["result"]
    assert result.pop("folder") == str(packages)
    expected = dict(wire_results["applications/overview"])
    assert expected.pop("folder")
    assert result == expected
    await socket.close()


async def test_the_saved_vendor_decides_which_package_is_taken_by_default(
    client: TestClient, registry: DeviceRegistry, packages: Path
) -> None:
    """Leave another vendor's package to the reader, when the vendor is known."""
    cache = DeviceViewCache(registry.path)
    details = operations.normalize_payload(health(registry.resolve("SERIAL")))
    cache.write_view("SERIAL", "health", details, READ_AT)
    socket = await connect(client)
    offered = []
    for vendor in ({}, {"vendor": "Vendor"}, {"vendor": "Other"}):
        saved = [application("1.0.0") | vendor]
        cache.write_view("SERIAL", "applications", saved, READ_AT)
        listed = (await command(socket, type="applications/overview"))["result"]
        [row] = listed["applications"]
        [choice] = row["choices"]
        assert (choice["filename"], choice["version"]) == ("example.eap", "2.0.0")
        offered.append((row["update"], choice["caution"]))
    assert offered == [
        ("2.0.0", ""),
        ("2.0.0", ""),
        ("", "Version 2.0.0 is from another vendor, Vendor."),
    ]
    await socket.close()


async def test_a_check_reads_all_devices_a_few_at_a_time(
    client: TestClient,
    registry: DeviceRegistry,
    packages: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Count down while devices are read, and use packages added since the scan."""
    for index in range(5):
        registry.upsert(
            DeviceRecord(f"S{index}", ConnectionSettings(f"camera{index}", "u", "p"))
        )
    busy, release = asyncio.Event(), asyncio.Event()
    running = most = 0

    async def read(record: DeviceRecord) -> HealthSnapshot:
        nonlocal running, most
        running += 1
        most = max(most, running)
        if running == DEVICES_AT_ONCE:
            busy.set()
        await release.wait()
        running -= 1
        return health(record)

    listed = AsyncMock(return_value=[application("2.0.0")])
    monkeypatch.setattr(operations, "read_health", read)
    monkeypatch.setattr(operations, "list_applications", listed)
    socket = await connect(client)
    assert (await command(socket, type="acap/catalog"))["result"]["packages"]
    create_package(
        packages / "newer.eap",
        {
            "appName": "example",
            "friendlyName": "Example",
            "version": "3.0.0",
            "architecture": "armv7hf",
            "vendor": "Vendor",
            "vendorId": "0123456789",
            "compatibleOsVersions": [{"min": "12.0", "max": "13"}],
        },
        signed=True,
    )
    started = (await command(socket, type="applications/check"))["result"]
    assert started["remaining"] == 6
    assert started["applications"] == []
    # Asking again joins the check in progress.
    again = (await command(socket, type="applications/check"))["result"]
    assert again["remaining"] == 6
    await asyncio.wait_for(busy.wait(), 2)
    release.set()
    result = await finished(socket)
    assert most == DEVICES_AT_ONCE
    assert listed.await_count == 6
    assert {row["device"]: row["update"] for row in result["applications"]} == (
        dict.fromkeys(["SERIAL", *(f"S{index}" for index in range(5))], "3.0.0")
    )
    assert all(device["read_at"] for device in result["devices"].values())
    await socket.close()


async def test_a_check_of_one_device_leaves_the_others(
    client: TestClient, registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Read a device that may have changed, also while another one is read."""
    registry.upsert(
        DeviceRecord("SECOND", ConnectionSettings("second.local", "root", "secret"))
    )
    started, release = asyncio.Event(), asyncio.Event()
    calls = []

    async def read(record: DeviceRecord) -> HealthSnapshot:
        calls.append(record.serial)
        started.set()
        await release.wait()
        return health(record)

    scan = AsyncMock(return_value={})
    monkeypatch.setattr(operations, "read_health", read)
    monkeypatch.setattr(
        operations, "list_applications", AsyncMock(return_value=[application("1.0.0")])
    )
    socket = await connect(client)
    await command(socket, type="acap/catalog")
    monkeypatch.setattr("app.web.server.catalogs._AcapCatalog.scan", scan)
    answer = await command(socket, type="applications/check", device="SECOND")
    assert answer["result"]["remaining"] == 1
    await asyncio.wait_for(started.wait(), 2)
    # Asked for twice, it is read once more; then all devices are asked for.
    for _ in range(2):
        answer = await command(socket, type="applications/check", device="SECOND")
        assert answer["result"]["remaining"] == 2
    answer = await command(socket, type="applications/check")
    assert answer["result"]["remaining"] == 3
    release.set()
    result = await finished(socket)
    assert sorted(calls) == ["SECOND", "SECOND", "SERIAL"]
    assert {row["device"] for row in result["applications"]} == {"SECOND", "SERIAL"}
    scan.assert_not_awaited()

    # Finished, the next one starts anew and reads only what is named.
    calls.clear()
    await command(socket, type="applications/check", device="Front")
    await finished(socket)
    assert calls == ["SERIAL"]
    answer = await command(socket, type="applications/check", device="MISSING")
    assert "error" in answer
    await socket.close()


@pytest.mark.parametrize(
    ("failure", "error", "supported"),
    [
        (
            OperationError("Refused.", kind=ErrorKind.AUTHENTICATION),
            "Refused. Check the username and password for this device.",
            True,
        ),
        (
            OperationError("No applications.", kind=ErrorKind.UNSUPPORTED),
            "No applications.",
            False,
        ),
        (
            TimeoutError(),
            "The device did not respond in time. Check its connection and try again.",
            True,
        ),
    ],
)
async def test_a_device_that_cannot_be_read_says_why(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    failure: Exception,
    error: str,
    supported: bool,
) -> None:
    """Show the reason until the device is read, also when a browser opens it."""
    listed = AsyncMock(side_effect=failure)
    monkeypatch.setattr(operations, "read_health", AsyncMock(side_effect=health))
    monkeypatch.setattr(operations, "list_applications", listed)
    socket = await connect(client)
    await command(socket, type="applications/check")
    result = await finished(socket)
    assert result["devices"]["SERIAL"] == {
        "read_at": None,
        "error": error,
        "supported": supported,
    }
    assert result["folder"] is None
    listed.side_effect = None
    listed.return_value = [application("1.0.0")]
    await asyncio.sleep(0.002)  # A later millisecond than the failure.
    await command(socket, type="device/applications", device="SERIAL")
    result = (await command(socket, type="applications/overview"))["result"]
    assert result["devices"]["SERIAL"]["error"] == ""
    assert result["devices"]["SERIAL"]["supported"] is True
    assert result["applications"][0]["version"] == "1.0.0"
    await socket.close()


async def test_a_check_refuses_another_device_and_reports_a_full_disk(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Never list another device's applications, or claim to have saved them."""
    monkeypatch.setattr(
        operations,
        "read_health",
        AsyncMock(side_effect=lambda record: health(record, "ANOTHER")),
    )
    monkeypatch.setattr(
        operations, "list_applications", AsyncMock(return_value=[application("1.0.0")])
    )
    socket = await connect(client)
    await command(socket, type="applications/check")
    result = await finished(socket)
    assert "identity differs" in result["devices"]["SERIAL"]["error"]
    assert result["applications"] == []

    monkeypatch.setattr(operations, "read_health", AsyncMock(side_effect=health))
    monkeypatch.setattr(
        DeviceViewCache, "write_view", MagicMock(side_effect=StorageError("Full."))
    )
    await command(socket, type="applications/check")
    result = await finished(socket)
    assert "may not survive" in result["devices"]["SERIAL"]["error"]
    await socket.close()


async def test_a_folder_that_cannot_be_read_still_lists_applications(
    client: TestClient,
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Say what is wrong with the folder beside what the devices have."""
    registry.update_web_settings(None, str(tmp_path / "missing"))
    monkeypatch.setattr(operations, "read_health", AsyncMock(side_effect=health))
    monkeypatch.setattr(
        operations, "list_applications", AsyncMock(return_value=[application("1.0.0")])
    )
    socket = await connect(client)
    await command(socket, type="applications/check")
    result = await finished(socket)
    assert "Cannot read ACAP folder" in result["error"]
    assert result["packages"] == {}
    assert [row["update"] for row in result["applications"]] == [""]
    await socket.close()


async def test_clearing_saved_data_stops_a_check(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Nothing is saved again after the user cleared the saved data."""
    started, release = asyncio.Event(), asyncio.Event()

    async def read(record: DeviceRecord) -> HealthSnapshot:
        started.set()
        await release.wait()
        return health(record)

    monkeypatch.setattr(operations, "read_health", read)
    socket = await connect(client)
    await command(socket, type="applications/check")
    await asyncio.wait_for(started.wait(), 2)
    await command(socket, type="server/cache-clear", confirmed=True)
    release.set()
    result = (await command(socket, type="applications/overview"))["result"]
    assert result["remaining"] == 0
    assert result["devices"] == {
        "SERIAL": {"read_at": None, "error": "", "supported": True}
    }
    await socket.close()


async def test_a_check_survives_a_failed_folder_scan(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Read the devices even when the server's settings cannot be read."""
    monkeypatch.setattr(operations, "read_health", AsyncMock(side_effect=health))
    monkeypatch.setattr(
        operations, "list_applications", AsyncMock(return_value=[application("1.0.0")])
    )
    socket = await connect(client)
    await command(socket, type="acap/catalog")
    monkeypatch.setattr(
        "app.web.server.catalogs._AcapCatalog.scan",
        AsyncMock(side_effect=StorageError("unavailable")),
    )
    await command(socket, type="applications/check")
    result = await finished(socket)
    assert len(result["applications"]) == 1
    assert "Could not scan the ACAP folder: unavailable" in caplog.text
    await socket.close()
