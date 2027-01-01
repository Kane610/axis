"""Test listing event types and listening to live events over each transport."""

import asyncio
from typing import TYPE_CHECKING, Any
from unittest.mock import MagicMock, patch

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from axis.errors import Forbidden, RequestError, Unauthorized
from axis.models.event import Event, EventOperation, EventTopic
from axis.rtsp import Signal

if TYPE_CHECKING:
    from app.application.records import DeviceRecord


async def test_list_events(record: DeviceRecord, device: MagicMock) -> None:
    """Event definitions retain structured data rather than string booleans."""
    device.vapix.event_instances.values.return_value = [
        {"topic": "Motion", "stateful": True, "data": {"password": "hidden"}}
    ]
    assert await operations.list_events(record) == [
        {"topic": "Motion", "stateful": True, "data": {}}
    ]


def _event(topic: str = "Motion") -> Event:
    return Event(
        id="1",
        is_tripped=True,
        operation=EventOperation.CHANGED,
        source="sensor",
        state="true",
        topic=topic,
        topic_base=EventTopic.UNKNOWN,
        data={"password": "hidden", "value": True},
    )


def _assert_listener_closed(device: MagicMock) -> None:
    device.event.subscribe.return_value.assert_called_once_with()
    device.stream.stop.assert_called_once_with()
    assert device.stream.connection_status_callback == []
    assert device.config.session.closed


@pytest.mark.parametrize(
    ("mode", "enabled", "forced"),
    [("auto", False, False), ("rtsp", False, False), ("event", True, True)],
)
async def test_listener_transport_and_terminal_failure(
    record: DeviceRecord,
    device: MagicMock,
    mode: str,
    enabled: bool,
    forced: bool,
) -> None:
    """Stored/explicit transport choices work and repeated failures terminate."""
    emitted: list[object] = []

    def start() -> None:
        callback = device.stream.connection_status_callback[0]
        callback(Signal.PLAYING)
        callback(Signal.PLAYING)
        callback(Signal.DATA)
        device.event.subscribe.call_args.args[0](_event())
        callback(Signal.FAILED)
        callback(Signal.FAILED)

    device.stream.start.side_effect = start
    with pytest.raises(operations.OperationError, match="connection failed"):
        await operations.listen(record, emitted.append, stream_mode=mode)
    assert device.config.websocket_enabled is enabled
    assert device.config.websocket_force is forced
    assert emitted == [
        {
            "id": "1",
            "is_tripped": True,
            "operation": "Changed",
            "source": "sensor",
            "state": "true",
            "topic": "Motion",
            "topic_base": "unknown",
            "data": {"value": True},
        }
    ]
    _assert_listener_closed(device)


async def test_auto_keeps_websocket_flags(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Automatic mode does not silently turn off persisted forced WebSockets."""
    record.config.websocket_enabled = True
    record.config.websocket_force = True
    device.stream.start.side_effect = lambda: device.stream.connection_status_callback[
        0
    ](Signal.FAILED)
    with pytest.raises(operations.OperationError, match="connection failed"):
        await operations.listen(record, lambda _: None)
    assert device.config.websocket_enabled
    assert device.config.websocket_force
    _assert_listener_closed(device)


async def test_live_events_fall_back_to_rtsp(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Prefer advertised WebSocket, then retry RTSP after transport failure."""
    ready = asyncio.Event()
    emitted: list[object] = []
    retries: list[bool] = []
    flags: list[tuple[bool, bool]] = []
    device.stream.use_websocket = True

    def start() -> None:
        flags.append((device.config.websocket_enabled, device.config.websocket_force))
        callback = device.stream.connection_status_callback[0]
        if len(flags) == 1:
            device.stream.use_websocket = False
            callback(Signal.FAILED)
        else:
            callback(Signal.PLAYING)
            device.event.subscribe_all.call_args.args[0](_event())

    device.stream.start.side_effect = start
    transports: list[str] = []
    task = asyncio.create_task(
        operations.listen_live(
            record,
            emitted.append,
            ready.set,
            lambda: retries.append(True),
            transports.append,
        )
    )
    await asyncio.wait_for(ready.wait(), 1)
    task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await task
    assert flags == [(True, False), (False, False)]
    assert retries == [True]
    assert transports == ["websocket", "rtsp"]
    assert emitted[0]["topic"] == "Motion"
    assert device.event.subscribe_all.call_count == 2
    assert device.stream.stop.call_count == 2
    assert device.stream.connection_status_callback == []


@pytest.mark.parametrize("refusal", [Unauthorized(401), Forbidden(403)])
async def test_live_events_name_a_refused_login(
    record: DeviceRecord, device: MagicMock, refusal: Exception
) -> None:
    """A stream only says that it failed; RTSP would refuse the login as well."""
    device.vapix.user_groups.get_user_groups.side_effect = refusal
    device.stream.use_websocket = True
    device.stream.start.side_effect = lambda: device.stream.connection_status_callback[
        0
    ](Signal.FAILED)
    with pytest.raises(
        OperationError, match=f"connection failed.*{refusal.status}"
    ) as caught:
        await operations.listen_live(record, lambda _: None, lambda: None)
    assert caught.value.kind == ErrorKind.AUTHENTICATION
    assert device.stream.start.call_count == 1
    assert device.stream.stop.call_count == 1


async def test_live_events_do_not_retry_rtsp_or_callback_failure(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Do not retry RTSP failures or callback failures as transport fallback."""
    device.stream.use_websocket = False
    device.stream.start.side_effect = lambda: device.stream.connection_status_callback[
        0
    ](Signal.FAILED)
    with pytest.raises(OperationError, match="connection failed"):
        await operations.listen_live(record, lambda _: None, lambda: None)
    assert device.stream.start.call_count == 1

    device.stream.use_websocket = True
    device.stream.start.reset_mock()

    def start() -> None:
        device.event.subscribe_all.call_args.args[0](_event())

    def failed_callback(_: object) -> None:
        msg = "private"
        raise ValueError(msg)

    device.stream.start.side_effect = start
    with pytest.raises(OperationError, match="callback failed"):
        await operations.listen_live(record, failed_callback, lambda: None)
    assert device.stream.start.call_count == 1


async def test_live_events_redact_sensitive_derived_values(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Do not leak sensitive event items through their derived state or source ID."""
    emitted: list[object] = []

    def start() -> None:
        event = Event.decode(
            {
                "topic": "custom",
                "source": "password",
                "source_idx": "source-secret",
                "type": "token",
                "value": "event-secret",
                "values": {"token": "event-secret", "safe": "visible"},
            }
        )
        device.event.subscribe_all.call_args.args[0](event)
        device.stream.connection_status_callback[0](Signal.FAILED)

    device.stream.use_websocket = False
    device.stream.start.side_effect = start
    with (
        patch.object(operations.events.time, "time", return_value=1.5),
        pytest.raises(OperationError, match="connection failed"),
    ):
        await operations.listen_live(record, emitted.append, lambda: None)
    assert emitted == [
        {
            "library": {"support": "unsupported"},
            "received_at": 1500,
            "operation": "Unknown",
            "source": "password",
            "topic": "custom",
            "topic_base": "unknown",
            "data": {
                "source": "password",
                "type": "token",
                "topic": "custom",
                "values": {"safe": "visible"},
            },
        }
    ]


async def test_live_events_show_whose_credential_it_was(
    record: DeviceRecord, device: MagicMock
) -> None:
    """The entry list of an intercom tells which credential was let in."""
    emitted: list[dict[str, Any]] = []

    def start() -> None:
        event = Event.decode(
            {
                "topic": "tns1:Device/tnsaxis:Intercom/ELAccessGranted",
                "type": "CredentialId",
                "value": "card-17",
                "values": {"Source": "Internal", "CredentialId": "card-17"},
            }
        )
        device.event.subscribe_all.call_args.args[0](event)
        device.stream.connection_status_callback[0](Signal.FAILED)

    device.stream.use_websocket = False
    device.stream.start.side_effect = start
    with pytest.raises(OperationError, match="connection failed"):
        await operations.listen_live(record, emitted.append, lambda: None)
    (payload,) = emitted
    assert payload["state"] == "card-17"
    assert payload["data"]["values"] == {
        "Source": "Internal",
        "CredentialId": "card-17",
    }


@pytest.mark.parametrize(
    ("data", "library"),
    [
        (
            {"topic": "tns1:Device/tnsaxis:IO/Port", "source_idx": "1", "value": "1"},
            {"support": "supported", "active": True, "rule": "value"},
        ),
        (
            {
                "topic": "tns1:Device/tnsaxis:Light/Status",
                "source_idx": "0",
                "value": "OFF",
            },
            {"support": "supported", "active": False, "rule": "topic"},
        ),
        (
            {
                "topic": "tns1:Device/tnsaxis:Light/Status",
                "type": "token",
                "value": "ON",
            },
            {"support": "supported"},
        ),
        ({"topic": "custom/event", "value": "1"}, {"support": "unsupported"}),
        (
            {"topic": "tns1:RuleEngine/tnsaxis:VMD3/timer", "value": "1"},
            {"support": "filtered"},
        ),
    ],
)
async def test_live_events_describe_library_reading(
    record: DeviceRecord,
    device: MagicMock,
    data: dict[str, str],
    library: dict[str, object],
) -> None:
    """Show whether the library delivers an event and how it reads its state."""
    emitted: list[dict[str, Any]] = []

    def start() -> None:
        device.event.subscribe_all.call_args.args[0](Event.decode(data))
        device.stream.connection_status_callback[0](Signal.FAILED)

    device.stream.use_websocket = False
    device.stream.start.side_effect = start
    with pytest.raises(OperationError, match="connection failed"):
        await operations.listen_live(record, emitted.append, lambda: None)
    (payload,) = emitted
    assert payload["library"] == library
    assert isinstance(payload["received_at"], int)
    assert "is_tripped" not in payload


async def test_live_events_transport_callback_failure(
    record: DeviceRecord, device: MagicMock
) -> None:
    """A failing transport callback stops cleanly and is not retried over RTSP."""
    device.stream.use_websocket = True

    def fail(_: str) -> None:
        msg = "private"
        raise ValueError(msg)

    with pytest.raises(OperationError, match="Event callback failed"):
        await operations.listen_live(record, lambda _: None, lambda: None, None, fail)
    device.stream.start.assert_not_called()


@pytest.mark.parametrize(
    ("source", "visible"),
    [
        ("VideoSourceConfigurationToken", True),
        ("VideoSourceToken", True),
        ("ProfileToken", True),
        ("AccessToken", False),
        ("AuthToken", False),
        ("Token", False),
    ],
)
async def test_live_events_show_reference_tokens(
    record: DeviceRecord, device: MagicMock, source: str, visible: bool
) -> None:
    """Show ONVIF reference-token IDs, hide credentials, and omit misleading fields."""
    emitted: list[dict[str, Any]] = []

    def start() -> None:
        event = Event.decode(
            {
                "operation": {},
                "topic": "tns1:VideoSource/tnsaxis:DayNightVision",
                "source": source,
                "source_idx": "1",
                "type": "day",
                "value": "1",
            }
        )
        device.event.subscribe_all.call_args.args[0](event)
        device.stream.connection_status_callback[0](Signal.FAILED)

    device.stream.use_websocket = False
    device.stream.start.side_effect = start
    with pytest.raises(OperationError, match="connection failed"):
        await operations.listen_live(record, emitted.append, lambda: None)
    (payload,) = emitted
    assert ("id" in payload) is visible
    assert ("source_idx" in payload["data"]) is visible
    assert "is_tripped" not in payload
    assert "operation" not in payload["data"]
    assert payload["state"] == "1"


async def test_live_events_ready_callback_failure(
    record: DeviceRecord, device: MagicMock
) -> None:
    """A failed status callback terminates cleanly rather than stranding startup."""
    device.stream.use_websocket = True
    device.stream.start.side_effect = lambda: device.stream.connection_status_callback[
        0
    ](Signal.PLAYING)

    def fail() -> None:
        msg = "private"
        raise ValueError(msg)

    with pytest.raises(OperationError, match="Event callback failed"):
        await operations.listen_live(record, lambda _: None, fail)
    assert device.stream.start.call_count == 1


async def test_listener_topic_filter(record: DeviceRecord, device: MagicMock) -> None:
    """Topic filtering uses event.topic, never the unrelated source identifier."""
    emitted: list[object] = []

    def start() -> None:
        on_event = device.event.subscribe.call_args.args[0]
        on_event(_event("Other"))
        on_event(_event("Motion"))
        device.stream.connection_status_callback[0](Signal.FAILED)

    device.stream.start.side_effect = start
    with pytest.raises(operations.OperationError, match="connection failed"):
        await operations.listen(record, emitted.append, topic="Motion")
    assert len(emitted) == 1
    _assert_listener_closed(device)


@pytest.mark.parametrize("connected", [False, True])
async def test_listener_callback_failure(
    record: DeviceRecord, device: MagicMock, connected: bool
) -> None:
    """Callback failures are surfaced safely both during and after startup."""

    def emit(_: object) -> None:
        raise RuntimeError(record.config.password)

    def start() -> None:
        if connected:
            device.stream.connection_status_callback[0](Signal.PLAYING)
        device.event.subscribe.call_args.args[0](_event())

    device.stream.start.side_effect = start
    with pytest.raises(operations.OperationError, match="Event callback failed"):
        await operations.listen(record, emit)
    _assert_listener_closed(device)


async def test_listener_cancelled(record: DeviceRecord, device: MagicMock) -> None:
    """External cancellation propagates after unsubscribing and closing sessions."""
    started = asyncio.Event()

    def start() -> None:
        device.stream.connection_status_callback[0](Signal.PLAYING)
        started.set()

    device.stream.start.side_effect = start
    task = asyncio.create_task(operations.listen(record, lambda _: None))
    await started.wait()
    task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await task
    _assert_listener_closed(device)


@pytest.mark.parametrize("task_state", ["none", "success", "cancelled", "failure"])
async def test_listener_startup_tasks(
    record: DeviceRecord,
    device: MagicMock,
    monkeypatch: pytest.MonkeyPatch,
    task_state: str,
) -> None:
    """Stalled, failed, and cancelled transport tasks cannot strand the listener."""
    monkeypatch.setattr(operations.events, "STARTUP_TIMEOUT", 0.01)

    async def transport() -> None:
        if task_state == "failure":
            raise RuntimeError(record.config.password)
        if task_state == "cancelled":
            raise asyncio.CancelledError

    def start() -> None:
        if task_state != "none":
            device.stream.background_tasks.add(asyncio.create_task(transport()))

    device.stream.start.side_effect = start
    message = "connection failed" if task_state == "failure" else "startup timed out"
    with pytest.raises(operations.OperationError, match=message):
        await operations.listen(record, lambda _: None)
    assert all(task.done() for task in device.stream.background_tasks)
    _assert_listener_closed(device)


@pytest.mark.parametrize("stage", ["discovery", "start"])
async def test_listener_exception_cleanup(
    record: DeviceRecord, device: MagicMock, stage: str
) -> None:
    """Failures before transport startup still clean up registered callbacks."""
    target = (
        device.vapix.api_discovery.update
        if stage == "discovery"
        else device.stream.start
    )
    target.side_effect = RequestError(record.config.password)
    with pytest.raises(operations.OperationError, match="Device operation failed"):
        await operations.listen(record, lambda _: None)
    _assert_listener_closed(device)


async def test_listener_unknown_mode(record: DeviceRecord, device: MagicMock) -> None:
    """An invalid stream selector fails before making network requests."""
    with pytest.raises(operations.OperationError, match="Unknown event stream mode"):
        await operations.listen(record, lambda _: None, stream_mode="invalid")
    device.vapix.api_discovery.update.assert_not_awaited()


async def test_listener_discovery_timeout(
    record: DeviceRecord, device: MagicMock, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The startup deadline includes discovery, not just stream negotiation."""
    monkeypatch.setattr(operations.events, "STARTUP_TIMEOUT", 0.01)
    never = asyncio.Event()
    device.vapix.api_discovery.update.side_effect = never.wait
    with pytest.raises(operations.OperationError, match="startup timed out"):
        await operations.listen(record, lambda _: None)
    device.stream.start.assert_not_called()
    _assert_listener_closed(device)


async def test_listener_stop_failure_cleanup(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Even a broken transport stop cannot prevent unsubscribe and session close."""
    device.stream.start.side_effect = lambda: device.stream.connection_status_callback[
        0
    ](Signal.FAILED)
    device.stream.stop.side_effect = RuntimeError(record.config.password)
    with pytest.raises(operations.OperationError, match="Device operation failed"):
        await operations.listen(record, lambda _: None)
    _assert_listener_closed(device)


@pytest.mark.parametrize("failure", ["disconnect", "pipe"])
async def test_listener_failures_after_startup(
    record: DeviceRecord, device: MagicMock, failure: str
) -> None:
    """Disconnects and broken output pipes terminate after the listener is playing."""
    started = asyncio.Event()

    def start() -> None:
        device.stream.connection_status_callback[0](Signal.PLAYING)
        started.set()

    def emit(_: object) -> None:
        raise BrokenPipeError(record.config.password)

    device.stream.start.side_effect = start
    task = asyncio.create_task(operations.listen(record, emit))
    await started.wait()
    await asyncio.sleep(0)
    if failure == "disconnect":
        device.stream.connection_status_callback[0](Signal.FAILED)
        message = "connection failed"
    else:
        device.event.subscribe.call_args.args[0](_event())
        message = "Event callback failed"
    with pytest.raises(operations.OperationError, match=message):
        await task
    _assert_listener_closed(device)
