"""List the events a device can send and listen to them as they happen."""

import asyncio
import re
import time
from typing import TYPE_CHECKING

from app.application.errors import ErrorKind, OperationError
from axis.interfaces.events.event_manager import BLACK_LISTED_TOPICS
from axis.models.events.event import TOPIC_TO_STATE, EventTopic
from axis.rtsp import Signal

if TYPE_CHECKING:
    from collections.abc import Callable

    from app.application.records import DeviceRecord
    from axis.models.events.event import Event

from app.application.operations.connection import (
    _device,
    _private,
    _refused_login,
    _row,
    _unavailable,
    normalize_payload,
)

STARTUP_TIMEOUT = 30.0


async def list_events(record: DeviceRecord) -> list[dict[str, object]]:
    """List the event types and sources advertised by the device."""
    async with _device(record.config) as device:
        if not await device.vapix.event_instances.update():
            raise await _unavailable(
                device, "Device event definitions are unavailable."
            )
        return [
            _row(event, device.config.password)
            for event in device.vapix.event_instances.values()
        ]


_REFERENCE_TOKEN = re.compile(r"[A-Za-z]*(?:Source|Configuration|Profile|Node)Token")


def _reference_token(key: str) -> bool:
    """Return whether a key names an ONVIF reference token, a public identifier.

    Such tokens name a video source, profile, or configuration, for example
    ``VideoSourceConfigurationToken``; they are not credentials.
    """
    return bool(_REFERENCE_TOKEN.fullmatch(key)) and not _private(
        key.removesuffix("Token")
    )


def _live_event_payload(event: Event, password: str) -> dict[str, object]:
    payload = _row(event, password)
    # is_tripped is only meaningful for topics the library maps to binary
    # sensors; for others (such as metadata readings) it reads as an alarm.
    payload.pop("is_tripped", None)
    details = payload.get("data")
    if isinstance(details, dict) and not isinstance(details.get("operation"), str):
        details.pop("operation", None)
    if _private(str(event.data.get("type", ""))):
        payload.pop("state", None)
        if isinstance(details, dict):
            details.pop("value", None)
    if _private(event.source) and not _reference_token(event.source):
        payload.pop("id", None)
        if isinstance(details, dict):
            details.pop("source_idx", None)
    payload["library"] = _library_reading(event, hidden="state" not in payload)
    payload["received_at"] = round(time.time() * 1000)
    return payload


def _library_reading(event: Event, *, hidden: bool) -> dict[str, object]:
    """Describe what the event manager does with an event, for library developers.

    Unsupported topics and filtered topics never reach subscribers such as Home
    Assistant. For delivered events, ``active`` is the library's ``is_tripped``
    reading and ``rule`` says whether it comes from a topic's explicit state
    mapping or from the generic reading of the value. The reading is left out
    when the event's value is hidden.
    """
    if event.topic_base is EventTopic.UNKNOWN:
        return {"support": "unsupported"}
    if event.topic in BLACK_LISTED_TOPICS:
        return {"support": "filtered"}
    reading: dict[str, object] = {"support": "supported"}
    if not hidden:
        reading["active"] = event.is_tripped
        reading["rule"] = "topic" if event.topic_base in TOPIC_TO_STATE else "value"
    return reading


async def listen(
    record: DeviceRecord,
    emit: Callable[[object], None],
    topic: str | None = None,
    stream_mode: str = "auto",
    *,
    all_events: bool = False,
    on_ready: Callable[[], None] | None = None,
    on_transport: Callable[[str], None] | None = None,
) -> None:
    """Send each received event to a callback until cancelled or the stream fails.

    ``auto`` preserves stored WebSocket settings; ``rtsp`` disables WebSockets,
    ``event`` forces WebSocket, and ``prefer`` selects it when advertised.
    ``all_events`` includes topics normally filtered by the event manager.
    STARTUP_TIMEOUT limits the wait for the first healthy connection.
    """
    if stream_mode not in {"auto", "rtsp", "event", "prefer"}:
        msg = "Unknown event stream mode."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        if stream_mode != "auto":
            device.config.websocket_enabled = stream_mode in {"event", "prefer"}
            device.config.websocket_force = stream_mode == "event"
        loop = asyncio.get_running_loop()
        connected: asyncio.Future[None] = loop.create_future()
        finished: asyncio.Future[None] = loop.create_future()

        def fail(message: str, kind: ErrorKind = ErrorKind.CONNECTION) -> None:
            future = finished if connected.done() else connected
            if not future.done():
                future.set_exception(OperationError(message, kind=kind))

        def on_event(event: Event) -> None:
            if topic is not None and event.topic != topic:
                return
            try:
                payload = (
                    _live_event_payload(event, device.config.password)
                    if all_events
                    else normalize_payload(event, device.config.password)
                )
                emit(payload)
            except Exception:  # noqa: BLE001 - callbacks must not strand the listener
                fail("Event callback failed.", ErrorKind.OPERATION)

        def on_signal(signal: Signal) -> None:
            if signal == Signal.FAILED:
                fail("Event stream connection failed.")
            elif signal == Signal.PLAYING and not connected.done():
                try:
                    if on_ready is not None:
                        on_ready()
                except Exception:  # noqa: BLE001 - callbacks must not strand the listener
                    fail("Event callback failed.", ErrorKind.OPERATION)
                else:
                    connected.set_result(None)

        def on_task(task: asyncio.Task[None]) -> None:
            if not task.cancelled() and task.exception() is not None:
                fail("Event stream connection failed.")

        unsubscribe = (
            device.event.subscribe_all(on_event)
            if all_events
            else device.event.subscribe(on_event)
        )
        device.stream.connection_status_callback.append(on_signal)
        tasks: tuple[asyncio.Task[None], ...] = ()
        try:
            try:
                async with asyncio.timeout(STARTUP_TIMEOUT):
                    await device.vapix.api_discovery.update()
                    device.enable_events()
                    if on_transport is not None:
                        on_transport(
                            "websocket" if device.stream.use_websocket else "rtsp"
                        )
                    device.stream.start()
                    tasks = tuple(device.stream.background_tasks)
                    for task in tasks:
                        task.add_done_callback(on_task)
                    await connected
            except TimeoutError:
                msg = "Event stream startup timed out."
                raise OperationError(msg, kind=ErrorKind.TIMEOUT) from None
            except OperationError as err:
                # A stream does not say why it could not connect.
                refused = (
                    await _refused_login(device, str(err))
                    if err.kind == ErrorKind.CONNECTION
                    else None
                )
                raise refused or err from None
            await finished
        finally:
            device.stream.connection_status_callback.remove(on_signal)
            tasks = tuple(set(tasks) | device.stream.background_tasks)
            try:
                device.stream.stop()
            finally:
                unsubscribe()
                if tasks:
                    await asyncio.gather(*tasks, return_exceptions=True)
                for future in (connected, finished):
                    if not future.done():
                        future.cancel()
                    elif not future.cancelled():
                        future.exception()


async def listen_live(
    record: DeviceRecord,
    emit: Callable[[object], None],
    on_ready: Callable[[], None],
    on_retry: Callable[[], None] | None = None,
    on_transport: Callable[[str], None] | None = None,
) -> None:
    """Receive all decoded events, falling back from WebSocket to RTSP on failure.

    ``on_transport`` receives ``websocket`` or ``rtsp`` before each connection.
    """
    transport = ""

    def select_transport(selected: str) -> None:
        nonlocal transport
        transport = selected
        if on_transport is None:
            return
        try:
            on_transport(selected)
        except Exception:  # noqa: BLE001 - callbacks must not strand the listener
            msg = "Event callback failed."
            raise OperationError(msg, kind=ErrorKind.OPERATION) from None

    try:
        await listen(
            record,
            emit,
            stream_mode="prefer",
            all_events=True,
            on_ready=on_ready,
            on_transport=select_transport,
        )
    except OperationError as err:
        if transport != "websocket" or err.kind not in {
            ErrorKind.CONNECTION,
            ErrorKind.TIMEOUT,
        }:
            raise
        if on_retry is not None:
            on_retry()
        await listen(
            record,
            emit,
            stream_mode="rtsp",
            all_events=True,
            on_ready=on_ready,
            on_transport=select_transport,
        )
