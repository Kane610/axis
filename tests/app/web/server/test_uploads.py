"""Test application, license, and firmware uploads."""

import asyncio
from io import BytesIO
import json
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock
from urllib.parse import quote

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError, StorageError
from app.web.cache import DeviceViewCache
from app.web.server import (
    coordination as server_coordination,
    uploads as server_uploads,
)

from tests.app.web.helpers import HEADERS, TOKEN

if TYPE_CHECKING:
    from aiohttp.test_utils import TestClient


async def test_firmware_upload_security_and_contents(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Only authenticated, confirmed firmware files reach the application."""
    uploaded = []

    async def upload(record, file, previous, **kwargs):
        uploaded.append((record.serial, file.read(), previous, kwargs))

    monkeypatch.setattr(operations, "upgrade_firmware", upload)
    options = {
        "previous": {"active_firmware_version": "12"},
        "factory_default_mode": "none",
        "auto_commit": "default",
        "auto_rollback": "default",
    }
    headers = {
        **HEADERS,
        "X-Axis-Token": TOKEN,
        "X-Axis-Device": "SERIAL",
        "X-Axis-Filename": "firmware.bin",
        "X-Axis-Confirmed": "true",
        "X-Axis-Firmware-Options": quote(json.dumps(options)),
    }
    for changes in ({"Origin": "http://attacker"}, {"X-Axis-Token": "bad"}):
        response = await client.post(
            "/api/firmware-upload", headers={**headers, **changes}, data=b"image"
        )
        assert response.status == 403
    for changes in (
        {"X-Axis-Confirmed": "false"},
        {"X-Axis-Filename": "../image.bin"},
        {"X-Axis-Device": "missing"},
    ):
        response = await client.post(
            "/api/firmware-upload", headers={**headers, **changes}, data=b"image"
        )
        assert response.status == 400
    response = await client.post("/api/firmware-upload", headers=headers, data=b"image")
    assert response.status == 200
    assert uploaded == [
        (
            "SERIAL",
            b"image",
            options["previous"],
            {
                "factory_default_mode": "none",
                "auto_commit": "default",
                "auto_rollback": "default",
                "confirmed": True,
            },
        )
    ]


@pytest.fixture
def firmware_upload_headers():
    """Provide an authenticated and confirmed firmware upload request."""
    return {
        **HEADERS,
        "X-Axis-Token": TOKEN,
        "X-Axis-Device": "SERIAL",
        "X-Axis-Filename": "firmware.bin",
        "X-Axis-Confirmed": "true",
        "X-Axis-Firmware-Options": quote(
            json.dumps(
                {
                    "previous": {},
                    "factory_default_mode": "none",
                    "auto_commit": "default",
                    "auto_rollback": "default",
                }
            )
        ),
    }


@pytest.mark.parametrize("body", [b"ab", b"abcd"])
async def test_firmware_upload_rejects_mismatched_stream_length(
    client, monkeypatch, firmware_upload_headers, body
):
    """Incomplete or overlong uploads are never sent to the device."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "upgrade_firmware", write)
    request = MagicMock()
    request.headers = firmware_upload_headers
    request.content_length = 3

    async def chunks(size):
        yield body

    request.content.iter_chunked = chunks
    route = next(
        route
        for route in client.server.app.router.routes()
        if route.resource.canonical == "/api/firmware-upload"
    )
    assert (await route.handler(request)).status == 400
    write.assert_not_awaited()


async def test_firmware_upload_busy_and_failure(
    client, monkeypatch, firmware_upload_headers
):
    """Report concurrent uploads, uncertain writes, and local receipt failures."""
    started, finish = asyncio.Event(), asyncio.Event()

    async def upload(*args, **kwargs):
        started.set()
        await finish.wait()
        msg = "Firmware outcome unknown."
        raise OperationError(msg, outcome_unknown=True)

    monkeypatch.setattr(operations, "upgrade_firmware", upload)
    first = asyncio.create_task(
        client.post(
            "/api/firmware-upload", headers=firmware_upload_headers, data=b"image"
        )
    )
    await started.wait()
    assert (
        await client.post(
            "/api/firmware-upload", headers=firmware_upload_headers, data=b"image"
        )
    ).status == 409
    finish.set()
    response = await first
    assert (await response.json())["error"]["outcome_unknown"] is True
    monkeypatch.setattr(
        server_uploads, "TemporaryFile", MagicMock(side_effect=OSError())
    )
    response = await client.post(
        "/api/firmware-upload", headers=firmware_upload_headers, data=b"image"
    )
    assert "Could not receive" in (await response.json())["error"]["message"]


async def test_firmware_upload_aborts_if_cache_cannot_be_invalidated(
    client, monkeypatch, firmware_upload_headers
):
    """Do not write if old persistent views cannot be removed."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "upgrade_firmware", write)
    monkeypatch.setattr(
        DeviceViewCache,
        "invalidate_device",
        MagicMock(side_effect=StorageError("Cache unavailable")),
    )
    response = await client.post(
        "/api/firmware-upload", headers=firmware_upload_headers, data=b"image"
    )
    assert (await response.json())["error"]["message"] == "Cache unavailable"
    write.assert_not_awaited()


async def test_firmware_mutations_exclude_other_device_writes() -> None:
    """A firmware mutation excludes overlapping writes on the same device."""
    coordinator = server_coordination._DeviceReadCoordinator()
    started = asyncio.Event()
    release = asyncio.Event()

    async def write():
        started.set()
        await release.wait()

    pending = asyncio.create_task(coordinator.mutate("SERIAL", write, exclusive=True))
    try:
        await started.wait()
        with pytest.raises(OperationError, match="in progress"):
            await coordinator.mutate("SERIAL", write)
    finally:
        release.set()
        await pending


async def test_license_upload_authentication_validation_and_contents(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Only authenticated, confirmed, bounded license files reach the operation."""
    contents = []

    async def upload(
        record, package, version, status, license_status, file, *, confirmed
    ):
        contents.append(
            (
                record.serial,
                package,
                version,
                status,
                license_status,
                file.read(),
                confirmed,
            )
        )

    monkeypatch.setattr(operations, "manage_application_license", upload)
    headers = {
        **HEADERS,
        "X-Axis-Token": TOKEN,
        "X-Axis-Device": "SERIAL",
        "X-Axis-Package": "my%20app",
        "X-Axis-Version": "1",
        "X-Axis-Status": "Stopped",
        "X-Axis-License-Status": "Missing",
        "X-Axis-Confirmed": "true",
    }
    for changes in ({"Origin": "http://attacker"}, {"X-Axis-Token": "bad"}):
        assert (
            await client.post(
                "/api/application-license", headers={**headers, **changes}, data=b"key"
            )
        ).status == 403
    for changes in ({"X-Axis-Confirmed": "false"}, {"X-Axis-Package": ""}):
        assert (
            await client.post(
                "/api/application-license", headers={**headers, **changes}, data=b"key"
            )
        ).status == 400
    assert (
        await client.post("/api/application-license", headers=headers, data=b"")
    ).status == 400
    assert (
        await client.post(
            "/api/application-license",
            headers={**headers, "X-Axis-Device": "unknown"},
            data=b"key",
        )
    ).status == 400
    assert (
        await client.post(
            "/api/application-license",
            headers=headers,
            data=BytesIO(b"x" * (1024 * 1024 + 1)),
        )
    ).status == 400
    assert not contents
    response = await client.post(
        "/api/application-license", headers=headers, data=b"private key"
    )
    assert response.status == 200
    assert contents == [
        ("SERIAL", "my app", "1", "Stopped", "Missing", b"private key", True)
    ]


@pytest.mark.parametrize("body", [b"ab", b"abcd"])
async def test_license_upload_rejects_mismatched_stream_length(
    client, monkeypatch, body
):
    """Interrupted or overflowing license streams never reach the device."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "manage_application_license", write)
    request = MagicMock()
    request.headers = {
        **HEADERS,
        "X-Axis-Token": TOKEN,
        "X-Axis-Device": "SERIAL",
        "X-Axis-Package": "app",
        "X-Axis-Confirmed": "true",
    }
    request.content_length = 3

    async def chunks(size):
        yield body

    request.content.iter_chunked = chunks
    route = next(
        route
        for route in client.server.app.router.routes()
        if route.resource.canonical == "/api/application-license"
    )
    assert (await route.handler(request)).status == 400
    write.assert_not_awaited()


async def test_license_upload_busy_and_errors(client, monkeypatch):
    """Reject simultaneous uploads and retain safe errors and unknown outcomes."""
    headers = {
        **HEADERS,
        "X-Axis-Token": TOKEN,
        "X-Axis-Device": "SERIAL",
        "X-Axis-Package": "app",
        "X-Axis-Confirmed": "true",
    }
    started, finish = asyncio.Event(), asyncio.Event()

    async def upload(*args, **kwargs):
        started.set()
        await finish.wait()
        msg = "Check license before retrying."
        raise OperationError(msg, outcome_unknown=True)

    monkeypatch.setattr(operations, "manage_application_license", upload)
    first = asyncio.create_task(
        client.post("/api/application-license", headers=headers, data=b"key")
    )
    await started.wait()
    assert (
        await client.post("/api/application-license", headers=headers, data=b"key")
    ).status == 409
    finish.set()
    response = await first
    assert response.status == 400
    assert (await response.json())["error"]["outcome_unknown"] is True
    monkeypatch.setattr(
        server_uploads, "TemporaryFile", MagicMock(side_effect=OSError())
    )
    response = await client.post(
        "/api/application-license", headers=headers, data=b"key"
    )
    assert response.status == 400
    assert "Could not receive" in (await response.json())["error"]["message"]


async def test_application_upload_authentication_and_validation(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Only authenticated, confirmed, bounded packages reach a saved device."""
    upload = AsyncMock()
    monkeypatch.setattr(operations, "install_application", upload)
    headers = {
        **HEADERS,
        "X-Axis-Token": TOKEN,
        "X-Axis-Device": "SERIAL",
        "X-Axis-Filename": "example.eap",
        "X-Axis-Confirmed": "true",
    }
    for changed in (
        {"Origin": "http://attacker.example"},
        {"X-Axis-Token": "wrong"},
        {"Host": "attacker.example"},
    ):
        response = await client.post(
            "/api/application-upload", headers={**headers, **changed}, data=b"abc"
        )
        assert response.status == 403
    for changed in (
        {"X-Axis-Confirmed": "false"},
        {"X-Axis-Filename": "../example.eap"},
        {"X-Axis-Filename": "example.txt"},
        {"X-Axis-Device": ""},
        {"X-Axis-Device": "%FF"},
        {"X-Axis-Device": "missing"},
    ):
        response = await client.post(
            "/api/application-upload", headers={**headers, **changed}, data=b"abc"
        )
        assert response.status == 400
    response = await client.post("/api/application-upload", headers=headers, data=b"")
    assert response.status == 400
    assert server_uploads.MAX_APPLICATION_PACKAGE_SIZE == 1024 * 1024 * 1024
    monkeypatch.setattr(server_uploads, "MAX_APPLICATION_PACKAGE_SIZE", 3)
    response = await client.post(
        "/api/application-upload", headers=headers, data=b"abcd"
    )
    assert response.status == 400
    upload.assert_not_awaited()

    captured = []

    async def install(record, package, *, confirmed):
        captured.append((record.serial, package.read(), confirmed, package))

    upload.side_effect = install
    response = await client.post(
        "/api/application-upload", headers=headers, data=b"abc"
    )
    assert response.status == 200
    assert await response.json() == {"result": None}
    assert captured[0][:3] == ("SERIAL", b"abc", True)
    assert captured[0][3].closed

    monkeypatch.setattr(server_uploads, "MAX_APPLICATION_PACKAGE_SIZE", 20000)
    response = await client.post(
        "/api/application-upload", headers=headers, data=b"x" * 20000
    )
    assert response.status == 200
    assert len(captured[1][1]) == 20000


@pytest.mark.parametrize("body", [b"ab", b"abcd"])
async def test_application_upload_rejects_mismatched_stream_length(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, body: bytes
) -> None:
    """Reject interrupted or overflowing request streams before device dispatch."""
    upload = AsyncMock()
    monkeypatch.setattr(operations, "install_application", upload)
    request = MagicMock()
    request.headers = {
        **HEADERS,
        "X-Axis-Token": TOKEN,
        "X-Axis-Device": "SERIAL",
        "X-Axis-Filename": "example.eap",
        "X-Axis-Confirmed": "true",
    }
    request.content_length = 3

    async def chunks(size):
        yield body

    request.content.iter_chunked = chunks
    route = next(
        route
        for route in client.server.app.router.routes()
        if route.resource.canonical == "/api/application-upload"
    )
    response = await route.handler(request)
    assert response.status == 400
    upload.assert_not_awaited()


async def test_application_upload_reports_temporary_storage_failure(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A full or unavailable temporary filesystem does not dispatch a write."""
    upload = AsyncMock()
    monkeypatch.setattr(operations, "install_application", upload)
    monkeypatch.setattr(
        server_uploads, "TemporaryFile", MagicMock(side_effect=OSError())
    )
    headers = {
        **HEADERS,
        "X-Axis-Token": TOKEN,
        "X-Axis-Device": "SERIAL",
        "X-Axis-Filename": "example.eap",
        "X-Axis-Confirmed": "true",
    }
    response = await client.post(
        "/api/application-upload", headers=headers, data=b"abc"
    )
    assert response.status == 400
    assert "Could not receive" in (await response.json())["error"]["message"]
    upload.assert_not_awaited()


@pytest.mark.parametrize(
    ("kind", "message"),
    [
        (
            ErrorKind.AUTHENTICATION,
            "Upload failed. Check the username and password saved for this device.",
        ),
        (ErrorKind.CONNECTION, "Cannot reach the device. Check that it is powered on"),
        (ErrorKind.TIMEOUT, "The device did not respond in time. Check its connection"),
        (ErrorKind.CONFLICT, "Upload failed."),
    ],
)
async def test_failed_uploads_say_what_to_try(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, kind: ErrorKind, message: str
) -> None:
    """An upload that a device refuses ends with the same advice as a command."""
    monkeypatch.setattr(
        operations,
        "install_application",
        AsyncMock(side_effect=OperationError("Upload failed.", kind=kind)),
    )
    response = await client.post(
        "/api/application-upload",
        headers={
            **HEADERS,
            "X-Axis-Token": TOKEN,
            "X-Axis-Device": "SERIAL",
            "X-Axis-Filename": "example.eap",
            "X-Axis-Confirmed": "true",
        },
        data=b"abc",
    )
    assert response.status == 400
    assert (await response.json())["error"]["message"].startswith(message)


async def test_application_upload_busy_and_unknown_outcome(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Reject concurrent uploads and preserve uncertain write results."""
    started = asyncio.Event()
    finish = asyncio.Event()

    async def install(*args, **kwargs):
        started.set()
        await finish.wait()
        msg = "Check applications before trying again."
        raise OperationError(msg, outcome_unknown=True)

    monkeypatch.setattr(operations, "install_application", install)
    headers = {
        **HEADERS,
        "X-Axis-Token": TOKEN,
        "X-Axis-Device": "SERIAL",
        "X-Axis-Filename": "example.eap",
        "X-Axis-Confirmed": "true",
    }
    first = asyncio.create_task(
        client.post("/api/application-upload", headers=headers, data=b"abc")
    )
    await started.wait()
    second = await client.post("/api/application-upload", headers=headers, data=b"abc")
    assert second.status == 409
    finish.set()
    response = await first
    assert response.status == 400
    assert (await response.json())["error"]["outcome_unknown"] is True


@pytest.mark.parametrize(
    "change",
    [
        {"previous": None},
        {"factory_default_mode": "all"},
        {"auto_commit": "later"},
        {"auto_rollback": 10},
    ],
)
async def test_invalid_firmware_options_are_rejected(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, change: dict[str, object]
) -> None:
    """Check upgrade options before reading an image, whichever way it is chosen."""
    upgrade = AsyncMock()
    monkeypatch.setattr(operations, "upgrade_firmware", upgrade)
    options = {
        "previous": {},
        "factory_default_mode": "none",
        "auto_commit": "default",
        "auto_rollback": "default",
        **change,
    }
    headers = {**HEADERS, "X-Axis-Token": TOKEN}
    uploaded = await client.post(
        "/api/firmware-upload",
        headers={
            **headers,
            "X-Axis-Confirmed": "true",
            "X-Axis-Device": "SERIAL",
            "X-Axis-Filename": "image.bin",
            "X-Axis-Firmware-Options": quote(json.dumps(options)),
        },
        data=b"image",
    )
    assert uploaded.status == 400
    assert "confirm the firmware upgrade" in await uploaded.text()
    chosen = await client.post(
        "/api/firmware-catalog-upgrade",
        headers=headers,
        json={
            "device": "SERIAL",
            "filename": "image.bin",
            "digest": "a" * 64,
            "confirmed": True,
            "options": options,
        },
    )
    assert chosen.status == 400
    assert "Invalid catalog request." in await chosen.text()
    upgrade.assert_not_awaited()
