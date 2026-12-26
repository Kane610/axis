"""Test every method of the Intercom service against its documented call and reply.

pytest --cov-report term-missing --cov=axis.interfaces.intercom tests/test_intercom.py
"""

from dataclasses import fields
import json
from typing import TYPE_CHECKING, Any

import pytest

from axis.errors import ApiError, ResponseError
from axis.models import intercom as models
from axis.models.api_discovery import ApiId
from axis.models.intercom import (
    Attribute,
    CardData,
    CardDataConfig,
    CardReaderConfiguration,
    CardType,
    Configuration,
    IPAccessConfiguration,
    KeySequence,
    PinConfiguration,
    ReaderIdWithMask,
    ServiceCapabilities,
    TagPresentedInfo,
    UiAudioFeedback,
    UiGraphicFeedback,
    UiLedFeedback,
)
from axis.models.json_object import JsonObject

from .intercom_fixtures import (
    CAPABILITIES,
    CARD_DATA,
    CARD_READER_CONFIGURATION,
    CARD_TYPES,
    CONFIGURATION,
    FEEDBACK,
    KEY_SEQUENCE,
    PROBE,
    REAL_CONFIGURATION,
    SERVER_REPORT,
    TAG,
)

if TYPE_CHECKING:
    from collections.abc import Callable

    from axis.device import AxisDevice
    from axis.interfaces.intercom import IntercomHandler

    from .http_route_mock import HttpRouteMock

ACCESS = CARD_READER_CONFIGURATION["IPAccessConfiguration"]
DATA_CONFIG = CARD_READER_CONFIGURATION["CardDataConfigs"][0]


@pytest.fixture
def intercom(axis_device: AxisDevice) -> IntercomHandler:
    """Return the intercom handler."""
    return axis_device.vapix.intercom


@pytest.mark.parametrize(
    ("call", "method", "arguments", "reply", "result"),
    [
        (
            lambda i: i.get_service_capabilities(),
            "GetServiceCapabilities",
            {},
            {"Capabilities": CAPABILITIES},
            CAPABILITIES,
        ),
        (
            lambda i: i.get_server_report(),
            "GetServerReport",
            {},
            SERVER_REPORT,
            SERVER_REPORT,
        ),
        (
            lambda i: i.get_configuration(),
            "GetConfiguration",
            {},
            {"Configuration": CONFIGURATION},
            CONFIGURATION,
        ),
        (
            lambda i: i.get_configuration(include_image_file=True),
            "GetConfiguration",
            {"includeImageFile": True},
            {"Configuration": {"imageFile": {"name": "a.png"}}},
            {"imageFile": {"name": "a.png"}},
        ),
        (
            lambda i: i.update_configuration(
                Configuration(
                    presence_timeout=20,
                    card_reader_configuration=CardReaderConfiguration(
                        pin_configuration=PinConfiguration(pin_length=6)
                    ),
                )
            ),
            "UpdateConfiguration",
            {
                "Configuration": {
                    "PresenceTimeout": 20,
                    "CardReaderConfiguration": {"PinConfiguration": {"pinLength": 6}},
                }
            },
            {},
            None,
        ),
        (
            lambda i: i.set_configuration(Configuration.decode(CONFIGURATION)),
            "SetConfiguration",
            {"Configuration": CONFIGURATION},
            {},
            None,
        ),
        (
            lambda i: i.get_card_reader_configuration(),
            "GetCardReaderConfiguration",
            {},
            {"CardReaderConfiguration": CARD_READER_CONFIGURATION},
            CARD_READER_CONFIGURATION,
        ),
        (
            lambda i: i.get_supported_tag_types(),
            "GetSupportedTagTypes",
            {},
            {"CardTypes": CARD_TYPES},
            CARD_TYPES,
        ),
        (
            lambda i: i.get_default_tag_types(),
            "GetDefaultTagTypes",
            {},
            {"CardTypes": ["EM4X02"]},
            ["EM4X02"],
        ),
        (
            lambda i: i.get_current_readers(),
            "GetCurrentReaders",
            {},
            {"Readers": [{"readerId": "Internal", "isMasked": False}]},
            [{"readerId": "Internal", "isMasked": False}],
        ),
        (
            lambda i: i.register_reader("app"),
            "RegisterReader",
            {"ReaderId": "app"},
            {"Timeout": 60},
            60,
        ),
        (
            lambda i: i.register_reader(
                "app",
                disable_internal_reader=True,
                masked_reader_ids=["Internal", "other"],
                unmask_if_lost=False,
            ),
            "RegisterReader",
            {
                "ReaderId": "app",
                "DisableInternalReader": True,
                "MaskedReaderIds": ["Internal", "other"],
                "UnmaskIfLost": False,
            },
            {"Timeout": 60},
            60,
        ),
        (
            lambda i: i.keep_alive_reader("app"),
            "KeepAliveReader",
            {"ReaderId": "app"},
            {"Timeout": 60},
            60,
        ),
        (
            lambda i: i.unregister_reader("app"),
            "UnregisterReader",
            {"ReaderId": "app"},
            {},
            None,
        ),
        (
            lambda i: i.probe_ip_access_configuration(),
            "ProbeIPAccessConfiguration",
            {},
            PROBE,
            PROBE,
        ),
        (
            lambda i: i.probe_ip_access_configuration(
                IPAccessConfiguration.decode(ACCESS)
            ),
            "ProbeIPAccessConfiguration",
            {"IPAccessConfiguration": ACCESS},
            {"Status": "NoAccessPoints", "IPAccessOptions": []},
            {"Status": "NoAccessPoints", "IPAccessOptions": []},
        ),
        (
            lambda i: i.update_ip_access_configuration("option-1"),
            "UpdateIPAccessConfiguration",
            {"Id": "option-1"},
            {"IPAccessConfiguration": ACCESS},
            ACCESS,
        ),
        (
            lambda i: i.update_ip_access_configuration("option-1"),
            "UpdateIPAccessConfiguration",
            {"Id": "option-1"},
            {},
            None,
        ),
        (lambda i: i.get_last_tag(), "GetLastTag", {}, {"Tag": TAG}, TAG),
        (
            lambda i: i.get_last_tag("Internal"),
            "GetLastTag",
            {"ReaderId": "Internal"},
            {"Tag": TAG},
            TAG,
        ),
        (
            lambda i: i.get_tag("Internal", "2026-12-24T11:30:08Z"),
            "GetTag",
            {"ReaderId": "Internal", "timestamp": "2026-12-24T11:30:08Z"},
            {"Tag": TAG},
            TAG,
        ),
        (
            lambda i: i.get_card_data(
                names=["employee"],
                configurations=[CardDataConfig.decode(DATA_CONFIG)],
            ),
            "GetCardData",
            {"DataConfigNames": ["employee"], "CardDataConfigs": [DATA_CONFIG]},
            {"CardData": [CARD_DATA]},
            [CARD_DATA],
        ),
        (
            lambda i: i.inject_tag(
                TagPresentedInfo.decode(TAG), [CardData.decode(CARD_DATA)]
            ),
            "InjectTag",
            {"Tag": TAG, "CardData": [CARD_DATA]},
            {},
            None,
        ),
        (
            lambda i: i.inject_tag(TagPresentedInfo(tag_uid="AB", reader_id="app")),
            "InjectTag",
            {"Tag": {"TagUid": "AB", "ReaderId": "app"}},
            {},
            None,
        ),
        (
            lambda i: i.get_last_key_sequence("Internal", "2026-12-24T11:30:08Z"),
            "GetLastKeySequence",
            {"Source": "Internal", "timestamp": "2026-12-24T11:30:08Z"},
            KEY_SEQUENCE,
            KEY_SEQUENCE,
        ),
        (
            lambda i: i.inject_key_sequence("1234#", "app"),
            "InjectKeySequence",
            {"KeySequence": "1234#", "Source": "app"},
            {},
            None,
        ),
        (
            lambda i: i.set_ui_feedback(
                highlevel_feedbacks=[models.UIHighLevelFeedback.ACCESS_GRANTED]
            ),
            "SetUiFeedback",
            {"highlevelFeedbacks": ["AccessGranted"]},
            {"Result": False},
            False,
        ),
        (
            lambda i: i.set_ui_feedback(
                highlevel_feedbacks=["AccessGranted"],
                led_feedbacks=[UiLedFeedback.decode(FEEDBACK["ledFeedbacks"][0])],
                audio_feedback=UiAudioFeedback.decode(FEEDBACK["audioFeedback"]),
                source="library",
                text="Welcome",
                attributes=[Attribute(name="future", value="use")],
                graphic_feedback=UiGraphicFeedback.decode(FEEDBACK["graphicFeedback"]),
            ),
            "SetUiFeedback",
            FEEDBACK,
            {"Result": True},
            True,
        ),
    ],
)
async def test_methods(
    http_route_mock: HttpRouteMock,
    intercom: IntercomHandler,
    call: Callable[[IntercomHandler], Any],
    method: str,
    arguments: dict[str, Any],
    reply: dict[str, Any],
    result: Any,
) -> None:
    """Each method sends the documented call and reads all of the reply."""
    route = http_route_mock.post("/vapix/intercom").respond(json=reply)
    answer = await call(intercom)
    assert json.loads(route.calls.last.request.content) == {method: arguments}
    if isinstance(answer, JsonObject):
        answer = answer.to_dict()
    elif isinstance(answer, list):
        answer = [i.to_dict() if isinstance(i, JsonObject) else i for i in answer]
    assert answer == result


def _unread(value: object) -> list[str]:
    """Name the fields that ended up beside the known ones, at any depth."""
    if isinstance(value, list):
        return [name for item in value for name in _unread(item)]
    if not isinstance(value, JsonObject):
        return []
    return [f"{type(value).__name__}.{name}" for name in value.other] + [
        name for item in fields(value) for name in _unread(getattr(value, item.name))
    ]


def _missing(value: object) -> list[str]:
    """Name the fields that the sample lacks, at any depth."""
    if isinstance(value, list):
        return [name for item in value for name in _missing(item)]
    if not isinstance(value, JsonObject):
        return []
    return [
        name
        for item in fields(value)
        if item.metadata
        for name in (
            [f"{type(value).__name__}.{item.name}"]
            if getattr(value, item.name) is None
            else _missing(getattr(value, item.name))
        )
    ]


def test_every_documented_field_has_a_type() -> None:
    """The samples have every field, and the library reads all of them."""
    configuration = Configuration.decode(CONFIGURATION)
    capabilities = ServiceCapabilities.decode(CAPABILITIES)
    assert _unread(configuration) == _unread(capabilities) == []
    # These are only written, and replaced by the gains.
    assert _missing(configuration) == [
        "Configuration.audioclip_volume",
        "Configuration.beeper_volume",
    ]
    assert _missing(capabilities) == []
    reader = configuration.card_reader_configuration
    assert reader is not None
    assert reader.protocol == models.AccessControlIntegrationProtocol.WIEGAND
    assert reader.sensitive_pin_event_enabled is True


def test_settings_of_a_real_intercom() -> None:
    """An intercom has settings that Axis does not document, and gets them all back."""
    configuration = Configuration.decode(REAL_CONFIGURATION)
    assert _unread(configuration) == [
        "Configuration.ExternalOSDPConfiguration",
        "CardReaderConfiguration.EntryListConfiguration",
        "PinConfiguration.automaticPinMode",
        "CallButtonConfiguration.name",
        "CallButtonConfiguration.niceName",
        "CallButtonConfiguration.callButtonIdleBehavior",
    ]
    assert configuration.to_dict() == REAL_CONFIGURATION


async def test_typed_replies(
    http_route_mock: HttpRouteMock, intercom: IntercomHandler
) -> None:
    """Replies have Python types and names."""
    route = http_route_mock.post("/vapix/intercom")
    route.respond(json={"CardTypes": CARD_TYPES[1:]})
    assert await intercom.get_supported_tag_types() == [
        CardType(
            name="EM4X02",
            display_name="EM4x02",
            category="LowFrequency",
            data_sources=["CSN"],
        )
    ]
    route.respond(json={"Readers": [{"readerId": "Internal", "isMasked": True}]})
    assert await intercom.get_current_readers() == [
        ReaderIdWithMask(reader_id="Internal", is_masked=True)
    ]
    route.respond(json={"KeySequence": "12", "Source": "Internal"})
    assert await intercom.get_last_key_sequence() == KeySequence(
        key_sequence="12", source="Internal"
    )


async def test_settings_are_an_item(
    http_route_mock: HttpRouteMock, intercom: IntercomHandler
) -> None:
    """Updating the handler keeps the settings, as for other interfaces."""
    route = http_route_mock.post("/vapix/intercom")
    route.respond(json={"Configuration": CONFIGURATION})
    assert await intercom.update()
    assert intercom["0"] == Configuration.decode(CONFIGURATION)
    assert intercom["0"].id == "0"
    assert intercom["0"].presence_timeout == 12


async def test_refused_and_unexpected(
    http_route_mock: HttpRouteMock, intercom: IntercomHandler
) -> None:
    """A refused call says why, and a reply without its content is invalid."""
    route = http_route_mock.post("/vapix/intercom")
    route.respond(
        status_code=400,
        json={
            "Fault": "env:Sender",
            "FaultCode": "ter:InvalidArgVal",
            "FaultSubCode": "ter:NotFound",
            "FaultReason": "Not found",
            "FaultMsg": "",
        },
    )
    with pytest.raises(ApiError, match="Device reported error ter:NotFound: Not found"):
        await intercom.get_last_tag()
    route.respond(json={})
    with pytest.raises(ResponseError):
        await intercom.get_configuration()
    with pytest.raises(ResponseError):
        await intercom.keep_alive_reader("app")


async def test_support(http_route_mock: HttpRouteMock, axis_device: AxisDevice) -> None:
    """Discovery or the properties tell that a device has the service."""
    vapix = axis_device.vapix
    assert not vapix.intercom.supported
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
    assert not vapix.intercom.supported
    route.respond(text=properties + "root.Properties.API.Intercom.Intercom=yes\n")
    await vapix.params.property_handler.update()
    assert vapix.intercom.supported
    vapix.params.property_handler._items.clear()
    # The second is listed for the card reader of the same service.
    for api_id in (ApiId.INTERCOM, ApiId.INTERCOM_READER):
        assert not vapix.intercom.supported
        vapix.api_discovery._items = {api_id: object()}
        assert vapix.intercom.supported
        vapix.api_discovery._items = {}


def test_nothing_is_read_at_startup(axis_device: AxisDevice) -> None:
    """Initialization of a device makes no request to the service, and does not load it."""
    vapix = axis_device.vapix
    assert "intercom" not in vars(vapix)
    assert vapix.interfaces()["intercom"] is vapix.intercom
    assert vapix.intercom.handler_groups == ()
