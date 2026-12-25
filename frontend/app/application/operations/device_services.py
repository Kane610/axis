"""Read and change an intercom through its device services.

A device service has many methods that work alike, so they stand in a table
instead of having an operation each: ``read_device_service`` calls the methods
that only read, and ``change_device_service`` those that change the device or
make it do something. Both use the service's own names and JSON data as Axis
documents it, so what is read can be edited and sent back.

Only passwords are hidden, since the other fields are there to be read and
changed. A hidden password that is sent back is replaced with what the device
has at that moment, so it is never lost or written wrong. It has to be written
again when it would go to another address or user, or could go to anybody, as for
the login of the device itself.
"""

import asyncio
from dataclasses import dataclass, field
from typing import TYPE_CHECKING, Any

from app.application.errors import (
    ErrorKind,
    OperationError,
    _failure,
    _reported,
)
from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    RESTART_REQUEST_TIMEOUT,
    _device,
    _identity,
)
from app.application.operations.events import _live_event_payload
from app.application.redaction import REDACTED, hide_passwords
from axis.errors import ApiError, Forbidden, HttpError
from axis.models.event import EventTopic
from axis.models.intercom import EventNotification

if TYPE_CHECKING:
    from collections.abc import Callable, Mapping, Sequence

    from app.application.records import DeviceRecord
    from axis.device import AxisDevice
    from axis.interfaces.device_service import DeviceServiceHandler
    from axis.models.intercom import IntercomNotification

type Arguments = dict[str, Any]


@dataclass(frozen=True)
class DeviceService:
    """The methods of one service, and what the changes do."""

    title: str
    reads: frozenset[str]
    changes: Mapping[str, str]
    """What each method does, as in "The device refused to change the settings"."""
    current: Mapping[str, tuple[str, Callable[[Arguments], Arguments]]] = field(
        default_factory=dict
    )
    """For methods that take a password: how to read what the device has now, in the
    form of the method's arguments."""


def _access(reply: Arguments) -> Arguments:
    """Take the login to the door controller out of all settings."""
    reader = reply.get("Configuration", {}).get("CardReaderConfiguration") or {}
    return {"IPAccessConfiguration": reader.get("IPAccessConfiguration")}


DEVICE_SERVICES: dict[str, DeviceService] = {
    "intercom": DeviceService(
        title="Intercom service",
        reads=frozenset(
            {
                "GetCardData",
                "GetCardReaderConfiguration",
                "GetConfiguration",
                "GetCurrentReaders",
                "GetDefaultTagTypes",
                "GetLastKeySequence",
                "GetLastTag",
                "GetServerReport",
                "GetServiceCapabilities",
                "GetSupportedTagTypes",
                "GetTag",
            }
        ),
        changes={
            "InjectKeySequence": "press the keys",
            "InjectTag": "show the card",
            "KeepAliveReader": "keep the reader registered",
            "ProbeIPAccessConfiguration": "connect to the door controller",
            "RegisterReader": "register the reader",
            "SetConfiguration": "change the settings",
            "SetUiFeedback": "show the feedback",
            "UnregisterReader": "unregister the reader",
            "UpdateConfiguration": "change the settings",
            "UpdateIPAccessConfiguration": "change the door",
        },
        current={
            "ProbeIPAccessConfiguration": ("GetConfiguration", _access),
            "SetConfiguration": ("GetConfiguration", dict),
            "UpdateConfiguration": ("GetConfiguration", dict),
        },
    ),
}
"""The services by the name of their handler in the library."""

INTERCOM_TOPICS = tuple(
    topic for topic in EventTopic if topic.name.startswith("INTERCOM_")
)
"""The events that following an intercom asks for, unless others are chosen."""


_LOGIN = ("Address", "Scheme", "Server", "Username")
"""The fields that tell where a password goes, and for whom."""

_IDENTITIES = (("Id",), ("Server", "Username"), ("name",))
"""The fields that tell the items of a list apart."""


def _invalid(message: str) -> OperationError:
    return OperationError(message, kind=ErrorKind.VALIDATION)


def _entry(service: str) -> DeviceService:
    if (entry := DEVICE_SERVICES.get(service)) is None:
        msg = "Unknown device service."
        raise _invalid(msg)
    return entry


def _arguments(arguments: object) -> Arguments:
    """Return the arguments of a call, which have to be a JSON object."""
    if arguments is None:
        return {}
    if not isinstance(arguments, dict):
        msg = "The arguments must be a JSON object."
        raise _invalid(msg)
    return {str(name): value for name, value in arguments.items()}


def _handler(device: AxisDevice, service: str) -> DeviceServiceHandler:
    handler: DeviceServiceHandler = getattr(device.vapix, service)
    return handler


async def read_device_service(
    record: DeviceRecord, service: str, method: str, arguments: object = None
) -> object:
    """Call a method that only reads, and return the reply with passwords hidden."""
    entry, values = _entry(service), _arguments(arguments)
    if method not in entry.reads:
        msg = f"The {entry.title} has no method {method} that only reads."
        raise _invalid(msg)
    async with _device(record.config) as device:
        reply = await _handler(device, service).call(method, values, once=False)
        return hide_passwords(reply, device.config.password)


async def change_device_service(
    record: DeviceRecord, service: str, method: str, arguments: object = None
) -> object:
    """Call a method that changes the saved device or makes it do something, once.

    The device is identified first. When the answer is lost, the outcome is
    reported as unknown, and nothing is sent again.
    """
    entry, values = _entry(service), _arguments(arguments)
    if (action := entry.changes.get(method)) is None:
        msg = f"The {entry.title} has no method {method} that changes the device."
        raise _invalid(msg)
    async with _device(record.config) as device:
        handler, password = _handler(device, service), device.config.password
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            if method in entry.current and _has_hidden(values):
                read, place = entry.current[method]
                current = place(await handler.call(read, once=False))
                values = _restored(values, current, password, "")
        if _has_hidden(values):
            msg = (
                "Write the hidden password again. It is only kept for the same address "
                "and user, and not when the check of a certificate is turned off."
            )
            raise _invalid(msg)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                reply = await handler.call(method, values)
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            raise _change_failure(exc, action, password) from None
        return hide_passwords(reply, password)


def _change_failure(exc: Exception, action: str, password: str) -> OperationError:
    """Describe a failed change, saying when its outcome is unknown."""
    if isinstance(exc, ApiError):
        return _reported(exc, password, f"The device refused to {action}")
    if isinstance(exc, Forbidden):
        msg = f"This account may not {action}."
        return OperationError(msg, kind=ErrorKind.PERMISSION, http_status=exc.status)
    # The device answers a request that it cannot read with another HTTP 4xx.
    refused = isinstance(exc, HttpError) and (exc.status or 500) < 500
    failure = _failure(exc, outcome_unknown=not refused)
    if failure.outcome_unknown:
        msg = (
            f"The device was asked to {action}, but its answer was lost, so the "
            "outcome is unknown. Read the device before trying again."
        )
        return OperationError(msg, kind=failure.kind, outcome_unknown=True)
    return failure


def _has_hidden(value: object) -> bool:
    """Return whether a value, at any depth, is one that was hidden when it was read."""
    if isinstance(value, dict):
        return any(_has_hidden(item) for item in value.values())
    if isinstance(value, list):
        return any(_has_hidden(item) for item in value)
    return isinstance(value, str) and REDACTED in value


def _restored(new: Any, current: object, password: str, name: str) -> Any:
    """Put back what the device has where a value is still hidden."""
    if isinstance(new, dict):
        old = current if isinstance(current, dict) else {}
        if _is_another_login(new, old):
            old = {key: item for key, item in old.items() if not isinstance(item, str)}
        return {
            key: _restored(item, old.get(key), password, key)
            for key, item in new.items()
        }
    if isinstance(new, list):
        known = current if isinstance(current, list) else []
        return [
            _restored(item, _counterpart(item, index, known), password, name)
            for index, item in enumerate(new)
        ]
    if _has_hidden(new) and hide_passwords({name: current}, password) == {name: new}:
        return current
    return new


def _is_another_login(new: Arguments, old: Arguments) -> bool:
    """Return whether a password would go to another address or user, or to anybody.

    A field that is left out keeps its value on the device.
    """
    return any(
        name in new and (new[name] or "") != (old.get(name) or "") for name in _LOGIN
    ) or (
        new.get("VerifyCertificate") is False and old.get("VerifyCertificate") is True
    )


def _counterpart(item: object, index: int, known: list[Any]) -> object:
    """Find an item of a list on the device: by what tells it apart, or its place.

    An item without a match is new or has another login, so it never gets a password
    that belongs to another one.
    """
    for names in _IDENTITIES:
        if any(isinstance(old, dict) and names[0] in old for old in known):
            wanted = item if isinstance(item, dict) else {}
            same = [
                old
                for old in known
                if isinstance(old, dict)
                and names[0] in wanted
                and all(old.get(name) == wanted.get(name) for name in names)
            ]
            # Nothing tells two apart that only differ in what is hidden.
            return same[0] if same and same.count(same[0]) == len(same) else None
    return known[index] if index < len(known) else None


async def read_intercom(handler: DeviceServiceHandler) -> dict[str, object]:
    """Read what an intercom has, all its settings, its report and its readers.

    The report and the readers are None when the device does not have them.
    """
    capabilities = (await handler.call("GetServiceCapabilities", once=False)).get(
        "Capabilities"
    )
    configuration = await handler.call("GetConfiguration", once=False)
    has_reader = isinstance(capabilities, dict) and capabilities.get("Reader")
    readers = await _optional(handler, "GetCurrentReaders") if has_reader else None
    return {
        "capabilities": capabilities,
        "configuration": configuration.get("Configuration"),
        "report": await _optional(handler, "GetServerReport"),
        "readers": None if readers is None else readers.get("Readers"),
    }


async def _optional(handler: DeviceServiceHandler, method: str) -> Arguments | None:
    """Call a read that a device may refuse, and return None if it does."""
    try:
        return await handler.call(method, once=False)
    except ApiError:
        return None


async def read_intercom_events(record: DeviceRecord) -> object:
    """Read which events the Intercom service's WebSocket can send."""
    async with _device(record.config) as device:
        return hide_passwords(
            await device.vapix.intercom.get_supported_events(), device.config.password
        )


async def follow_intercom(
    record: DeviceRecord,
    emit: Callable[[dict[str, object]], None],
    *,
    topics: Sequence[str] = (),
    functions: Sequence[str] = (),
    on_ready: Callable[[], None] | None = None,
) -> None:
    """Send each event of an intercom, and each call to its service, to a callback.

    Without ``topics`` and ``functions`` it follows all events of the intercom, and
    every method that changes something. It goes on until it is cancelled or the
    connection is lost, which raises an error.
    """
    async with (
        _device(record.config) as device,
        device.vapix.intercom.subscribe_websocket(
            topics=topics or INTERCOM_TOPICS,
            functions=functions or sorted(DEVICE_SERVICES["intercom"].changes),
        ) as notifications,
    ):
        if on_ready is not None:
            on_ready()
        async for notification in notifications:
            emit(_notification(notification, device.config.password))


def _notification(
    notification: IntercomNotification, password: str
) -> dict[str, object]:
    """Describe an event as in the live event stream, or a call by its method."""
    if isinstance(notification, EventNotification):
        payload = _live_event_payload(notification.event, password)
        return {**payload, "timestamp": notification.timestamp}
    return {
        "method": notification.method,
        "arguments": hide_passwords(notification.arguments, password),
    }
