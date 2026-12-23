"""Count and record the HTTP requests that application operations send to devices.

An application turns counting on around a piece of work with
``count_device_requests()``, and recording with ``record_device_requests()``;
operations started inside either, including tasks they create, report each
request they send. Recording keeps, per device address, what a developer
needs to see what an action sent: method, path, body, status and timing, with
credentials redacted and no headers. Without an active counter or log, an
operation's own session is created without any tracing.
"""

from codecs import getincrementaldecoder
from collections import deque
from contextlib import contextmanager
from contextvars import ContextVar
from dataclasses import asdict, dataclass, field
import json
import re
import time
from typing import TYPE_CHECKING
from urllib.parse import parse_qsl

from aiohttp import TraceConfig

from app.application.redaction import _redact_text, _sensitive_key

if TYPE_CHECKING:
    from collections.abc import Generator, Iterable
    from types import SimpleNamespace

    from aiohttp import (
        ClientSession,
        TraceRequestChunkSentParams,
        TraceRequestEndParams,
        TraceRequestExceptionParams,
        TraceRequestStartParams,
    )
    from yarl import URL

# Text bodies are shown up to this many bytes; longer ones are cut.
MAX_BODY = 2048
# Requests kept per device address; older ones are dropped.
LOG_LIMIT = 100
REDACTED = "[redacted]"
# Names of form fields and query parameters, such as root.Image.I0.Enabled.
FIELD_NAME = re.compile(r"[\w.\-\[\]]+")


@dataclass
class RequestCount:
    """The number of device HTTP requests started while counting was on."""

    requests: int = 0


@dataclass(frozen=True)
class DeviceRequest:
    """One request sent to a device, as recorded for developers.

    ``status`` is None when no reply arrived; ``error`` then names the
    failure's type. ``response_bytes`` is None when the device did not say.
    """

    started_at: float
    method: str
    path: str
    body: str
    status: int | None
    error: str
    duration_ms: int
    response_bytes: int | None

    def public(self) -> dict[str, object]:
        """Return the entry as JSON-compatible values."""
        return asdict(self)


class RequestLog:
    """Keep the latest requests sent to each device address, in memory."""

    def __init__(self, limit: int = LOG_LIMIT) -> None:
        """Keep at most ``limit`` requests per address."""
        self._limit = limit
        self._entries: dict[str, deque[DeviceRequest]] = {}

    def add(self, address: str, entry: DeviceRequest) -> None:
        """Record one request, dropping the oldest beyond the limit."""
        self._entries.setdefault(address, deque(maxlen=self._limit)).append(entry)

    def addresses(self) -> list[str]:
        """Return the addresses with recorded requests, in first-seen order."""
        return list(self._entries)

    def read(self, address: str) -> list[DeviceRequest]:
        """Return an address's requests, oldest first."""
        return list(self._entries.get(address, ()))

    def clear(self, address: str) -> None:
        """Forget an address's requests."""
        self._entries.pop(address, None)


def device_address(host: str, port: int | None) -> str:
    """Name a device by the host and port its requests go to."""
    return f"{host.strip('[]').lower()}:{port if port is not None else ''}"


_ACTIVE: ContextVar[RequestCount | None] = ContextVar(
    "axis_device_request_count", default=None
)
_LOG: ContextVar[RequestLog | None] = ContextVar(
    "axis_device_request_log", default=None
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


@contextmanager
def record_device_requests(log: RequestLog) -> Generator[RequestLog]:
    """Record device requests sent by operations run inside this block in ``log``."""
    token = _LOG.set(log)
    try:
        yield log
    finally:
        _LOG.reset(token)


def request_trace_configs() -> list[TraceConfig]:
    """Return a trace config while counting or recording, otherwise none."""
    return (
        [] if _ACTIVE.get() is None and _LOG.get() is None else [device_request_trace()]
    )


@dataclass
class _Pending:
    """What is known about a request while it is in flight."""

    log: RequestLog
    started_at: float
    started: float
    method: str
    url: URL
    body: bytearray = field(default_factory=bytearray)
    size: int = 0


def device_request_trace() -> TraceConfig:
    """Trace a session: count each request, and record it while a log is active."""

    async def started(
        _session: ClientSession,
        context: SimpleNamespace,
        params: TraceRequestStartParams,
    ) -> None:
        if count := _ACTIVE.get():
            count.requests += 1
        if log := _LOG.get():
            context.pending = _Pending(
                log,
                time.time(),
                time.perf_counter(),
                params.method,
                params.url,
            )

    async def chunk_sent(
        _session: ClientSession,
        context: SimpleNamespace,
        params: TraceRequestChunkSentParams,
    ) -> None:
        if pending := getattr(context, "pending", None):
            pending.size += len(params.chunk)
            room = MAX_BODY + 1 - len(pending.body)
            if room > 0:
                pending.body += params.chunk[:room]

    async def ended(
        _session: ClientSession,
        context: SimpleNamespace,
        params: TraceRequestEndParams,
    ) -> None:
        if pending := getattr(context, "pending", None):
            _finish(pending, params.response.status, "", params.response.content_length)

    async def failed(
        _session: ClientSession,
        context: SimpleNamespace,
        params: TraceRequestExceptionParams,
    ) -> None:
        if pending := getattr(context, "pending", None):
            _finish(pending, None, type(params.exception).__name__, None)

    trace = TraceConfig()
    trace.on_request_start.append(started)
    trace.on_request_chunk_sent.append(chunk_sent)
    trace.on_request_end.append(ended)
    trace.on_request_exception.append(failed)
    return trace


def _finish(
    pending: _Pending, status: int | None, error: str, response_bytes: int | None
) -> None:
    url = pending.url
    pending.log.add(
        device_address(url.host or "", url.port),
        DeviceRequest(
            started_at=pending.started_at,
            method=pending.method,
            path=_path(url.path, url.query.items()),
            body=_body(bytes(pending.body), pending.size),
            status=status,
            error=error,
            duration_ms=round((time.perf_counter() - pending.started) * 1000),
            response_bytes=response_bytes,
        ),
    )


def _pairs(items: Iterable[tuple[str, str]]) -> str:
    return "&".join(
        f"{key}={REDACTED if _sensitive_key(key) else value}" for key, value in items
    )


def _path(path: str, query: Iterable[tuple[str, str]]) -> str:
    pairs = _pairs(query)
    return _redact_text(f"{path}?{pairs}" if pairs else path, "")


def _redact_json(value: object) -> object:
    if isinstance(value, dict):
        return {
            key: REDACTED if _sensitive_key(str(key)) else _redact_json(item)
            for key, item in value.items()
        }
    if isinstance(value, list):
        return [_redact_json(item) for item in value]
    if isinstance(value, str):
        return _redact_text(value, "")
    return value


def _text(data: bytes, *, truncated: bool) -> str | None:
    """Decode a body as UTF-8 text, or return None for binary data.

    A cut body may end inside a character; that last part is left out.
    """
    try:
        text = getincrementaldecoder("utf-8")().decode(data, final=not truncated)
    except UnicodeDecodeError:
        return None
    return None if "\x00" in text else text


def _body(data: bytes, size: int) -> str:
    """Show a request body as text with credentials hidden, or as its size."""
    if not size:
        return ""
    truncated = size > MAX_BODY
    text = _text(data[:MAX_BODY], truncated=truncated)
    if text is None:
        return f"<{size} bytes>"
    if truncated:
        return f"{_redact_text(text, '')}… ({size} bytes)"
    try:
        return json.dumps(_redact_json(json.loads(text)), separators=(",", ":"))
    except ValueError:
        pass
    try:
        # Form fields, as account and parameter CGIs send them.
        fields = parse_qsl(text, keep_blank_values=True, strict_parsing=True)
    except ValueError:
        fields = []
    if fields and all(FIELD_NAME.fullmatch(key) for key, _ in fields):
        return _redact_text(_pairs(fields), "")
    return _redact_text(text, "")
