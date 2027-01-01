"""Keep track of connected browsers, and read the messages of each one."""

import asyncio
import json
import logging
import secrets
from typing import TYPE_CHECKING, Any

from aiohttp import WSMessage, WSMsgType, web

from app.web.server.discovery import _initial_scan_for_request
from app.web.server.events import _stream_events
from app.web.server.notices import _cache_change, _relay_cache_change
from app.web.server.state import _Request
from app.web.server.websocket import _respond

if TYPE_CHECKING:
    from collections.abc import Callable, Coroutine

    from app.application.records import DiscoverySnapshot
    from app.web.server.discovery import _StartupDiscovery
    from app.web.server.state import _ServerState

LOGGER = logging.getLogger(__name__)
MAX_MESSAGE_SIZE = 1024 * 1024
MAX_PENDING = 8
LOGIN_TIMEOUT = 5


class _Clients:
    """The open WebSockets, and which of them have sent the access token."""

    def __init__(self) -> None:
        """Start without any connected browser."""
        self.open: set[web.WebSocketResponse] = set()
        self.authenticated: set[web.WebSocketResponse] = set()

    async def notify(self, message: dict[str, Any], description: str) -> None:
        """Send a message that answers no request to every authenticated browser.

        ``description`` names the message in the log if a browser has left.
        """
        for socket in tuple(self.authenticated):
            try:
                await socket.send_json(message)
            except ConnectionError:
                LOGGER.debug("Web client disconnected before %s.", description)

    async def notify_identity(self) -> None:
        """Say that saved device information has changed."""
        await self.notify({"type": "device/identity-updated"}, "an identity update")

    async def notify_device(self, serial: str) -> None:
        """Say that a device has changed, so what was read from it is out of date."""
        change = {"type": "device-changed", "serial": serial}
        await self.notify({"type": "cache/changed", "result": change}, "a change")

    async def close(self) -> None:
        """Close every connection because the server is stopping."""
        for socket in tuple(self.open):
            await socket.close(code=1001, message=b"Server shutting down")


class _Connection:
    """Read one browser's messages and run its requests side by side."""

    def __init__(
        self,
        state: _ServerState,
        clients: _Clients,
        socket: web.WebSocketResponse,
        startup: Callable[[], _StartupDiscovery | None],
        build: str,
    ) -> None:
        """Prepare a connection to a page.

        ``startup`` returns the server's first device search, and ``build``
        identifies the web client bundle the server serves.
        """
        self._state = state
        self._clients = clients
        self._socket = socket
        self._startup = startup
        self._build = build
        self._pending: dict[int, asyncio.Task[None]] = {}
        self._event_request: int | None = None
        self._discovered: dict[str, DiscoverySnapshot] = {}
        self._first_discovery = True

    async def authenticate(self, token: str) -> bool:
        """Require the access token as the first message, or close the connection."""
        try:
            async with asyncio.timeout(LOGIN_TIMEOUT):
                login = await self._socket.receive_json()
        except TimeoutError, ValueError, TypeError:
            login = None
        supplied = login.get("token") if isinstance(login, dict) else None
        if (
            not isinstance(supplied, str)
            or not supplied.isascii()
            or not secrets.compare_digest(supplied, token)
        ):
            await self._socket.close(code=1008, message=b"Authentication required")
            return False
        await self._socket.send_json(
            {"type": "ready", "version": 1, "build": self._build}
        )
        self._clients.authenticated.add(self._socket)
        return True

    async def serve(self) -> None:
        """Handle messages until the browser leaves or breaks the protocol."""
        async for incoming in self._socket:
            message = await self._parse(incoming)
            if message is None:
                break
            await self._handle(message)

    async def close(self) -> None:
        """Cancel requests that have not been answered."""
        tasks = tuple(self._pending.values())
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)

    async def _parse(self, incoming: WSMessage) -> dict[str, Any] | None:
        """Return a request with an unused ID, or close the connection."""
        if incoming.type != WSMsgType.TEXT:
            await self._socket.close(code=1003, message=b"Text messages required")
            return None
        try:
            message = json.loads(incoming.data)
        except ValueError:
            message = None
        if (
            not isinstance(message, dict)
            or type(message.get("id")) is not int
            or message["id"] < 0
        ):
            await self._socket.close(code=1008, message=b"Invalid message")
            return None
        if message["id"] in self._pending:
            await self._socket.close(code=1008, message=b"Duplicate request ID")
            return None
        return message

    async def _handle(self, message: dict[str, Any]) -> None:
        kind = message.get("type")
        if kind == "device/events-stop":
            await self._stop_events(message)
        elif kind == "cache/notify":
            await self._share_cache_change(message)
        elif kind == "device/events-start":
            await self._start_events(message)
        elif not await self._busy(message):
            startup = _initial_scan_for_request(
                self._startup(), self._first_discovery, message
            )
            if kind == "devices/discover":
                self._first_discovery = False
            self._run(
                message["id"],
                _respond(
                    _Request(
                        self._state, self._socket, message, self._discovered, startup
                    )
                ),
            )

    async def _stop_events(self, message: dict[str, Any]) -> None:
        if (
            self._event_request is not None
            and message.get("stream") == self._event_request
        ):
            await self._cancel_events()
            self._event_request = None
        await self._socket.send_json({"id": message["id"], "result": None})

    async def _start_events(self, message: dict[str, Any]) -> None:
        """Stream one device's events in place of any earlier stream."""
        await self._cancel_events()
        if await self._busy(message):
            return
        self._event_request = message["id"]
        self._run(
            message["id"],
            _stream_events(self._socket, self._state.registry, message),
        )

    async def _cancel_events(self) -> None:
        if self._event_request is None:
            return
        task = self._pending.get(self._event_request)
        if task is not None:
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)

    async def _share_cache_change(self, message: dict[str, Any]) -> None:
        change = _cache_change(message.get("change"))
        if change is None:
            await self._refuse(
                message, "invalid_request", "Invalid command or arguments."
            )
            return
        await _relay_cache_change(self._clients.authenticated, self._socket, change)
        await self._socket.send_json({"id": message["id"], "result": None})

    async def _busy(self, message: dict[str, Any]) -> bool:
        """Refuse a request while too many others are running."""
        if len(self._pending) < MAX_PENDING:
            return False
        await self._refuse(message, "busy", "Too many requests.")
        return True

    async def _refuse(self, message: dict[str, Any], code: str, text: str) -> None:
        await self._socket.send_json(
            {"id": message["id"], "error": {"code": code, "message": text}}
        )

    def _run(self, request_id: int, work: Coroutine[Any, Any, None]) -> None:
        """Run a request without waiting, so that later messages are still read."""
        task = asyncio.create_task(work, name=str(request_id))
        self._pending[request_id] = task

        def forget(_task: asyncio.Task[None]) -> None:
            self._pending.pop(request_id, None)
            if self._event_request == request_id:
                self._event_request = None

        task.add_done_callback(forget)
