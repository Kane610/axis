"""Base request, response, and item models for Axis API endpoints."""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field, fields
from enum import StrEnum
from types import NoneType, UnionType
from typing import (
    TYPE_CHECKING,
    Any,
    ClassVar,
    NamedTuple,
    Protocol,
    Self,
    get_args,
    get_origin,
    get_type_hints,
)

import orjson

from ..errors import ApiError, ResponseError

if TYPE_CHECKING:
    from collections.abc import Mapping

CONTEXT = "Axis library"


def raise_reported_error(bytes_data: bytes) -> None:
    """Raise ApiError if a JSON reply contains an error; ignore other replies.

    Most APIs send the code as a number, and some applications as text.
    """
    try:
        reply: Any = orjson.loads(bytes_data)
    except orjson.JSONDecodeError:
        return
    error = reply.get("error") if isinstance(reply, dict) else None
    if not isinstance(error, dict):
        return
    code, message = error.get("code"), error.get("message")
    if isinstance(code, str) and code.isdecimal():
        code = int(code)
    if type(code) is int:
        raise ApiError(code, message if isinstance(message, str) else "")


def raise_reported_fault(bytes_data: bytes) -> None:
    """Raise ApiError if the body of an HTTP error says why; ignore other bodies.

    The Intercom service and the Call service refuse with HTTP 400 and a fault. Its
    codes go from what kind it is to exactly what was wrong, and the last one that
    the device filled in is used.
    """
    try:
        fault: Any = orjson.loads(bytes_data)
    except orjson.JSONDecodeError:
        return
    if not isinstance(fault, dict) or "Fault" not in fault:
        return
    texts = {
        name: text for name, text in fault.items() if text and isinstance(text, str)
    }

    def last(*names: str) -> str:
        return next((texts[name] for name in names if name in texts), "")

    raise ApiError(
        last("FaultSubCode", "FaultCode", "Fault") or 0, last("FaultMsg", "FaultReason")
    )


class JsonType(NamedTuple):
    """What a value holds, as its type annotation says."""

    kind: type
    many: bool
    """Whether it is a list of that kind."""
    optional: bool
    """Whether it can be None."""
    values: type[StrEnum] | None
    """The documented values of a text that can have others as well."""

    @classmethod
    def read(cls, hint: Any) -> Self:
        """Read an annotation such as ``list[CardTypeName | str] | None``."""
        members = _members(hint)
        kinds = [kind for kind in members if kind is not NoneType]
        optional = len(kinds) < len(members)
        origin = get_origin(kinds[0])
        many = isinstance(origin, type) and origin is not dict
        if many:
            kinds = list(_members(get_args(kinds[0])[0]))
        named = [kind for kind in kinds if get_origin(kind) is None]
        values = next((kind for kind in named if issubclass(kind, StrEnum)), None)
        kind = str if values else get_origin(kinds[0]) or kinds[0]
        return cls(kind, many, optional, values)


def _members(hint: Any) -> tuple[Any, ...]:
    return get_args(hint) if isinstance(hint, UnionType) else (hint,)


class JsonField(NamedTuple):
    """A field of a ``JsonObject``, and what the device calls it."""

    attribute: str
    name: str
    default: Any
    type: JsonType


def json_field(name: str, default: Any = None) -> Any:
    """Declare a field of a ``JsonObject`` by the name that the device has for it.

    A field with its default value, which is None, is left out of what is sent.
    """
    return field(default=default, metadata={"name": name})


_JSON_FIELDS: dict[type[JsonObject], tuple[JsonField, ...]] = {}


def json_fields(json_object: type[JsonObject]) -> tuple[JsonField, ...]:
    """Return the fields of a class, which are worked out when it is first used."""
    if json_object not in _JSON_FIELDS:
        hints = get_type_hints(json_object)
        _JSON_FIELDS[json_object] = tuple(
            JsonField(item.name, name, item.default, JsonType.read(hints[item.name]))
            for item in fields(json_object)
            if (name := item.metadata.get("name"))
        )
    return _JSON_FIELDS[json_object]


def to_json(value: object) -> Any:
    """Return a value as JSON data, with the names that the device uses."""
    if isinstance(value, JsonObject):
        return value.to_dict()
    if isinstance(value, dict):
        return {name: to_json(item) for name, item in value.items() if item is not None}
    if isinstance(value, (list, tuple)):
        return [to_json(item) for item in value]
    return value


@dataclass(frozen=True)
class JsonObject:
    """A JSON object that is read, changed and sent back without losing anything.

    Declare each field with ``json_field``. Its type says how it is converted: a
    ``bool``, ``int`` or ``str``, another ``JsonObject``, or a list of one of them,
    always or None. Documented values of a text stand beside ``str``, since devices
    can have others: ``state: CallState | str | None``.
    """

    other: dict[str, Any] = field(default_factory=dict, kw_only=True)
    """What the library does not know, or that has another type than expected."""

    @classmethod
    def decode(cls, data: Mapping[str, Any]) -> Self:
        """Read what the device sent."""
        known: dict[str, Any] = {}
        other = dict(data)
        for item in json_fields(cls):
            if (value := _read(other.get(item.name), item.type)) is not None:
                known[item.attribute] = value
                del other[item.name]
        return cls(**known, other=other)

    @classmethod
    def decode_to_list(cls, data_list: list[Any]) -> list[Self]:
        """Read each object in a list."""
        return [cls.decode(data) for data in data_list if isinstance(data, dict)]

    def to_dict(self) -> dict[str, Any]:
        """Write the fields that are set, and what is in ``other``."""
        return self.other | {
            item.name: to_json(value)
            for item in json_fields(type(self))
            if (value := getattr(self, item.attribute)) != item.default
        }


def _read(value: object, expected: JsonType) -> Any:
    """Return a value of the expected type, or None for anything else."""
    if expected.many:
        one = expected._replace(many=False)
        items = (
            [_read(item, one) for item in value] if isinstance(value, list) else [None]
        )
        return None if None in items else items
    if issubclass(expected.kind, JsonObject):
        return expected.kind.decode(value) if isinstance(value, dict) else None
    return value if type(value) is expected.kind else None


@dataclass(frozen=True)
class ApiItem(ABC):
    """Base for decoded API items that have an identifier."""

    id: str

    @classmethod
    @abstractmethod
    def decode(cls, data: Any) -> Self:
        """Build an item from its decoded API payload."""

    @classmethod
    def decode_to_list(cls, data_list: list[Any]) -> list[Self]:
        """Build one item for each payload in a list."""
        return [cls.decode(data) for data in data_list]

    @classmethod
    def decode_to_dict(cls, data: list[Any]) -> dict[str, Self]:
        """Build items from a list and index them by their identifiers."""
        return {v.id: v for v in cls.decode_to_list(data)}


class ApiResponseDecoder[DecodedT](Protocol):
    """Decoder contract for API request responses."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> DecodedT:
        """Decode raw bytes into a typed response payload."""


@dataclass
class ApiResponse[ApiDataT](ABC):
    """Typed data returned by an API request."""

    data: ApiDataT
    # error: str

    @classmethod
    @abstractmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Parse the response bytes into this response type."""


@dataclass
class BytesResponse(ApiResponse[bytes]):
    """Response wrapper for APIs that only return raw bytes."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Wrap raw response payload bytes in an ApiResponse object."""
        return cls(data=bytes_data)


@dataclass
class JsonResponse(ApiResponse[dict[str, Any]]):
    """Response wrapper for APIs that answer with a JSON object of their own."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Read the object, or raise ResponseError for anything else."""
        try:
            data = orjson.loads(bytes_data)
        except orjson.JSONDecodeError:
            data = None
        if not isinstance(data, dict):
            msg = "The device did not answer with a JSON object"
            raise ResponseError(msg)
        return cls(data=data)

    def part[T](self, name: str, kind: type[T]) -> T:
        """Return a part that the answer must have, or raise ResponseError.

        Only a list can be missing, as a device may leave out one that is empty.
        """
        part = self.data.get(name, [] if kind is list else None)
        if type(part) is not kind:
            msg = f"The device did not answer with {name}"
            raise ResponseError(msg)
        return part


@dataclass
class ApiRequest[ResponseT = ApiResponse[bytes]]:
    """Describe an HTTP request and the response type expected from it."""

    method: str = field(init=False)
    path: str = field(init=False)
    content_type: str = field(init=False)
    response_type: ClassVar[type[ApiResponseDecoder[ResponseT]]]
    # Some APIs reject the Axis-Orig-Sw parameter used by Companion devices
    supports_companion_param: ClassVar[bool] = True

    @property
    def content(self) -> bytes | None:
        """Return the encoded request body, if this endpoint has one."""
        return None

    @property
    def data(self) -> dict[str, str] | None:
        """Return form or query data to send with this request.

        In:
          path: /axis-cgi/com/ptz.cgi
          data: {"camera": "2", "move": "home"}
        Out:
          url: /axis-cgi/com/ptz.cgi
          payload: {"camera": 2, "move": "home"}
        """
        return None

    @property
    def headers(self) -> dict[str, str]:
        """Return headers required to send this request."""
        return {"Content-Type": self.content_type}

    @property
    def params(self) -> dict[str, str] | None:
        """Return URL query parameters for this request, if any."""
        return None
