"""Test reading firmware status, upgrades, and the other reviewed firmware actions."""

from io import BytesIO
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from app.application.firmware_catalog import FirmwareImage, FirmwareProduct
from axis.errors import (
    Forbidden,
)
from axis.models.firmware_management import FirmwareManagementError, FirmwareStatus

if TYPE_CHECKING:
    from app.application.records import DeviceRecord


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


async def test_firmware_requires_confirmation_and_matching_review(
    record: DeviceRecord, firmware_handler
) -> None:
    """Do not write without confirmation or when firmware status changed."""
    with pytest.raises(OperationError, match="confirmation"):
        await operations.firmware_action(record, "rollback", {})
    with pytest.raises(OperationError, match="status changed"):
        await operations.firmware_action(record, "rollback", {}, confirmed=True)
    review = operations.firmware._firmware_review(
        firmware_handler.status.return_value, ""
    )
    review["is_committed"] = 1
    with pytest.raises(OperationError, match="status changed"):
        await operations.firmware_action(record, "rollback", review, confirmed=True)
    firmware_handler.rollback.assert_not_awaited()


async def test_firmware_action_and_device_error(
    record: DeviceRecord, firmware_handler
) -> None:
    """Dispatch a reviewed write once and preserve a known device error code."""
    previous = operations.firmware._firmware_review(
        firmware_handler.status.return_value, ""
    )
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
    previous = operations.firmware._firmware_review(
        firmware_handler.status.return_value, ""
    )
    firmware_handler.rollback.side_effect = Forbidden()
    with pytest.raises(OperationError) as raised:
        await operations.firmware_action(record, "rollback", previous, confirmed=True)
    assert raised.value.kind == ErrorKind.PERMISSION
    assert not raised.value.outcome_unknown


async def test_firmware_upgrade_and_unknown_outcome(
    record: DeviceRecord, firmware_handler
) -> None:
    """Upgrade once and distinguish a lost response from success."""
    previous = operations.firmware._firmware_review(
        firmware_handler.status.return_value, ""
    )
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
        "P_13_0.bin",
        "a" * 64,
        10,
        "13.0",
        (FirmwareProduct("P", "ABC"),),
        (),
        (),
        "archive",
    )
    device.vapix.product_number = "P"
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info.__getitem__.return_value.hardware_id = "XYZ"
    previous = operations.firmware._firmware_review(
        firmware_handler.status.return_value, ""
    )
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


async def test_catalog_downgrade_requires_a_hard_reset(
    record: DeviceRecord, device: MagicMock, firmware_handler
) -> None:
    """Refuse a known downgrade that keeps settings before sending the image."""
    image = FirmwareImage(
        "P_11_0.bin",
        "a" * 64,
        10,
        "11.0",
        (FirmwareProduct("P", "ABC"),),
        (),
        (),
        "archive",
    )
    device.vapix.product_number = "P"
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info.__getitem__.return_value.hardware_id = "ABC"
    previous = operations.firmware._firmware_review(
        firmware_handler.status.return_value, ""
    )
    for mode in ("none", "soft"):
        with pytest.raises(OperationError, match="hard factory default"):
            await operations.upgrade_firmware(
                record,
                BytesIO(b"firmware"),
                previous,
                factory_default_mode=mode,
                reviewed_image=image,
                confirmed=True,
            )
    firmware_handler.upgrade.assert_not_awaited()
    await operations.upgrade_firmware(
        record,
        BytesIO(b"firmware"),
        previous,
        factory_default_mode="hard",
        reviewed_image=image,
        confirmed=True,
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
    previous = operations.firmware._firmware_review(status, "")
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
    previous = operations.firmware._firmware_review(
        firmware_handler.status.return_value, ""
    )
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
    previous = operations.firmware._firmware_review(status, "")
    with pytest.raises(OperationError, match="not available"):
        await operations.firmware_action(record, action, previous, confirmed=True)
    getattr(firmware_handler, action).assert_not_awaited()
