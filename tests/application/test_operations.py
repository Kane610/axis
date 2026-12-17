"""Test device operations that manage HTTP sessions and return data without terminal output."""

import asyncio
from base64 import b64encode
from dataclasses import FrozenInstanceError, asdict, dataclass, replace
from datetime import UTC, datetime
from io import BytesIO
import json
from ssl import SSLError
from typing import TYPE_CHECKING, Any, get_type_hints
from unittest.mock import AsyncMock, MagicMock, patch
from urllib.parse import quote, quote_plus

from aiohttp import ClientConnectionError, ClientPayloadError, web
import pytest

from axis.application import operations
from axis.application.acap_catalog import Package
from axis.application.errors import ErrorKind, OperationError
from axis.application.firmware_catalog import FirmwareImage, FirmwareProduct
from axis.application.records import ConnectionSettings, DeviceRecord
from axis.errors import (
    Forbidden,
    LoginRequired,
    MethodNotAllowed,
    PathNotFound,
    RequestError,
    ResponseError,
    Unauthorized,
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
    UploadDigestError,
)
from axis.models.api_discovery import Api, ApiId, ApiStatus, ListApisRequest
from axis.models.applications.application import (
    ApplicationControlError,
    ApplicationStatus,
)
from axis.models.basic_device_info import GetAllPropertiesRequest
from axis.models.configuration import AuthScheme, Configuration, WebProtocol
from axis.models.event import Event, EventOperation, EventTopic
from axis.models.firmware_management import FirmwareManagementError, FirmwareStatus
from axis.models.light_control import GetLightInformationRequest
from axis.models.pir_sensor_configuration import PirSensorConfiguration
from axis.models.port_management import Port
from axis.models.pwdgrp_cgi import SecondaryGroup, User
from axis.rtsp import Signal

from tests.conftest import MockApiResponseSpec, bind_mock_api_request
from tests.http_route_mock import Route
from tests.test_api_discovery import GET_API_LIST_RESPONSE as API_DISCOVERY_RESPONSE
from tests.test_basic_device_info import (
    GET_ALL_PROPERTIES_RESPONSE as BASIC_DEVICE_INFO_RESPONSE,
)
from tests.test_device_configuration import catalog as configuration_catalog
from tests.test_light_control import (
    GET_LIGHT_INFORMATION_RESPONSE as LIGHT_CONTROL_RESPONSE,
)
from tests.test_mqtt import GET_CLIENT_STATUS_RESPONSE as MQTT_STATUS_RESPONSE

if TYPE_CHECKING:
    from axis.device import AxisDevice

    from tests.http_route_mock import HttpRouteMock

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable


@pytest.fixture
def record() -> DeviceRecord:
    """Provide complete persisted connection settings."""
    return DeviceRecord(
        serial="SERIAL",
        config=ConnectionSettings(
            host="camera.local", username="root", password="very-secret-value"
        ),
        alias="Front",
        model="Cached model",
    )


@pytest.fixture
def device(monkeypatch: pytest.MonkeyPatch) -> MagicMock:
    """Mock device transport, retaining real operation-owned aiohttp sessions."""
    instance = MagicMock()
    vapix = instance.vapix
    vapix.serial_number = "CURRENT"
    vapix.product_number = "M1234"
    vapix.product_full_name = "AXIS M1234"
    vapix.firmware_version = "12.1"
    vapix.initialize = AsyncMock()
    for handler in (
        vapix.basic_device_info,
        vapix.api_discovery,
        vapix.params,
        vapix.params.property_handler,
        vapix.params.brand_handler,
        vapix.event_instances,
    ):
        handler.update = AsyncMock(return_value=True)
        handler.items.return_value = {}
        handler.values.return_value = []
    vapix.users.list = AsyncMock(
        return_value={
            "alice": User("alice", admin=False, operator=False, viewer=True, ptz=False)
        }
    )
    vapix.users.create = AsyncMock(return_value="Created account.")
    vapix.users.modify = AsyncMock(return_value="Modified account.")
    vapix.users.delete = AsyncMock(return_value="Removed account.")
    vapix.inspect_interfaces = AsyncMock(return_value={})
    instance.stream.connection_status_callback = []
    instance.stream.background_tasks = set()

    def construct(config: Configuration) -> MagicMock:
        instance.config = config
        instance.connector = config.session.connector
        return instance

    monkeypatch.setattr(operations, "AxisDevice", construct)
    return instance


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


@pytest.fixture
def firmware_handler(record: DeviceRecord, device: MagicMock):
    """Provide an advertised firmware handler on the verified device."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.firmware_management
    handler.supported = True
    handler.status = AsyncMock(
        return_value=FirmwareStatus(
            "12", "part", inactive_firmware_version="11", is_committed=True
        )
    )
    handler.supported_versions = AsyncMock(return_value=["1.4"])
    handler.upgrade = AsyncMock(return_value="13")
    handler.upgrade_legacy = AsyncMock(return_value=b"<html>Uploading</html>")
    for action in ("commit", "rollback", "purge", "stop_auto", "factory_default"):
        setattr(handler, action, AsyncMock())
    return handler


async def test_read_firmware(record: DeviceRecord, firmware_handler) -> None:
    """Read firmware status and API versions after verifying identity."""
    result = await operations.read_firmware(record)
    assert result["versions"] == ["1.4"]
    assert result["status"]["inactive_firmware_version"] == "11"
    firmware_handler.status.assert_awaited_once()


async def test_probe_device_only_checks_reachability(
    record: DeviceRecord, device: MagicMock
) -> None:
    """A pong does not read identity or turn a transport failure into success."""
    device.vapix.probe = AsyncMock()
    await operations.probe_device(record)
    device.vapix.probe.assert_awaited_once()
    device.vapix.basic_device_info.update.assert_not_awaited()
    device.vapix.probe.side_effect = TimeoutError()
    with pytest.raises(OperationError) as caught:
        await operations.probe_device(record)
    assert caught.value.kind == ErrorKind.TIMEOUT


async def test_firmware_requires_confirmation_and_matching_review(
    record: DeviceRecord, firmware_handler
) -> None:
    """Do not write without confirmation or when firmware status changed."""
    with pytest.raises(OperationError, match="confirmation"):
        await operations.firmware_action(record, "rollback", {})
    with pytest.raises(OperationError, match="status changed"):
        await operations.firmware_action(record, "rollback", {}, confirmed=True)
    review = operations._firmware_review(firmware_handler.status.return_value, "")
    review["is_committed"] = 1
    with pytest.raises(OperationError, match="status changed"):
        await operations.firmware_action(record, "rollback", review, confirmed=True)
    firmware_handler.rollback.assert_not_awaited()


async def test_firmware_action_and_device_error(
    record: DeviceRecord, firmware_handler
) -> None:
    """Dispatch a reviewed write once and preserve a known device error code."""
    previous = operations._firmware_review(firmware_handler.status.return_value, "")
    await operations.firmware_action(record, "rollback", previous, confirmed=True)
    firmware_handler.rollback.assert_awaited_once()
    firmware_handler.rollback.side_effect = FirmwareManagementError(404, "missing")
    with pytest.raises(OperationError) as raised:
        await operations.firmware_action(record, "rollback", previous, confirmed=True)
    assert raised.value.device_code == 404
    assert not raised.value.outcome_unknown


async def test_firmware_permission_error_is_not_reported_as_uncertain(
    record: DeviceRecord, firmware_handler
) -> None:
    """A rejected account does not look like a potentially completed write."""
    previous = operations._firmware_review(firmware_handler.status.return_value, "")
    firmware_handler.rollback.side_effect = Forbidden()
    with pytest.raises(OperationError) as raised:
        await operations.firmware_action(record, "rollback", previous, confirmed=True)
    assert raised.value.kind == ErrorKind.PERMISSION
    assert not raised.value.outcome_unknown


async def test_firmware_upgrade_and_unknown_outcome(
    record: DeviceRecord, firmware_handler
) -> None:
    """Upgrade once and distinguish a lost response from success."""
    previous = operations._firmware_review(firmware_handler.status.return_value, "")
    image = BytesIO(b"firmware")
    assert (
        await operations.upgrade_firmware(record, image, previous, confirmed=True)
        == "13"
    )
    firmware_handler.upgrade.assert_awaited_once()
    firmware_handler.upgrade.side_effect = TimeoutError()
    with pytest.raises(OperationError, match="outcome is unknown") as raised:
        await operations.upgrade_firmware(record, image, previous, confirmed=True)
    assert raised.value.outcome_unknown
    firmware_handler.upgrade_legacy.assert_not_awaited()


async def test_catalog_upgrade_checks_live_hardware(
    record: DeviceRecord, device: MagicMock, firmware_handler
) -> None:
    """Do not send a catalog image when the live hardware no longer matches."""
    image = FirmwareImage(
        "P_1_2.bin",
        "a" * 64,
        10,
        "1.2",
        (FirmwareProduct("P", "ABC"),),
        (),
        (),
        "archive",
    )
    device.vapix.product_number = "P"
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info.__getitem__.return_value.hardware_id = "XYZ"
    previous = operations._firmware_review(firmware_handler.status.return_value, "")
    with pytest.raises(OperationError, match="no longer matches"):
        await operations.upgrade_firmware(
            record,
            BytesIO(b"firmware"),
            previous,
            reviewed_image=image,
            confirmed=True,
        )
    firmware_handler.upgrade.assert_not_awaited()
    device.vapix.basic_device_info.__getitem__.return_value.hardware_id = "ABC"
    await operations.upgrade_firmware(
        record, BytesIO(b"firmware"), previous, reviewed_image=image, confirmed=True
    )
    firmware_handler.upgrade.assert_awaited_once()


async def test_firmware_preflight_requires_identity_and_support(
    record: DeviceRecord, device: MagicMock, firmware_handler
) -> None:
    """Never read a different device or offer modern actions on a legacy one."""
    device.vapix.serial_number = "OTHER"
    with pytest.raises(OperationError, match="identity differs"):
        await operations.read_firmware(record)
    firmware_handler.status.assert_not_awaited()
    device.vapix.serial_number = record.serial
    firmware_handler.supported = False
    with pytest.raises(OperationError, match="unavailable"):
        await operations.firmware_action(record, "commit", {}, confirmed=True)
    firmware_handler.status.assert_not_awaited()


@pytest.mark.parametrize("discovered", [False, True])
async def test_legacy_firmware_read_and_upgrade(
    record: DeviceRecord, device: MagicMock, firmware_handler, discovered: bool
) -> None:
    """Review legacy identity, upload once, and never assume HTML confirms success."""
    device.vapix.basic_device_info.update.return_value = False
    device.vapix.api_discovery.update.return_value = discovered
    firmware_handler.supported = False
    result = await operations.read_firmware(record)
    previous = result["status"].copy()
    assert previous.pop("time_to_rollback") is None
    assert previous["active_firmware_version"] == "12.1"
    assert previous["active_firmware_part"] is None
    assert previous["is_committed"] is None
    assert result["versions"] == []
    device.vapix.params.property_handler.update.assert_awaited_once()
    firmware_handler.status.assert_not_awaited()
    firmware_handler.supported_versions.assert_not_awaited()
    image = BytesIO(b"firmware")
    with pytest.raises(OperationError, match="result is unconfirmed") as caught:
        await operations.upgrade_firmware(
            record, image, previous, factory_default_mode="hard", confirmed=True
        )
    assert caught.value.outcome_unknown
    firmware_handler.upgrade_legacy.assert_awaited_once_with(
        image, factory_default=True
    )
    firmware_handler.upgrade.assert_not_awaited()


@pytest.mark.parametrize("version", ["", "unknown", "n/a"])
async def test_legacy_firmware_requires_known_version(
    record: DeviceRecord, device: MagicMock, firmware_handler, version: str
) -> None:
    """Missing installed firmware cannot become a reviewed legacy upgrade."""
    firmware_handler.supported = False
    device.vapix.firmware_version = version
    with pytest.raises(OperationError, match="installed firmware version"):
        await operations.read_firmware(record)


@pytest.mark.parametrize(
    "options",
    [
        {"factory_default_mode": "soft"},
        {"auto_commit": "never"},
        {"auto_rollback": "10"},
    ],
)
async def test_legacy_upgrade_rejects_modern_options_and_stale_reviews(
    record: DeviceRecord, device: MagicMock, firmware_handler, options
) -> None:
    """Do not ignore unsupported options or an installed-version/protocol change."""
    firmware_handler.supported = False
    previous = (await operations.read_firmware(record))["status"]
    previous.pop("time_to_rollback")
    with pytest.raises(OperationError, match="Legacy upgrades support"):
        await operations.upgrade_firmware(
            record, BytesIO(b"firmware"), previous, **options, confirmed=True
        )
    device.vapix.firmware_version = "12.2"
    with pytest.raises(OperationError, match="status changed"):
        await operations.upgrade_firmware(
            record, BytesIO(b"firmware"), previous, confirmed=True
        )
    firmware_handler.supported = True
    with pytest.raises(OperationError, match="status changed"):
        await operations.upgrade_firmware(
            record, BytesIO(b"firmware"), previous, confirmed=True
        )
    firmware_handler.upgrade_legacy.assert_not_awaited()
    firmware_handler.upgrade.assert_not_awaited()


async def test_legacy_upgrade_timeout_is_not_retried(
    record: DeviceRecord, firmware_handler
) -> None:
    """An uncertain legacy upload never falls through to another firmware write."""
    firmware_handler.supported = False
    previous = (await operations.read_firmware(record))["status"]
    previous.pop("time_to_rollback")
    firmware_handler.upgrade_legacy.side_effect = TimeoutError()
    with pytest.raises(OperationError) as caught:
        await operations.upgrade_firmware(
            record, BytesIO(b"firmware"), previous, confirmed=True
        )
    assert caught.value.outcome_unknown
    firmware_handler.upgrade_legacy.assert_awaited_once()
    firmware_handler.upgrade.assert_not_awaited()


async def test_upgrade_rejects_uncommitted_and_invalid_options(
    record: DeviceRecord, firmware_handler
) -> None:
    """Reject invalid options and an upgrade over uncommitted firmware."""
    status = FirmwareStatus("12", "part", "11", False)
    firmware_handler.status.return_value = status
    previous = operations._firmware_review(status, "")
    with pytest.raises(OperationError, match="Invalid automatic rollback"):
        await operations.upgrade_firmware(
            record, BytesIO(b"firmware"), previous, auto_rollback="-1", confirmed=True
        )
    with pytest.raises(OperationError, match="Commit the active firmware"):
        await operations.upgrade_firmware(
            record, BytesIO(b"firmware"), previous, confirmed=True
        )
    firmware_handler.upgrade.assert_not_awaited()
    with pytest.raises(OperationError, match="explicit confirmation"):
        await operations.upgrade_firmware(record, BytesIO(b"firmware"), previous)


async def test_factory_default_mode_is_sent_once(
    record: DeviceRecord, firmware_handler
) -> None:
    """Send only the confirmed and reviewed factory default mode."""
    previous = operations._firmware_review(firmware_handler.status.return_value, "")
    await operations.firmware_action(
        record, "factory_default", previous, mode="hard", confirmed=True
    )
    firmware_handler.factory_default.assert_awaited_once_with("hard")


@pytest.mark.parametrize(
    ("action", "status"),
    [
        ("rollback", FirmwareStatus("12", "part")),
        ("purge", FirmwareStatus("12", "part", "11", False)),
        ("commit", FirmwareStatus("12", "part", "11", True)),
        ("stop_auto", FirmwareStatus("12", "part", "11", False)),
    ],
)
async def test_firmware_unavailable_action(
    record: DeviceRecord, firmware_handler, action, status
) -> None:
    """Reject actions that are incompatible with the latest device status."""
    firmware_handler.status.return_value = status
    previous = operations._firmware_review(status, "")
    with pytest.raises(OperationError, match="not available"):
        await operations.firmware_action(record, action, previous, confirmed=True)
    getattr(firmware_handler, action).assert_not_awaited()


async def test_set_pir_sensitivity_checks_review_and_writes_once(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Write only the reviewed configurable sensor on the verified device."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.pir_sensor_configuration
    handler.api_version = "1.0"
    handler.list_sensors = AsyncMock(
        return_value={"0": PirSensorConfiguration("0", True, 0.5)}
    )
    device.vapix.api_request_once = AsyncMock(
        return_value=MagicMock(data=b'{"method":"setSensitivity"}')
    )
    await operations.set_pir_sensitivity(record, 0, 0.5, 0.75, confirmed=True)
    request = device.vapix.api_request_once.await_args.args[0]
    assert json.loads(request.content)["params"] == {"id": 0, "sensitivity": 0.75}

    with pytest.raises(OperationError, match="sensor changed"):
        await operations.set_pir_sensitivity(record, 0, 0.25, 0.75, confirmed=True)
    handler.list_sensors.return_value = {"0": PirSensorConfiguration("0", False, 0.5)}
    with pytest.raises(OperationError, match="sensor changed"):
        await operations.set_pir_sensitivity(record, 0, 0.5, 0.75, confirmed=True)
    device.vapix.serial_number = "OTHER"
    with pytest.raises(OperationError, match="identity differs"):
        await operations.set_pir_sensitivity(record, 0, 0.5, 0.75, confirmed=True)
    with pytest.raises(OperationError, match="confirmation"):
        await operations.set_pir_sensitivity(record, 0, 0.5, 0.75)
    for invalid in (-0.1, 1.1, float("nan"), True):
        with pytest.raises(OperationError, match="values from 0 to 1"):
            await operations.set_pir_sensitivity(
                record, 0, 0.5, invalid, confirmed=True
            )
    device.vapix.api_request_once.assert_awaited_once()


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
    monkeypatch.setattr(operations, "AxisDevice", lambda _config: axis_device)
    monkeypatch.setattr(operations, "_identity", AsyncMock())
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
    monkeypatch.setattr(operations, "AxisDevice", lambda _config: axis_device)
    monkeypatch.setattr(operations, "_identity", AsyncMock())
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


async def test_set_port_configuration_checks_snapshot_and_writes_once(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Write only reported settings after verifying identity and the full snapshot."""
    device.vapix.serial_number = record.serial
    raw = {
        "Configurable": True,
        "Direction": "input",
        "Input": {"Name": "Door", "Trig": "open"},
        "Output": {"Mode": "bistable", "DelayTime": 1},
    }
    previous = {
        "direction": "input",
        "input_name": "Door",
        "input_trigger": "open",
        "output_mode": "bistable",
        "output_delay_time": "1",
    }
    device.vapix.api_request = AsyncMock(
        return_value=MagicMock(data={"IOPort": {"I0": raw}})
    )
    device.vapix.api_request_once = AsyncMock(return_value=MagicMock(data=b"OK\n"))
    await operations.set_port_configuration(
        record, "0", previous, True, {"input_name": "Front door"}, confirmed=True
    )
    request = device.vapix.api_request_once.await_args.args[0]
    assert request.params == {
        "action": "update",
        "IOPort.I0.Input.Name": "Front door",
    }
    with pytest.raises(OperationError, match="changed"):
        await operations.set_port_configuration(
            record,
            "0",
            previous | {"input_name": "Old"},
            True,
            {"input_name": "New"},
            confirmed=True,
        )
    raw["Configurable"] = False
    with pytest.raises(OperationError, match="changed"):
        await operations.set_port_configuration(
            record, "0", previous, False, {"direction": "output"}, confirmed=True
        )
    await operations.set_port_configuration(
        record, "0", previous, False, {"input_trigger": "closed"}, confirmed=True
    )
    assert device.vapix.api_request_once.await_count == 2


async def test_set_managed_port_verifies_and_writes_reviewed_values(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Use setPorts for reviewed settings and output state, including fixed ports."""
    device.vapix.serial_number = record.serial
    port = Port(
        id="relay",
        configurable=False,
        direction="output",
        name="Door",
        normal_state="open",
        state="closed",
        usage="Door",
        readonly=False,
    )
    previous = {
        "configurable": False,
        "direction": "output",
        "name": "Door",
        "normal_state": "open",
        "readonly": False,
        "state": "closed",
        "usage": "Door",
    }
    handler = device.vapix.io_port_management
    handler.api_version = "1.1"
    handler.get_ports = AsyncMock(return_value={"relay": port})
    device.vapix.api_request_once = AsyncMock(
        return_value=MagicMock(data=b'{"method":"setPorts","data":{"ports":["relay"]}}')
    )
    await operations.set_managed_port(
        record,
        "relay",
        previous,
        {"name": "Gate", "normal_state": "closed"},
        confirmed=True,
    )
    sent = json.loads(device.vapix.api_request_once.await_args.args[0].content)
    assert sent["apiVersion"] == "1.1"
    assert sent["params"] == {
        "ports": [{"port": "relay", "name": "Gate", "normalState": "closed"}]
    }
    await operations.set_managed_port(
        record, "relay", previous, {"state": "open"}, confirmed=True
    )
    sent = json.loads(device.vapix.api_request_once.await_args.args[0].content)
    assert sent["params"] == {"ports": [{"port": "relay", "state": "open"}]}
    for changed, settings in (
        ({"name": "Old"}, {"name": "Gate"}),
        ({"state": "open"}, {"state": "open"}),
        ({"state": "open"}, {"normal_state": "closed"}),
        ({}, {"direction": "input"}),
    ):
        with pytest.raises(OperationError, match="changed or is read-only"):
            await operations.set_managed_port(
                record, "relay", previous | changed, settings, confirmed=True
            )
    handler.get_ports.return_value = {"relay": replace(port, readonly=True)}
    with pytest.raises(OperationError, match="read-only"):
        await operations.set_managed_port(
            record,
            "relay",
            previous | {"readonly": True},
            {"name": "Gate"},
            confirmed=True,
        )
    handler.get_ports.return_value = {
        "relay": replace(port, direction="input", state="open")
    }
    await operations.set_managed_port(
        record,
        "relay",
        previous | {"direction": "input"},
        {"name": "Gate"},
        confirmed=True,
    )
    assert device.vapix.api_request_once.await_count == 3


@pytest.mark.parametrize(
    "response",
    [
        b"invalid",
        b'{"method":"other"}',
        b'{"method":"setPorts","error":{"code":"invalid"}}',
        b'{"method":"setPorts","data":{"ports":[]}}',
        b'{"method":"setPorts","error":{"code":2104,"details":{"propertyName":"name"}}}',
    ],
)
async def test_set_managed_port_rejects_unsuccessful_responses(
    record: DeviceRecord, device: MagicMock, response: bytes
) -> None:
    """Do not report malformed or partly applied changes as success."""
    device.vapix.serial_number = record.serial
    port = Port("0", True, "output", "Door", "open", "closed", "")
    device.vapix.io_port_management.get_ports = AsyncMock(return_value={"0": port})
    device.vapix.api_request_once = AsyncMock(return_value=MagicMock(data=response))
    previous = {
        "configurable": True,
        "direction": "output",
        "name": "Door",
        "normal_state": "open",
        "readonly": False,
        "state": "closed",
        "usage": "",
    }
    with pytest.raises(OperationError) as exc:
        await operations.set_managed_port(
            record, "0", previous, {"name": "New"}, confirmed=True
        )
    assert exc.value.outcome_unknown
    device.vapix.api_request_once.assert_awaited_once()


async def test_set_managed_port_rejects_invalid_and_stale_requests(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Reject invalid inputs and stale or ineligible ports before sending a write."""
    previous = {
        "configurable": True,
        "direction": "input",
        "name": "Door",
        "normal_state": "open",
        "readonly": False,
        "state": "open",
        "usage": "",
    }
    for port_id, snapshot, settings, confirmed in (
        ("", previous, {"name": "New"}, True),
        ("0", {}, {"name": "New"}, True),
        ("0", previous | {"readonly": 0}, {"name": "New"}, True),
        ("0", previous, {}, True),
        ("0", previous, {"direction": "invalid"}, True),
        ("0", previous, {"state": "invalid"}, True),
        ("0", previous, {"state": "open", "name": "New"}, True),
        ("0", previous, {"name": "New"}, False),
    ):
        with pytest.raises(OperationError, match="valid reviewed settings"):
            await operations.set_managed_port(
                record, port_id, snapshot, settings, confirmed=confirmed
            )
    with pytest.raises(OperationError, match="identity differs"):
        await operations.set_managed_port(
            record, "0", previous, {"name": "New"}, confirmed=True
        )
    device.vapix.serial_number = record.serial
    handler = device.vapix.io_port_management
    port = Port("0", True, "input", "Door", "open", "open", "")
    handler.get_ports = AsyncMock(return_value={})
    for ports, settings in (
        ({}, {"name": "New"}),
        ({"0": port}, {"state": "closed"}),
        (
            {"0": replace(port, state="closed")},
            {"direction": "output", "normal_state": "closed"},
        ),
    ):
        handler.get_ports.return_value = ports
        with pytest.raises(OperationError, match="changed or is read-only"):
            await operations.set_managed_port(
                record, "0", previous, settings, confirmed=True
            )
    device.vapix.api_request_once.assert_not_called()


@pytest.mark.parametrize(
    ("error", "unknown"),
    [(RequestError("secret"), True), (Forbidden("secret"), False)],
)
async def test_set_managed_port_write_failures(
    record: DeviceRecord, device: MagicMock, error: Exception, unknown: bool
) -> None:
    """Send no retries and distinguish uncertain transport outcomes from permissions."""
    device.vapix.serial_number = record.serial
    port = Port("0", True, "output", "Door", "open", "closed", "")
    device.vapix.io_port_management.get_ports = AsyncMock(return_value={"0": port})
    device.vapix.api_request_once = AsyncMock(side_effect=error)
    previous = {
        "configurable": True,
        "direction": "output",
        "name": "Door",
        "normal_state": "open",
        "readonly": False,
        "state": "closed",
        "usage": "",
    }
    with pytest.raises(OperationError) as exc:
        await operations.set_managed_port(
            record, "0", previous, {"name": "New"}, confirmed=True
        )
    assert exc.value.outcome_unknown is unknown
    device.vapix.api_request_once.assert_awaited_once()


async def test_set_managed_port_through_real_handlers(
    record: DeviceRecord, axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Verify discovery, port reads, and the single setPorts HTTP request."""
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
                "apiList": [
                    {"id": "io-port-management", "name": "IO", "version": "1.0"}
                ]
            },
        }
    )
    route = http_route_mock.post("/axis-cgi/io/portmanagement.cgi")
    assert isinstance(route, Route)
    previous = {
        "configurable": True,
        "direction": "output",
        "name": "Relay",
        "normal_state": "closed",
        "readonly": False,
        "state": "closed",
        "usage": "",
    }

    def reply(request) -> None:
        body = json.loads(request.content)
        if body["method"] == "getPorts":
            route.respond(
                json={
                    "apiVersion": "1.0",
                    "context": "",
                    "method": "getPorts",
                    "data": {
                        "numberOfPorts": 1,
                        "items": [
                            {
                                "port": "0",
                                "configurable": True,
                                "direction": "output",
                                "name": "Relay",
                                "normalState": "closed",
                                "state": "closed",
                                "usage": "",
                            }
                        ],
                    },
                }
            )
        else:
            assert body["method"] == "setPorts"
            assert body["apiVersion"] == "1.0"
            assert body["params"] == {"ports": [{"port": "0", "state": "open"}]}
            route.respond(json={"method": "setPorts", "data": {"ports": ["0"]}})

    route.expect_request(reply)
    await operations.set_managed_port(
        record, "0", previous, {"state": "open"}, confirmed=True
    )
    assert route.call_count == 2


async def test_read_and_set_port_output_states(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Read output activity and send exactly one reviewed action."""
    device.vapix.serial_number = record.serial
    parameters = MagicMock(
        data={
            "IOPort": {
                "I0": {"Direction": "input"},
                "I1": {"Direction": "output"},
                "I2": {"Direction": "output"},
            }
        }
    )
    states = MagicMock(data=b"port2=active\nport3=inactive\n")
    device.vapix.api_request = AsyncMock(side_effect=[parameters, states])
    assert await operations.read_port_states(record) == {"1": True, "2": False}
    request = device.vapix.api_request.await_args.args[0]
    assert request.params == {"checkactive": "2,3"}

    device.vapix.api_request.side_effect = [parameters, states]
    device.vapix.api_request_once = AsyncMock(return_value=MagicMock(data=b""))
    await operations.set_port_state(record, "1", True, False, confirmed=True)
    assert device.vapix.api_request_once.await_args.args[0].params == {"action": "2:\\"}

    device.vapix.api_request.side_effect = [parameters, states]
    await operations.set_port_state(record, "2", False, True, confirmed=True)
    assert device.vapix.api_request_once.await_args.args[0].params == {"action": "3:/"}

    for port_id, previous in (("0", False), ("1", False), ("5", False)):
        device.vapix.api_request.side_effect = [parameters, states]
        with pytest.raises(OperationError, match="state or direction changed"):
            await operations.set_port_state(
                record, port_id, previous, not previous, confirmed=True
            )
    assert device.vapix.api_request_once.await_count == 2


@pytest.mark.parametrize(
    "body",
    [
        b"port2=unknown\n",
        b"port3=active\n",
        b"port2=active\nport2=active\n",
        b"\xff",
        b"",
    ],
)
async def test_read_port_states_rejects_malformed_responses(
    record: DeviceRecord, device: MagicMock, body: bytes
) -> None:
    """Do not present malformed or incomplete responses as known states."""
    device.vapix.serial_number = record.serial
    device.vapix.api_request = AsyncMock(
        side_effect=[
            MagicMock(data={"IOPort": {"I1": {"Direction": "output"}}}),
            MagicMock(data=body),
        ]
    )
    with pytest.raises(OperationError) as exc:
        await operations.read_port_states(record)
    assert exc.value.kind == ErrorKind.RESPONSE


async def test_port_output_state_validation_and_missing_ports(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Require confirmation and reject changed identity or unavailable outputs."""
    device.vapix.api_request = AsyncMock()
    device.vapix.api_request_once = AsyncMock()
    for port_id, previous, active, confirmed in (
        ("0", False, True, False),
        ("0", False, False, True),
        ("01", False, True, True),
        ("0", 0, True, True),
    ):
        with pytest.raises(OperationError, match="require"):
            await operations.set_port_state(
                record, port_id, previous, active, confirmed=confirmed
            )
    with pytest.raises(OperationError, match="identity differs"):
        await operations.read_port_states(record)
    with pytest.raises(OperationError, match="identity differs"):
        await operations.set_port_state(record, "0", False, True, confirmed=True)
    device.vapix.serial_number = record.serial
    device.vapix.api_request.return_value = MagicMock(
        data={"IOPort": {"I0": {"Direction": "input"}}}
    )
    assert await operations.read_port_states(record) == {}
    with pytest.raises(OperationError, match="state or direction changed"):
        await operations.set_port_state(record, "0", False, True, confirmed=True)
    device.vapix.api_request.return_value = MagicMock(data={})
    with pytest.raises(OperationError) as exc:
        await operations.read_port_states(record)
    assert exc.value.kind == ErrorKind.RESPONSE
    device.vapix.api_request_once.assert_not_awaited()


@pytest.mark.parametrize(
    ("error", "kind", "unknown"),
    [
        (RequestError("secret"), ErrorKind.CONNECTION, True),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
    ],
)
async def test_port_output_write_errors(
    record: DeviceRecord,
    device: MagicMock,
    error: Exception,
    kind: ErrorKind,
    unknown: bool,
) -> None:
    """Report transport failures without retrying the output action."""
    device.vapix.serial_number = record.serial
    device.vapix.api_request = AsyncMock(
        side_effect=[
            MagicMock(data={"IOPort": {"I0": {"Direction": "output"}}}),
            MagicMock(data=b"port1=inactive\n"),
        ]
    )
    device.vapix.api_request_once = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as exc:
        await operations.set_port_state(record, "0", False, True, confirmed=True)
    assert exc.value.kind == kind
    assert exc.value.outcome_unknown is unknown
    assert "secret" not in str(exc.value)
    device.vapix.api_request_once.assert_awaited_once()


async def test_port_output_nonempty_write_response_is_uncertain(
    record: DeviceRecord, device: MagicMock
) -> None:
    """An unexpected action response does not imply the output changed."""
    device.vapix.serial_number = record.serial
    device.vapix.api_request = AsyncMock(
        side_effect=[
            MagicMock(data={"IOPort": {"I0": {"Direction": "output"}}}),
            MagicMock(data=b"port1=inactive\n"),
        ]
    )
    device.vapix.api_request_once = AsyncMock(return_value=MagicMock(data=b"# Error"))
    with pytest.raises(OperationError, match="outcome is unknown") as exc:
        await operations.set_port_state(record, "0", False, True, confirmed=True)
    assert exc.value.outcome_unknown
    device.vapix.api_request_once.assert_awaited_once()


async def test_port_output_action_through_real_handlers(
    record: DeviceRecord, axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Verify the actual one-based state check and encoded output action."""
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
    parameters = http_route_mock.post("/axis-cgi/param.cgi")
    assert isinstance(parameters, Route)
    parameters.respond(
        content=b"root.IOPort.I0.Direction=input\nroot.IOPort.I1.Direction=output\n",
        headers={"Content-Type": "text/plain; charset=utf-8"},
    )
    port = http_route_mock.get("/axis-cgi/io/port.cgi")
    assert isinstance(port, Route)

    def reply(request) -> None:
        if "checkactive" in request.url.params:
            assert request.url.params["checkactive"] == "2"
            port.respond(text="port2=inactive\n")
        else:
            assert request.url.params == {"action": "2:/"}
            port.respond(text="")

    port.expect_request(reply)
    await operations.set_port_state(record, "1", False, True, confirmed=True)
    assert [dict(call.request.url.params) for call in port.calls] == [
        {"checkactive": "2"},
        {"action": "2:/"},
    ]


async def test_set_port_configuration_rejects_invalid_and_uncertain_writes(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Reject invalid changes and surface unconfirmed device write outcomes."""
    device.vapix.serial_number = record.serial
    device.vapix.api_request = AsyncMock(
        return_value=MagicMock(
            data={"IOPort": {"I0": {"Direction": "input", "Configurable": True}}}
        )
    )
    device.vapix.api_request_once = AsyncMock(return_value=MagicMock(data=b"# Error"))
    previous = {"direction": "input"}
    for port_id, settings, confirmed in (
        ("0", {"direction": "unknown"}, True),
        ("0", {"input_name": "name"}, True),
        ("0", {"direction": "output"}, False),
        ("../0", {"direction": "output"}, True),
    ):
        with pytest.raises(OperationError, match="requires valid"):
            await operations.set_port_configuration(
                record, port_id, previous, True, settings, confirmed=confirmed
            )
    with pytest.raises(OperationError, match="outcome is unknown") as exc:
        await operations.set_port_configuration(
            record, "0", previous, True, {"direction": "output"}, confirmed=True
        )
    assert exc.value.outcome_unknown
    device.vapix.api_request_once.assert_awaited_once()


@pytest.mark.parametrize(
    ("error", "kind", "unknown"),
    [
        (RequestError("secret"), ErrorKind.CONNECTION, True),
        (TimeoutError(), ErrorKind.TIMEOUT, True),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
    ],
)
async def test_set_port_configuration_write_failure(
    record: DeviceRecord,
    device: MagicMock,
    error: Exception,
    kind: ErrorKind,
    unknown: bool,
) -> None:
    """Do not retry failed writes, and do not leak device error details."""
    device.vapix.serial_number = record.serial
    device.vapix.api_request = AsyncMock(
        return_value=MagicMock(
            data={"IOPort": {"I0": {"Direction": "input", "Configurable": True}}}
        )
    )
    device.vapix.api_request_once = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as exc:
        await operations.set_port_configuration(
            record,
            "0",
            {"direction": "input"},
            True,
            {"direction": "output"},
            confirmed=True,
        )
    assert exc.value.kind == kind
    assert exc.value.outcome_unknown is unknown
    assert "secret" not in str(exc.value)
    device.vapix.api_request_once.assert_awaited_once()


async def test_set_port_configuration_rejects_wrong_device(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Never read or write port settings on a different device."""
    device.vapix.api_request = AsyncMock()
    device.vapix.api_request_once = AsyncMock()
    with pytest.raises(OperationError, match="identity differs"):
        await operations.set_port_configuration(
            record,
            "0",
            {"direction": "input"},
            True,
            {"direction": "output"},
            confirmed=True,
        )
    device.vapix.api_request.assert_not_awaited()
    device.vapix.api_request_once.assert_not_awaited()


async def test_set_port_configuration_through_real_handlers(
    record: DeviceRecord, axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Read the actual parameter group and send one encoded update request."""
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
    read = http_route_mock.post("/axis-cgi/param.cgi")
    assert isinstance(read, Route)
    read.respond(
        content=(
            b"root.IOPort.I0.Configurable=yes\n"
            b"root.IOPort.I0.Direction=input\n"
            b"root.IOPort.I0.Input.Name=Door\n"
        ),
        headers={"Content-Type": "text/plain; charset=utf-8"},
    )
    write = http_route_mock.get("/axis-cgi/param.cgi")
    assert isinstance(write, Route)
    write.respond(text="OK\n")
    await operations.set_port_configuration(
        record,
        "0",
        {"direction": "input", "input_name": "Door"},
        True,
        {"input_name": "Door & gate"},
        confirmed=True,
    )
    assert read.call_count == 1
    assert write.call_count == 1
    assert write.calls.last.request.url.params == {
        "action": "update",
        "IOPort.I0.Input.Name": "Door & gate",
    }


async def test_set_pir_sensitivity_reports_device_and_uncertain_errors(
    record: DeviceRecord, device: MagicMock
) -> None:
    """A device rejection is not success; malformed replies are uncertain."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.pir_sensor_configuration
    handler.list_sensors = AsyncMock(
        return_value={"0": PirSensorConfiguration("0", True, 0.5)}
    )
    device.vapix.api_request_once = AsyncMock(
        return_value=MagicMock(
            data=b'{"method":"setSensitivity","error":{"code":2201}}'
        )
    )
    with pytest.raises(OperationError, match="code 2201") as exc:
        await operations.set_pir_sensitivity(record, 0, 0.5, 1, confirmed=True)
    assert not exc.value.outcome_unknown
    for data in (
        b"invalid",
        b'{"method":"other"}',
        b'{"method":"setSensitivity","error":{"code":"invalid"}}',
    ):
        device.vapix.api_request_once.return_value.data = data
        with pytest.raises(OperationError, match="outcome is unknown") as exc:
            await operations.set_pir_sensitivity(record, 0, 0.5, 1, confirmed=True)
        assert exc.value.outcome_unknown


@pytest.mark.parametrize(
    ("error", "kind", "unknown"),
    [
        (RequestError("secret"), ErrorKind.CONNECTION, True),
        (TimeoutError(), ErrorKind.TIMEOUT, True),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
    ],
)
async def test_set_pir_sensitivity_write_failure(
    record: DeviceRecord,
    device: MagicMock,
    error: Exception,
    kind: ErrorKind,
    unknown: bool,
) -> None:
    """Report uncertain writes without repeating them or leaking device errors."""
    device.vapix.serial_number = record.serial
    device.vapix.pir_sensor_configuration.list_sensors = AsyncMock(
        return_value={"0": PirSensorConfiguration("0", True, 0.5)}
    )
    device.vapix.api_request_once = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as exc:
        await operations.set_pir_sensitivity(record, 0, 0.5, 1, confirmed=True)
    assert exc.value.kind == kind
    assert exc.value.outcome_unknown is unknown
    assert "secret" not in str(exc.value)
    device.vapix.api_request_once.assert_awaited_once()


async def test_set_pir_sensitivity_through_real_handlers(
    record: DeviceRecord, axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Verify identity, discovery, and the single actual PIR write over HTTP."""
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
        json={
            "apiVersion": "1.0",
            "context": "",
            "data": {"propertyList": properties},
        }
    )
    discovery = http_route_mock.post("/axis-cgi/apidiscovery.cgi")
    assert isinstance(discovery, Route)
    discovery.respond(
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "getApiList",
            "data": {
                "apiList": [
                    {"id": "pir-sensor-configuration", "name": "PIR", "version": "1.0"}
                ]
            },
        }
    )
    pir = http_route_mock.post("/axis-cgi/pirsensor.cgi")
    assert isinstance(pir, Route)

    def reply(request) -> None:
        body = json.loads(request.content)
        if body["method"] == "listSensors":
            pir.respond(
                json={
                    "apiVersion": "1.0",
                    "context": "",
                    "method": "listSensors",
                    "data": {
                        "sensors": [
                            {
                                "id": 0,
                                "sensitivityConfigurable": True,
                                "sensitivity": 0.5,
                            }
                        ]
                    },
                }
            )
        else:
            assert body["method"] == "setSensitivity"
            assert body["params"] == {"id": 0, "sensitivity": 0.75}
            pir.respond(
                json={"apiVersion": "1.0", "context": "", "method": "setSensitivity"}
            )

    pir.expect_request(reply)
    await operations.set_pir_sensitivity(record, 0, 0.5, 0.75, confirmed=True)
    assert pir.call_count == 2
    assert [json.loads(call.request.content)["method"] for call in pir.calls] == [
        "listSensors",
        "setSensitivity",
    ]


@pytest.mark.parametrize("legacy", [False, True])
async def test_read_architecture_uses_device_identity(
    record: DeviceRecord, device: MagicMock, legacy: bool
) -> None:
    """Read the architecture from modern or legacy identity data."""
    device.vapix.serial_number = record.serial
    device.vapix.basic_device_info.update.return_value = not legacy
    device.vapix.basic_device_info.initialized = not legacy
    device.vapix.basic_device_info.__getitem__.return_value = MagicMock(
        architecture="armv7hf"
    )
    device.vapix.params.property_handler.__getitem__.return_value = MagicMock(
        system_architecture="crisv32"
    )
    assert await operations.read_architecture(record) == (
        "crisv32" if legacy else "armv7hf"
    )


async def test_read_architecture_reports_missing_or_wrong_device(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Do not show architecture for an unverified device or a missing value."""
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info.__getitem__.return_value = MagicMock(
        architecture="  "
    )
    with pytest.raises(OperationError, match="identity differs"):
        await operations.read_architecture(record)
    device.vapix.serial_number = record.serial
    with pytest.raises(OperationError, match="did not report"):
        await operations.read_architecture(record)


@pytest.mark.parametrize("legacy", [False, True])
async def test_read_identity_through_real_handlers(
    record: DeviceRecord, aiohttp_mock_server, legacy: bool
) -> None:
    """Read the real VAPIX models, including legacy param.cgi fallback."""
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
    properties["Architecture"] = "armv7hf"
    properties["Brand"] = f"AXIS {record.config.password}"

    async def basic(request: web.Request) -> web.Response:
        if legacy:
            return web.Response(status=404)
        return web.json_response(
            {"apiVersion": "1.1", "context": "", "data": {"propertyList": properties}}
        )

    async def params(request: web.Request) -> web.Response:
        if (await request.post()).get("group") == "root.Brand":
            return web.Response(status=404)
        return web.Response(
            text=(
                "root.Properties.API.HTTP.Version=3\n"
                "root.Properties.Firmware.BuildDate=date\n"
                "root.Properties.Firmware.BuildNumber=1\n"
                "root.Properties.Firmware.Version=1.0.0\n"
                "root.Properties.System.SerialNumber=SERIAL\n"
                "root.Properties.System.Architecture=crisv32\n"
            )
        )

    mock_server, _ = await aiohttp_mock_server(
        {"/axis-cgi/basicdeviceinfo.cgi": basic, "/axis-cgi/param.cgi": params}
    )
    record.config.host = "127.0.0.1"
    record.config.port = mock_server.port
    record.config.auth_scheme = "basic"
    assert await operations.read_architecture(record) == (
        "crisv32" if legacy else "armv7hf"
    )
    snapshot = await operations.read_health(record)
    assert snapshot.device_information == (
        None
        if legacy
        else {
            "architecture": "armv7hf",
            "brand": "AXIS [redacted]",
            "build_date": "",
            "firmware_version": "",
            "hardware_id": "",
            "product_full_name": "",
            "product_number": "",
            "product_short_name": "",
            "product_type": "",
            "product_variant": "",
            "serial_number": record.serial,
            "soc": "",
            "soc_serial_number": "",
            "web_url": "",
        }
    )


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


async def test_identify_preserves_configuration_and_owns_session(
    record: DeviceRecord, device: MagicMock
) -> None:
    """All stored transport options survive normalization and the session closes."""
    record.config = ConnectionSettings(
        host="camera.local",
        username="root",
        password="very-secret-value",
        web_proto="https",
        verify_ssl=True,
        is_companion=True,
        auth_scheme="digest",
        websocket_enabled=True,
        websocket_force=True,
    )
    result = await operations.identify(record.config)
    assert result.serial == "CURRENT"
    assert result.model == "M1234"
    assert result.config is record.config
    assert result.config.port == 0
    assert result.config.web_proto == "https"
    assert device.config.port == 443
    assert device.config.web_proto is WebProtocol.HTTPS
    assert device.config.auth_scheme is AuthScheme.DIGEST
    assert device.config.verify_ssl is True
    assert device.connector._ssl is True
    assert device.config.is_companion is True
    assert device.config.websocket_enabled is True
    assert device.config.websocket_force is True
    assert device.config.session.closed
    device.vapix.basic_device_info.update.assert_awaited_once()
    device.vapix.params.property_handler.update.assert_not_awaited()


@pytest.mark.parametrize(
    ("protocol", "port", "resolved", "auth"),
    [("http", 0, 80, "auto"), ("https", 8443, 8443, "basic")],
)
async def test_identify_transport_options(
    record: DeviceRecord,
    device: MagicMock,
    protocol: str,
    port: int,
    resolved: int,
    auth: str,
) -> None:
    """Explicit ports, authentication, and disabled TLS verification are effective."""
    record.config.web_proto = protocol
    record.config.port = port
    record.config.auth_scheme = auth
    await operations.identify(record.config)
    assert device.config.port == resolved
    assert device.config.auth_scheme == auth
    assert device.connector._ssl is False


@pytest.mark.parametrize("basic", [False, PathNotFound("unsupported")])
async def test_identify_legacy_fallback(
    record: DeviceRecord, device: MagicMock, basic: bool | Exception
) -> None:
    """Older firmware falls back to properties and brand without CLI helpers."""
    if isinstance(basic, Exception):
        device.vapix.basic_device_info.update.side_effect = basic
    else:
        device.vapix.basic_device_info.update.return_value = basic
    device.vapix.params.brand_handler.update.side_effect = PathNotFound()
    assert (await operations.identify(record.config)).serial == "CURRENT"
    device.vapix.params.property_handler.update.assert_awaited_once()
    device.vapix.params.brand_handler.update.assert_awaited_once()
    assert device.config.session.closed


async def test_identify_unavailable(record: DeviceRecord, device: MagicMock) -> None:
    """Failed probes are errors rather than fictitious identification results."""
    device.vapix.basic_device_info.update.return_value = False
    device.vapix.params.property_handler.update.return_value = False
    with pytest.raises(operations.OperationError, match="identity is unavailable"):
        await operations.identify(record.config)
    assert device.config.session.closed


@pytest.mark.parametrize("serial", ["", " ", "UNKNOWN", "<unknown>", "none", "N/A"])
async def test_identify_rejects_unknown_serial(
    record: DeviceRecord, device: MagicMock, serial: str
) -> None:
    """Missing or explicitly unknown serial numbers cannot enter the registry."""
    device.vapix.serial_number = serial
    with pytest.raises(operations.OperationError, match="valid serial"):
        await operations.identify(record.config)


async def test_safe_failure(record: DeviceRecord, device: MagicMock) -> None:
    """Transport exception text and its credential-bearing cause are hidden."""
    device.vapix.basic_device_info.update.side_effect = RuntimeError(
        f"https://root:{record.config.password}@camera"
    )
    with pytest.raises(
        operations.OperationError, match="Device operation failed"
    ) as exc:
        await operations.identify(record.config)
    assert record.config.password not in str(exc.value)
    assert exc.value.__cause__ is None
    assert exc.value.__suppress_context__
    assert device.config.session.closed


async def test_configuration_failure_is_safe(record: DeviceRecord) -> None:
    """Invalid persisted settings do not expose values from configuration errors."""
    record.config.host = "https://camera/path"
    with pytest.raises(operations.OperationError, match="Device operation failed"):
        await operations.identify(record.config)


async def test_configuration_valueerror_redacts_exception(
    record: DeviceRecord, device: MagicMock, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Settings validation ValueErrors inside operations have safe error messages."""
    configuration = MagicMock(side_effect=ValueError(record.config.password))
    monkeypatch.setattr(operations, "Configuration", configuration)
    with pytest.raises(
        operations.OperationError, match="Device operation failed"
    ) as exc:
        await operations.identify(record.config)
    assert record.config.password not in str(exc.value)
    assert exc.value.__suppress_context__
    session = configuration.call_args.kwargs["session"]
    assert session.closed


async def test_health_reads_live_information(
    record: DeviceRecord,
    device: MagicMock,
    capsys: pytest.CaptureFixture[str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Health refreshes identity and never writes output, even in CLI debug mode."""
    monkeypatch.setenv("AXIS_CLI_DEBUG", "1")
    assert await operations.health(record) == {
        "serial": "CURRENT",
        "model": "M1234",
        "product": "AXIS M1234",
        "firmware_version": "12.1",
    }
    device.vapix.basic_device_info.update.assert_awaited_once()
    assert capsys.readouterr() == ("", "")


@dataclass
class Payload:
    """A response with enum fields, nested secrets, and a private field."""

    status: SecondaryGroup
    data: object
    _internal: str = "private"

    @property
    def password(self) -> str:
        """Reject accidental property reflection."""
        raise AssertionError


async def test_serialization_redacts_nested_fields(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Dataclass fields and enums are JSON-ready and nested credentials disappear."""
    device.vapix.params.items.return_value = {
        "settings": Payload(
            SecondaryGroup.VIEWER,
            {
                "value": (True, None, 2, 1.5, b"text"),
                "Password": "hidden",
                "root.Network.UserName": "root",
                "secret": "hidden",
                "api_key": "hidden",
                "session": "hidden",
                "config": "hidden",
                "_private": "hidden",
                "user": "root",
                "url": "https://another:other-secret@camera/",
                "comment": f"credential: {record.config.password}",
            },
        )
    }.items()
    assert await operations.parameters(record) == {
        "settings": {
            "status": "viewer",
            "data": {
                "value": [True, None, 2, 1.5, "text"],
                "url": "https://[redacted]@camera/",
                "comment": "credential: [redacted]",
            },
        }
    }


@pytest.mark.parametrize("payload", [object(), Payload])
async def test_unknown_response_is_not_stringified(
    record: DeviceRecord, device: MagicMock, payload: object
) -> None:
    """Opaque objects and classes cannot leak their representations."""
    device.vapix.params.items.return_value = {"0": payload}.items()
    with pytest.raises(operations.OperationError, match="Unsupported device response"):
        await operations.parameters(record)


async def test_list_apis(record: DeviceRecord, device: MagicMock) -> None:
    """API entries use canonical dataclass/enum serialization."""
    device.vapix.api_discovery.values.return_value = [
        Payload(SecondaryGroup.VIEWER, {"version": "1.1", "token": "hidden"})
    ]
    assert await operations.list_apis(record) == [
        {"status": "viewer", "data": {"version": "1.1"}}
    ]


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


@pytest.mark.parametrize(
    ("discovered", "listed", "fallback", "supported"),
    [(True, True, True, True), (True, False, True, True), (False, False, True, False)],
)
async def test_application_support(
    record: DeviceRecord,
    device: MagicMock,
    discovered: bool,
    listed: bool,
    fallback: bool,
    supported: bool,
) -> None:
    """Discovery is reused, and parameter support is checked only when needed."""
    device.vapix.api_discovery.update.return_value = discovered
    device.vapix.applications.listed_in_api_discovery = listed
    device.vapix.applications.supported = supported
    device.vapix.params.property_handler.update.return_value = fallback
    assert await operations.application_support(record) == {
        "apis": [] if discovered else None,
        "supported": supported,
    }
    assert device.vapix.params.property_handler.update.await_count == int(not listed)
    device.vapix.inspect_interfaces.assert_not_awaited()
    device.vapix.initialize.assert_not_awaited()


async def test_application_support_unknown(
    record: DeviceRecord, device: MagicMock
) -> None:
    """An unavailable fallback is not reported as lack of device support."""
    device.vapix.api_discovery.update.return_value = False
    device.vapix.applications.listed_in_api_discovery = False
    device.vapix.params.property_handler.update.return_value = False
    with pytest.raises(OperationError, match="support could not be determined"):
        await operations.application_support(record)


@pytest.mark.parametrize(
    ("listed", "version", "supported"),
    [(True, "0.0", True), (False, "1.20", True), (False, "1.19", False)],
)
async def test_application_support_through_real_handlers(
    record: DeviceRecord,
    aiohttp_mock_server,
    listed: bool,
    version: str,
    supported: bool,
) -> None:
    """Discovery and the legacy property fallback exercise real handler parsing."""
    parameter_calls = 0

    async def discovery(request: web.Request) -> web.Response:
        apis = (
            [{"id": "application", "name": "Application", "version": "1.0"}]
            if listed
            else []
        )
        return web.json_response(
            {
                "apiVersion": "1.0",
                "context": "",
                "method": "getApiList",
                "data": {"apiList": apis},
            }
        )

    async def params(request: web.Request) -> web.Response:
        nonlocal parameter_calls
        parameter_calls += 1
        return web.Response(
            text=(
                "root.Properties.API.HTTP.Version=3\n"
                "root.Properties.Firmware.BuildDate=date\n"
                "root.Properties.Firmware.BuildNumber=1\n"
                "root.Properties.Firmware.Version=1\n"
                "root.Properties.System.SerialNumber=SERIAL\n"
                f"root.Properties.EmbeddedDevelopment.Version={version}\n"
            )
        )

    mock_server, _ = await aiohttp_mock_server(
        {"/axis-cgi/apidiscovery.cgi": discovery, "/axis-cgi/param.cgi": params}
    )
    record.config.host = "127.0.0.1"
    record.config.port = mock_server.port
    record.config.auth_scheme = "basic"
    result = await operations.application_support(record)
    assert result["supported"] is supported
    assert len(result["apis"]) == int(listed)
    assert parameter_calls == int(not listed)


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


async def test_list_applications_uses_direct_read(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Application listing does not initialize unrelated handlers."""
    device.vapix.applications.list_applications = AsyncMock(
        return_value={"example": {"name": "example", "status": "Stopped"}}
    )
    assert await operations.list_applications(record) == [
        {"name": "example", "status": "Stopped"}
    ]
    device.vapix.initialize.assert_not_awaited()


@pytest.mark.parametrize("action", ["start", "stop", "restart", "remove"])
async def test_application_action_checks_identity_and_reviewed_state(
    record: DeviceRecord, device: MagicMock, action: str
) -> None:
    """Send exactly one action only after checking the selected device and app."""
    device.vapix.serial_number = record.serial
    app = MagicMock(version="1.0", status="Stopped")
    device.vapix.applications.list_applications = AsyncMock(
        return_value={"example": app}
    )
    device.vapix.applications.control_application = AsyncMock()
    await operations.control_application(
        record, action, "example", "1.0", "Stopped", confirmed=True
    )
    device.vapix.basic_device_info.update.assert_awaited_once()
    device.vapix.applications.control_application.assert_awaited_once_with(
        action, "example"
    )


@pytest.mark.parametrize("failure", ["confirmation", "identity", "missing", "changed"])
async def test_application_action_rejects_unsafe_preflight(
    record: DeviceRecord, device: MagicMock, failure: str
) -> None:
    """Unconfirmed, wrong-device, or stale application actions send nothing."""
    device.vapix.serial_number = "different" if failure == "identity" else record.serial
    app = MagicMock(version="new" if failure == "changed" else "1.0", status="Stopped")
    device.vapix.applications.list_applications = AsyncMock(
        return_value={} if failure == "missing" else {"example": app}
    )
    device.vapix.applications.control_application = AsyncMock()
    with pytest.raises(OperationError):
        await operations.control_application(
            record,
            "start",
            "example",
            "1.0",
            "Stopped",
            confirmed=failure != "confirmation",
        )
    device.vapix.applications.control_application.assert_not_awaited()


@pytest.mark.parametrize(
    ("error", "unknown"),
    [
        (ApplicationControlError(4), False),
        (ApplicationControlError(8), True),
        (ApplicationControlError(15), True),
        (RequestError("secret"), True),
        (Forbidden("secret"), False),
        (Unauthorized("secret"), False),
        (PathNotFound("secret"), False),
    ],
)
async def test_application_action_never_retries_uncertain_write(
    record: DeviceRecord, device: MagicMock, error: Exception, unknown: bool
) -> None:
    """Device errors and transport failures are safe and never replayed."""
    device.vapix.serial_number = record.serial
    device.vapix.applications.list_applications = AsyncMock(
        return_value={"example": MagicMock(version="1.0", status="Running")}
    )
    device.vapix.applications.control_application = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as raised:
        await operations.control_application(
            record, "remove", "example", "1.0", "Running", confirmed=True
        )
    assert raised.value.outcome_unknown is unknown
    assert "secret" not in str(raised.value)
    device.vapix.applications.control_application.assert_awaited_once()


async def test_application_action_through_real_handlers(
    record: DeviceRecord, axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Verify identity, list and dispatch the documented POST over mocked HTTP."""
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
    listing = http_route_mock.post("/axis-cgi/applications/list.cgi")
    assert isinstance(listing, Route)
    listing.respond(
        text='<reply result="ok"><application Name="example" NiceName="Example" '
        'Vendor="Axis" Version="1.0" License="None" Status="Stopped" /></reply>'
    )
    control = http_route_mock.post("/axis-cgi/applications/control.cgi")
    assert isinstance(control, Route)
    control.respond(text="OK")
    await operations.control_application(
        record, "start", "example", "1.0", "Stopped", confirmed=True
    )
    assert identity.call_count == listing.call_count == control.call_count == 1
    assert control.calls.last.request.url.params == {
        "action": "start",
        "package": "example",
    }


@pytest.mark.parametrize("failure", ["confirmation", "identity", "stale"])
async def test_application_policy_preflight_blocks_writes(record, device, failure):
    """Unconfirmed, wrong-device, or stale policy changes never dispatch."""
    device.vapix.serial_number = "other" if failure == "identity" else record.serial
    device.vapix.applications.allow_unsigned = AsyncMock(
        return_value=failure == "stale"
    )
    write = device.vapix.applications.set_allow_unsigned = AsyncMock()
    with pytest.raises(OperationError):
        await operations.set_application_policy(
            record, False, True, confirmed=failure != "confirmation"
        )
    write.assert_not_awaited()


async def test_read_application_information(record, device):
    """Expose SDKs and the current policy without leaking credentials."""
    device.vapix.applications.supported_sdks = AsyncMock(return_value=["acap4-native"])
    device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    assert await operations.application_sdks(record) == ["acap4-native"]
    assert await operations.application_policy(record) is False


@pytest.mark.parametrize("result", [True, False, TimeoutError(), Forbidden("private")])
async def test_application_policy_write_once(record, device, result):
    """Send one policy change and report uncertain results without replay."""
    device.vapix.serial_number = record.serial
    device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    write = device.vapix.applications.set_allow_unsigned = AsyncMock(
        side_effect=result if isinstance(result, Exception) else None,
        return_value=result,
    )
    if result is True:
        await operations.set_application_policy(record, False, True, confirmed=True)
    else:
        with pytest.raises(OperationError) as raised:
            await operations.set_application_policy(record, False, True, confirmed=True)
        assert raised.value.outcome_unknown is not isinstance(result, Forbidden)
        assert "private" not in str(raised.value)
    write.assert_awaited_once_with(True)


@pytest.mark.parametrize(
    "failure", ["confirmation", "identity", "version", "status", "license", "missing"]
)
async def test_license_preflight_blocks_writes(record, device, failure):
    """Recheck identity and all reviewed application state before a license change."""
    device.vapix.serial_number = "other" if failure == "identity" else record.serial
    app = MagicMock(
        version="2" if failure == "version" else "1",
        status="Running" if failure == "status" else "Stopped",
        license_status="Valid" if failure == "license" else "Missing",
    )
    device.vapix.applications.list_applications = AsyncMock(
        return_value={} if failure == "missing" else {"app": app}
    )
    remove = device.vapix.applications.remove_license = AsyncMock()
    with pytest.raises(OperationError):
        await operations.manage_application_license(
            record,
            "app",
            "1",
            "Stopped",
            "Missing",
            confirmed=failure != "confirmation",
        )
    remove.assert_not_awaited()


@pytest.mark.parametrize("upload", [False, True])
async def test_license_write_once(record, device, upload):
    """Dispatch the selected license operation exactly once."""
    device.vapix.serial_number = record.serial
    device.vapix.applications.list_applications = AsyncMock(
        return_value={
            "app": MagicMock(version="1", status="Stopped", license_status="Missing")
        }
    )
    device.vapix.applications.upload_license = AsyncMock()
    device.vapix.applications.remove_license = AsyncMock()
    with BytesIO(b"private license") as file:
        await operations.manage_application_license(
            record,
            "app",
            "1",
            "Stopped",
            "Missing",
            file if upload else None,
            confirmed=True,
        )
        if upload:
            device.vapix.applications.upload_license.assert_awaited_once_with(
                "app", file
            )
        else:
            device.vapix.applications.remove_license.assert_awaited_once_with("app")


@pytest.mark.parametrize(
    ("error", "unknown"),
    [
        (ApplicationControlError(21), False),
        (ApplicationControlError(15), True),
        (TimeoutError(), True),
        (Forbidden("private"), False),
    ],
)
async def test_license_write_error_is_safe_and_not_replayed(
    record, device, error, unknown
):
    """Preserve uncertainty and keep device errors private."""
    device.vapix.serial_number = record.serial
    device.vapix.applications.list_applications = AsyncMock(
        return_value={
            "app": MagicMock(version="1", status="Stopped", license_status="Missing")
        }
    )
    write = device.vapix.applications.remove_license = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as raised:
        await operations.manage_application_license(
            record, "app", "1", "Stopped", "Missing", confirmed=True
        )
    assert raised.value.outcome_unknown is unknown
    assert "private" not in str(raised.value)
    write.assert_awaited_once()


async def test_install_requires_confirmation_and_matching_device(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Do not upload to an unconfirmed or different device."""
    device.vapix.applications.upload_application = AsyncMock()
    with BytesIO(b"package") as package:
        with pytest.raises(OperationError, match="confirmation"):
            await operations.install_application(record, package)
        with pytest.raises(OperationError, match="identity differs"):
            await operations.install_application(record, package, confirmed=True)
        device.vapix.applications.upload_application.assert_not_awaited()
        device.vapix.serial_number = record.serial
        await operations.install_application(record, package, confirmed=True)
        device.vapix.applications.upload_application.assert_awaited_once_with(package)


async def test_catalog_update_checks_identity_state_and_compatibility(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Only update an unchanged installed application on the verified device."""
    package = Package(
        "example.eap",
        "a" * 64,
        10,
        "example",
        "Example",
        "2.0.0",
        "armv7hf",
        "Vendor",
        "0123456789",
        (("12.0", "13"),),
        "",
        "present_unverified",
        "2.1.0",
    )
    device.vapix.serial_number = record.serial
    device.vapix.firmware_version = "12.10"
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info["0"].architecture = "armv7hf"
    device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    app = MagicMock(name="application")
    app.name = "example"
    app.version = "1.0.0"
    app.vendor = "Vendor"
    app.status = ApplicationStatus.RUNNING
    device.vapix.applications.list_applications = AsyncMock(
        return_value={"example": app}
    )
    upload = device.vapix.applications.upload_application = AsyncMock()
    updates = await operations.application_updates(record, [package])
    assert updates[0]["name"] == "example"
    assert updates[0]["candidates"][0]["replacement"]["warnings"] == ()
    app.version = "1.0.0-very-secret-value"
    updates = await operations.application_updates(record, [package])
    assert "very-secret-value" not in str(updates[0]["version"])
    app.version = "1.0.0"
    assert await operations.application_updates(record, []) == []
    assert (
        await operations.application_updates(
            record, [replace(package, name="different")]
        )
        == []
    )
    assert (
        await operations.application_updates(
            record, [replace(package, version="1.0.0")]
        )
        == []
    )
    device.vapix.basic_device_info.initialized = False
    device.vapix.params.property_handler["0"].system_architecture = "armv7hf"
    assert (await operations.application_updates(record, [package]))[0][
        "name"
    ] == "example"
    device.vapix.basic_device_info.initialized = True
    with BytesIO(b"package") as stream:
        with pytest.raises(OperationError, match="confirmation"):
            await operations.update_application(
                record, stream, package, "1.0.0", "Running", reviewed_vendor="Vendor"
            )
        with pytest.raises(OperationError, match="changed"):
            await operations.update_application(
                record,
                stream,
                package,
                "0.9.0",
                "Running",
                confirmed=True,
                reviewed_vendor="Vendor",
            )
        with pytest.raises(OperationError, match="Architecture"):
            await operations.update_application(
                record,
                stream,
                replace(package, architecture="aarch64"),
                "1.0.0",
                "Running",
                confirmed=True,
                reviewed_vendor="Vendor",
            )
        device.vapix.serial_number = "DIFFERENT"
        with pytest.raises(OperationError, match="identity differs"):
            await operations.update_application(
                record,
                stream,
                package,
                "1.0.0",
                "Running",
                confirmed=True,
                reviewed_vendor="Vendor",
            )
        device.vapix.serial_number = record.serial
        upload.assert_not_awaited()
        await operations.update_application(
            record,
            stream,
            package,
            "1.0.0",
            "Running",
            confirmed=True,
            reviewed_vendor="Vendor",
        )
        upload.assert_awaited_once_with(stream)
        upload.reset_mock()
        upload.side_effect = TimeoutError()
        with pytest.raises(OperationError) as raised:
            await operations.update_application(
                record,
                stream,
                package,
                "1.0.0",
                "Running",
                confirmed=True,
                reviewed_vendor="Vendor",
            )
        assert raised.value.outcome_unknown
        upload.assert_awaited_once()


async def test_catalog_ranks_warnings_and_requires_review_for_overrides(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Order versions regardless of warnings and recheck reviewed overrides."""
    package = Package(
        "normal.eap",
        "a" * 64,
        10,
        "example",
        "Example",
        "3.0.0",
        "armv7hf",
        "Vendor",
        "0123456789",
        (("12.0", "13"),),
        "",
        "present_unverified",
        "2.1.0",
    )
    device.vapix.serial_number = record.serial
    device.vapix.firmware_version = "12.10"
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info["0"].architecture = "armv7hf"
    policy = device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    app = MagicMock(name="application")
    app.name = "example"
    app.version = "2.0.0"
    app.vendor = "Vendor"
    app.status = ApplicationStatus.STOPPED
    device.vapix.applications.list_applications = AsyncMock(
        return_value={"example": app}
    )
    upload = device.vapix.applications.upload_application = AsyncMock()
    uncertain = replace(
        package, filename="unknown-os.eap", version="9.0.0", os_ranges=()
    )
    mismatch = replace(package, filename="vendor.eap", version="8.0.0", vendor="Other")
    unknown_version = replace(package, filename="unknown-version.eap", version="beta")
    downgrade = replace(package, filename="downgrade.eap", version="1.0.0")
    hidden = replace(
        package, filename="hidden.eap", architecture="aarch64", vendor="Other"
    )
    updates = await operations.application_updates(
        record, [downgrade, mismatch, hidden, uncertain, package, unknown_version]
    )
    candidates = updates[0]["candidates"]
    assert [item["package"]["filename"] for item in candidates] == [
        "unknown-os.eap",
        "vendor.eap",
        "normal.eap",
        "downgrade.eap",
        "unknown-version.eap",
    ]
    assert candidates[2]["warnings"] == ()
    assert {finding["kind"] for finding in candidates[2]["findings"]} == {"not_checked"}
    assert any(
        finding["kind"] == "incompatible" for finding in candidates[0]["findings"]
    )
    warning = tuple(candidates[1]["warnings"])
    assert warning == ("Vendor differs from the installed application.",)
    assert candidates[-2]["downgrade"] is True
    less_certain = replace(
        uncertain, filename="two-unknowns.eap", version="10.0.0", vendor=""
    )
    ranked = await operations.application_updates(record, [less_certain, uncertain])
    assert [item["package"]["filename"] for item in ranked[0]["candidates"]] == [
        "two-unknowns.eap",
        "unknown-os.eap",
    ]
    with BytesIO(b"package") as stream:
        with pytest.raises(OperationError, match="warnings changed"):
            await operations.update_application(
                record,
                stream,
                mismatch,
                "2.0.0",
                "Stopped",
                confirmed=True,
                reviewed_vendor="Vendor",
            )
        await operations.update_application(
            record,
            stream,
            mismatch,
            "2.0.0",
            "Stopped",
            confirmed=True,
            reviewed_warnings=warning,
            reviewed_vendor="Vendor",
        )
        upload.assert_awaited_once()
        app.vendor = "Other"
        with pytest.raises(OperationError, match="vendor changed"):
            await operations.update_application(
                record,
                stream,
                mismatch,
                "2.0.0",
                "Stopped",
                confirmed=True,
                reviewed_warnings=warning,
                reviewed_vendor="Vendor",
            )
        app.vendor = "Vendor"
        for selected, candidate in (
            (uncertain, candidates[0]),
            (unknown_version, candidates[4]),
            (downgrade, candidates[3]),
        ):
            await operations.update_application(
                record,
                stream,
                selected,
                "2.0.0",
                "Stopped",
                confirmed=True,
                reviewed_warnings=tuple(candidate["warnings"]),
                reviewed_vendor="Vendor",
            )
        assert upload.await_count == 4
        unsigned = replace(package, signature="not_detected")
        unsigned_warnings = (await operations.application_updates(record, [unsigned]))[
            0
        ]["candidates"][0]["warnings"]
        assert (
            "Unsigned applications are disabled; the device may reject this package."
            in unsigned_warnings
        )
        policy.return_value = True
        with pytest.raises(OperationError, match="warnings changed"):
            await operations.update_application(
                record,
                stream,
                unsigned,
                "2.0.0",
                "Stopped",
                confirmed=True,
                reviewed_warnings=tuple(unsigned_warnings),
                reviewed_vendor="Vendor",
            )
        policy.return_value = False
        await operations.update_application(
            record,
            stream,
            unsigned,
            "2.0.0",
            "Stopped",
            confirmed=True,
            reviewed_warnings=tuple(unsigned_warnings),
            reviewed_vendor="Vendor",
        )
        assert upload.await_count == 5
        policy.side_effect = ResponseError("unsupported")
        updates = await operations.application_updates(record, [package])
        policy_warnings = updates[0]["candidates"][0]["warnings"]
        assert "Unsigned application policy is unknown." in policy_warnings
        await operations.update_application(
            record,
            stream,
            package,
            "2.0.0",
            "Stopped",
            confirmed=True,
            reviewed_warnings=tuple(policy_warnings),
            reviewed_vendor="Vendor",
        )
        assert upload.await_count == 6
        app.version = ""
        unknown_installed = await operations.application_updates(record, [package])
        unknown_warnings = unknown_installed[0]["candidates"][0]["warnings"]
        assert (
            "Application version cannot be compared; this may be a downgrade."
            in unknown_warnings
        )
        await operations.update_application(
            record,
            stream,
            package,
            "",
            "Stopped",
            confirmed=True,
            reviewed_warnings=tuple(unknown_warnings),
            reviewed_vendor="Vendor",
        )
        assert upload.await_count == 7


async def test_catalog_install_only_offers_and_installs_new_applications(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Recheck identity, installation state, compatibility, and reviewed warnings."""
    package = Package(
        "new.eap",
        "a" * 64,
        10,
        "new",
        "New",
        "2.0.0",
        "armv7hf",
        "Vendor",
        "0123456789",
        (("12.0", "13"),),
        "",
        "present_unverified",
        "2.1.0",
    )
    device.vapix.serial_number = record.serial
    device.vapix.firmware_version = "12.10"
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info["0"].architecture = "armv7hf"
    device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    installed = device.vapix.applications.list_applications = AsyncMock(
        return_value={"existing": MagicMock()}
    )
    upload = device.vapix.applications.upload_application = AsyncMock()
    uncertain = replace(package, filename="unknown.eap", os_ranges=(), version="3.0.0")
    candidates = await operations.application_install_candidates(
        record,
        [
            uncertain,
            replace(package, name="existing"),
            replace(package, name=""),
            replace(package, architecture="aarch64"),
            package,
        ],
    )
    assert [item["package"]["filename"] for item in candidates] == [
        "unknown.eap",
        "new.eap",
    ]
    assert candidates[1]["warnings"] == ()
    assert any(
        finding["kind"] == "not_checked" and "vendor" in finding["message"]
        for finding in candidates[1]["findings"]
    )
    assert any(
        "requires valid AXIS OS version ranges" in warning
        for warning in candidates[0]["warnings"]
    )
    versions = ["1.9.0", "1.10.0", "10.0.0-rc.2", "10.0.0", "10.0.0-rc.10", "beta"]
    ordered = await operations.application_install_candidates(
        record, [replace(package, version=version) for version in versions]
    )
    assert [item["package"]["version"] for item in ordered] == [
        "10.0.0",
        "10.0.0-rc.10",
        "10.0.0-rc.2",
        "1.10.0",
        "1.9.0",
        "beta",
    ]
    assert await operations.application_install_candidates(record, []) == []
    with BytesIO(b"package") as stream:
        with pytest.raises(OperationError, match="confirmation"):
            await operations.install_catalog_application(record, stream, package)
        installed.return_value = {"new": MagicMock()}
        with pytest.raises(OperationError, match="already installed"):
            await operations.install_catalog_application(
                record, stream, package, confirmed=True
            )
        installed.return_value = {}
        with pytest.raises(OperationError, match="warnings changed"):
            await operations.install_catalog_application(
                record, stream, uncertain, confirmed=True
            )
        with pytest.raises(OperationError, match="architecture"):
            await operations.install_catalog_application(
                record, stream, replace(package, architecture="aarch64"), confirmed=True
            )
        device.vapix.serial_number = "DIFFERENT"
        with pytest.raises(OperationError, match="identity differs"):
            await operations.install_catalog_application(
                record, stream, package, confirmed=True
            )
        device.vapix.serial_number = record.serial
        upload.assert_not_awaited()
        await operations.install_catalog_application(
            record,
            stream,
            uncertain,
            confirmed=True,
            reviewed_warnings=tuple(candidates[0]["warnings"]),
        )
        upload.assert_awaited_once_with(stream)


@pytest.mark.parametrize(
    ("error", "unknown"),
    [
        (ApplicationControlError(4), True),
        (ApplicationControlError(15), True),
        (UploadDigestError("secret"), True),
        (TimeoutError(), True),
        (ResponseError("secret"), True),
        (Forbidden("secret"), False),
        (Unauthorized("secret"), False),
        (PathNotFound("secret"), False),
    ],
)
async def test_install_does_not_retry_write_failures(
    record: DeviceRecord, device: MagicMock, error: Exception, unknown: bool
) -> None:
    """Report uncertainty after dispatch without leaking device errors."""
    device.vapix.serial_number = record.serial
    upload = device.vapix.applications.upload_application = AsyncMock(side_effect=error)
    with BytesIO(b"package") as package, pytest.raises(OperationError) as raised:
        await operations.install_application(record, package, confirmed=True)
    assert raised.value.outcome_unknown is unknown
    assert "secret" not in str(raised.value)
    upload.assert_awaited_once()


async def test_install_reports_package_signature_verification_failure(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Explain upload error 2 without retrying a potentially destructive upgrade."""
    device.vapix.serial_number = record.serial
    upload = device.vapix.applications.upload_application = AsyncMock(
        side_effect=ApplicationControlError(2)
    )
    with BytesIO(b"package") as package, pytest.raises(OperationError) as raised:
        await operations.install_application(record, package, confirmed=True)
    assert "signature is missing or invalid" in str(raised.value)
    assert "check applications before trying again" in str(raised.value)
    assert raised.value.outcome_unknown
    upload.assert_awaited_once()


async def test_install_reports_vendor_id_mismatch(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Identify the device's vendor ID rejection without retrying the upload."""
    device.vapix.serial_number = record.serial
    upload = device.vapix.applications.upload_application = AsyncMock(
        side_effect=ApplicationControlError(27)
    )
    with BytesIO(b"package") as package, pytest.raises(OperationError) as raised:
        await operations.install_application(record, package, confirmed=True)
    assert str(raised.value) == (
        "The device rejected the upgrade (error 27): the package vendor ID does not "
        "match the installed application's vendor ID. Obtain an upgrade from the "
        "original application vendor. Check applications before trying again."
    )
    assert raised.value.outcome_unknown
    assert raised.value.device_code == 27
    upload.assert_awaited_once()


@pytest.mark.parametrize("remove", [True, False])
async def test_replace_catalog_application_checks_and_installs(
    record: DeviceRecord, device: MagicMock, remove: bool
) -> None:
    """Remove only the reviewed app, verify absence, and upload the reviewed package."""
    package = Package(
        "example.eap",
        "a" * 64,
        10,
        "example",
        "Example",
        "2.0.0",
        "armv7hf",
        "Vendor",
        "0123456789",
        (("12.0", "13"),),
        "",
        "present_unverified",
        "2.1.0",
    )
    device.vapix.serial_number = record.serial
    device.vapix.firmware_version = "12.10"
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info["0"].architecture = "armv7hf"
    device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    app = MagicMock()
    app.name, app.version, app.status, app.vendor = (
        "example",
        "1.0.0",
        ApplicationStatus.RUNNING,
        "Vendor",
    )
    device.vapix.applications.list_applications = AsyncMock(
        side_effect=[{"example": app}, {}] if remove else [{}]
    )
    control = device.vapix.applications.control_application = AsyncMock()
    upload = device.vapix.applications.upload_application = AsyncMock()
    with BytesIO(b"package") as stream:
        await operations.replace_catalog_application(
            record,
            stream,
            package,
            "1.0.0",
            "Running",
            remove=remove,
            confirmed=True,
            reviewed_vendor="Vendor",
            reviewed_warnings=(),
            reviewed_install_warnings=(),
        )
        upload.assert_awaited_once_with(stream)
    if remove:
        control.assert_awaited_once_with("remove", "example")
    else:
        control.assert_not_awaited()


@pytest.mark.parametrize(
    "failure",
    [
        "changed",
        "warnings",
        "remove_unknown",
        "still_installed",
        "refresh_failed",
        "policy_changed",
    ],
)
async def test_replace_stops_on_stale_or_uncertain_state(
    record: DeviceRecord, device: MagicMock, failure: str
) -> None:
    """Never install after a stale review, uncertain removal, or failed readback."""
    package = Package(
        "example.eap",
        "a" * 64,
        10,
        "example",
        "Example",
        "2.0.0",
        "armv7hf",
        "Vendor",
        "0123456789",
        (("12.0", "13"),),
        "",
        "present_unverified",
        "2.1.0",
    )
    device.vapix.serial_number = record.serial
    device.vapix.firmware_version = "12.10"
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info["0"].architecture = "armv7hf"
    device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    app = MagicMock()
    app.name, app.version, app.status, app.vendor = (
        "example",
        "1.0.0",
        ApplicationStatus.RUNNING,
        "Vendor",
    )
    second = (
        TimeoutError()
        if failure == "refresh_failed"
        else {}
        if failure == "policy_changed"
        else {"example": app}
    )
    device.vapix.applications.list_applications = AsyncMock(
        side_effect=[{"example": app}, second]
    )
    control = device.vapix.applications.control_application = AsyncMock(
        side_effect=TimeoutError() if failure == "remove_unknown" else None
    )
    upload = device.vapix.applications.upload_application = AsyncMock()
    if failure == "policy_changed":
        device.vapix.applications.allow_unsigned = AsyncMock(side_effect=[False, None])
    with BytesIO(b"package") as stream, pytest.raises(OperationError) as raised:
        await operations.replace_catalog_application(
            record,
            stream,
            package,
            "old" if failure == "changed" else "1.0.0",
            "Running",
            remove=True,
            confirmed=True,
            reviewed_vendor="Vendor",
            reviewed_warnings=(),
            reviewed_install_warnings=("changed",) if failure == "warnings" else (),
        )
    upload.assert_not_awaited()
    if failure in {"changed", "warnings"}:
        control.assert_not_awaited()
    else:
        control.assert_awaited_once()
        assert raised.value.outcome_unknown


async def test_replace_reports_install_failure_after_removal(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Make it explicit that removal was accepted if the subsequent upload fails."""
    package = Package(
        "example.eap",
        "a" * 64,
        10,
        "example",
        "Example",
        "2.0.0",
        "armv7hf",
        "Vendor",
        "0123456789",
        (("12.0", "13"),),
        "",
        "present_unverified",
        "2.1.0",
    )
    device.vapix.serial_number = record.serial
    device.vapix.firmware_version = "12.10"
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info["0"].architecture = "armv7hf"
    device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    app = MagicMock()
    app.name, app.version, app.status, app.vendor = (
        "example",
        "1.0.0",
        ApplicationStatus.RUNNING,
        "Vendor",
    )
    device.vapix.applications.list_applications = AsyncMock(
        side_effect=[{"example": app}, {}]
    )
    device.vapix.applications.control_application = AsyncMock()
    upload = device.vapix.applications.upload_application = AsyncMock(
        side_effect=TimeoutError()
    )
    with BytesIO(b"package") as stream, pytest.raises(OperationError) as raised:
        await operations.replace_catalog_application(
            record,
            stream,
            package,
            "1.0.0",
            "Running",
            remove=True,
            confirmed=True,
            reviewed_vendor="Vendor",
            reviewed_warnings=(),
            reviewed_install_warnings=(),
        )
    assert "Removal was accepted, but installation failed" in str(raised.value)
    assert raised.value.outcome_unknown
    upload.assert_awaited_once()


@pytest.mark.parametrize(
    ("failure", "message"),
    [
        ("unconfirmed", "explicit confirmation"),
        ("installed", "already installed|is installed"),
        ("architecture", "architecture"),
        ("upload", "outcome is unknown"),
    ],
)
async def test_replace_without_removal_requires_safe_install(
    record: DeviceRecord, device: MagicMock, failure: str, message: str
) -> None:
    """Installing after a failed upgrade must still satisfy installation preflight."""
    package = Package(
        "example.eap",
        "a" * 64,
        10,
        "example",
        "Example",
        "2.0.0",
        "aarch64" if failure == "architecture" else "armv7hf",
        "Vendor",
        "0123456789",
        (("12.0", "13"),),
        "",
        "present_unverified",
        "2.1.0",
    )
    device.vapix.serial_number = record.serial
    device.vapix.firmware_version = "12.10"
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info["0"].architecture = "armv7hf"
    device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    device.vapix.applications.list_applications = AsyncMock(
        return_value={"example": MagicMock()} if failure == "installed" else {}
    )
    control = device.vapix.applications.control_application = AsyncMock()
    upload = device.vapix.applications.upload_application = AsyncMock(
        side_effect=TimeoutError() if failure == "upload" else None
    )
    with BytesIO(b"package") as stream, pytest.raises(OperationError, match=message):
        await operations.replace_catalog_application(
            record,
            stream,
            package,
            "1.0.0",
            "Running",
            remove=False,
            confirmed=failure != "unconfirmed",
            reviewed_vendor="Vendor",
            reviewed_warnings=(),
            reviewed_install_warnings=(),
        )
    control.assert_not_awaited()
    assert upload.await_count == (1 if failure == "upload" else 0)


@pytest.mark.parametrize(
    ("code", "detail"),
    [
        (1, "invalid"),
        (3, "disk"),
        (5, "incompatible"),
        (10, "system log"),
        (12, "in progress"),
        (13, "user or group"),
        (14, "capitalization"),
        (15, "outcome is unknown"),
        (29, "manifest"),
        (51, "serial number"),
        (52, "vendor changed"),
        (53, "vendor"),
        (54, "manifest"),
        (99, "error 99"),
    ],
)
async def test_install_explains_device_errors(record, device, code, detail):
    """Provide documented diagnostics while warning against blind retries."""
    device.vapix.serial_number = record.serial
    upload = device.vapix.applications.upload_application = AsyncMock(
        side_effect=ApplicationControlError(code)
    )
    with BytesIO(b"package") as package, pytest.raises(OperationError) as raised:
        await operations.install_application(record, package, confirmed=True)
    assert detail in str(raised.value)
    assert "Check applications before trying again" in str(raised.value)
    assert raised.value.outcome_unknown
    upload.assert_awaited_once()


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


async def test_list_events(record: DeviceRecord, device: MagicMock) -> None:
    """Event definitions retain structured data rather than string booleans."""
    device.vapix.event_instances.values.return_value = [
        {"topic": "Motion", "stateful": True, "data": {"password": "hidden"}}
    ]
    assert await operations.list_events(record) == [
        {"topic": "Motion", "stateful": True, "data": {}}
    ]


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
    monkeypatch.setattr(operations, "AxisDevice", lambda _config: axis_device)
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
    monkeypatch.setattr(operations, "AxisDevice", lambda _config: axis_device)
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
    monkeypatch.setattr(operations, "AxisDevice", lambda _config: axis_device)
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
    monkeypatch.setattr(operations, "AxisDevice", lambda _config: axis_device)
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
    monkeypatch.setattr(operations, "AxisDevice", lambda _config: axis_device)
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
    monkeypatch.setattr(operations, "AxisDevice", lambda _config: axis_device)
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
    monkeypatch.setattr(operations, "AxisDevice", lambda _config: axis_device)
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
    row = operations._api_rows(axis_device)[0]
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
    monkeypatch.setattr(operations, "AxisDevice", lambda _config: axis_device)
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


async def test_list_accounts(record: DeviceRecord, device: MagicMock) -> None:
    """Account listing exposes identifiers and role flags, never passwords."""
    assert await operations.list_accounts(record) == {
        "alice": {
            "id": "alice",
            "admin": False,
            "operator": False,
            "viewer": True,
            "ptz": False,
        }
    }


async def test_accounts_named_like_sensitive_fields(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Account identifiers are not mistaken for password or token field names."""
    device.vapix.users.list.return_value = {
        name: User(name, admin=False, operator=False, viewer=True, ptz=False)
        for name in ("password", "token", "username")
    }
    result = await operations.list_accounts(record)
    assert isinstance(result, dict)
    assert set(result) == {"password", "token", "username"}


@pytest.mark.parametrize(
    ("action", "username", "password", "privilege", "message"),
    [
        ("upsert", "alice", None, "viewer", "Unknown account action"),
        ("create", "", "valid", "viewer", "Username"),
        ("create", "a" * 15, "valid", "viewer", "Username"),
        ("create", "bad-name", "valid", "viewer", "Username"),
        ("create", "ålice", "valid", "viewer", "Username"),
        ("create", "bob", "valid", "superadmin", "Unknown account privilege"),
        ("create", "bob", None, "viewer", "requires a password"),
        ("create", "bob", "", "viewer", "Password must"),
        ("update", "alice", "a" * 65, "viewer", "Password must"),
        ("update", "alice", "\n", "viewer", "Password must"),
        ("update", "alice", "é", "viewer", "Password must"),
    ],
)
async def test_account_validation_before_network(
    record: DeviceRecord,
    device: MagicMock,
    action: str,
    username: str,
    password: str | None,
    privilege: str,
    message: str,
) -> None:
    """Unknown actions, invalid inputs, and unknown roles fail before connecting."""
    with pytest.raises(operations.OperationError, match=message):
        await operations.change_account(record, action, username, password, privilege)
    device.vapix.users.list.assert_not_awaited()


@pytest.mark.parametrize(
    ("privilege", "expected"),
    [
        ("viewer", SecondaryGroup.VIEWER),
        ("viewer_ptz", SecondaryGroup.VIEWER_PTZ),
        ("operator", SecondaryGroup.OPERATOR),
        ("operator_ptz", SecondaryGroup.OPERATOR_PTZ),
        ("admin", SecondaryGroup.ADMIN),
        ("admin_ptz", SecondaryGroup.ADMIN_PTZ),
    ],
)
async def test_create_account_privileges(
    record: DeviceRecord,
    device: MagicMock,
    privilege: str,
    expected: SecondaryGroup,
) -> None:
    """Each CLI privilege maps to the complete device secondary-group value."""
    await operations.change_account(record, "create", "bob", "new", privilege)
    device.vapix.users.create.assert_awaited_once_with("bob", pwd="new", sgrp=expected)
    device.vapix.users.modify.assert_not_awaited()


@pytest.mark.parametrize("password", [None, "updated", " " * 64])
async def test_update_account(
    record: DeviceRecord, device: MagicMock, password: str | None
) -> None:
    """Update can change just privileges without resetting the password."""
    await operations.change_account(record, "update", "alice", password, "operator")
    device.vapix.users.modify.assert_awaited_once_with(
        "alice", pwd=password, sgrp=SecondaryGroup.OPERATOR
    )
    device.vapix.users.create.assert_not_awaited()


async def test_delete_account(record: DeviceRecord, device: MagicMock) -> None:
    """Delete never calls create or modify."""
    await operations.change_account(record, "delete", "alice")
    device.vapix.users.delete.assert_awaited_once_with("alice")
    device.vapix.users.modify.assert_not_awaited()
    device.vapix.users.create.assert_not_awaited()


@pytest.mark.parametrize(
    ("action", "username", "message"),
    [
        ("create", "alice", "already exists"),
        ("update", "bob", "does not exist"),
        ("delete", "bob", "does not exist"),
    ],
)
async def test_account_existence_semantics(
    record: DeviceRecord, device: MagicMock, action: str, username: str, message: str
) -> None:
    """Create/update remain distinct even when the account existence disagrees."""
    with pytest.raises(operations.OperationError, match=message):
        await operations.change_account(record, action, username, "new")
    device.vapix.users.create.assert_not_awaited()
    device.vapix.users.modify.assert_not_awaited()
    device.vapix.users.delete.assert_not_awaited()


def _event(topic: str = "Motion") -> Event:
    return Event(
        id="1",
        is_tripped=True,
        operation=EventOperation.CHANGED,
        source="sensor",
        state="true",
        topic=topic,
        topic_base=EventTopic.UNKNOWN,
        data={"password": "hidden", "value": True},
    )


def _assert_listener_closed(device: MagicMock) -> None:
    device.event.subscribe.return_value.assert_called_once_with()
    device.stream.stop.assert_called_once_with()
    assert device.stream.connection_status_callback == []
    assert device.config.session.closed


@pytest.mark.parametrize(
    ("mode", "enabled", "forced"),
    [("auto", False, False), ("rtsp", False, False), ("event", True, True)],
)
async def test_listener_transport_and_terminal_failure(
    record: DeviceRecord,
    device: MagicMock,
    mode: str,
    enabled: bool,
    forced: bool,
) -> None:
    """Stored/explicit transport choices work and repeated failures terminate."""
    emitted: list[object] = []

    def start() -> None:
        callback = device.stream.connection_status_callback[0]
        callback(Signal.PLAYING)
        callback(Signal.PLAYING)
        callback(Signal.DATA)
        device.event.subscribe.call_args.args[0](_event())
        callback(Signal.FAILED)
        callback(Signal.FAILED)

    device.stream.start.side_effect = start
    with pytest.raises(operations.OperationError, match="connection failed"):
        await operations.listen(record, emitted.append, stream_mode=mode)
    assert device.config.websocket_enabled is enabled
    assert device.config.websocket_force is forced
    assert emitted == [
        {
            "id": "1",
            "is_tripped": True,
            "operation": "Changed",
            "source": "sensor",
            "state": "true",
            "topic": "Motion",
            "topic_base": "unknown",
            "data": {"value": True},
        }
    ]
    _assert_listener_closed(device)


async def test_auto_keeps_websocket_flags(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Automatic mode does not silently turn off persisted forced WebSockets."""
    record.config.websocket_enabled = True
    record.config.websocket_force = True
    device.stream.start.side_effect = lambda: device.stream.connection_status_callback[
        0
    ](Signal.FAILED)
    with pytest.raises(operations.OperationError, match="connection failed"):
        await operations.listen(record, lambda _: None)
    assert device.config.websocket_enabled
    assert device.config.websocket_force
    _assert_listener_closed(device)


async def test_live_events_fall_back_to_rtsp(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Prefer advertised WebSocket, then retry RTSP after transport failure."""
    ready = asyncio.Event()
    emitted: list[object] = []
    retries: list[bool] = []
    flags: list[tuple[bool, bool]] = []
    device.stream.use_websocket = True

    def start() -> None:
        flags.append((device.config.websocket_enabled, device.config.websocket_force))
        callback = device.stream.connection_status_callback[0]
        if len(flags) == 1:
            device.stream.use_websocket = False
            callback(Signal.FAILED)
        else:
            callback(Signal.PLAYING)
            device.event.subscribe_all.call_args.args[0](_event())

    device.stream.start.side_effect = start
    transports: list[str] = []
    task = asyncio.create_task(
        operations.listen_live(
            record,
            emitted.append,
            ready.set,
            lambda: retries.append(True),
            transports.append,
        )
    )
    await asyncio.wait_for(ready.wait(), 1)
    task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await task
    assert flags == [(True, False), (False, False)]
    assert retries == [True]
    assert transports == ["websocket", "rtsp"]
    assert emitted[0]["topic"] == "Motion"
    assert device.event.subscribe_all.call_count == 2
    assert device.stream.stop.call_count == 2
    assert device.stream.connection_status_callback == []


async def test_live_events_do_not_retry_rtsp_or_callback_failure(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Do not retry RTSP failures or callback failures as transport fallback."""
    device.stream.use_websocket = False
    device.stream.start.side_effect = lambda: device.stream.connection_status_callback[
        0
    ](Signal.FAILED)
    with pytest.raises(OperationError, match="connection failed"):
        await operations.listen_live(record, lambda _: None, lambda: None)
    assert device.stream.start.call_count == 1

    device.stream.use_websocket = True
    device.stream.start.reset_mock()

    def start() -> None:
        device.event.subscribe_all.call_args.args[0](_event())

    def failed_callback(_: object) -> None:
        msg = "private"
        raise ValueError(msg)

    device.stream.start.side_effect = start
    with pytest.raises(OperationError, match="callback failed"):
        await operations.listen_live(record, failed_callback, lambda: None)
    assert device.stream.start.call_count == 1


async def test_live_events_redact_sensitive_derived_values(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Do not leak sensitive event items through their derived state or source ID."""
    emitted: list[object] = []

    def start() -> None:
        event = Event.decode(
            {
                "topic": "custom",
                "source": "password",
                "source_idx": "source-secret",
                "type": "token",
                "value": "event-secret",
                "values": {"token": "event-secret", "safe": "visible"},
            }
        )
        device.event.subscribe_all.call_args.args[0](event)
        device.stream.connection_status_callback[0](Signal.FAILED)

    device.stream.use_websocket = False
    device.stream.start.side_effect = start
    with (
        patch.object(operations.time, "time", return_value=1.5),
        pytest.raises(OperationError, match="connection failed"),
    ):
        await operations.listen_live(record, emitted.append, lambda: None)
    assert emitted == [
        {
            "library": {"support": "unsupported"},
            "received_at": 1500,
            "operation": "Unknown",
            "source": "password",
            "topic": "custom",
            "topic_base": "unknown",
            "data": {
                "source": "password",
                "type": "token",
                "topic": "custom",
                "values": {"safe": "visible"},
            },
        }
    ]


@pytest.mark.parametrize(
    ("data", "library"),
    [
        (
            {"topic": "tns1:Device/tnsaxis:IO/Port", "source_idx": "1", "value": "1"},
            {"support": "supported", "active": True, "rule": "value"},
        ),
        (
            {
                "topic": "tns1:Device/tnsaxis:Light/Status",
                "source_idx": "0",
                "value": "OFF",
            },
            {"support": "supported", "active": False, "rule": "topic"},
        ),
        (
            {
                "topic": "tns1:Device/tnsaxis:Light/Status",
                "type": "token",
                "value": "ON",
            },
            {"support": "supported"},
        ),
        ({"topic": "custom/event", "value": "1"}, {"support": "unsupported"}),
        (
            {"topic": "tns1:RuleEngine/tnsaxis:VMD3/timer", "value": "1"},
            {"support": "filtered"},
        ),
    ],
)
async def test_live_events_describe_library_reading(
    record: DeviceRecord,
    device: MagicMock,
    data: dict[str, str],
    library: dict[str, object],
) -> None:
    """Show whether the library delivers an event and how it reads its state."""
    emitted: list[dict[str, Any]] = []

    def start() -> None:
        device.event.subscribe_all.call_args.args[0](Event.decode(data))
        device.stream.connection_status_callback[0](Signal.FAILED)

    device.stream.use_websocket = False
    device.stream.start.side_effect = start
    with pytest.raises(OperationError, match="connection failed"):
        await operations.listen_live(record, emitted.append, lambda: None)
    (payload,) = emitted
    assert payload["library"] == library
    assert isinstance(payload["received_at"], int)
    assert "is_tripped" not in payload


async def test_live_events_transport_callback_failure(
    record: DeviceRecord, device: MagicMock
) -> None:
    """A failing transport callback stops cleanly and is not retried over RTSP."""
    device.stream.use_websocket = True

    def fail(_: str) -> None:
        msg = "private"
        raise ValueError(msg)

    with pytest.raises(OperationError, match="Event callback failed"):
        await operations.listen_live(record, lambda _: None, lambda: None, None, fail)
    device.stream.start.assert_not_called()


@pytest.mark.parametrize(
    ("source", "visible"),
    [
        ("VideoSourceConfigurationToken", True),
        ("VideoSourceToken", True),
        ("ProfileToken", True),
        ("AccessToken", False),
        ("AuthToken", False),
        ("Token", False),
    ],
)
async def test_live_events_show_reference_tokens(
    record: DeviceRecord, device: MagicMock, source: str, visible: bool
) -> None:
    """Show ONVIF reference-token IDs, hide credentials, and omit misleading fields."""
    emitted: list[dict[str, Any]] = []

    def start() -> None:
        event = Event.decode(
            {
                "operation": {},
                "topic": "tns1:VideoSource/tnsaxis:DayNightVision",
                "source": source,
                "source_idx": "1",
                "type": "day",
                "value": "1",
            }
        )
        device.event.subscribe_all.call_args.args[0](event)
        device.stream.connection_status_callback[0](Signal.FAILED)

    device.stream.use_websocket = False
    device.stream.start.side_effect = start
    with pytest.raises(OperationError, match="connection failed"):
        await operations.listen_live(record, emitted.append, lambda: None)
    (payload,) = emitted
    assert ("id" in payload) is visible
    assert ("source_idx" in payload["data"]) is visible
    assert "is_tripped" not in payload
    assert "operation" not in payload["data"]
    assert payload["state"] == "1"


async def test_live_events_ready_callback_failure(
    record: DeviceRecord, device: MagicMock
) -> None:
    """A failed status callback terminates cleanly rather than stranding startup."""
    device.stream.use_websocket = True
    device.stream.start.side_effect = lambda: device.stream.connection_status_callback[
        0
    ](Signal.PLAYING)

    def fail() -> None:
        msg = "private"
        raise ValueError(msg)

    with pytest.raises(OperationError, match="Event callback failed"):
        await operations.listen_live(record, lambda _: None, fail)
    assert device.stream.start.call_count == 1


async def test_listener_topic_filter(record: DeviceRecord, device: MagicMock) -> None:
    """Topic filtering uses event.topic, never the unrelated source identifier."""
    emitted: list[object] = []

    def start() -> None:
        on_event = device.event.subscribe.call_args.args[0]
        on_event(_event("Other"))
        on_event(_event("Motion"))
        device.stream.connection_status_callback[0](Signal.FAILED)

    device.stream.start.side_effect = start
    with pytest.raises(operations.OperationError, match="connection failed"):
        await operations.listen(record, emitted.append, topic="Motion")
    assert len(emitted) == 1
    _assert_listener_closed(device)


@pytest.mark.parametrize("connected", [False, True])
async def test_listener_callback_failure(
    record: DeviceRecord, device: MagicMock, connected: bool
) -> None:
    """Callback failures are surfaced safely both during and after startup."""

    def emit(_: object) -> None:
        raise RuntimeError(record.config.password)

    def start() -> None:
        if connected:
            device.stream.connection_status_callback[0](Signal.PLAYING)
        device.event.subscribe.call_args.args[0](_event())

    device.stream.start.side_effect = start
    with pytest.raises(operations.OperationError, match="Event callback failed"):
        await operations.listen(record, emit)
    _assert_listener_closed(device)


async def test_listener_cancelled(record: DeviceRecord, device: MagicMock) -> None:
    """External cancellation propagates after unsubscribing and closing sessions."""
    started = asyncio.Event()

    def start() -> None:
        device.stream.connection_status_callback[0](Signal.PLAYING)
        started.set()

    device.stream.start.side_effect = start
    task = asyncio.create_task(operations.listen(record, lambda _: None))
    await started.wait()
    task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await task
    _assert_listener_closed(device)


@pytest.mark.parametrize("task_state", ["none", "success", "cancelled", "failure"])
async def test_listener_startup_tasks(
    record: DeviceRecord,
    device: MagicMock,
    monkeypatch: pytest.MonkeyPatch,
    task_state: str,
) -> None:
    """Stalled, failed, and cancelled transport tasks cannot strand the listener."""
    monkeypatch.setattr(operations, "STARTUP_TIMEOUT", 0.01)

    async def transport() -> None:
        if task_state == "failure":
            raise RuntimeError(record.config.password)
        if task_state == "cancelled":
            raise asyncio.CancelledError

    def start() -> None:
        if task_state != "none":
            device.stream.background_tasks.add(asyncio.create_task(transport()))

    device.stream.start.side_effect = start
    message = "connection failed" if task_state == "failure" else "startup timed out"
    with pytest.raises(operations.OperationError, match=message):
        await operations.listen(record, lambda _: None)
    assert all(task.done() for task in device.stream.background_tasks)
    _assert_listener_closed(device)


@pytest.mark.parametrize("stage", ["discovery", "start"])
async def test_listener_exception_cleanup(
    record: DeviceRecord, device: MagicMock, stage: str
) -> None:
    """Failures before transport startup still clean up registered callbacks."""
    target = (
        device.vapix.api_discovery.update
        if stage == "discovery"
        else device.stream.start
    )
    target.side_effect = RequestError(record.config.password)
    with pytest.raises(operations.OperationError, match="Device operation failed"):
        await operations.listen(record, lambda _: None)
    _assert_listener_closed(device)


async def test_listener_unknown_mode(record: DeviceRecord, device: MagicMock) -> None:
    """An invalid stream selector fails before making network requests."""
    with pytest.raises(operations.OperationError, match="Unknown event stream mode"):
        await operations.listen(record, lambda _: None, stream_mode="invalid")
    device.vapix.api_discovery.update.assert_not_awaited()


async def test_listener_discovery_timeout(
    record: DeviceRecord, device: MagicMock, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The startup deadline includes discovery, not just stream negotiation."""
    monkeypatch.setattr(operations, "STARTUP_TIMEOUT", 0.01)
    never = asyncio.Event()
    device.vapix.api_discovery.update.side_effect = never.wait
    with pytest.raises(operations.OperationError, match="startup timed out"):
        await operations.listen(record, lambda _: None)
    device.stream.start.assert_not_called()
    _assert_listener_closed(device)


async def test_listener_stop_failure_cleanup(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Even a broken transport stop cannot prevent unsubscribe and session close."""
    device.stream.start.side_effect = lambda: device.stream.connection_status_callback[
        0
    ](Signal.FAILED)
    device.stream.stop.side_effect = RuntimeError(record.config.password)
    with pytest.raises(operations.OperationError, match="Device operation failed"):
        await operations.listen(record, lambda _: None)
    _assert_listener_closed(device)


@pytest.mark.parametrize("status", [200, 401])
async def test_accounts_real_http_boundary(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    status: int,
) -> None:
    """Real handlers use the configured host, port, auth, and account parser."""
    record.config.host = axis_device.config.host
    record.config.port = axis_device.config.port
    record.config.auth_scheme = "basic"
    route = http_route_mock.post("/axis-cgi/pwdgrp.cgi", data={"action": "get"})
    assert isinstance(route, Route)
    route.respond(
        text='admin="alice"\noperator="alice"\nviewer="alice"\nptz="alice"',
        status_code=status,
    )
    if status == 401:
        with pytest.raises(operations.OperationError, match="Device operation failed"):
            await operations.list_accounts(record)
    else:
        assert await operations.list_accounts(record) == {
            "alice": {
                "id": "alice",
                "admin": True,
                "operator": True,
                "viewer": True,
                "ptz": True,
            }
        }
    assert route.call_count == 1
    assert route.calls.last.request.headers["Authorization"].startswith("Basic ")


def test_public_normalization_credentials() -> None:
    """Public normalization redacts auth fields, encoded secrets, and URL user-info."""
    password = "s@fe p/ss"
    encoded = b64encode(f"root:{password}".encode()).decode()
    payload = {
        "rows": [
            {
                "PASSWORD": "hidden",
                "ToKeN": "hidden",
                "AuthHeader": "hidden",
                "nested.authentication": "hidden",
                "Cookie": "hidden",
                "root._private": "hidden",
                "raw": password,
                "quoted": quote(password, safe=""),
                "form": quote_plus(password),
                "basic": f"bAsIc {encoded}",
                "bearer": "Bearer abc",
                "url": "https://root:a@b@camera/",
                "user_url": "https://root@camera/",
            }
        ],
        f"key-{password}": "public",
    }
    assert operations.normalize_payload(payload, password) == {
        "rows": [
            {
                "raw": "[redacted]",
                "quoted": "[redacted]",
                "form": "[redacted]",
                "basic": "bAsIc [redacted]",
                "bearer": "Bearer [redacted]",
                "url": "https://[redacted]@camera/",
                "user_url": "https://[redacted]@camera/",
            }
        ],
        "key-[redacted]": "public",
    }


def test_public_normalization_malformed_data() -> None:
    """Public normalization exposes only OperationError for malformed objects."""
    payload: list[object] = []
    payload.append(payload)
    with pytest.raises(
        operations.OperationError, match="Invalid device response"
    ) as exc:
        operations.normalize_payload(payload)
    assert exc.value.__cause__ is None
    assert exc.value.__suppress_context__


def test_public_normalization_without_connection_password() -> None:
    """URLs and credential headers are protected even without known settings."""
    assert operations.normalize_payload(
        {
            "url": "http://other:password@camera/path",
            "header": "Basic dXNlcjpwYXNz",
            "AuthHeader": "hidden",
            "enabled": True,
        }
    ) == {
        "url": "http://[redacted]@camera/path",
        "header": "Basic [redacted]",
        "enabled": True,
    }


@pytest.mark.parametrize(
    "name",
    ["Basic Device Information", "Basic Device Info", "Basic configuration"],
)
async def test_api_names_are_not_basic_credentials(
    record: DeviceRecord, device: MagicMock, name: str
) -> None:
    """Keep ordinary API names intact through the same normalization as credentials."""
    device.vapix.api_discovery.values.return_value = [{"name": name}]
    assert await operations.list_apis(record) == [{"name": name}]


@pytest.mark.parametrize(
    "credentials",
    ["user:pass", "root:password", ":password", "user:", "us\u00e9r:p\u00e4ssword"],
)
@pytest.mark.parametrize("padded", [False, True])
def test_basic_credentials_remain_redacted(credentials: str, padded: bool) -> None:
    """Recognize real Basic credentials, including unpadded and Unicode values."""
    token = b64encode(credentials.encode()).decode()
    if not padded:
        token = token.rstrip("=")
    assert operations.normalize_payload(
        {"message": f"Credentials: bAsIc {token}", f"Basic {token}": "value"}
    ) == {
        "message": "Credentials: bAsIc [redacted]",
        "Basic [redacted]": "value",
    }


@pytest.mark.parametrize("operation", ["read", "parameters", "apis", "events"])
async def test_recursive_redaction_across_reads(
    record: DeviceRecord, device: MagicMock, operation: str
) -> None:
    """Every device read path uses the same public credential-safe normalization."""
    data = {
        "nested": [
            {
                "pAsSwOrD": "hidden",
                "AUTH": "hidden",
                "token": "hidden",
                "public": f"embedded={record.config.password}",
            }
        ]
    }
    if operation == "read":
        handler = MagicMock(initialized=True)
        handler.items.return_value = {"0": data}.items()
        device.vapix.interfaces.return_value = {"mqtt": handler}
        result = await operations.read_interface(record, "mqtt", "0")
    elif operation == "parameters":
        device.vapix.params.items.return_value = data.items()
        result = await operations.parameters(record)
    elif operation == "apis":
        device.vapix.api_discovery.values.return_value = [data]
        result = (await operations.list_apis(record))[0]
    else:
        device.vapix.event_instances.values.return_value = [data]
        result = (await operations.list_events(record))[0]
    assert result == {"nested": [{"public": "embedded=[redacted]"}]}


@pytest.mark.parametrize("failure", ["disconnect", "pipe"])
async def test_listener_failures_after_startup(
    record: DeviceRecord, device: MagicMock, failure: str
) -> None:
    """Disconnects and broken output pipes terminate after the listener is playing."""
    started = asyncio.Event()

    def start() -> None:
        device.stream.connection_status_callback[0](Signal.PLAYING)
        started.set()

    def emit(_: object) -> None:
        raise BrokenPipeError(record.config.password)

    device.stream.start.side_effect = start
    task = asyncio.create_task(operations.listen(record, emit))
    await started.wait()
    await asyncio.sleep(0)
    if failure == "disconnect":
        device.stream.connection_status_callback[0](Signal.FAILED)
        message = "connection failed"
    else:
        device.event.subscribe.call_args.args[0](_event())
        message = "Event callback failed"
    with pytest.raises(operations.OperationError, match=message):
        await task
    _assert_listener_closed(device)


async def test_typed_health_retains_target_and_redaction_during_edits(
    record: DeviceRecord, device: MagicMock
) -> None:
    """An in-flight read cannot adopt new selection/credentials or lose redaction."""
    original = record.summary()
    secret = record.config.password
    device.vapix.product_full_name = f"AXIS {secret}"

    async def update() -> bool:
        record.serial = "OTHER"
        record.alias = "Changed"
        record.config.host = "other.local"
        record.config.password = "replacement"
        return True

    device.vapix.basic_device_info.update.side_effect = update
    before = datetime.now(UTC)
    snapshot = await operations.read_health(record)
    assert snapshot.target == original
    assert snapshot.serial == "CURRENT"
    assert snapshot.product == "AXIS [redacted]"
    assert before <= snapshot.observed_at <= datetime.now(UTC)
    assert snapshot.observed_at.tzinfo is UTC
    assert get_type_hints(type(snapshot))["observed_at"] is datetime
    assert device.config.host == original.host
    assert device.config.password == secret
    assert device.config.session.closed
    payload = operations.normalize_payload(snapshot)
    assert isinstance(payload, dict)
    assert payload["observed_at"] == snapshot.observed_at.isoformat()
    assert secret not in json.dumps(payload)
    assert "root" not in json.dumps(asdict(original))
    with pytest.raises(FrozenInstanceError):
        snapshot.serial = "OTHER"


async def test_typed_health_rejects_malformed_identity(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Typed results do not disguise missing identity values as successful strings."""
    device.vapix.firmware_version = None
    with pytest.raises(OperationError) as caught:
        await operations.read_health(record)
    assert caught.value.kind is ErrorKind.RESPONSE
    assert device.config.session.closed


@pytest.mark.parametrize(
    ("failure", "kind"),
    [
        (Unauthorized("secret"), ErrorKind.AUTHENTICATION),
        (LoginRequired("secret"), ErrorKind.AUTHENTICATION),
        (Forbidden("secret"), ErrorKind.PERMISSION),
        (SSLError("secret"), ErrorKind.CERTIFICATE),
        (TimeoutError("secret"), ErrorKind.TIMEOUT),
        (RequestError("secret"), ErrorKind.CONNECTION),
        (ClientConnectionError("secret"), ErrorKind.CONNECTION),
        (PathNotFound("secret"), ErrorKind.UNSUPPORTED),
        (MethodNotAllowed("secret"), ErrorKind.UNSUPPORTED),
        (ResponseError("secret"), ErrorKind.RESPONSE),
        (ClientPayloadError("secret"), ErrorKind.RESPONSE),
        (ValueError("secret"), ErrorKind.VALIDATION),
        (RuntimeError("secret"), ErrorKind.OPERATION),
    ],
)
async def test_safe_recovery_categories(
    record: DeviceRecord, device: MagicMock, failure: Exception, kind: ErrorKind
) -> None:
    """Adapters get actionable categories without raw exceptions or secret text."""
    device.vapix.api_discovery.update.side_effect = failure
    with pytest.raises(OperationError) as caught:
        await operations.list_apis(record)
    assert caught.value.kind is kind
    assert not caught.value.outcome_unknown
    assert "secret" not in str(caught.value)
    assert caught.value.__cause__ is None
    assert caught.value.__suppress_context__
    assert device.config.session.closed


def test_unknown_error_category_is_safe(
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Future categories fall back without leaking arbitrary values through logging."""
    with caplog.at_level("DEBUG", logger="axis.application.errors"):
        error = OperationError("Safe message", kind="secret-new-category")
    assert error.kind is ErrorKind.UNKNOWN
    assert "secret-new-category" not in caplog.text
    assert "Unknown application error category" in caplog.text


@pytest.mark.parametrize("action", ["create", "update", "delete"])
def test_offline_account_intentions(
    record: DeviceRecord, device: MagicMock, action: str
) -> None:
    """Preparing an immutable intention neither connects nor contains credentials."""
    with patch.object(operations, "ClientSession", side_effect=AssertionError):
        intent = operations.prepare_account_change(record, action, "alice", "operator")
        preview = intent.preview()
    assert preview["status"] == "preview"
    assert preview["device"] == record.serial
    assert record.config.password not in json.dumps(asdict(intent))
    assert "root" not in json.dumps(asdict(intent))
    device.vapix.users.list.assert_not_awaited()
    with pytest.raises(FrozenInstanceError):
        intent.username = "bob"


@pytest.mark.parametrize(
    "updates",
    [
        {"action": "create", "password_change": False},
        {"action": "delete", "password_change": True},
        {"password_change": None},
        {"target": None},
    ],
)
def test_intent_rejects_invalid_password_or_target(
    record: DeviceRecord, updates: dict[str, object]
) -> None:
    """Invalid intentions cannot reach an adapter or execution boundary."""
    intent = operations.prepare_account_change(record, "update", "alice")
    with pytest.raises(OperationError) as caught:
        replace(intent, **updates)
    assert caught.value.kind is ErrorKind.VALIDATION


@pytest.mark.parametrize(
    ("action", "username", "password"),
    [("create", "bob", "new"), ("update", "alice", None), ("delete", "alice", None)],
)
async def test_apply_reviewed_intention(
    record: DeviceRecord,
    device: MagicMock,
    action: str,
    username: str,
    password: str | None,
) -> None:
    """Apply verifies live identity and returns only acknowledged canonical results."""
    device.vapix.serial_number = record.serial
    intent = operations.prepare_account_change(record, action, username, "operator")
    result = await operations.apply_account_change(
        record, intent, password, authorized=True, confirmed=True
    )
    assert result.payload() == {**intent.preview(), "status": "applied"}
    device.vapix.basic_device_info.update.assert_awaited_once()
    assert device.config.session.closed


@pytest.mark.parametrize(
    ("action", "authorized", "confirmed", "message"),
    [
        ("update", False, False, "authorization"),
        ("delete", True, False, "confirmation"),
    ],
)
async def test_apply_requires_explicit_intent(
    record: DeviceRecord,
    device: MagicMock,
    action: str,
    authorized: bool,
    confirmed: bool,
    message: str,
) -> None:
    """Shared execution does not rely on the CLI to enforce authorization/deletion."""
    intent = operations.prepare_account_change(record, action, "alice")
    with pytest.raises(OperationError, match=message):
        await operations.apply_account_change(
            record, intent, authorized=authorized, confirmed=confirmed
        )
    device.vapix.users.list.assert_not_awaited()


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("serial", "OTHER"),
        ("host", "other.local"),
        ("port", 8443),
        ("verify_ssl", True),
    ],
)
async def test_apply_rejects_target_changes(
    record: DeviceRecord, device: MagicMock, field: str, value: object
) -> None:
    """A changed address, identity, or transport policy invalidates prior review."""
    intent = operations.prepare_account_change(record, "update", "alice")
    setattr(record if field == "serial" else record.config, field, value)
    with pytest.raises(OperationError, match="target changed") as caught:
        await operations.apply_account_change(record, intent, authorized=True)
    assert caught.value.kind is ErrorKind.CONFLICT
    device.vapix.users.list.assert_not_awaited()


async def test_apply_allows_metadata_changes(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Renaming an alias cannot retarget an intention and need not invalidate it."""
    intent = operations.prepare_account_change(record, "update", "alice")
    record.alias = "Renamed"
    record.model = "Updated local label"
    device.vapix.serial_number = record.serial
    result = await operations.apply_account_change(record, intent, authorized=True)
    assert result.intent.target.alias == "Front"
    device.vapix.users.modify.assert_awaited_once()


@pytest.mark.parametrize(("change", "password"), [(False, "new"), (True, None)])
async def test_apply_rejects_unreviewed_password_changes(
    record: DeviceRecord, device: MagicMock, change: bool, password: str | None
) -> None:
    """Password input must agree with what the caller reviewed before connecting."""
    intent = operations.prepare_account_change(
        record, "update", "alice", password_change=change
    )
    with pytest.raises(OperationError, match="reviewed intention"):
        await operations.apply_account_change(record, intent, password, authorized=True)
    device.vapix.users.list.assert_not_awaited()


async def test_apply_rejects_wrong_live_device(
    record: DeviceRecord, device: MagicMock
) -> None:
    """An IP reused by another device cannot receive a reviewed account mutation."""
    intent = operations.prepare_account_change(record, "update", "alice")
    with pytest.raises(OperationError, match="identity differs") as caught:
        await operations.apply_account_change(record, intent, authorized=True)
    assert caught.value.kind is ErrorKind.CONFLICT
    assert not caught.value.outcome_unknown
    device.vapix.users.list.assert_not_awaited()
    device.vapix.users.modify.assert_not_awaited()
    assert device.config.session.closed


@pytest.mark.parametrize(
    ("failure", "kind", "uncertain"),
    [
        (TimeoutError("secret"), ErrorKind.TIMEOUT, True),
        (RequestError("secret"), ErrorKind.CONNECTION, True),
        (Unauthorized("secret"), ErrorKind.AUTHENTICATION, False),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
    ],
)
async def test_remote_write_outcome_and_no_retries(
    record: DeviceRecord,
    device: MagicMock,
    failure: Exception,
    kind: ErrorKind,
    uncertain: bool,
) -> None:
    """Lost acknowledgements are uncertain; definite rejections are not retried."""
    device.vapix.users.modify.side_effect = failure
    with pytest.raises(OperationError) as caught:
        await operations.change_account(record, "update", "alice")
    assert caught.value.kind is kind
    assert caught.value.outcome_unknown is uncertain
    assert ("outcome is unknown" in str(caught.value)) is uncertain
    assert "secret" not in str(caught.value)
    device.vapix.users.modify.assert_awaited_once()
    assert device.config.session.closed


@pytest.mark.parametrize(
    ("action", "method", "username", "password"),
    [
        ("create", "create", "bob", "new"),
        ("update", "modify", "alice", "new"),
        ("delete", "delete", "alice", None),
    ],
)
@pytest.mark.parametrize(
    ("answer", "message"),
    [
        ("Error:  invalid password.", "refused the password"),
        ("Error: account user name.", "refused the username"),
        ("Error: consult the system log file.", "system log"),
        (
            "<html><body>Error: malformed action operation, add.</body></html>",
            "system log",
        ),
    ],
)
async def test_refused_account_change_is_an_error(
    record: DeviceRecord,
    device: MagicMock,
    action: str,
    method: str,
    username: str,
    password: str | None,
    answer: str,
    message: str,
) -> None:
    """A refusal in a normal reply is never reported as an applied change."""
    getattr(device.vapix.users, method).return_value = answer
    with pytest.raises(OperationError, match=message) as caught:
        await operations.change_account(record, action, username, password)
    assert caught.value.kind is ErrorKind.OPERATION
    assert not caught.value.outcome_unknown


async def test_safe_mutation_failure_is_preserved(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Already categorized failures retain their explicit outcome metadata."""
    failure = OperationError("Safe failure", kind=ErrorKind.PERMISSION)
    device.vapix.users.modify.side_effect = failure
    with pytest.raises(OperationError) as caught:
        await operations.change_account(record, "update", "alice")
    assert caught.value is failure
    assert device.config.session.closed


async def test_cancelled_apply_closes_session_without_retry(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Cancellation after dispatch propagates and releases resources, not success."""
    started = asyncio.Event()
    device.vapix.serial_number = record.serial

    async def modify(*args: object, **kwargs: object) -> None:
        started.set()
        await asyncio.Future()

    device.vapix.users.modify.side_effect = modify
    intent = operations.prepare_account_change(record, "update", "alice")
    task = asyncio.create_task(
        operations.apply_account_change(record, intent, authorized=True)
    )
    await started.wait()
    task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await task
    device.vapix.users.modify.assert_awaited_once()
    assert device.config.session.closed


async def test_concurrent_health_owns_independent_targets_and_sessions(
    record: DeviceRecord, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Multiple consumers can await services without global selection or a runner."""
    other = DeviceRecord(
        "OTHER", ConnectionSettings("other.local", "operator", "other")
    )
    ready = asyncio.Event()
    devices: list[MagicMock] = []

    async def update() -> bool:
        await ready.wait()
        return True

    def construct(config: Configuration) -> MagicMock:
        instance = MagicMock(config=config)
        instance.vapix.basic_device_info.update = AsyncMock(side_effect=update)
        instance.vapix.serial_number = (
            "SERIAL" if config.host == "camera.local" else "OTHER"
        )
        instance.vapix.product_number = "M123"
        instance.vapix.product_full_name = "AXIS M123"
        instance.vapix.firmware_version = "12.1"
        devices.append(instance)
        if len(devices) == 2:
            ready.set()
        return instance

    monkeypatch.setattr(operations, "AxisDevice", construct)
    results = await asyncio.gather(
        operations.read_health(record), operations.read_health(other)
    )
    assert [result.target.serial for result in results] == ["SERIAL", "OTHER"]
    assert [result.serial for result in results] == ["SERIAL", "OTHER"]
    assert devices[0].config.session is not devices[1].config.session
    assert all(device.config.session.closed for device in devices)
