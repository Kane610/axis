"""Open device connections, share request timeouts, and keep passwords out of results."""

from base64 import b64decode
from collections.abc import AsyncGenerator, Mapping
from contextlib import asynccontextmanager, nullcontext, suppress
from dataclasses import fields, is_dataclass, replace
from datetime import datetime
from enum import Enum
import re
from typing import TYPE_CHECKING
from urllib.parse import quote, quote_plus

from aiohttp import ClientSession, TCPConnector

from app.application.diagnostics import request_trace_configs
from app.application.errors import ErrorKind, OperationError, _failure
from app.application.sessions import shared_session
from axis.device import AxisDevice
from axis.errors import (
    ApiError,
    AxisException,
)
from axis.models.configuration import AuthScheme, Configuration, WebProtocol

if TYPE_CHECKING:
    from app.application.records import ConnectionSettings


RESTART_PREFLIGHT_TIMEOUT = 20.0


RESTART_REQUEST_TIMEOUT = 30.0


_SENSITIVE = (
    "password",
    "passwd",
    "pwd",
    "secret",
    "token",
    "credential",
    "auth",
    "cookie",
    "privatekey",
    "apikey",
    "accesskey",
    "passphrase",
    "username",
)


@asynccontextmanager
async def _device(settings: ConnectionSettings) -> AsyncGenerator[AxisDevice]:
    try:
        settings = replace(settings)
        shared = shared_session(settings.verify_ssl)
        async with (
            ClientSession(
                connector=TCPConnector(ssl=settings.verify_ssl),
                trace_configs=request_trace_configs() or None,
            )
            if shared is None
            else nullcontext(shared)
        ) as session:
            yield AxisDevice(
                Configuration(
                    session=session,
                    host=settings.host,
                    username=settings.username,
                    password=settings.password,
                    port=settings.port,
                    web_proto=WebProtocol(settings.web_proto),
                    verify_ssl=settings.verify_ssl,
                    is_companion=settings.is_companion,
                    auth_scheme=AuthScheme(settings.auth_scheme),
                    websocket_enabled=settings.websocket_enabled,
                    websocket_force=settings.websocket_force,
                )
            )
    except OperationError:
        raise
    except ApiError as exc:
        text = "".join(char for char in exc.message if char.isprintable())
        reason = _redact_text(text, settings.password).strip()[:200].rstrip(".")
        msg = (
            f"The device reported an error: {reason or 'no reason given'} "
            f"(code {exc.code})."
        )
        raise OperationError(
            msg, kind=ErrorKind.OPERATION, device_code=exc.code
        ) from None
    except Exception as exc:  # noqa: BLE001 - safe application boundary
        raise _failure(exc) from None


def _private(key: str) -> bool:
    normalized = re.sub(r"[^a-z0-9]", "", key.lower())
    return (
        any(part.startswith("_") for part in key.split("."))
        or normalized in {"config", "configuration", "session", "auth", "user"}
        or any(part in normalized for part in _SENSITIVE)
    )


def _serialize(value: object, password: str = "") -> object:
    if isinstance(value, datetime):
        value = value.isoformat()
    if isinstance(value, Enum):
        return _serialize(value.value, password)
    if is_dataclass(value) and not isinstance(value, type):
        return {
            field.name: _serialize(getattr(value, field.name), password)
            for field in fields(value)
            if not _private(field.name)
        }
    if isinstance(value, Mapping):
        return {
            _redact_text(str(key), password): _serialize(item, password)
            for key, item in value.items()
            if not _private(str(key))
        }
    if isinstance(value, (list, tuple, set, frozenset)):
        return [_serialize(item, password) for item in value]
    if isinstance(value, bytes):
        value = value.decode(errors="replace")
    if isinstance(value, str):
        return _redact_text(value, password)
    if value is None or isinstance(value, (bool, int, float)):
        return value
    msg = "Unsupported device response."
    raise OperationError(msg, kind=ErrorKind.RESPONSE)


def _redact_auth(match: re.Match[str]) -> str:
    if match[1].casefold() == "basic":
        token = match[2]
        try:
            credentials = b64decode(token + "=" * (-len(token) % 4), validate=True)
        except ValueError:
            return match[0]
        if b":" not in credentials:
            return match[0]
    return f"{match[1]} [redacted]"


def _redact_text(value: str, password: str) -> str:
    value = re.sub(r"(://)[^/\s]+@", r"\1[redacted]@", value)
    value = re.sub(
        r"(?i)\b(Basic|Bearer)\s+([A-Za-z0-9+/._~-]+={0,2})",
        _redact_auth,
        value,
    )
    if password:
        for secret in {password, quote(password, safe=""), quote_plus(password)}:
            value = value.replace(secret, "[redacted]")
    return value


def normalize_payload(value: object, password: str = "") -> object:
    """Convert device data into JSON-compatible values and hide login details.

    Supply the connection password to redact its raw and URL-encoded forms in
    arbitrary strings and keys. Credential field matching is case-insensitive;
    URL user-info and HTTP Basic/Bearer credentials are redacted independently.
    Basic credentials must decode to a username/password pair, so ordinary API
    names such as Basic Device Information are preserved.
    Unsupported or malformed data raises a safe OperationError.
    """
    try:
        return _serialize(value, password)
    except OperationError:
        raise
    except Exception:  # noqa: BLE001 - normalization is also a public safe boundary
        msg = "Invalid device response."
        raise OperationError(msg, kind=ErrorKind.RESPONSE) from None


def _row(value: object, password: str) -> dict[str, object]:
    result = normalize_payload(value, password)
    if not isinstance(result, dict):
        msg = "Unexpected device response."
        raise OperationError(msg, kind=ErrorKind.RESPONSE)
    return {str(key): item for key, item in result.items()}


async def _identity(device: AxisDevice) -> None:
    try:
        if await device.vapix.basic_device_info.update():
            return
    except AxisException:
        pass
    if not await device.vapix.params.property_handler.update():
        msg = "Device identity is unavailable."
        raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
    with suppress(AxisException):
        await device.vapix.params.brand_handler.update()


def _text(value: object, password: str) -> str:
    if not isinstance(value, str):
        msg = "Unexpected device identity response."
        raise OperationError(msg, kind=ErrorKind.RESPONSE)
    return _redact_text(value, password)
