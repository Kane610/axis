"""Test VAPIX handler registration, initialization, and request behavior.

pytest --cov-report term-missing --cov=axis.vapix tests/test_vapix.py
"""

from copy import deepcopy
import logging
import subprocess
import sys
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import aiohttp
import orjson
import pytest

from axis.errors import (
    ApiError,
    AxisException,
    Forbidden,
    HttpError,
    LoginRequired,
    MethodNotAllowed,
    PathNotFound,
    RequestError,
    ResponseError,
    ServerError,
    Unauthorized,
)
from axis.interfaces.api_handler import ApiHandler, HandlerGroup
from axis.interfaces.vapix import InterfaceInspectionError, _redact_body
from axis.models.api import BytesResponse, raise_reported_error
from axis.models.api_discovery import ApiId, ListApisRequest
from axis.models.applications.application import (
    ApplicationStatus,
    ListApplicationsRequest,
)
from axis.models.basic_device_info import GetAllPropertiesRequest
from axis.models.configuration import AuthScheme
from axis.models.intercom import IntercomRequest
from axis.models.light_control import GetLightInformationRequest
from axis.models.mqtt import ClientConfig, ConfigureClientRequest, Server
from axis.models.parameters.param_cgi import ParamRequest
from axis.models.port_management import (
    GetPortsRequest,
    PortConfiguration,
    SetPortsRequest,
)
from axis.models.pwdgrp_cgi import CreateUserRequest, SecondaryGroup
from axis.models.stream_profile import ListStreamProfilesRequest, StreamProfile
from axis.models.temperature_control import GetStatusAllRequest
from axis.models.user_group import GetUserGroupRequest, GetUserGroupResponse
from axis.models.view_area import ListViewAreasRequest, ListViewAreasResponse

from .event_fixtures import EVENT_INSTANCES
from .http_route_mock import (
    SimulateConnectionError,
    SimulateRequestError,
    SimulateTimeout,
)

from tests.conftest import MockApiResponseSpec, bind_mock_api_request
from tests.response_fixtures import (
    API_DISCOVERY_RESPONSE,
    APPLICATIONS_RESPONSE,
    BASIC_DEVICE_INFO_RESPONSE,
    FENCE_GUARD_RESPONSE,
    IO_PORT_MANAGEMENT_RESPONSE,
    LIGHT_CONTROL_RESPONSE,
    LOITERING_GUARD_RESPONSE,
    MOTION_GUARD_RESPONSE,
    PARAM_CGI_RESPONSE,
    STREAM_PROFILE_RESPONSE,
    TEMPERATURE_CONTROL_RESPONSE,
    VMD4_RESPONSE,
)

if TYPE_CHECKING:
    from axis.device import AxisDevice
    from axis.interfaces.vapix import Vapix


async def test_http_probe_is_bounded_and_does_not_follow_redirects(axis_device):
    """Any HTTP response proves reachability, not device identity or upgrade success."""
    vapix = axis_device.vapix
    vapix._perform_request = AsyncMock(return_value=(503, {}, b""))
    await vapix.probe()
    kwargs = vapix._perform_request.await_args.kwargs
    assert kwargs["method"] == "head"
    assert kwargs["url"] == axis_device.config.url + "/"
    assert kwargs["request_timeout"] == 2
    assert kwargs["allow_redirects"] is False


@pytest.fixture
async def http_route_mock(
    http_route_mock_factory,
    axis_device: AxisDevice,
    axis_companion_device: AxisDevice,
):
    """Return a two-device route mock for this module.

    This fixture intentionally overrides the default single-device
    ``http_route_mock`` fixture from conftest.py so vapix initialization tests can
    exercise companion-device behavior with a shared mock server.
    """
    return await http_route_mock_factory(
        axis_device,
        axis_companion_device,
    )


@pytest.fixture
def vapix(axis_device: AxisDevice) -> Vapix:
    """Return the VAPIX client attached to the mocked device."""
    return axis_device.vapix


@pytest.fixture
def vapix_companion_device(axis_companion_device: AxisDevice) -> Vapix:
    """Return the companion device's VAPIX client."""
    return axis_companion_device.vapix


@pytest.fixture
def mock_vapix_request(mock_api_request):
    """Register VAPIX request mocks using ApiRequest classes."""

    def _register(api_request, *, json=None, text=None, content=None, headers=None):
        return bind_mock_api_request(mock_api_request, api_request)(
            response=MockApiResponseSpec(
                json=json,
                text=text,
                content=content,
                headers=headers,
            ),
        )

    return _register


def test_vapix_not_initialized(vapix: Vapix) -> None:
    """Expose empty handler collections and default identity values before startup."""
    assert dict(vapix.basic_device_info.items()) == {}
    assert list(vapix.basic_device_info.keys()) == []
    assert list(vapix.basic_device_info.values()) == []
    assert vapix.basic_device_info.get("0") is None
    with pytest.raises(KeyError):
        assert vapix.basic_device_info["0"]
    assert iter(vapix.basic_device_info)
    assert vapix.firmware_version == ""
    assert vapix.product_full_name == ""
    assert vapix.product_number == ""
    assert vapix.product_type == ""
    assert vapix.serial_number == ""
    assert vapix.streaming_profiles == []
    assert not vapix.users.supported


def test_api_discovery_handlers_registration(vapix: Vapix) -> None:
    """Verify grouped API-discovery handlers matches the startup contract."""
    handlers = vapix._handlers_by_group(HandlerGroup.API_DISCOVERY)

    assert handlers == (
        vapix.basic_device_info,
        vapix.io_port_management,
        vapix.light_control,
        vapix.mqtt,
        vapix.pir_sensor_configuration,
        vapix.siren_and_light,
        vapix.temperature_control,
        vapix.stream_profiles,
        vapix.view_areas,
    )


def test_application_handlers_registration(vapix: Vapix) -> None:
    """Verify grouped application handlers matches the startup contract."""
    handlers = vapix._handlers_by_group(HandlerGroup.APPLICATION)

    assert handlers == (
        vapix.fence_guard,
        vapix.loitering_guard,
        vapix.motion_guard,
        vapix.object_analytics,
        vapix.vmd4,
    )


def test_param_fallback_handlers_registration(vapix: Vapix) -> None:
    """Verify grouped param.cgi fallback handlers matches startup contract."""
    handlers = vapix._handlers_by_group(HandlerGroup.PARAM_CGI_FALLBACK)

    assert handlers == (vapix.light_control,)


def test_register_handler_is_idempotent(vapix: Vapix) -> None:
    """Verify duplicate registration does not change group membership."""
    before = vapix._handlers_by_group(HandlerGroup.API_DISCOVERY)

    vapix._register_handler(vapix.basic_device_info)

    assert vapix._handlers_by_group(HandlerGroup.API_DISCOVERY) == before


def test_grouped_handlers_order_is_stable(vapix: Vapix) -> None:
    """Verify grouped handlers preserve deterministic Vapix.__init__ order."""
    first = vapix._handlers_by_group(HandlerGroup.API_DISCOVERY)
    second = vapix._handlers_by_group(HandlerGroup.API_DISCOVERY)

    assert first == second


def test_unassigned_handlers_excluded_from_grouping(vapix: Vapix) -> None:
    """Verify handlers without matching group are not returned."""
    api_handlers = vapix._handlers_by_group(HandlerGroup.API_DISCOVERY)
    app_handlers = vapix._handlers_by_group(HandlerGroup.APPLICATION)
    param_fallback_handlers = vapix._handlers_by_group(HandlerGroup.PARAM_CGI_FALLBACK)

    assert vapix.api_discovery not in api_handlers
    assert vapix.params not in api_handlers
    assert vapix.event_instances not in api_handlers

    assert vapix.api_discovery not in app_handlers
    assert vapix.params not in app_handlers
    assert vapix.event_instances not in app_handlers

    assert vapix.api_discovery not in param_fallback_handlers
    assert vapix.params not in param_fallback_handlers
    assert vapix.event_instances not in param_fallback_handlers


def _api_discovery_with_temperature() -> dict:
    """Return API discovery fixture extended with temperaturecontrol."""
    return {
        **API_DISCOVERY_RESPONSE,
        "data": {
            **API_DISCOVERY_RESPONSE["data"],
            "apiList": [
                *API_DISCOVERY_RESPONSE["data"]["apiList"],
                {
                    "id": "temperaturecontrol",
                    "version": "1.0",
                    "name": "Temperature Control",
                    "docLink": "https://developer.axis.com/vapix/network-video/temperature-control/",
                },
            ],
        },
    }


def test_interfaces_returns_dynamic_handler_mapping(vapix: Vapix) -> None:
    """Verify interface mapping exposes all ApiHandler attributes."""
    interfaces = vapix.interfaces()

    assert interfaces["api_discovery"] is vapix.api_discovery
    assert interfaces["params"] is vapix.params
    assert interfaces["basic_device_info"] is vapix.basic_device_info
    assert interfaces["event_instances"] is vapix.event_instances
    assert interfaces["users"] is vapix.users
    assert interfaces["user_groups"] is vapix.user_groups

    assert "device" not in interfaces
    assert "auth" not in interfaces


# Read when a device starts, but not in one of the initialization phases.
READ_IN_ANOTHER_WAY = {
    "api_discovery",
    "applications",
    "event_instances",
    "params",
    "port_cgi",
    "user_groups",
    "users",
}
# Older than the rule. They stay as they are, for those who use the library already.
OLDER_THAN_THE_RULE = {
    "device_configuration",
    "firmware_management",
    "ptz",
    "restart_cgi",
    "virtual_input",
}


def test_handlers_that_nothing_reads_at_startup_wait(vapix: Vapix) -> None:
    """Make a new one a property of Vapix, so that only those who use it load it."""
    at_once = {
        name: handler
        for name, handler in vars(vapix).items()
        if isinstance(handler, ApiHandler)
    }
    assert {
        name for name, handler in at_once.items() if not handler.handler_groups
    } == (READ_IN_ANOTHER_WAY | OLDER_THAN_THE_RULE)
    waiting = vapix.interfaces().keys() - at_once.keys()
    waiting -= {name for name in waiting if name.startswith("device_configuration.")}
    assert waiting == {"call_service", "intercom"}
    for name in waiting:
        handler = getattr(vapix, name)
        assert not handler.handler_groups, name
        assert getattr(vapix, name) is handler


@pytest.mark.parametrize(
    ("name", "parameter", "api_ids"),
    [
        ("call_service", "SIP.SIP", [ApiId.SIP]),
        # The second is listed for the card reader of the same service.
        ("intercom", "Intercom.Intercom", [ApiId.INTERCOM, ApiId.INTERCOM_READER]),
    ],
)
async def test_discovery_or_the_properties_list_a_service(
    http_route_mock, vapix: Vapix, name: str, parameter: str, api_ids: list[ApiId]
) -> None:
    """Either of them tells that a device has it, by the names that Axis documents."""
    handler = getattr(vapix, name)
    assert not handler.supported
    route = http_route_mock.post("/axis-cgi/param.cgi")
    for listed in ("no", "yes"):
        value = f"root.Properties.API.{parameter}={listed}\n"
        route.respond(text=value + PARAM_CGI_RESPONSE)
        await vapix.params.property_handler.update()
        assert handler.supported is (listed == "yes")
    vapix.params._items.clear()
    for api_id in api_ids:
        assert not handler.supported
        vapix.api_discovery._items = {api_id: object()}
        assert handler.supported
        vapix.api_discovery._items = {}


@pytest.mark.parametrize("used", ["", "call_service", "intercom"])
def test_only_what_is_used_is_loaded(used: str) -> None:
    """Home Assistant loads the library when it starts, whichever devices it has."""
    code = """
from functools import cached_property
import sys
from unittest.mock import MagicMock
from axis.device import AxisDevice
from axis.interfaces.vapix import Vapix
from axis.models.configuration import Configuration

device = AxisDevice(Configuration(MagicMock(), "h", username="root", password="pass"))
if used := sys.argv[1]:
    getattr(device.vapix, used)
waiting = {name for name, item in vars(Vapix).items() if type(item) is cached_property}
loaded = {name.rpartition(".")[2] for name in sys.modules if name.startswith("axis.")}
assert used in {"", *waiting}
print(*sorted(loaded & {*waiting, "json_object"}))
"""
    result = subprocess.run(  # noqa: S603
        [sys.executable, "-c", code, used], capture_output=True, text=True, check=True
    )
    assert result.stdout.split() == ([used, "json_object"] if used else [])


@pytest.mark.asyncio
async def test_inspect_interfaces_returns_structured_truth(vapix: Vapix) -> None:
    """Vapix interface inspection provides a single structured source of truth."""
    handler = MagicMock()
    handler.supported = False
    handler.initialized = False
    handler.api_id = None
    handler.api_version = ""
    handler.__len__.return_value = 0

    async def _update() -> bool:
        handler.initialized = True
        handler.__len__.return_value = 2
        return True

    handler.update = AsyncMock(side_effect=_update)

    vapix.api_discovery.update = AsyncMock(return_value=True)
    vapix.interfaces = MagicMock(return_value={"event_instances": handler})

    states = await vapix.inspect_interfaces(refresh_discovery=True, probe=True)

    vapix.api_discovery.update.assert_awaited_once()
    handler.update.assert_awaited_once()

    state = states["event_instances"]
    assert state.name == "event_instances"
    assert state.supported is True
    assert state.initialized is True
    assert state.items == 2
    assert state.probe_attempted is True
    assert state.probe_succeeded is True


@pytest.mark.parametrize("stage", ["api_discovery", "example"])
async def test_inspect_interfaces_identifies_failed_probe(
    vapix: Vapix, stage: str
) -> None:
    """Keep the original error while identifying which probe failed."""
    handler = MagicMock()
    handler.supported = False
    handler.initialized = False
    handler.update = AsyncMock(side_effect=KeyError("private-device-data"))
    vapix.api_discovery.update = AsyncMock(
        side_effect=KeyError("private-device-data")
        if stage == "api_discovery"
        else None,
        return_value=True,
    )
    vapix.interfaces = MagicMock(return_value={"example": handler})
    with pytest.raises(InterfaceInspectionError) as raised:
        await vapix.inspect_interfaces(probe=True)
    assert raised.value.interface == stage
    assert isinstance(raised.value.__cause__, KeyError)
    assert "private-device-data" not in str(raised.value)


@pytest.mark.parametrize(
    "refusal",
    [
        ServerError(500),
        HttpError(400),
        MethodNotAllowed(405),
        Forbidden(403),
        LoginRequired(),
        ApiError(2004, "private-device-data"),
    ],
)
async def test_inspect_interfaces_lists_a_refused_probe_as_failed(
    vapix: Vapix, refusal: Exception, caplog: pytest.LogCaptureFixture
) -> None:
    """A device refusing one probe leaves that probe failed and the rest inspected."""
    refused, other = MagicMock(), MagicMock()
    for handler in (refused, other):
        handler.supported = False
        handler.initialized = False
        handler.api_id = None
        handler.api_version = ""
        handler.__len__.return_value = 0
    refused.update = AsyncMock(side_effect=refusal)
    other.update = AsyncMock(return_value=True)
    vapix.api_discovery.update = AsyncMock(return_value=True)
    vapix.interfaces = MagicMock(return_value={"a": refused, "b": other})
    with caplog.at_level(logging.DEBUG, logger="axis.interfaces.vapix"):
        states = await vapix.inspect_interfaces(probe=True)
    assert states["a"].probe_attempted
    assert not states["a"].probe_succeeded
    assert not states["a"].supported
    assert states["b"].probe_succeeded
    assert "private-device-data" not in caplog.text
    assert type(refusal).__name__ in caplog.text
    status = getattr(refusal, "status", None)
    assert (f"(HTTP {status})" in caplog.text) is (status is not None)


@pytest.mark.parametrize(
    "failure",
    [RequestError("timeout"), ResponseError("malformed"), AxisException("other")],
)
async def test_inspect_interfaces_stops_on_other_probe_failures(
    vapix: Vapix, failure: Exception
) -> None:
    """A lost connection or an unexpected reply still identifies the failed probe."""
    handler = MagicMock()
    handler.supported = False
    handler.initialized = False
    handler.update = AsyncMock(side_effect=failure)
    vapix.api_discovery.update = AsyncMock(return_value=True)
    vapix.interfaces = MagicMock(return_value={"example": handler})
    with pytest.raises(InterfaceInspectionError) as raised:
        await vapix.inspect_interfaces(probe=True)
    assert raised.value.interface == "example"
    assert raised.value.cause is failure


@pytest.mark.parametrize(
    ("status", "should_probe"),
    [
        (None, False),
        (ApplicationStatus.STOPPED, False),
        (ApplicationStatus.RUNNING, True),
    ],
)
async def test_inspect_interfaces_only_probes_running_applications(
    vapix: Vapix, status: ApplicationStatus | None, should_probe: bool
) -> None:
    """Stopped or absent applications must not be queried as running services."""
    handler = vapix.object_analytics
    if status is not None:
        vapix.applications.update_items({handler.app_name: MagicMock(status=status)})
    handler.update = AsyncMock(return_value=True)
    vapix.interfaces = MagicMock(return_value={"object_analytics": handler})
    states = await vapix.inspect_interfaces(refresh_discovery=False, probe=True)
    assert handler.update.await_count == int(should_probe)
    assert states["object_analytics"].probe_attempted is should_probe
    assert states["object_analytics"].probe_succeeded is should_probe


async def test_inspect_interfaces_identifies_parameter_decoder(
    mock_vapix_request, vapix: Vapix
) -> None:
    """Identify a failing group decoder without exposing response values."""
    mock_vapix_request(
        ParamRequest,
        content=b"root.Properties.API.HTTP.Version=3\nroot.Properties.Firmware.Version=private-device-data",
    )
    vapix.interfaces = MagicMock(return_value={"params": vapix.params})
    with pytest.raises(InterfaceInspectionError) as raised:
        await vapix.inspect_interfaces(refresh_discovery=False, probe=True)
    error = raised.value
    assert error.interface == "params"
    assert isinstance(error.cause, KeyError)
    assert error.decoder is not None
    name, line = error.decoder.split(":")
    assert name == "PropertyParam.decode"
    assert int(line) > 0
    assert "private-device-data" not in str(error)
    assert "private-device-data" not in error.decoder


async def test_inspect_interfaces_accepts_ptz_group_without_camera(
    mock_vapix_request, vapix: Vapix
) -> None:
    """Keep raw parameter inspection available without inventing camera settings."""
    mock_vapix_request(ParamRequest, content=b"root.PTZ.NbrOfSerPorts=0")
    vapix.interfaces = MagicMock(return_value={"params": vapix.params})
    states = await vapix.inspect_interfaces(refresh_discovery=False, probe=True)
    assert states["params"].probe_succeeded
    assert states["params"].items == 1
    assert len(vapix.params.ptz_handler) == 0


async def test_initialize(http_route_mock, mock_vapix_request, vapix: Vapix):
    """Initialize discovery, fallback, and application handlers in startup order."""
    mock_vapix_request(
        ListApisRequest,
        json=_api_discovery_with_temperature(),
    )
    mock_vapix_request(
        GetAllPropertiesRequest,
        json=BASIC_DEVICE_INFO_RESPONSE,
    )
    mock_vapix_request(
        GetPortsRequest,
        json=IO_PORT_MANAGEMENT_RESPONSE,
    )
    mock_vapix_request(
        GetLightInformationRequest,
        json=LIGHT_CONTROL_RESPONSE,
    )
    mock_vapix_request(
        GetStatusAllRequest,
        text=TEMPERATURE_CONTROL_RESPONSE,
    )
    mock_vapix_request(
        ListStreamProfilesRequest,
        json=STREAM_PROFILE_RESPONSE,
    )
    mock_vapix_request(
        ListViewAreasRequest,
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "list",
            "data": {"viewAreas": []},
        },
    )

    mock_vapix_request(
        ParamRequest,
        content=PARAM_CGI_RESPONSE.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    mock_vapix_request(
        ListApplicationsRequest,
        text=APPLICATIONS_RESPONSE,
        headers={"Content-Type": "text/xml"},
    )
    http_route_mock.post("/local/fenceguard/control.cgi").respond(
        json=FENCE_GUARD_RESPONSE,
    )
    http_route_mock.post("/local/loiteringguard/control.cgi").respond(
        json=LOITERING_GUARD_RESPONSE,
    )
    http_route_mock.post("/local/motionguard/control.cgi").respond(
        json=MOTION_GUARD_RESPONSE,
    )
    http_route_mock.post("/local/vmd/control.cgi").respond(
        json=VMD4_RESPONSE,
    )

    await vapix.initialize()

    assert vapix.api_discovery.initialized
    assert vapix.basic_device_info.initialized
    assert vapix.light_control.initialized
    assert not vapix.mqtt.initialized
    assert vapix.temperature_control.initialized
    assert vapix.stream_profiles.initialized
    assert vapix.view_areas.initialized

    assert vapix.firmware_version == "9.80.1"
    assert vapix.product_number == "M1065-LW"
    assert vapix.product_type == "Network Camera"
    assert vapix.serial_number == "ACCC12345678"
    assert not vapix.device.config.is_companion

    assert vapix.fence_guard.initialized
    assert vapix.loitering_guard.initialized
    assert vapix.motion_guard.initialized
    assert not vapix.object_analytics.initialized
    assert vapix.vmd4.initialized


async def test_initialize_api_discovery(mock_vapix_request, vapix: Vapix):
    """Initialize handlers advertised by API discovery and expose device metadata."""
    mock_vapix_request(
        ListApisRequest,
        json=_api_discovery_with_temperature(),
    )
    mock_vapix_request(
        GetAllPropertiesRequest,
        json=BASIC_DEVICE_INFO_RESPONSE,
    )
    mock_vapix_request(
        GetPortsRequest,
        json=IO_PORT_MANAGEMENT_RESPONSE,
    )
    mock_vapix_request(
        GetLightInformationRequest,
        json=LIGHT_CONTROL_RESPONSE,
    )
    mock_vapix_request(
        GetStatusAllRequest,
        text=TEMPERATURE_CONTROL_RESPONSE,
    )
    mock_vapix_request(
        ListStreamProfilesRequest,
        json=STREAM_PROFILE_RESPONSE,
    )
    mock_vapix_request(
        ListViewAreasRequest,
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "list",
            "data": {"viewAreas": []},
        },
    )

    await vapix.initialize_api_discovery()

    assert vapix.api_discovery
    assert vapix.basic_device_info
    assert vapix.light_control
    assert vapix.mqtt is not None
    assert vapix.temperature_control
    assert vapix.stream_profiles
    assert len(vapix.view_areas) == 0

    assert vapix.firmware_version == "9.80.1"
    assert vapix.product_number == "M1065-LW"
    assert vapix.product_type == "Network Camera"
    assert vapix.serial_number == "ACCC12345678"
    assert isinstance(vapix.streaming_profiles[0], StreamProfile)

    assert len(vapix.basic_device_info) == 1
    assert len(vapix.ports) == 1
    assert len(vapix.light_control) == 1
    assert len(vapix.mqtt) == 0
    assert len(vapix.temperature_control) == 3
    assert len(vapix.stream_profiles) == 1


async def test_api_request_uses_request_response_type(mock_vapix_request, vapix: Vapix):
    """Verify typed request decoding can use request-level response metadata."""
    mock_vapix_request(
        ListViewAreasRequest,
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "list",
            "data": {"viewAreas": []},
        },
    )

    response = await vapix.api_request(ListViewAreasRequest(api_version="1.0"))

    assert isinstance(response, ListViewAreasResponse)
    assert response.data == {}


@pytest.mark.parametrize(
    ("error", "code", "message"),
    [
        ({"code": 2100, "message": "Not supported"}, 2100, "Not supported"),
        ({"code": "2004", "message": "Bad value"}, 2004, "Bad value"),
        ({"code": 1100}, 1100, ""),
    ],
)
async def test_api_request_raises_reported_errors_on_request(
    mock_vapix_request, vapix: Vapix, error: dict, code: int, message: str
):
    """Read a refused request as empty by default, and raise its reason if asked to."""
    mock_vapix_request(
        ListViewAreasRequest,
        json={"apiVersion": "1.0", "context": "", "method": "list", "error": error},
    )
    request = ListViewAreasRequest(api_version="9.0")
    assert (await vapix.api_request(request)).data == {}

    vapix.raise_api_errors = True
    with pytest.raises(ApiError) as err:
        await vapix.api_request(request)
    assert (err.value.code, err.value.message) == (code, message)
    assert isinstance(err.value, ResponseError)


@pytest.mark.parametrize(
    "reply",
    [
        b"root.Brand.Brand=AXIS",
        b"[]",
        b'{"data": {}}',
        b'{"error": "text"}',
        b'{"error": {"code": true}}',
        b'{"error": {"code": "unknown"}}',
    ],
)
def test_other_replies_are_not_errors(reply: bytes):
    """Leave replies without a recognizable error to the request's own decoder."""
    assert raise_reported_error(reply) is None


FAULT = {
    "Fault": "env:Sender",
    "FaultCode": "ter:InvalidArgVal",
    "FaultSubCode": None,
    "FaultReason": "Invalid argument",
    "FaultMsg": "BeeperVolume should be <= 100",
}


@pytest.mark.parametrize("status_code", [400, 500])
@pytest.mark.parametrize(
    ("fault", "code", "message"),
    [
        (FAULT, "ter:InvalidArgVal", "BeeperVolume should be <= 100"),
        (
            {**FAULT, "FaultSubCode": "ter:NotFound", "FaultMsg": ""},
            "ter:NotFound",
            "Invalid argument",
        ),
        ({"Fault": "env:Receiver", "FaultCode": 1}, "env:Receiver", ""),
        ({"Fault": None}, 0, ""),
    ],
)
async def test_refused_request_says_why(
    http_route_mock,
    vapix: Vapix,
    status_code: int,
    fault: dict,
    code: str | int,
    message: str,
):
    """Raise the most exact code and text that the device gives with an HTTP error."""
    http_route_mock.post("/vapix/intercom").respond(json=fault, status_code=status_code)
    with pytest.raises(ApiError) as err:
        await vapix.api_request(IntercomRequest("GetConfiguration"))
    assert (err.value.code, err.value.message) == (code, message)


@pytest.mark.parametrize(
    ("status_code", "content", "error"),
    [
        (401, orjson.dumps(FAULT), Unauthorized),
        (403, orjson.dumps(FAULT), Forbidden),
        (404, orjson.dumps(FAULT), PathNotFound),
        (405, orjson.dumps(FAULT), MethodNotAllowed),
        (400, b"<html>Bad request</html>", HttpError),
        (400, b'"text"', HttpError),
        (400, b'{"error": 1}', HttpError),
        (503, b"", ServerError),
    ],
)
async def test_other_refused_requests_have_the_error_of_their_status(
    http_route_mock,
    vapix: Vapix,
    status_code: int,
    content: bytes,
    error: type[HttpError],
):
    """Keep the errors that callers act on, and those without a reason."""
    http_route_mock.post("/vapix/intercom").respond(
        content=content, status_code=status_code
    )
    with pytest.raises(HttpError) as err:
        await vapix.api_request(IntercomRequest("GetConfiguration"))
    assert (type(err.value), err.value.status) == (error, status_code)


async def test_api_request_uses_param_request_response_type(
    mock_vapix_request, vapix: Vapix
):
    """Verify typed request decoding uses ParamRequest response metadata."""
    mock_vapix_request(
        ParamRequest,
        text=PARAM_CGI_RESPONSE,
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )

    response = await vapix.api_request(ParamRequest())

    assert "Brand" in response.data
    assert response.data["Brand"]["Brand"] == "AXIS"


async def test_api_request_uses_applications_request_response_type(
    mock_vapix_request, vapix: Vapix
):
    """Verify typed request decoding uses ListApplicationsRequest metadata."""
    mock_vapix_request(
        ListApplicationsRequest,
        text=APPLICATIONS_RESPONSE,
        headers={"Content-Type": "text/xml"},
    )

    response = await vapix.api_request(ListApplicationsRequest())

    assert response.data["vmd"].status == ApplicationStatus.RUNNING


async def test_api_request_returns_raw_bytes_for_request_without_response_type(
    mock_vapix_request, vapix: Vapix
):
    """Verify api_request returns wrapped bytes for requests using byte responses."""
    mock_vapix_request(SetPortsRequest, json={})

    response = await vapix.api_request(SetPortsRequest(PortConfiguration(port="0")))

    assert isinstance(response, BytesResponse)
    assert isinstance(response.data, bytes)


async def test_api_request_decodes_using_request_response_type(
    mock_vapix_request, vapix: Vapix
):
    """Verify typed helper decodes response using the request's response_type contract."""
    mock_vapix_request(
        GetUserGroupRequest,
        text="root\nroot admin operator ptz viewer\n",
        headers={"Content-Type": "text/plain"},
    )

    response = await vapix.api_request(GetUserGroupRequest())

    assert isinstance(response, GetUserGroupResponse)
    assert response.data["0"].admin


async def test_initialize_api_discovery_unauthorized(http_route_mock, vapix: Vapix):
    """Keep the VAPIX client usable when discovery-backed handlers return unauthorized."""
    http_route_mock.post("/axis-cgi/apidiscovery.cgi").respond(
        json=API_DISCOVERY_RESPONSE,
    )
    http_route_mock.post(
        "",
        path__in=(
            "/axis-cgi/basicdeviceinfo.cgi",
            "/axis-cgi/io/portmanagement.cgi",
            "/axis-cgi/lightcontrol.cgi",
            "/axis-cgi/mqtt/client.cgi",
            "/axis-cgi/streamprofile.cgi",
            "/axis-cgi/viewarea/info.cgi",
        ),
    ).respond(status_code=401)

    await vapix.initialize_api_discovery()

    assert len(vapix.basic_device_info) == 0
    assert len(vapix.ports) == 0
    assert vapix.ports == vapix.io_port_management
    assert vapix.light_control is not None
    assert vapix.mqtt is not None
    assert len(vapix.stream_profiles) == 0


def _mock_public_api_discovery(http_route_mock) -> None:
    """Answer API discovery without credentials and reject everything else."""
    http_route_mock.post("/axis-cgi/apidiscovery.cgi").respond(
        json=API_DISCOVERY_RESPONSE,
    )
    http_route_mock.post(
        "",
        path__in=(
            "/axis-cgi/basicdeviceinfo.cgi",
            "/axis-cgi/io/portmanagement.cgi",
            "/axis-cgi/lightcontrol.cgi",
            "/axis-cgi/mqtt/client.cgi",
            "/axis-cgi/param.cgi",
            "/axis-cgi/streamprofile.cgi",
            "/axis-cgi/viewarea/info.cgi",
        ),
    ).respond(status_code=401)


@pytest.mark.parametrize("code", [401, 403])
async def test_initialize_rejected_credentials(
    http_route_mock, vapix: Vapix, code: int
):
    """Raise Unauthorized when only public APIs could be read."""
    _mock_public_api_discovery(http_route_mock)
    http_route_mock.get("/axis-cgi/usergroup.cgi").respond(status_code=code)

    with pytest.raises(Unauthorized):
        await vapix.initialize()


@pytest.mark.parametrize(("code", "text"), [(200, "viewer\nviewer"), (404, "")])
async def test_initialize_accepted_credentials_without_device_information(
    http_route_mock, vapix: Vapix, code: int, text: str
):
    """Keep going when the account is valid or the user group API is missing."""
    _mock_public_api_discovery(http_route_mock)
    http_route_mock.get("/axis-cgi/usergroup.cgi").respond(status_code=code, text=text)
    http_route_mock.post("/axis-cgi/applications/list.cgi").respond(status_code=401)

    await vapix.initialize()

    assert vapix.serial_number == ""


async def test_initialize_api_discovery_unsupported(http_route_mock, vapix: Vapix):
    """Continue initialization when the API discovery endpoint is unavailable."""
    http_route_mock.post("/axis-cgi/apidiscovery.cgi").side_effect = PathNotFound

    await vapix.initialize_api_discovery()

    assert len(vapix.api_discovery) == 0


async def test_initialize_param_cgi(http_route_mock, mock_vapix_request, vapix: Vapix):
    """Load parameter groups and initialize supported fallback handlers."""
    param_route = mock_vapix_request(
        ParamRequest,
        content=PARAM_CGI_RESPONSE.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    light_control_route = mock_vapix_request(
        GetLightInformationRequest,
        json=LIGHT_CONTROL_RESPONSE,
    )
    await vapix.initialize_param_cgi()

    assert param_route.called
    assert light_control_route.called
    assert "Axis-Orig-Sw" not in param_route.calls.last.request.url.params
    assert vapix.firmware_version == "9.10.1"
    assert vapix.product_number == "M1065-LW"
    assert vapix.product_type == "Network Camera"
    assert vapix.serial_number == "ACCC12345678"
    assert len(vapix.streaming_profiles) == 2

    assert len(vapix.basic_device_info) == 0
    assert len(vapix.ports.values()) == 1
    assert len(vapix.light_control.values()) == 1
    assert len(vapix.mqtt) == 0
    assert len(vapix.stream_profiles) == 0
    assert len(vapix.params.stream_profile_handler) == 1

    assert vapix.users.supported


async def test_initialize_param_cgi_skips_fallback_when_discovery_supports_api(
    http_route_mock,
    mock_vapix_request,
    vapix: Vapix,
):
    """Verify param fallback does not run for APIs supported by discovery."""
    mock_vapix_request(
        ListApisRequest,
        json=API_DISCOVERY_RESPONSE,
    )
    mock_vapix_request(
        GetAllPropertiesRequest,
        json=BASIC_DEVICE_INFO_RESPONSE,
    )
    mock_vapix_request(
        GetPortsRequest,
        json=IO_PORT_MANAGEMENT_RESPONSE,
    )
    light_control_route = mock_vapix_request(
        GetLightInformationRequest,
        json=LIGHT_CONTROL_RESPONSE,
    )
    mock_vapix_request(
        ListStreamProfilesRequest,
        json=STREAM_PROFILE_RESPONSE,
    )
    mock_vapix_request(
        ListViewAreasRequest,
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "list",
            "data": {"viewAreas": []},
        },
    )
    mock_vapix_request(
        ParamRequest,
        content=PARAM_CGI_RESPONSE.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )

    await vapix.initialize_api_discovery()
    assert light_control_route.call_count == 1

    await vapix.initialize_param_cgi()
    assert light_control_route.call_count == 1


async def test_initialize_param_cgi_for_companion_device(
    mock_vapix_request,
    vapix_companion_device: Vapix,
):
    """Load companion parameters with the required Axis-Orig-Sw request flag."""
    param_route = mock_vapix_request(
        ParamRequest,
        content=PARAM_CGI_RESPONSE.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    mock_vapix_request(
        GetLightInformationRequest,
        json=LIGHT_CONTROL_RESPONSE,
    )
    await vapix_companion_device.initialize_param_cgi()

    assert param_route.called
    assert "Axis-Orig-Sw" in param_route.calls.last.request.url.params

    assert vapix_companion_device.firmware_version == "9.10.1"
    assert vapix_companion_device.product_number == "M1065-LW"
    assert vapix_companion_device.product_type == "Network Camera"
    assert vapix_companion_device.serial_number == "ACCC12345678"
    assert len(vapix_companion_device.streaming_profiles) == 2

    assert len(vapix_companion_device.basic_device_info) == 0
    assert len(vapix_companion_device.ports.values()) == 1
    assert len(vapix_companion_device.light_control.values()) == 1
    assert len(vapix_companion_device.mqtt) == 0
    assert len(vapix_companion_device.stream_profiles) == 0
    assert len(vapix_companion_device.params.stream_profile_handler) == 1

    assert vapix_companion_device.users.supported


async def test_companion_param_skipped_for_discovery_apis(
    mock_vapix_request, vapix_companion_device: Vapix
):
    """Verify Companion parameter is not sent to APIs that reject it."""
    api_discovery_route = mock_vapix_request(
        ListApisRequest, json=API_DISCOVERY_RESPONSE
    )
    basic_device_info_route = mock_vapix_request(
        GetAllPropertiesRequest, json=BASIC_DEVICE_INFO_RESPONSE
    )

    await vapix_companion_device.api_request(ListApisRequest())
    await vapix_companion_device.api_request(GetAllPropertiesRequest())

    for route in (api_discovery_route, basic_device_info_route):
        assert route.called
        assert "Axis-Orig-Sw" not in route.calls.last.request.url.params


COMPANION_FULL_NAME = "AXIS Companion Cube L Network Camera"


@pytest.mark.parametrize("source", ["basic_device_info", "param_cgi"])
async def test_initialize_detects_companion_device(
    http_route_mock, mock_vapix_request, vapix: Vapix, source: str
):
    """Verify Companion devices are detected and the parameter is used afterwards."""
    param_response = PARAM_CGI_RESPONSE
    if source == "basic_device_info":
        mock_vapix_request(ListApisRequest, json=API_DISCOVERY_RESPONSE)
        basic_device_info = deepcopy(BASIC_DEVICE_INFO_RESPONSE)
        basic_device_info["data"]["propertyList"]["ProdFullName"] = COMPANION_FULL_NAME
        mock_vapix_request(GetAllPropertiesRequest, json=basic_device_info)
        mock_vapix_request(GetPortsRequest, json=IO_PORT_MANAGEMENT_RESPONSE)
        mock_vapix_request(ListStreamProfilesRequest, json=STREAM_PROFILE_RESPONSE)
        mock_vapix_request(
            ListViewAreasRequest,
            json={
                "apiVersion": "1.0",
                "context": "",
                "method": "list",
                "data": {"viewAreas": []},
            },
        )
    else:
        http_route_mock.post("/axis-cgi/apidiscovery.cgi").side_effect = PathNotFound
        param_response = PARAM_CGI_RESPONSE.replace(
            "AXIS M1065-LW Network Camera", COMPANION_FULL_NAME
        )
    mock_vapix_request(GetLightInformationRequest, json=LIGHT_CONTROL_RESPONSE)
    mock_vapix_request(
        ParamRequest,
        content=param_response.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    applications_route = mock_vapix_request(
        ListApplicationsRequest,
        text='<reply result="ok"></reply>',
        headers={"Content-Type": "text/xml"},
    )

    await vapix.initialize()

    assert vapix.product_full_name == COMPANION_FULL_NAME
    assert vapix.device.config.is_companion
    assert applications_route.calls.last.request.url.params["Axis-Orig-Sw"] == "true"


async def test_initialize_params_no_data(http_route_mock, vapix: Vapix):
    """Probe parameter groups without loading their response data."""
    param_route = http_route_mock.post("/axis-cgi/param.cgi").respond(
        content="".encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    await vapix.initialize_param_cgi(preload_data=False)

    assert param_route.call_count == 4


async def test_initialize_applications(http_route_mock, vapix: Vapix):
    """Verify you can list and retrieve descriptions of applications."""
    http_route_mock.post("/axis-cgi/param.cgi").respond(
        content=PARAM_CGI_RESPONSE.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    http_route_mock.post("/axis-cgi/lightcontrol.cgi").respond(
        json=LIGHT_CONTROL_RESPONSE,
    )
    http_route_mock.post("/axis-cgi/applications/list.cgi").respond(
        text=APPLICATIONS_RESPONSE,
        headers={"Content-Type": "text/xml"},
    )
    http_route_mock.post("/local/fenceguard/control.cgi").respond(
        json=FENCE_GUARD_RESPONSE,
    )
    http_route_mock.post("/local/loiteringguard/control.cgi").respond(
        json=LOITERING_GUARD_RESPONSE,
    )
    http_route_mock.post("/local/motionguard/control.cgi").respond(
        json=MOTION_GUARD_RESPONSE,
    )
    http_route_mock.post("/local/vmd/control.cgi").respond(
        json=VMD4_RESPONSE,
    )

    await vapix.initialize_param_cgi()
    await vapix.initialize_applications()

    assert vapix.applications
    assert len(vapix.applications.values()) == 7

    assert len(vapix.fence_guard) == 1
    assert len(vapix.loitering_guard) == 1
    assert len(vapix.motion_guard) == 1
    assert len(vapix.object_analytics) == 0
    assert len(vapix.vmd4.values()) == 1


@pytest.mark.parametrize("code", [401, 403])
async def test_initialize_applications_unauthorized(
    http_route_mock, vapix: Vapix, code
):
    """Leave application handlers empty when the account cannot list applications."""
    http_route_mock.post("/axis-cgi/param.cgi").respond(
        content=PARAM_CGI_RESPONSE.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    http_route_mock.post("/axis-cgi/lightcontrol.cgi").respond(
        json=LIGHT_CONTROL_RESPONSE,
    )
    http_route_mock.post("/axis-cgi/applications/list.cgi").respond(status_code=code)

    await vapix.initialize_param_cgi()
    await vapix.initialize_applications()

    assert len(vapix.applications) == 0


async def test_initialize_applications_not_running(http_route_mock, vapix: Vapix):
    """Do not initialize application-specific handlers when every app is stopped."""
    http_route_mock.post("/axis-cgi/param.cgi").respond(
        content=PARAM_CGI_RESPONSE.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    http_route_mock.post("/axis-cgi/lightcontrol.cgi").respond(
        json=LIGHT_CONTROL_RESPONSE,
    )
    http_route_mock.post("/axis-cgi/applications/list.cgi").respond(
        text=APPLICATIONS_RESPONSE.replace(
            ApplicationStatus.RUNNING, ApplicationStatus.STOPPED
        ),
        headers={"Content-Type": "text/xml"},
    )

    await vapix.initialize_param_cgi()
    await vapix.initialize_applications()

    assert not vapix.fence_guard.initialized
    assert not vapix.loitering_guard.initialized
    assert not vapix.motion_guard.initialized
    assert not vapix.object_analytics.initialized
    assert not vapix.vmd4.initialized


async def test_initialize_event_instances(http_route_mock, vapix: Vapix):
    """Load the available event-instance definitions from the SOAP endpoint."""
    http_route_mock.post("/vapix/services").respond(
        text=EVENT_INSTANCES,
        headers={"Content-Type": "application/soap+xml; charset=utf-8"},
    )

    await vapix.initialize_event_instances()

    assert vapix.event_instances
    assert len(vapix.event_instances) == 44
    assert "tns1:Device/tnsaxis:Sensor/PIR" in vapix.event_instances


async def test_applications_dont_load_without_params(http_route_mock, vapix: Vapix):
    """Applications depends on param cgi to be loaded first."""
    param_route = http_route_mock.post("/axis-cgi/param.cgi").respond(
        content="key=value".encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    applications_route = http_route_mock.post("/axis-cgi/applications/list.cgi")

    await vapix.initialize_param_cgi(preload_data=False)
    await vapix.initialize_applications()

    assert param_route.call_count == 4
    assert not applications_route.called
    assert not vapix.object_analytics.supported


async def test_initialize_users_fails_due_to_low_credentials(
    http_route_mock, vapix: Vapix
):
    """Leave the user collection empty when listing accounts is unauthorized."""
    http_route_mock.post("/axis-cgi/pwdgrp.cgi").respond(401)
    await vapix.initialize_users()
    assert len(vapix.users.values()) == 0


async def test_load_user_groups(http_route_mock, vapix: Vapix):
    """Load administrator privileges from the user-group endpoint."""
    http_route_mock.get("/axis-cgi/usergroup.cgi").respond(
        text="root\nroot admin operator ptz viewer\n",
        headers={"Content-Type": "text/plain"},
    )

    await vapix.load_user_groups()

    user = vapix.user_groups.get("0")
    assert user
    assert user.privileges == SecondaryGroup.ADMIN_PTZ
    assert user.admin
    assert user.operator
    assert user.viewer
    assert user.ptz
    assert vapix.access_rights == SecondaryGroup.ADMIN_PTZ


async def test_load_user_groups_from_pwdgrpcgi(http_route_mock, vapix: Vapix):
    """Infer account privileges from pwdgrp.cgi without requesting user groups."""
    http_route_mock.post("/axis-cgi/pwdgrp.cgi").respond(
        text="""users=
viewer="root"
operator="root"
admin="root"
root="root"
ptz=
""",
        headers={"Content-Type": "text/plain"},
    )
    user_group_route = http_route_mock.get("/axis-cgi/usergroup.cgi").respond(
        text="root\nroot admin operator ptz viewer\n",
        headers={"Content-Type": "text/plain"},
    )

    await vapix.initialize_users()
    await vapix.load_user_groups()

    assert not user_group_route.called

    user = vapix.user_groups.get("0")
    assert user
    assert user.privileges == SecondaryGroup.ADMIN
    assert user.admin
    assert user.operator
    assert user.viewer
    assert not user.ptz
    assert vapix.access_rights == SecondaryGroup.ADMIN


async def test_load_user_groups_fails_when_not_supported(http_route_mock, vapix: Vapix):
    """Verify that load user groups still initialize class even when not supported."""
    http_route_mock.get("/axis-cgi/usergroup.cgi").respond(404)

    await vapix.load_user_groups()

    assert len(vapix.user_groups) == 0
    assert vapix.access_rights == SecondaryGroup.UNKNOWN


async def test_not_loading_user_groups_makes_access_rights_unknown(vapix: Vapix):
    """Verify that not loading user groups still returns a proper string."""
    assert vapix.access_rights == SecondaryGroup.UNKNOWN


@pytest.mark.parametrize(
    ("code", "error"),
    [
        (401, Unauthorized),
        (403, Forbidden),
        (404, PathNotFound),
        (405, MethodNotAllowed),
    ],
)
async def test_request_raises(http_route_mock, vapix: Vapix, code, error):
    """Verify that a HTTP error raises the appropriate exception."""
    http_route_mock.get("").respond(status_code=code)

    with pytest.raises(error):
        await vapix.request("get", "")


@pytest.mark.parametrize(
    "side_effect", [SimulateTimeout, SimulateConnectionError, SimulateRequestError]
)
async def test_request_side_effects(http_route_mock, vapix: Vapix, side_effect):
    """Convert timeout and connection failures into RequestError."""
    http_route_mock.get("").side_effect = side_effect

    with pytest.raises(RequestError):
        await vapix.request("get", "")


@pytest.mark.parametrize(
    ("error", "expected"),
    [
        (TimeoutError(), RequestError),
        (aiohttp.ClientError("client error"), RequestError),
        (ValueError("unexpected error"), ValueError),
    ],
)
async def test_request_perform_errors_are_normalized(
    monkeypatch, vapix: Vapix, error: Exception, expected: type[Exception]
) -> None:
    """Normalize known transport failures and preserve unexpected exceptions."""
    monkeypatch.setattr(
        vapix,
        "_perform_request",
        AsyncMock(side_effect=error),
    )

    with pytest.raises(expected):
        await vapix.request("get", "")


def test_digest_middleware_disabled_for_basic_auth(vapix: Vapix) -> None:
    """Basic auth does not need the digest middleware."""
    vapix.device.config.auth_scheme = AuthScheme.BASIC

    assert vapix._aiohttp_digest_middleware_obj() is None


def test_digest_middleware_unavailable(monkeypatch, vapix: Vapix) -> None:
    """Digest is disabled when the installed aiohttp has no middleware."""
    monkeypatch.setattr(aiohttp, "DigestAuthMiddleware", None, raising=False)

    assert vapix._aiohttp_digest_middleware_obj() is None


async def test_debug_log_hides_account_passwords(
    mock_vapix_request, vapix: Vapix, caplog: pytest.LogCaptureFixture
):
    """Keep a new account's password out of the request debug log."""
    mock_vapix_request(CreateUserRequest, text="")
    caplog.set_level(logging.DEBUG, logger="axis.interfaces.vapix")

    await vapix.api_request(
        CreateUserRequest(user="joe", pwd="hunter2", sgrp=SecondaryGroup.ADMIN)
    )

    assert "hunter2" not in caplog.text
    assert "'pwd': '***'" in caplog.text
    assert "'user': 'joe'" in caplog.text


async def test_debug_log_hides_passwords_in_json_bodies(
    mock_vapix_request, vapix: Vapix, caplog: pytest.LogCaptureFixture
):
    """Hide passwords nested anywhere in JSON request and reply bodies."""
    mock_vapix_request(
        ConfigureClientRequest,
        json={"apiVersion": "1.0", "data": [{"token": "reply-secret"}, 1]},
    )
    caplog.set_level(logging.DEBUG, logger="axis.interfaces.vapix")

    await vapix.api_request(
        ConfigureClientRequest(
            ClientConfig(Server("192.168.0.1"), password="hunter2", username="joe")
        )
    )

    assert "hunter2" not in caplog.text
    assert "reply-secret" not in caplog.text
    assert '"password":"***"' in caplog.text
    assert '"username":"joe"' in caplog.text


async def test_debug_log_hides_passwords_in_parameter_lists(
    mock_vapix_request, vapix: Vapix, caplog: pytest.LogCaptureFixture
):
    """Hide password parameters in param.cgi replies and query parameters."""
    mock_vapix_request(
        ParamRequest,
        text="root.SMTP.Password=hunter2\r\nroot.SMTP.User=joe\n",
    )
    caplog.set_level(logging.DEBUG, logger="axis.interfaces.vapix")

    await vapix.request(
        "post", "/axis-cgi/param.cgi", params={"action": "list", "Token": "abc"}
    )

    log = "\n".join(
        record.getMessage()
        for record in caplog.records
        if record.name == "axis.interfaces.vapix"
    )
    assert "hunter2" not in log
    assert "abc" not in log
    assert "'Token': '***'" in log
    assert "root.SMTP.Password=***" in log
    assert "root.SMTP.User=joe" in log


@pytest.mark.parametrize(
    ("body", "expected"),
    [
        (None, None),
        (b"", b""),
        (b"1", b"1"),
        (b"<Envelope>token</Envelope>", b"<Envelope>token</Envelope>"),
    ],
)
def test_redact_body_keeps_bodies_without_secret_fields(
    body: bytes | None, expected: bytes | None
):
    """Log empty, scalar JSON, and XML bodies without secret fields as they are."""
    assert _redact_body(body) == expected


async def test_debug_log_is_not_built_without_debug_logging(
    mock_vapix_request,
    vapix: Vapix,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
):
    """Skip redaction work for requests while debug logging is off."""
    mock_vapix_request(CreateUserRequest, text="")
    caplog.set_level(logging.INFO, logger="axis.interfaces.vapix")
    redact = MagicMock()
    monkeypatch.setattr("axis.interfaces.vapix._redact_body", redact)
    monkeypatch.setattr("axis.interfaces.vapix._redact_fields", redact)

    await vapix.api_request(
        CreateUserRequest(user="joe", pwd="hunter2", sgrp=SecondaryGroup.ADMIN)
    )

    redact.assert_not_called()


@pytest.mark.parametrize(
    "error",
    [
        TimeoutError(),
        aiohttp.ClientConnectionError("refused"),
        aiohttp.ClientError("client error"),
    ],
)
@pytest.mark.parametrize("method", ["api_request_once", "upload_multipart", "probe"])
async def test_single_requests_raise_request_error_with_cause(
    monkeypatch, vapix: Vapix, error: Exception, method: str
) -> None:
    """Report transport failures from writes, uploads, and probes as RequestError."""
    monkeypatch.setattr(vapix, "_perform_request", AsyncMock(side_effect=error))
    calls = {
        "api_request_once": lambda: vapix.api_request_once(
            CreateUserRequest(user="joe", pwd="pwd", sgrp=SecondaryGroup.ADMIN)
        ),
        "upload_multipart": lambda: vapix.upload_multipart(
            "/axis-cgi/upload.cgi", aiohttp.FormData(), request_timeout=5
        ),
        "probe": vapix.probe,
    }

    with pytest.raises(RequestError) as caught:
        await calls[method]()

    assert caught.value.__cause__ is error


@pytest.mark.parametrize("method", ["api_request_once", "upload_multipart"])
async def test_single_requests_are_sent_once(
    http_route_mock, vapix: Vapix, method: str
) -> None:
    """Send writes and uploads once, without a Basic retry or following redirects."""
    vapix.device.config.auth_scheme = AuthScheme.AUTO
    route = http_route_mock.post("/axis-cgi/pwdgrp.cgi").respond(
        401, headers={"WWW-Authenticate": 'Basic realm="AXIS"'}
    )
    calls = {
        "api_request_once": lambda: vapix.api_request_once(
            CreateUserRequest(user="joe", pwd="pwd", sgrp=SecondaryGroup.ADMIN)
        ),
        "upload_multipart": lambda: vapix.upload_multipart(
            "/axis-cgi/pwdgrp.cgi", aiohttp.FormData({"a": "b"}), request_timeout=5
        ),
    }

    with pytest.raises(Unauthorized):
        await calls[method]()
    assert route.call_count == 1

    route.respond(302, headers={"Location": "/elsewhere"})
    with pytest.raises(ResponseError, match="Unexpected device redirect"):
        await calls[method]()
    assert route.call_count == 2


async def test_api_request_once_raises_reported_errors(
    mock_vapix_request, vapix: Vapix
) -> None:
    """Apply raise_api_errors to writes as well as to ordinary requests."""
    mock_vapix_request(
        ListViewAreasRequest,
        json={"apiVersion": "1.0", "error": {"code": 2100, "message": "No"}},
    )
    vapix.raise_api_errors = True

    with pytest.raises(ApiError) as caught:
        await vapix.api_request_once(ListViewAreasRequest(api_version="1.0"))

    assert caught.value.code == 2100
