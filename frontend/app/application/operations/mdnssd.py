"""Read and change how a device announces itself with mDNS-SD."""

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
    normalize_payload,
)


async def read_mdnssd_property(record: DeviceRecord, field: str) -> object:
    """Read one live mDNS-SD property without altering cached settings."""
    if field not in ("enabled", "friendly_name"):
        msg = "Unknown mDNS-SD property."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        configuration = device.vapix.device_configuration
        await configuration.refresh_discovery()
        handler = configuration.mdnssd_handler
        value = (
            await handler.get_enabled()
            if field == "enabled"
            else await handler.get_friendly_name()
        )
        return normalize_payload(value, device.config.password)


async def discover_mdnssd(
    record: DeviceRecord,
    services: list[str],
    scan_seconds: int,
    *,
    confirmed: bool = False,
) -> object:
    """Ask the verified device to scan for the selected mDNS-SD services once."""
    if (
        confirmed is not True
        or not isinstance(services, list)
        or not all(isinstance(service, str) for service in services)
        or type(scan_seconds) is not int
        or not 1 <= scan_seconds <= 15
    ):
        msg = "mDNS-SD discovery requires valid services, duration and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            configuration = device.vapix.device_configuration
            await configuration.refresh_discovery()
        try:
            result = await configuration.mdnssd_handler.discover(services, scan_seconds)
        except Exception as exc:  # noqa: BLE001 - the scan may have started
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = "mDNS-SD discovery outcome is unknown. Check the device before retrying."
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
            raise failure from None
        return normalize_payload(result, device.config.password)


async def set_mdnssd_setting(
    record: DeviceRecord,
    field: str,
    previous: dict[str, object],
    value: object,
    *,
    confirmed: bool = False,
) -> None:
    """Change one reviewed mDNS-SD setting on the verified device."""
    if (
        confirmed is not True
        or not isinstance(previous, dict)
        or set(previous) != {"enabled", "friendly_name"}
        or type(previous["enabled"]) is not bool
        or not isinstance(previous["friendly_name"], str)
        or not (
            (field == "enabled" and type(value) is bool)
            or (field == "friendly_name" and isinstance(value, str))
        )
    ):
        msg = "mDNS-SD changes require valid settings and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            handler = device.vapix.device_configuration.mdnssd_handler
            await handler.refresh()
            current = handler["0"]
            if previous != {
                "enabled": current.enabled,
                "friendly_name": current.friendly_name,
            }:
                msg = "mDNS-SD settings changed. Refresh before trying again."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                if field == "enabled" and isinstance(value, bool):
                    await handler.set_enabled(value)
                elif isinstance(value, str):
                    await handler.set_friendly_name(value)
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = "mDNS-SD change outcome is unknown. Refresh before trying again."
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
            raise failure from None
