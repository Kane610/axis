"""Read and change a device through its Intercom service and its Call service.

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
    _refused_call,
)
from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    RESTART_REQUEST_TIMEOUT,
    _device,
    _identity,
)
from app.application.operations.events import _live_event_payload, listen_live
from app.application.redaction import REDACTED, hide_passwords
from axis.errors import DeviceFault, Forbidden, HttpError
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
class Part:
    """A method that a view of the service reads, and what it needs of the answer."""

    method: str
    name: str = ""
    """The field of the answer to show, or all of it."""
    needs: str = ""
    """The capability that a device has to have for it."""
    required: bool = False
    """The view has nothing to show without it, so a refusal is an error."""


@dataclass(frozen=True)
class DeviceService:
    """The methods of one service, what the changes do, and what a view reads."""

    title: str
    parts: Mapping[str, Part]
    """By their names in the view. The capabilities come first."""
    reads: frozenset[str]
    changes: Mapping[str, str]
    """What each method does, as in "The device refused to change the settings"."""
    current: Mapping[str, tuple[str, Callable[[Arguments, Arguments], Arguments]]] = (
        field(default_factory=dict)
    )
    """For methods that take a password: how to read what the device has now, and how
    to put it in the form of the method's arguments."""


CAPABILITIES = Part("GetServiceCapabilities", "Capabilities", required=True)


def _same(reply: Arguments, arguments: Arguments) -> Arguments:
    """Use an answer that has the form of the arguments as it is."""
    return reply


def _access(reply: Arguments, arguments: Arguments) -> Arguments:
    """Take the login to the door controller out of all settings."""
    reader = reply.get("Configuration", {}).get("CardReaderConfiguration") or {}
    return {"IPAccessConfiguration": reader.get("IPAccessConfiguration")}


def _account(reply: Arguments, arguments: Arguments) -> Arguments:
    """Take the account that is written out of all accounts. A new one is not there."""
    account = arguments.get("SIPAccount")
    known = reply.get("SIPAccount") or []
    return {"SIPAccount": _counterpart(account, len(known), known)}


DEVICE_SERVICES: dict[str, DeviceService] = {
    "intercom": DeviceService(
        title="Intercom service",
        parts={
            "capabilities": CAPABILITIES,
            "configuration": Part("GetConfiguration", "Configuration", required=True),
            "report": Part("GetServerReport"),
            "readers": Part("GetCurrentReaders", "Readers", needs="Reader"),
        },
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
            "SetConfiguration": ("GetConfiguration", _same),
            "UpdateConfiguration": ("GetConfiguration", _same),
        },
    ),
    "call_service": DeviceService(
        title="Call service",
        parts={
            "capabilities": CAPABILITIES,
            "calls": Part("GetCallStatuses", "CallStatus"),
            "sip_configuration": Part(
                "GetSIPConfiguration", "SIPConfiguration", needs="SIP"
            ),
            "sip_attributes": Part(
                "GetSupportedSIPConfigurationAttributes",
                "AttributeInfo",
                needs="Attribute",
            ),
            "sip_accounts": Part("GetSIPAccounts", "SIPAccount", needs="SIP"),
            "sip_account_statuses": Part(
                "GetSIPAccountStatuses", "SIPAccountStatus", needs="SIP"
            ),
            "sip_account_attributes": Part(
                "GetSupportedSIPAccountAttributes", "AttributeInfo", needs="Attribute"
            ),
            "media_encryption": Part(
                "GetSupportedMediaEncryptionModes",
                "MediaEncryption",
                needs="MediaEncryption",
            ),
            "dtmf_events": Part("GetDTMFEvents", "DTMFEvent", needs="DTMF"),
            "dtmf_triggers": Part("GetDTMFTriggers", "DTMFTrigger", needs="DTMF"),
            "dtmf_configurations": Part(
                "GetDTMFConfigurations", "DTMFConfiguration", needs="DTMF"
            ),
            "vms_call_configuration": Part(
                "GetVMSCallConfiguration", "VMSCallConfiguration"
            ),
            "audio_codecs": Part("GetAudioCodecs", "AudioCodec", needs="AudioCodec"),
            "default_audio_codecs": Part(
                "GetDefaultAudioCodecs", "AudioCodec", needs="AudioCodec"
            ),
            "supported_audio_codecs": Part(
                "GetSupportedAudioCodecs", "AudioCodec", needs="AudioCodec"
            ),
        },
        reads=frozenset(
            {
                "GetAudioCodecs",
                "GetCallStatus",
                "GetCallStatuses",
                "GetDTMFConfiguration",
                "GetDTMFConfigurations",
                "GetDTMFEvent",
                "GetDTMFEvents",
                "GetDTMFTrigger",
                "GetDTMFTriggers",
                "GetDefaultAudioCodecs",
                "GetSIPAccount",
                "GetSIPAccountStatus",
                "GetSIPAccountStatuses",
                "GetSIPAccounts",
                "GetSIPConfiguration",
                "GetServiceCapabilities",
                "GetSupportedAudioCodecs",
                "GetSupportedMediaEncryptionModes",
                "GetSupportedSIPAccountAttributes",
                "GetSupportedSIPConfigurationAttributes",
                "GetVMSCallConfiguration",
            }
        ),
        changes={
            "Call": "make the call",
            "RemoveDTMFConfiguration": "remove the configuration",
            "RemoveDTMFConfigurations": "remove the configurations",
            "RemoveDTMFEvent": "remove the event",
            "RemoveDTMFEvents": "remove the events",
            "RemoveDTMFTrigger": "remove the trigger",
            "RemoveDTMFTriggers": "remove the triggers",
            "RemoveSIPAccount": "remove the account",
            "RemoveSIPAccounts": "remove the accounts",
            "SetAudioCodecs": "change the codecs",
            "SetDTMFConfiguration": "save the configuration",
            "SetDTMFConfigurations": "save the configurations",
            "SetDTMFEvent": "save the event",
            "SetDTMFEvents": "save the events",
            "SetDTMFTrigger": "save the trigger",
            "SetDTMFTriggers": "save the triggers",
            "SetSIPAccount": "save the account",
            "SetSIPAccounts": "save the accounts",
            "SetSIPConfiguration": "change the SIP settings",
            "SetVMSCallConfiguration": "change the settings for VMS calls",
            "TerminateCall": "end the call",
        },
        current={
            "SetSIPAccount": ("GetSIPAccounts", _account),
            "SetSIPAccounts": ("GetSIPAccounts", _same),
            "SetSIPConfiguration": ("GetSIPConfiguration", _same),
        },
    ),
}
"""The services by the name of their handler in the library."""

CALL_TOPICS = (EventTopic.CALL_STATE, EventTopic.CALL_STATE_CHANGE)
"""The events that tell that a call has changed."""

INTERCOM_TOPICS = tuple(
    topic for topic in EventTopic if topic.name.startswith("INTERCOM_")
)
"""The events that following an intercom asks for, unless others are chosen."""


_LOGIN = (
    "Address",
    "AuthenticationId",
    "PublicDomain",
    "Registrar",
    "Scheme",
    "SecondaryPublicDomain",
    "SecondaryRegistrar",
    "Server",
    "UserId",
    "Username",
)
"""The fields that tell where a password goes, and for whom."""

_CHECKS = ("VerifyCertificate", "VerifyServerCertificate")
"""The fields that tell whether it is checked who gets the password."""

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
                current = place(await handler.call(read, once=False), values)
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
    if isinstance(exc, DeviceFault):
        return _refused_call(exc, password, action)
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
    ) or any(new.get(name) is False and old.get(name) is True for name in _CHECKS)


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


async def read_service(
    service: str, handler: DeviceServiceHandler
) -> dict[str, object]:
    """Read what a view of a service shows, by the names in its table.

    A part that the device does not have, or refuses to tell, is None.
    """
    result: dict[str, object] = {}
    for name, part in _entry(service).parts.items():
        has = result.get("capabilities")
        missing = part.needs and not (isinstance(has, dict) and has.get(part.needs))
        result[name] = None if missing else await _read_part(handler, part)
    return result


async def _read_part(handler: DeviceServiceHandler, part: Part) -> object:
    try:
        reply = await handler.call(part.method, once=False)
    except DeviceFault:
        if part.required:
            raise
        return None
    return reply.get(part.name) if part.name else reply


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


async def follow_calls(
    record: DeviceRecord,
    emit: Callable[[dict[str, object]], None],
    *,
    on_ready: Callable[[], None] | None = None,
) -> None:
    """Send the calls of a device to a callback: now, and each time that one changes.

    An event says that a call has changed, but not everything about it, so the calls
    are read then. They come by the name that they have in ``read_interface``. It goes
    on until it is cancelled or the events are lost, which raises an error.
    """
    changed = asyncio.Event()

    def ready() -> None:
        changed.set()
        if on_ready is not None:
            on_ready()

    def on_event(event: object) -> None:
        if isinstance(event, dict) and event.get("topic") in CALL_TOPICS:
            changed.set()

    async def read() -> None:
        part = DEVICE_SERVICES["call_service"].parts["calls"]
        calls: object = Ellipsis
        while True:
            await changed.wait()
            changed.clear()
            reply: Any = await read_device_service(record, "call_service", part.method)
            if (now := reply.get(part.name)) != calls:
                calls = now
                emit({"calls": calls})

    tasks = [
        asyncio.create_task(listen_live(record, on_event, ready)),
        asyncio.create_task(read()),
    ]
    try:
        done, _ = await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
        for task in done:
            await task
    finally:
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)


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
