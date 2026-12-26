"""Describe and call the methods of a library interface, with values given as text.

Both frontends offer an interface's methods as the library has them. What a method
takes, which values are documented and what they are for come from the library's own
types and docstrings, so a method that is added there needs nothing here, no command
of its own and no view.

A method whose name starts with ``get_`` only reads the device, one that starts with
``subscribe_`` follows it, and any other one changes it or makes it do something.
"""

from annotationlib import Format
import ast
import asyncio
from collections.abc import Sequence
from dataclasses import dataclass, field, fields, is_dataclass, replace
from functools import cache
from importlib import import_module
import inspect
from itertools import pairwise
import re
from typing import TYPE_CHECKING, Any, get_args, get_type_hints

import orjson

from app.application.errors import ErrorKind, OperationError, _failure
from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    RESTART_REQUEST_TIMEOUT,
    _device,
    _identity,
)
from app.application.redaction import REDACTED, _redact_text
from axis.errors import ApiError, HttpError
from axis.models.json_object import JsonObject, JsonType, json_fields

if TYPE_CHECKING:
    from collections.abc import Callable, Mapping

    from app.application.records import DeviceRecord
    from axis.device import AxisDevice

INTERFACES = {"call_service": "CallServiceHandler", "intercom": "IntercomHandler"}
"""The interfaces whose methods can be called: the library's module, and its handler.

A module is only loaded when somebody wants to know or call its methods. Reading one of
these interfaces hides only passwords, since its other fields are there to be read and
changed, also those that look like login details, such as a user name.
"""

_KEEP_THE_REST = {"set_configuration", "set_sip_configuration"}
"""Methods that keep what is left out, as Axis documents. An ``update_`` always does."""

_LOGIN = {
    "authentication_id",
    "public_domain",
    "registrar",
    "secondary_public_domain",
    "secondary_registrar",
    "user_id",
}
"""What says where the password of an account goes, and for whom."""
_PASSWORDS = ("passphrase", "passwd", "password", "pwd")
_TAKES = {bool: "true or false", int: "a whole number", str: "text"}
_JSON_TEXTS = re.compile(r'\[\s*["\]]')
"""How a list of texts starts in JSON. ``[2001:db8::1]`` is a text."""


@dataclass(frozen=True)
class MethodValue:
    """A value that a method takes, by itself or in one of the objects it takes."""

    name: str
    """Where it belongs, as in ``configuration.pin_configuration.pin_length``."""
    kind: str
    """How its text is read.

    ``flag``, ``number``, ``text``, ``password``, which is not shown when it is read,
    ``texts``, which are separated by commas or a JSON list, or ``json``.
    """
    choices: list[str]
    """The documented values. A device can have others, except for a flag."""
    description: str


@dataclass(frozen=True)
class InterfaceMethod:
    """A method of an interface, as the library describes it."""

    name: str
    kind: str
    """``read``, ``change`` or ``follow``."""
    description: str
    current: str | None
    """The method that reads what this one changes."""
    chosen_by: str | None
    """The value that says which one it is, if ``current`` reads several by their ID."""
    required: list[str]
    """The arguments that it cannot do without."""
    values: list[MethodValue] = field(default_factory=list)
    objects: dict[str, str] = field(default_factory=dict)
    """What each object is that holds some of the values."""


def _invalid(message: str) -> OperationError:
    return OperationError(message, kind=ErrorKind.VALIDATION)


def _handler(interface: str) -> type:
    """Load the handler of an interface."""
    handler: type = getattr(
        import_module(f"axis.interfaces.{interface}"), INTERFACES[interface]
    )
    return handler


@cache
def interface_methods(interface: str) -> dict[str, InterfaceMethod]:
    """Describe the methods of an interface, or none if they cannot be called."""
    if interface not in INTERFACES:
        return {}
    handler = _handler(interface)
    return {
        name: _describe(handler, name)
        for name, method in vars(handler).items()
        if inspect.isfunction(method) and not name.startswith("_")
    }


def _method(interface: str, name: str) -> InterfaceMethod:
    if (method := interface_methods(interface).get(name)) is None:
        msg = f"{interface} has no method {name} that can be called."
        raise _invalid(msg)
    return method


@cache
def _types(handler: type, name: str) -> dict[str, Any]:
    """Return the types of a method's arguments, and of what it returns."""
    # The library imports most of them only when its types are checked.
    models = import_module(handler.__module__.replace(".interfaces.", ".models."))
    return get_type_hints(
        inspect.unwrap(getattr(handler, name)),
        localns={**vars(models), "Sequence": Sequence},
        format=Format.FORWARDREF,
    )


def _arguments_of(handler: type, name: str) -> dict[str, JsonType]:
    return {
        argument: JsonType.read(hint)
        for argument, hint in _types(handler, name).items()
        if argument != "return"
    }


def _describe(handler: type, name: str) -> InterfaceMethod:
    """Describe a method by its name, its types and its docstring."""
    function = inspect.unwrap(getattr(handler, name))
    current, chosen_by = _current(handler, name)
    method = InterfaceMethod(
        name=name,
        kind={"get": "read", "subscribe": "follow"}.get(
            name.partition("_")[0], "change"
        ),
        description=_text(function.__doc__),
        current=current,
        chosen_by=chosen_by,
        required=_required(handler, name),
    )
    for argument, expected in _arguments_of(handler, name).items():
        _add_values(method, argument, expected, "")
    return method


def _text(docstring: str | None) -> str:
    """Return the paragraphs of a docstring, without its line breaks and markup."""
    paragraphs = inspect.cleandoc(docstring or "").replace("``", "").split("\n\n")
    return "\n\n".join(" ".join(paragraph.split()) for paragraph in paragraphs)


def _required(handler: type, name: str) -> list[str]:
    function = inspect.unwrap(getattr(handler, name))
    signature = inspect.signature(function, annotation_format=Format.FORWARDREF)
    return [
        argument.name
        for argument in signature.parameters.values()
        if argument.default is argument.empty and argument.name != "self"
    ]


def _current(handler: type, name: str) -> tuple[str | None, str | None]:
    """Find the method that reads what a method sets or updates, by their names.

    When it reads several of them by their ID, that is what chooses one.
    """
    verb, _, thing = name.partition("_")
    if verb in ("set", "update"):
        one, several = f"get_{thing}", f"get_{thing}s"
        for argument, expected in _arguments_of(handler, name).items():
            if hasattr(handler, one) and not _required(handler, one):
                returned = JsonType.read(_types(handler, one)["return"])
                if returned[:2] == expected[:2]:
                    return one, None
            if hasattr(handler, several) and get_args(
                _types(handler, several)["return"]
            ) == (str, expected.kind):
                return several, f"{argument}.id"
    return None, None


def _add_values(
    method: InterfaceMethod, name: str, expected: JsonType, note: str
) -> None:
    """Describe an argument or a field, or all the fields of an object."""
    kind, choices = "text", [value.value for value in expected.values or ()]
    if issubclass(expected.kind, JsonObject):
        about = f"{note} {_text(expected.kind.__doc__)}".strip()
        names = [item.name for item in fields(expected.kind) if item.metadata]
        if not expected.many:
            method.objects[name] = about
            notes = _notes(expected.kind)
            types = _field_types(expected.kind)
            for item in names:
                _add_values(method, f"{name}.{item}", types[item], notes.get(item, ""))
            return
        kind, note = "json", f"{about} A JSON list of objects with {', '.join(names)}."
    elif expected.kind is dict:
        kind = "json"
    elif expected.many:
        kind = "texts"
    elif expected.kind is bool:
        kind, choices = "flag", ["true", "false"]
    elif expected.kind is int:
        kind = "number"
    elif _names_password(name.rpartition(".")[2]):
        kind = "password"
    method.values.append(MethodValue(name, kind, choices, note))


def _field_types(kind: type[JsonObject]) -> dict[str, JsonType]:
    hints = get_type_hints(kind)
    return {item.name: JsonType.read(hints[item.name]) for item in fields(kind)}


def _notes(kind: type[JsonObject]) -> dict[str, str]:
    """Return what the library says below the fields, which only its source has."""
    source = ast.parse(inspect.getsource(kind))
    return {
        item.target.id: _text(str(note.value.value))
        for definition in source.body
        if isinstance(definition, ast.ClassDef)
        for item, note in pairwise(definition.body)
        if isinstance(item, ast.AnnAssign)
        and isinstance(item.target, ast.Name)
        and isinstance(note, ast.Expr)
        and isinstance(note.value, ast.Constant)
    }


def _find_value(method: InterfaceMethod, name: str) -> tuple[str, str]:
    """Return the whole name and the kind of a value, from the last part of its name."""
    kinds = {value.name: value.kind for value in method.values}
    kinds |= dict.fromkeys(method.objects, "json")
    found = [full for full in kinds if full == name] or [
        full for full in kinds if full.endswith(f".{name}")
    ]
    if not found:
        msg = f"{method.name} does not take {name}."
        raise _invalid(msg)
    if len(found) > 1:
        msg = f"{name} can be {' or '.join(found)}."
        raise _invalid(msg)
    return found[0], kinds[found[0]]


def _arguments(
    interface: str, method: InterfaceMethod, texts: Mapping[str, str]
) -> dict[str, Any]:
    """Make the arguments of a method from texts, which have names or parts of names."""
    data: dict[str, Any] = {}
    found = [(*_find_value(method, given), text) for given, text in texts.items()]
    # Whole objects first, so that a single value is put in one, whatever the order.
    found.sort(key=lambda item: (item[0] not in method.objects, item[0].count(".")))
    for name, kind, text in found:
        *path, last = name.split(".")
        place = data
        for part in path:
            place = place.setdefault(part, {})
            if not isinstance(place, dict):
                msg = f"{part} takes a JSON object."
                raise _invalid(msg)
        place[last] = _read_text(name, kind, text)
    if missing := [name for name in method.required if name not in data]:
        msg = f"{method.name} needs {' and '.join(missing)}."
        raise _invalid(msg)
    if method.current is not None:
        # What is left out keeps its value, so what was read can be sent back.
        data = _without_hidden(data)
    if hidden := _hidden_in(data):
        msg = f"{hidden} has a hidden password. Write it again"
        msg += f", or leave {hidden} out." if method.current else "."
        raise _invalid(msg)
    types = _arguments_of(_handler(interface), method.name)
    return {name: _typed(name, types[name], value) for name, value in data.items()}


def _without_hidden(data: dict[str, Any]) -> dict[str, Any]:
    """Leave out what was hidden when it was read.

    A part of a list or of a text cannot be left out.
    """
    return {
        name: _without_hidden(value) if isinstance(value, dict) else value
        for name, value in data.items()
        if value != REDACTED
    }


def _hidden_in(data: object, name: str = "") -> str:
    """Name the value that has a hidden password, or return an empty text."""
    if isinstance(data, dict):
        places = (
            _hidden_in(value, f"{name}.{key}".lstrip("."))
            for key, value in data.items()
        )
        return next(filter(None, places), "")
    return name if REDACTED in orjson.dumps(data).decode() else ""


def _read_text(name: str, kind: str, text: str) -> Any:
    """Read a text as its kind says; a wrong type is found with the other ones."""
    if kind in ("text", "password"):
        return text
    if kind == "texts" and not _JSON_TEXTS.match(text):
        return [item.strip() for item in text.split(",") if item.strip()]
    try:
        return orjson.loads(text)
    except orjson.JSONDecodeError:
        if kind != "json":
            return text
        msg = f"{name} is not valid JSON."
        raise _invalid(msg) from None


def _typed(name: str, expected: JsonType, value: Any) -> Any:
    """Make the library's type of JSON data that has the library's names."""
    if value is None and expected.optional:
        return None
    if expected.many:
        if not isinstance(value, list):
            msg = f"{name} takes a JSON list."
            raise _invalid(msg)
        one = expected._replace(many=False)
        return [_typed(name, one, item) for item in value]
    if isinstance(value, dict) and issubclass(expected.kind, JsonObject):
        types = _field_types(expected.kind)
        if unknown := sorted(value.keys() - types.keys()):
            msg = f"{name} has no {' or '.join(unknown)}."
            raise _invalid(msg)
        return expected.kind(
            **{
                key: _typed(f"{name}.{key}", types[key], item)
                for key, item in value.items()
            }
        )
    if type(value) is not expected.kind:
        msg = f"{name} takes {_TAKES.get(expected.kind, 'a JSON object')}."
        raise _invalid(msg)
    return value


def shown(value: object, password: str) -> object:
    """Return library data as JSON data, with what is set and without passwords.

    The login password of the device is hidden wherever it is.
    """
    if is_dataclass(value):
        value = {
            item.name: content
            for item in fields(value)
            if (content := getattr(value, item.name)) or item.name != "other"
        }
    if isinstance(value, dict):
        return {
            key: REDACTED
            if item and isinstance(item, str) and _names_password(key)
            else shown(item, password)
            for key, item in value.items()
            if item is not None
        }
    if isinstance(value, list):
        return [shown(item, password) for item in value]
    return _redact_text(value, password) if isinstance(value, str) else value


def _names_password(key: str) -> bool:
    return any(part in key.lower() for part in _PASSWORDS)


async def call_interface_method(
    record: DeviceRecord,
    interface: str,
    name: str,
    values: Mapping[str, str],
    *,
    confirmed: bool = False,
) -> object:
    """Call a method that reads or changes the saved device, and return its result.

    A change has to be ``confirmed``. It identifies the device first and is sent once.
    When the answer is lost, the outcome is reported as unknown.
    """
    method = _method(interface, name)
    arguments = _arguments(interface, method, values)
    if method.kind == "follow" or (method.kind == "change" and confirmed is not True):
        msg = f"{name} {'has to be followed' if method.kind == 'follow' else 'changes the device and has to be confirmed'}."
        raise _invalid(msg)
    async with _device(record.config) as device:
        call = getattr(device.vapix.interfaces()[interface], name)
        if method.kind == "change":
            await _check_identity(device, record)
            hides = any(REDACTED in text for text in values.values())
            arguments = await _with_the_rest(
                device, interface, method, arguments, hides=hides
            )
            try:
                async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                    result = await call(**arguments)
            except ApiError:
                raise
            except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
                raise _change_failure(exc, name) from None
        else:
            result = await call(**arguments)
        return shown(result, device.config.password)


async def _check_identity(device: AxisDevice, record: DeviceRecord) -> None:
    async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
        await _identity(device)
    if device.vapix.serial_number.strip() != record.serial:
        msg = "Connected device identity differs from the saved target."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)


async def _with_the_rest(
    device: AxisDevice,
    interface: str,
    method: InterfaceMethod,
    arguments: dict[str, Any],
    *,
    hides: bool,
) -> dict[str, Any]:
    """Put what is given on top of what the device has, if the method replaces it.

    Only then does what is left out keep its value. ``hides`` says that a hidden
    password was left out, which has to be one that the device has. It is only kept
    for the same server and user, as a login of the app is.
    """
    argument, new = next(iter(arguments.items()), ("", None))
    if (
        not isinstance(new, JsonObject)
        or method.current is None
        or method.name.startswith("update_")
        or method.name in _KEEP_THE_REST
    ):
        return arguments
    handler = device.vapix.interfaces()[interface]
    now = await getattr(handler, method.current)()
    if method.chosen_by:
        now = now.get(getattr(new, "id", ""))
    if now is None:
        if hides:
            msg = "Write the hidden password again. The device has none for a new one."
            raise _invalid(msg)
        return arguments
    given = {
        item.attribute: value
        for item in json_fields(type(new))
        if (value := getattr(new, item.attribute)) != item.default
    }
    moves = any(
        value != getattr(now, name) for name, value in given.items() if name in _LOGIN
    )
    trusts = (
        given.get("verify_server_certificate") is False
        and now.verify_server_certificate
    )
    if getattr(now, "password", None) and "password" not in given and (moves or trusts):
        msg = (
            "Write the password again. It is only kept for the same server and user, and "
            "while the certificate of the server is checked."
        )
        raise _invalid(msg)
    return {argument: replace(now, **given, other=now.other | new.other)}


def _change_failure(exc: Exception, name: str) -> OperationError:
    """Describe a failed change, saying when its outcome is unknown."""
    # The device answers a request that it cannot read with another HTTP 4xx.
    refused = isinstance(exc, HttpError) and (exc.status or 500) < 500
    failure = _failure(exc, outcome_unknown=not refused)
    if not failure.outcome_unknown:
        return failure
    msg = f"The outcome of {name} is unknown. Read the device before trying again."
    return OperationError(msg, kind=failure.kind, outcome_unknown=True)


async def follow_interface_method(
    record: DeviceRecord,
    interface: str,
    name: str,
    values: Mapping[str, str],
    emit: Callable[[object], None],
    *,
    on_ready: Callable[[], None] | None = None,
) -> None:
    """Send what a method follows to a callback, until cancelled or disconnected."""
    method = _method(interface, name)
    if method.kind != "follow":
        msg = f"{name} is called once and cannot be followed."
        raise _invalid(msg)
    arguments = _arguments(interface, method, values)
    async with _device(record.config) as device:
        follow = getattr(device.vapix.interfaces()[interface], name)
        async with follow(**arguments) as received:
            if on_ready is not None:
                on_ready()
            async for item in received:
                emit(shown(item, device.config.password))
