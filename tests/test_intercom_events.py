"""Test the events of an intercom: calls, call button, keypad, card reader, entry list.

pytest --cov-report term-missing --cov=axis.models.events tests/test_intercom_events.py
"""

from collections.abc import Callable
from typing import Any
from xml.sax.saxutils import quoteattr

import orjson
import pytest

from axis.interfaces.event_manager import EventManager
from axis.models.call_service import CallState, CallStateChangeReason
from axis.models.event import Event, EventTopic
from axis.models.event_instance import (
    EventInstance,
    EventInstanceSource,
    ListEventInstancesResponse,
)
from axis.models.intercom import KeypadState, MainState
from axis.models.mqtt import mqtt_json_to_event
from axis.websocket import _parse_ws_notification

from .event_fixtures import INTERCOM_EVENT_INSTANCES

type Items = dict[str, str]
type Transport = Callable[[str, Items, Items], bytes | dict[str, Any]]


def rtsp(topic: str, source: Items, data: Items) -> bytes:
    """Build the XML that comes in an RTSP stream."""

    def items(values: Items) -> str:
        return "".join(
            f"<tt:SimpleItem Name={quoteattr(name)} Value={quoteattr(value)}/>"
            for name, value in values.items()
        )

    return (
        '<tt:MetadataStream xmlns:tt="http://www.onvif.org/ver10/schema"><tt:Event>'
        '<wsnt:NotificationMessage xmlns:wsnt="http://docs.oasis-open.org/wsn/b-2">'
        f'<wsnt:Topic Dialect="d">{topic}</wsnt:Topic><wsnt:Message>'
        '<tt:Message PropertyOperation="Changed">'
        f"<tt:Source>{items(source)}</tt:Source><tt:Data>{items(data)}</tt:Data>"
        "</tt:Message></wsnt:Message></wsnt:NotificationMessage>"
        "</tt:Event></tt:MetadataStream>"
    ).encode()


def websocket(topic: str, source: Items, data: Items) -> dict[str, Any]:
    """Build what the library makes of a WebSocket notification."""
    return _parse_ws_notification(
        {"topic": topic, "message": {"source": source, "key": {}, "data": data}}
    )


def mqtt(topic: str, source: Items, data: Items) -> dict[str, Any]:
    """Build what the library makes of an MQTT message."""
    return mqtt_json_to_event(
        orjson.dumps(
            {
                "topic": topic.replace("tns1", "onvif").replace("tnsaxis", "axis"),
                "message": {"source": source, "key": {}, "data": data},
            }
        )
    )


@pytest.fixture(params=[rtsp, websocket, mqtt], ids=lambda send: send.__name__)
def transport(request: pytest.FixtureRequest) -> Transport:
    """Send an event in each of the ways that a device can."""
    return request.param


@pytest.mark.parametrize(
    ("topic", "source", "data", "source_id", "state", "active"),
    [
        (
            EventTopic.CALL_STATE,
            {"Source": "DoorStation"},
            {"CallState": "Idle"},
            "DoorStation",
            CallState.IDLE,
            False,
        ),
        (
            EventTopic.CALL_STATE,
            {"Source": "DoorStation"},
            {"CallState": "Calling"},
            "DoorStation",
            CallState.CALLING,
            True,
        ),
        (
            EventTopic.CALL_STATE,
            {"Source": "DoorStation"},
            {"CallState": "Ringing"},
            "DoorStation",
            CallState.RINGING,
            True,
        ),
        (
            EventTopic.CALL_STATE,
            {"Source": "DoorStation"},
            {"CallState": "Active"},
            "DoorStation",
            CallState.ACTIVE,
            True,
        ),
        (
            EventTopic.CALL_STATE_CHANGE,
            {"Source": "DoorStation"},
            {"CallId": "7", "Reason": "Initiated", "CallType": "VMS"},
            "DoorStation",
            CallStateChangeReason.INITIATED,
            True,
        ),
        (
            EventTopic.CALL_DTMF,
            {"DTMFEventId": "open-door"},
            {"CallId": "7"},
            "open-door",
            "7",
            True,
        ),
        (
            EventTopic.CALL_INCOMING_VIDEO,
            {"Source": "DoorStation"},
            {"CallId": "7", "VideoRelay": "VideoDescEvent"},
            "DoorStation",
            "VideoDescEvent",
            True,
        ),
        (
            EventTopic.CALL_NETWORK_QUALITY,
            {},
            {"CallId": "7", "WarningLevel": "1", "Media": "Audio"},
            "",
            "1",
            True,
        ),
        (
            EventTopic.INTERCOM_INCOMING_VIDEO,
            {},
            {"CallId": "7", "VideoRelay": "1"},
            "",
            "1",
            True,
        ),
        (
            EventTopic.INTERCOM_MAIN_STATE,
            {"Source": "Internal"},
            {"Presence": "1", "State": "MSM_IDLE"},
            "Internal",
            MainState.IDLE,
            False,
        ),
        (
            EventTopic.INTERCOM_MAIN_STATE,
            {"Source": "Internal"},
            {"Presence": "1", "State": "MSM_CONVERSATION"},
            "Internal",
            MainState.CONVERSATION,
            True,
        ),
        (
            EventTopic.INTERCOM_KEYPAD_STATE,
            {"Source": "Internal"},
            {"State": "KSM_IDLE"},
            "Internal",
            KeypadState.IDLE,
            False,
        ),
        (
            EventTopic.INTERCOM_KEYPAD_STATE,
            {"Source": "Internal"},
            {"State": "KSM_PIN_MODE"},
            "Internal",
            KeypadState.PIN_MODE,
            True,
        ),
        (
            EventTopic.INTERCOM_KEY_PIN,
            {"Location": "Front", "Source": "Internal"},
            {"KeyPin": "1234"},
            "Internal",
            "1234",
            True,
        ),
        (
            EventTopic.INTERCOM_RFID,
            {"Source": "Internal"},
            {"CardNumber": "4711", "Masked": "0", "UID": "04A1B2C3"},
            "Internal",
            "04A1B2C3",
            True,
        ),
        (
            EventTopic.INTERCOM_RFID_LONG,
            {"Source": "Internal"},
            {"CardNumber": "4711", "UID": "04A1B2C3"},
            "Internal",
            "04A1B2C3",
            True,
        ),
        (EventTopic.INTERCOM_RFID_UART, {}, {"UARTbusy": "0"}, "", "0", False),
        (
            EventTopic.INTERCOM_ENTRY_LIST_GRANTED,
            {},
            {"Source": "Internal", "CredentialId": "card-17"},
            "",
            "card-17",
            True,
        ),
        (
            EventTopic.INTERCOM_ENTRY_LIST_DENIED,
            {},
            {"Source": "Internal", "CredentialId": "card-99"},
            "",
            "card-99",
            True,
        ),
        (
            EventTopic.INTERCOM_ENTRY_LIST_CUSTOM,
            {},
            {"CustomNumber": "3", "Source": "Internal", "CredentialId": "card-17"},
            "",
            "card-17",
            True,
        ),
        (EventTopic.INTERCOM_CONFIGURATION_CHANGED, {}, {}, "", "", False),
        (EventTopic.INTERCOM_DOOR_STATE, {}, {"State": "1"}, "", "1", True),
    ],
)
def test_events(
    transport: Transport,
    topic: EventTopic,
    source: Items,
    data: Items,
    source_id: str,
    state: str,
    active: bool,
) -> None:
    """Subscribers get each event with its state, whatever the order of the items."""
    received: list[Event] = []
    manager = EventManager()
    manager.subscribe(received.append, topic_filter=topic)

    manager.handler(transport(topic.value, source, data))
    backwards = dict(reversed(data.items()))
    manager.handler(transport(topic.value, dict(reversed(source.items())), backwards))

    assert len(received) == 2
    for event in received:
        assert event.topic_base is topic
        assert (event.id, event.state, event.is_tripped) == (source_id, state, active)
        assert event.values == data


@pytest.mark.parametrize(
    ("state", "reason", "active"),
    [
        ("Calling", "Initiated", True),
        ("Active", "AcceptedByRemote", True),
        ("Idle", "Terminated", False),
    ],
)
def test_call_from_the_button_of_a_real_intercom(
    transport: Transport, state: str, reason: str, active: bool
) -> None:
    """Both events of a call have states and reasons that the library has names for."""
    call = {
        "CallId": "Origin-Callfork|Button|default.CallButtonRule|UnknownCallId|Out",
        "CallStateChangeReason": reason,
        "ContactId": "default.CallButtonRule",
    }
    button = {"InteractionElement": "Primary/CallButton", "TriggerSource": "Button"}
    for topic, data in (
        (EventTopic.INTERCOM_CALL_STATE, {**call, **button, "CallState": state}),
        (
            EventTopic.INTERCOM_CALL_SESSION,
            {**call, "Direction": "Out", "State": state},
        ),
    ):
        event = Event.decode(transport(topic.value, {}, data))
        assert (event.id, event.state, event.is_tripped) == ("", state, active)
        assert event.values == data
    assert CallState(state) is not CallState.UNKNOWN
    assert CallStateChangeReason(reason) is not CallStateChangeReason.UNKNOWN


@pytest.fixture
def declared() -> dict[str, EventInstance]:
    """Return the topics that a real intercom declares."""
    return ListEventInstancesResponse.decode(INTERCOM_EVENT_INSTANCES.encode()).data


def test_every_declared_topic_is_known(declared: dict[str, EventInstance]) -> None:
    """The library knows every call and intercom topic of a real device."""
    assert len(declared) == 18
    assert not [topic for topic in declared if EventTopic(topic) is EventTopic.UNKNOWN]


def test_declared_events_start_idle(declared: dict[str, EventInstance]) -> None:
    """Before anything happens there is no call, no key press, and no card."""
    events = {topic: item.to_events() for topic, item in declared.items()}
    assert not any(event.is_tripped for found in events.values() for event in found)
    states = {
        topic: [(event.source, event.id, event.state) for event in events[topic]]
        for topic in (
            EventTopic.CALL_STATE,
            EventTopic.INTERCOM_KEY_PIN,
            EventTopic.INTERCOM_KEYPAD_STATE,
            EventTopic.INTERCOM_MAIN_STATE,
        )
    }
    assert states == {
        EventTopic.CALL_STATE: [("Source", "DoorStation", CallState.IDLE)],
        EventTopic.INTERCOM_KEY_PIN: [("Source", "", "0")],
        EventTopic.INTERCOM_KEYPAD_STATE: [("Source", "", KeypadState.IDLE)],
        EventTopic.INTERCOM_MAIN_STATE: [("Source", "Internal", MainState.IDLE)],
    }


def test_declared_source_is_the_one_that_events_have() -> None:
    """An air quality alarm is identified by its gas, as when its event is received."""
    declaration = EventInstance.decode(
        {
            "topic": EventTopic.AIR_QUALITY_ALARM.value,
            "data": {
                "MessageInstance": {
                    "SourceInstance": {
                        "SimpleItemInstance": [
                            {"@Name": "sensor_name", "Value": "D6310"},
                            {"@Name": "source", "Value": ["CO2", "NOx"]},
                        ]
                    }
                }
            },
        }
    )
    assert [(event.source, event.id) for event in declaration.to_events()] == [
        ("source", "CO2"),
        ("source", "NOx"),
    ]
    assert declaration.source.name == "sensor_name"
    assert declaration.source.values == ("D6310",)
    assert EventInstanceSource().name == ""
    assert EventInstanceSource().values == ("",)


@pytest.mark.parametrize(
    "states", [CallState, CallStateChangeReason, KeypadState, MainState]
)
def test_states_that_are_added_later(states: type) -> None:
    """A state that the library does not know is unknown, and the event keeps its text."""
    assert states("Something new") is states.UNKNOWN
    event = Event.decode(
        websocket(EventTopic.CALL_STATE, {}, {"CallState": "Something new"})
    )
    assert event.state == "Something new"
    assert event.is_tripped


def test_event_without_topic() -> None:
    """An event that lacks its topic is unknown, not an error."""
    event = Event.decode(rtsp("", {}, {"State": "1"}))
    assert (event.topic, event.topic_base) == ("", EventTopic.UNKNOWN)
