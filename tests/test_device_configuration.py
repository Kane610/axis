"""Test discovery of the VAPIX Device Configuration APIs."""

import pytest

from axis.errors import Forbidden, ResponseError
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
