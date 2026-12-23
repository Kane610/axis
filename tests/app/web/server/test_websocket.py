"""Test page access, WebSocket authentication, and command error handling."""

import asyncio
import hashlib
import logging
import re
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

from aiohttp import WSMsgType
import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from app.application.sessions import shared_session
from app.web.server import (
    connections as server_connections,
    coordination as server_coordination,
    notices as server_notices,
    websocket as server_websocket,
)

from tests.app.web.helpers import (
    HEADERS,
    HOST,
    TOKEN,
    command,
    connect,
    offline_request,
)

if TYPE_CHECKING:
    from aiohttp.test_utils import TestClient

    from app.application.storage import DeviceRegistry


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


async def test_ready_names_the_served_web_client(client: TestClient) -> None:
    """The ready message carries a hash of the served bundle, so pages can reload."""
    response = await client.get("/app.js", headers={"Host": HOST})
    served = hashlib.sha256(await response.read()).hexdigest()
    socket = await client.ws_connect("/api/websocket", headers=HEADERS)
    await socket.send_json({"token": TOKEN})
    assert (await socket.receive_json())["build"] == served
    await socket.close()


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
        (
            ErrorKind.AUTHENTICATION,
            (
                "Device unavailable. Check the username and password saved for "
                "this device."
            ),
        ),
        (
            ErrorKind.OPERATION,
            (
                "Device unavailable. To see what was sent and what the device "
                "answered, open Device requests at the bottom of the device dialog."
            ),
        ),
        (ErrorKind.VALIDATION, "Device unavailable."),
    ],
)
async def test_safe_operation_error(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    kind: ErrorKind,
    message: str,
) -> None:
    """Network failures give recovery advice; other errors keep their text and a next step."""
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
    assert cancelled.is_set()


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

    monkeypatch.setattr(server_connections, "MAX_PENDING", 1)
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
        offline_request(registry, {"id": 1, "type": "devices/list"}, socket=socket)
    )
    socket.send_json.assert_awaited_once()


async def test_cache_notice_reaches_other_connections(
    client: TestClient, wire_results: dict[str, object]
) -> None:
    """A cache notice goes to every other connection, not back to its sender."""
    sender = await connect(client)
    other = await connect(client)
    change = wire_results["cache/changed"]
    assert await command(
        sender, type="cache/notify", change={**change, "extra": "dropped"}
    ) == {"id": 1, "result": None}
    assert await other.receive_json() == {"type": "cache/changed", "result": change}
    assert "type" not in await command(other, type="devices/list")
    assert "type" not in await command(sender, type="devices/list")
    await other.close()
    assert await command(
        sender, type="cache/notify", change={"type": "cache-cleared"}
    ) == {"id": 1, "result": None}
    await sender.close()


@pytest.mark.parametrize(
    "change",
    [
        None,
        "cache-cleared",
        {"type": "unknown"},
        {"type": "device-changed"},
        {"type": "device-removed", "serial": ""},
        {"type": "device-removed", "serial": 7},
        {"type": "device-changed", "serial": "S" * 129},
    ],
)
async def test_invalid_cache_notice_is_rejected(
    client: TestClient, change: object
) -> None:
    """A malformed notice is refused and nothing is forwarded."""
    sender = await connect(client)
    other = await connect(client)
    assert await command(sender, type="cache/notify", change=change) == {
        "id": 1,
        "error": {
            "code": "invalid_request",
            "message": "Invalid command or arguments.",
        },
    }
    assert "type" not in await command(other, type="devices/list")
    await sender.close()
    await other.close()


async def test_cache_notice_skips_a_closed_connection() -> None:
    """A connection that drops while a notice is sent does not stop the others."""
    sender = MagicMock()
    gone = MagicMock(closed=False)
    gone.send_json = AsyncMock(side_effect=ConnectionResetError)
    closed = MagicMock(closed=True)
    closed.send_json = AsyncMock()
    present = MagicMock(closed=False)
    present.send_json = AsyncMock()
    change = {"type": "cache-cleared"}
    await server_notices._relay_cache_change(
        [sender, gone, closed, present], sender, change
    )
    sender.send_json.assert_not_called()
    closed.send_json.assert_not_called()
    present.send_json.assert_awaited_once_with(
        {"type": "cache/changed", "result": change}
    )


async def test_command_timing_is_logged_only_at_debug_level(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Debug logging names the command, its duration, requests and outcome only."""
    monkeypatch.setattr(
        operations,
        "read_health",
        AsyncMock(side_effect=OperationError("x", kind=ErrorKind.TIMEOUT)),
    )
    socket = await connect(client)
    caplog.set_level(logging.WARNING, logger="app.web.timing")
    await command(socket, type="devices/list")
    assert "app.web.timing" not in caplog.text
    caplog.set_level(logging.DEBUG, logger="app.web.timing")
    await command(socket, type="devices/list")
    await command(socket, type="device/health", device="SERIAL")
    await command(socket, type="x" * 65)
    lines = [r.getMessage() for r in caplog.records if r.name == "app.web.timing"]
    assert len(lines) == 3
    assert re.fullmatch(r"devices/list: \d+ ms, 0 device requests, ok", lines[0])
    assert lines[1].startswith("device/health: ")
    assert lines[1].endswith(", 0 device requests, timeout")
    assert "SERIAL" not in lines[1]
    assert lines[2].startswith("invalid command: ")
    await socket.close()


async def test_only_reads_share_device_connections(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Reads run on a shared session that shutdown closes; writes never do."""
    shared = {}

    async def read(*_args: object) -> list[object]:
        shared["read"] = shared_session(False)
        return []

    async def write(*_args: object, **_kwargs: object) -> None:
        shared["write"] = shared_session(False)

    monkeypatch.setattr(operations, "list_apis", read)
    monkeypatch.setattr(operations, "restart_device", write)
    socket = await connect(client)
    assert "error" not in await command(socket, type="device/apis", device="SERIAL")
    assert "error" not in await command(
        socket, type="device/restart", device="SERIAL", confirmed=True
    )
    assert shared["write"] is None
    assert not shared["read"].closed
    await socket.close()
    await client.close()
    assert shared["read"].closed
