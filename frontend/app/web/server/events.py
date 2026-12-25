"""Stream a device's live events, or one of its services, to one WebSocket client."""

import asyncio
from collections import deque
import logging
from typing import TYPE_CHECKING, Any

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from app.web.server.errors import with_next_step

if TYPE_CHECKING:
    from collections.abc import Coroutine

    from aiohttp import web

    from app.application.records import DeviceRecord
    from app.application.storage import DeviceRegistry


LOGGER = logging.getLogger(__name__)
MAX_EVENT_QUEUE = 1000


class _EventBuffer:
    """Hold pending stream messages, dropping the oldest events when full.

    Status messages are never dropped. ``dropped`` counts discarded events.
    """

    def __init__(self) -> None:
        self._items: deque[tuple[str, object]] = deque()
        self._events = 0
        self._available = asyncio.Event()
        self.dropped = 0

    def __bool__(self) -> bool:
        return bool(self._items)

    def put(self, kind: str, value: object = None) -> None:
        if kind == "event":
            if self._events >= MAX_EVENT_QUEUE:
                self._drop_oldest_event()
            self._events += 1
        self._items.append((kind, value))
        self._available.set()

    def _drop_oldest_event(self) -> None:
        status: list[tuple[str, object]] = []
        while (item := self._items.popleft())[0] != "event":
            status.append(item)
        self._items.extendleft(reversed(status))
        self._events -= 1
        self.dropped += 1

    async def get(self) -> tuple[str, object]:
        while not self._items:
            self._available.clear()
            await self._available.wait()
        item = self._items.popleft()
        if item[0] == "event":
            self._events -= 1
        return item


def _follow(
    record: DeviceRecord, service: object, buffer: _EventBuffer
) -> Coroutine[Any, Any, None]:
    """Follow all live events of a device, or what happens in one of its services."""

    def emit(event: object) -> None:
        buffer.put("event", event)

    def ready() -> None:
        buffer.put("ready")

    if service == "call_service":
        return operations.follow_calls(record, emit, on_ready=ready)
    if service == "intercom":
        return operations.follow_intercom(record, emit, on_ready=ready)
    if service is not None:
        raise ValueError
    return operations.listen_live(
        record,
        emit,
        ready,
        lambda: buffer.put("reconnecting"),
        lambda transport: buffer.put("transport", transport),
    )


async def _stream_events(
    socket: web.WebSocketResponse,
    registry: DeviceRegistry,
    message: dict[str, Any],
) -> None:
    """Forward a bounded stream until the browser cancels it or it fails.

    It has all live events of the device, unless ``service`` names a service to
    follow: ``intercom`` for its events and the calls that others make to it, and
    ``call_service`` for the calls of the device each time that one changes. When
    the browser falls behind, the oldest pending events are dropped and an
    ``events/dropped`` message reports the running total.
    """
    request_id = message["id"]
    buffer = _EventBuffer()
    reported = 0
    listener: asyncio.Task[None] | None = None
    receive: asyncio.Task[tuple[str, object]] | None = None

    async def send(kind: str, value: object) -> None:
        await socket.send_json(
            {"id": request_id, "type": f"events/{kind}", "result": value}
        )

    try:
        identifier = message.get("device")
        if not isinstance(identifier, str) or not identifier:
            raise ValueError
        record = registry.resolve(identifier)
        listener = asyncio.create_task(_follow(record, message.get("service"), buffer))
        while True:
            if receive is None:
                receive = asyncio.create_task(buffer.get())
            done, _ = await asyncio.wait(
                (listener, receive), return_when=asyncio.FIRST_COMPLETED
            )
            if receive in done:
                kind, value = receive.result()
                receive = None
                if buffer.dropped != reported:
                    reported = buffer.dropped
                    await send("dropped", reported)
                await send(kind, value)
            if listener in done and not buffer:
                await listener
                msg = "Event stream ended."
                raise OperationError(msg, kind=ErrorKind.CONNECTION)
    except ValueError:
        error = "Device not found or invalid event stream request."
    except OperationError as err:
        error = with_next_step(err)
    except ConnectionError:
        return
    except Exception:  # noqa: BLE001 - prevent transport exceptions exposing secrets
        LOGGER.error("Unexpected event stream failure.")
        error = "Event stream failed."
    finally:
        tasks = [task for task in (listener, receive) if task is not None]
        for task in tasks:
            if not task.done():
                task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
    if not socket.closed:
        try:
            await socket.send_json(
                {"id": request_id, "error": {"code": "events", "message": error}}
            )
        except ConnectionError:
            LOGGER.debug("Web client disconnected before receiving an event error.")
