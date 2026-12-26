"""Test every method of the Call service against its documented call and reply.

pytest --cov-report term-missing --cov=axis.interfaces.call_service tests/test_call_service.py
"""

from inspect import iscoroutinefunction
import json
from typing import TYPE_CHECKING, Any

import pytest

from axis.errors import ApiError, ResponseError
from axis.models import call_service as models
from axis.models.api_discovery import ApiId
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
from .json_object_checks import as_json, missing, unread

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
        (call(f"get_{python}", "a"), f"Get{name}", {key: "a"}, {name: sample}, sample),
        (call(f"get_{python}s"), f"Get{name}s", {}, {name: [sample]}, [sample]),
        (call(f"get_{python}s", ["a"]), f"Get{name}s", {key: ["a"]}, {name: []}, []),
        (call(f"set_{python}", thing), f"Set{name}", {name: sample}, {key: "a"}, "a"),
        (
            call(f"set_{python}s", [thing]),
            f"Set{name}s",
            {name: [sample]},
            {key: ["a"]},
            ["a"],
        ),
        (call(f"remove_{python}", "a"), f"Remove{name}", {key: "a"}, {}, None),
        (call(f"remove_{python}s", ["a"]), f"Remove{name}s", {key: ["a"]}, {}, None),
    ]


METHODS: list[tuple[Any, ...]] = [
    (
        lambda c: c.get_service_capabilities(),
        "GetServiceCapabilities",
        {},
        {"Capabilities": CAPABILITIES},
        CAPABILITIES,
    ),
    (
        lambda c: c.make_call("sip:6002@example.com"),
        "Call",
        {"To": "sip:6002@example.com"},
        {"CallId": ID},
        ID,
    ),
    (
        lambda c: c.make_call(models.VMS_CALL, "sip_account_0"),
        "Call",
        {"SIPAccountId": "sip_account_0", "To": "VMS_CALL"},
        {"CallId": ID},
        ID,
    ),
    (lambda c: c.terminate_call(ID), "TerminateCall", {"CallId": ID}, {}, None),
    (
        lambda c: c.get_call_status(ID),
        "GetCallStatus",
        {"CallId": ID},
        {"CallStatus": CALL},
        CALL,
    ),
    (
        lambda c: c.get_call_statuses(),
        "GetCallStatuses",
        {},
        {"CallStatus": [CALL, ENDED_CALL]},
        [CALL, ENDED_CALL],
    ),
    (
        lambda c: c.get_call_statuses([ID]),
        "GetCallStatuses",
        {"CallId": [ID]},
        {"CallStatus": []},
        [],
    ),
    (
        lambda c: c.get_supported_sip_configuration_attributes(),
        "GetSupportedSIPConfigurationAttributes",
        {},
        {"AttributeInfo": SIP_ATTRIBUTES},
        SIP_ATTRIBUTES,
    ),
    (
        lambda c: c.get_sip_configuration(),
        "GetSIPConfiguration",
        {},
        {"SIPConfiguration": SIP_CONFIGURATION},
        SIP_CONFIGURATION,
    ),
    (
        lambda c: c.set_sip_configuration(SIPConfiguration(sip_enabled=True)),
        "SetSIPConfiguration",
        {"SIPConfiguration": {"SIPEnabled": True}},
        {},
        None,
    ),
    (
        lambda c: c.set_sip_configuration(
            SIPConfiguration.decode(SIP_CONFIGURATION), keep_current=False
        ),
        "SetSIPConfiguration",
        {"SIPConfiguration": SIP_CONFIGURATION, "KeepCurrent": False},
        {},
        None,
    ),
    (
        lambda c: c.get_supported_media_encryption_modes(),
        "GetSupportedMediaEncryptionModes",
        {},
        {"MediaEncryption": MEDIA_ENCRYPTION},
        MEDIA_ENCRYPTION,
    ),
    (
        lambda c: c.get_supported_sip_account_attributes(),
        "GetSupportedSIPAccountAttributes",
        {},
        {"AttributeInfo": SIP_ACCOUNT_ATTRIBUTES},
        SIP_ACCOUNT_ATTRIBUTES,
    ),
    *_things("SIPAccount", SIPAccount, SIP_ACCOUNT, "sip_account"),
    (
        lambda c: c.get_sip_account_status("sip_account_0"),
        "GetSIPAccountStatus",
        {"SIPAccountId": "sip_account_0"},
        {"SIPAccountStatus": SIP_ACCOUNT_STATUSES[0]},
        SIP_ACCOUNT_STATUSES[0],
    ),
    (
        lambda c: c.get_sip_account_statuses(),
        "GetSIPAccountStatuses",
        {},
        {"SIPAccountStatus": SIP_ACCOUNT_STATUSES},
        SIP_ACCOUNT_STATUSES,
    ),
    (
        lambda c: c.get_sip_account_statuses(["sip_account_0"]),
        "GetSIPAccountStatuses",
        {"SIPAccountId": ["sip_account_0"]},
        {"SIPAccountStatus": []},
        [],
    ),
    *_things(
        "DTMFConfiguration", DTMFConfiguration, DTMF_CONFIGURATION, "dtmf_configuration"
    ),
    *_things("DTMFEvent", DTMFEvent, DTMF_EVENT, "dtmf_event"),
    *_things("DTMFTrigger", DTMFTrigger, DTMF_TRIGGER, "dtmf_trigger"),
    (
        lambda c: c.get_vms_call_configuration(),
        "GetVMSCallConfiguration",
        {},
        {"VMSCallConfiguration": VMS_CALL_CONFIGURATION},
        VMS_CALL_CONFIGURATION,
    ),
    (
        lambda c: c.set_vms_call_configuration(
            VMSCallConfiguration.decode(VMS_CALL_CONFIGURATION)
        ),
        "SetVMSCallConfiguration",
        {"VMSCallConfiguration": VMS_CALL_CONFIGURATION},
        {},
        None,
    ),
    (
        lambda c: c.get_default_audio_codecs(),
        "GetDefaultAudioCodecs",
        {},
        {"AudioCodec": AUDIO_CODECS},
        AUDIO_CODECS,
    ),
    (
        lambda c: c.get_supported_audio_codecs(),
        "GetSupportedAudioCodecs",
        {},
        {"AudioCodec": SUPPORTED_AUDIO_CODECS},
        SUPPORTED_AUDIO_CODECS,
    ),
    (
        lambda c: c.get_audio_codecs(),
        "GetAudioCodecs",
        {},
        {"AudioCodec": AUDIO_CODECS},
        AUDIO_CODECS,
    ),
    (
        lambda c: c.set_audio_codecs([AudioCodec(name="PCMA"), AudioCodec("opus")]),
        "SetAudioCodecs",
        {"AudioCodec": [{"Name": "PCMA"}, {"Name": "opus"}]},
        {},
        None,
    ),
]


@pytest.mark.parametrize(("call", "method", "arguments", "reply", "result"), METHODS)
async def test_methods(
    http_route_mock: HttpRouteMock,
    calls: CallServiceHandler,
    call: Callable[[CallServiceHandler], Any],
    method: str,
    arguments: dict[str, Any],
    reply: dict[str, Any],
    result: Any,
) -> None:
    """Each method sends the documented call and reads all of the reply."""
    route = http_route_mock.post("/vapix/call").respond(json=reply)
    answer = await call(calls)
    assert json.loads(route.calls.last.request.content) == {
        f"axcall:{method}": arguments
    }
    assert as_json(answer) == result


def test_every_method_is_tested(calls: CallServiceHandler) -> None:
    """All 42 methods have the same name in the library, except the one named Call."""
    tested = {method.lower() for _, method, *_ in METHODS}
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


async def test_refused_and_unexpected(
    http_route_mock: HttpRouteMock, calls: CallServiceHandler
) -> None:
    """A refused call says why, and a reply without its content is invalid."""
    route = http_route_mock.post("/vapix/call")
    route.respond(
        status_code=400,
        json={
            "Fault": "env:Sender",
            "FaultCode": "ter:InvalidArgVal",
            "FaultSubCode": "ter:NotFound",
            "FaultReason": "Not found",
            "FaultMsg": None,
        },
    )
    with pytest.raises(ApiError, match="Device reported error ter:NotFound: Not found"):
        await calls.get_call_status(ID)
    route.respond(json={})
    with pytest.raises(ResponseError):
        await calls.make_call("sip:6002@example.com")
    route.respond(json={"SIPAccount": {}})
    with pytest.raises(ResponseError):
        await calls.get_sip_accounts()


async def test_support(http_route_mock: HttpRouteMock, axis_device: AxisDevice) -> None:
    """Discovery or the properties tell that a device has the service."""
    vapix = axis_device.vapix
    assert not vapix.call_service.supported
    route = http_route_mock.post("/axis-cgi/param.cgi")
    properties = (
        "root.Properties.API.HTTP.Version=3\n"
        "root.Properties.Firmware.BuildDate=x\n"
        "root.Properties.Firmware.BuildNumber=1\n"
        "root.Properties.Firmware.Version=12.0\n"
        "root.Properties.System.SerialNumber=ACCC8E000001\n"
    )
    route.respond(text=properties)
    await vapix.params.property_handler.update()
    assert not vapix.call_service.supported
    route.respond(
        text=properties
        + "root.Properties.API.SIP.SIP=yes\nroot.Properties.API.SIP.Version=2.0\n"
    )
    await vapix.params.property_handler.update()
    assert vapix.call_service.supported
    vapix.params.property_handler._items.clear()
    vapix.api_discovery._items[ApiId.SIP] = object()
    assert vapix.call_service.supported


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


def test_nothing_is_read_at_startup(axis_device: AxisDevice) -> None:
    """Initialization of a device makes no request to the service, and does not load it."""
    vapix = axis_device.vapix
    assert "call_service" not in vars(vapix)
    assert vapix.interfaces()["call_service"] is vapix.call_service
    assert vapix.call_service.handler_groups == ()
