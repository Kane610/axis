"""Test reading and changing an intercom through its device services."""

from contextlib import asynccontextmanager
import re
from typing import TYPE_CHECKING, Any
from unittest.mock import AsyncMock

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from app.application.operations.device_services import (
    DEVICE_SERVICES,
    INTERCOM_TOPICS,
    _restored,
)
from axis.errors import (
    DeviceFault,
    Forbidden,
    HttpError,
    RequestError,
    ResponseError,
    ServerError,
    Unauthorized,
)
from axis.interfaces.intercom import IntercomHandler
from axis.models.event import Event
from axis.models.intercom import CallNotification, EventNotification

from tests.intercom_fixtures import (
    CAPABILITIES,
    CONFIGURATION as SAMPLE,
    KEY_SEQUENCE,
    PROBE,
    READERS,
    REAL_CONFIGURATION,
    SERVER_REPORT,
    TAG,
)

if TYPE_CHECKING:
    from collections.abc import AsyncGenerator, AsyncIterator
    from unittest.mock import MagicMock

    from app.application.records import DeviceRecord

LOGIN = "very-secret-value"
ACCESS = {"Address": "controller", "Username": "intercom", "Password": "door-secret"}
CONFIGURATION = {
    "PresenceTimeout": 12,
    "CardReaderConfiguration": {
        "IPAccessConfiguration": ACCESS,
        "CardDataConfigs": [{"name": "a", "MifareULEncryption": {"key": "FF"}}],
    },
}


@pytest.fixture
def intercom(record: DeviceRecord, device: MagicMock) -> MagicMock:
    """Fake the Intercom service of the saved device."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.intercom
    handler.call = AsyncMock(return_value={})
    return handler


def test_the_table_has_every_method() -> None:
    """Each method of the library is read or changed, and none is both."""
    entry = DEVICE_SERVICES["intercom"]
    names = entry.reads | set(entry.changes)
    assert len(names) == len(entry.reads) + len(entry.changes) == 21
    known = {
        name.replace("_", "")
        for name in vars(IntercomHandler)
        if not name.startswith("_")
    }
    assert {name.lower() for name in names} <= known
    assert set(entry.current) <= set(entry.changes)


async def test_read_hides_only_passwords(
    record: DeviceRecord, intercom: MagicMock
) -> None:
    """User names, keys and tokens are there to be read. The login is not."""
    intercom.call.return_value = {
        "Configuration": {
            **CONFIGURATION,
            "Token": "door-token",
            "Note": f"uses {LOGIN}",
            "EmptyPassword": "",
        }
    }
    result = await operations.read_device_service(
        record, "intercom", "GetConfiguration", {"includeImageFile": True}
    )
    assert result == {
        "Configuration": {
            "PresenceTimeout": 12,
            "CardReaderConfiguration": {
                "IPAccessConfiguration": {**ACCESS, "Password": "[redacted]"},
                "CardDataConfigs": [{"name": "a", "MifareULEncryption": {"key": "FF"}}],
            },
            "Token": "door-token",
            "Note": "uses [redacted]",
            "EmptyPassword": "",
        }
    }
    intercom.call.assert_awaited_once_with(
        "GetConfiguration", {"includeImageFile": True}, once=False
    )


async def test_a_login_that_changes_meanwhile_is_still_hidden(
    record: DeviceRecord, intercom: MagicMock
) -> None:
    """The answer has the login that was used, not the one that is saved now."""

    async def answer(*_: object, **__: object) -> dict[str, object]:
        record.config.password = "saved-meanwhile"
        return {"Note": f"uses {LOGIN}"}

    intercom.call.side_effect = answer
    intercom.get_supported_events = AsyncMock(side_effect=answer)
    hidden = {"Note": "uses [redacted]"}
    for operation, *arguments in (
        (operations.read_device_service, "intercom", "GetLastTag"),
        (operations.change_device_service, "intercom", "KeepAliveReader"),
        (operations.read_intercom_events,),
    ):
        record.config.password = LOGIN
        assert await operation(record, *arguments) == hidden


@pytest.mark.parametrize(
    ("operation", "service", "method", "arguments", "message"),
    [
        ("read_device_service", "other", "GetTag", None, "Unknown device service"),
        ("read_device_service", "intercom", "InjectTag", None, "only reads"),
        ("read_device_service", "intercom", "GetTag", [], "must be a JSON object"),
        ("change_device_service", "intercom", "GetTag", None, "changes the device"),
        ("change_device_service", "intercom", "Unknown", None, "changes the device"),
    ],
)
async def test_unknown_calls_are_not_sent(
    record: DeviceRecord,
    intercom: MagicMock,
    operation: str,
    service: str,
    method: str,
    arguments: object,
    message: str,
) -> None:
    """A read cannot change a device, and only known methods are called."""
    with pytest.raises(OperationError, match=message) as raised:
        await getattr(operations, operation)(record, service, method, arguments)
    assert raised.value.kind == ErrorKind.VALIDATION
    intercom.call.assert_not_awaited()


@pytest.mark.parametrize(
    ("fault", "message", "kind"),
    [
        (
            DeviceFault(400, code="ter:InvalidArgVal", message=f"No\n {LOGIN}."),
            "The device refused to answer: No [redacted] (ter:InvalidArgVal).",
            ErrorKind.OPERATION,
        ),
        (
            DeviceFault(400, sub_code="ter:NotSupported", reason="Not supported"),
            "The device refused to answer: Not supported (ter:NotSupported).",
            ErrorKind.UNSUPPORTED,
        ),
        (
            DeviceFault(400),
            "The device refused to answer: no reason given.",
            ErrorKind.OPERATION,
        ),
    ],
)
async def test_refused_read(
    record: DeviceRecord,
    intercom: MagicMock,
    fault: DeviceFault,
    message: str,
    kind: ErrorKind,
) -> None:
    """The device's own reason is shown, without the login."""
    intercom.call.side_effect = fault
    with pytest.raises(OperationError, match=re.escape(message)) as raised:
        await operations.read_device_service(record, "intercom", "GetTag")
    assert (raised.value.kind, raised.value.http_status) == (kind, 400)


async def test_change_is_sent_once(record: DeviceRecord, intercom: MagicMock) -> None:
    """A change without hidden values goes as it is, and the reply comes back."""
    intercom.call.return_value = {"Timeout": 60}
    arguments = {"ReaderId": "app", "MaskedReaderIds": ["Internal"]}
    result = await operations.change_device_service(
        record, "intercom", "RegisterReader", arguments
    )
    assert result == {"Timeout": 60}
    intercom.call.assert_awaited_once_with("RegisterReader", arguments)


async def test_change_of_another_device(
    record: DeviceRecord, device: MagicMock, intercom: MagicMock
) -> None:
    """Nothing is sent when another device answers at the saved address."""
    device.vapix.serial_number = "OTHER"
    with pytest.raises(OperationError, match="identity differs") as raised:
        await operations.change_device_service(record, "intercom", "InjectTag", {})
    assert raised.value.kind == ErrorKind.CONFLICT
    intercom.call.assert_not_awaited()


@pytest.mark.parametrize("method", ["UpdateConfiguration", "SetConfiguration"])
async def test_hidden_password_is_put_back(
    record: DeviceRecord, intercom: MagicMock, method: str
) -> None:
    """What was read can be edited and sent back without knowing the password."""
    current = {**CONFIGURATION, "Note": f"uses {LOGIN}"}
    intercom.call.side_effect = [
        {"Configuration": current},
        {"Configuration": current},
        {},
    ]
    shown: Any = await operations.read_device_service(
        record, "intercom", "GetConfiguration"
    )
    shown["Configuration"]["PresenceTimeout"] = 20
    await operations.change_device_service(record, "intercom", method, shown)
    assert intercom.call.await_args.args == (
        method,
        {"Configuration": {**current, "PresenceTimeout": 20}},
    )


@pytest.mark.parametrize(
    ("known", "sent", "kept"),
    [
        (ACCESS, ACCESS, True),
        (ACCESS, {"VerifyCertificate": True}, True),
        ({**ACCESS, "Scheme": None}, {**ACCESS, "Scheme": ""}, True),
        ({**ACCESS, "VerifyCertificate": False}, {"VerifyCertificate": False}, True),
        (ACCESS, {**ACCESS, "Address": "other"}, False),
        (ACCESS, {**ACCESS, "Username": "other"}, False),
        ({**ACCESS, "Scheme": "https"}, {**ACCESS, "Scheme": "http"}, False),
        ({**ACCESS, "VerifyCertificate": True}, {"VerifyCertificate": False}, False),
    ],
)
async def test_hidden_password_of_the_door_controller(
    record: DeviceRecord,
    intercom: MagicMock,
    known: dict[str, Any],
    sent: dict[str, Any],
    kept: bool,
) -> None:
    """A connection can be tried again without the password, if it is the same one.

    It has to be written again when it would go to another address or user, or could
    go to anybody, as for the login of the device itself.
    """
    configuration = {"CardReaderConfiguration": {"IPAccessConfiguration": known}}
    intercom.call.side_effect = [{"Configuration": configuration}, {"Status": "OK"}]
    change = operations.change_device_service(
        record,
        "intercom",
        "ProbeIPAccessConfiguration",
        {"IPAccessConfiguration": {**sent, "Password": "[redacted]"}},
    )
    if kept:
        await change
        assert intercom.call.await_args.args[1] == {
            "IPAccessConfiguration": {**sent, "Password": "door-secret"}
        }
    else:
        with pytest.raises(OperationError, match="Write the hidden password again"):
            await change
        intercom.call.assert_awaited_once_with("GetConfiguration", once=False)


@pytest.mark.parametrize(
    ("configuration", "arguments"),
    [
        # The device has no password.
        ({}, {"IPAccessConfiguration": {"Password": "[redacted]"}}),
        (
            {"CardReaderConfiguration": None},
            {"IPAccessConfiguration": {"Password": "[redacted]"}},
        ),
        # The text around the hidden login was changed.
        (
            {"CardReaderConfiguration": {"IPAccessConfiguration": {"Address": LOGIN}}},
            {"IPAccessConfiguration": {"Address": "x[redacted]"}},
        ),
    ],
)
async def test_hidden_value_that_the_device_lacks(
    record: DeviceRecord,
    intercom: MagicMock,
    configuration: dict[str, Any],
    arguments: dict[str, Any],
) -> None:
    """A mark for a hidden value is never written to a device."""
    intercom.call.return_value = {"Configuration": configuration}
    with pytest.raises(
        OperationError, match="Write the hidden password again"
    ) as raised:
        await operations.change_device_service(
            record, "intercom", "ProbeIPAccessConfiguration", arguments
        )
    assert raised.value.kind == ErrorKind.VALIDATION
    assert intercom.call.await_count == 1


async def test_hidden_value_where_none_is_expected(
    record: DeviceRecord, intercom: MagicMock
) -> None:
    """A method that takes no password never gets a mark for a hidden value."""
    with pytest.raises(OperationError, match="Write the hidden password again"):
        await operations.change_device_service(
            record, "intercom", "InjectKeySequence", {"KeySequence": ["[redacted]"]}
        )
    intercom.call.assert_not_awaited()


def test_items_of_a_list_are_found_by_id() -> None:
    """Moving or removing an item never gives it the password of another."""
    known = [
        {"Id": "1", "Password": "one"},
        {"Id": "2", "Password": "two"},
        "text",
    ]
    new = [
        {"Id": "2", "Password": "[redacted]"},
        {"Id": "3", "Password": "[redacted]"},
        {"Password": "[redacted]"},
        {"Id": "1", "Password": "new"},
    ]
    assert _restored({"List": new}, {"List": known}, "", "") == {
        "List": [
            {"Id": "2", "Password": "two"},
            {"Id": "3", "Password": "[redacted]"},
            {"Password": "[redacted]"},
            {"Id": "1", "Password": "new"},
        ]
    }
    assert _restored(["[redacted]"], ["x"], "x", "") == ["x"]
    assert _restored(["[redacted]"], None, "x", "") == ["[redacted]"]


def test_logins_at_the_same_server_are_told_apart() -> None:
    """A password belongs to a user at a server, wherever it stands in the list."""

    def login(user: str, hidden: str = "[redacted]") -> dict[str, str]:
        return {"Server": "turn", "Username": user, "Password": hidden}

    def restored(new: list[dict[str, str]], *known: dict[str, str]) -> list[str]:
        items = _restored(new, list(known), "", "")
        return [item["Password"] for item in items]

    known = login("a", "one"), login("b", "two")
    assert restored([login("b"), login("a")], *known) == ["two", "one"]
    assert restored([login("c"), login("b")], *known) == ["[redacted]", "two"]
    # Nothing tells which of these is meant, unless they are the same.
    twice = login("a", "one"), login("a", "two")
    assert restored([login("a")], *twice) == ["[redacted]"]
    assert restored([login("a")], twice[0], twice[0]) == ["one"]


@pytest.mark.parametrize(
    ("error", "kind", "unknown", "message"),
    [
        (
            DeviceFault(400, code="ter:InvalidArgs", message="Missing"),
            ErrorKind.OPERATION,
            False,
            "refused to show the card: Missing (ter:InvalidArgs).",
        ),
        (Forbidden(403), ErrorKind.PERMISSION, False, "may not show the card"),
        (Unauthorized(401), ErrorKind.AUTHENTICATION, False, "HTTP 401"),
        (HttpError(413), ErrorKind.RESPONSE, False, "HTTP 413"),
        (ServerError(500), ErrorKind.RESPONSE, True, "outcome is unknown"),
        (ResponseError("bad"), ErrorKind.RESPONSE, True, "outcome is unknown"),
        (RequestError("Timeout"), ErrorKind.CONNECTION, True, "outcome is unknown"),
        (TimeoutError(), ErrorKind.TIMEOUT, True, "asked to show the card, but"),
    ],
)
async def test_failed_change(
    record: DeviceRecord,
    intercom: MagicMock,
    error: Exception,
    kind: ErrorKind,
    unknown: bool,
    message: str,
) -> None:
    """A refusal is certain, and a lost answer says that the outcome is unknown."""
    intercom.call.side_effect = error
    with pytest.raises(OperationError, match=re.escape(message)) as raised:
        await operations.change_device_service(record, "intercom", "InjectTag", {})
    assert (raised.value.kind, raised.value.outcome_unknown) == (kind, unknown)
    intercom.call.assert_awaited_once()


@pytest.mark.parametrize("reader", [True, False])
async def test_read_interface(
    record: DeviceRecord, device: MagicMock, intercom: MagicMock, reader: bool
) -> None:
    """One read has everything that a view shows, and a part can be missing."""
    replies: dict[str, Any] = {
        "GetServiceCapabilities": {"Capabilities": {"Reader": reader}},
        "GetConfiguration": {"Configuration": CONFIGURATION},
        "GetCurrentReaders": {"Readers": [{"readerId": "Internal"}]},
        "GetServerReport": DeviceFault(400),
    }

    async def call(method: str, *, once: bool) -> Any:
        assert once is False
        if isinstance(reply := replies[method], Exception):
            raise reply
        return reply

    intercom.call.side_effect = call
    device.vapix.interfaces.return_value = {"intercom": intercom}
    result: Any = await operations.read_interface(record, "intercom")
    assert result["capabilities"] == {"Reader": reader}
    access = result["configuration"]["CardReaderConfiguration"]["IPAccessConfiguration"]
    assert access == {**ACCESS, "Password": "[redacted]"}
    assert result["readers"] == ([{"readerId": "Internal"}] if reader else None)
    assert result["report"] is None
    assert (
        await operations.read_interface(
            record, "intercom", "configuration.PresenceTimeout"
        )
        == 12
    )


async def test_the_web_client_uses_the_same_methods_and_answers(
    record: DeviceRecord,
    device: MagicMock,
    intercom: MagicMock,
    intercom_sample: dict[str, object],
) -> None:
    """The web client has each method of the table, and is tested with real shapes."""
    replies: dict[str, Any] = {
        "GetServiceCapabilities": {"Capabilities": CAPABILITIES},
        "GetConfiguration": {"Configuration": SAMPLE},
        "GetCurrentReaders": {"Readers": READERS},
        "GetServerReport": SERVER_REPORT,
    }
    intercom.call.side_effect = lambda method, *, once: replies[method]
    device.vapix.interfaces.return_value = {"intercom": intercom}
    entry = DEVICE_SERVICES["intercom"]
    assert intercom_sample == {
        "reads": sorted(entry.reads),
        "changes": sorted(entry.changes),
        "device/read": await operations.read_interface(record, "intercom"),
        "door-probe": PROBE,
        "last-card": {"Tag": TAG},
        "last-keys": KEY_SEQUENCE,
        "settings-of-a-real-intercom": REAL_CONFIGURATION,
    }


async def test_follow(record: DeviceRecord, intercom: MagicMock) -> None:
    """Events come as in the live stream, with their time, and calls by method."""
    asked: list[dict[str, Any]] = []
    event = Event.decode(
        {
            "topic": "tns1:Device/tnsaxis:Intercom/KeyPin",
            "source": "Source",
            "source_idx": "Internal",
            "type": "KeyPin",
            "value": "1234",
            "values": {"KeyPin": "1234"},
        }
    )

    async def notifications() -> AsyncIterator[EventNotification | CallNotification]:
        yield EventNotification(event, "2026-12-24T11:30:08Z")
        yield CallNotification("UpdateConfiguration", {"Password": "new", "Id": "1"})
        msg = "The device closed the connection."
        raise RequestError(msg)

    @asynccontextmanager
    async def subscribe(**options: Any) -> AsyncGenerator[Any]:
        asked.append(options)
        yield notifications()

    intercom.subscribe_websocket = subscribe
    emitted: list[dict[str, Any]] = []
    ready: list[bool] = []
    with pytest.raises(OperationError) as raised:
        await operations.follow_intercom(
            record, emitted.append, on_ready=lambda: ready.append(True)
        )
    assert raised.value.kind == ErrorKind.CONNECTION
    assert ready == [True]
    pressed, call = emitted
    assert (pressed["state"], pressed["timestamp"]) == ("1234", "2026-12-24T11:30:08Z")
    assert pressed["library"]["support"] == "supported"
    assert call == {
        "method": "UpdateConfiguration",
        "arguments": {"Password": "[redacted]", "Id": "1"},
    }
    with pytest.raises(OperationError):
        await operations.follow_intercom(
            record, emitted.append, topics=["a"], functions=["b"]
        )
    assert asked == [
        {
            "topics": INTERCOM_TOPICS,
            "functions": sorted(DEVICE_SERVICES["intercom"].changes),
        },
        {"topics": ["a"], "functions": ["b"]},
    ]


async def test_supported_events(record: DeviceRecord, intercom: MagicMock) -> None:
    """The device's list of events is shown as it is."""
    intercom.get_supported_events = AsyncMock(return_value={"topics": ["a"]})
    assert await operations.read_intercom_events(record) == {"topics": ["a"]}
