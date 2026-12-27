"""Test describing and calling the methods of a library interface."""

from contextlib import asynccontextmanager
import inspect
import re
from typing import TYPE_CHECKING, Any

import orjson
import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from app.application.operations.interface_methods import INTERFACES, _handler
from axis.errors import (
    ApiError,
    Forbidden,
    HttpError,
    PathNotFound,
    RequestError,
    ServerError,
)
from axis.models.call_service import (
    AudioCodec,
    SIPAccount,
    SIPConfiguration,
    VMSCallConfiguration,
)
from axis.models.intercom import (
    Attribute,
    CallNotification,
    CardReaderConfiguration,
    Configuration,
    IPAccessConfiguration,
    PinConfiguration,
    RegisteredReaderConfiguration,
    UiAudioFeedback,
    UiLedFeedback,
)

from tests.call_service_fixtures import SIP_ACCOUNT
from tests.intercom_fixtures import CONFIGURATION, REAL_CONFIGURATION

if TYPE_CHECKING:
    from collections.abc import AsyncGenerator, AsyncIterator
    from unittest.mock import MagicMock

    from app.application.records import DeviceRecord


@pytest.fixture
def intercom(record: DeviceRecord, device: MagicMock) -> MagicMock:
    """Fake the intercom interface of the saved device."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.intercom
    device.vapix.interfaces.return_value = {"intercom": handler}
    return handler


@pytest.fixture
def calls(record: DeviceRecord, device: MagicMock) -> MagicMock:
    """Fake the Call service of the saved device."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.call_service
    device.vapix.interfaces.return_value = {"call_service": handler}
    return handler


@pytest.mark.parametrize("interface", INTERFACES)
def test_methods_are_named_by_what_they_do(interface: str) -> None:
    """The library sends what changes a device once, and only what reads is a get."""
    methods = operations.interface_methods(interface)
    assert methods
    handler = _handler(interface)
    assert ".api_request(" in inspect.getsource(handler._read)
    assert ".api_request_once(" in inspect.getsource(handler._change)
    for name, method in methods.items():
        source = inspect.getsource(getattr(handler, name))
        assert "api_request" not in source, name
        assert (method.kind == "change") == ("self._change(" in source), name
        assert (method.kind == "follow") == ("asynccontextmanager" in source), name
        assert method.description, name


def test_a_method_is_described_by_the_library() -> None:
    """Types tell what a method takes, and docstrings what it is for."""
    methods = operations.interface_methods("intercom")
    register = methods["register_reader"]
    assert register.description.startswith(
        "Register an application as a reader, and return the seconds it lasts.\n\nCards"
    )
    assert "``" not in register.description
    assert register.required == ["reader_id"]
    assert register.current is None
    assert [(value.name, value.kind, value.choices) for value in register.values] == [
        ("reader_id", "text", []),
        ("disable_internal_reader", "flag", ["true", "false"]),
        ("masked_reader_ids", "texts", ["Internal"]),
        ("unmask_if_lost", "flag", ["true", "false"]),
    ]
    update = methods["update_configuration"]
    assert (update.required, update.current) == (["configuration"], "get_configuration")
    reader = "configuration.card_reader_configuration"
    assert update.objects[f"{reader}.pin_configuration"] == (
        "How a PIN is entered, which has to match the access control system."
    )
    values = {value.name: value for value in update.values}
    length = values[f"{reader}.pin_configuration.pin_length"]
    assert (length.kind, length.description) == (
        "number",
        "Digits, at most 32. With 0 there is no PIN.",
    )
    login = f"{reader}.ip_access_configuration"
    assert (values[f"{login}.password"].kind, values[f"{login}.username"].kind) == (
        "password",
        "text",
    )
    data = values[f"{reader}.card_data_configs"]
    assert data.kind == "json"
    assert " A JSON list of objects with name, card_type, " in data.description
    assert values[f"{reader}.protocol"].choices == [
        "IPAccess",
        "None",
        "OSDP",
        "Wiegand",
    ]
    assert not operations.interface_methods("light_control")


async def test_values_are_read_as_their_type(
    record: DeviceRecord, intercom: MagicMock
) -> None:
    """Texts become the library's types. The end of a name is enough.

    A single value is put in the whole object, whatever the order.
    """
    await operations.call_interface_method(
        record,
        "intercom",
        "update_configuration",
        {
            "presence_timeout": "20",
            "card_reader_configuration": '{"protocol": "None"}',
            "configuration": '{"presence_timeout": 5, "id": "0", "feedback_gain": null,'
            ' "other": {"New": 1}}',
            "call_triggers_enabled": "false",
            "pin_length": "6",
            "configuration.card_reader_configuration.card_types": "MIFARE, BLE,",
            "reader_ids": "[2001:db8::1], Internal",
        },
        confirmed=True,
    )
    intercom.update_configuration.assert_awaited_once_with(
        configuration=Configuration(
            presence_timeout=20,
            call_triggers_enabled=False,
            card_reader_configuration=CardReaderConfiguration(
                protocol="None",
                card_types=["MIFARE", "BLE"],
                pin_configuration=PinConfiguration(pin_length=6),
                registered_reader_configuration=RegisteredReaderConfiguration(
                    reader_ids=["[2001:db8::1]", "Internal"]
                ),
            ),
            other={"New": 1},
        )
    )
    await operations.call_interface_method(
        record,
        "intercom",
        "set_ui_feedback",
        {
            "highlevel_feedbacks": '["AccessGranted", "a, b"]',
            "led_feedbacks": '[{"led": "stripe", "loops": 1}]',
            "file": "/etc/audioclips/a.mp3",
            "text": "20",
            "attributes": '[{"name": "a", "value": "b"}]',
        },
        confirmed=True,
    )
    intercom.set_ui_feedback.assert_awaited_once_with(
        highlevel_feedbacks=["AccessGranted", "a, b"],
        led_feedbacks=[UiLedFeedback(led="stripe", loops=1)],
        audio_feedback=UiAudioFeedback(file="/etc/audioclips/a.mp3"),
        text="20",
        attributes=[Attribute(name="a", value="b")],
    )


def test_a_method_knows_what_reads_the_current_values() -> None:
    """It can be one object, one of several that has an ID, or a whole list."""
    found = {
        name: (method.current, method.chosen_by)
        for interface in INTERFACES
        for name, method in operations.interface_methods(interface).items()
        if method.current
    }
    assert found == {
        "set_audio_codecs": ("get_audio_codecs", None),
        "set_configuration": ("get_configuration", None),
        "set_dtmf_configuration": ("get_dtmf_configurations", "configuration.id"),
        "set_dtmf_event": ("get_dtmf_events", "event.id"),
        "set_dtmf_trigger": ("get_dtmf_triggers", "trigger.id"),
        "set_sip_account": ("get_sip_accounts", "account.id"),
        "set_sip_configuration": ("get_sip_configuration", None),
        "set_vms_call_configuration": ("get_vms_call_configuration", None),
        "update_configuration": ("get_configuration", None),
    }
    values = operations.interface_methods("call_service")["set_sip_configuration"]
    kinds = {value.name: value.kind for value in values.values}
    assert kinds["configuration.allowed_users"] == "json"
    assert kinds["configuration.access_list"] == "texts"


@pytest.mark.parametrize(
    ("given", "sent"),
    [
        (
            {"id": "sip_account_0", "caller_id": "Side door", "password": "[redacted]"},
            {**SIP_ACCOUNT, "CallerId": "Side door"},
        ),
        ({"user_id": "6002"}, {"UserId": "6002"}),
        ({"id": "gone", "user_id": "6002"}, {"Id": "gone", "UserId": "6002"}),
    ],
)
async def test_what_is_left_out_of_an_account_is_not_lost(
    record: DeviceRecord, calls: MagicMock, given: dict[str, str], sent: dict[str, Any]
) -> None:
    """Axis does not say that a device keeps it, so all of the account is sent."""
    accounts = {"sip_account_0": SIPAccount.decode(SIP_ACCOUNT)}
    calls.get_sip_accounts.return_value = accounts
    calls.set_sip_account.return_value = "sip_account_0"
    result = await operations.call_interface_method(
        record, "call_service", "set_sip_account", given, confirmed=True
    )
    assert result == "sip_account_0"
    assert calls.set_sip_account.await_args.kwargs["account"].to_dict() == sent


@pytest.mark.parametrize(
    ("given", "message"),
    [
        ({"registrar": "other.example"}, "Write the password again. It is only kept"),
        ({"user_id": "6002"}, "Write the password again."),
        (
            {"verify_server_certificate": "false"},
            "certificate of the server is checked",
        ),
        ({"registrar": "other.example", "password": "new"}, ""),
        ({"registrar": SIP_ACCOUNT["Registrar"]}, ""),
        ({"id": "gone", "password": "[redacted]"}, "Write the hidden password again."),
        ({"id": "gone", "password": "new"}, ""),
    ],
)
async def test_a_password_is_only_kept_for_the_same_login(
    record: DeviceRecord, calls: MagicMock, given: dict[str, str], message: str
) -> None:
    """Nobody has seen the one that would go to another server, or that is missing."""
    calls.get_sip_accounts.return_value = {
        "sip_account_0": SIPAccount.decode(SIP_ACCOUNT)
    }
    calls.set_sip_account.return_value = "sip_account_0"
    change = operations.call_interface_method(
        record,
        "call_service",
        "set_sip_account",
        {"id": "sip_account_0", **given},
        confirmed=True,
    )
    if message:
        with pytest.raises(OperationError, match=re.escape(message)):
            await change
    else:
        await change
    assert calls.set_sip_account.await_count == (0 if message else 1)


async def test_settings_of_calls_keep_what_is_left_out(
    record: DeviceRecord, calls: MagicMock
) -> None:
    """Only the SIP settings are documented to, and new fields are kept as well."""
    calls.get_vms_call_configuration.return_value = VMSCallConfiguration(
        enabled=True, timeout=30, other={"New": 1}
    )
    for name, given in (
        ("set_vms_call_configuration", {"timeout": "60"}),
        ("set_sip_configuration", {"calling_timeout": "60"}),
        ("set_audio_codecs", {"codecs": '[{"name": "opus"}]'}),
        ("make_call", {"to": "VMS_CALL"}),
    ):
        await operations.call_interface_method(
            record, "call_service", name, given, confirmed=True
        )
    calls.set_vms_call_configuration.assert_awaited_once_with(
        configuration=VMSCallConfiguration(enabled=True, timeout=60, other={"New": 1})
    )
    calls.set_sip_configuration.assert_awaited_once_with(
        configuration=SIPConfiguration(calling_timeout=60)
    )
    calls.get_sip_configuration.assert_not_called()
    calls.set_audio_codecs.assert_awaited_once_with(codecs=[AudioCodec("opus")])
    calls.make_call.assert_awaited_once_with(to="VMS_CALL")


async def test_a_hidden_password_in_a_list_has_to_be_written_again(
    record: DeviceRecord, calls: MagicMock
) -> None:
    """A list replaces the whole list on the device, which cannot keep a part of it."""
    with pytest.raises(OperationError, match=r"or leave account\.sip_proxies out\."):
        await operations.call_interface_method(
            record,
            "call_service",
            "set_sip_account",
            {"sip_proxies": '[{"server": "proxy", "password": "[redacted]"}]'},
            confirmed=True,
        )
    calls.set_sip_account.assert_not_called()


UPDATE = "update_configuration"


@pytest.mark.parametrize(
    ("method", "values", "message"),
    [
        ("vanish", {}, "intercom has no method vanish that can be called."),
        ("_api_request", {}, "intercom has no method _api_request that can"),
        (UPDATE, {}, "update_configuration needs configuration."),
        (UPDATE, {"timeout": "1"}, "update_configuration does not take timeout."),
        (
            UPDATE,
            {"address": "a"},
            "ip_access_configuration.address or configuration.card_reader_conf",
        ),
        (UPDATE, {"presence_timeout": "1.5"}, "presence_timeout takes a whole number."),
        (UPDATE, {"presence_timeout": "soon"}, "takes a whole number."),
        (UPDATE, {"feedback_enabled": "1"}, "feedback_enabled takes true or false."),
        (UPDATE, {"card_types": '["a", 1]'}, "card_types takes text."),
        (UPDATE, {"card_types": '["a",'}, "card_types takes a JSON list."),
        (UPDATE, {"configuration": "{,"}, "configuration is not valid JSON."),
        (UPDATE, {"configuration": "[]"}, "configuration takes a JSON object."),
        (UPDATE, {"configuration": '{"gain": 1}'}, "configuration has no gain."),
        (
            UPDATE,
            {"configuration": "[]", "presence_timeout": "1"},
            "configuration takes a JSON object.",
        ),
        ("set_ui_feedback", {"led_feedbacks": "[1]"}, "takes a JSON object."),
        ("set_ui_feedback", {"led_feedbacks": "{}"}, "takes a JSON list."),
        (UPDATE, {"presence_timeout": "1"}, "changes the device and has to be conf"),
        ("subscribe_websocket", {}, "subscribe_websocket has to be followed."),
    ],
)
async def test_what_cannot_be_right_is_not_sent(
    record: DeviceRecord,
    intercom: MagicMock,
    method: str,
    values: dict[str, str],
    message: str,
) -> None:
    """The reason names the value and what it takes."""
    with pytest.raises(OperationError) as raised:
        await operations.call_interface_method(record, "intercom", method, values)
    assert message in str(raised.value)
    assert raised.value.kind == ErrorKind.VALIDATION
    assert intercom.mock_calls == []


async def test_only_passwords_are_hidden(
    record: DeviceRecord, intercom: MagicMock
) -> None:
    """What is read has the library's names, and what is not set is left out."""
    intercom.get_configuration.return_value = Configuration(
        presence_timeout=0,
        outgoing_ringtone=f"uses {record.config.password}",
        card_reader_configuration=CardReaderConfiguration(
            ip_access_configuration=IPAccessConfiguration(
                username="door", password="door-secret"
            )
        ),
        other={"New": {"Password": "", "AdminPassword": "x", "Tokens": ["t"]}},
    )
    result = await operations.call_interface_method(
        record, "intercom", "get_configuration", {"include_image_file": "true"}
    )
    assert result == {
        "id": "0",
        "presence_timeout": 0,
        "outgoing_ringtone": "uses [redacted]",
        "card_reader_configuration": {
            "ip_access_configuration": {"username": "door", "password": "[redacted]"}
        },
        "other": {
            "New": {"Password": "", "AdminPassword": "[redacted]", "Tokens": ["t"]}
        },
    }
    intercom.get_configuration.assert_awaited_once_with(include_image_file=True)


@pytest.mark.parametrize("sample", [CONFIGURATION, REAL_CONFIGURATION])
async def test_what_was_read_can_be_sent_back(
    record: DeviceRecord, intercom: MagicMock, sample: dict[str, Any]
) -> None:
    """A hidden password is left out, so the device keeps the one that it has."""
    intercom.get_configuration.return_value = Configuration.decode(sample)
    settings = await operations.call_interface_method(
        record, "intercom", "get_configuration", {}
    )
    await operations.call_interface_method(
        record,
        "intercom",
        "set_configuration",
        {"configuration": orjson.dumps(settings).decode()},
        confirmed=True,
    )
    sent = intercom.set_configuration.await_args.kwargs["configuration"].to_dict()
    login = sent["CardReaderConfiguration"]["IPAccessConfiguration"]
    # An empty password is shown, since there is nothing to hide.
    assert login.pop("Password", "gone") == ("gone" if sample is CONFIGURATION else "")
    expected = Configuration.decode(sample).to_dict()
    del expected["CardReaderConfiguration"]["IPAccessConfiguration"]["Password"]
    assert sent == expected


async def test_a_hidden_password_is_never_sent(
    record: DeviceRecord, intercom: MagicMock
) -> None:
    """The device would get the mark instead, and it cannot keep a part of a list."""
    attributes = '[{"name": "Password", "value": "[redacted]"}]'
    for method, values, message in (
        (
            "probe_ip_access_configuration",
            {"configuration.address": "controller", "password": "[redacted]"},
            "configuration.password has a hidden password. Write it again.",
        ),
        (
            "update_configuration",
            {"compatibility_configs": attributes},
            "compatibility_configuration.compatibility_configs out.",
        ),
        (
            "update_configuration",
            {"outgoing_ringtone": "/clips/[redacted]-2.mp3"},
            "or leave configuration.outgoing_ringtone out.",
        ),
    ):
        with pytest.raises(OperationError, match=f"{re.escape(message)}$"):
            await operations.call_interface_method(
                record, "intercom", method, values, confirmed=True
            )
    assert intercom.mock_calls == []


async def test_a_change_is_sent_to_the_saved_device_only(
    record: DeviceRecord, device: MagicMock, intercom: MagicMock
) -> None:
    """Another device at the same address is not changed."""
    device.vapix.serial_number = "OTHER"
    with pytest.raises(OperationError) as raised:
        await operations.call_interface_method(
            record,
            "intercom",
            "unregister_reader",
            {"reader_id": "app"},
            confirmed=True,
        )
    assert raised.value.kind == ErrorKind.CONFLICT
    intercom.unregister_reader.assert_not_called()


@pytest.mark.parametrize(
    ("error", "kind", "unknown", "message"),
    [
        (
            ApiError("ter:InvalidArgVal", "No such reader."),
            ErrorKind.OPERATION,
            False,
            "The device reported an error: No such reader (code ter:InvalidArgVal).",
        ),
        (Forbidden(403), ErrorKind.PERMISSION, False, "HTTP 403"),
        (PathNotFound(404), ErrorKind.UNSUPPORTED, False, "HTTP 404"),
        (HttpError(400), ErrorKind.RESPONSE, False, "HTTP 400"),
        (ServerError(500), ErrorKind.RESPONSE, True, "The outcome of keep_alive_r"),
        (RequestError("lost"), ErrorKind.CONNECTION, True, "Read the device before"),
        (TimeoutError(), ErrorKind.TIMEOUT, True, "is unknown."),
    ],
)
async def test_a_failed_change_says_whether_it_can_have_happened(
    record: DeviceRecord,
    intercom: MagicMock,
    error: Exception,
    kind: ErrorKind,
    unknown: bool,
    message: str,
) -> None:
    """A refusal has the device's reason, and a lost answer an unknown outcome."""
    intercom.keep_alive_reader.side_effect = error
    with pytest.raises(OperationError) as raised:
        await operations.call_interface_method(
            record,
            "intercom",
            "keep_alive_reader",
            {"reader_id": "app"},
            confirmed=True,
        )
    assert (raised.value.kind, raised.value.outcome_unknown) == (kind, unknown)
    assert message in str(raised.value)
    intercom.keep_alive_reader.assert_awaited_once()


async def test_what_a_method_follows_is_sent_on(
    record: DeviceRecord, intercom: MagicMock
) -> None:
    """Each item is shown as other results, until the device ends it."""
    asked: list[dict[str, Any]] = []

    @asynccontextmanager
    async def subscribe(**arguments: Any) -> AsyncGenerator[AsyncIterator[object]]:
        async def items() -> AsyncIterator[object]:
            yield CallNotification("SetUiFeedback", {"text": "Hi", "Password": "x"})
            msg = "gone"
            raise RequestError(msg)

        asked.append(arguments)
        yield items()

    intercom.subscribe_websocket = subscribe
    received: list[object] = []
    for ready in (None, lambda: received.append("ready")):
        with pytest.raises(OperationError) as raised:
            await operations.follow_interface_method(
                record,
                "intercom",
                "subscribe_websocket",
                {"functions": "SetUiFeedback,InjectTag"},
                received.append,
                on_ready=ready,
            )
        assert raised.value.kind == ErrorKind.CONNECTION
    item = {
        "method": "SetUiFeedback",
        "arguments": {"text": "Hi", "Password": "[redacted]"},
    }
    assert received == [item, "ready", item]
    assert asked == [{"functions": ["SetUiFeedback", "InjectTag"]}] * 2
    with pytest.raises(OperationError, match="is called once and cannot be followed"):
        await operations.follow_interface_method(
            record, "intercom", "get_last_tag", {}, received.append
        )


async def test_reading_the_interface_shows_its_settings(
    record: DeviceRecord, device: MagicMock, intercom: MagicMock
) -> None:
    """The settings are an item with the library's names, as for other interfaces."""
    device.vapix.basic_device_info.listed_in_api_discovery = True
    intercom.initialized = False
    intercom.items.return_value = {"0": Configuration.decode(CONFIGURATION)}.items()

    async def update() -> bool:
        return True

    intercom.update = update
    login = await operations.read_interface(
        record,
        "intercom",
        "0.card_reader_configuration.ip_access_configuration",
    )
    assert isinstance(login, dict)
    assert (login["username"], login["password"]) == ("intercom", "[redacted]")
