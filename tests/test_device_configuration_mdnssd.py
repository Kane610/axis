"""Test the mDNS-SD Device Configuration API."""

from unittest.mock import AsyncMock, patch

import orjson
import pytest

from axis.errors import Forbidden, ResponseError
from axis.models.device_configuration.mdnssd import (
    DeviceService,
    DiscoveredDevice,
    DiscoveryRequest,
    DiscoveryResponse,
    GetEnabledResponse,
    GetFriendlyNameResponse,
    GetMdnsSdResponse,
    MdnsSd,
    SetEnabledRequest,
    SetFriendlyNameRequest,
)

ROOT = "/config/rest/mdnssd/v2"
CATALOG = {
    "mdnssd": {"v2": {"rest_api": ROOT, "state": "released", "version": "2.0.0"}}
}
DEVICE = {
    "deviceServices": [
        {
            "serviceName": "_axis-video._tcp",
            "servicePort": 80,
            "serviceTxt": "key=value",
        }
    ],
    "friendlyName": "Camera",
    "hostname": "camera.local.",
    "interface": "eth0",
    "ipv4Address": ["192.0.2.1"],
    "ipv6Address": ["fe80::1"],
}


async def test_cached_live_reads_and_catalog_invalidation(axis_device, http_route_mock):
    """Root reads cache both settings while property reads leave the cache unchanged."""
    config = axis_device.vapix.device_configuration
    handler = config.mdnssd_handler
    http_route_mock.get("/config/discover/apis").respond(json=CATALOG)
    http_route_mock.get(ROOT).respond(
        json={"status": "success", "data": {"enabled": True, "friendlyName": "Camera"}}
    )
    http_route_mock.get(f"{ROOT}/enabled").respond(
        json={"status": "success", "data": False}
    )
    http_route_mock.get(f"{ROOT}/friendlyName").respond(
        json={"status": "success", "data": "Live name"}
    )
    notifications = []
    handler.subscribe(notifications.append)

    assert not handler.supported
    await config.refresh_discovery()
    assert handler.supported
    assert await handler.update()
    assert handler.data_fresh
    assert handler["0"] == MdnsSd(id="0", enabled=True, friendly_name="Camera")
    assert notifications == ["0"]
    assert await handler.get_enabled() is False
    assert await handler.get_friendly_name() == "Live name"
    assert handler["0"].friendly_name == "Camera"
    await config.refresh_discovery()
    assert not handler.data_fresh


async def test_interface_inspection_uses_mdnssd_discovery(axis_device, http_route_mock):
    """Expose the supported configuration interface without triggering a scan."""
    vapix = axis_device.vapix
    config = vapix.device_configuration
    name = "device_configuration.mdnssd"
    assert vapix.interfaces()[name] is config.mdnssd_handler
    vapix.interfaces = lambda: {name: config.mdnssd_handler}
    http_route_mock.get("/config/discover/apis").respond(json=CATALOG)
    http_route_mock.get(ROOT).respond(
        json={"status": "success", "data": {"enabled": True, "friendlyName": "Camera"}}
    )
    discovery = http_route_mock.post(f"{ROOT}/discovery")
    state = (await vapix.inspect_interfaces(refresh_discovery=False, probe=True))[name]
    assert state.availability == "supported"
    assert state.configuration_api_id == "mdnssd"
    assert state.probe_succeeded
    assert state.items == 1
    assert discovery.call_count == 0


@pytest.mark.parametrize(
    ("method", "value", "path", "payload"),
    [
        ("set_enabled", False, "enabled", {"data": False}),
        ("set_enabled", True, "enabled", {"data": True}),
        ("set_friendly_name", "Front door", "friendlyName", {"data": "Front door"}),
    ],
)
async def test_writes_mark_cache_stale(
    method, value, path, payload, axis_device, http_route_mock
):
    """Send each documented property payload once and invalidate cached data."""
    config = axis_device.vapix.device_configuration
    handler = config.mdnssd_handler
    http_route_mock.get("/config/discover/apis").respond(json=CATALOG)
    http_route_mock.get(ROOT).respond(
        json={"status": "success", "data": {"enabled": True, "friendlyName": "Camera"}}
    )
    route = http_route_mock.patch(f"{ROOT}/{path}").respond(json={"status": "success"})
    await config.refresh_discovery()
    await handler.refresh()
    await getattr(handler, method)(value)
    assert not handler.data_fresh
    assert handler["0"].friendly_name == "Camera"
    assert route.call_count == 1
    assert orjson.loads(route.calls.last.request.content) == payload


@pytest.mark.parametrize(
    ("method", "value", "path"),
    [("set_enabled", False, "enabled"), ("set_friendly_name", "New", "friendlyName")],
)
async def test_failed_write_is_not_retried(
    method, value, path, axis_device, http_route_mock
):
    """An unauthorized or uncertain write must not leave the cache fresh."""
    config = axis_device.vapix.device_configuration
    handler = config.mdnssd_handler
    http_route_mock.get("/config/discover/apis").respond(json=CATALOG)
    http_route_mock.get(ROOT).respond(
        json={"status": "success", "data": {"enabled": True, "friendlyName": "Camera"}}
    )
    route = http_route_mock.patch(f"{ROOT}/{path}").respond(status_code=403)
    await config.refresh_discovery()
    await handler.refresh()
    with pytest.raises(Forbidden):
        await getattr(handler, method)(value)
    assert not handler.data_fresh
    assert route.call_count == 1


async def test_device_triggered_discovery(axis_device, http_route_mock):
    """Use the documented request and retain every returned device field."""
    config = axis_device.vapix.device_configuration
    handler = config.mdnssd_handler
    http_route_mock.get("/config/discover/apis").respond(json=CATALOG)
    route = http_route_mock.post(f"{ROOT}/discovery").respond(
        json={"status": "success", "data": [DEVICE]}
    )
    await config.refresh_discovery()
    with patch.object(
        axis_device.vapix, "_perform_request", wraps=axis_device.vapix._perform_request
    ) as perform:
        devices = await handler.discover(["_axis-video._tcp"], scan_seconds=15)
    assert route.call_count == 1
    assert orjson.loads(route.calls.last.request.content) == {
        "data": {"services": ["_axis-video._tcp"], "timeout": 15}
    }
    assert perform.await_args.kwargs["request_timeout"] == 30
    assert devices == [
        DiscoveredDevice(
            device_services=[
                DeviceService(name="_axis-video._tcp", port=80, txt="key=value")
            ],
            friendly_name="Camera",
            hostname="camera.local.",
            interface="eth0",
            ipv4_address=["192.0.2.1"],
            ipv6_address=["fe80::1"],
        )
    ]

    route.respond(
        json={"status": "error", "error": {"code": 100, "message": "mDNS-SD disabled"}}
    )
    with pytest.raises(ResponseError, match="100: mDNS-SD disabled"):
        await handler.discover(["_axis-video._tcp"], scan_seconds=1)


async def test_discovery_timeout_is_not_retried(axis_device, http_route_mock):
    """An uncertain network scan is sent only once."""
    config = axis_device.vapix.device_configuration
    http_route_mock.get("/config/discover/apis").respond(json=CATALOG)
    await config.refresh_discovery()
    with (
        patch.object(
            axis_device.vapix,
            "api_request_once",
            new_callable=AsyncMock,
            side_effect=TimeoutError,
        ) as send,
        pytest.raises(TimeoutError),
    ):
        await config.mdnssd_handler.discover(["_axis-video._tcp"], 2)
    send.assert_awaited_once()


async def test_failed_catalog_refresh_invalidates_child_data(
    axis_device, http_route_mock
):
    """A failed framework refresh makes all cached configuration settings stale."""
    config = axis_device.vapix.device_configuration
    discovery = http_route_mock.get("/config/discover/apis").respond(json=CATALOG)
    http_route_mock.get(ROOT).respond(
        json={"status": "success", "data": {"enabled": True, "friendlyName": "Camera"}}
    )
    await config.refresh_discovery()
    await config.mdnssd_handler.refresh()
    discovery.respond(status_code=403)
    with pytest.raises(Forbidden):
        await config.refresh_discovery()
    assert not config.mdnssd_handler.data_fresh
    assert not config.mdnssd_handler.supported


@pytest.mark.parametrize(
    ("request_type", "kwargs", "error"),
    [
        (SetEnabledRequest, {"enabled": 1}, TypeError),
        (SetFriendlyNameRequest, {"friendly_name": None}, TypeError),
        (DiscoveryRequest, {"services": "not-a-list", "timeout": 1}, TypeError),
        (DiscoveryRequest, {"services": [1], "timeout": 1}, TypeError),
        (DiscoveryRequest, {"services": [], "timeout": 0}, ValueError),
        (DiscoveryRequest, {"services": [], "timeout": 16}, ValueError),
        (DiscoveryRequest, {"services": [], "timeout": True}, ValueError),
    ],
)
def test_invalid_requests(request_type, kwargs, error):
    """Reject invalid inputs before sending a device request."""
    with pytest.raises(error):
        request_type(root=ROOT, **kwargs)


@pytest.mark.parametrize(
    ("decoder", "data"),
    [
        (GetMdnsSdResponse, {"enabled": 1, "friendlyName": "Camera"}),
        (GetMdnsSdResponse, {"enabled": True}),
        (GetEnabledResponse, 1),
        (GetFriendlyNameResponse, False),
        (DiscoveryResponse, {}),
        (DiscoveryResponse, [{}]),
        (DiscoveryResponse, [{**DEVICE, "deviceServices": [{"serviceName": "bad"}]}]),
        (DiscoveryResponse, [{**DEVICE, "ipv4Address": [1]}]),
    ],
)
def test_invalid_responses(decoder, data):
    """Do not present malformed device payloads as valid data."""
    with pytest.raises(ResponseError):
        decoder.decode(orjson.dumps({"status": "success", "data": data}))


@pytest.mark.parametrize(
    ("model", "data"),
    [(MdnsSd, {}), (DeviceService, {}), (DiscoveredDevice, {})],
)
def test_invalid_direct_model_decode(model, data):
    """Direct model decoding also validates device data."""
    with pytest.raises(ResponseError):
        model.decode(data)
