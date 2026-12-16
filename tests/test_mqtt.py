"""Test MQTT client requests, event publication settings, and message decoding.

pytest --cov-report term-missing --cov=axis.mqtt tests/test_mqtt.py
"""

from __future__ import annotations

import json
from typing import TYPE_CHECKING
from unittest.mock import MagicMock

import pytest

from axis.models.api_discovery import Api, ApiId, ApiStatus
from axis.models.mqtt import (
    ClientConfig,
    ClientConnectionState,
    ConfigureClientRequest,
    ConfigureEventPublicationRequest,
    Message,
    Server,
    ServerProtocol,
    Ssl,
    mqtt_json_to_event,
)

from tests.conftest import MockApiResponseSpec, bind_mock_api_request

if TYPE_CHECKING:
    from axis.device import AxisDevice
    from axis.interfaces.mqtt import MqttClientHandler


@pytest.fixture
def mqtt_client(axis_device: AxisDevice) -> MqttClientHandler:
    """Return the MQTT handler with API discovery set to version 1.0."""
    axis_device.vapix.api_discovery = api_discovery_mock = MagicMock()
    api_discovery_mock.__getitem__().version = "1.0"
    return axis_device.vapix.mqtt


@pytest.fixture
def mock_mqtt_client_request(mock_api_request):
    """Register MQTT client route mocks via ApiRequest classes."""
    bound_request = bind_mock_api_request(mock_api_request, ConfigureClientRequest)

    def _register(json_data):
        return bound_request(response=MockApiResponseSpec(json=json_data))

    return _register


@pytest.fixture
def mock_mqtt_event_request(mock_api_request):
    """Register MQTT event route mocks via ApiRequest classes."""
    bound_request = bind_mock_api_request(
        mock_api_request,
        ConfigureEventPublicationRequest,
    )

    def _register(json_data):
        return bound_request(response=MockApiResponseSpec(json=json_data))

    return _register


async def test_client_config_simple(
    mock_mqtt_client_request, mock_mqtt_event_request, mqtt_client: MqttClientHandler
):
    """Serialize a client configuration with only the required server address."""
    route = mock_mqtt_client_request({})

    client_config = ClientConfig(Server("192.168.0.1"))

    await mqtt_client.configure_client(client_config)

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/mqtt/client.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "method": "configureClient",
        "apiVersion": "1.0",
        "context": "Axis library",
        "params": {
            "server": {"host": "192.168.0.1", "protocol": "tcp"},
        },
    }


async def test_client_config_advanced(
    mock_mqtt_client_request, mock_mqtt_event_request, mqtt_client: MqttClientHandler
):
    """Serialize server, TLS, credentials, lifecycle, and message settings."""
    route = mock_mqtt_client_request({})

    client_config = ClientConfig(
        Server(
            "192.168.0.1",
            protocol=ServerProtocol.WS,
            alpn_protocol="alpn",
            basepath="base",
            port=1883,
        ),
        last_will_testament=Message(
            use_default=False,
            topic="LWT/client_1",
            message="client_1 LWT",
            retain=True,
            qos=1,
        ),
        connect_message=Message(
            use_default=False,
            topic="connected/client_1",
            message="client_1 connected",
            retain=False,
            qos=1,
        ),
        disconnect_message=Message(
            use_default=False,
            topic="disconnected/client_1",
            message="client_1 disconnected",
            retain=False,
            qos=1,
        ),
        ssl=Ssl(
            validate_server_cert=True,
            ca_cert_id="CA ID",
            client_cert_id="Client ID",
        ),
        activate_on_reboot=False,
        username="root",
        password="pass",
        client_id="client_1",
        keep_alive_interval=90,
        connect_timeout=90,
        clean_session=False,
        auto_reconnect=False,
    )

    await mqtt_client.configure_client(client_config)

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/mqtt/client.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "method": "configureClient",
        "apiVersion": "1.0",
        "context": "Axis library",
        "params": {
            "server": {
                "host": "192.168.0.1",
                "port": 1883,
                "protocol": "ws",
                "alpnProtocol": "alpn",
                "basepath": "base",
            },
            "lastWillTestament": {
                "useDefault": False,
                "topic": "LWT/client_1",
                "message": "client_1 LWT",
                "retain": True,
                "qos": 1,
            },
            "connectMessage": {
                "useDefault": False,
                "topic": "connected/client_1",
                "message": "client_1 connected",
                "retain": False,
                "qos": 1,
            },
            "disconnectMessage": {
                "useDefault": False,
                "topic": "disconnected/client_1",
                "message": "client_1 disconnected",
                "retain": False,
                "qos": 1,
            },
            "ssl": {
                "validateServerCert": True,
                "CACertID": "CA ID",
                "clientCertID": "Client ID",
            },
            "activateOnReboot": False,
            "clientId": "client_1",
            "keepAliveInterval": 90,
            "connectTimeout": 90,
            "cleanSession": False,
            "autoReconnect": False,
            "username": "root",
            "password": "pass",
        },
    }


async def test_activate_client(
    mock_mqtt_client_request, mock_mqtt_event_request, mqtt_client: MqttClientHandler
):
    """Send the request that activates the MQTT client."""
    route = mock_mqtt_client_request({})

    await mqtt_client.activate()

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/mqtt/client.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "apiVersion": "1.0",
        "context": "Axis library",
        "method": "activateClient",
    }


async def test_deactivate_client(
    mock_mqtt_client_request, mock_mqtt_event_request, mqtt_client: MqttClientHandler
):
    """Send the request that deactivates the MQTT client."""
    route = mock_mqtt_client_request({})

    await mqtt_client.deactivate()

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/mqtt/client.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "apiVersion": "1.0",
        "context": "Axis library",
        "method": "deactivateClient",
    }


async def test_get_client_status(
    mock_mqtt_client_request, mock_mqtt_event_request, mqtt_client: MqttClientHandler
):
    """Return active and connection state from the MQTT client status response."""
    route = mock_mqtt_client_request(
        GET_CLIENT_STATUS_RESPONSE,
    )

    client_status = await mqtt_client.get_client_status()

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/mqtt/client.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "apiVersion": "1.0",
        "context": "Axis library",
        "method": "getClientStatus",
    }

    assert client_status.status.active is True
    assert client_status.status.connected is False


async def test_get_event_publication_config_small(
    mock_mqtt_client_request, mock_mqtt_event_request, mqtt_client: MqttClientHandler
):
    """Decode event publication options and filter entries from the response."""
    route = mock_mqtt_event_request(
        {
            "apiVersion": "1.0",
            "context": "Axis lib",
            "method": "getEventPublicationConfig",
            "data": {
                "eventPublicationConfig": {
                    "topicPrefix": "default",
                    "customTopicPrefix": "",
                    "appendEventTopic": True,
                    "includeTopicNamespaces": True,
                    "includeSerialNumberInPayload": False,
                    "eventFilterList": [
                        {"topicFilter": "//.", "qos": 0, "retain": "none"}
                    ],
                }
            },
        },
    )

    response = await mqtt_client.get_event_publication_config()

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/mqtt/event.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "apiVersion": "1.0",
        "context": "Axis library",
        "method": "getEventPublicationConfig",
    }

    assert response.topic_prefix == "default"
    assert response.custom_topic_prefix == ""
    assert response.append_event_topic is True
    assert response.include_topic_namespaces is True
    assert response.include_serial_number_in_payload is False
    assert response.event_filter_list[0].topic_filter == "//."
    assert response.event_filter_list[0].qos == 0
    assert response.event_filter_list[0].retain == "none"

    assert response.to_dict() == {
        "topicPrefix": "default",
        "customTopicPrefix": "",
        "appendEventTopic": True,
        "includeTopicNamespaces": True,
        "includeSerialNumberInPayload": False,
        "eventFilterList": [{"topicFilter": "//.", "qos": 0, "retain": "none"}],
    }


@pytest.mark.parametrize(("bridge", "expected"), [("1.2", "1.2"), (None, "1.0")])
async def test_event_requests_use_event_bridge_version(
    axis_device: AxisDevice,
    mock_mqtt_event_request,
    bridge: str | None,
    expected: str,
) -> None:
    """Event requests use the event bridge's version, not the MQTT client's."""
    versions = {ApiId.MQTT_CLIENT: "1.6", ApiId.EVENT_MQTT_BRIDGE: bridge}
    axis_device.vapix.api_discovery.update_items(
        {
            api_id: Api(
                id=api_id,
                name="",
                version=version,
                status=ApiStatus.OFFICIAL,
                doc_link="",
            )
            for api_id, version in versions.items()
            if version is not None
        }
    )
    mqtt = axis_device.vapix.mqtt
    route = mock_mqtt_event_request(
        {
            "apiVersion": "1.2",
            "context": "",
            "method": "getEventPublicationConfig",
            "data": {
                "eventPublicationConfig": {
                    "topicPrefix": "default",
                    "customTopicPrefix": "",
                    "appendEventTopic": True,
                    "includeTopicNamespaces": True,
                    "includeSerialNumberInPayload": False,
                    "eventFilterList": [],
                }
            },
        }
    )
    assert mqtt.api_version == "1.6"
    await mqtt.get_event_publication_config()
    await mqtt.configure_event_publication()
    assert [json.loads(call.request.content)["apiVersion"] for call in route.calls] == [
        expected,
        expected,
    ]


async def test_configure_event_publication_all_topics(
    mock_mqtt_client_request, mock_mqtt_event_request, mqtt_client: MqttClientHandler
):
    """Subscribe to all event topics when no topic list is provided."""
    route = mock_mqtt_event_request({})

    await mqtt_client.configure_event_publication()

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/mqtt/event.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "apiVersion": "1.0",
        "context": "Axis library",
        "method": "configureEventPublication",
        "params": {"eventFilterList": [{"topicFilter": "//."}]},
    }


async def test_configure_event_publication_specific_topics(
    mock_mqtt_client_request,
    mock_mqtt_event_request,
    mqtt_client: MqttClientHandler,
):
    """Send each requested topic filter when configuring event publication."""
    route = mock_mqtt_event_request({})

    topics = [
        "onvif:Device/axis:IO/VirtualPort",
        "onvif:Device/axis:Status/SystemReady",
        "axis:Storage//.",
    ]
    await mqtt_client.configure_event_publication(topics)

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/mqtt/event.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "apiVersion": "1.0",
        "context": "Axis library",
        "method": "configureEventPublication",
        "params": {
            "eventFilterList": [
                {"topicFilter": "onvif:Device/axis:IO/VirtualPort"},
                {"topicFilter": "onvif:Device/axis:Status/SystemReady"},
                {"topicFilter": "axis:Storage//."},
            ]
        },
    }


async def test_convert_json_to_event():
    """Verify conversion from json to event."""
    event = mqtt_json_to_event(
        b'{"timestamp": 1590045190230, "topic": "onvif:Device/axis:Sensor/PIR", "message": {"source": {"sensor": "0"}, "key": {}, "data": {"state": "0"}}}'
    )

    assert event == {
        "topic": "tns1:Device/tnsaxis:Sensor/PIR",
        "source": "sensor",
        "source_idx": "0",
        "type": "state",
        "value": "0",
        "values": {"state": "0"},
    }


async def test_convert_json_to_event_prefers_active_value() -> None:
    """Verify conversion prefers binary active state when available."""
    event = mqtt_json_to_event(
        b'{"topic": "onvif:CameraApplicationPlatform/axis:ObjectAnalytics/Device1Scenario1", "message": {"source": {"device": "1"}, "data": {"classTypes": "human", "active": "0"}}}'
    )

    assert event == {
        "topic": "tns1:CameraApplicationPlatform/tnsaxis:ObjectAnalytics/Device1Scenario1",
        "source": "device",
        "source_idx": "1",
        "type": "active",
        "value": "0",
        "values": {"classTypes": "human", "active": "0"},
    }


def test_convert_json_to_event_with_several_values() -> None:
    """Verify conversion keeps all data values and prefers the source item."""
    event = mqtt_json_to_event(
        b'{"topic": "axis:AirQualityMonitor/Metadata", "message": {"source": {"sensor_name": "D6310"}, "data": {"Temperature": "21.08", "CO2": "501"}}}'
    )
    assert event["source_idx"] == "D6310"
    assert event["values"] == {"Temperature": "21.08", "CO2": "501"}

    event = mqtt_json_to_event(
        b'{"topic": "axis:AirQualityMonitor/Alarm", "message": {"source": {"sensor_name": "D6310", "source": "CO2"}, "data": {"active": "1"}}}'
    )
    assert event["source"] == "source"
    assert event["source_idx"] == "CO2"


def test_mqtt_json_to_event_missing_keys(caplog):
    """Fill missing MQTT topic or message fields with empty values during decoding."""
    # Missing 'topic'
    msg = b'{"message": {"source": {"sensor": "0"}, "data": {"state": "0"}}}'
    result = mqtt_json_to_event(msg)
    assert result == {
        "topic": "",
        "source": "sensor",
        "source_idx": "0",
        "type": "state",
        "value": "0",
        "values": {"state": "0"},
    }

    # Missing 'message' now returns dict with empty values
    msg = b'{"topic": "onvif:Device/axis:Sensor/PIR"}'
    result = mqtt_json_to_event(msg)
    assert result == {
        "topic": "tns1:Device/tnsaxis:Sensor/PIR",
        "source": "",
        "source_idx": "",
        "type": "",
        "value": "",
        "values": {},
    }

    # 'message' not a dict
    msg = b'{"topic": "onvif:Device/axis:Sensor/PIR", "message": 123}'
    result = mqtt_json_to_event(msg)
    assert result == {
        "topic": "tns1:Device/tnsaxis:Sensor/PIR",
        "source": "",
        "source_idx": "",
        "type": "",
        "value": "",
        "values": {},
    }


GET_CLIENT_STATUS_RESPONSE = {
    "apiVersion": "1.0",
    "context": "some context",
    "method": "getClientStatus",
    "data": {
        "status": {"state": "active", "connectionStatus": "Connected"},
        "config": {
            "activateOnReboot": True,
            "server": {"protocol": "tcp", "host": "192.168.0.90", "port": 1883},
            "clientId": "client_1",
            "keepAliveInterval": 60,
            "connectTimeout": 60,
            "cleanSession": True,
            "autoReconnect": True,
            "lastWillTestament": {
                "useDefault": False,
                "topic": "LWT/client_1",
                "message": "client_1 LWT",
                "retain": True,
                "qos": 1,
            },
            "connectMessage": {
                "useDefault": False,
                "topic": "connected/client_1",
                "message": "client_1 connected",
                "retain": False,
                "qos": 1,
            },
            "disconnectMessage": {
                "useDefault": False,
                "topic": "disconnected/client_1",
                "message": "client_1 disconnected",
                "retain": False,
                "qos": 1,
            },
            "ssl": {"validateServerCert": False},
        },
    },
}


def test_client_connection_state_missing():
    """Map unrecognized connection-state strings to DISCONNECTED."""
    result = ClientConnectionState._missing_("unknown_state")
    assert result == ClientConnectionState.DISCONNECTED

    result = ClientConnectionState._missing_("not connected")
    assert result == ClientConnectionState.DISCONNECTED
