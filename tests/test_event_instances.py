"""Test SOAP event-instance parsing and conversion to expected stream events.

pytest --cov-report term-missing --cov=axis.event_instances tests/test_event_instances.py
"""

import pytest

from axis.interfaces.event_instances import EventInstanceHandler
from axis.interfaces.events.event_instances import (
    EventInstanceHandler as PackageEventInstanceHandler,
)
from axis.models.event import Event
from axis.models.event_instance import (
    EventInstance,
    EventInstanceData,
    EventInstanceSimpleItem,
    EventInstanceSource,
    get_events,
)
from axis.models.events.event_instance import EventInstance as PackageEventInstance

from .event_fixtures import (
    EVENT_INSTANCE_PIR_SENSOR,
    EVENT_INSTANCE_STORAGE_ALERT,
    EVENT_INSTANCE_VMD4_PROFILE1,
    EVENT_INSTANCES,
    LIGHT_STATUS_INIT,
    PIR_INIT,
    VMD4_C1P1_INIT,
)


def test_event_instance_import_compatibility() -> None:
    """Old and new event-instance paths expose the same model."""
    assert EventInstance is PackageEventInstance


def test_event_instance_handler_import_compatibility() -> None:
    """Old and new event service handler paths expose the same class."""
    assert EventInstanceHandler is PackageEventInstanceHandler


async def test_full_list_of_event_instances(http_route_mock, event_instances):
    """Load all 44 event instances returned by the SOAP endpoint."""
    http_route_mock.post("/vapix/services").respond(
        text=EVENT_INSTANCES,
        headers={"Content-Type": "application/soap+xml; charset=utf-8"},
    )

    await event_instances.update()

    assert len(event_instances) == 44


@pytest.mark.parametrize(
    ("response", "expected"),
    [
        (
            EVENT_INSTANCE_PIR_SENSOR,
            {
                "topic": "tns1:Device/tnsaxis:Sensor/PIR",
                "topic_filter": "onvif:Device/axis:Sensor/PIR",
                "is_available": True,
                "is_application_data": False,
                "name": "PIR sensor",
                "message": {
                    "stateful": True,
                    "stateless": False,
                    "source": EventInstanceSource(
                        items=(
                            EventInstanceSimpleItem(
                                name="sensor",
                                nice_name="Sensor",
                                value_type="xsd:int",
                                values=("0",),
                            ),
                        )
                    ),
                    "data": EventInstanceData(
                        items=(
                            EventInstanceSimpleItem(
                                name="state",
                                nice_name="Active",
                                value_type="xsd:boolean",
                                is_property_state=True,
                            ),
                        )
                    ),
                },
            },
        ),
        (
            EVENT_INSTANCE_STORAGE_ALERT,
            {
                "topic": "tnsaxis:Storage/Alert",
                "topic_filter": "axis:Storage/Alert",
                "is_available": True,
                "is_application_data": False,
                "name": "Storage alert",
                "message": {
                    "stateful": True,
                    "stateless": False,
                    "source": EventInstanceSource(
                        items=(
                            EventInstanceSimpleItem(
                                name="disk_id",
                                nice_name="Disk",
                                value_type="xsd:string",
                                values=("SD_DISK", "NetworkShare"),
                            ),
                        )
                    ),
                    "data": EventInstanceData(
                        items=(
                            EventInstanceSimpleItem(
                                name="temperature",
                                nice_name="Temperature",
                                value_type="xsd:int",
                            ),
                            EventInstanceSimpleItem(
                                name="alert",
                                nice_name="Alert",
                                value_type="xsd:boolean",
                                is_property_state=True,
                            ),
                            EventInstanceSimpleItem(
                                name="wear",
                                nice_name="Wear",
                                value_type="xsd:int",
                            ),
                            EventInstanceSimpleItem(
                                name="overall_health",
                                nice_name="Overall Health",
                                value_type="xsd:int",
                            ),
                        )
                    ),
                },
            },
        ),
        (
            EVENT_INSTANCE_VMD4_PROFILE1,
            {
                "topic": "tnsaxis:CameraApplicationPlatform/VMD/Camera1Profile1",
                "topic_filter": "axis:CameraApplicationPlatform/VMD/Camera1Profile1",
                "is_available": True,
                "is_application_data": False,
                "name": "VMD 4: VMD 4 ACAP",
                "message": {
                    "stateful": True,
                    "stateless": False,
                    "source": EventInstanceSource(),
                    "data": EventInstanceData(
                        items=(
                            EventInstanceSimpleItem(
                                name="active",
                                value_type="xsd:boolean",
                                is_property_state=True,
                            ),
                        )
                    ),
                },
            },
        ),
    ],
)
async def test_single_event_instance(
    http_route_mock,
    event_instances: EventInstanceHandler,
    response: str,
    expected: dict,
):
    """Parse topic, availability, name, and typed source/data fields for one event."""
    http_route_mock.post("/vapix/services").respond(
        text=response,
        headers={"Content-Type": "application/soap+xml; charset=utf-8"},
    )

    await event_instances.update()

    assert not event_instances.supported
    assert len(event_instances) == 1

    event = event_instances[expected["topic"]]
    assert event.id == expected["topic"]
    assert event.topic == expected["topic"]
    assert event.topic_filter == expected["topic_filter"]
    assert event.is_available == expected["is_available"]
    assert event.is_application_data == expected["is_application_data"]
    assert event.name == expected["name"]
    assert event.stateful == expected["message"]["stateful"]
    assert event.stateless == expected["message"]["stateless"]
    assert event.source == expected["message"]["source"]
    assert event.data == expected["message"]["data"]
    assert event.raw_source == expected["message"]["source"].as_raw()
    assert event.raw_data == expected["message"]["data"].as_raw()


@pytest.mark.parametrize(
    ("input", "output"),
    [
        (
            {
                "tns1:Device": {
                    "@NiceName": "Device",
                    "tnsaxis:Sensor": {
                        "@NiceName": "Device sensors",
                        "PIR": {
                            "@topic": "true",
                            "@NiceName": "PIR sensor",
                            "MessageInstance": {
                                "@isProperty": "true",
                                "SourceInstance": {
                                    "SimpleItemInstance": {
                                        "@NiceName": "Sensor",
                                        "@Type": "xsd:int",
                                        "@Name": "sensor",
                                        "Value": "0",
                                    }
                                },
                                "DataInstance": {
                                    "SimpleItemInstance": {
                                        "@NiceName": "Active",
                                        "@Type": "xsd:boolean",
                                        "@Name": "state",
                                        "@isPropertyState": "true",
                                    }
                                },
                            },
                        },
                    },
                }
            },
            [
                {
                    "topic": "tns1:Device/tnsaxis:Sensor/PIR",
                    "data": {
                        "@topic": "true",
                        "@NiceName": "PIR sensor",
                        "MessageInstance": {
                            "@isProperty": "true",
                            "SourceInstance": {
                                "SimpleItemInstance": {
                                    "@NiceName": "Sensor",
                                    "@Type": "xsd:int",
                                    "@Name": "sensor",
                                    "Value": "0",
                                }
                            },
                            "DataInstance": {
                                "SimpleItemInstance": {
                                    "@NiceName": "Active",
                                    "@Type": "xsd:boolean",
                                    "@Name": "state",
                                    "@isPropertyState": "true",
                                }
                            },
                        },
                    },
                }
            ],
        ),
        (
            {
                "tnsaxis:CameraApplicationPlatform": {
                    "VMD": {
                        "@NiceName": "Video Motion Detection",
                        "Camera1Profile1": {
                            "@topic": "true",
                            "@NiceName": "VMD 4: VMD 4 ACAP",
                            "MessageInstance": {
                                "@isProperty": "true",
                                "DataInstance": {
                                    "SimpleItemInstance": {
                                        "@Type": "xsd:boolean",
                                        "@Name": "active",
                                        "@isPropertyState": "true",
                                    }
                                },
                            },
                        },
                    }
                }
            },
            [
                {
                    "topic": "tnsaxis:CameraApplicationPlatform/VMD/Camera1Profile1",
                    "data": {
                        "@topic": "true",
                        "@NiceName": "VMD 4: VMD 4 ACAP",
                        "MessageInstance": {
                            "@isProperty": "true",
                            "DataInstance": {
                                "SimpleItemInstance": {
                                    "@Type": "xsd:boolean",
                                    "@Name": "active",
                                    "@isPropertyState": "true",
                                }
                            },
                        },
                    },
                }
            ],
        ),
    ],
)
def test_get_events(input: dict, output: list):
    """Flatten a nested event tree into topic-and-data entries."""
    assert get_events(input) == output


@pytest.mark.parametrize(
    "event_stream_bytes",
    [PIR_INIT, LIGHT_STATUS_INIT, VMD4_C1P1_INIT],
)
async def test_event_instance_synthesized_event_matches_stream_content(
    http_route_mock,
    event_instances: EventInstanceHandler,
    event_stream_bytes: bytes,
) -> None:
    """Synthesize events from instances and verify stream-content parity fields."""
    http_route_mock.post("/vapix/services").respond(
        text=EVENT_INSTANCES,
        headers={"Content-Type": "application/soap+xml; charset=utf-8"},
    )

    await event_instances.update()

    expected = Event.decode(event_stream_bytes)
    per_topic = event_instances.get_expected_events_per_topic()
    actual = next(
        event
        for event in per_topic[expected.topic]
        if event.source == expected.source and event.id == expected.id
    )

    assert actual.topic == expected.topic
    assert actual.source == expected.source
    assert actual.id == expected.id
    assert actual.state == expected.state
    assert actual.operation == expected.operation
    assert actual.topic_base == expected.topic_base
    assert actual.is_tripped == expected.is_tripped


async def test_event_instance_synthesizes_unknown_topics(
    http_route_mock, event_instances
):
    """Synthesis should include topics not represented in EventTopic enum."""
    http_route_mock.post("/vapix/services").respond(
        text=EVENT_INSTANCES,
        headers={"Content-Type": "application/soap+xml; charset=utf-8"},
    )

    await event_instances.update()

    per_topic = event_instances.get_expected_events_per_topic()
    assert "tns1:Media/ProfileChanged" in per_topic
    assert (
        per_topic["tns1:Media/ProfileChanged"][0].topic == "tns1:Media/ProfileChanged"
    )


async def test_expected_events_protocol_normalization(http_route_mock, event_instances):
    """Expected-event discovery is protocol-agnostic and deterministic."""
    http_route_mock.post("/vapix/services").respond(
        text=EVENT_INSTANCES,
        headers={"Content-Type": "application/soap+xml; charset=utf-8"},
    )

    await event_instances.update()

    topics_first = set(event_instances.get_expected_events_per_topic())
    topics_second = set(event_instances.get_expected_events_per_topic())

    assert topics_first == topics_second


def test_expected_events_internal_topic_filtering(event_instances):
    """Internal-only topics are excluded by default and available on request."""
    internal_topic = "tnsaxis:CameraApplicationPlatform/VMD/xinternal_data"
    normal_topic = "tns1:Device/tnsaxis:Sensor/PIR"

    event_instances._items = {
        internal_topic: EventInstance(
            id=internal_topic,
            topic=internal_topic,
            topic_filter="axis:CameraApplicationPlatform/VMD/xinternal_data",
            is_available=True,
            is_application_data=False,
            name="internal",
            stateful=True,
            stateless=False,
            source=EventInstanceSource(),
            data=EventInstanceData(),
        ),
        normal_topic: EventInstance(
            id=normal_topic,
            topic=normal_topic,
            topic_filter="onvif:Device/axis:Sensor/PIR",
            is_available=True,
            is_application_data=False,
            name="pir",
            stateful=True,
            stateless=False,
            source=EventInstanceSource(),
            data=EventInstanceData(),
        ),
    }

    filtered = event_instances.get_expected_events_per_topic()
    unfiltered = event_instances.get_expected_events_per_topic(
        include_internal_topics=True
    )

    assert internal_topic not in filtered
    assert internal_topic in unfiltered
    assert normal_topic in filtered


@pytest.mark.parametrize(
    "raw_event",
    [
        {
            "topic": "tns1:Configuration/tnsaxis:Intercom/Changed",
            "data": {
                "@topic": "true",
                "@NiceName": "Intercom Configuration changed",
                "MessageInstance": None,
            },
        },
        {
            "topic": "tns1:Device/Trigger/Relay",
            "data": {
                "@topic": "true",
                "MessageInstance": {
                    "@isProperty": "true",
                    "SourceInstance": None,
                    "DataInstance": None,
                },
            },
        },
        {
            "topic": "tns1:Device/Trigger/Relay",
            "data": {
                "@topic": "true",
                "MessageInstance": {
                    "@isProperty": "true",
                    "SourceInstance": {
                        "SimpleItemInstance": {
                            "@Name": "RelayToken",
                            "Value": "3",
                        }
                    },
                    "DataInstance": None,
                },
            },
        },
    ],
)
def test_event_instance_decode_handles_none_shapes(raw_event: dict) -> None:
    """EventInstance.decode should normalize None-shaped nested objects safely."""
    event = EventInstance.decode(raw_event)

    assert event.topic == raw_event["topic"]
    assert isinstance(event.source, EventInstanceSource)
    assert isinstance(event.data, EventInstanceData)
    assert event.raw_source == event.source.as_raw()
    assert event.raw_data == event.data.as_raw()


async def test_named_values(http_route_mock, event_instances) -> None:
    """Read the value of a named value, and keep the name the device gives it."""
    http_route_mock.post("/vapix/services").respond(
        text=EVENT_INSTANCES,
        headers={"Content-Type": "application/soap+xml; charset=utf-8"},
    )

    await event_instances.update()

    schedules = event_instances["tns1:UserAlarm/tnsaxis:Recurring/Interval"].source
    assert schedules.values == (
        "com.axis.schedules.office_hours",
        "com.axis.schedules.weekdays",
        "com.axis.schedules.weekends",
        "com.axis.schedules.after_hours",
    )
    assert schedules.primary_item is not None
    assert schedules.primary_item.value_names == {
        "com.axis.schedules.office_hours": "Office Hours",
        "com.axis.schedules.weekdays": "Weekdays",
        "com.axis.schedules.weekends": "Weekends",
        "com.axis.schedules.after_hours": "After Hours",
    }
    # Nothing in the test data has a value that is a dictionary written as text.
    for event in event_instances.values():
        for item in (*event.source.items, *event.data.items):
            assert not any("NiceName" in value for value in item.values)
            assert set(item.value_names) <= set(item.values)


@pytest.mark.parametrize(
    ("raw", "values", "names"),
    [
        (None, (), {}),
        ("", (), {}),
        ("0", ("0",), {}),
        ({"@NiceName": "Call button", "#text": "0"}, ("0",), {"0": "Call button"}),
        (
            [{"@NiceName": "Input 1", "#text": "1"}, "2", None],
            ("1", "2", ""),
            {"1": "Input 1"},
        ),
        ({"@Other": "x", "#text": "0"}, ("0",), {}),
        ({"@NiceName": "No value"}, ("",), {"": "No value"}),
    ],
)
def test_simple_item_values(
    raw: object, values: tuple[str, ...], names: dict[str, str]
) -> None:
    """Values with and without a name are read the same way, alone or in a list."""
    item = EventInstanceSimpleItem.from_raw({"@Name": "port", "Value": raw})
    assert item.values == values
    assert item.value_names == names
    assert item.value == (values[0] if values else "")
    assert hash(item) == hash(item)


@pytest.mark.parametrize(
    ("topic", "item", "state"),
    [
        # A real intercom lists the active state of its relays first, with names.
        (
            "tns1:Device/Trigger/Relay",
            {
                "@Name": "LogicalState",
                "Value": [
                    {"@NiceName": "Active", "#text": "active"},
                    {"@NiceName": "Inactive", "#text": "inactive"},
                ],
            },
            "inactive",
        ),
        ("tns1:Device/Trigger/Relay", {"@Name": "LogicalState"}, "inactive"),
        ("tns1:Device/tnsaxis:Light/Status", {"@Name": "state"}, "OFF"),
        ("tnsaxis:Unknown/Event", {"@Name": "state", "Value": ["on", "off"]}, "off"),
        # These only tell that something happened, so no value says that it did not.
        ("tns1:VideoSource/tnsaxis:Tampering", {"@Name": "t", "Value": "1"}, "0"),
        ("tnsaxis:Unknown/Event", {"@Name": "result", "Value": ["OK", "Failed"]}, "0"),
        ("tnsaxis:Unknown/Event", {"@Name": "state", "Value": [None, "0"]}, "0"),
        # The made event does not say which item its state is from, as others do.
        ("tnsaxis:Unknown/Event", {"@Name": "active", "Value": ["x", "0"]}, "0"),
        ("tnsaxis:Unknown/Event", {"@Name": "active", "Value": "x"}, "0"),
        ("tnsaxis:Unknown/Event", None, "0"),
    ],
)
def test_events_from_declarations_start_inactive(
    topic: str, item: dict | None, state: str
) -> None:
    """The declared values say what can be sent, not what the state is now."""
    declaration = EventInstance.decode(
        {
            "topic": topic,
            "data": {
                "MessageInstance": {
                    "SourceInstance": {
                        "SimpleItemInstance": {
                            "@Name": "token",
                            "Value": [{"@NiceName": "Relay 1", "#text": "3"}, "4"],
                        }
                    },
                    "DataInstance": {"SimpleItemInstance": item},
                }
            },
        }
    )
    events = declaration.to_events()
    assert [event.id for event in events] == ["3", "4"]
    assert {event.state for event in events} == {state}
    assert not any(event.is_tripped for event in events)


@pytest.mark.parametrize(
    "value",
    [
        {"@NiceName": "Call button", "#text": "0"},
        [{"@NiceName": "Input 1", "#text": "1"}, "2"],
    ],
)
def test_named_values_as_raw(value: object) -> None:
    """The raw form has named values as they were before the typed items."""
    raw = {"@Name": "port", "@NiceName": "Port", "@Type": "xsd:int", "Value": value}
    assert EventInstanceSimpleItem.from_raw(raw).as_raw() == raw


def test_event_instance_data_state() -> None:
    """The state is the active item, or else the first, and it may have no value."""
    first = EventInstanceSimpleItem(name="first", values=("1", "2"))
    active = EventInstanceSimpleItem(name="active", values=("0",))
    assert EventInstanceData(items=(first, active)).state_value == "0"
    assert EventInstanceData(items=(first,)).state_value == "1"
    assert EventInstanceData().state_value == ""


def test_event_instance_source_as_raw_multiple_items() -> None:
    """Source with multiple items should keep list shape for backward compatibility."""
    source = EventInstanceSource(
        items=(
            EventInstanceSimpleItem(name="sensor", values=("0",)),
            EventInstanceSimpleItem(name="channel", values=("1",)),
        )
    )

    assert source.as_raw() == [
        {"@Name": "sensor", "Value": "0"},
        {"@Name": "channel", "Value": "1"},
    ]


async def test_event_instances_empty_message_instance_xml(
    http_route_mock, event_instances
):
    """Empty MessageInstance XML nodes should not crash event instance parsing."""
    response = """<?xml version="1.0" encoding="UTF-8"?>
<SOAP-ENV:Envelope xmlns:SOAP-ENV="http://www.w3.org/2003/05/soap-envelope"
    xmlns:wstop="http://docs.oasis-open.org/wsn/t-1"
    xmlns:aev="http://www.axis.com/vapix/ws/event1"
    xmlns:tns1="http://www.onvif.org/ver10/topics"
    xmlns:tnsaxis="http://www.axis.com/2009/event/topics">
  <SOAP-ENV:Body>
    <aev:GetEventInstancesResponse>
      <wstop:TopicSet>
        <tns1:Configuration>
          <tnsaxis:Intercom>
            <Changed wstop:topic="true" aev:NiceName="Intercom Configuration changed">
              <aev:MessageInstance></aev:MessageInstance>
            </Changed>
          </tnsaxis:Intercom>
        </tns1:Configuration>
      </wstop:TopicSet>
    </aev:GetEventInstancesResponse>
  </SOAP-ENV:Body>
</SOAP-ENV:Envelope>
"""
    http_route_mock.post("/vapix/services").respond(
        text=response,
        headers={"Content-Type": "application/soap+xml; charset=utf-8"},
    )

    await event_instances.update()

    topic = "tns1:Configuration/tnsaxis:Intercom/Changed"
    assert topic in event_instances
    event = event_instances[topic]
    assert event.source == EventInstanceSource()
    assert event.data == EventInstanceData()
