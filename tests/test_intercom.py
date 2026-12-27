"""Test every method of the Intercom service against its documented call and reply.

pytest --cov-report term-missing --cov=axis.interfaces.intercom tests/test_intercom.py
"""

import json
from typing import TYPE_CHECKING, Any

import pytest

from axis.models import intercom as models
from axis.models.intercom import (
    Attribute,
    CardData,
    CardDataConfig,
    CardReaderConfiguration,
    Configuration,
    IPAccessConfiguration,
    PinConfiguration,
    ServiceCapabilities,
    TagPresentedInfo,
    UiAudioFeedback,
    UiGraphicFeedback,
    UiLedFeedback,
)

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
from .json_object_checks import as_json, content, missing, unread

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
    ("call", "sent", "reply"),
    [
        (
            lambda i: i.get_service_capabilities(),
            {"GetServiceCapabilities": {}},
            {"Capabilities": CAPABILITIES},
        ),
        (lambda i: i.get_server_report(), {"GetServerReport": {}}, SERVER_REPORT),
        (
            lambda i: i.get_configuration(),
            {"GetConfiguration": {}},
            {"Configuration": CONFIGURATION},
        ),
        (
            lambda i: i.get_configuration(include_image_file=True),
            {"GetConfiguration": {"includeImageFile": True}},
            {"Configuration": {"imageFile": {"name": "a.png"}}},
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
            {
                "UpdateConfiguration": {
                    "Configuration": {
                        "PresenceTimeout": 20,
                        "CardReaderConfiguration": {
                            "PinConfiguration": {"pinLength": 6}
                        },
                    }
                }
            },
            {},
        ),
        (
            lambda i: i.set_configuration(Configuration.decode(CONFIGURATION)),
            {"SetConfiguration": {"Configuration": CONFIGURATION}},
            {},
        ),
        (
            lambda i: i.get_card_reader_configuration(),
            {"GetCardReaderConfiguration": {}},
            {"CardReaderConfiguration": CARD_READER_CONFIGURATION},
        ),
        (
            lambda i: i.get_supported_tag_types(),
            {"GetSupportedTagTypes": {}},
            {"CardTypes": CARD_TYPES},
        ),
        (
            lambda i: i.get_default_tag_types(),
            {"GetDefaultTagTypes": {}},
            {"CardTypes": ["EM4X02"]},
        ),
        (
            lambda i: i.get_current_readers(),
            {"GetCurrentReaders": {}},
            {"Readers": [{"readerId": "Internal", "isMasked": False}]},
        ),
        (
            lambda i: i.register_reader("app"),
            {"RegisterReader": {"ReaderId": "app"}},
            {"Timeout": 60},
        ),
        (
            lambda i: i.register_reader(
                "app",
                disable_internal_reader=True,
                masked_reader_ids=["Internal", "other"],
                unmask_if_lost=False,
            ),
            {
                "RegisterReader": {
                    "ReaderId": "app",
                    "DisableInternalReader": True,
                    "MaskedReaderIds": ["Internal", "other"],
                    "UnmaskIfLost": False,
                }
            },
            {"Timeout": 60},
        ),
        (
            lambda i: i.keep_alive_reader("app"),
            {"KeepAliveReader": {"ReaderId": "app"}},
            {"Timeout": 60},
        ),
        (
            lambda i: i.unregister_reader("app"),
            {"UnregisterReader": {"ReaderId": "app"}},
            {},
        ),
        (
            lambda i: i.probe_ip_access_configuration(),
            {"ProbeIPAccessConfiguration": {}},
            PROBE,
        ),
        (
            lambda i: i.probe_ip_access_configuration(
                IPAccessConfiguration.decode(ACCESS)
            ),
            {"ProbeIPAccessConfiguration": {"IPAccessConfiguration": ACCESS}},
            {"Status": "NoAccessPoints", "IPAccessOptions": []},
        ),
        (
            lambda i: i.update_ip_access_configuration("option-1"),
            {"UpdateIPAccessConfiguration": {"Id": "option-1"}},
            {"IPAccessConfiguration": ACCESS},
        ),
        (
            lambda i: i.update_ip_access_configuration("option-1"),
            {"UpdateIPAccessConfiguration": {"Id": "option-1"}},
            {},
        ),
        (lambda i: i.get_last_tag(), {"GetLastTag": {}}, {"Tag": TAG}),
        (
            lambda i: i.get_last_tag("Internal"),
            {"GetLastTag": {"ReaderId": "Internal"}},
            {"Tag": TAG},
        ),
        (
            lambda i: i.get_tag("Internal", "2026-12-24T11:30:08Z"),
            {"GetTag": {"ReaderId": "Internal", "timestamp": "2026-12-24T11:30:08Z"}},
            {"Tag": TAG},
        ),
        (
            lambda i: i.get_card_data(
                names=["employee"],
                configurations=[CardDataConfig.decode(DATA_CONFIG)],
            ),
            {
                "GetCardData": {
                    "DataConfigNames": ["employee"],
                    "CardDataConfigs": [DATA_CONFIG],
                }
            },
            {"CardData": [CARD_DATA]},
        ),
        (
            lambda i: i.inject_tag(
                TagPresentedInfo.decode(TAG), [CardData.decode(CARD_DATA)]
            ),
            {"InjectTag": {"Tag": TAG, "CardData": [CARD_DATA]}},
            {},
        ),
        (
            lambda i: i.inject_tag(TagPresentedInfo(tag_uid="AB", reader_id="app")),
            {"InjectTag": {"Tag": {"TagUid": "AB", "ReaderId": "app"}}},
            {},
        ),
        (
            lambda i: i.get_last_key_sequence("Internal", "2026-12-24T11:30:08Z"),
            {
                "GetLastKeySequence": {
                    "Source": "Internal",
                    "timestamp": "2026-12-24T11:30:08Z",
                }
            },
            KEY_SEQUENCE,
        ),
        (
            lambda i: i.inject_key_sequence("1234#", "app"),
            {"InjectKeySequence": {"KeySequence": "1234#", "Source": "app"}},
            {},
        ),
        (
            lambda i: i.set_ui_feedback(
                highlevel_feedbacks=[models.UIHighLevelFeedback.ACCESS_GRANTED]
            ),
            {"SetUiFeedback": {"highlevelFeedbacks": ["AccessGranted"]}},
            {"Result": False},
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
            {"SetUiFeedback": FEEDBACK},
            {"Result": True},
        ),
    ],
)
async def test_methods(
    http_route_mock: HttpRouteMock,
    intercom: IntercomHandler,
    call: Callable[[IntercomHandler], Any],
    sent: dict[str, Any],
    reply: dict[str, Any],
) -> None:
    """Each method sends the documented call and reads all of the reply."""
    route = http_route_mock.post("/vapix/intercom").respond(json=reply)
    answer = await call(intercom)
    assert json.loads(route.calls.last.request.content) == sent
    assert as_json(answer) == content(reply)


def test_every_documented_field_has_a_type() -> None:
    """The samples have every field, and the library reads all of them."""
    configuration = Configuration.decode(CONFIGURATION)
    capabilities = ServiceCapabilities.decode(CAPABILITIES)
    assert unread(configuration) == unread(capabilities) == []
    # These are only written, and replaced by the gains.
    assert missing(configuration) == [
        "Configuration.audioclip_volume",
        "Configuration.beeper_volume",
    ]
    assert missing(capabilities) == []
    reader = configuration.card_reader_configuration
    assert reader is not None
    assert reader.protocol == models.AccessControlIntegrationProtocol.WIEGAND
    assert reader.sensitive_pin_event_enabled is True


def test_settings_of_a_real_intercom() -> None:
    """An intercom has settings that Axis does not document, and gets them all back."""
    configuration = Configuration.decode(REAL_CONFIGURATION)
    assert unread(configuration) == [
        "Configuration.ExternalOSDPConfiguration",
        "CardReaderConfiguration.EntryListConfiguration",
        "PinConfiguration.automaticPinMode",
        "CallButtonConfiguration.name",
        "CallButtonConfiguration.niceName",
        "CallButtonConfiguration.callButtonIdleBehavior",
    ]
    assert configuration.to_dict() == REAL_CONFIGURATION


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
