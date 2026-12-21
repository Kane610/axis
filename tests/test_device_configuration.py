"""Test discovery of the VAPIX Device Configuration APIs."""

from unittest.mock import AsyncMock

import orjson
import pytest

from axis.errors import Forbidden, PathNotFound, ResponseError
from axis.interfaces.vapix import InterfaceInspectionError
from axis.models.device_configuration.device_configuration import (
    GetApisResponse,
    GetDocumentationRequest,
)
from axis.models.device_configuration.mdnssd import SetEnabledRequest

from tests.helpers import configuration_catalog


def documented_catalog():
    """Build a catalog with the three advertised definition documents."""
    data = configuration_catalog()
    data["basic-device-info"]["v2"].update(
        {
            "doc": "/config/discover/apis/basic-device-info/v2/doc.md",
            "model": "/config/discover/apis/basic-device-info/v2/model.json",
            "rest_openapi": "/config/discover/apis/basic-device-info/v2/openapi.json",
        }
    )
    return data


async def test_fetch_documentation_without_configuration_reads(
    axis_device, http_route_mock
):
    """Fetch only the advertised catalog and documentation for the chosen version."""
    data = documented_catalog()
    http_route_mock.get("/config/discover/apis").respond(json=data)
    entries = data["basic-device-info"]["v2"]
    for key, text in (
        ("doc", "# API"),
        ("model", '{"id":"basic-device-info"}'),
        ("rest_openapi", '{"openapi":"3.0.0"}'),
    ):
        http_route_mock.get(entries[key]).respond(text=text)
    result = await axis_device.vapix.device_configuration.documentation(
        "basic-device-info", "v2"
    )
    assert (result.api_id, result.major_version, result.version, result.state) == (
        "basic-device-info",
        "v2",
        "2.0.0",
        "released",
    )
    assert (result.doc, result.model, result.rest_openapi) == (
        "# API",
        '{"id":"basic-device-info"}',
        '{"openapi":"3.0.0"}',
    )
    assert [call.request.method for call in http_route_mock.calls] == ["GET"] * 4
    decoded = GetApisResponse.decode(orjson.dumps(data)).data["basic-device-info/v2"]
    assert (decoded.doc, decoded.model, decoded.rest_openapi) == tuple(
        entries[key] for key in ("doc", "model", "rest_openapi")
    )


@pytest.mark.parametrize("kind", ["rest_api", "doc", "model", "rest_openapi"])
async def test_fetch_single_advertised_resource(kind, axis_device, http_route_mock):
    """Fetch only the selected advertised resource after fresh discovery."""
    data = documented_catalog()
    http_route_mock.get("/config/discover/apis").respond(json=data)
    entries = data["basic-device-info"]["v2"]
    resource = http_route_mock.get(entries[kind]).respond(text='{"value":true}')
    result = await axis_device.vapix.device_configuration.resource(
        "basic-device-info", "v2", kind
    )
    assert result == '{"value":true}'
    assert resource.call_count == 1
    assert len(http_route_mock.calls) == 2
    assert [call.request.method for call in http_route_mock.calls] == ["GET", "GET"]


@pytest.mark.parametrize(
    ("kind", "path"),
    [
        ("rest_api", "https://example.com/secret"),
        ("rest_api", "/config/rest/../discover/apis"),
        ("rest_api", "/config/rest/x?secret=1"),
        ("doc", "/config/rest/x"),
    ],
)
async def test_single_resource_rejects_unsafe_paths(
    kind, path, axis_device, http_route_mock
):
    """Never follow an unsafe path, including a REST path outside its subtree."""
    data = documented_catalog()
    data["basic-device-info"]["v2"][kind] = path
    http_route_mock.get("/config/discover/apis").respond(json=data)
    with pytest.raises(ResponseError, match="path"):
        await axis_device.vapix.device_configuration.resource(
            "basic-device-info", "v2", kind
        )
    assert len(http_route_mock.calls) == 1


async def test_single_resource_errors(axis_device, http_route_mock):
    """Missing resources, bad encodings, redirects, and invalid kinds fail explicitly."""
    handler = axis_device.vapix.device_configuration
    data = documented_catalog()
    http_route_mock.get("/config/discover/apis").respond(json=data)
    with pytest.raises(ValueError, match="Unknown"):
        await handler.resource("basic-device-info", "v2", "invalid")
    assert not http_route_mock.calls
    with pytest.raises(PathNotFound, match="version"):
        await handler.resource("basic-device-info", "v1", "doc")
    del data["basic-device-info"]["v2"]["model"]
    http_route_mock.get("/config/discover/apis").respond(json=data)
    with pytest.raises(PathNotFound, match="resource"):
        await handler.resource("basic-device-info", "v2", "model")
    path = data["basic-device-info"]["v2"]["rest_api"]
    route = http_route_mock.get(path).respond(content=b"\xff")
    with pytest.raises(ResponseError, match="UTF-8"):
        await handler.resource("basic-device-info", "v2", "rest_api")
    route.respond(status_code=302, headers={"Location": "/other"})
    other = http_route_mock.get("/other").respond(text="should not load")
    with pytest.raises(ResponseError, match="redirect"):
        await handler.resource("basic-device-info", "v2", "rest_api")
    assert not other.called


@pytest.mark.parametrize(
    "path",
    [
        "https://example.com/doc.md",
        "//example.com/doc.md",
        "/config/discover/apis/../rest/secrets",
        "/config/discover/apis/%2e%2e/rest",
        "/config/discover/apis/x/doc.md?query=1",
        "/config/discover/apis/x//doc.md",
        "/config/discover/apis/x\\doc.md",
    ],
)
def test_reject_unsafe_documentation_paths(path):
    """Never use external or ambiguous paths from discovery."""
    with pytest.raises(ResponseError, match="documentation path"):
        GetDocumentationRequest(path)


@pytest.mark.parametrize("failure", ["unknown", "missing", "unsafe", "invalid_utf8"])
async def test_documentation_failures_are_explicit(
    failure, axis_device, http_route_mock
):
    """Reject missing versions, incomplete links, unsafe paths and invalid text."""
    data = documented_catalog()
    entries = data["basic-device-info"]["v2"]
    if failure == "missing":
        del entries["model"]
    if failure == "unsafe":
        entries["rest_openapi"] = "https://example.com/openapi.json"
    route = http_route_mock.get("/config/discover/apis").respond(json=data)
    if failure == "invalid_utf8":
        http_route_mock.get(entries["doc"]).respond(content=b"\xff")
    with pytest.raises(PathNotFound if failure == "unknown" else ResponseError):
        await axis_device.vapix.device_configuration.documentation(
            "basic-device-info", "v1" if failure == "unknown" else "v2"
        )
    assert route.call_count == 1
    if failure in {"unknown", "missing", "unsafe"}:
        assert len(http_route_mock.calls) == 1


async def test_documentation_rejects_redirects_and_http_errors(
    axis_device, http_route_mock
):
    """Neither catalog nor documentation requests follow redirects; errors propagate."""
    catalog_route = http_route_mock.get("/config/discover/apis")
    catalog_route.respond(status_code=302, headers={"Location": "/other"})
    other = http_route_mock.get("/other").respond(text="should not load")
    with pytest.raises(ResponseError, match="redirect"):
        await axis_device.vapix.device_configuration.documentation(
            "basic-device-info", "v2"
        )
    assert not other.called
    data = documented_catalog()
    catalog_route.respond(json=data)
    doc = http_route_mock.get(data["basic-device-info"]["v2"]["doc"])
    doc.respond(status_code=302, headers={"Location": "/other"})
    with pytest.raises(ResponseError, match="redirect"):
        await axis_device.vapix.device_configuration.documentation(
            "basic-device-info", "v2"
        )
    assert not other.called
    doc.respond(status_code=403)
    with pytest.raises(Forbidden):
        await axis_device.vapix.device_configuration.documentation(
            "basic-device-info", "v2"
        )


async def test_documentation_read_basic_auth_retry(axis_device, http_route_mock):
    """A read-only Basic authentication retry still disallows redirects."""
    vapix = axis_device.vapix
    vapix._perform_request = AsyncMock(
        side_effect=[
            (401, {"WWW-Authenticate": "Basic realm=axis"}, b""),
            (200, {}, b'{"ok":true}'),
        ]
    )
    result = await vapix.api_request_no_redirect(
        GetDocumentationRequest("/config/discover/apis/x/v1/model.json")
    )
    assert result.data == b'{"ok":true}'
    assert all(
        call.kwargs["allow_redirects"] is False
        for call in vapix._perform_request.await_args_list
    )
    with pytest.raises(ValueError, match="Only GET"):
        await vapix.api_request_no_redirect(
            SetEnabledRequest("/config/rest/x/v1", True)
        )


async def test_documentation_read_companion_parameters(axis_companion_device):
    """Keep normal companion query handling for requests that support it."""
    vapix = axis_companion_device.vapix
    vapix._perform_request = AsyncMock(return_value=(200, {}, b"{}"))
    request = GetDocumentationRequest("/config/discover/apis/x/v1/model.json")
    request.supports_companion_param = True
    await vapix.api_request_no_redirect(request)
    assert vapix._perform_request.await_args.kwargs["params"] == {
        "Axis-Orig-Sw": "true"
    }


def test_invalid_documentation_link_type():
    """An invalid advertised link is not treated as an absent link."""
    data = documented_catalog()
    data["basic-device-info"]["v2"]["doc"] = 1
    with pytest.raises(ResponseError, match="discovery entry"):
        GetApisResponse.decode(orjson.dumps(data))


async def test_discovery_refresh_and_removal(axis_device, http_route_mock):
    """Replace discovery entries and report a failed refresh as stale."""
    config = axis_device.vapix.device_configuration
    route = http_route_mock.get("/config/discover/apis").respond(
        json=configuration_catalog()
    )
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
    discovery = http_route_mock.get("/config/discover/apis").respond(
        json=configuration_catalog()
    )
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

    discovery.respond(json=configuration_catalog())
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


@pytest.mark.parametrize(
    "reply",
    [
        {"status_code": 500},
        {"json": {"status": "error", "error": {"code": 2004, "message": "x"}}},
    ],
)
async def test_nested_inspection_lists_a_refused_child_probe(
    reply, axis_device, http_route_mock
):
    """A configuration API the device refuses to read is a failed probe."""
    vapix = axis_device.vapix
    config = vapix.device_configuration
    name = "device_configuration.basic_device_info"
    vapix.interfaces = lambda: {
        "device_configuration": config,
        name: config.basic_device_info_handler,
    }
    http_route_mock.get("/config/discover/apis").respond(json=configuration_catalog())
    http_route_mock.get("/config/rest/basic-device-info/v2").respond(**reply)
    states = await vapix.inspect_interfaces(refresh_discovery=False, probe=True)
    assert states["device_configuration"].probe_succeeded
    state = states[name]
    assert state.availability == "supported"
    assert state.probe_attempted
    assert not state.probe_succeeded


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
    route = http_route_mock.get("/config/discover/apis").respond(
        json=configuration_catalog()
    )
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
