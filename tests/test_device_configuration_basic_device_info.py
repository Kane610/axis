"""Test the Basic Device Info Device Configuration API."""

from unittest.mock import AsyncMock, patch

import orjson
import pytest

from axis.errors import Forbidden, ResponseError
from axis.models.api_discovery import Api
from axis.models.device_configuration.basic_device_info import (
    BasicDeviceInfo,
    GetAllowAnonymousResponse,
    GetBasicDeviceInfoResponse,
)

ROOT = "/config/rest/basic-device-info/v2"
PROPERTY = f"{ROOT}/allowAnonymous"
DISCOVERY = {
    "basic-device-info": {
        "v2": {"rest_api": ROOT, "state": "released", "version": "2.0.0"}
    }
}


async def test_cached_and_live_reads(axis_device, aiohttp_mock_server):
    """Keep live reads separate from cached updates and notify subscribers."""
    _, requests = await aiohttp_mock_server(
        {
            "/config/discover/apis": {"method": "GET", "response": DISCOVERY},
            ROOT: {
                "method": "GET",
                "response": {"status": "success", "data": {"allowAnonymous": False}},
            },
            PROPERTY: {
                "method": "GET",
                "response": {"status": "success", "data": True},
            },
        },
        device=axis_device,
    )
    config = axis_device.vapix.device_configuration
    info = config.basic_device_info_handler
    notifications = []
    info.subscribe(notifications.append)

    assert not info.supported
    with pytest.raises(ResponseError, match="discovery is not current"):
        await info.get_allow_anonymous()
    await config.refresh_discovery()
    assert info.supported
    assert info.api_version == "2.0.0"
    assert await info.update()
    assert info.data_fresh
    assert info["0"].allow_anonymous is False
    assert notifications == ["0"]
    assert await info.get_allow_anonymous() is True
    assert info["0"].allow_anonymous is False
    assert [request["path"] for request in requests] == [
        "/config/discover/apis",
        ROOT,
        PROPERTY,
    ]

    await config.refresh_discovery()
    assert not info.data_fresh


@pytest.mark.parametrize("enabled", [False, True])
async def test_set_anonymous_access(enabled, axis_device, aiohttp_mock_server):
    """Send the documented PATCH once and mark existing cached data stale."""
    _, requests = await aiohttp_mock_server(
        {
            "/config/discover/apis": {"method": "GET", "response": DISCOVERY},
            ROOT: {
                "method": "GET",
                "response": {"status": "success", "data": {"allowAnonymous": False}},
            },
            PROPERTY: {"method": "PATCH", "response": {"status": "success"}},
        },
        device=axis_device,
        capture_payload=True,
    )
    config = axis_device.vapix.device_configuration
    info = config.basic_device_info_handler
    await config.refresh_discovery()
    assert await info.update()
    await info.set_allow_anonymous(enabled)
    assert not info.data_fresh
    assert info["0"].allow_anonymous is False
    assert requests[-1]["method"] == "PATCH"
    assert requests[-1]["path"] == PROPERTY
    assert requests[-1]["payload"] == {"data": {"allowAnonymous": enabled}}
    assert len(requests) == 3


async def test_write_failure_marks_cache_stale(axis_device, aiohttp_mock_server):
    """A rejected write does not leave cached security settings marked current."""
    await aiohttp_mock_server(
        {
            "/config/discover/apis": {"method": "GET", "response": DISCOVERY},
            ROOT: {
                "method": "GET",
                "response": {"status": "success", "data": {"allowAnonymous": True}},
            },
            PROPERTY: {"method": "PATCH", "response": {}, "status": 403},
        },
        device=axis_device,
    )
    config = axis_device.vapix.device_configuration
    info = config.basic_device_info_handler
    await config.refresh_discovery()
    assert await info.update()
    with pytest.raises(Forbidden):
        await info.set_allow_anonymous(False)
    assert not info.data_fresh
    with pytest.raises(TypeError, match="enabled must be a bool"):
        await info.set_allow_anonymous(1)


async def test_uncertain_write_does_not_retry(axis_device, aiohttp_mock_server):
    """A lost write response leaves the old cache stale without retrying."""
    await aiohttp_mock_server(
        {
            "/config/discover/apis": {"method": "GET", "response": DISCOVERY},
            ROOT: {
                "method": "GET",
                "response": {"status": "success", "data": {"allowAnonymous": True}},
            },
        },
        device=axis_device,
    )
    config = axis_device.vapix.device_configuration
    info = config.basic_device_info_handler
    await config.refresh_discovery()
    assert await info.update()
    with (
        patch.object(
            axis_device.vapix,
            "api_request_once",
            new_callable=AsyncMock,
            side_effect=TimeoutError,
        ) as request,
        pytest.raises(TimeoutError),
    ):
        await info.set_allow_anonymous(False)
    request.assert_awaited_once()
    assert not info.data_fresh


async def test_read_permission_failure(axis_device, aiohttp_mock_server):
    """Keep update compatibility while exposing errors from strict live reads."""
    await aiohttp_mock_server(
        {
            "/config/discover/apis": {"method": "GET", "response": DISCOVERY},
            ROOT: {"method": "GET", "response": {}, "status": 403},
            PROPERTY: {"method": "GET", "response": {}, "status": 403},
        },
        device=axis_device,
    )
    config = axis_device.vapix.device_configuration
    info = config.basic_device_info_handler
    await config.refresh_discovery()
    assert not await info.update()
    assert not info.data_fresh
    with pytest.raises(Forbidden):
        await info.get_allow_anonymous()


async def test_discovery_is_independent_of_cgi(axis_device, http_route_mock):
    """Do not confuse the identity CGI with the configuration API."""
    axis_device.vapix.api_discovery.update_items(
        {
            "basic-device-info": Api.decode(
                {"id": "basic-device-info", "version": "1.1", "name": "Basic"}
            )
        }
    )
    config = axis_device.vapix.device_configuration
    info = config.basic_device_info_handler
    route = http_route_mock.get("/config/discover/apis").respond(json={})
    assert axis_device.vapix.basic_device_info.supported
    await config.refresh_discovery()
    assert not info.supported
    assert info.api_version == ""
    with pytest.raises(ResponseError, match="is unavailable"):
        await info.get_allow_anonymous()

    route.respond(
        json={
            "basic-device-info": {
                "v2": {
                    "rest_api": f"{ROOT}beta",
                    "state": "beta",
                    "version": "2.0.0-beta.1",
                }
            }
        }
    )
    await config.refresh_discovery()
    assert not info.supported
    with pytest.raises(ResponseError, match="is unavailable"):
        await info.get_allow_anonymous()

    route.respond(
        json={
            "basic-device-info": {
                "v2": {
                    "rest_api": "/config/rest/other/v2",
                    "state": "released",
                    "version": "2.0.0",
                }
            }
        }
    )
    await config.refresh_discovery()
    with pytest.raises(ResponseError, match="Invalid device configuration endpoint"):
        await info.get_allow_anonymous()


@pytest.mark.parametrize(
    ("decoder", "payload"),
    [
        (GetBasicDeviceInfoResponse, b"not-json"),
        (GetBasicDeviceInfoResponse, b"[]"),
        (GetBasicDeviceInfoResponse, b'{"status":"unknown"}'),
        (GetBasicDeviceInfoResponse, b'{"status":"success","data":false}'),
        (GetBasicDeviceInfoResponse, b'{"status":"success","data":{}}'),
        (GetAllowAnonymousResponse, b'{"status":"success","data":1}'),
        (GetAllowAnonymousResponse, b'{"status":"error","error":{}}'),
    ],
)
def test_invalid_response(decoder, payload):
    """Reject malformed JSON, failure envelopes, and non-boolean values."""
    with pytest.raises(ResponseError):
        decoder.decode(payload)


def test_device_error_response():
    """Include the device error code and message in a structured failure."""
    data = orjson.dumps(
        {"status": "error", "error": {"code": 42, "message": "Access denied"}}
    )
    with pytest.raises(ResponseError, match="42: Access denied"):
        GetAllowAnonymousResponse.decode(data)


@pytest.mark.parametrize("allowed", [False, True])
def test_root_entity_decodes_documented_properties(allowed):
    """Decode all documented root properties and tolerate future additions."""
    data = orjson.dumps(
        {
            "status": "success",
            "data": {"allowAnonymous": allowed, "futureProperty": "ignored"},
        }
    )
    info = GetBasicDeviceInfoResponse.decode(data).data
    assert info.id == "0"
    assert info.allow_anonymous is allowed


def test_root_item_rejects_invalid_property():
    """Direct item decoding rejects invalid device property values."""
    with pytest.raises(ResponseError, match="Invalid basic device info"):
        BasicDeviceInfo.decode({"allowAnonymous": "false"})
