"""Test the next step suggested after a failed device operation."""

import pytest

from app.application.errors import ErrorKind, OperationError, _failure, next_step
from axis.errors import Forbidden, HttpError, ServerError

LOG = "turn on the request log"


@pytest.mark.parametrize(
    ("kind", "status", "expected"),
    [
        (ErrorKind.AUTHENTICATION, None, "Check the username and password"),
        (ErrorKind.PERMISSION, 403, "operator or administrator rights"),
        (ErrorKind.CERTIFICATE, None, "Trust the device's certificate"),
        (ErrorKind.UNSUPPORTED, 404, "check the APIs it lists"),
        (ErrorKind.CONNECTION, None, "powered on"),
        (ErrorKind.TIMEOUT, None, "try again"),
        (ErrorKind.RESPONSE, 503, "busy or still starting"),
        (ErrorKind.RESPONSE, 400, f"what the device answered, {LOG}."),
        (ErrorKind.RESPONSE, None, f"what the device answered, {LOG}."),
        (ErrorKind.OPERATION, None, f"what the device answered, {LOG}."),
    ],
)
def test_next_step_per_kind(kind: ErrorKind, status: int | None, expected: str) -> None:
    """Each kind of failure suggests one thing to try."""
    hint = next_step(
        OperationError("Failed.", kind=kind, http_status=status), request_log=LOG
    )
    assert hint is not None
    assert expected in hint


@pytest.mark.parametrize(
    "error",
    [
        OperationError("Failed.", kind=ErrorKind.VALIDATION),
        OperationError("Failed.", kind=ErrorKind.CONFLICT),
        OperationError("Failed.", kind=ErrorKind.UNKNOWN),
        OperationError("Outcome unknown.", outcome_unknown=True),
    ],
)
def test_no_next_step(error: OperationError) -> None:
    """Invalid input, conflicts and unknown outcomes already say what to do."""
    assert next_step(error, request_log=LOG) is None


@pytest.mark.parametrize(
    ("exc", "status"),
    [(ServerError(503), 503), (Forbidden(), None), (HttpError(418), 418)],
)
def test_failure_keeps_the_http_status(exc: Exception, status: int | None) -> None:
    """The status the device answered is kept, so 5xx can be told apart."""
    assert _failure(exc).http_status == status
