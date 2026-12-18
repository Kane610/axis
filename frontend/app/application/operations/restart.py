"""Restart a device after confirming its identity."""

import asyncio
from typing import TYPE_CHECKING

from app.application.errors import ErrorKind, OperationError, _failure

if TYPE_CHECKING:
    from app.application.records import DeviceRecord

from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    RESTART_REQUEST_TIMEOUT,
    _device,
    _identity,
)


async def restart_device(record: DeviceRecord, *, confirmed: bool = False) -> None:
    """Restart a verified saved device once, using its advertised reboot API."""
    if confirmed is not True:
        msg = "Device restart requires explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            discovered = await device.vapix.api_discovery.update()
            use_firmware = discovered and device.vapix.firmware_management.supported
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                if use_firmware:
                    await device.vapix.firmware_management.reboot()
                else:
                    await device.vapix.restart_cgi.restart()
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = (
                    "Restart outcome is unknown. Check the device before trying again."
                )
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
            if failure.kind == ErrorKind.AUTHENTICATION:
                msg = "Device authentication failed. Check the saved credentials."
                raise OperationError(msg, kind=failure.kind) from None
            if failure.kind == ErrorKind.PERMISSION:
                msg = "Administrator permission is required to restart this device."
                raise OperationError(msg, kind=failure.kind) from None
            raise failure from None
