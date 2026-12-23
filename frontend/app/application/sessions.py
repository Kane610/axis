"""Keep device connections open between reads made by a long-running application.

By default every operation opens its own HTTP session and closes it afterwards.
An application that reads the same devices repeatedly can run its reads through
``DeviceSessions.read()`` so reads that follow each other closely share an open
connection. Run only reads this way: a read may be sent twice.
"""

from contextvars import ContextVar
from dataclasses import dataclass
from typing import TYPE_CHECKING

from aiohttp import (
    ClientConnectorError,
    ClientOSError,
    ClientSession,
    DummyCookieJar,
    ServerDisconnectedError,
    TCPConnector,
    TraceConfig,
)

from app.application.diagnostics import device_request_trace

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable
    from types import SimpleNamespace

    from aiohttp import (
        TraceConnectionReuseconnParams,
        TraceRequestExceptionParams,
    )

# Axis devices have been seen closing idle connections after 5 seconds. Closing
# first avoids sending a request on a connection the device is about to close.
IDLE_TIMEOUT = 4.0


@dataclass
class _Read:
    """The shared sessions one read uses, and what happened to its connections."""

    sessions: DeviceSessions
    reused: bool = False
    disconnected: bool = False


_ACTIVE: ContextVar[_Read | None] = ContextVar("axis_device_read", default=None)


class DeviceSessions:
    """Share HTTP sessions between device reads until closed.

    Sessions hold no login or cookies, and keep connections to different
    addresses apart, so one session per certificate setting serves all devices.
    """

    def __init__(self) -> None:
        """Start without sessions; each is created when a read first needs it."""
        self._sessions: dict[bool, ClientSession] = {}

    async def read[ResultT](
        self, operation: Callable[[], Awaitable[ResultT]]
    ) -> ResultT:
        """Run a device read on shared connections.

        A device can close an idle connection just as a request is sent on it.
        The read then runs once more on a connection of its own, even if it
        returned a result, since operations may continue with less data after a
        failed request. Other failures are raised without a second attempt.
        """
        read = _Read(self)
        token = _ACTIVE.set(read)
        try:
            result = await operation()
        except Exception:
            if not (read.reused and read.disconnected):
                raise
        else:
            if not (read.reused and read.disconnected):
                return result
        finally:
            _ACTIVE.reset(token)
        return await operation()

    def session(self, verify_ssl: bool) -> ClientSession:
        """Return the shared session for a certificate setting."""
        session = self._sessions.get(verify_ssl)
        if session is None:
            session = self._sessions[verify_ssl] = ClientSession(
                connector=TCPConnector(
                    ssl=verify_ssl, keepalive_timeout=IDLE_TIMEOUT, limit=0
                ),
                cookie_jar=DummyCookieJar(),
                trace_configs=[device_request_trace(), _connection_trace()],
            )
        return session

    async def close(self) -> None:
        """Close all shared sessions and their connections."""
        while self._sessions:
            _, session = self._sessions.popitem()
            await session.close()


def shared_session(verify_ssl: bool) -> ClientSession | None:
    """Return the session to share in the current read, or none outside one."""
    read = _ACTIVE.get()
    return None if read is None else read.sessions.session(verify_ssl)


def _connection_trace() -> TraceConfig:
    """Record on the current read when a connection is reused or dropped."""

    async def reused(
        _session: ClientSession,
        _context: SimpleNamespace,
        _params: TraceConnectionReuseconnParams,
    ) -> None:
        if read := _ACTIVE.get():
            read.reused = True

    async def failed(
        _session: ClientSession,
        _context: SimpleNamespace,
        params: TraceRequestExceptionParams,
    ) -> None:
        dropped = isinstance(
            params.exception,
            (ServerDisconnectedError, ClientOSError, ConnectionResetError),
        ) and not isinstance(params.exception, ClientConnectorError)
        if dropped and (read := _ACTIVE.get()):
            read.disconnected = True

    trace = TraceConfig()
    trace.on_connection_reuseconn.append(reused)
    trace.on_request_exception.append(failed)
    return trace
