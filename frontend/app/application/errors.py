"""Report device and configuration problems without exposing login details."""

from enum import StrEnum
import logging
from ssl import SSLError
from typing import Never

from aiohttp import ClientConnectionError, ClientPayloadError

from app.application.redaction import _redact_text
from axis.errors import (
    ApiError,
    Forbidden,
    HttpError,
    LoginRequired,
    MethodNotAllowed,
    PathNotFound,
    RequestError,
    ResponseError,
    Unauthorized,
)

LOGGER = logging.getLogger(__name__)


class ErrorKind(StrEnum):
    """Identify a failure so applications can offer an appropriate next step."""

    AUTHENTICATION = "authentication"
    CERTIFICATE = "certificate"
    CONFLICT = "conflict"
    CONNECTION = "connection"
    OPERATION = "operation"
    PERMISSION = "permission"
    RESPONSE = "response"
    TIMEOUT = "timeout"
    UNKNOWN = "unknown"
    UNSUPPORTED = "unsupported"
    VALIDATION = "validation"

    @classmethod
    def _missing_(cls, value: object) -> ErrorKind:
        """Treat unrecognized categories as unknown without logging their contents."""
        LOGGER.debug("Unknown application error category.")
        return cls.UNKNOWN


class StorageError(ValueError):
    """Saved device configuration is invalid or cannot be read or updated."""


class OperationError(Exception):
    """A device operation failed, with a safe message and information about recovery."""

    def __init__(
        self,
        message: str,
        *,
        kind: ErrorKind | str = ErrorKind.OPERATION,
        outcome_unknown: bool = False,
        device_code: int | None = None,
        http_status: int | None = None,
    ) -> None:
        """Store the failure category and whether a device write may have completed.

        ``http_status`` is the HTTP status the device answered, when the
        failure came from one.
        """
        super().__init__(message)
        self.kind = ErrorKind(kind)
        self.outcome_unknown = outcome_unknown
        self.device_code = device_code
        self.http_status = http_status


_NEXT_STEPS = {
    ErrorKind.AUTHENTICATION: "Check the username and password for this device.",
    ErrorKind.PERMISSION: (
        "Use an account with more rights on this device, such as an administrator."
    ),
    ErrorKind.CERTIFICATE: (
        "Trust the device's certificate on this computer, or turn off "
        "certificate verification in the device's connection settings."
    ),
    ErrorKind.UNSUPPORTED: (
        "The device may not offer this API, or not to this account; check the "
        "APIs it lists."
    ),
    ErrorKind.CONNECTION: (
        "Check that the device is powered on, that this computer can reach its "
        "network, and that its saved address and port are correct."
    ),
    ErrorKind.TIMEOUT: "Check the device's connection and try again.",
}


def next_step(error: OperationError, *, request_log: str) -> str | None:
    """Suggest one thing to try after ``error``, or None when nothing fits.

    ``request_log`` tells the reader how to see the requests sent, in words
    that fit the frontend, such as "run the command again with --trace". An
    unknown outcome gets no suggestion: its message already says to read the
    current state before trying again.
    """
    if error.outcome_unknown:
        return None
    if error.kind in _NEXT_STEPS:
        return _NEXT_STEPS[error.kind]
    if error.kind == ErrorKind.RESPONSE and (error.http_status or 0) >= 500:
        return "The device may be busy or still starting; try again in a minute."
    if error.kind in {ErrorKind.OPERATION, ErrorKind.RESPONSE}:
        return f"To see what was sent and what the device answered, {request_log}."
    return None


def _fail(message: str) -> Never:
    raise StorageError(message) from None


def _failure(
    exc: Exception,
    *,
    outcome_unknown: bool = False,
    message: str = "Device operation failed.",
) -> OperationError:
    # The library raises transport failures as RequestError caused by the original.
    cause = exc.__cause__ if isinstance(exc, RequestError) else None
    if isinstance(exc, (Unauthorized, LoginRequired)):
        kind = ErrorKind.AUTHENTICATION
    elif isinstance(exc, Forbidden):
        kind = ErrorKind.PERMISSION
    elif isinstance(exc, SSLError) or isinstance(cause, SSLError):
        kind = ErrorKind.CERTIFICATE
    elif isinstance(exc, TimeoutError) or isinstance(cause, TimeoutError):
        kind = ErrorKind.TIMEOUT
    elif isinstance(cause, ClientPayloadError):
        kind = ErrorKind.RESPONSE
    elif isinstance(exc, (RequestError, ClientConnectionError)):
        kind = ErrorKind.CONNECTION
    elif isinstance(exc, (PathNotFound, MethodNotAllowed)):
        kind = ErrorKind.UNSUPPORTED
    elif isinstance(exc, (ResponseError, ClientPayloadError, HttpError)):
        # Other HTTP statuses, ServerError included, are replies the request
        # could not use; the status is added to the message below.
        kind = ErrorKind.RESPONSE
    elif isinstance(exc, ValueError):
        kind = ErrorKind.VALIDATION
    else:
        kind = ErrorKind.OPERATION
    uncertain = outcome_unknown and kind in {
        ErrorKind.CONNECTION,
        ErrorKind.OPERATION,
        ErrorKind.RESPONSE,
        ErrorKind.TIMEOUT,
    }
    msg = (
        "Device operation failed; the account change outcome is unknown. "
        "Read accounts before retrying."
        if uncertain
        else message
    )
    status = exc.status if isinstance(exc, HttpError) else None
    if status is not None:
        msg += f" The device answered HTTP {status}."
    return OperationError(msg, kind=kind, outcome_unknown=uncertain, http_status=status)


def _reported(
    exc: ApiError, password: str, what: str = "The device reported an error"
) -> OperationError:
    """Give the device's own reason for an error that it reported, without the login."""
    text = "".join(char for char in exc.message if char.isprintable())
    reason = _redact_text(text, password).strip()[:300].rstrip(".")
    unsupported = "NotSupported" in str(exc.code)
    answer = exc.__cause__
    return OperationError(
        f"{what}: {reason or 'no reason given'} (code {exc.code}).",
        kind=ErrorKind.UNSUPPORTED if unsupported else ErrorKind.OPERATION,
        device_code=exc.code if isinstance(exc.code, int) else None,
        http_status=answer.status if isinstance(answer, HttpError) else None,
    )
