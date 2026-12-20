"""Read firmware status, run firmware actions, and upload firmware."""

import asyncio
from typing import IO, TYPE_CHECKING, Literal

from app.application.errors import ErrorKind, OperationError, _failure
from app.application.firmware_catalog import (
    FirmwareImage,
    compare_version,
    match_image,
)
from axis.models.firmware_management import (
    AutoCommit,
    FactoryDefaultMode,
    FirmwareManagementError,
    FirmwareStatus,
    UpgradeDefaultMode,
    upgrade_content,
)

if TYPE_CHECKING:
    from app.application.records import DeviceRecord
    from axis.device import AxisDevice

from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    RESTART_REQUEST_TIMEOUT,
    _device,
    _identity,
    _row,
    _text,
    normalize_payload,
)


async def _firmware_preflight(
    device: AxisDevice, record: DeviceRecord, *, allow_legacy: bool = False
) -> bool:
    await _identity(device)
    if device.vapix.serial_number.strip() != record.serial:
        msg = "Connected device identity differs from the saved target."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    modern = (
        await device.vapix.api_discovery.update()
        and device.vapix.firmware_management.supported
    )
    if not modern and not allow_legacy:
        msg = "Firmware management is unavailable on this device."
        raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
    return modern


def _legacy_firmware_status(device: AxisDevice) -> dict[str, object]:
    version = _text(device.vapix.firmware_version, device.config.password).strip()
    if not version or version.lower() in {"unknown", "<unknown>", "none", "n/a"}:
        msg = "The device did not report its installed firmware version."
        raise OperationError(msg, kind=ErrorKind.RESPONSE)
    return {
        "active_firmware_version": version,
        "active_firmware_part": None,
        "inactive_firmware_version": None,
        "is_committed": None,
        "pending_commit": None,
        "time_to_rollback": None,
        "last_upgrade_at": None,
    }


def _firmware_review(status: FirmwareStatus, password: str) -> dict[str, object]:
    result = _row(status, password)
    result.pop("time_to_rollback")
    return result


async def read_firmware(record: DeviceRecord) -> dict[str, object]:
    """Read modern status, or installed version with null legacy-only unknowns.

    A null active_firmware_part identifies the legacy upgrade API. Legacy
    devices have no modern status, API versions, or commit/rollback controls.
    """
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            modern = await _firmware_preflight(device, record, allow_legacy=True)
            if not modern:
                return {"status": _legacy_firmware_status(device), "versions": []}
            handler = device.vapix.firmware_management
            status = await handler.status()
            versions = await handler.supported_versions()
        return {
            "status": _row(status, device.config.password),
            "versions": normalize_payload(versions, device.config.password),
        }


def _firmware_failure(exc: Exception) -> OperationError:
    if isinstance(exc, FirmwareManagementError):
        return OperationError(
            f"Device rejected the firmware operation (code {exc.code}). "
            "Refresh firmware status before trying again.",
            kind=ErrorKind.OPERATION,
            device_code=exc.code,
        )
    failure = _failure(exc, outcome_unknown=True)
    if failure.outcome_unknown:
        return OperationError(
            "Firmware operation outcome is unknown. Check the device before trying again.",
            kind=failure.kind,
            outcome_unknown=True,
        )
    return failure


async def _check_firmware_review(
    device: AxisDevice, previous: dict[str, object]
) -> FirmwareStatus:
    status = await device.vapix.firmware_management.status()
    reviewed = _firmware_review(status, device.config.password)
    if reviewed != previous or any(
        type(previous[key]) is not type(value) for key, value in reviewed.items()
    ):
        msg = "Firmware status changed. Refresh before trying again."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    return status


async def firmware_action(
    record: DeviceRecord,
    action: Literal["commit", "rollback", "purge", "stop_auto", "factory_default"],
    previous: dict[str, object],
    *,
    mode: FactoryDefaultMode = "soft",
    confirmed: bool = False,
) -> None:
    """Perform a confirmed firmware action once after checking the reviewed status."""
    if (
        action not in {"commit", "rollback", "purge", "stop_auto", "factory_default"}
        or mode not in {"soft", "hard"}
        or not isinstance(previous, dict)
        or confirmed is not True
    ):
        msg = "Firmware action requires valid options and explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _firmware_preflight(device, record)
            status = await _check_firmware_review(device, previous)
            if (
                (
                    action in {"rollback", "purge"}
                    and status.inactive_firmware_version is None
                )
                or (action == "purge" and status.is_committed is not True)
                or (action == "commit" and status.is_committed is not False)
                or (action == "stop_auto" and status.time_to_rollback is None)
            ):
                msg = "The firmware action is not available for the current status."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                handler = device.vapix.firmware_management
                if action == "factory_default":
                    await handler.factory_default(mode)
                else:
                    await getattr(handler, action)()
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            raise _firmware_failure(exc) from None


async def upgrade_firmware(
    record: DeviceRecord,
    firmware: IO[bytes],
    previous: dict[str, object],
    *,
    factory_default_mode: UpgradeDefaultMode = "none",
    auto_commit: AutoCommit = "default",
    auto_rollback: str = "default",
    confirmed: bool = False,
    reviewed_image: FirmwareImage | None = None,
) -> str:
    """Upload a confirmed firmware image once after checking the reviewed status."""
    if confirmed is not True or not isinstance(previous, dict):
        msg = "Firmware upgrade requires reviewed status and explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    try:
        upgrade_content(
            factory_default_mode=factory_default_mode,
            auto_commit=auto_commit,
            auto_rollback=auto_rollback,
        )
    except ValueError as exc:
        raise OperationError(str(exc), kind=ErrorKind.VALIDATION) from None
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            modern = await _firmware_preflight(device, record, allow_legacy=True)
            if reviewed_image is not None:
                basic = device.vapix.basic_device_info
                hardware_id = basic["0"].hardware_id if basic.initialized else ""
                if not match_image(
                    reviewed_image, device.vapix.product_number, hardware_id
                ):
                    msg = "Firmware no longer matches this device. Refresh before upgrading."
                    raise OperationError(msg, kind=ErrorKind.CONFLICT)
            if modern:
                status = await _check_firmware_review(device, previous)
                if status.is_committed is False:
                    msg = "Commit the active firmware before upgrading."
                    raise OperationError(msg, kind=ErrorKind.CONFLICT)
                installed = status.active_firmware_version
            else:
                reviewed = _legacy_firmware_status(device)
                installed = str(reviewed.get("active_firmware_version", ""))
                reviewed.pop("time_to_rollback")
                if reviewed != previous:
                    msg = "Firmware status changed. Refresh before trying again."
                    raise OperationError(msg, kind=ErrorKind.CONFLICT)
                if (
                    factory_default_mode == "soft"
                    or auto_commit != "default"
                    or auto_rollback != "default"
                ):
                    msg = "Legacy upgrades support only preserve settings or hard reset, without automatic commit/rollback options."
                    raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
            if (
                reviewed_image is not None
                and factory_default_mode != "hard"
                and compare_version(installed, reviewed_image.version) == "newer"
            ):
                msg = "Downgrading firmware requires a hard factory default."
                raise OperationError(msg, kind=ErrorKind.VALIDATION)
        try:
            if not modern:
                await device.vapix.firmware_management.upgrade_legacy(
                    firmware, factory_default=factory_default_mode == "hard"
                )
            else:
                return await device.vapix.firmware_management.upgrade(
                    firmware,
                    factory_default_mode=factory_default_mode,
                    auto_commit=auto_commit,
                    auto_rollback=auto_rollback,
                )
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            raise _firmware_failure(exc) from None
        msg = "Legacy firmware upload sent. The result is unconfirmed; verify the installed version before retrying."
        raise OperationError(msg, kind=ErrorKind.RESPONSE, outcome_unknown=True)
