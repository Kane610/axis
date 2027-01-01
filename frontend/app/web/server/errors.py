"""Word a device failure for the browser, with one thing to try next."""

from typing import TYPE_CHECKING

from app.application.errors import ErrorKind, next_step
from app.web.server.state import DEVICE_TIMED_OUT, DEVICE_UNREACHABLE

if TYPE_CHECKING:
    from app.application.errors import OperationError

WEB_REQUEST_LOG = "open Device requests at the bottom of the device dialog"


def with_next_step(err: OperationError) -> str:
    """Add one thing to try to an error's own text, when something fits."""
    hint = next_step(err, request_log=WEB_REQUEST_LOG)
    return f"{err} {hint}" if hint else str(err)


def device_error_text(err: OperationError) -> str:
    """Say what failed and what to try, for commands and uploads alike.

    The connection and timeout texts say what to check themselves. An unknown
    outcome keeps its own text, which says what to read before trying again.
    """
    if err.outcome_unknown:
        return str(err)
    if err.kind == ErrorKind.CONNECTION:
        return DEVICE_UNREACHABLE
    if err.kind == ErrorKind.TIMEOUT:
        return DEVICE_TIMED_OUT
    return with_next_step(err)
