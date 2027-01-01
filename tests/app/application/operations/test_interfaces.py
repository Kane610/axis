"""Test listing and reading device APIs, including the fallback to a full initialization."""

from dataclasses import asdict, replace
import json
from typing import TYPE_CHECKING, Any
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from axis.errors import (
    HttpError,
    RequestError,
    ResponseError,
    ServerError,
)
from axis.interfaces.device_configuration.device_configuration import (
    DeviceConfigurationDocumentation,
)
from axis.interfaces.device_configuration.device_configuration_handler import (
    DeviceConfigurationHandler,
)
from axis.interfaces.vapix import (
    InterfaceInspectionError,
    InterfaceState,
)
from axis.models.api_discovery import Api, ApiId, ApiStatus, ListApisRequest
from axis.models.basic_device_info import GetAllPropertiesRequest
from axis.models.light_control import GetLightInformationRequest

from tests.conftest import MockApiResponseSpec, bind_mock_api_request
from tests.helpers import configuration_catalog
from tests.response_fixtures import (
    API_DISCOVERY_RESPONSE,
    BASIC_DEVICE_INFO_RESPONSE,
    LIGHT_CONTROL_RESPONSE,
    MQTT_STATUS_RESPONSE,
)

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from app.application.records import DeviceRecord
    from axis.device import AxisDevice

    from tests.http_route_mock import HttpRouteMock, Route


@pytest.mark.parametrize(
    "operation", [operations.list_apis, operations.application_support]
)
async def test_api_routes_use_existing_handlers_without_probing(
    record: DeviceRecord, device: MagicMock, operation
) -> None:
    """Include actual handler bindings in both discovery paths without extra reads."""
    device.vapix.interfaces.return_value = {
        "basic_device_info": MagicMock(api_id=ApiId.BASIC_DEVICE_INFO),
        "applications": MagicMock(api_id=ApiId.APPLICATION),
        "mqtt": MagicMock(api_id=ApiId.MQTT_CLIENT),
        "port_cgi": MagicMock(api_id=None),
    }
    apis = [
        {"id": "basic-device-info", "name": "Basic Device Information"},
        {"id": "application", "name": "Application"},
        {"id": "mqtt-client", "name": "MQTT Client"},
        {"id": "custom-api", "name": "Custom API"},
    ]
    device.vapix.api_discovery.values.return_value = apis
    result = await operation(record)
    if operation is operations.application_support:
        result = result["apis"]
    assert result == [
        apis[0] | {"interface_name": "basic_device_info"},
        apis[1] | {"interface_name": "applications"},
        apis[2] | {"interface_name": "mqtt"},
        apis[3],
    ]
    device.vapix.inspect_interfaces.assert_not_awaited()
    device.vapix.initialize.assert_not_awaited()
    for handler in device.vapix.interfaces.return_value.values():
        handler.update.assert_not_called()


async def test_read_configuration_documentation(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Return all documents without discarding schema field names or opening settings."""
    docs = DeviceConfigurationDocumentation(
        api_id="mdnssd",
        major_version="v2",
        version="2.0.0",
        state="released",
        doc="# mDNS-SD",
        model='{"properties":{"password":{"data_type":"string"}}}',
        rest_openapi='{"openapi":"3.0.0"}',
    )
    handler = device.vapix.device_configuration
    handler.documentation = AsyncMock(return_value=docs)
    result = await operations.read_configuration_documentation(record, "mdnssd", "v2")
    assert result == asdict(docs)
    handler.documentation.assert_awaited_once_with("mdnssd", "v2")
    device.vapix.initialize.assert_not_awaited()

    handler.documentation.return_value = replace(docs, doc=record.config.password)
    with pytest.raises(OperationError, match="cannot be returned intact") as error:
        await operations.read_configuration_documentation(record, "mdnssd", "v2")
    assert error.value.kind == ErrorKind.RESPONSE


async def test_read_configuration_resource(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Preserve documentation and redact sensitive fields in REST responses."""
    resource = device.vapix.device_configuration.resource = AsyncMock(
        return_value='{"properties":{"password":{"type":"string"}}}'
    )
    docs = await operations.read_configuration_resource(record, "mdnssd", "v2", "model")
    assert docs == '{"properties":{"password":{"type":"string"}}}'
    resource.assert_awaited_once_with("mdnssd", "v2", "model")
    resource.return_value = json.dumps(
        {
            "data": {
                "enabled": True,
                "password": "hidden",
                "text": record.config.password,
            }
        }
    )
    result = await operations.read_configuration_resource(
        record, "mdnssd", "v2", "rest_api"
    )
    assert result == {"data": {"enabled": True, "text": "[redacted]"}}
    resource.return_value = record.config.password
    with pytest.raises(OperationError, match="cannot be returned intact"):
        await operations.read_configuration_resource(record, "mdnssd", "v2", "doc")
    resource.return_value = "not json"
    with pytest.raises(OperationError, match=r"Invalid.*REST"):
        await operations.read_configuration_resource(record, "mdnssd", "v2", "rest_api")
    resource.return_value = '{"status":"error"}'
    with pytest.raises(OperationError, match="REST read failed"):
        await operations.read_configuration_resource(record, "mdnssd", "v2", "rest_api")


async def test_list_interfaces(record: DeviceRecord, device: MagicMock) -> None:
    """Interface support comes directly from inspect_interfaces, not heuristics."""
    device.vapix.inspect_interfaces.return_value = {
        "light_control": InterfaceState(
            "light_control", "light-control", "1.0", False, True, True, True, True, 1
        )
    }
    assert await operations.list_interfaces(record) == [
        {
            "name": "light_control",
            "api_id": "light-control",
            "api_version": "1.0",
            "listed": False,
            "probe_attempted": True,
            "probe_succeeded": True,
            "supported": True,
            "initialized": True,
            "items": 1,
        }
    ]
    device.vapix.inspect_interfaces.assert_awaited_once_with(
        refresh_discovery=True, probe=True
    )


@pytest.mark.parametrize(
    ("cause", "detail"),
    [(ServerError(503), "HTTP 503"), (HttpError("private-device-data"), "HttpError")],
)
async def test_interface_failure_names_the_http_status(
    record: DeviceRecord, device: MagicMock, cause: HttpError, detail: str
) -> None:
    """Name the device's HTTP status rather than the exception class."""
    device.vapix.inspect_interfaces.side_effect = InterfaceInspectionError(
        "device_configuration", cause
    )
    with pytest.raises(OperationError) as raised:
        await operations.list_interfaces(record)
    assert str(raised.value) == (
        f"Could not inspect interface device_configuration ({detail})."
    )
    assert raised.value.kind == ErrorKind.RESPONSE
    assert "private-device-data" not in str(raised.value)


@pytest.mark.parametrize("decoder", [None, "PropertyParam.decode:210"])
async def test_interface_failure_identifies_probe_without_leaking_response(
    record: DeviceRecord, device: MagicMock, decoder: str | None
) -> None:
    """Report the failed handler and error type, but not device data."""
    error = InterfaceInspectionError("light_control", KeyError("private-device-data"))
    error.decoder = decoder
    device.vapix.inspect_interfaces.side_effect = error
    with pytest.raises(OperationError) as raised:
        await operations.list_interfaces(record)
    detail = f"KeyError in {decoder}" if decoder else "KeyError"
    assert str(raised.value) == f"Could not inspect interface light_control ({detail})."
    assert raised.value.kind == ErrorKind.OPERATION
    assert "private-device-data" not in str(raised.value)


@pytest.mark.parametrize(
    ("operation", "handler"),
    [
        (operations.list_apis, "api_discovery"),
        (operations.parameters, "params"),
        (operations.list_events, "event_instances"),
    ],
)
async def test_failed_read_is_error(
    record: DeviceRecord,
    device: MagicMock,
    operation: Callable[[DeviceRecord], Awaitable[object]],
    handler: str,
) -> None:
    """Permission or support failures are never silently converted to empty data."""
    getattr(device.vapix, handler).update.return_value = False
    with pytest.raises(operations.OperationError, match="unavailable"):
        await operation(record)


async def test_malformed_list_row(record: DeviceRecord, device: MagicMock) -> None:
    """List row shape guards reject scalar responses."""
    device.vapix.api_discovery.values.return_value = ["unexpected"]
    with pytest.raises(operations.OperationError, match="Unexpected device response"):
        await operations.list_apis(record)


@pytest.mark.parametrize("initialized", [True, False])
async def test_read_interface_uses_registered_handlers(
    record: DeviceRecord, device: MagicMock, initialized: bool
) -> None:
    """Read preserves initialization architecture and supports nested dot paths."""
    handler = MagicMock(initialized=initialized)
    handler.update = AsyncMock(return_value=True)
    handler.items.return_value = {
        "0": {"rows": [{"enabled": True, "password": "hidden"}]}
    }.items()
    device.vapix.interfaces.return_value = {"mqtt": handler}
    assert (
        await operations.read_interface(record, "mqtt", ".0..rows.0.enabled.") is True
    )
    device.vapix.initialize.assert_not_awaited()
    assert handler.update.await_count == (0 if initialized else 1)
    assert await operations.read_interface(record, "mqtt") == {
        "0": {"rows": [{"enabled": True}]}
    }


@pytest.mark.parametrize(
    "unprepared",
    ["no discovery", "not listed", "no device info", "device info error"],
)
async def test_read_interface_falls_back_to_full_initialization(
    record: DeviceRecord, device: MagicMock, unprepared: str
) -> None:
    """Without discovery or Basic Device Information, initialize as before."""
    vapix = device.vapix
    if unprepared == "no discovery":
        vapix.api_discovery.update.return_value = False
    elif unprepared == "not listed":
        vapix.basic_device_info.listed_in_api_discovery = False
    elif unprepared == "no device info":
        vapix.basic_device_info.update.return_value = False
    else:
        vapix.basic_device_info.update.side_effect = ResponseError("failed")
    handler = MagicMock(initialized=False)
    handler.update = AsyncMock(return_value=True)
    handler.items.return_value = {"0": {"enabled": True}}.items()
    vapix.interfaces.return_value = {"mqtt": handler}
    assert await operations.read_interface(record, "mqtt") == {"0": {"enabled": True}}
    vapix.initialize.assert_awaited_once()
    handler.update.assert_awaited_once()


@pytest.mark.parametrize("initialized_by_startup", [True, False])
async def test_read_interface_retries_after_full_initialization(
    record: DeviceRecord, device: MagicMock, initialized_by_startup: bool
) -> None:
    """A handler read that fails after the narrow start is retried once initialized."""
    handler = MagicMock(initialized=False)
    handler.update = AsyncMock(side_effect=[False, True])
    handler.items.return_value = {"0": {"enabled": True}}.items()

    async def initialize() -> None:
        handler.initialized = initialized_by_startup
        handler.__len__.return_value = int(initialized_by_startup)

    device.vapix.initialize = AsyncMock(side_effect=initialize)
    device.vapix.interfaces.return_value = {"mqtt": handler}
    assert await operations.read_interface(record, "mqtt") == {"0": {"enabled": True}}
    device.vapix.initialize.assert_awaited_once()
    assert handler.update.await_count == (1 if initialized_by_startup else 2)


async def test_read_interface_retries_after_handler_error(
    record: DeviceRecord, device: MagicMock
) -> None:
    """A device error from the narrow handler read falls back to full initialization."""
    handler = MagicMock(initialized=False)
    handler.update = AsyncMock(side_effect=[ResponseError("partial"), True])
    handler.items.return_value = {}.items()
    device.vapix.interfaces.return_value = {"mqtt": handler}
    assert await operations.read_interface(record, "mqtt") == {}
    device.vapix.initialize.assert_awaited_once()


@pytest.mark.parametrize("stage", ["discovery", "handler"])
async def test_read_interface_connection_errors_skip_fallback(
    record: DeviceRecord, device: MagicMock, stage: str
) -> None:
    """Connection errors are reported at once instead of repeated by initialization."""
    handler = MagicMock(initialized=False)
    handler.update = AsyncMock(return_value=True)
    failing = device.vapix.api_discovery if stage == "discovery" else handler
    failing.update = AsyncMock(side_effect=RequestError("timeout"))
    device.vapix.interfaces.return_value = {"mqtt": handler}
    with pytest.raises(OperationError):
        await operations.read_interface(record, "mqtt")
    device.vapix.initialize.assert_not_awaited()


@pytest.mark.parametrize(("product", "companion"), [("Companion", True), ("M1", False)])
async def test_read_interface_detects_companion_devices(
    record: DeviceRecord, device: MagicMock, product: str, companion: bool
) -> None:
    """The narrow start marks companion devices, as full initialization does."""
    device.vapix.product_full_name = f"AXIS {product} Camera"
    device.config.is_companion = False
    handler = MagicMock(initialized=True)
    handler.items.return_value = {}.items()
    device.vapix.interfaces.return_value = {"mqtt": handler}
    await operations.read_interface(record, "mqtt")
    assert device.config.is_companion is companion


@pytest.mark.parametrize("prepared", [True, False])
async def test_read_configuration_interface_prepares_narrowly(
    record: DeviceRecord, device: MagicMock, prepared: bool
) -> None:
    """Configuration handlers refresh after the narrow start or full initialization."""
    device.vapix.api_discovery.update.return_value = prepared
    handler = MagicMock(spec=DeviceConfigurationHandler)
    handler.refresh = AsyncMock()
    handler.items.return_value = {"0": {"enabled": True}}.items()
    device.vapix.interfaces.return_value = {"device_configuration.mdnssd": handler}
    assert await operations.read_interface(record, "device_configuration.mdnssd") == {
        "0": {"enabled": True}
    }
    assert device.vapix.initialize.await_count == (0 if prepared else 1)
    handler.refresh.assert_awaited_once()


async def test_read_interface_sends_only_the_requests_it_needs(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    mock_api_request: Any,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """One interface read sends discovery, device information, and its own request."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    for request, payload in (
        (ListApisRequest, API_DISCOVERY_RESPONSE),
        (GetAllPropertiesRequest, BASIC_DEVICE_INFO_RESPONSE),
        (GetLightInformationRequest, LIGHT_CONTROL_RESPONSE),
    ):
        bind_mock_api_request(mock_api_request, request)(
            response=MockApiResponseSpec(json=payload)
        )
    sent = AsyncMock(wraps=axis_device.vapix._perform_request)
    monkeypatch.setattr(axis_device.vapix, "_perform_request", sent)
    result = await operations.read_interface(record, "light_control")
    assert isinstance(result, dict)
    assert result
    assert len(http_route_mock.calls) == sent.await_count == 3


async def test_read_device_configuration_interface(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Read the real configuration handler through the shared operation."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    axis_device.vapix.initialize = AsyncMock()
    http_route_mock.get("/config/discover/apis").respond(json=configuration_catalog())
    http_route_mock.get("/config/rest/basic-device-info/v2").respond(
        json={"status": "success", "data": {"allowAnonymous": True}}
    )
    name = "device_configuration.basic_device_info"
    assert await operations.read_interface(record, name) == {
        "0": {"id": "0", "allow_anonymous": True}
    }
    assert await operations.read_interface(record, name, "0.allow_anonymous") is True


async def test_read_mdnssd_configuration_interface(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Expose the mDNS-SD settings through the same shared read operation."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    axis_device.vapix.initialize = AsyncMock()
    root = "/config/rest/mdnssd/v2"
    http_route_mock.get("/config/discover/apis").respond(
        json={
            "mdnssd": {
                "v2": {"rest_api": root, "state": "released", "version": "2.0.0"}
            }
        }
    )
    http_route_mock.get(root).respond(
        json={"status": "success", "data": {"enabled": True, "friendlyName": "Camera"}}
    )
    assert await operations.read_interface(record, "device_configuration.mdnssd") == {
        "0": {"id": "0", "enabled": True, "friendly_name": "Camera"}
    }


def mqtt_routes(http_route_mock: HttpRouteMock) -> Route:
    """Serve discovery, device information, and MQTT settings with broker login."""
    http_route_mock.post("/axis-cgi/apidiscovery.cgi").respond(
        json=API_DISCOVERY_RESPONSE
    )
    http_route_mock.post("/axis-cgi/basicdeviceinfo.cgi").respond(
        json=BASIC_DEVICE_INFO_RESPONSE
    )
    data = MQTT_STATUS_RESPONSE["data"]
    login = {"username": "broker-user", "password": "broker-secret"}
    http_route_mock.post("/axis-cgi/mqtt/client.cgi").respond(
        json={
            **MQTT_STATUS_RESPONSE,
            "data": {**data, "config": {**data["config"], **login}},
        }
    )
    return http_route_mock.post("/axis-cgi/mqtt/event.cgi").respond(
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "getEventPublicationConfig",
            "data": {
                "eventPublicationConfig": {
                    "topicPrefix": "default",
                    "customTopicPrefix": "",
                    "appendEventTopic": True,
                    "includeTopicNamespaces": True,
                    "includeSerialNumberInPayload": False,
                    "eventFilterList": [{"topicFilter": "//."}],
                }
            },
        }
    )


@pytest.mark.parametrize("prepared", [True, False])
async def test_read_mqtt_interface(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
    prepared: bool,
) -> None:
    """Show broker settings, status, and published events, without broker login."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    axis_device.vapix.initialize = AsyncMock()
    mqtt_routes(http_route_mock)
    if not prepared:
        http_route_mock.post("/axis-cgi/basicdeviceinfo.cgi").respond(status_code=404)
    result = await operations.read_interface(record, "mqtt")
    assert isinstance(result, dict)
    assert result["client"]["server"]["host"] == "192.168.0.90"
    assert result["status"] == {"connection_status": "connected", "state": "active"}
    assert result["event_publication"]["event_filter_list"][0]["topic_filter"] == "//."
    assert "broker-" not in str(result)
    assert len(http_route_mock.calls) == 4
    assert axis_device.vapix.initialize.await_count == (0 if prepared else 1)


async def test_read_mqtt_interface_path_and_permission_error(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """A path selects one value, and a refused read names the missing permission."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    events = mqtt_routes(http_route_mock)
    assert await operations.read_interface(record, "mqtt", "status.state") == "active"
    events.respond(status_code=403)
    with pytest.raises(OperationError) as err:
        await operations.read_interface(record, "mqtt")
    assert err.value.kind == ErrorKind.PERMISSION


@pytest.mark.parametrize(
    ("name", "path"),
    [
        ("mqtt", "/axis-cgi/mqtt/client.cgi"),
        ("light_control", "/axis-cgi/lightcontrol.cgi"),
    ],
)
@pytest.mark.parametrize(
    ("message", "shown"),
    [
        ("API version not supported.", "API version not supported"),
        ("Bad login very-secret-value\x1b", "Bad login [redacted]"),
        ("", "no reason given"),
    ],
)
async def test_read_interface_shows_the_error_the_device_reports(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
    name: str,
    path: str,
    message: str,
    shown: str,
) -> None:
    """Give the device's reason instead of an empty result or a vague failure."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    axis_device.vapix.initialize = AsyncMock()
    mqtt_routes(http_route_mock)
    http_route_mock.post(path).respond(
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "any",
            "error": {"code": 2100, "message": message},
        }
    )
    with pytest.raises(OperationError) as err:
        await operations.read_interface(record, name)
    assert str(err.value) == f"The device reported an error: {shown} (code 2100)."
    assert err.value.kind == ErrorKind.OPERATION
    assert err.value.device_code == 2100
    axis_device.vapix.initialize.assert_not_awaited()
    assert axis_device.vapix.raise_api_errors is False


async def test_reported_error_is_shown_after_full_initialization(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Initialization sees an empty API, so the read asks again for the reason."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    mqtt_routes(http_route_mock)
    http_route_mock.post("/axis-cgi/basicdeviceinfo.cgi").respond(status_code=404)
    http_route_mock.post("/axis-cgi/lightcontrol.cgi").respond(
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "getLightInformation",
            "error": {"code": 1005, "message": "No light hardware found"},
        }
    )
    light_control = axis_device.vapix.light_control
    axis_device.vapix.initialize = AsyncMock(side_effect=light_control.update)
    with pytest.raises(OperationError, match="No light hardware found"):
        await operations.read_interface(record, "light_control")


async def test_initialization_ignores_reported_errors(
    axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Outside a requested read, an API that reports an error is simply empty."""
    http_route_mock.post("/axis-cgi/apidiscovery.cgi").respond(
        json=API_DISCOVERY_RESPONSE
    )
    http_route_mock.post("/axis-cgi/lightcontrol.cgi").respond(
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "getLightInformation",
            "error": {"code": 1005, "message": "No light hardware found"},
        }
    )
    await axis_device.vapix.api_discovery.update()
    assert await axis_device.vapix.light_control.update() is True
    assert len(axis_device.vapix.light_control) == 0


def test_configuration_handler_does_not_replace_cgi_api_binding(
    axis_device: AxisDevice,
) -> None:
    """The CGI discovery API keeps its existing Basic Device Info destination."""
    axis_device.vapix.api_discovery.update_items(
        {
            ApiId.BASIC_DEVICE_INFO: Api(
                id=ApiId.BASIC_DEVICE_INFO,
                name="Basic Device Info",
                version="1.0",
                status=ApiStatus.OFFICIAL,
                doc_link="",
            )
        }
    )
    row = operations.interfaces._api_rows(axis_device)[0]
    assert row["interface_name"] == "basic_device_info"


@pytest.mark.parametrize(
    ("failure_path", "status", "kind"),
    [
        ("discovery", 401, ErrorKind.AUTHENTICATION),
        ("discovery", 403, ErrorKind.PERMISSION),
        ("discovery", 404, ErrorKind.UNSUPPORTED),
        ("endpoint", 401, ErrorKind.AUTHENTICATION),
        ("endpoint", 403, ErrorKind.PERMISSION),
        ("endpoint", 404, ErrorKind.UNSUPPORTED),
    ],
)
async def test_configuration_read_surfaces_device_errors(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
    failure_path: str,
    status: int,
    kind: ErrorKind,
) -> None:
    """Failed configuration reads propagate errors rather than cached data."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    axis_device.vapix.initialize = AsyncMock()
    discovery = http_route_mock.get("/config/discover/apis").respond(
        json=configuration_catalog()
    )
    endpoint = http_route_mock.get("/config/rest/basic-device-info/v2").respond(
        json={"status": "success", "data": {"allowAnonymous": True}}
    )
    name = "device_configuration.basic_device_info"
    await operations.read_interface(record, name)
    if failure_path == "discovery":
        discovery.respond(status_code=status)
        axis_device.vapix.device_configuration.discovery_fresh = False
    else:
        endpoint.respond(status_code=status)
    with pytest.raises(OperationError) as err:
        await operations.read_interface(record, name)
    assert err.value.kind == kind


@pytest.mark.parametrize("name", ["initialize", "request", "__dict__", "unknown"])
async def test_interface_whitelist(
    record: DeviceRecord, device: MagicMock, name: str
) -> None:
    """Arbitrary VAPIX methods and private attributes cannot be invoked."""
    device.vapix.interfaces.return_value = {}
    with pytest.raises(operations.OperationError, match="Unknown device interface"):
        await operations.read_interface(record, name)
    device.vapix.initialize.assert_not_awaited()


async def test_interface_unavailable(record: DeviceRecord, device: MagicMock) -> None:
    """A failed targeted update is surfaced rather than reported as empty data."""
    handler = MagicMock(initialized=False)
    handler.update = AsyncMock(return_value=False)
    device.vapix.interfaces.return_value = {"mqtt": handler}
    with pytest.raises(operations.OperationError, match="interface is unavailable"):
        await operations.read_interface(record, "mqtt")


@pytest.mark.parametrize(
    ("path", "message"),
    [
        ("missing", "does not exist"),
        ("0.rows.3", "does not exist"),
        ("0.rows.-1", "does not exist"),
        ("0.rows.x", "does not exist"),
        ("0.rows.0.enabled.field", "cannot be traversed"),
        ("0.password", "does not exist"),
    ],
)
async def test_interface_path_guards(
    record: DeviceRecord, device: MagicMock, path: str, message: str
) -> None:
    """Traversal handles missing keys, invalid indexes, and non-container roots."""
    handler = MagicMock(initialized=True)
    handler.items.return_value = {
        "0": {"rows": [{"enabled": True}], "password": "hidden"}
    }.items()
    device.vapix.interfaces.return_value = {"mqtt": handler}
    with pytest.raises(operations.OperationError, match=message):
        await operations.read_interface(record, "mqtt", path)


async def test_probe_json_api_returns_the_reply_as_it_is(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """A probe sends one JSON read and keeps every field, hiding only the password."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    reply = {
        "apiVersion": "1.0",
        "context": "axis-probe",
        "method": "getCapabilities",
        "data": {"user": "admin", "note": "very-secret-value", "config": [1]},
    }
    route = http_route_mock.post("/axis-cgi/siren_and_light.cgi").respond(json=reply)
    result = await operations.probe_json_api(
        record,
        "/axis-cgi/siren_and_light.cgi",
        "getCapabilities",
        "1.1",
        {"light": True},
    )
    assert result == {
        **reply,
        "data": {"user": "admin", "note": "[redacted]", "config": [1]},
    }
    assert route.call_count == 1
    request = route.calls.last.request
    assert request.headers["Content-Type"] == "application/json"
    assert json.loads(request.content) == {
        "apiVersion": "1.1",
        "context": "axis-probe",
        "method": "getCapabilities",
        "params": {"light": True},
    }


async def test_probe_json_api_returns_reported_errors(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """An error the device reports is the answer to show, not a failure."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    reply = {"apiVersion": "1.0", "error": {"code": 2100, "message": "Unsupported"}}
    route = http_route_mock.post("/axis-cgi/siren_and_light.cgi").respond(json=reply)
    result = await operations.probe_json_api(
        record, "/axis-cgi/siren_and_light.cgi", "getSupportedVersions"
    )
    assert result == reply
    assert json.loads(route.calls.last.request.content) == {
        "apiVersion": "1.0",
        "context": "axis-probe",
        "method": "getSupportedVersions",
    }


@pytest.mark.parametrize(
    ("reply", "kind"),
    [
        ({"content": b"<html>"}, ErrorKind.RESPONSE),
        ({"status_code": 404}, ErrorKind.UNSUPPORTED),
    ],
)
async def test_probe_json_api_failures(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
    reply: dict[str, Any],
    kind: ErrorKind,
) -> None:
    """A reply that is not JSON, or a missing CGI, is reported as a failure."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    http_route_mock.post("/axis-cgi/missing.cgi").respond(**reply)
    with pytest.raises(OperationError) as err:
        await operations.probe_json_api(record, "/axis-cgi/missing.cgi", "getStatus")
    assert err.value.kind == kind


@pytest.mark.parametrize(
    ("path", "method", "version", "params", "message"),
    [
        ("/axis-cgi/../x.cgi", "getStatus", "1.0", None, "device CGI"),
        ("http://other/axis-cgi/x.cgi", "getStatus", "1.0", None, "device CGI"),
        ("/axis-cgi/x.cgi?a=1", "getStatus", "1.0", None, "device CGI"),
        ("/local/app/x.cgi", "getStatus", "1.0", None, "device CGI"),
        ("/axis-cgi/x.cgi", "start", "1.0", None, "start with get"),
        ("/axis-cgi/x.cgi", "setMaintenanceMode", "1.0", None, "start with get"),
        ("/axis-cgi/x.cgi", "get", "1.0", None, "start with get"),
        ("/axis-cgi/x.cgi", "getStatus", "one", None, "look like 1.0"),
        ("/axis-cgi/x.cgi", "getStatus", "1.0", [1], "JSON object"),
    ],
)
async def test_probe_json_api_refuses_before_sending(
    record: DeviceRecord,
    http_route_mock: HttpRouteMock,
    path: str,
    method: str,
    version: str,
    params: object,
    message: str,
) -> None:
    """Only reads on the device's own CGI paths are sent; nothing else reaches it."""
    with pytest.raises(OperationError, match=message) as err:
        await operations.probe_json_api(record, path, method, version, params)
    assert err.value.kind == ErrorKind.VALIDATION
    assert not http_route_mock.calls
