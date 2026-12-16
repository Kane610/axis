"""Count the HTTP requests that application operations send to devices.

An application turns counting on around a piece of work with
``count_device_requests()``; operations started inside it, including tasks it
creates, add each request they send to the same counter. Without an active
counter, device sessions are created without any tracing.
"""

from contextlib import contextmanager
from contextvars import ContextVar
from dataclasses import dataclass
from typing import TYPE_CHECKING

from aiohttp import TraceConfig

if TYPE_CHECKING:
    from collections.abc import Generator
    from types import SimpleNamespace

    from aiohttp import ClientSession, TraceRequestStartParams


@dataclass
class RequestCount:
    """The number of device HTTP requests started while counting was on."""

    requests: int = 0


_ACTIVE: ContextVar[RequestCount | None] = ContextVar(
    "axis_device_request_count", default=None
)


@contextmanager
def count_device_requests() -> Generator[RequestCount]:
    """Count device requests sent by operations run inside this block."""
    count = RequestCount()
    token = _ACTIVE.set(count)
    try:
        yield count
    finally:
        _ACTIVE.reset(token)


def request_trace_configs() -> list[TraceConfig]:
    """Return a trace config for the active counter, or none when not counting."""
    count = _ACTIVE.get()
    if count is None:
        return []

    async def started(
        _session: ClientSession,
        _context: SimpleNamespace,
        _params: TraceRequestStartParams,
    ) -> None:
        count.requests += 1

    trace = TraceConfig()
    trace.on_request_start.append(started)
    return [trace]
