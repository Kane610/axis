"""Test live event streams over the WebSocket."""

import asyncio
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from app.web.server import (
    connections as server_connections,
    events as server_events,
    websocket as server_websocket,
)

from tests.app.web.helpers import connect

if TYPE_CHECKING:
    from collections.abc import Callable

    from aiohttp.test_utils import TestClient

    from app.application.records import DeviceRecord
    from app.application.storage import DeviceRegistry


CHECK_CONNECTION = (
    "Check that the device is powered on, that this computer can reach its "
    "network, and that its saved address and port are correct."
)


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


async def test_a_method_is_followed_as_events_are(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The same stream has what a method follows, until the client stops it."""
    stopped = asyncio.Event()

    async def follow(
        record: DeviceRecord,
        interface: str,
        method: str,
        values: dict[str, str],
        emit: Callable[[object], None],
        *,
        on_ready: Callable[[], None],
    ) -> None:
        assert (record.serial, interface, method) == ("SERIAL", "intercom", "subscribe")
        on_ready()
        emit(values)
        try:
            await asyncio.Event().wait()
        finally:
            stopped.set()

    monkeypatch.setattr(operations, "follow_interface_method", follow)
    socket = await connect(client)
    start = {
        "type": "device/events-start",
        "device": "SERIAL",
        "interface": "intercom",
        "method": "subscribe",
    }
    await socket.send_json({**start, "id": 10, "values": {"topics": "a"}})
    assert (await socket.receive_json())["type"] == "events/ready"
    assert await socket.receive_json() == {
        "id": 10,
        "type": "events/event",
        "result": {"topics": "a"},
    }
    await socket.send_json({"id": 11, "type": "device/events-stop", "stream": 10})
    assert await socket.receive_json() == {"id": 11, "result": None}
    assert stopped.is_set()
    await socket.send_json({**start, "id": 12})
    assert "invalid event stream" in (await socket.receive_json())["error"]["message"]
    await socket.close()


@pytest.mark.parametrize("failure", ["ended", "connection", "login", "unexpected"])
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
        if failure in {"connection", "login"}:
            msg = "Safe stream error."
            kind = "authentication" if failure == "login" else failure
            raise OperationError(msg, kind=ErrorKind(kind))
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
            "ended": f"Event stream ended. {CHECK_CONNECTION}",
            "connection": f"Safe stream error. {CHECK_CONNECTION}",
            "login": (
                "Safe stream error. Check the username and password for this device."
            ),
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
    monkeypatch.setattr(server_connections, "MAX_PENDING", 1)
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
    assert sent[-1]["error"]["message"] == f"Event stream ended. {CHECK_CONNECTION}"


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
