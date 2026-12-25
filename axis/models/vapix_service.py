"""Convert what Axis' VAPIX services take and send: the Intercom service and its like.

These services do not use the envelope of the other VAPIX JSON APIs. A call is a
JSON object with the method as its only field, ``{"GetConfiguration": {}}``, and
the answer is the result itself. A refused call is answered with HTTP 400 and a
fault that says why, which becomes an ``ApiError``.

As ``param_cgi`` does for the parameter groups, this module converts for all of
them, and each service has its own types. A type is a ``ServiceType``: a dataclass
whose fields are declared with the names that the device uses. What the library
does not know is kept, so a configuration can be read, changed and sent back to
any device.

https://developer.axis.com/vapix/intercom/intercom-service/
https://developer.axis.com/vapix/intercom/call-service-api/
"""

from dataclasses import dataclass, field, fields
from typing import TYPE_CHECKING, Any, Self

import orjson

from ..errors import ApiError, Forbidden, HttpError, ResponseError, Unauthorized
from .api import ApiRequest, ApiResponse

if TYPE_CHECKING:
    from collections.abc import Mapping

INVALID_RESPONSE = "Invalid VAPIX service response"


def named[T](name: str, kind: type[T]) -> T | None:
    """Declare a field that the device calls ``name``; None means left out.

    ``kind`` is ``bool``, ``int``, ``str`` or another ``ServiceType``. A field
    with a list of documented values is text, as Axis can add values.
    """
    return field(default=None, metadata={"name": name, "kind": kind, "many": False})


def named_list[T](name: str, kind: type[T]) -> list[T] | None:
    """Declare a list that the device calls ``name``; None means left out."""
    return field(default=None, metadata={"name": name, "kind": kind, "many": True})


def _read_one(value: object, kind: type) -> Any:
    """Return a value of the right type, or None for anything else."""
    if issubclass(kind, ServiceType):
        return kind.decode(value) if isinstance(value, dict) else None
    return value if type(value) is kind else None


def _read(value: object, kind: type, many: bool) -> Any:
    """Return a value, or a list where every item has the right type, or None."""
    if not many:
        return _read_one(value, kind)
    if not isinstance(value, list):
        return None
    items = [_read_one(item, kind) for item in value]
    return None if any(item is None for item in items) else items


def encode(value: object) -> Any:
    """Return a value as JSON data, with the names that the device uses."""
    if isinstance(value, ServiceType):
        return value.encode()
    if isinstance(value, (list, tuple)):
        return [encode(item) for item in value]
    return value


@dataclass
class ServiceType:
    """A type of a VAPIX service, which is read and written without losing anything."""

    other: dict[str, Any] = field(default_factory=dict, kw_only=True)
    """Fields that the library does not know, or that have an unexpected type."""

    @classmethod
    def decode(cls, data: Mapping[str, Any]) -> Self:
        """Read what the device sent, keeping what does not fit in ``other``."""
        known: dict[str, Any] = {}
        other = dict(data)
        for item in fields(cls):
            if not item.metadata:
                continue
            name, kind, many = item.metadata.values()
            if (value := _read(data.get(name), kind, many)) is not None:
                known[item.name] = value
                del other[name]
        return cls(**known, other=other)

    def encode(self) -> dict[str, Any]:
        """Write the fields that are set, and what was kept in ``other``."""
        data = {
            item.metadata["name"]: encode(value)
            for item in fields(self)
            if item.metadata and (value := getattr(self, item.name)) is not None
        }
        return {**data, **{k: v for k, v in self.other.items() if k not in data}}


@dataclass
class Attribute(ServiceType):
    """A name and a value, for settings that have no field of their own."""

    name: str | None = named("Name", str)
    value: str | None = named("Value", str)


@dataclass
class ServiceResponse(ApiResponse[dict[str, Any]]):
    """The result of a call, which is empty when there is nothing to tell."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Read the JSON object, or raise ResponseError for anything else."""
        try:
            data = orjson.loads(bytes_data)
        except orjson.JSONDecodeError as err:
            raise ResponseError(INVALID_RESPONSE) from err
        if not isinstance(data, dict):
            raise ResponseError(INVALID_RESPONSE)
        return cls(data=data)


@dataclass
class ServiceRequest(ApiRequest[ServiceResponse]):
    """Call one method of a VAPIX service."""

    path: str
    call: str
    """The method, with its prefix if the service has one."""
    arguments: dict[str, Any]

    method = "post"
    content_type = "application/json"
    response_type = ServiceResponse
    # The services read arguments from the address too, and refuse unknown ones.
    supports_companion_param = False

    @property
    def content(self) -> bytes:
        """Return the call, without the arguments that are left out."""
        return orjson.dumps(
            {
                self.call: {
                    name: encode(value)
                    for name, value in self.arguments.items()
                    if value is not None
                }
            }
        )


def read_fault(error: HttpError) -> ApiError | None:
    """Return why a service refused a call, or None when the answer does not say.

    A fault has codes that go from what kind it is to exactly what was wrong, and
    the most exact one is kept. A refused login or a missing permission stays what
    it is, whatever the answer says, as callers ask for other credentials then.
    """
    if isinstance(error, (Unauthorized, Forbidden)):
        return None
    try:
        data = orjson.loads(error.body)
    except orjson.JSONDecodeError:
        return None
    if not isinstance(data, dict):
        return None

    def first(*names: str) -> str:
        """Return the first of some fields that the device has filled in."""
        texts = (value for name in names if isinstance(value := data.get(name), str))
        return next(filter(None, texts), "")

    if not (code := first("FaultSubCode", "FaultCode", "Fault")):
        return None
    return ApiError(code, first("FaultMsg", "FaultReason"))


def read_value[T](data: Mapping[str, Any], name: str, kind: type[T]) -> T:
    """Read a field that a reply must have: a plain value or one of the types."""
    value: T | None = _read(data.get(name), kind, many=False)
    if value is None:
        raise ResponseError(INVALID_RESPONSE)
    return value


def read_list[T](data: Mapping[str, Any], name: str, kind: type[T]) -> list[T]:
    """Read a list that a reply must have, where every item has the same type."""
    items: list[T] | None = _read(data.get(name), kind, many=True)
    if items is None:
        raise ResponseError(INVALID_RESPONSE)
    return items
