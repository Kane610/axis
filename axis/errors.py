"""Identify device request, authentication, permission, and response failures."""


class AxisException(Exception):
    """Base exception for failures reported by the Axis device library."""


class RequestError(AxisException):
    """A device request could not be completed, for example after a connection timeout."""


class ResponseError(AxisException):
    """The device response is invalid or unexpected."""


class ApiError(ResponseError):
    """The device accepted the HTTP request but its JSON reply reports an error.

    Raised for every request when ``Vapix.raise_api_errors`` is turned on, and
    always by APIs whose callers need the device's reason, such as starts and
    stops in the Siren and light API and every Device Configuration API reply
    with an error envelope.
    """

    def __init__(self, code: int, message: str) -> None:
        """Keep the device's error code and its message, which may be empty."""
        self.code = code
        self.message = message
        super().__init__(f"Device reported error {code}: {message}")


class HttpError(AxisException):
    """The device answered with an HTTP error status (400 or higher).

    ``status`` holds the code when the first argument is one, as when raised
    by ``raise_error``; it is None for errors raised with a message instead.
    ``body`` is what the device wrote in its answer, which can say why, and is
    empty when there is nothing. Subclasses name the statuses callers handle
    differently.
    """

    body: bytes = b""

    def __init__(self, *args: object) -> None:
        """Keep the arguments unchanged and read the status from the first."""
        super().__init__(*args)
        self.status: int | None = args[0] if args and type(args[0]) is int else None


class DeviceFault(HttpError):
    """A device service refused a call and said why, most often with HTTP 400.

    Raised by the Intercom service and the Call service. ``code`` tells what kind
    of fault it is, such as ``ter:InvalidArgVal``, sometimes with a ``sub_code``.
    ``reason`` is a short text for the kind, and ``message`` says what was wrong
    with this call. All of them are empty when the device leaves them out.
    """

    def __init__(
        self,
        status: int,
        *,
        fault: str = "",
        code: str = "",
        sub_code: str = "",
        reason: str = "",
        message: str = "",
    ) -> None:
        """Keep what the device said about the call."""
        super().__init__(status)
        self.fault = fault
        self.code = code
        self.sub_code = sub_code
        self.reason = reason
        self.message = message

    def __str__(self) -> str:
        """Say what the device answered, without the call itself."""
        what = self.message or self.reason or "no reason given"
        codes = "/".join(code for code in (self.code, self.sub_code) if code)
        return f"Device refused the call: {what}" + (f" ({codes})" if codes else "")


class Unauthorized(HttpError):
    """The device rejected authentication (HTTP 401)."""


class Forbidden(HttpError):
    """The device refused access to the requested endpoint (HTTP 403)."""


class LoginRequired(AxisException):
    """The device requires the user to log in."""


class MethodNotAllowed(HttpError):
    """The endpoint does not allow the requested HTTP method (HTTP 405)."""


class PathNotFound(HttpError):
    """The requested device endpoint was not found (HTTP 404)."""


class ServerError(HttpError):
    """The device failed to handle the request (HTTP 5xx), often while busy or starting."""


ERRORS = {
    401: Unauthorized,
    403: Forbidden,
    404: PathNotFound,
    405: MethodNotAllowed,
}


def raise_error(error: int, body: bytes = b"") -> None:
    """Raise the exception for an HTTP error status, with the answer's body.

    Mapped codes raise their own class, 5xx raises ServerError, and any other
    code raises HttpError.
    """
    cls = ERRORS.get(error, ServerError if 500 <= error <= 599 else HttpError)
    exc = cls(error)
    exc.body = body
    raise exc
