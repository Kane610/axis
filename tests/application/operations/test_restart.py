"""Test restarting a device with the one method it supports, after checking its identity."""

from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from axis.application import operations
from axis.application.errors import ErrorKind, OperationError
from axis.errors import (
    Forbidden,
    PathNotFound,
    RequestError,
    ResponseError,
    Unauthorized,
)

from tests.http_route_mock import Route

if TYPE_CHECKING:
    from axis.application.records import DeviceRecord
    from axis.device import AxisDevice

    from tests.http_route_mock import HttpRouteMock


@pytest.mark.parametrize(
    ("discovered", "supported", "firmware"),
    [(True, True, True), (True, False, False), (False, True, False)],
)
async def test_restart_selects_one_method(
    record: DeviceRecord,
    device: MagicMock,
    discovered: bool,
    supported: bool,
    firmware: bool,
) -> None:
    """Verify identity before choosing exactly one advertised or legacy command."""
    device.vapix.serial_number = record.serial
    device.vapix.api_discovery.update.return_value = discovered
    device.vapix.firmware_management.supported = supported
    device.vapix.firmware_management.reboot = AsyncMock()
    device.vapix.restart_cgi.restart = AsyncMock()
    await operations.restart_device(record, confirmed=True)
    device.vapix.basic_device_info.update.assert_awaited_once()
    assert device.vapix.firmware_management.reboot.await_count == int(firmware)
    assert device.vapix.restart_cgi.restart.await_count == int(not firmware)


async def test_restart_requires_confirmation_and_matching_identity(
    record: DeviceRecord, device: MagicMock
) -> None:
    """No device command is sent without confirmation and matching serial."""
    device.vapix.firmware_management.reboot = AsyncMock()
    device.vapix.restart_cgi.restart = AsyncMock()
    with pytest.raises(OperationError, match="confirmation"):
        await operations.restart_device(record)
    device.vapix.basic_device_info.update.assert_not_awaited()
    with pytest.raises(OperationError, match="identity differs"):
        await operations.restart_device(record, confirmed=True)
    device.vapix.api_discovery.update.assert_not_awaited()
    device.vapix.firmware_management.reboot.assert_not_awaited()
    device.vapix.restart_cgi.restart.assert_not_awaited()


@pytest.mark.parametrize(
    ("error", "kind", "unknown"),
    [
        (RequestError("secret"), ErrorKind.CONNECTION, True),
        (TimeoutError(), ErrorKind.TIMEOUT, True),
        (ResponseError("secret"), ErrorKind.RESPONSE, True),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
        (Unauthorized("secret"), ErrorKind.AUTHENTICATION, False),
        (PathNotFound("secret"), ErrorKind.UNSUPPORTED, False),
    ],
)
async def test_restart_failure_never_falls_back(
    record: DeviceRecord,
    device: MagicMock,
    error: Exception,
    kind: ErrorKind,
    unknown: bool,
) -> None:
    """A dispatched reboot is never repeated; failures do not expose secrets."""
    device.vapix.serial_number = record.serial
    device.vapix.firmware_management.supported = True
    device.vapix.firmware_management.reboot = AsyncMock(side_effect=error)
    device.vapix.restart_cgi.restart = AsyncMock()
    with pytest.raises(OperationError) as raised:
        await operations.restart_device(record, confirmed=True)
    assert raised.value.kind == kind
    assert raised.value.outcome_unknown is unknown
    assert "secret" not in str(raised.value)
    if unknown:
        assert "Restart outcome is unknown" in str(raised.value)
    elif kind == ErrorKind.PERMISSION:
        assert "Administrator permission" in str(raised.value)
    elif kind == ErrorKind.AUTHENTICATION:
        assert "authentication failed" in str(raised.value)
    device.vapix.firmware_management.reboot.assert_awaited_once()
    device.vapix.restart_cgi.restart.assert_not_awaited()


@pytest.mark.parametrize("advertised", [True, False])
async def test_restart_through_real_handlers(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    advertised: bool,
) -> None:
    """Mock HTTP endpoints and exercise real identity, discovery, and dispatch."""
    record.config.host = axis_device.config.host
    record.config.port = axis_device.config.port
    record.config.auth_scheme = "basic"
    properties = dict.fromkeys(
        (
            "Architecture",
            "Brand",
            "BuildDate",
            "Version",
            "HardwareID",
            "ProdFullName",
            "ProdNbr",
            "ProdShortName",
            "ProdType",
            "ProdVariant",
            "Soc",
            "SocSerialNumber",
            "WebURL",
        ),
        "",
    )
    properties["SerialNumber"] = record.serial
    identity = http_route_mock.post("/axis-cgi/basicdeviceinfo.cgi")
    assert isinstance(identity, Route)
    identity.respond(
        json={"apiVersion": "1.0", "context": "", "data": {"propertyList": properties}}
    )
    discovery = http_route_mock.post("/axis-cgi/apidiscovery.cgi")
    assert isinstance(discovery, Route)
    discovery.respond(
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "getApiList",
            "data": {
                "apiList": (
                    [{"id": "fwmgr", "name": "Firmware Management", "version": "1.0"}]
                    if advertised
                    else []
                )
            },
        }
    )
    firmware = http_route_mock.post("/axis-cgi/firmwaremanagement.cgi")
    legacy = http_route_mock.get("/axis-cgi/restart.cgi")
    assert isinstance(firmware, Route)
    assert isinstance(legacy, Route)
    firmware.respond(json={"apiVersion": "1.0", "method": "reboot", "data": {}})
    legacy.respond()
    await operations.restart_device(record, confirmed=True)
    assert identity.call_count == discovery.call_count == 1
    assert firmware.call_count == int(advertised)
    assert legacy.call_count == int(not advertised)
