"""Test reading, scanning for, and changing network discovery (mDNS-SD) settings."""

import json
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from axis.errors import (
    Forbidden,
)

if TYPE_CHECKING:
    from app.application.records import DeviceRecord
    from axis.device import AxisDevice

    from tests.http_route_mock import HttpRouteMock


@pytest.mark.parametrize(
    ("field", "value", "method"),
    [
        ("enabled", False, "set_enabled"),
        ("friendly_name", "Front", "set_friendly_name"),
    ],
)
async def test_set_mdnssd_setting_checks_review_and_writes_once(
    record: DeviceRecord, device: MagicMock, field: str, value: object, method: str
) -> None:
    """Verify identity and both reviewed settings before one property write."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.device_configuration.mdnssd_handler
    handler.refresh = AsyncMock()
    handler.__getitem__.return_value = MagicMock(enabled=True, friendly_name="Camera")
    handler.set_enabled = AsyncMock()
    handler.set_friendly_name = AsyncMock()
    previous = {"enabled": True, "friendly_name": "Camera"}
    await operations.set_mdnssd_setting(record, field, previous, value, confirmed=True)
    getattr(handler, method).assert_awaited_once_with(value)

    with pytest.raises(OperationError, match="settings changed"):
        await operations.set_mdnssd_setting(
            record,
            field,
            {"enabled": False, "friendly_name": "Camera"},
            value,
            confirmed=True,
        )
    device.vapix.serial_number = "OTHER"
    with pytest.raises(OperationError, match="identity differs"):
        await operations.set_mdnssd_setting(
            record, field, previous, value, confirmed=True
        )
    getattr(handler, method).assert_awaited_once()


@pytest.mark.parametrize(
    ("field", "method", "value"),
    [
        ("enabled", "get_enabled", True),
        ("friendly_name", "get_friendly_name", "Camera"),
    ],
)
async def test_read_mdnssd_property(record, device, field, method, value):
    """Fetch only the requested live property after refreshing discovery."""
    config = device.vapix.device_configuration
    config.refresh_discovery = AsyncMock()
    handler = config.mdnssd_handler
    setattr(handler, method, AsyncMock(return_value=value))
    assert await operations.read_mdnssd_property(record, field) == value
    config.refresh_discovery.assert_awaited_once()
    getattr(handler, method).assert_awaited_once()


async def test_read_mdnssd_property_rejects_unknown(record):
    """Reject arbitrary property names before opening a device connection."""
    with pytest.raises(OperationError, match="Unknown mDNS-SD property"):
        await operations.read_mdnssd_property(record, "other")


async def test_discover_mdnssd_checks_identity_and_does_not_retry(record, device):
    """Send one scan on the verified device and normalize its result."""
    device.vapix.serial_number = record.serial
    config = device.vapix.device_configuration
    config.refresh_discovery = AsyncMock()
    config.mdnssd_handler.discover = AsyncMock(
        return_value=[{"hostname": "camera", "password": "hidden"}]
    )
    result = await operations.discover_mdnssd(
        record, ["_axis-video._tcp"], 5, confirmed=True
    )
    assert result == [{"hostname": "camera"}]
    config.mdnssd_handler.discover.assert_awaited_once_with(["_axis-video._tcp"], 5)
    device.vapix.serial_number = "OTHER"
    with pytest.raises(OperationError, match="identity differs"):
        await operations.discover_mdnssd(record, [], 1, confirmed=True)
    assert config.mdnssd_handler.discover.await_count == 1


@pytest.mark.parametrize(
    ("services", "seconds", "confirmed"),
    [
        ([], 1, False),
        ("bad", 1, True),
        ([1], 1, True),
        ([], 0, True),
        ([], 16, True),
        ([], True, True),
    ],
)
async def test_discover_mdnssd_rejects_invalid_input(
    record, services, seconds, confirmed
):
    """Reject unconfirmed scans and invalid parameters before contacting a device."""
    with pytest.raises(OperationError) as error:
        await operations.discover_mdnssd(record, services, seconds, confirmed=confirmed)
    assert error.value.kind == ErrorKind.VALIDATION


@pytest.mark.parametrize(
    ("error", "kind", "unknown"),
    [
        (TimeoutError(), ErrorKind.TIMEOUT, True),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
    ],
)
async def test_discover_mdnssd_reports_scan_errors(
    record, device, error, kind, unknown
):
    """Report uncertain scan outcomes and never retry a failed scan."""
    device.vapix.serial_number = record.serial
    config = device.vapix.device_configuration
    config.refresh_discovery = AsyncMock()
    config.mdnssd_handler.discover = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as failure:
        await operations.discover_mdnssd(record, [], 1, confirmed=True)
    assert failure.value.kind == kind
    assert failure.value.outcome_unknown is unknown
    assert "secret" not in str(failure.value)
    config.mdnssd_handler.discover.assert_awaited_once()


@pytest.mark.parametrize(
    ("field", "previous", "value", "confirmed"),
    [
        ("enabled", {"enabled": True, "friendly_name": "Camera"}, False, False),
        ("enabled", {"enabled": 1, "friendly_name": "Camera"}, False, True),
        ("enabled", {"enabled": True}, False, True),
        ("enabled", {"enabled": True, "friendly_name": "Camera"}, "false", True),
        ("friendly_name", {"enabled": True, "friendly_name": "Camera"}, False, True),
        ("unknown", {"enabled": True, "friendly_name": "Camera"}, "x", True),
    ],
)
async def test_set_mdnssd_rejects_invalid_input(
    record, field, previous, value, confirmed
):
    """Reject unconfirmed or malformed changes before opening a device session."""
    with pytest.raises(OperationError) as err:
        await operations.set_mdnssd_setting(
            record, field, previous, value, confirmed=confirmed
        )
    assert err.value.kind == ErrorKind.VALIDATION


@pytest.mark.parametrize(
    ("error", "kind", "unknown"),
    [
        (TimeoutError(), ErrorKind.TIMEOUT, True),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
    ],
)
async def test_set_mdnssd_reports_write_failure(record, device, error, kind, unknown):
    """Do not retry failed writes or leak device errors."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.device_configuration.mdnssd_handler
    handler.refresh = AsyncMock()
    handler.__getitem__.return_value = MagicMock(enabled=True, friendly_name="Camera")
    handler.set_enabled = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as err:
        await operations.set_mdnssd_setting(
            record,
            "enabled",
            {"enabled": True, "friendly_name": "Camera"},
            False,
            confirmed=True,
        )
    assert err.value.kind == kind
    assert err.value.outcome_unknown is unknown
    assert "secret" not in str(err.value)
    handler.set_enabled.assert_awaited_once()


async def test_set_mdnssd_through_real_handler(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Refresh configuration and send exactly one documented property write."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    monkeypatch.setattr(operations.mdnssd, "_identity", AsyncMock())
    axis_device.vapix.basic_device_info.initialized = True
    axis_device.vapix.basic_device_info.update_items(
        {"0": MagicMock(serial_number=record.serial)}
    )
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
    write = http_route_mock.patch(f"{root}/friendlyName").respond(
        json={"status": "success"}
    )
    await operations.set_mdnssd_setting(
        record,
        "friendly_name",
        {"enabled": True, "friendly_name": "Camera"},
        "Front",
        confirmed=True,
    )
    assert write.call_count == 1
    assert json.loads(write.calls.last.request.content) == {"data": "Front"}


async def test_mdnssd_web_operations_through_real_handler(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Read each property and run exactly one device-triggered scan."""
    monkeypatch.setattr(
        operations.connection, "AxisDevice", lambda _config: axis_device
    )
    monkeypatch.setattr(operations.mdnssd, "_identity", AsyncMock())
    axis_device.vapix.basic_device_info.initialized = True
    axis_device.vapix.basic_device_info.update_items(
        {"0": MagicMock(serial_number=record.serial)}
    )
    root = "/config/rest/mdnssd/v2"
    http_route_mock.get("/config/discover/apis").respond(
        json={
            "mdnssd": {
                "v2": {"rest_api": root, "state": "released", "version": "2.0.1"}
            }
        }
    )
    http_route_mock.get(f"{root}/enabled").respond(
        json={"status": "success", "data": True}
    )
    http_route_mock.get(f"{root}/friendlyName").respond(
        json={"status": "success", "data": "Camera"}
    )
    scan = http_route_mock.post(f"{root}/discovery").respond(
        json={"status": "success", "data": []}
    )
    assert await operations.read_mdnssd_property(record, "enabled") is True
    assert await operations.read_mdnssd_property(record, "friendly_name") == "Camera"
    assert (
        await operations.discover_mdnssd(record, ["_http._tcp"], 3, confirmed=True)
        == []
    )
    assert scan.call_count == 1
    assert json.loads(scan.calls.last.request.content) == {
        "data": {"services": ["_http._tcp"], "timeout": 3}
    }
