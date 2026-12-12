"""Test discovery of the VAPIX Device Configuration APIs."""

import pytest

from axis.errors import Forbidden, PathNotFound, ResponseError
from axis.interfaces.vapix import InterfaceInspectionError
from axis.models.device_configuration.device_configuration import GetApisResponse


def catalog(rest_api="/config/rest/basic-device-info/v2"):
    """Build a discovery catalog with one API."""
    return {
        "basic-device-info": {
            "v2": {
                "rest_api": rest_api,
                "state": "released",
                "version": "2.0.0",
            }
        }
    }


async def test_discovery_refresh_and_removal(axis_device, http_route_mock):
    """Replace discovery entries and report a failed refresh as stale."""
    config = axis_device.vapix.device_configuration
    route = http_route_mock.get("/config/discover/apis").respond(json=catalog())
    notifications = []
    config.subscribe(notifications.append)

    assert not config.initialized
    assert not config.discovery_fresh
    await config.refresh_discovery()
    assert config.discovery_fresh
    assert (
        config["basic-device-info/v2"].rest_api == "/config/rest/basic-device-info/v2"
    )
    assert notifications == ["basic-device-info/v2"]
    assert route.calls.last.request.method == "GET"

    route.respond(status_code=403)
    with pytest.raises(Forbidden):
        await config.refresh_discovery()
    assert not config.discovery_fresh
    assert "basic-device-info/v2" in config
    assert not await config.update()

    route.respond(json={})
    assert await config.update()
    assert config.discovery_fresh
    assert "basic-device-info/v2" not in config


@pytest.mark.parametrize(
    "payload",
    [
        b"not-json",
        b"[]",
        b'{"api":[]}',
        b'{"api":{"v1":[]}}',
        b'{"api":{"v1":{"rest_api":"/config/rest/api/v1","state":"released"}}}',
    ],
)
def test_invalid_discovery_response(payload):
    """Reject malformed discovery without presenting it as an empty catalog."""
    with pytest.raises(ResponseError):
        GetApisResponse.decode(payload)


async def test_nested_interface_inspection(axis_device, http_route_mock):
    """Inspect and probe a child only after configuration discovery succeeds."""
    vapix = axis_device.vapix
    config = vapix.device_configuration
    name = "device_configuration.basic_device_info"
    handlers = vapix.interfaces()
    assert handlers[name] is config.basic_device_info_handler
    assert handlers["basic_device_info"] is vapix.basic_device_info
    vapix.interfaces = lambda: {
        "device_configuration": config,
        name: config.basic_device_info_handler,
    }
    discovery = http_route_mock.get("/config/discover/apis").respond(json=catalog())
    root = http_route_mock.get("/config/rest/basic-device-info/v2").respond(
        json={"status": "success", "data": {"allowAnonymous": False}}
    )

    states = await vapix.inspect_interfaces(refresh_discovery=False, probe=True)
    state = states[name]
    assert state.availability == "supported"
    assert state.configuration_api_id == "basic-device-info"
    assert state.api_id == ""
    assert state.api_version == "2.0.0"
    assert state.listed
    assert state.probe_succeeded
    assert state.supported
    assert state.items == 1
    assert discovery.call_count == 1
    assert root.call_count == 1

    discovery.respond(json={})
    states = await vapix.inspect_interfaces(refresh_discovery=False, probe=True)
    state = states[name]
    assert state.availability == "unsupported"
    assert not state.supported
    assert not state.probe_attempted
    assert root.call_count == 1

    discovery.respond(json=catalog())
    await vapix.inspect_interfaces(refresh_discovery=False, probe=True)
    discovery.respond(status_code=403)
    state = (await vapix.inspect_interfaces(refresh_discovery=False, probe=True))[name]
    assert state.availability == "unknown"
    assert state.discovery_error == "permission"
    assert not state.supported
    assert not state.probe_attempted
    assert root.call_count == 2


@pytest.mark.parametrize(
    ("status", "availability", "error"),
    [
        (401, "unknown", "authentication"),
        (403, "unknown", "permission"),
        (404, "unsupported", None),
    ],
)
async def test_nested_inspection_discovery_failure(
    status, availability, error, axis_device, http_route_mock
):
    """Distinguish unavailable discovery from authentication and permission errors."""
    vapix = axis_device.vapix
    config = vapix.device_configuration
    name = "device_configuration.basic_device_info"
    vapix.interfaces = lambda: {
        "device_configuration": config,
        name: config.basic_device_info_handler,
    }
    http_route_mock.get("/config/discover/apis").respond(status_code=status)
    states = await vapix.inspect_interfaces(refresh_discovery=False, probe=True)
    assert states[name].availability == availability
    assert states[name].discovery_error == error
    assert not states[name].supported
    assert not states[name].probe_attempted


async def test_nested_inspection_without_probe(axis_device):
    """Report unknown availability without sending a discovery request."""
    vapix = axis_device.vapix
    name = "device_configuration.basic_device_info"
    child = vapix.device_configuration.basic_device_info_handler
    vapix.interfaces = lambda: {name: child}
    states = await vapix.inspect_interfaces(refresh_discovery=False, probe=False)
    assert states[name].availability == "unknown"
    assert not states[name].probe_attempted


async def test_nested_inspection_reports_invalid_discovery(
    axis_device, http_route_mock
):
    """Malformed discovery failures identify the configuration interface."""
    http_route_mock.get("/config/discover/apis").respond(content=b"not-json")
    with pytest.raises(InterfaceInspectionError) as error:
        await axis_device.vapix.inspect_interfaces(refresh_discovery=False, probe=True)
    assert error.value.interface == "device_configuration"
    assert isinstance(error.value.cause, ResponseError)


async def test_strict_child_refresh(axis_device, http_route_mock):
    """A strict refresh loads discovery and signals new data, or raises when absent."""
    config = axis_device.vapix.device_configuration
    child = config.basic_device_info_handler
    seen = []
    child.subscribe(seen.append)
    route = http_route_mock.get("/config/discover/apis").respond(json=catalog())
    http_route_mock.get("/config/rest/basic-device-info/v2").respond(
        json={"status": "success", "data": {"allowAnonymous": True}}
    )

    await child.refresh()
    assert child["0"].allow_anonymous
    assert seen == ["0"]
    route.respond(json={})
    await config.refresh_discovery()
    with pytest.raises(PathNotFound):
        await child.refresh()
