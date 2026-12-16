"""Test refreshing registered devices when the server starts."""

import asyncio
from datetime import UTC, datetime
import logging
from typing import TYPE_CHECKING
from unittest.mock import MagicMock

import pytest

from axis.application import operations
from axis.application.errors import ErrorKind, OperationError, StorageError
from axis.application.records import (
    ConnectionSettings,
    DeviceRecord,
    HealthSnapshot,
)
from axis.web import server
from axis.web.cache import DeviceViewCache
from axis.web.server import (
    background as server_background,
    launch as server_launch,
)

from tests.web.helpers import HEADERS, TOKEN, command, connect

if TYPE_CHECKING:
    from collections.abc import Callable
    from typing import Any

    from axis.application.storage import DeviceRegistry


async def test_startup_refreshes_all_devices_and_notifies_only_authenticated_clients(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Bound startup reads, preserve offline identity, and publish updates securely."""
    for index in range(5):
        registry.upsert(
            DeviceRecord(f"S{index}", ConnectionSettings(f"camera{index}", "u", "p"))
        )
    cache = DeviceViewCache(registry.path)
    old = {
        "serial": "SERIAL",
        "product": "Camera",
        "model": "M1",
        "firmware_version": "1.0",
        "observed_at": "2026-01-01T00:00:00+00:00",
    }
    cache.write_view("SERIAL", "health", old, 1)
    started = asyncio.Event()
    release = asyncio.Event()
    active = maximum = 0
    calls: list[str] = []

    async def read(record: DeviceRecord) -> HealthSnapshot:
        nonlocal active, maximum
        calls.append(record.serial)
        active += 1
        maximum = max(maximum, active)
        if active == server_background.STARTUP_DEVICE_READ_CONCURRENCY:
            started.set()
        try:
            await release.wait()
            if record.serial == "SERIAL":
                msg = "offline"
                raise OperationError(msg, kind=ErrorKind.CONNECTION)
            return HealthSnapshot(
                "2.0",
                "M1",
                datetime(2026, 1, 2, tzinfo=UTC),
                "Camera",
                record.serial,
                record.summary(),
            )
        finally:
            active -= 1

    monkeypatch.setattr(operations, "read_health", read)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_device_refresh=True)
    )
    await asyncio.wait_for(started.wait(), 2)
    socket = await connect(client)
    unauthenticated = await client.ws_connect("/api/websocket", headers=HEADERS)
    release.set()
    for _ in range(6):
        assert await asyncio.wait_for(socket.receive_json(), 2) == {
            "type": "device/identity-updated"
        }
    with pytest.raises(TimeoutError):
        await asyncio.wait_for(unauthenticated.receive(), 0.05)
    assert set(calls) == {"SERIAL", *(f"S{index}" for index in range(5))}
    assert maximum == server_background.STARTUP_DEVICE_READ_CONCURRENCY
    result = (await command(socket, type="firmware/catalog"))["result"]
    assert result["devices"]["SERIAL"]["firmware_version"] == "1.0"
    assert "refresh failed" in result["devices"]["SERIAL"]["refresh_error"]
    assert all(
        result["devices"][f"S{index}"]["firmware_version"] == "2.0"
        for index in range(5)
    )
    await unauthenticated.close()
    await socket.close()


async def test_cache_clear_cancels_queued_startup_reads_and_discards_inflight_result(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Explicit clearing cannot be undone by queued or already-running startup reads."""
    for index in range(5):
        registry.upsert(
            DeviceRecord(f"S{index}", ConnectionSettings(f"camera{index}", "u", "p"))
        )
    started = asyncio.Event()
    release = asyncio.Event()
    calls: list[str] = []
    finished = 0
    all_finished = asyncio.Event()

    async def read(record: DeviceRecord) -> HealthSnapshot:
        nonlocal finished
        calls.append(record.serial)
        if len(calls) == server_background.STARTUP_DEVICE_READ_CONCURRENCY:
            started.set()
        await release.wait()
        finished += 1
        if finished == server_background.STARTUP_DEVICE_READ_CONCURRENCY:
            all_finished.set()
        return HealthSnapshot(
            "2.0",
            "M1",
            datetime(2026, 1, 2, tzinfo=UTC),
            "Camera",
            record.serial,
            record.summary(),
        )

    monkeypatch.setattr(operations, "read_health", read)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_device_refresh=True)
    )
    await asyncio.wait_for(started.wait(), 2)
    socket = await connect(client)
    assert (await command(socket, type="server/cache-clear", confirmed=True))[
        "result"
    ] is None
    release.set()
    await asyncio.wait_for(all_finished.wait(), 2)
    await asyncio.sleep(0.05)
    assert len(calls) == server_background.STARTUP_DEVICE_READ_CONCURRENCY
    assert DeviceViewCache(registry.path).read()["devices"] == {}
    await socket.close()


async def test_startup_refresh_reports_identity_and_cache_failures(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Report unverified identities and failed saves, even if a client disconnects."""
    caplog.set_level(logging.DEBUG, logger="axis.web.server")
    registry.upsert(DeviceRecord("S2", ConnectionSettings("camera2", "u", "p")))
    release = asyncio.Event()
    notified = asyncio.Event()
    notifications = 0

    async def read(record: DeviceRecord) -> HealthSnapshot:
        await release.wait()
        return HealthSnapshot(
            "2.0",
            "M1",
            datetime(2026, 1, 2, tzinfo=UTC),
            "Camera",
            "OTHER" if record.serial == "SERIAL" else record.serial,
            record.summary(),
        )

    original_write = DeviceViewCache.write_view

    def write(
        cache: DeviceViewCache, serial: str, view: str, value: object, timestamp: float
    ) -> None:
        if serial == "S2":
            msg = "cache unavailable"
            raise StorageError(msg)
        original_write(cache, serial, view, value, timestamp)

    original_send = server_launch.web.WebSocketResponse.send_json

    async def send(
        socket: server_launch.web.WebSocketResponse, data: object, **kwargs: Any
    ) -> None:
        nonlocal notifications
        if data == {"type": "device/identity-updated"}:
            notifications += 1
            if notifications == 2:
                notified.set()
            raise ConnectionError
        await original_send(socket, data, **kwargs)

    monkeypatch.setattr(operations, "read_health", read)
    monkeypatch.setattr(DeviceViewCache, "write_view", write)
    monkeypatch.setattr(server_launch.web.WebSocketResponse, "send_json", send)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_device_refresh=True)
    )
    socket = await connect(client)
    release.set()
    await asyncio.wait_for(notified.wait(), 2)
    result = (await command(socket, type="firmware/catalog"))["result"]
    assert all(
        "refresh failed" in result["devices"][serial]["refresh_error"]
        for serial in ("SERIAL", "S2")
    )
    assert "disconnected before an identity update" in caplog.text
    assert (
        DeviceViewCache(registry.path).read()["devices"]["SERIAL"].get("identity")
        is None
    )
    await socket.close()


async def test_startup_refresh_reports_unreadable_registry(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """An unreadable registry is reported rather than silently skipping refresh."""
    monkeypatch.setattr(
        registry, "load", MagicMock(side_effect=StorageError("bad registry"))
    )
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_device_refresh=True)
    )
    for _ in range(50):
        if "Could not read registered devices for startup refresh" in caplog.text:
            break
        await asyncio.sleep(0.01)
    assert "Could not read registered devices for startup refresh" in caplog.text
    await client.close()
