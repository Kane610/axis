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
from types import NoneType
from typing import (
    TYPE_CHECKING,
    Any,
    NamedTuple,
    Self,
    get_args,
    get_origin,
    get_type_hints,
)

import orjson

from ..errors import ApiError, Forbidden, HttpError, ResponseError, Unauthorized
from .api import ApiRequest, ApiResponse

if TYPE_CHECKING:
    from collections.abc import Mapping

INVALID_RESPONSE = "Invalid VAPIX service response"


def named(name: str) -> Any:
    """Declare a field that the device calls ``name``; None means left out.

    The type of the field says how it is converted: a ``bool``, ``int`` or ``str``,
    another ``ServiceType``, or a list of one of them. A field with documented
    values is text, as Axis can add values.
    """
    return field(default=None, metadata={"name": name})


class ServiceField(NamedTuple):
    """What Python and the device call a field, and what it holds."""

    attribute: str
    name: str
    kind: type
    many: bool
    """Whether it is a list of that kind."""


def _service_field(attribute: str, name: str, hint: Any) -> ServiceField:
    """Read what a field holds from its type, which has to be that or None."""
    kind, *rest = get_args(hint) or (hint,)
    if rest != [NoneType]:
        msg = f"{attribute} has to be declared as something or None, such as str | None"
        raise TypeError(msg)
    if many := get_origin(kind) is list:
        kind = get_args(kind)[0]
    return ServiceField(attribute, name, get_origin(kind) or kind, many)


_FIELDS: dict[type[ServiceType], tuple[ServiceField, ...]] = {}


def service_fields(service_type: type[ServiceType]) -> tuple[ServiceField, ...]:
    """Return the fields of a type, which are worked out the first time it is used."""
    if service_type not in _FIELDS:
        hints = get_type_hints(service_type)
        _FIELDS[service_type] = tuple(
            _service_field(item.name, name, hints[item.name])
            for item in fields(service_type)
            if (name := item.metadata.get("name"))
        )
    return _FIELDS[service_type]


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


def _to_json(value: object) -> Any:
    """Return a value as JSON data, with the names that the device uses."""
    if isinstance(value, ServiceType):
        return value.to_dict()
    if isinstance(value, (list, tuple)):
        return [_to_json(item) for item in value]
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
        for attribute, name, kind, many in service_fields(cls):
            if (value := _read(data.get(name), kind, many)) is not None:
                known[attribute] = value
                del other[name]
        return cls(**known, other=other)

    def to_dict(self) -> dict[str, Any]:
        """Write the fields that are set, and what was kept in ``other``."""
        data = {
            item.name: _to_json(value)
            for item in service_fields(type(self))
            if (value := getattr(self, item.attribute)) is not None
        }
        return {**data, **{k: v for k, v in self.other.items() if k not in data}}


@dataclass
class Attribute(ServiceType):
    """A name and a value, for settings that have no field of their own."""

    name: str | None = named("Name")
    value: str | None = named("Value")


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
                    name: _to_json(value)
                    for name, value in self.arguments.items()
                    if value is not None
                }
            }
        )


def read_fault(error: HttpError) -> ApiError | None:
    """Return why a service refused a call, or None when the answer does not say.

    A fault has codes that go from what kind it is to exactly what was wrong, and
    the most exact one is kept, or else the HTTP status. A refused login or a missing
    permission stays what it is, whatever the answer says, as callers ask for other
    credentials then.
    """
    if isinstance(error, (Unauthorized, Forbidden)):
        return None
    try:
        data = orjson.loads(error.body)
    except orjson.JSONDecodeError:
        return None
    if not isinstance(data, dict) or "Fault" not in data:
        return None

    def first(*names: str) -> str:
        """Return the first of some fields that the device has filled in."""
        texts = (value for name in names if isinstance(value := data.get(name), str))
        return next(filter(None, texts), "")

    code = first("FaultSubCode", "FaultCode", "Fault") or error.status or 0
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
