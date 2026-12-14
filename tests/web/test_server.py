"""Exercise the local web protocol and its security boundaries."""

import asyncio
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from io import BytesIO
import json
import logging
from pathlib import Path
import socket
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock
from urllib.parse import quote

from aiohttp import WSMsgType
import pytest

from axis.application import operations
from axis.application.errors import ErrorKind, OperationError, StorageError
from axis.application.records import (
    ConnectionSettings,
    DeviceRecord,
    DiscoverySnapshot,
    HealthSnapshot,
)
from axis.application.storage import DeviceRegistry
from axis.interfaces.vapix import InterfaceState
from axis.models.api_discovery import Api, ApiId, ApiStatus
from axis.web import network, server
from axis.web.cache import DeviceViewCache
from axis.web.network import NetworkInterface
from axis.web.server import (
    app as server_app,
    catalogs as server_catalogs,
    commands as server_commands,
    coordination as server_coordination,
    device_commands as server_device_commands,
    discovery as server_discovery,
    events as server_events,
    launch as server_launch,
    settings as server_settings,
    view_cache as server_view_cache,
    websocket as server_websocket,
)

from tests.application.test_acap_catalog import create_package
from tests.application.test_firmware_catalog import create_archive

if TYPE_CHECKING:
    from collections.abc import AsyncIterator, Awaitable, Callable
    from typing import Any

    from aiohttp import ClientWebSocketResponse
    from aiohttp.test_utils import TestClient

HOST = "127.0.0.1:8765"
HEADERS = {"Host": HOST, "Origin": f"http://{HOST}"}
TOKEN = "test-token"


def test_network_interface_inventory(monkeypatch: pytest.MonkeyPatch) -> None:
    """Keep down, addressless, and unknown-status interfaces distinct."""
    monkeypatch.setattr(
        network.psutil,
        "net_if_addrs",
        lambda: {
            "lan": [MagicMock(family=socket.AF_INET, address="192.0.2.10")],
            "unknown": [MagicMock(family=socket.AF_INET6, address="::1")],
        },
    )
    monkeypatch.setattr(
        network.psutil,
        "net_if_stats",
        lambda: {"lan": MagicMock(isup=True), "down": MagicMock(isup=False)},
    )
    interfaces = network.network_interfaces()
    assert interfaces == [
        NetworkInterface("down", "down", (), False),
        NetworkInterface("lan", "lan", ("192.0.2.10",), True),
        NetworkInterface("unknown", "unknown", (), None),
    ]
    assert [item.available for item in interfaces] == [False, True, False]


@pytest.mark.parametrize("method", ["net_if_addrs", "net_if_stats"])
def test_network_inventory_failure_is_explicit(
    monkeypatch: pytest.MonkeyPatch, method: str
) -> None:
    """Surface operating-system failures instead of silently selecting all interfaces."""
    monkeypatch.setattr(network.psutil, "net_if_addrs", dict)
    monkeypatch.setattr(network.psutil, "net_if_stats", dict)
    monkeypatch.setattr(
        network.psutil, method, MagicMock(side_effect=OSError("unavailable"))
    )
    with pytest.raises(OperationError, match="Cannot list local network interfaces"):
        network.network_interfaces()


@pytest.fixture(scope="module")
def wire_results() -> dict[str, object]:
    """Load the response examples shared with the TypeScript client tests."""
    path = Path(__file__).resolve().parents[2] / "web/tests/fixtures/websocket.json"
    return json.loads(path.read_text(encoding="utf-8"))


@pytest.fixture
def registry(tmp_path: Path) -> DeviceRegistry:
    """Supply one registered device with a private login."""
    registry = DeviceRegistry(tmp_path / "devices.toml")
    registry.upsert(
        DeviceRecord(
            "SERIAL",
            ConnectionSettings("camera.local", "root", "private-password"),
            alias="Front",
            discovery=DiscoverySnapshot(
                host="192.0.2.1", last_seen=datetime(2026, 1, 1, tzinfo=UTC)
            ),
        )
    )
    return registry


@pytest.fixture
async def client(
    aiohttp_client: Callable[..., Any], registry: DeviceRegistry
) -> TestClient:
    """Start an app with a known authority and access token."""
    return await aiohttp_client(server.create_app(registry, TOKEN, 8765))


async def connect(client: TestClient) -> ClientWebSocketResponse:
    """Open and authenticate a WebSocket."""
    socket = await client.ws_connect("/api/websocket", headers=HEADERS)
    await socket.send_json({"token": TOKEN})
    assert await socket.receive_json() == {"type": "ready", "version": 1}
    return socket


async def command(socket: ClientWebSocketResponse, **message: object) -> dict[str, Any]:
    """Send one command and return its response."""
    await socket.send_json({"id": 1, **message})
    while True:
        result = await socket.receive_json()
        if result.get("type") not in {
            "firmware/updates-changed",
            "device/identity-updated",
        }:
            return result


async def test_live_events_stop_and_disconnect(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, wire_results: dict[str, object]
) -> None:
    """Deliver events and cancel the device listener on stop or disconnect."""
    stopped = asyncio.Event()

    async def listen(
        record: DeviceRecord,
        emit: Callable[[object], None],
        ready: Callable[[], None],
        retry: Callable[[], None],
        transport: Callable[[str], None],
    ) -> None:
        assert record.serial == "SERIAL"
        ready()
        emit(wire_results["events/event"])
        try:
            await asyncio.Event().wait()
        finally:
            stopped.set()

    monkeypatch.setattr(operations, "listen_live", listen)
    socket = await connect(client)
    await socket.send_json(
        {"id": 10, "type": "device/events-start", "device": "SERIAL"}
    )
    assert await socket.receive_json() == {
        "id": 10,
        "type": "events/ready",
        "result": None,
    }
    assert await socket.receive_json() == {
        "id": 10,
        "type": "events/event",
        "result": wire_results["events/event"],
    }
    await socket.send_json(
        {"id": 13, "type": "device/events-start", "device": "SERIAL"}
    )
    assert (await socket.receive_json())["type"] == "events/ready"
    assert stopped.is_set()
    stopped.clear()
    assert (await socket.receive_json())["type"] == "events/event"
    await socket.send_json({"id": 11, "type": "device/events-stop", "stream": 13})
    assert await socket.receive_json() == {"id": 11, "result": None}
    assert stopped.is_set()
    stopped.clear()
    await socket.send_json(
        {"id": 12, "type": "device/events-start", "device": "SERIAL"}
    )
    assert (await socket.receive_json())["type"] == "events/ready"
    await socket.close()
    await asyncio.wait_for(stopped.wait(), 1)


@pytest.mark.parametrize("failure", ["ended", "operation", "unexpected"])
async def test_live_events_report_stream_failures(
    registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch, failure: str
) -> None:
    """Report transport termination and errors without leaking exceptions."""
    socket = MagicMock()
    socket.closed = False
    socket.send_json = AsyncMock()

    async def listen(
        record: DeviceRecord,
        emit: Callable[[object], None],
        ready: Callable[[], None],
        retry: Callable[[], None],
        transport: Callable[[str], None],
    ) -> None:
        if failure == "operation":
            msg = "Safe stream error."
            raise OperationError(msg)
        if failure == "unexpected":
            msg = "private-password"
            raise RuntimeError(msg)

    monkeypatch.setattr(operations, "listen_live", listen)
    await server_events._stream_events(
        socket, registry, {"id": 1, "type": "device/events-start", "device": "SERIAL"}
    )
    error = socket.send_json.call_args_list[-1].args[0]["error"]["message"]
    assert (
        error
        == {
            "ended": "Event stream ended.",
            "operation": "Safe stream error.",
            "unexpected": "Event stream failed.",
        }[failure]
    )


@pytest.mark.parametrize("during_event", [True, False])
async def test_live_events_handle_disconnected_socket(
    registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch, during_event: bool
) -> None:
    """Clean up the listener if the browser disconnects during delivery or an error."""
    socket = MagicMock()
    socket.closed = False
    socket.send_json = AsyncMock(side_effect=ConnectionError)

    async def listen(
        record: DeviceRecord,
        emit: Callable[[object], None],
        ready: Callable[[], None],
        retry: Callable[[], None],
        transport: Callable[[str], None],
    ) -> None:
        if during_event:
            ready()
            await asyncio.Event().wait()
        msg = "Stream failed."
        raise OperationError(msg)

    monkeypatch.setattr(operations, "listen_live", listen)
    await server_events._stream_events(
        socket, registry, {"id": 1, "type": "device/events-start", "device": "SERIAL"}
    )
    socket.send_json.assert_awaited_once()


async def test_live_events_respect_pending_limit(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Event streams cannot bypass the per-browser concurrent request limit."""
    monkeypatch.setattr(server_app, "MAX_PENDING", 1)
    started = asyncio.Event()

    async def execute(*args: object) -> object:
        started.set()
        await asyncio.Event().wait()
        return None

    monkeypatch.setattr(server_websocket, "_execute", execute)
    socket = await connect(client)
    await socket.send_json({"id": 1, "type": "device/health", "device": "SERIAL"})
    await asyncio.wait_for(started.wait(), 1)
    await socket.send_json({"id": 2, "type": "device/events-start", "device": "SERIAL"})
    assert (await socket.receive_json())["error"]["code"] == "busy"
    await socket.close()


async def test_live_events_drop_oldest_when_full(
    registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Keep streaming when full: drop the oldest events, keep status messages."""
    monkeypatch.setattr(server_events, "MAX_EVENT_QUEUE", 2)
    socket = MagicMock()
    socket.closed = False
    socket.send_json = AsyncMock()

    async def listen(
        record: DeviceRecord,
        emit: Callable[[object], None],
        ready: Callable[[], None],
        retry: Callable[[], None],
        transport: Callable[[str], None],
    ) -> None:
        transport("websocket")
        emit({"topic": "first"})
        retry()
        transport("rtsp")
        ready()
        emit({"topic": "second"})
        emit({"topic": "third"})
        emit({"topic": "fourth"})

    monkeypatch.setattr(operations, "listen_live", listen)
    await server_events._stream_events(
        socket, registry, {"id": 1, "type": "device/events-start", "device": "SERIAL"}
    )
    sent = [call.args[0] for call in socket.send_json.call_args_list]
    assert [(item.get("type"), item.get("result")) for item in sent[:-1]] == [
        ("events/dropped", 2),
        ("events/transport", "websocket"),
        ("events/reconnecting", None),
        ("events/transport", "rtsp"),
        ("events/ready", None),
        ("events/event", {"topic": "third"}),
        ("events/event", {"topic": "fourth"}),
    ]
    assert sent[-1]["error"]["message"] == "Event stream ended."


async def test_live_events_reject_invalid_device(client: TestClient) -> None:
    """Report unknown or missing devices as stream errors."""
    socket = await connect(client)
    await socket.send_json(
        {"id": 2, "type": "device/events-start", "device": "missing"}
    )
    assert "Device not found" in (await socket.receive_json())["error"]["message"]
    await socket.send_json({"id": 3, "type": "device/events-start", "device": ""})
    assert "invalid" in (await socket.receive_json())["error"]["message"]
    await socket.close()


async def test_device_read_coordinator_shares_matching_inflight_reads() -> None:
    """Share only overlapping equivalent reads and shield the shared task."""
    coordinator = server_coordination._DeviceReadCoordinator()
    started = asyncio.Event()
    release = asyncio.Event()
    calls = 0

    async def read() -> object:
        nonlocal calls
        calls += 1
        result = calls
        started.set()
        await release.wait()
        return result

    first = asyncio.create_task(coordinator.run("SERIAL", "device/health", (), read))
    await started.wait()
    second = asyncio.create_task(coordinator.run("SERIAL", "device/health", (), read))
    await asyncio.sleep(0)
    try:
        assert (
            await coordinator.run(
                "SERIAL", "device/apis", (), lambda: asyncio.sleep(0, result="apis")
            )
            == "apis"
        )
        first.cancel()
        with pytest.raises(asyncio.CancelledError):
            await first
        release.set()
        assert await second == 1
        assert calls == 1
        assert await coordinator.run("SERIAL", "device/health", (), read) == 2
    finally:
        release.set()


async def test_device_mutation_prevents_old_read_from_being_saved() -> None:
    """Discard a read result that overlaps a write, then allow the next refresh."""
    coordinator = server_coordination._DeviceReadCoordinator()
    started = asyncio.Event()
    release = asyncio.Event()
    saved: list[object] = []

    async def read_old() -> object:
        started.set()
        await release.wait()
        return "old"

    async def save(value: object) -> object:
        saved.append(value)
        return value

    old_read = asyncio.create_task(
        coordinator.run("SERIAL", "device/apis", (), read_old, save)
    )
    await started.wait()

    async def mutate() -> object:
        release.set()
        return None

    await coordinator.mutate("SERIAL", mutate)
    assert await old_read == "old"
    assert saved == []
    assert (
        await coordinator.run(
            "SERIAL",
            "device/apis",
            (),
            lambda: asyncio.sleep(0, result="new"),
            save,
        )
        == "new"
    )
    assert saved == ["new"]


async def test_device_coordinator_tracks_overlapping_mutations() -> None:
    """Keep the mutation count until every overlapping write has completed."""
    coordinator = server_coordination._DeviceReadCoordinator()
    first_started = asyncio.Event()
    second_started = asyncio.Event()
    release_first = asyncio.Event()
    release_second = asyncio.Event()

    async def mutate(started: asyncio.Event, release: asyncio.Event) -> None:
        started.set()
        await release.wait()

    first = asyncio.create_task(
        coordinator.mutate("SERIAL", lambda: mutate(first_started, release_first))
    )
    second: asyncio.Task[object] | None = None
    try:
        await first_started.wait()
        second = asyncio.create_task(
            coordinator.mutate("SERIAL", lambda: mutate(second_started, release_second))
        )
        await second_started.wait()
        release_first.set()
        await first
        assert not second.done()
        release_second.set()
        await second
    finally:
        release_first.set()
        release_second.set()
        if second is not None:
            await asyncio.gather(first, second, return_exceptions=True)
        else:
            await asyncio.gather(first, return_exceptions=True)


@pytest.mark.parametrize("kind", ["device/apis", "device/cache", "device/restart"])
async def test_coordinated_operation_keeps_original_resolved_device(
    registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch, kind: str
) -> None:
    """Keep the original device and connection when its alias changes before work."""
    registry.upsert(
        DeviceRecord(
            "SERIAL-B", ConnectionSettings("other.local", "root", "other"), alias="Back"
        )
    )
    cache = DeviceViewCache(registry.path)
    cache.write_view("SERIAL", "policy", True, 1)
    cache.write_view("SERIAL-B", "policy", False, 1)
    records: list[DeviceRecord] = []

    async def list_apis(record: DeviceRecord) -> list[dict[str, str]]:
        records.append(record)
        return [
            {
                "id": record.serial,
                "name": "",
                "version": "",
                "status": "",
                "doc_link": "",
            }
        ]

    async def restart(record: DeviceRecord, *, confirmed: bool) -> None:
        assert confirmed
        records.append(record)

    monkeypatch.setattr(operations, "list_apis", list_apis)
    monkeypatch.setattr(operations, "restart_device", restart)

    class ReassignAlias(server_coordination._DeviceReadCoordinator):
        def reassign(self) -> None:
            original = registry.resolve("SERIAL")
            registry.update_settings(
                original, ConnectionSettings("changed.local", "root", "new"), "Lobby"
            )
            registry.update_alias("SERIAL-B", "Front")

        async def run(self, *args: Any, **kwargs: Any) -> object:
            self.reassign()
            return await super().run(*args, **kwargs)

        async def mutate(self, *args: Any, **kwargs: Any) -> object:
            self.reassign()
            return await super().mutate(*args, **kwargs)

    result = await server_commands._execute(
        MagicMock(),
        registry,
        {"type": kind, "device": "Front", "confirmed": True},
        {},
        cache=cache,
        reads=ReassignAlias(),
    )
    if kind == "device/cache":
        assert result == {"views": {"policy": {"refreshed_at": 1, "data": True}}}
    else:
        assert records[0].serial == "SERIAL"
        assert records[0].config.host == "camera.local"
        assert records[0].config.password == "private-password"
        if kind == "device/apis":
            assert result[0]["id"] == "SERIAL"
            saved = cache.read()["devices"]
            assert saved["SERIAL"]["apis"]["data"][0]["id"] == "SERIAL"
            assert "apis" not in saved["SERIAL-B"]
        else:
            assert result is None


async def test_device_coordinator_invalidates_removed_device_reads() -> None:
    """Do not save a pending read after its device leaves the registry."""
    coordinator = server_coordination._DeviceReadCoordinator()
    started = asyncio.Event()
    release = asyncio.Event()
    saved: list[object] = []

    async def read() -> object:
        started.set()
        await release.wait()
        return "stale"

    async def save(result: object) -> object:
        saved.append(result)
        return result

    pending = asyncio.create_task(
        coordinator.run("SERIAL", "device/apis", (), read, save)
    )
    try:
        await started.wait()
        await coordinator.retain_devices(set())
        release.set()
        assert await pending == "stale"
        assert saved == []
    finally:
        release.set()
        await asyncio.gather(pending, return_exceptions=True)


async def test_cache_read_retries_after_cache_clear() -> None:
    """Do not return a saved-view snapshot captured before a concurrent clear."""
    coordinator = server_coordination._DeviceReadCoordinator()
    started = asyncio.Event()
    finish_first_read = asyncio.Event()
    calls = 0

    async def read_cache() -> object:
        nonlocal calls
        calls += 1
        if calls == 1:
            started.set()
            await finish_first_read.wait()
            return "before clear"
        return "after clear"

    old_snapshot = asyncio.create_task(
        coordinator.run("SERIAL", "device/cache", (), read_cache, clear_sensitive=True)
    )
    await started.wait()

    async def clear() -> None:
        finish_first_read.set()

    await coordinator.clear(clear)
    assert await old_snapshot == "after clear"
    assert calls == 2


async def test_restart_requires_confirmation_and_reports_unknown(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The authenticated command requires confirmation and preserves uncertainty."""
    restart = AsyncMock()
    monkeypatch.setattr(operations, "restart_device", restart)
    socket = await connect(client)
    for confirmation in (None, False, 1, "true"):
        result = await command(
            socket, type="device/restart", device="SERIAL", confirmed=confirmation
        )
        assert result["error"]["code"] == "validation"
    restart.assert_not_awaited()
    result = await command(
        socket, type="device/restart", device="SERIAL", confirmed=True
    )
    assert result == {"id": 1, "result": None}
    assert restart.await_args.args[0].serial == "SERIAL"
    assert restart.await_args.kwargs == {"confirmed": True}
    restart.side_effect = OperationError(
        "Restart outcome is unknown. Check the device before trying again.",
        kind=ErrorKind.CONNECTION,
        outcome_unknown=True,
    )
    result = await command(
        socket, type="device/restart", device="SERIAL", confirmed=True
    )
    assert result["error"] == {
        "code": "connection",
        "message": "Restart outcome is unknown. Check the device before trying again.",
        "outcome_unknown": True,
    }


async def test_firmware_commands_require_confirmation(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Firmware status is readable and actions require reviewed confirmation."""
    read = AsyncMock(return_value={"status": {"active_firmware_version": "12"}})
    action = AsyncMock()
    monkeypatch.setattr(operations, "read_firmware", read)
    monkeypatch.setattr(operations, "firmware_action", action)
    socket = await connect(client)
    result = await command(socket, type="device/firmware", device="SERIAL")
    assert result["result"]["status"]["active_firmware_version"] == "12"
    payload = {
        "type": "device/firmware-action",
        "device": "SERIAL",
        "action": "rollback",
        "previous": {"active_firmware_version": "12"},
    }
    assert (await command(socket, **payload, confirmed=False))["error"][
        "code"
    ] == "validation"
    assert await command(socket, **payload, confirmed=True) == {"id": 1, "result": None}
    action.assert_awaited_once()


async def test_legacy_firmware_wire_response(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, object],
) -> None:
    """Keep actual legacy status reads aligned with the nullable frontend contract."""
    device = MagicMock()
    device.config.password = ""
    device.vapix.basic_device_info.update = AsyncMock(return_value=False)
    device.vapix.params.property_handler.update = AsyncMock(return_value=True)
    device.vapix.params.brand_handler.update = AsyncMock(return_value=True)
    device.vapix.serial_number = "SERIAL"
    device.vapix.firmware_version = "6.50"
    device.vapix.api_discovery.update = AsyncMock(return_value=False)

    @asynccontextmanager
    async def open_device(_settings: ConnectionSettings) -> AsyncIterator[MagicMock]:
        yield device

    monkeypatch.setattr(operations, "_device", open_device)
    socket = await connect(client)
    assert (await command(socket, type="device/firmware", device="SERIAL"))[
        "result"
    ] == wire_results["device/firmware"]
    await socket.close()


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
    monkeypatch.setattr(server_app, "TemporaryFile", MagicMock(side_effect=OSError()))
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
        server_app.DeviceViewCache,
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


async def test_pir_sensitivity_command_requires_valid_arguments(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Route confirmed, typed PIR writes through the saved-device operation."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "set_pir_sensitivity", write)
    socket = await connect(client)
    for patch in ({"confirmed": False}, {"sensor_id": True}, {"previous": "0.5"}):
        args = {"sensor_id": 0, "previous": 0.5, "sensitivity": 0.8, "confirmed": True}
        args.update(patch)
        result = await command(
            socket, type="device/pir-sensitivity-set", device="SERIAL", **args
        )
        assert result["error"]["code"] == "validation"
    write.assert_not_awaited()
    result = await command(
        socket,
        type="device/pir-sensitivity-set",
        device="SERIAL",
        sensor_id=0,
        previous=0.5,
        sensitivity=0.8,
        confirmed=True,
    )
    assert result == {"id": 1, "result": None}
    assert write.await_args.args[1:] == (0, 0.5, 0.8)
    assert write.await_args.kwargs == {"confirmed": True}


async def test_mdnssd_setting_command(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, wire_results: dict[str, object]
) -> None:
    """Route confirmed mDNS-SD changes through the saved-device operation."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "set_mdnssd_setting", write)
    socket = await connect(client)
    args = {
        "field": "friendly_name",
        "previous": {"enabled": True, "friendly_name": "Camera"},
        "value": "Front door",
        "confirmed": True,
    }
    for override in ({"confirmed": False}, {"field": 1}, {"previous": []}):
        result = await command(
            socket, type="device/mdnssd-setting", device="SERIAL", **(args | override)
        )
        assert result["error"]["code"] == "validation"
    write.assert_not_awaited()
    result = await command(
        socket, type="device/mdnssd-setting", device="SERIAL", **args
    )
    assert result == {"id": 1, "result": wire_results["device/mdnssd-setting"]}
    assert write.await_args.args[1:] == (
        "friendly_name",
        {"enabled": True, "friendly_name": "Camera"},
        "Front door",
    )
    assert write.await_args.kwargs == {"confirmed": True}
    await socket.close()


async def test_mdnssd_writes_exclude_other_device_writes(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Prevent simultaneous web writes from passing the same reviewed snapshot."""
    started = asyncio.Event()
    release = asyncio.Event()

    async def write(*args, **kwargs):
        started.set()
        await release.wait()

    monkeypatch.setattr(operations, "set_mdnssd_setting", write)
    first = await connect(client)
    second = await connect(client)
    args = {
        "type": "device/mdnssd-setting",
        "device": "SERIAL",
        "field": "enabled",
        "previous": {"enabled": True, "friendly_name": "Camera"},
        "value": False,
        "confirmed": True,
    }
    task = asyncio.create_task(command(first, **args))
    try:
        await started.wait()
        result = await command(second, **args)
        assert result["error"]["code"] == "conflict"
    finally:
        release.set()
        await task
        await first.close()
        await second.close()


async def test_mdnssd_property_and_discovery_commands(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Validate and route individual property reads and confirmed scans."""
    read = AsyncMock(return_value="Camera")
    scan = AsyncMock(return_value=[])
    monkeypatch.setattr(operations, "read_mdnssd_property", read)
    monkeypatch.setattr(operations, "discover_mdnssd", scan)
    socket = await connect(client)
    result = await command(
        socket, type="device/mdnssd-property", device="SERIAL", field="friendly_name"
    )
    assert result["result"] == "Camera"
    read.assert_awaited_once()
    result = await command(
        socket, type="device/mdnssd-property", device="SERIAL", field="unknown"
    )
    assert "error" in result
    args = {"services": ["_http._tcp"], "scan_seconds": 5, "confirmed": True}
    for override in (
        {"services": "bad"},
        {"services": [1]},
        {"scan_seconds": 0},
        {"scan_seconds": 16},
        {"scan_seconds": True},
        {"confirmed": False},
    ):
        result = await command(
            socket, type="device/mdnssd-discover", device="SERIAL", **(args | override)
        )
        assert result["error"]["code"] == "validation"
    scan.assert_not_awaited()
    result = await command(
        socket, type="device/mdnssd-discover", device="SERIAL", **args
    )
    assert result["result"] == []
    assert scan.await_args.args[1:] == (["_http._tcp"], 5)
    assert scan.await_args.kwargs == {"confirmed": True}
    await socket.close()


async def test_mdnssd_scan_excludes_other_scans(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Concurrent scans cannot trigger duplicate device actions."""
    started, release = asyncio.Event(), asyncio.Event()

    async def scan(*args, **kwargs):
        started.set()
        await release.wait()
        return []

    monkeypatch.setattr(operations, "discover_mdnssd", scan)
    first, second = await connect(client), await connect(client)
    args = {
        "type": "device/mdnssd-discover",
        "device": "SERIAL",
        "services": [],
        "scan_seconds": 5,
        "confirmed": True,
    }
    task = asyncio.create_task(command(first, **args))
    try:
        await started.wait()
        result = await command(second, **args)
        assert result["error"]["code"] == "conflict"
    finally:
        release.set()
        await task
        await first.close()
        await second.close()


async def test_port_configuration_command_requires_valid_arguments(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Route confirmed port changes through the serialized device operation."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "set_port_configuration", write)
    socket = await connect(client)
    args = {
        "port_id": "0",
        "previous": {"direction": "input"},
        "configurable": True,
        "settings": {"direction": "output"},
        "confirmed": True,
    }
    for patch in (
        {"confirmed": False},
        {"port_id": 0},
        {"configurable": 1},
        {"previous": []},
        {"settings": None},
    ):
        result = await command(
            socket,
            type="device/port-configuration-set",
            device="SERIAL",
            **(args | patch),
        )
        assert result["error"]["code"] == "validation"
    write.assert_not_awaited()
    result = await command(
        socket, type="device/port-configuration-set", device="SERIAL", **args
    )
    assert result == {"id": 1, "result": None}
    assert write.await_args.args[1:] == (
        "0",
        {"direction": "input"},
        True,
        {"direction": "output"},
    )
    assert write.await_args.kwargs == {"confirmed": True}


async def test_managed_port_command_requires_valid_arguments(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Route confirmed managed-port writes through the device coordinator."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "set_managed_port", write)
    socket = await connect(client)
    args = {
        "port_id": "relay",
        "previous": {"direction": "output"},
        "settings": {"state": "open"},
        "confirmed": True,
    }
    for patch in (
        {"confirmed": False},
        {"port_id": 0},
        {"previous": []},
        {"settings": None},
    ):
        result = await command(
            socket, type="device/managed-port-set", device="SERIAL", **(args | patch)
        )
        assert result["error"]["code"] == "validation"
    write.assert_not_awaited()
    assert await command(
        socket, type="device/managed-port-set", device="SERIAL", **args
    ) == {"id": 1, "result": None}
    assert write.await_args.args[1:] == (
        "relay",
        {"direction": "output"},
        {"state": "open"},
    )
    assert write.await_args.kwargs == {"confirmed": True}


async def test_port_output_commands(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Expose output reads and route only confirmed boolean changes."""
    read = AsyncMock(return_value={"0": False})
    write = AsyncMock()
    monkeypatch.setattr(operations, "read_port_states", read)
    monkeypatch.setattr(operations, "set_port_state", write)
    socket = await connect(client)
    result = await command(socket, type="device/port-states", device="SERIAL")
    assert result == {"id": 1, "result": {"0": False}}
    args = {"port_id": "0", "previous": False, "active": True, "confirmed": True}
    for patch in ({"confirmed": False}, {"port_id": 0}, {"previous": 0}, {"active": 1}):
        result = await command(
            socket, type="device/port-state-set", device="SERIAL", **(args | patch)
        )
        assert result["error"]["code"] == "validation"
    write.assert_not_awaited()
    result = await command(
        socket, type="device/port-state-set", device="SERIAL", **args
    )
    assert result == {"id": 1, "result": None}
    assert write.await_args.args[1:] == ("0", False, True)
    assert write.await_args.kwargs == {"confirmed": True}


async def test_application_action_requires_confirmation(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Only explicit confirmed application actions reach the device operation."""
    action = AsyncMock()
    monkeypatch.setattr(operations, "control_application", action)
    socket = await connect(client)
    request = {
        "type": "device/application-action",
        "device": "SERIAL",
        "action": "remove",
        "package": "example",
        "version": "1.0",
        "status": "Stopped",
    }
    for confirmed in (False, 1, None):
        response = await command(socket, **request, confirmed=confirmed)
        assert response["error"]["code"] == "validation"
    action.assert_not_awaited()
    assert await command(socket, **request, confirmed=True) == {"id": 1, "result": None}
    assert action.await_args.args[1:] == ("remove", "example", "1.0", "Stopped")
    assert action.await_args.kwargs == {"confirmed": True}


async def test_application_support_command(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Return lightweight support results and propagate unavailable discovery."""
    support = AsyncMock(return_value={"apis": [], "supported": True})
    monkeypatch.setattr(operations, "application_support", support)
    socket = await connect(client)
    assert await command(
        socket, type="device/application-support", device="SERIAL"
    ) == {"id": 1, "result": {"apis": [], "supported": True}}
    assert support.await_args.args[0].serial == "SERIAL"
    support.side_effect = OperationError(
        "Application support could not be determined.", kind=ErrorKind.UNSUPPORTED
    )
    result = await command(socket, type="device/application-support", device="SERIAL")
    assert result["error"]["code"] == "unsupported"
    assert result["error"]["message"] == "Application support could not be determined."


async def test_application_policy_and_license_commands(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Require confirmation for policy and license writes over the authenticated socket."""
    policy = AsyncMock()
    license_write = AsyncMock()
    monkeypatch.setattr(operations, "set_application_policy", policy)
    monkeypatch.setattr(operations, "manage_application_license", license_write)
    monkeypatch.setattr(
        operations, "application_sdks", AsyncMock(return_value=["acap3"])
    )
    monkeypatch.setattr(operations, "application_policy", AsyncMock(return_value=False))
    socket = await connect(client)
    assert await command(socket, type="device/application-sdks", device="SERIAL") == {
        "id": 1,
        "result": ["acap3"],
    }
    assert await command(socket, type="device/application-policy", device="SERIAL") == {
        "id": 1,
        "result": False,
    }
    policy_request = {
        "type": "device/application-policy-set",
        "device": "SERIAL",
        "previous": False,
        "value": True,
    }
    license_request = {
        "type": "device/application-license-remove",
        "device": "SERIAL",
        "package": "app",
        "version": "1",
        "status": "Stopped",
        "license_status": "Valid",
    }
    for request in (policy_request, license_request):
        assert (await command(socket, **request, confirmed=False))["error"][
            "code"
        ] == "validation"
        assert await command(socket, **request, confirmed=True) == {
            "id": 1,
            "result": None,
        }
    policy.assert_awaited_once()
    license_write.assert_awaited_once()
    assert (await command(socket, **{**policy_request, "previous": 1}, confirmed=True))[
        "error"
    ]["code"] == "validation"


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
    monkeypatch.setattr(server_app, "TemporaryFile", MagicMock(side_effect=OSError()))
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
    assert server_app.MAX_APPLICATION_PACKAGE_SIZE == 1024 * 1024 * 1024
    monkeypatch.setattr(server_app, "MAX_APPLICATION_PACKAGE_SIZE", 3)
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

    monkeypatch.setattr(server_app, "MAX_APPLICATION_PACKAGE_SIZE", 20000)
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
    monkeypatch.setattr(server_app, "TemporaryFile", MagicMock(side_effect=OSError()))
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


async def test_static_assets_and_host_guard(client: TestClient) -> None:
    """Assets require the expected host and are shipped with security headers."""
    response = await client.get("/", headers={"Host": HOST})
    assert response.status == 200
    assert "<axis-app>" in await response.text()
    assert "frame-ancestors 'none'" in response.headers["Content-Security-Policy"]
    response = await client.get("/app.js", headers={"Host": HOST})
    assert response.status == 200
    assert "axis-app" in await response.text()
    assert (await client.get("/", headers={"Host": "attacker.example"})).status == 403
    assert (await client.get("/unknown", headers={"Host": HOST})).status == 404


@pytest.mark.parametrize("origin", [None, "null", "http://attacker.example"])
async def test_websocket_rejects_bad_origin(
    client: TestClient, origin: str | None
) -> None:
    """Browsers from other origins cannot use the local API."""
    headers = {"Host": HOST}
    if origin is not None:
        headers["Origin"] = origin
    response = await client.get("/api/websocket", headers=headers)
    assert response.status == 403


@pytest.mark.parametrize("token", ["wrong", "🔒", None])
async def test_websocket_requires_token(client: TestClient, token: str | None) -> None:
    """An accepted origin still needs the per-run secret."""
    socket = await client.ws_connect("/api/websocket", headers=HEADERS)
    await socket.send_json({"token": token})
    message = await socket.receive()
    assert message.type == WSMsgType.CLOSE
    assert message.data == 1008


async def test_list_returns_only_safe_json(
    client: TestClient, wire_results: dict[str, object]
) -> None:
    """Device summaries serialize discovery timestamps and omit login credentials."""
    socket = await connect(client)
    response = await command(socket, type="devices/list")
    assert response == {"id": 1, "result": wire_results["devices/list"]}
    assert "private-password" not in str(response)
    assert "root" not in str(response)
    await socket.close()


async def test_devices_list_removes_cached_data_for_removed_devices(
    client: TestClient, registry: DeviceRegistry
) -> None:
    """Prune persisted views when a device was removed outside the web server."""
    cache = DeviceViewCache(registry.path)
    cache.write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "product": "Camera",
            "model": "M1",
            "firmware_version": "12",
            "observed_at": "2026-01-01T00:00:00Z",
        },
        1000,
    )
    registry.remove("SERIAL")
    socket = await connect(client)

    assert await command(socket, type="devices/list") == {"id": 1, "result": []}
    assert cache.read()["devices"] == {}
    await socket.close()


async def test_architecture_command_reads_saved_device(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Expose the reported architecture through the authenticated protocol."""
    read = AsyncMock(return_value="armv7hf")
    monkeypatch.setattr(operations, "read_architecture", read)
    socket = await connect(client)
    assert await command(socket, type="device/architecture", device="SERIAL") == {
        "id": 1,
        "result": "armv7hf",
    }
    assert read.await_args.args[0].serial == "SERIAL"


async def test_settings_only_change_the_alias_without_contacting_device(
    client: TestClient, registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Keep passwords server-side and save alias changes without a live read."""
    original = registry.resolve("SERIAL")
    identify = AsyncMock()
    monkeypatch.setattr(operations, "identify", identify)
    socket = await connect(client)
    invalid = await command(socket, type="device/settings", device="")
    assert invalid["error"]["code"] == "invalid_request"
    response = await command(socket, type="device/settings", device="SERIAL")
    assert response["result"]["username"] == original.config.username
    assert "private-password" not in str(response)
    args = {
        "type": "device/configure",
        "device": "SERIAL",
        "host": original.config.host,
        "port": original.config.port,
        "username": original.config.username,
        "password": "",
        "web_proto": original.config.web_proto,
        "verify_ssl": original.config.verify_ssl,
    }
    assert (await command(socket, **args, alias=None))["error"][
        "code"
    ] == "invalid_request"
    result = (await command(socket, **args, alias="  Lobby  "))["result"]
    assert result["device"]["alias"] == "Lobby"
    assert not result["connection_changed"]
    original.alias = "Lobby"
    assert registry.resolve("SERIAL") == original
    result = (await command(socket, **args, alias="SERIAL"))["result"]
    assert result["device"]["alias"] == ""
    identify.assert_not_awaited()
    await socket.close()


async def test_connection_settings_require_verified_identity(
    client: TestClient, registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Never reuse the saved password at a new address or commit an unverified change."""
    original = registry.resolve("SERIAL")
    args = {
        "type": "device/configure",
        "device": "SERIAL",
        "alias": "Lobby",
        "host": "192.0.2.10",
        "port": 8443,
        "username": "operator",
        "password": "replacement",
        "web_proto": "https",
        "verify_ssl": True,
    }
    socket = await connect(client)
    identify = AsyncMock()
    monkeypatch.setattr(operations, "identify", identify)
    for overrides in ({"password": ""}, {"host": "user@camera.local"}):
        response = await command(socket, **(args | overrides))
        assert response["error"]["code"] == "validation"
    identify.assert_not_awaited()

    identify.return_value = DeviceRecord("OTHER", original.config)
    assert (await command(socket, **args))["error"]["code"] == "conflict"
    assert registry.resolve("SERIAL") == original

    identify.side_effect = OperationError("Unreachable.", kind=ErrorKind.CONNECTION)
    response = await command(socket, **args)
    assert response["error"]["code"] == "connection"
    assert "protocol" in response["error"]["message"]
    assert registry.resolve("SERIAL") == original

    async def concurrent_update(config: ConnectionSettings) -> DeviceRecord:
        registry.update_alias("SERIAL", "Updated elsewhere")
        return DeviceRecord("SERIAL", config)

    identify.side_effect = concurrent_update
    assert (await command(socket, **args))["error"]["code"] == "storage"
    assert registry.resolve("SERIAL").config == original.config

    identify.side_effect = None
    identify.return_value = original
    response = await command(socket, **args)
    assert response["result"]["connection_changed"]
    assert "replacement" not in str(response)
    assert registry.resolve("SERIAL").config == ConnectionSettings(
        "192.0.2.10",
        "operator",
        "replacement",
        port=8443,
        web_proto="https",
        verify_ssl=True,
    )
    await socket.close()


async def test_discovery_is_explicit_and_does_not_update_registry(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, object],
) -> None:
    """Return announced devices without changing the saved device configuration."""
    discover = AsyncMock(return_value=wire_results["devices/discover"])
    monkeypatch.setattr(server_discovery, "discover_axis_devices", discover)
    before = registry.load()
    socket = await connect(client)
    assert await command(socket, type="devices/list") == {
        "id": 1,
        "result": wire_results["devices/list"],
    }
    discover.assert_not_awaited()
    assert await command(socket, type="devices/discover") == {
        "id": 1,
        "result": wire_results["devices/discover"],
    }
    discover.assert_awaited_once_with()
    assert registry.load() == before
    await socket.close()


async def test_streams_discovery_without_authorizing_provisional_devices(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Keep the request open for updates and require a final result before connecting."""
    finish = asyncio.Event()
    entry = {
        "name": "Entrance",
        "host": "192.0.2.2",
        "macaddress": "00:40:8c:01:02:03",
    }

    async def discover(
        *, on_device: Callable[[dict[str, str]], Awaitable[None]]
    ) -> list[dict[str, str]]:
        await on_device(entry)
        await finish.wait()
        return [entry]

    monkeypatch.setattr(server_discovery, "discover_axis_devices", discover)
    socket = await connect(client)
    await socket.send_json({"id": 2, "type": "devices/discover", "stream": True})
    assert await socket.receive_json(timeout=2) == {
        "id": 2,
        "type": "discovery/device",
        "device": entry,
    }
    attempt = await command(
        socket,
        type="devices/test-connection",
        host=entry["host"],
        username="root",
        password="test-password",
        verify_ssl=True,
    )
    assert attempt["error"]["code"] == "validation"
    finish.set()
    assert await socket.receive_json(timeout=2) == {"id": 2, "result": [entry]}
    await socket.close()


async def test_web_network_settings_control_discovery(
    client: TestClient, registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Persist choices and scan only available selected IPv4 addresses."""
    adapters = [
        NetworkInterface("lan", "Ethernet", ("192.0.2.10", "192.0.2.11"), True),
        NetworkInterface("vpn", "VPN", ("192.0.2.30",), False),
        NetworkInterface("other", "Other", ("192.0.2.20",), True),
    ]
    monkeypatch.setattr(server_discovery, "network_interfaces", lambda: adapters)
    monkeypatch.setattr(server_settings, "network_interfaces", lambda: adapters)
    discover = AsyncMock(return_value=[])
    monkeypatch.setattr(server_discovery, "discover_axis_devices", discover)
    socket = await connect(client)
    assert (await command(socket, type="server/settings"))["result"]["selected"] is None
    for invalid in (
        {},
        {"interfaces": []},
        {"interfaces": ["other", "other"]},
        {"interfaces": ["unknown"]},
        {"interfaces": [None]},
    ):
        response = await command(socket, type="server/configure", **invalid)
        assert response["error"]["code"] == "invalid_request"
    response = await command(socket, type="server/configure", interfaces=["lan", "vpn"])
    assert response["result"]["selected"] == ["lan", "vpn"]
    assert DeviceRegistry(registry.path).web_discovery_interfaces() == ["lan", "vpn"]
    await socket.send_json({"id": 2, "type": "devices/discover", "stream": True})
    warning = await socket.receive_json(timeout=2)
    assert warning["type"] == "discovery/warning"
    assert "vpn" in warning["message"]
    assert await socket.receive_json(timeout=2) == {"id": 2, "result": []}
    assert discover.call_args.kwargs["interfaces"] == ["192.0.2.10", "192.0.2.11"]

    adapters[:] = [adapters[1]]
    settings = (await command(socket, type="server/settings"))["result"]
    assert any(
        item["name"] == "lan" and item["addresses"] == []
        for item in settings["interfaces"]
    )
    await socket.send_json({"id": 3, "type": "devices/discover", "stream": True})
    assert (await socket.receive_json(timeout=2))["type"] == "discovery/warning"
    assert (await socket.receive_json(timeout=2))["error"]["message"] == (
        "No selected network interface is up with an IPv4 address."
    )
    assert discover.await_count == 1
    assert (await command(socket, type="server/configure", interfaces=None))["result"][
        "selected"
    ] is None
    assert registry.web_discovery_interfaces() is None
    await command(socket, type="devices/discover")
    discover.assert_awaited_with()
    await socket.close()


async def test_server_cache_clear_requires_confirmation_and_preserves_devices(
    client: TestClient, registry: DeviceRegistry
) -> None:
    """Clear only persisted view data after explicit confirmation."""
    cache = DeviceViewCache(registry.path)
    cache.write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "product": "Camera",
            "model": "M1",
            "firmware_version": "12",
            "observed_at": "2026-01-01T00:00:00Z",
        },
        1000,
    )
    socket = await connect(client)

    response = await command(socket, type="server/cache-clear")
    assert response["error"]["code"] == "invalid_request"
    for confirmation in (None, False, 1, "true"):
        response = await command(
            socket, type="server/cache-clear", confirmed=confirmation
        )
        assert response["error"]["code"] == "invalid_request"
    assert set(cache.read()["devices"]) == {"SERIAL"}

    assert await command(socket, type="server/cache-clear", confirmed=True) == {
        "id": 1,
        "result": None,
    }
    assert cache.read()["devices"] == {}
    assert registry.resolve("SERIAL").serial == "SERIAL"
    await socket.close()


async def test_acap_folder_settings_and_catalog(
    client: TestClient, registry: DeviceRegistry, tmp_path: Path
) -> None:
    """Persist and scan a server-side folder without changing discovery settings."""
    folder = tmp_path / "acaps"
    folder.mkdir()
    create_package(folder / "package.eap", signed=True)
    socket = await connect(client)
    response = await command(
        socket, type="server/configure", interfaces=None, acap_folder=str(folder)
    )
    assert response["result"]["acap_folder"] == str(folder)
    assert DeviceRegistry(registry.path).web_acap_folder() == str(folder)
    response = await command(socket, type="acap/scan")
    assert response["result"]["packages"][0]["signature"] == "present_unverified"
    assert response["result"]["packages"][0]["name"] == "example"
    response = await command(
        socket, type="server/configure", interfaces=None, acap_folder="relative"
    )
    assert response["error"]["code"] == "invalid_request"
    assert registry.web_acap_folder() == str(folder)
    response = await command(
        socket,
        type="server/configure",
        interfaces=None,
        acap_folder=str(tmp_path / "missing"),
    )
    assert response["error"]["message"] == (
        "ACAP folder does not exist or is not a directory."
    )
    assert registry.web_acap_folder() == str(folder)
    response = await command(
        socket, type="server/configure", interfaces=None, acap_folder=None
    )
    assert response["result"]["acap_folder"] is None
    await socket.close()


async def test_partial_server_settings_preserve_other_tabs(
    client: TestClient,
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Save each group without overwriting newer settings from another tab."""
    monkeypatch.setattr(
        server_discovery,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "Ethernet", ("192.0.2.10",), True)],
    )
    monkeypatch.setattr(
        server_settings,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "Ethernet", ("192.0.2.10",), True)],
    )
    tab_a = await connect(client)
    tab_b = await connect(client)
    assert (await command(tab_a, type="server/settings"))["result"]["selected"] is None
    await command(tab_b, type="server/configure", interfaces=["lan"])
    result = await command(tab_a, type="server/configure", acap_folder=str(tmp_path))
    assert result["result"]["selected"] == ["lan"]
    assert registry.web_discovery_interfaces() == ["lan"]
    result = await command(tab_b, type="server/configure", interfaces=None)
    assert result["result"]["acap_folder"] == str(tmp_path)
    assert registry.web_acap_folder() == str(tmp_path)
    for invalid in ({"interfaces": "lan"}, {"acap_folder": 1}, {"acap_folder": ""}):
        assert (await command(tab_a, type="server/configure", **invalid))["error"][
            "code"
        ] == "invalid_request"
    await command(tab_a, type="server/configure", acap_folder=None)
    assert registry.web_acap_folder() is None
    await tab_a.close()
    await tab_b.close()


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


async def test_catalog_commands_validate_context_and_device(
    registry: DeviceRegistry,
) -> None:
    """Reject catalog commands without a catalog or a valid device identifier."""
    with pytest.raises(ValueError, match=r"^$"):
        await server_commands._execute(
            MagicMock(), registry, {"type": "acap/catalog"}, {}
        )
    catalog = server_catalogs._AcapCatalog(registry)
    with pytest.raises(ValueError, match=r"^$"):
        await server_commands._execute(
            MagicMock(),
            registry,
            {"type": "device/acap-updates", "device": ""},
            {},
            catalog=catalog,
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
        server_app._snapshot_acap(str(tmp_path), path.name, "a" * 64, snapshot)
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
            server_app._snapshot_acap(str(tmp_path), path.name, "a" * 64, snapshot)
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
            server_app._snapshot_acap(str(tmp_path), path.name, "a" * 64, snapshot)


async def test_browse_server_folders(client: TestClient, tmp_path: Path) -> None:
    """Browse directories without including files or changing saved settings."""
    (tmp_path / "Zebra").mkdir()
    (tmp_path / "alpha").mkdir()
    (tmp_path / "file.eap").write_bytes(b"package")
    (tmp_path / "link").symlink_to(tmp_path / "alpha", target_is_directory=True)
    resolved = await asyncio.to_thread(tmp_path.resolve)
    socket = await connect(client)
    result = await command(socket, type="server/browse-folders", path=str(tmp_path))
    assert result["result"] == {
        "path": str(resolved),
        "parent": str(resolved.parent),
        "directories": [
            {"name": name, "path": str(resolved / name)}
            for name in ("alpha", "link", "Zebra")
        ],
    }
    result = await command(
        socket, type="server/browse-folders", path=str(tmp_path / "alpha")
    )
    assert result["result"]["parent"] == str(resolved)
    assert result["result"]["directories"] == []
    result = await command(socket, type="server/browse-folders", path="relative")
    assert result["error"]["code"] == "invalid_request"
    result = await command(
        socket, type="server/browse-folders", path=str(tmp_path / "missing")
    )
    assert result["error"]["message"] == (
        "Cannot browse this folder; check its path and permissions."
    )
    result = await command(socket, type="server/browse-folders", path=None)
    assert result["result"]["path"] == str(Path.home().resolve())
    await socket.close()


def test_folder_browser_reports_limits_and_permission_errors(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Report oversized and inaccessible directories instead of hiding entries."""
    (tmp_path / "one").mkdir()
    (tmp_path / "two").mkdir()
    monkeypatch.setattr(server_settings, "MAX_FOLDER_ENTRIES", 1)
    with pytest.raises(OperationError, match="too many entries"):
        server_settings._browse_folders(str(tmp_path))
    monkeypatch.setattr(
        server_catalogs.os, "scandir", MagicMock(side_effect=PermissionError)
    )
    with pytest.raises(OperationError, match="check its path and permissions"):
        server_settings._browse_folders(str(tmp_path))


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


async def test_firmware_catalog_command_requires_catalog(
    registry: DeviceRegistry,
) -> None:
    """Do not execute the command without its server catalog service."""
    with pytest.raises(ValueError, match=r"^$"):
        await server_commands._execute(
            MagicMock(), registry, {"type": "firmware/catalog"}, {}
        )


async def test_firmware_catalog_wire_response(
    client: TestClient, wire_results: dict[str, object]
) -> None:
    """Keep the empty catalog response aligned with the shared wire fixture."""
    socket = await connect(client)
    assert (await command(socket, type="firmware/catalog"))["result"] == wire_results[
        "firmware/catalog"
    ]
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
    """Only newer and unorderable images are offered for a known device."""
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
    } == {"new.bin": "newer"}
    assert {
        item["image"]["filename"]: item["comparison"]
        for item in result["matches"]["S2"]
    } == {"old.bin": "unknown", "equal.bin": "unknown", "new.bin": "unknown"}
    assert result["devices"]["SERIAL"]["firmware_version"] == "12.10"
    await socket.close()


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
        if active == server_app.STARTUP_DEVICE_READ_CONCURRENCY:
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
    assert maximum == server_app.STARTUP_DEVICE_READ_CONCURRENCY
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
        if len(calls) == server_app.STARTUP_DEVICE_READ_CONCURRENCY:
            started.set()
        await release.wait()
        finished += 1
        if finished == server_app.STARTUP_DEVICE_READ_CONCURRENCY:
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
    assert len(calls) == server_app.STARTUP_DEVICE_READ_CONCURRENCY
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


async def test_firmware_catalog_stops_pending_scan_on_shutdown(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Cancel a still-running scan when the web application shuts down."""
    started = asyncio.Event()

    async def hold(_catalog: server_catalogs._FirmwareCatalog) -> dict[str, Any]:
        started.set()
        await asyncio.Event().wait()
        return {}

    monkeypatch.setattr(server_catalogs._FirmwareCatalog, "_scan", hold)
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765))
    await asyncio.wait_for(started.wait(), 2)
    await client.close()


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
        server_app._snapshot_firmware(str(tmp_path), path.name, image.digest, snapshot)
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
        server_app._snapshot_firmware(str(tmp_path), path.name, image.digest, snapshot)
    monkeypatch.setattr(
        server_catalogs, "open_image", MagicMock(side_effect=OSError("private path"))
    )
    with (
        BytesIO() as snapshot,
        pytest.raises(
            server_catalogs.FirmwareCatalogError, match="check folder permissions"
        ),
    ):
        server_app._snapshot_firmware(str(tmp_path), path.name, image.digest, snapshot)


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
    original = server_app._snapshot_firmware

    def snapshot(*args: Any) -> Any:
        result = original(*args)
        registry.update_web_settings(
            None, None, firmware_folder=None, update_firmware_folder=True
        )
        return result

    monkeypatch.setattr(server_app, "_snapshot_firmware", snapshot)
    response = await client.post(endpoint, json=body, headers=headers)
    assert "folder changed" in (await response.json())["error"]["message"]
    registry.update_web_settings(
        None, None, firmware_folder=str(tmp_path), update_firmware_folder=True
    )
    monkeypatch.setattr(server_app, "_snapshot_firmware", original)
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
        server_app, "_snapshot_firmware", MagicMock(side_effect=OSError("private path"))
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
    original = server_app._snapshot_acap

    def snapshot(*args: Any) -> Any:
        package = original(*args)
        registry.update_web_settings(None, None)
        return package

    monkeypatch.setattr(server_app, "_snapshot_acap", snapshot)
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
    assert result["error"]["code"] == "operation"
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


async def test_network_settings_report_inventory_failures(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Keep local interface errors distinct from device connection errors."""
    monkeypatch.setattr(
        server_discovery,
        "network_interfaces",
        MagicMock(
            side_effect=OperationError(
                "Cannot list local network interfaces.", kind=ErrorKind.CONNECTION
            )
        ),
    )
    monkeypatch.setattr(
        server_settings,
        "network_interfaces",
        MagicMock(
            side_effect=OperationError(
                "Cannot list local network interfaces.", kind=ErrorKind.CONNECTION
            )
        ),
    )
    socket = await connect(client)
    response = await command(socket, type="server/settings")
    assert response["error"]["message"] == "Cannot list local network interfaces."
    await socket.close()


async def test_changed_network_settings_do_not_reuse_startup_scan(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """A first client scan uses new settings, not an earlier in-flight scan."""
    started, finish = asyncio.Event(), asyncio.Event()

    async def discover(
        *,
        on_device: Callable[[dict[str, str]], Awaitable[None]] | None = None,
        interfaces: list[str] | None = None,
    ) -> list[dict[str, str]]:
        if interfaces is None:
            started.set()
            await finish.wait()
        return []

    mock = AsyncMock(side_effect=discover)
    monkeypatch.setattr(server_discovery, "discover_axis_devices", mock)
    monkeypatch.setattr(
        server_discovery,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "LAN", ("192.0.2.10",), True)],
    )
    monkeypatch.setattr(
        server_settings,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "LAN", ("192.0.2.10",), True)],
    )
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    await asyncio.wait_for(started.wait(), 2)
    socket = await connect(client)
    await command(socket, type="server/configure", interfaces=["lan"])
    assert await command(socket, type="devices/discover", stream=True) == {
        "id": 1,
        "result": [],
    }
    assert mock.call_args.kwargs["interfaces"] == ["192.0.2.10"]
    finish.set()
    await socket.close()


async def test_startup_warning_is_replayed_to_late_client(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """An authenticated late client receives the startup scan warning."""
    registry.update_web_discovery_interfaces(["lan", "vpn"])
    monkeypatch.setattr(
        server_discovery,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "LAN", ("192.0.2.10",), True)],
    )
    monkeypatch.setattr(
        server_settings,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "LAN", ("192.0.2.10",), True)],
    )
    done = asyncio.Event()

    async def discover(**kwargs: object) -> list[dict[str, str]]:
        done.set()
        return []

    monkeypatch.setattr(server_discovery, "discover_axis_devices", discover)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    await asyncio.wait_for(done.wait(), 2)
    socket = await connect(client)
    await socket.send_json({"id": 2, "type": "devices/discover", "stream": True})
    assert (await socket.receive_json(timeout=2))["message"].endswith("vpn")
    assert await socket.receive_json(timeout=2) == {"id": 2, "result": []}
    await socket.close()


async def test_startup_warning_is_streamed_to_waiting_client(
    registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Deliver warnings raised after an authenticated client subscribes."""
    release = asyncio.Event()

    async def discover(
        selected: list[str] | None,
        publish: Callable[[dict[str, str]], Awaitable[None]],
        warn: Callable[[str], Awaitable[None]],
    ) -> list[dict[str, str]]:
        await release.wait()
        await warn("An interface is unavailable.")
        return []

    monkeypatch.setattr(server_discovery, "_web_discovery", discover)
    startup = server_discovery._StartupDiscovery(registry)
    warn = AsyncMock()
    waiting = asyncio.create_task(startup.results(AsyncMock(), warn))
    await asyncio.sleep(0)
    release.set()
    assert await waiting == []
    warn.assert_awaited_once_with("An interface is unavailable.")


async def test_startup_discovery_is_shared_and_authorized_per_socket(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Replay and stream a startup scan without authorizing provisional results."""
    first = {"name": "First", "host": "192.0.2.2", "macaddress": "00:40:8c:01:02:03"}
    second = {"name": "Second", "host": "192.0.2.3", "macaddress": "00:40:8c:01:02:04"}
    started, next_device, published, finish = (asyncio.Event() for _ in range(4))

    async def discover(
        *, on_device: Callable[[dict[str, str]], Awaitable[None]]
    ) -> list[dict[str, str]]:
        await on_device(first)
        started.set()
        await next_device.wait()
        await on_device(second)
        published.set()
        await finish.wait()
        return [first, second]

    mock = AsyncMock(side_effect=discover)
    monkeypatch.setattr(server_discovery, "discover_axis_devices", mock)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    await asyncio.wait_for(started.wait(), 2)
    socket = await connect(client)
    other = await connect(client)
    await socket.send_json({"id": 2, "type": "devices/discover", "stream": True})
    await other.send_json({"id": 3, "type": "devices/discover", "stream": True})
    assert (await socket.receive_json(timeout=2))["device"] == first
    assert (await other.receive_json(timeout=2))["device"] == first
    args = {
        "type": "devices/test-connection",
        "host": first["host"],
        "username": "root",
        "password": "test-password",
        "verify_ssl": True,
    }
    assert (await command(other, **args))["error"]["code"] == "validation"
    await socket.close()
    next_device.set()
    await asyncio.wait_for(published.wait(), 2)
    assert (await other.receive_json(timeout=2))["device"] == second
    identify = AsyncMock(
        return_value=DeviceRecord("NEW", ConnectionSettings("x", "x", "x"))
    )
    monkeypatch.setattr(operations, "identify", identify)
    finish.set()
    assert await other.receive_json(timeout=2) == {"id": 3, "result": [first, second]}
    assert await command(other, **args) == {"id": 1, "result": "NEW"}
    mock.assert_awaited_once()
    late = await connect(client)
    assert (await command(late, **args))["error"]["code"] == "validation"
    await late.send_json({"id": 4, "type": "devices/discover", "stream": True})
    assert (await late.receive_json(timeout=2))["device"] == first
    assert (await late.receive_json(timeout=2))["device"] == second
    assert await late.receive_json(timeout=2) == {"id": 4, "result": [first, second]}
    nonstream = await connect(client)
    assert await command(nonstream, type="devices/discover") == {
        "id": 1,
        "result": [first, second],
    }
    mock.assert_awaited_once()
    await nonstream.close()
    await late.send_json({"id": 5, "type": "devices/discover", "stream": True})
    assert (await late.receive_json(timeout=2))["device"] == first
    assert (await late.receive_json(timeout=2))["device"] == second
    assert await late.receive_json(timeout=2) == {"id": 5, "result": [first, second]}
    assert mock.await_count == 2
    await late.close()
    await other.close()


async def test_startup_discovery_expires_and_manual_scans_are_fresh(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Completed old startup results are not reused, nor are manual scans."""
    startup_done = asyncio.Event()
    calls = 0

    async def discover(
        *, on_device: Callable[[dict[str, str]], Awaitable[None]]
    ) -> list[dict[str, str]]:
        nonlocal calls
        calls += 1
        entry = {
            "name": str(calls),
            "host": "192.0.2.2",
            "macaddress": "00:40:8c:01:02:03",
        }
        if calls == 1:
            startup_done.set()
        await on_device(entry)
        return [entry]

    monkeypatch.setattr(server_discovery, "discover_axis_devices", discover)
    monkeypatch.setattr(server_discovery, "STARTUP_DISCOVERY_MAX_AGE", 0.0)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    await asyncio.wait_for(startup_done.wait(), 2)
    socket = await connect(client)
    for expected in ("2", "3"):
        await socket.send_json({"id": 2, "type": "devices/discover", "stream": True})
        assert (await socket.receive_json(timeout=2))["device"]["name"] == expected
        assert (await socket.receive_json(timeout=2))["result"][0]["name"] == expected
    await socket.close()


async def test_startup_discovery_failure_and_shutdown(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Report startup failures and cancel a running scan on application cleanup."""
    failure = AsyncMock(side_effect=OperationError("failed", kind=ErrorKind.CONNECTION))
    monkeypatch.setattr(server_discovery, "discover_axis_devices", failure)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    socket = await connect(client)
    response = await command(socket, type="devices/discover", stream=True)
    assert response["error"]["code"] == "connection"
    assert "Startup device discovery failed" in caplog.text
    await client.close()

    started, cancelled = asyncio.Event(), asyncio.Event()

    async def running(
        *, on_device: Callable[[dict[str, str]], Awaitable[None]]
    ) -> list[dict[str, str]]:
        started.set()
        try:
            await asyncio.Event().wait()
        finally:
            cancelled.set()
        return []

    monkeypatch.setattr(server_discovery, "discover_axis_devices", running)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    await asyncio.wait_for(started.wait(), 2)
    await client.close()
    assert cancelled.is_set()


@pytest.mark.parametrize(
    ("failure", "code", "message"),
    [
        (
            OperationError("Unusable interface.", kind=ErrorKind.CONNECTION),
            "connection",
            "Device discovery failed. Check this computer's local network access and try again.",
        ),
        (TimeoutError(), "timeout", "Device discovery timed out. Try again."),
    ],
)
async def test_discovery_errors(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    failure: Exception,
    code: str,
    message: str,
) -> None:
    """Report scan failures without suggesting edits to a saved device."""
    monkeypatch.setattr(
        server_discovery, "discover_axis_devices", AsyncMock(side_effect=failure)
    )
    socket = await connect(client)
    assert await command(socket, type="devices/discover") == {
        "id": 1,
        "error": {"code": code, "message": message},
    }
    await socket.close()


@pytest.mark.parametrize(
    ("options", "port", "proto"),
    [({}, 0, "https"), ({"port": 8080, "web_proto": "http"}, 8080, "http")],
)
async def test_save_authenticates_discovered_target_without_overwriting(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, object],
    options: dict[str, object],
    port: int,
    proto: str,
) -> None:
    """Require the current socket's scan and use live identity, not advertised serial."""
    monkeypatch.setattr(
        server_discovery,
        "discover_axis_devices",
        AsyncMock(return_value=wire_results["devices/discover"]),
    )

    async def identify(settings: ConnectionSettings) -> DeviceRecord:
        return DeviceRecord("LIVE-SERIAL", settings, model="Live model")

    login = AsyncMock(side_effect=identify)
    monkeypatch.setattr(operations, "identify", login)
    args = {
        "type": "devices/save",
        "host": "192.0.2.2",
        "username": "root",
        "password": "device-test-password",
        "alias": "Entrance",
        "verify_ssl": False,
        **options,
    }
    socket = await connect(client)
    assert (await command(socket, **args))["error"]["code"] == "validation"
    await command(socket, type="devices/discover")
    other_socket = await connect(client)
    assert (await command(other_socket, **args))["error"]["code"] == "validation"
    await other_socket.close()
    assert (await command(socket, **(args | {"verify_ssl": "false"})))["error"][
        "code"
    ] == "invalid_request"
    for invalid_connection, code in (
        ({"port": True}, "invalid_request"),
        ({"port": 65536}, "storage"),
        ({"web_proto": "ftp"}, "storage"),
        ({"web_proto": None}, "invalid_request"),
    ):
        response = await command(socket, **(args | invalid_connection))
        assert response["error"]["code"] == code
    login.assert_not_awaited()

    assert await command(socket, **args) == {"id": 1, "result": "LIVE-SERIAL"}
    record = registry.resolve("LIVE-SERIAL")
    assert record.alias == "Entrance"
    assert record.model == "Live model"
    assert record.discovery is not None
    assert record.discovery.macaddress == "00:40:8c:01:02:03"
    assert record.config == ConnectionSettings(
        "192.0.2.2", "root", "device-test-password", port=port, web_proto=proto
    )
    login.assert_awaited_once_with(record.config)
    assert (await command(socket, **(args | {"password": "replacement"})))["error"] == {
        "code": "storage",
        "message": "This device is already saved.",
    }
    assert registry.resolve("LIVE-SERIAL") == record
    assert "device-test-password" not in str(await command(socket, type="devices/list"))
    await socket.close()


async def test_connection_checks_do_not_save(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, object],
) -> None:
    """Test discovered and saved connections using the same guards as saving."""
    monkeypatch.setattr(
        server_discovery,
        "discover_axis_devices",
        AsyncMock(return_value=wire_results["devices/discover"]),
    )
    before = registry.load()
    original = before["SERIAL"]
    config = original.config
    identify = AsyncMock(return_value=original)
    monkeypatch.setattr(operations, "identify", identify)
    socket = await connect(client)
    args = {
        "host": config.host,
        "port": config.port,
        "username": config.username,
        "password": "",
        "web_proto": config.web_proto,
        "verify_ssl": config.verify_ssl,
    }
    saved = args | {"type": "device/test-connection", "device": original.serial}
    response = await command(socket, **(saved | {"port": "443"}))
    assert response["error"]["code"] == "invalid_request"
    response = await command(socket, **(saved | {"host": "192.0.2.2"}))
    assert response["error"]["code"] == "validation"
    discovered = args | {
        "type": "devices/test-connection",
        "host": "192.0.2.2",
        "password": "test-password",
    }
    assert (await command(socket, **discovered))["error"]["code"] == "validation"
    identify.assert_not_awaited()

    assert await command(socket, **saved) == {"id": 1, "result": "SERIAL"}
    identify.assert_awaited_once_with(config)
    identify.return_value = DeviceRecord("OTHER", config)
    assert (await command(socket, **saved))["error"]["code"] == "conflict"
    await command(socket, type="devices/discover")
    assert await command(socket, **discovered) == {"id": 1, "result": "OTHER"}
    assert registry.load() == before
    await socket.close()


async def test_save_failure_does_not_change_registry(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, object],
) -> None:
    """An HTTPS failure leaves the device unsaved and informs the user."""
    monkeypatch.setattr(
        server_discovery,
        "discover_axis_devices",
        AsyncMock(return_value=wire_results["devices/discover"]),
    )
    monkeypatch.setattr(
        operations,
        "identify",
        AsyncMock(
            side_effect=OperationError("Unavailable.", kind=ErrorKind.CONNECTION)
        ),
    )
    socket = await connect(client)
    await command(socket, type="devices/discover")
    result = await command(
        socket,
        type="devices/save",
        host="192.0.2.2",
        username="root",
        password="device-test-password",
        alias="",
        verify_ssl=True,
    )
    assert result["error"]["code"] == "connection"
    assert "port, protocol" in result["error"]["message"]
    assert list(registry.load()) == ["SERIAL"]
    await socket.close()


async def test_health_and_api_reads(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, object],
) -> None:
    """Dispatch read commands through the shared application operations."""
    snapshot = HealthSnapshot(
        device_information=wire_results["device/health"]["device_information"],
        firmware_version="12",
        model="M1",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
        product="Camera",
        serial="OTHER",
        target=registry.resolve("SERIAL").summary(),
    )
    health = AsyncMock(return_value=snapshot)
    device = MagicMock()
    device.config.password = "private-password"
    device.vapix.interfaces.return_value = {
        "light_control": MagicMock(api_id=ApiId.LIGHT_CONTROL)
    }
    device.vapix.api_discovery.update = AsyncMock(return_value=True)
    device.vapix.api_discovery.values.return_value = [
        Api(
            doc_link="https://developer.axis.com/vapix/network-video/light-control/",
            id="light-control",
            name="Light control",
            status=ApiStatus.OFFICIAL,
            version="1.0",
        )
    ]
    device.vapix.inspect_interfaces = AsyncMock(
        return_value={
            "light_control": InterfaceState(
                name="light_control",
                api_id="light-control",
                api_version="1.0",
                listed=True,
                probe_attempted=False,
                probe_succeeded=False,
                supported=True,
                initialized=True,
                items=1,
            )
        }
    )

    @asynccontextmanager
    async def open_device(_settings: ConnectionSettings) -> AsyncIterator[MagicMock]:
        yield device

    read = AsyncMock(return_value={"state": "on"})
    monkeypatch.setattr(operations, "read_health", health)
    monkeypatch.setattr(operations, "_device", open_device)
    monkeypatch.setattr(operations, "read_interface", read)
    socket = await connect(client)
    for kind in ("device/health", "device/apis", "device/interfaces", "device/read"):
        args = {"name": "light_control"} if kind == "device/read" else {}
        assert await command(socket, type=kind, device="SERIAL", **args) == {
            "id": 1,
            "result": wire_results[kind],
        }
    health.assert_awaited_once()
    read.assert_awaited_once()
    await socket.close()


@pytest.mark.parametrize(
    "name", ["device_configuration.basic_device_info", "device_configuration.mdnssd"]
)
async def test_read_configuration_interface(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, name: str
) -> None:
    """Route the nested read-only interface name to shared operations."""
    read = AsyncMock(return_value={"0": {"allow_anonymous": True}})
    monkeypatch.setattr(operations, "read_interface", read)
    socket = await connect(client)
    result = await command(socket, type="device/read", device="SERIAL", name=name)
    assert result == {"id": 1, "result": {"0": {"allow_anonymous": True}}}
    assert read.await_args.args[1] == name
    await socket.close()


async def test_read_configuration_resource(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Dispatch only valid resource selectors for saved devices."""
    read = AsyncMock(return_value={"status": "success"})
    monkeypatch.setattr(operations, "read_configuration_resource", read)
    socket = await connect(client)
    args = {
        "device": "SERIAL",
        "api_id": "mdnssd",
        "version": "v2",
        "resource": "rest_api",
    }
    assert await command(socket, type="device/configuration-resource", **args) == {
        "id": 1,
        "result": {"status": "success"},
    }
    assert read.await_args.args[1:] == ("mdnssd", "v2", "rest_api")
    args["resource"] = "/config/rest/other"
    result = await command(socket, type="device/configuration-resource", **args)
    assert "error" in result
    assert read.await_count == 1
    await socket.close()


async def test_concurrent_health_requests_share_one_device_read(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Coalesce identical health reads requested by separate browser tabs."""
    snapshot = HealthSnapshot(
        firmware_version="12",
        model="M1",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
        product="Camera",
        serial="SERIAL",
        target=registry.resolve("SERIAL").summary(),
    )
    started = asyncio.Event()
    release = asyncio.Event()

    async def read_health(_record: DeviceRecord) -> HealthSnapshot:
        started.set()
        await release.wait()
        return snapshot

    health = AsyncMock(side_effect=read_health)
    monkeypatch.setattr(operations, "read_health", health)
    first_socket = await connect(client)
    second_socket = await connect(client)
    first = asyncio.create_task(
        command(first_socket, type="device/health", device="SERIAL")
    )
    await started.wait()
    second = asyncio.create_task(
        command(second_socket, type="device/health", device="SERIAL")
    )
    await asyncio.sleep(0.01)
    read_count = health.await_count
    release.set()
    assert (await first)["result"]["serial"] == "SERIAL"
    assert (await second)["result"]["serial"] == "SERIAL"
    assert read_count == 1
    await first_socket.close()
    await second_socket.close()


async def test_health_identity_change_invalidates_an_inflight_view_read(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Prevent an older view result from repopulating cache after identity changes."""
    cache = DeviceViewCache(registry.path)
    cache.write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "product": "Camera",
            "model": "Old model",
            "firmware_version": "11",
            "observed_at": "2026-01-01T00:00:00+00:00",
        },
        1,
    )
    cache.write_view(
        "SERIAL",
        "apis",
        [
            {
                "id": "old-api",
                "name": "Old API",
                "version": "1",
                "status": "official",
                "doc_link": "",
            }
        ],
        1,
    )
    api_started = asyncio.Event()
    release_api = asyncio.Event()

    async def read_apis(_record: DeviceRecord) -> list[dict[str, str]]:
        api_started.set()
        await release_api.wait()
        return [
            {
                "id": "old-api",
                "name": "Old API",
                "version": "1",
                "status": "official",
                "doc_link": "",
            }
        ]

    snapshot = HealthSnapshot(
        firmware_version="12",
        model="New model",
        observed_at=datetime(2026, 1, 2, tzinfo=UTC),
        product="Camera",
        serial="SERIAL",
        target=registry.resolve("SERIAL").summary(),
    )
    monkeypatch.setattr(operations, "list_apis", AsyncMock(side_effect=read_apis))
    monkeypatch.setattr(operations, "read_health", AsyncMock(return_value=snapshot))
    api_socket = await connect(client)
    health_socket = await connect(client)
    api_request = asyncio.create_task(
        command(api_socket, type="device/apis", device="SERIAL")
    )
    await api_started.wait()
    try:
        health_result = await command(
            health_socket, type="device/health", device="SERIAL"
        )
        assert health_result["result"]["model"] == "New model"
    finally:
        release_api.set()
    assert (await api_request)["result"][0]["id"] == "old-api"
    cache_result = await command(health_socket, type="device/cache", device="SERIAL")
    assert "apis" not in cache_result["result"]["views"]
    await api_socket.close()
    await health_socket.close()


async def test_successful_health_read_is_persisted_without_device_target(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Expose the reviewed health snapshot without its connection target."""
    snapshot = HealthSnapshot(
        firmware_version="12",
        model="M1",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
        product="Camera",
        serial="SERIAL",
        target=registry.resolve("SERIAL").summary(),
    )
    monkeypatch.setattr(operations, "read_health", AsyncMock(return_value=snapshot))
    socket = await connect(client)
    health_result = await command(socket, type="device/health", device="SERIAL")
    assert health_result["result"]["serial"] == "SERIAL"
    response = await command(socket, type="device/cache", device="SERIAL")
    saved = response["result"]["views"]["health"]
    assert saved["data"] == {
        "device_information": None,
        "serial": "SERIAL",
        "product": "Camera",
        "model": "M1",
        "firmware_version": "12",
        "observed_at": health_result["result"]["observed_at"],
    }
    assert "target" not in str(response)
    assert "private-password" not in str(response)
    assert saved["refreshed_at"] > 0
    await socket.close()


async def test_cache_write_failure_keeps_successful_device_result(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Report a cache warning without turning a successful read into an error."""
    snapshot = HealthSnapshot(
        firmware_version="12",
        model="M1",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
        product="Camera",
        serial="SERIAL",
        target=registry.resolve("SERIAL").summary(),
    )
    monkeypatch.setattr(operations, "read_health", AsyncMock(return_value=snapshot))

    def fail_write(*_args: object, **_kwargs: object) -> None:
        message = "cache disk full"
        raise StorageError(message)

    monkeypatch.setattr(DeviceViewCache, "write_view", fail_write)
    socket = await connect(client)
    response = await command(socket, type="device/health", device="SERIAL")
    assert response["result"]["serial"] == "SERIAL"
    assert "may not survive a server restart" in response["cache_warning"]
    await socket.close()


async def test_unavailable_cache_is_reported_without_blocking_live_reads(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Return an explicit cache warning while leaving device reads usable."""
    path = registry.path.with_name(registry.path.name + ".web-cache.json")
    path.write_text("{", encoding="utf-8")
    path.chmod(0o600)
    snapshot = HealthSnapshot(
        firmware_version="12",
        model="M1",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
        product="Camera",
        serial="SERIAL",
        target=registry.resolve("SERIAL").summary(),
    )
    monkeypatch.setattr(operations, "read_health", AsyncMock(return_value=snapshot))
    socket = await connect(client)
    listed = await command(socket, type="devices/list")
    assert len(listed["result"]) == 1
    assert "may remain for removed devices" in listed["cache_warning"]
    cached = await command(socket, type="device/cache", device="SERIAL")
    assert cached["result"] == {"views": {}}
    assert "unavailable" in cached["cache_warning"]
    health_result = await command(socket, type="device/health", device="SERIAL")
    assert health_result["result"]["serial"] == "SERIAL"
    assert "cache_warning" in health_result
    assert path.read_text(encoding="utf-8") == "{"
    await socket.close()


async def test_connection_change_removes_persisted_views(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Invalidate the cache for a changed connection target."""
    cache = DeviceViewCache(registry.path)
    cache.write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "product": "Camera",
            "model": "M1",
            "firmware_version": "12",
            "observed_at": "2026-01-01T00:00:00Z",
        },
        1000,
    )
    monkeypatch.setattr(
        server_commands,
        "_configure_saved",
        AsyncMock(
            return_value={
                "device": {"serial": "SERIAL"},
                "connection_changed": True,
            }
        ),
    )
    socket = await connect(client)
    await command(socket, type="device/configure", device="SERIAL")
    assert set(cache.read()["devices"]["SERIAL"]) == {"identity"}
    await socket.close()


async def test_connection_change_reports_cache_removal_failure(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Report when saved views may remain after a connection change."""
    configure_result = {
        "device": {"serial": "SERIAL"},
        "connection_changed": True,
    }
    monkeypatch.setattr(
        server_commands, "_configure_saved", AsyncMock(return_value=configure_result)
    )
    monkeypatch.setattr(
        DeviceViewCache,
        "invalidate_device",
        MagicMock(side_effect=StorageError("cache unavailable")),
    )
    socket = await connect(client)
    response = await command(socket, type="device/configure", device="SERIAL")
    assert response["result"] == configure_result
    assert "may remain after the connection changed" in response["cache_warning"]
    await socket.close()


@pytest.mark.parametrize(
    "message",
    [
        {"type": "delete", "device": "SERIAL"},
        {"type": "device/health", "device": "camera.local"},
        {"type": "device/read", "device": "SERIAL"},
        {"type": "device/cache", "device": ""},
        {"type": "device/restart", "device": ""},
        {"type": "device/health", "device": ""},
        {"type": ["device/health"]},
    ],
)
async def test_invalid_commands(client: TestClient, message: dict[str, object]) -> None:
    """Reject writes, arbitrary hosts, and malformed commands."""
    socket = await connect(client)
    result = await command(socket, **message)
    assert result["error"]["code"] in {"invalid_request", "storage"}
    await socket.close()


async def test_device_cache_and_interface_read_validate_inputs(
    registry: DeviceRegistry,
) -> None:
    """Reject missing device identifiers and interface names at the operation boundary."""
    cache = DeviceViewCache(registry.path)
    with pytest.raises(ValueError, match=r"^$"):
        await server_commands._execute(
            MagicMock(),
            registry,
            {"type": "device/cache", "device": ""},
            {},
            cache=cache,
        )
    with pytest.raises(ValueError, match=r"^$"):
        await server_device_commands._saved_operation(
            registry, "device/read", {"device": "SERIAL"}
        )


@pytest.mark.parametrize(
    "result",
    [
        None,
        [None],
        [{"candidates": None}],
        [{"candidates": [None]}],
        [{"candidates": [{"package": None}]}],
        [{"candidates": [{"package": {"version": None}}]}],
    ],
)
def test_cache_view_data_rejects_invalid_update_results(result: object) -> None:
    """Reject malformed update and candidate records before persisting them."""
    with pytest.raises(StorageError, match="invalid format"):
        server_view_cache._cache_view_data("updates", result)


def test_cache_view_data_persists_candidate_versions() -> None:
    """Keep only the update fields needed to show available versions."""
    result = server_view_cache._cache_view_data(
        "updates",
        [
            {
                "name": "example",
                "version": "1.0",
                "status": "Running",
                "candidates": [{"package": {"version": "2.0"}}],
            }
        ],
    )
    assert result == [
        {
            "name": "example",
            "version": "1.0",
            "status": "Running",
            "candidate_versions": ["2.0"],
        }
    ]


@pytest.mark.parametrize(
    ("kind", "message"),
    [
        (
            ErrorKind.CONNECTION,
            (
                "Cannot reach the device. Check that it is powered on, that this "
                "computer can reach its network, and that its saved address and port are correct."
            ),
        ),
        (
            ErrorKind.TIMEOUT,
            "The device did not respond in time. Check its connection and try again.",
        ),
        (ErrorKind.AUTHENTICATION, "Device unavailable."),
    ],
)
async def test_safe_operation_error(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    kind: ErrorKind,
    message: str,
) -> None:
    """Network failures give recovery advice while other safe errors are preserved."""
    monkeypatch.setattr(
        operations,
        "read_health",
        AsyncMock(side_effect=OperationError("Device unavailable.", kind=kind)),
    )
    socket = await connect(client)
    result = await command(socket, type="device/health", device="SERIAL")
    assert result["error"] == {"code": kind.value, "message": message}
    await socket.close()


async def test_disconnect_cancels_operation(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A disconnected tab does not retain its in-flight device request."""
    started = asyncio.Event()
    cancelled = asyncio.Event()

    async def blocked(*args: object) -> None:
        started.set()
        try:
            await asyncio.Event().wait()
        finally:
            cancelled.set()

    monkeypatch.setattr(operations, "read_health", blocked)
    socket = await connect(client)
    await socket.send_json({"id": 1, "type": "device/health", "device": "SERIAL"})
    await asyncio.wait_for(started.wait(), 2)
    await socket.close()
    await asyncio.wait_for(cancelled.wait(), 2)


async def test_unresponsive_device_times_out_and_allows_retry(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A stalled health read releases its resources and leaves the connection usable."""
    cancelled = asyncio.Event()

    async def blocked(*args: object) -> None:
        try:
            await asyncio.Event().wait()
        finally:
            cancelled.set()

    original_timeout = server_websocket.COMMAND_TIMEOUT
    monkeypatch.setattr(server_coordination, "COMMAND_TIMEOUT", 0.1)
    monkeypatch.setattr(server_websocket, "COMMAND_TIMEOUT", 0.1)
    monkeypatch.setattr(operations, "read_health", blocked)
    socket = await connect(client)
    response = await asyncio.wait_for(
        command(socket, type="device/health", device="SERIAL"), 2
    )
    assert response["error"] == {
        "code": "timeout",
        "message": "The device did not respond in time. Check its connection and try again.",
    }
    assert cancelled.is_set()
    monkeypatch.setattr(server_coordination, "COMMAND_TIMEOUT", original_timeout)
    monkeypatch.setattr(server_websocket, "COMMAND_TIMEOUT", original_timeout)
    response = await asyncio.wait_for(command(socket, type="devices/list"), 2)
    assert response.get("result"), response
    assert response["result"][0]["serial"] == "SERIAL"
    await socket.close()


async def test_duplicate_request_id_closes_socket(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Overlapping requests cannot share a correlation ID."""
    started = asyncio.Event()

    async def blocked(*args: object) -> None:
        started.set()
        await asyncio.Event().wait()

    monkeypatch.setattr(operations, "read_health", blocked)
    socket = await connect(client)
    message = {"id": 7, "type": "device/health", "device": "SERIAL"}
    await socket.send_json(message)
    await asyncio.wait_for(started.wait(), 2)
    await socket.send_json(message)
    assert (await socket.receive()).data == 1008


@pytest.mark.parametrize(
    ("payload", "close_code"),
    [(b"binary", 1003), ("not-json", 1008), ('{"id":true}', 1008)],
)
async def test_invalid_frames(
    client: TestClient, payload: str | bytes, close_code: int
) -> None:
    """Malformed protocol frames close the connection without executing a command."""
    socket = await connect(client)
    if isinstance(payload, bytes):
        await socket.send_bytes(payload)
    else:
        await socket.send_str(payload)
    assert (await socket.receive()).data == close_code


async def test_invalid_auth_frame(client: TestClient) -> None:
    """Malformed authentication data is rejected."""
    socket = await client.ws_connect("/api/websocket", headers=HEADERS)
    await socket.send_str("{")
    assert (await socket.receive()).data == 1008


async def test_busy_connection(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A slow device cannot create unbounded concurrent requests per client."""
    started = asyncio.Event()

    async def blocked(*args: object) -> None:
        started.set()
        await asyncio.Event().wait()

    monkeypatch.setattr(server_app, "MAX_PENDING", 1)
    monkeypatch.setattr(operations, "read_health", blocked)
    socket = await connect(client)
    await socket.send_json({"id": 1, "type": "device/health", "device": "SERIAL"})
    await asyncio.wait_for(started.wait(), 2)
    await socket.send_json({"id": 2, "type": "devices/list"})
    assert (await socket.receive_json())["error"]["code"] == "busy"
    await socket.close()


@pytest.mark.parametrize(
    ("failure", "code"),
    [(TimeoutError(), "timeout"), (RuntimeError("private-password"), "internal")],
)
async def test_unexpected_and_timeout_errors_are_safe(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    failure: Exception,
    code: str,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Timeouts and unexpected exceptions produce safe, actionable responses."""
    monkeypatch.setattr(operations, "read_health", AsyncMock(side_effect=failure))
    socket = await connect(client)
    response = await command(socket, type="device/health", device="SERIAL")
    assert response["error"]["code"] == code
    assert "private-password" not in str(response)
    assert "private-password" not in caplog.text
    await socket.close()


async def test_response_lost_during_send(registry: DeviceRegistry) -> None:
    """A client disconnect during a response does not leak an unhandled exception."""
    socket = MagicMock(
        closed=False, send_json=AsyncMock(side_effect=ConnectionResetError)
    )
    await server_websocket._respond(
        socket, registry, {"id": 1, "type": "devices/list"}, {}
    )
    socket.send_json.assert_awaited_once()


async def test_only_authenticated_clients_prevent_browser_launch(
    aiohttp_client: Callable[..., Any], registry: DeviceRegistry
) -> None:
    """A rejected connection must not count as an existing authorized tab."""
    event = server_launch.Event()
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765, event))
    invalid = await client.ws_connect("/api/websocket", headers=HEADERS)
    await invalid.send_json({"token": "wrong"})
    await invalid.receive()
    assert not event.is_set()
    socket = await connect(client)
    assert event.is_set()
    await socket.close()


async def test_existing_tab_reconnects_after_server_restart(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """A retained token authenticates the tab after restart without opening a browser."""
    token = registry.web_access_token()
    first = await aiohttp_client(server.create_app(registry, token, 8765))
    socket = await first.ws_connect("/api/websocket", headers=HEADERS)
    await socket.send_json({"token": token})
    assert (await socket.receive_json())["type"] == "ready"
    await socket.close()
    await first.close()

    event = server_launch.Event()
    second_token = DeviceRegistry(registry.path).web_access_token()
    second = await aiohttp_client(
        server.create_app(registry, second_token, 8765, event)
    )
    browser = MagicMock()
    monkeypatch.setattr(server_launch, "_open_browser", browser)
    waiting = asyncio.create_task(
        asyncio.to_thread(
            server_launch._open_if_no_client, "http://127.0.0.1:8765/#test", event
        )
    )
    socket = await second.ws_connect("/api/websocket", headers=HEADERS)
    await socket.send_json({"token": token})
    assert (await socket.receive_json())["type"] == "ready"
    await asyncio.wait_for(waiting, timeout=1)
    browser.assert_not_called()
    await socket.close()


@pytest.mark.parametrize("connected", [True, False])
def test_open_browser_only_without_reconnected_client(
    monkeypatch: pytest.MonkeyPatch, connected: bool
) -> None:
    """Wait for a verified client before deciding whether to open the link."""
    event = MagicMock()
    event.wait.return_value = connected
    browser = MagicMock()
    monkeypatch.setattr(server_launch, "_open_browser", browser)
    server_launch._open_if_no_client("http://127.0.0.1:8765/#test-token", event)
    event.wait.assert_called_once_with(server_launch.BROWSER_RECONNECT_WAIT)
    if connected:
        browser.assert_not_called()
    else:
        browser.assert_called_once()


def test_slow_reconnecting_tab_prevents_browser_launch(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Allow a reconnect delayed beyond the previous three-second window."""
    event = MagicMock()
    event.wait.side_effect = lambda timeout: timeout >= 5
    browser = MagicMock()
    monkeypatch.setattr(server_launch, "_open_browser", browser)

    server_launch._open_if_no_client("http://127.0.0.1:8765/#test-token", event)

    browser.assert_not_called()


def test_server_starts_only_on_loopback(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], tmp_path: Path
) -> None:
    """Only after listening, print the private link and open it in a browser."""
    browser_thread = MagicMock()
    thread_factory = MagicMock(return_value=browser_thread)
    monkeypatch.setattr(server_launch, "Thread", thread_factory)
    runner = MagicMock(side_effect=lambda *args, **kwargs: kwargs["print"]("listening"))
    monkeypatch.setattr(server_launch.web, "run_app", runner)
    monkeypatch.setattr(
        server_launch.DeviceRegistry, "web_access_token", lambda _: "temporary-token"
    )
    server.run_server(tmp_path / "test", 8766)
    assert "http://127.0.0.1:8766/#temporary-token" in capsys.readouterr().out
    assert runner.call_args.kwargs["host"] == "127.0.0.1"
    assert runner.call_args.kwargs["port"] == 8766
    event = thread_factory.call_args.kwargs["args"][1]
    assert isinstance(event, server_launch.Event)
    thread_factory.assert_called_once_with(
        target=server_launch._open_if_no_client,
        args=("http://127.0.0.1:8766/#temporary-token", event),
        daemon=True,
    )
    browser_thread.start.assert_called_once()


@pytest.mark.parametrize(
    "failure",
    [False, OSError("no browser"), server_launch.webbrowser.Error("no browser")],
)
def test_browser_launch_failure(
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    failure: bool | Exception,
) -> None:
    """A failed browser launch leaves the printed link usable without exposing it again."""
    browser = MagicMock()
    if isinstance(failure, Exception):
        browser.side_effect = failure
    else:
        browser.return_value = failure
    monkeypatch.setattr(server_launch.webbrowser, "open", browser)
    server_launch._open_browser("http://127.0.0.1:8766/#private-token")
    browser.assert_called_once_with("http://127.0.0.1:8766/#private-token")
    assert "use the private URL above" in capsys.readouterr().err


def test_browser_launch_success(monkeypatch: pytest.MonkeyPatch) -> None:
    """The browser receives the complete private URL."""
    browser = MagicMock(return_value=True)
    monkeypatch.setattr(server_launch.webbrowser, "open", browser)
    server_launch._open_browser("http://127.0.0.1:8766/#private-token")
    browser.assert_called_once_with("http://127.0.0.1:8766/#private-token")


def test_server_does_not_open_browser_when_port_is_busy(
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    tmp_path: Path,
) -> None:
    """A bind failure must not launch a link to another process on that port."""
    thread_factory = MagicMock()
    monkeypatch.setattr(server_launch, "Thread", thread_factory)
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        listener.listen()
        port = listener.getsockname()[1]
        with pytest.raises(OSError, match=r"(?i)address already in use|only one usage"):
            server.run_server(tmp_path / "test", port)
    thread_factory.assert_not_called()
    assert "private URL" not in capsys.readouterr().out
