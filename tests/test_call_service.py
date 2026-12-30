"""Test every method of the Call service against its documented call and reply.

pytest --cov-report term-missing --cov=axis.interfaces.call_service tests/test_call_service.py
"""

from inspect import iscoroutinefunction
import json
from typing import TYPE_CHECKING, Any

import pytest

from axis.models import call_service as models
from axis.models.call_service import (
    AudioCodec,
    CallStatus,
    DTMFConfiguration,
    DTMFEvent,
    DTMFTrigger,
    ServiceCapabilities,
    SIPAccount,
    SIPAccountStatus,
    SIPConfiguration,
    VMSCallConfiguration,
)

from .call_service_fixtures import (
    AUDIO_CODECS,
    CALL,
    CAPABILITIES,
    DTMF_CONFIGURATION,
    DTMF_EVENT,
    DTMF_TRIGGER,
    ENDED_CALL,
    MEDIA_ENCRYPTION,
    PEER_TO_PEER,
    SIP_ACCOUNT,
    SIP_ACCOUNT_ATTRIBUTES,
    SIP_ACCOUNT_STATUSES,
    SIP_ATTRIBUTES,
    SIP_CONFIGURATION,
    SUPPORTED_AUDIO_CODECS,
    VMS_CALL_CONFIGURATION,
)
from .json_object_checks import as_json, content, missing, unread

if TYPE_CHECKING:
    from collections.abc import Callable

    from axis.device import AxisDevice
    from axis.interfaces.call_service import CallServiceHandler
    from axis.models.json_object import JsonObject

    from .http_route_mock import HttpRouteMock

ID = CALL["CallId"]


@pytest.fixture
def calls(axis_device: AxisDevice) -> CallServiceHandler:
    """Return the handler of the Call service."""
    return axis_device.vapix.call_service


def _things(
    name: str, kind: type[JsonObject], sample: dict[str, Any], python: str
) -> list[tuple[Any, ...]]:
    """List the calls for one of several things: read, write and remove."""
    key = f"{name}Id"
    thing = kind.decode(sample)

    def call(method: str, *arguments: Any) -> Callable[[CallServiceHandler], Any]:
        return lambda calls: getattr(calls, method)(*arguments)

    return [
        (call(method, *given), {f"axcall:{asked}": arguments}, reply)
        for method, given, asked, arguments, reply in (
            (f"get_{python}", ["a"], f"Get{name}", {key: "a"}, {name: sample}),
            (f"get_{python}s", [], f"Get{name}s", {}, {name: [sample]}),
            (f"get_{python}s", [["a"]], f"Get{name}s", {key: ["a"]}, {name: []}),
            (f"set_{python}", [thing], f"Set{name}", {name: sample}, {key: "a"}),
            (
                f"set_{python}s",
                [[thing]],
                f"Set{name}s",
                {name: [sample]},
                {key: ["a"]},
            ),
            (f"remove_{python}", ["a"], f"Remove{name}", {key: "a"}, {}),
            (f"remove_{python}s", [["a"]], f"Remove{name}s", {key: ["a"]}, {}),
        )
    ]


METHODS: list[tuple[Any, ...]] = [
    (
        lambda c: c.get_service_capabilities(),
        {"axcall:GetServiceCapabilities": {}},
        {"Capabilities": CAPABILITIES},
    ),
    (
        lambda c: c.make_call("sip:6002@example.com"),
        {"axcall:Call": {"To": "sip:6002@example.com"}},
        {"CallId": ID},
    ),
    (
        lambda c: c.make_call(models.VMS_CALL, "sip_account_0"),
        {"axcall:Call": {"SIPAccountId": "sip_account_0", "To": "VMS_CALL"}},
        {"CallId": ID},
    ),
    (lambda c: c.terminate_call(ID), {"axcall:TerminateCall": {"CallId": ID}}, {}),
    (
        lambda c: c.get_call_status(ID),
        {"axcall:GetCallStatus": {"CallId": ID}},
        {"CallStatus": CALL},
    ),
    (
        lambda c: c.get_call_statuses(),
        {"axcall:GetCallStatuses": {}},
        {"CallStatus": [CALL, ENDED_CALL]},
    ),
    (
        lambda c: c.get_call_statuses([ID]),
        {"axcall:GetCallStatuses": {"CallId": [ID]}},
        {"CallStatus": []},
    ),
    (
        lambda c: c.get_supported_sip_configuration_attributes(),
        {"axcall:GetSupportedSIPConfigurationAttributes": {}},
        {"AttributeInfo": SIP_ATTRIBUTES},
    ),
    (
        lambda c: c.get_sip_configuration(),
        {"axcall:GetSIPConfiguration": {}},
        {"SIPConfiguration": SIP_CONFIGURATION},
    ),
    (
        lambda c: c.set_sip_configuration(SIPConfiguration(sip_enabled=True)),
        {"axcall:SetSIPConfiguration": {"SIPConfiguration": {"SIPEnabled": True}}},
        {},
    ),
    (
        lambda c: c.set_sip_configuration(
            SIPConfiguration.decode(SIP_CONFIGURATION), keep_current=False
        ),
        {
            "axcall:SetSIPConfiguration": {
                "SIPConfiguration": SIP_CONFIGURATION,
                "KeepCurrent": False,
            }
        },
        {},
    ),
    (
        lambda c: c.get_supported_media_encryption_modes(),
        {"axcall:GetSupportedMediaEncryptionModes": {}},
        {"MediaEncryption": MEDIA_ENCRYPTION},
    ),
    (
        lambda c: c.get_supported_sip_account_attributes(),
        {"axcall:GetSupportedSIPAccountAttributes": {}},
        {"AttributeInfo": SIP_ACCOUNT_ATTRIBUTES},
    ),
    *_things("SIPAccount", SIPAccount, SIP_ACCOUNT, "sip_account"),
    (
        lambda c: c.get_sip_account_status("sip_account_0"),
        {"axcall:GetSIPAccountStatus": {"SIPAccountId": "sip_account_0"}},
        {"SIPAccountStatus": SIP_ACCOUNT_STATUSES[0]},
    ),
    (
        lambda c: c.get_sip_account_statuses(),
        {"axcall:GetSIPAccountStatuses": {}},
        {"SIPAccountStatus": SIP_ACCOUNT_STATUSES},
    ),
    (
        lambda c: c.get_sip_account_statuses(["sip_account_0"]),
        {"axcall:GetSIPAccountStatuses": {"SIPAccountId": ["sip_account_0"]}},
        {"SIPAccountStatus": []},
    ),
    *_things(
        "DTMFConfiguration", DTMFConfiguration, DTMF_CONFIGURATION, "dtmf_configuration"
    ),
    *_things("DTMFEvent", DTMFEvent, DTMF_EVENT, "dtmf_event"),
    *_things("DTMFTrigger", DTMFTrigger, DTMF_TRIGGER, "dtmf_trigger"),
    (
        lambda c: c.get_vms_call_configuration(),
        {"axcall:GetVMSCallConfiguration": {}},
        {"VMSCallConfiguration": VMS_CALL_CONFIGURATION},
    ),
    (
        lambda c: c.set_vms_call_configuration(
            VMSCallConfiguration.decode(VMS_CALL_CONFIGURATION)
        ),
        {
            "axcall:SetVMSCallConfiguration": {
                "VMSCallConfiguration": VMS_CALL_CONFIGURATION
            }
        },
        {},
    ),
    (
        lambda c: c.get_default_audio_codecs(),
        {"axcall:GetDefaultAudioCodecs": {}},
        {"AudioCodec": AUDIO_CODECS},
    ),
    (
        lambda c: c.get_supported_audio_codecs(),
        {"axcall:GetSupportedAudioCodecs": {}},
        {"AudioCodec": SUPPORTED_AUDIO_CODECS},
    ),
    (
        lambda c: c.get_audio_codecs(),
        {"axcall:GetAudioCodecs": {}},
        {"AudioCodec": AUDIO_CODECS},
    ),
    (
        lambda c: c.set_audio_codecs([AudioCodec(name="PCMA"), AudioCodec("opus")]),
        {"axcall:SetAudioCodecs": {"AudioCodec": [{"Name": "PCMA"}, {"Name": "opus"}]}},
        {},
    ),
]


@pytest.mark.parametrize(("call", "sent", "reply"), METHODS)
async def test_methods(
    http_route_mock: HttpRouteMock,
    calls: CallServiceHandler,
    call: Callable[[CallServiceHandler], Any],
    sent: dict[str, Any],
    reply: dict[str, Any],
) -> None:
    """Each method sends the documented call and reads all of the reply."""
    route = http_route_mock.post("/vapix/call").respond(json=reply)
    answer = await call(calls)
    assert json.loads(route.calls.last.request.content) == sent
    assert as_json(answer) == content(reply)


def test_every_method_is_tested(calls: CallServiceHandler) -> None:
    """All 42 methods have the same name in the library, except the one named Call."""
    tested = {name.partition(":")[2].lower() for _, sent, _ in METHODS for name in sent}
    assert len(tested) == 42
    own = {
        name.replace("_", "")
        for name, value in vars(type(calls)).items()
        if iscoroutinefunction(value) and not name.startswith("_")
    }
    assert own - tested == {"makecall"}
    assert tested - own == {"call"}


def test_every_documented_field_has_a_type() -> None:
    """The samples have every field, and the library reads all of them."""
    account = SIPAccount.decode(SIP_ACCOUNT)
    things = [
        ServiceCapabilities.decode(CAPABILITIES),
        CallStatus.decode(ENDED_CALL),
        models.AttributeInfo.decode(SIP_ATTRIBUTES[0]),
        SIPConfiguration.decode(SIP_CONFIGURATION),
        account,
        SIPAccountStatus.decode(SIP_ACCOUNT_STATUSES[0]),
        DTMFConfiguration.decode(DTMF_CONFIGURATION),
        DTMFEvent.decode(DTMF_EVENT),
        DTMFTrigger.decode(DTMF_TRIGGER),
        VMSCallConfiguration.decode(VMS_CALL_CONFIGURATION),
        AudioCodec.decode(AUDIO_CODECS[0]),
    ]
    assert unread(things) == missing(things) == []
    assert account.transport == models.SIPTransport.TLS
    assert account.sip_proxies == [
        models.SIPProxy("proxy.example.com", "door", "proxy-secret")
    ]
    assert models.CallState("later") is models.CallState.UNKNOWN


async def test_fields_without_a_value(
    http_route_mock: HttpRouteMock, calls: CallServiceHandler
) -> None:
    """A device writes null for what an account does not have, which is kept."""
    account = {**PEER_TO_PEER, "Registrar": None, "PublicDomain": None}
    route = http_route_mock.post("/vapix/call").respond(json={"SIPAccount": account})
    answer = await calls.get_sip_account("sip_account_1")
    assert answer.registrar is None
    route.respond(json={"SIPAccountId": "sip_account_1"})
    await calls.set_sip_account(answer)
    assert json.loads(route.calls.last.request.content) == {
        "axcall:SetSIPAccount": {"SIPAccount": account}
    }


async def test_calls_are_items(
    http_route_mock: HttpRouteMock, calls: CallServiceHandler
) -> None:
    """Updating the handler keeps the calls by their ID, as long as the device does."""
    route = http_route_mock.post("/vapix/call").respond(json={"CallStatus": [CALL]})
    assert await calls.update()
    assert calls[ID].call_state == models.CallState.ACTIVE
    assert calls[ID].id == ID
    # A device without calls may leave the list out.
    route.respond(json={})
    assert await calls.update()
    assert not calls.items()


async def test_a_new_thing_has_no_id(
    http_route_mock: HttpRouteMock, calls: CallServiceHandler
) -> None:
    """The device makes the ID when it is left out."""
    route = http_route_mock.post("/vapix/call").respond(json={"DTMFEventId": "new"})
    assert await calls.set_dtmf_event(DTMFEvent(name="Open the door")) == "new"
    assert json.loads(route.calls.last.request.content) == {
        "axcall:SetDTMFEvent": {"DTMFEvent": {"Name": "Open the door"}}
    }
