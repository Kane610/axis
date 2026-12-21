"""Map HTTP error statuses to the library's exceptions without changing their arguments."""

import pytest

import axis
from axis.errors import (
    AxisException,
    Forbidden,
    HttpError,
    MethodNotAllowed,
    PathNotFound,
    RequestError,
    ServerError,
    Unauthorized,
    raise_error,
)


@pytest.mark.parametrize(
    ("status", "cls"),
    [
        (400, HttpError),
        (401, Unauthorized),
        (403, Forbidden),
        (404, PathNotFound),
        (405, MethodNotAllowed),
        (409, HttpError),
        (499, HttpError),
        (500, ServerError),
        (503, ServerError),
        (599, ServerError),
        (600, HttpError),
    ],
)
def test_raise_error_names_the_status(status: int, cls: type[HttpError]) -> None:
    """Each status raises its class, keeping the code as attribute and argument."""
    with pytest.raises(HttpError) as raised:
        raise_error(status)
    assert type(raised.value) is cls
    assert raised.value.status == status
    assert raised.value.args == (status,)
    assert str(raised.value) == str(status)
    assert isinstance(raised.value, AxisException)
    assert not isinstance(raised.value, RequestError)


@pytest.mark.parametrize(
    ("error", "args"),
    [
        (Unauthorized(), ()),
        (PathNotFound("Not released"), ("Not released",)),
        (Forbidden(True), (True,)),
    ],
)
def test_errors_raised_without_a_status_keep_their_arguments(
    error: HttpError, args: tuple[object, ...]
) -> None:
    """Errors raised with a message, a non-integer or no argument have no status."""
    assert error.status is None
    assert error.args == args


def test_new_errors_are_exported_from_the_package() -> None:
    """Integrations catch errors through the top-level axis package."""
    assert axis.HttpError is HttpError
    assert axis.ServerError is ServerError
