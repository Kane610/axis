"""Test reading and changing an intercom through its device services."""

import asyncio
from contextlib import asynccontextmanager
import json
from pathlib import Path
import re
from typing import TYPE_CHECKING, Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from app.application.operations import device_services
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
from axis.interfaces.call_service import CallServiceHandler
from axis.interfaces.device_service import DeviceServiceHandler
from axis.interfaces.intercom import IntercomHandler
from axis.models.event import Event
from axis.models.intercom import CallNotification, EventNotification

from tests import call_service_fixtures
from tests.call_service_fixtures import CALL, SIP_ACCOUNT, SIP_CONFIGURATION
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
    from collections.abc import AsyncGenerator, AsyncIterator, Callable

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


def _service(handler: MagicMock) -> MagicMock:
    """Fake a service, which the app tells from other interfaces by its class."""
    handler.__class__ = DeviceServiceHandler
    handler.call = AsyncMock(return_value={})
    return handler


@pytest.fixture
def intercom(record: DeviceRecord, device: MagicMock) -> MagicMock:
    """Fake the Intercom service of the saved device."""
    device.vapix.serial_number = record.serial
    return _service(device.vapix.intercom)


@pytest.fixture
def calls(record: DeviceRecord, device: MagicMock) -> MagicMock:
    """Fake the Call service of the saved device."""
    device.vapix.serial_number = record.serial
    return _service(device.vapix.call_service)


def _answer(handler: MagicMock, replies: dict[str, Any]) -> None:
    """Answer reads by their method, or refuse them."""

    async def call(method: str, *, once: bool) -> Any:
        assert once is False
        if isinstance(reply := replies[method], Exception):
            raise reply
        return reply

    handler.call.side_effect = call


@pytest.mark.parametrize(
    ("service", "handler", "count"),
    [("intercom", IntercomHandler, 21), ("call_service", CallServiceHandler, 42)],
)
def test_the_table_has_every_method(
    service: str, handler: type[DeviceServiceHandler], count: int
) -> None:
    """Each method of the library is read or changed, and none is both."""
    entry = DEVICE_SERVICES[service]
    names = entry.reads | set(entry.changes)
    assert len(names) == len(entry.reads) + len(entry.changes) == count
    known = {
        name.replace("_", "").replace("makecall", "call")
        for name in vars(handler)
        if not name.startswith("_")
    }
    assert {name.lower() for name in names} <= known
    assert set(entry.current) <= set(entry.changes)
    assert {method for method, _ in entry.current.values()} <= entry.reads
    assert {part.method for part in entry.parts.values()} <= entry.reads
    assert next(iter(entry.parts)) == "capabilities"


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
    _answer(intercom, replies)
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
    replies["GetConfiguration"] = DeviceFault(400, reason="Busy")
    with pytest.raises(OperationError, match="refused to answer: Busy"):
        await operations.read_interface(record, "intercom")


@pytest.mark.parametrize("sip", [True, False])
async def test_read_calls(
    record: DeviceRecord, device: MagicMock, calls: MagicMock, sip: bool
) -> None:
    """A device with old firmware has fewer capabilities, and fewer parts."""
    _answer(
        calls,
        {
            "GetServiceCapabilities": {"Capabilities": {"SIP": sip, "DTMF": False}},
            "GetCallStatuses": {"CallStatus": [CALL]},
            "GetSIPConfiguration": {"SIPConfiguration": SIP_CONFIGURATION},
            "GetSIPAccounts": {"SIPAccount": [SIP_ACCOUNT]},
            "GetSIPAccountStatuses": DeviceFault(400),
            "GetVMSCallConfiguration": {"VMSCallConfiguration": {"Enabled": True}},
        },
    )
    device.vapix.interfaces.return_value = {"call_service": calls}
    result: Any = await operations.read_interface(record, "call_service")
    assert {
        name: value for name, value in result.items() if value is not None
    }.keys() == {
        "capabilities",
        "calls",
        "vms_call_configuration",
        *(["sip_configuration", "sip_accounts"] if sip else []),
    }
    assert result["calls"] == [CALL]
    if sip:
        (account,) = result["sip_accounts"]
        assert account["Password"] == "[redacted]"
        assert account["SIPProxies"][0]["Password"] == "[redacted]"
        assert account["AuthenticationId"] == "door-6001"
        (server,) = result["sip_configuration"]["TURNServers"]
        assert server == {
            **SIP_CONFIGURATION["TURNServers"][0],
            "Password": "[redacted]",
        }


async def test_hidden_passwords_of_accounts(
    record: DeviceRecord, calls: MagicMock
) -> None:
    """An account keeps its passwords, and a new one never gets those of another."""
    other = {"Id": "other", "Password": "other-secret", "SIPProxies": None}
    shown = {
        **SIP_ACCOUNT,
        "Password": "[redacted]",
        "SIPProxies": [{**SIP_ACCOUNT["SIPProxies"][0], "Password": "[redacted]"}],
        "CallerId": "Side door",
    }
    changed = {**SIP_ACCOUNT, "CallerId": "Side door"}

    async def call(method: str, arguments: Any = None, *, once: bool = True) -> Any:
        return {} if once else {"SIPAccount": [other, SIP_ACCOUNT]}

    calls.call.side_effect = call
    for method, sent, expected in (
        ("SetSIPAccount", shown, changed),
        ("SetSIPAccounts", [shown], [changed]),
    ):
        await operations.change_device_service(
            record, "call_service", method, {"SIPAccount": sent}
        )
        assert calls.call.await_args.args == (method, {"SIPAccount": expected})
    for new in ({"Password": "[redacted]"}, {"Id": "new", "Password": "[redacted]"}, 1):
        calls.call.reset_mock()
        arguments = {"SIPAccount": new, "Hidden": "[redacted]"}
        with pytest.raises(OperationError, match="Write the hidden password again"):
            await operations.change_device_service(
                record, "call_service", "SetSIPAccount", arguments
            )
        calls.call.assert_awaited_once_with("GetSIPAccounts", once=False)


@pytest.mark.parametrize(
    ("change", "kept"),
    [
        ({"CallerId": "Side door", "Transport": "tls"}, True),
        ({"SIPProxies": []}, True),
        ({"UserId": "6002"}, False),
        ({"AuthenticationId": "other"}, False),
        ({"Registrar": "192.0.2.9"}, False),
        ({"PublicDomain": "example.org"}, False),
        ({"SecondaryRegistrar": "192.0.2.9"}, False),
        ({"SecondaryPublicDomain": "example.org"}, False),
        ({"VerifyServerCertificate": False}, False),
    ],
)
async def test_an_account_that_registers_elsewhere_needs_its_password(
    record: DeviceRecord, calls: MagicMock, change: dict[str, Any], kept: bool
) -> None:
    """The password of an account goes to its servers, and is for one user."""
    calls.call.side_effect = [{"SIPAccount": [SIP_ACCOUNT]}, {"SIPAccountId": "a"}]
    account = {**SIP_ACCOUNT, "Password": "[redacted]", **change}
    sent = operations.change_device_service(
        record, "call_service", "SetSIPAccount", {"SIPAccount": account}
    )
    if kept:
        await sent
        assert calls.call.await_args.args[1] == {
            "SIPAccount": {**SIP_ACCOUNT, **change}
        }
    else:
        with pytest.raises(OperationError, match="Write the hidden password again"):
            await sent


async def test_hidden_password_of_a_server(
    record: DeviceRecord, calls: MagicMock
) -> None:
    """The password of a TURN server is found by its address."""
    servers = SIP_CONFIGURATION["TURNServers"]
    calls.call.side_effect = [{"SIPConfiguration": SIP_CONFIGURATION}, {}]
    await operations.change_device_service(
        record,
        "call_service",
        "SetSIPConfiguration",
        {
            "SIPConfiguration": {
                "TURNServers": [
                    {"Server": "new", "Password": "typed"},
                    {**servers[0], "Password": "[redacted]"},
                ]
            }
        },
    )
    assert calls.call.await_args.args[1] == {
        "SIPConfiguration": {
            "TURNServers": [{"Server": "new", "Password": "typed"}, servers[0]]
        }
    }


def _sample(service: str) -> dict[str, object]:
    """Load what the tests of the web client take for the answers of a service."""
    folder = Path(__file__).resolve().parents[4] / "frontend/web/tests/fixtures"
    text = (folder / f"{service}.json").read_text(encoding="utf-8")
    return json.loads(text)


@pytest.mark.parametrize("service", ["intercom", "call_service"])
async def test_the_web_client_uses_the_same_methods_and_answers(
    record: DeviceRecord,
    device: MagicMock,
    intercom: MagicMock,
    calls: MagicMock,
    service: str,
) -> None:
    """The web client has each method of the table, and is tested with real shapes."""
    _answer(
        intercom,
        {
            "GetServiceCapabilities": {"Capabilities": CAPABILITIES},
            "GetConfiguration": {"Configuration": SAMPLE},
            "GetCurrentReaders": {"Readers": READERS},
            "GetServerReport": SERVER_REPORT,
        },
    )
    _answer(calls, call_service_fixtures.REPLIES)
    device.vapix.interfaces.return_value = {"intercom": intercom, "call_service": calls}
    entry = DEVICE_SERVICES[service]
    answers = {
        "door-probe": PROBE,
        "last-card": {"Tag": TAG},
        "last-keys": KEY_SEQUENCE,
        "settings-of-a-real-intercom": REAL_CONFIGURATION,
    }
    assert _sample(service) == {
        "reads": sorted(entry.reads),
        "changes": sorted(entry.changes),
        "device/read": await operations.read_interface(record, service),
        **(answers if service == "intercom" else {}),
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


async def _follow_calls(
    record: DeviceRecord, calls: MagicMock, *, topics: list[str], ready: MagicMock
) -> tuple[list[object], asyncio.Task[None]]:
    """Follow calls with an event stream that has these topics, and does not end."""
    shown: list[object] = []

    async def listen(
        _: DeviceRecord,
        emit: Callable[[object], None],
        on_ready: Callable[[], None],
    ) -> None:
        on_ready()
        for topic in topics:
            await asyncio.sleep(0.01)
            emit({"topic": topic})
        await asyncio.Event().wait()

    with patch.object(device_services, "listen_live", listen):
        task = asyncio.create_task(
            operations.follow_calls(record, shown.append, on_ready=ready)
        )
        await asyncio.sleep(0.05)
    return shown, task


async def test_follow_calls(record: DeviceRecord, calls: MagicMock) -> None:
    """The calls are read at once, and again when an event is about a call."""
    calls.call.side_effect = [
        {"CallStatus": []},
        {"CallStatus": []},
        {"CallStatus": [{**CALL, "Password": "hidden"}]},
    ]
    ready = MagicMock()
    shown, task = await _follow_calls(
        record,
        calls,
        topics=[
            "tns1:Device/Trigger",
            "tnsaxis:Call/State",
            "tnsaxis:Call/StateChange",
        ],
        ready=ready,
    )
    assert shown == [{"calls": []}, {"calls": [{**CALL, "Password": "[redacted]"}]}]
    ready.assert_called_once_with()
    calls.call.assert_awaited_with("GetCallStatuses", {}, once=False)
    task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await task


async def test_following_calls_ends_with_an_error(
    record: DeviceRecord, calls: MagicMock
) -> None:
    """A read that fails, or events that are lost, do not leave it standing."""
    calls.call.side_effect = RequestError("off")
    _, task = await _follow_calls(record, calls, topics=[], ready=MagicMock())
    with pytest.raises(OperationError) as raised:
        await task
    assert raised.value.kind == ErrorKind.CONNECTION
    lost = OperationError("Event stream connection failed.", kind=ErrorKind.CONNECTION)
    with (
        patch.object(device_services, "listen_live", AsyncMock(side_effect=lost)),
        pytest.raises(OperationError, match="Event stream connection failed"),
    ):
        await operations.follow_calls(record, MagicMock())


async def test_supported_events(record: DeviceRecord, intercom: MagicMock) -> None:
    """The device's list of events is shown as it is."""
    intercom.get_supported_events = AsyncMock(return_value={"topics": ["a"]})
    assert await operations.read_intercom_events(record) == {"topics": ["a"]}
