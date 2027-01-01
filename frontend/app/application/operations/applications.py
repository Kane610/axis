"""List and control installed ACAP applications, their policy, and their licenses."""

import asyncio
from typing import IO, TYPE_CHECKING, Literal

from app.application.application_overview import DeviceApplications
from app.application.concurrency import for_each
from app.application.errors import ErrorKind, OperationError, _failure
from axis.errors import PathNotFound
from axis.models.applications.application import ApplicationControlError

if TYPE_CHECKING:
    from collections.abc import Sequence

    from app.application.records import DeviceRecord
    from axis.device import AxisDevice

from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    RESTART_REQUEST_TIMEOUT,
    _architecture,
    _device,
    _identity,
    _row,
    _text,
    _unavailable,
)
from app.application.operations.interfaces import _api_rows


async def application_support(record: DeviceRecord) -> dict[str, object]:
    """Discover the application API, falling back to legacy device properties."""
    async with _device(record.config) as device:
        discovered = await device.vapix.api_discovery.update()
        apis = _api_rows(device) if discovered else None
        if (
            not device.vapix.applications.listed_in_api_discovery
            and not await device.vapix.params.property_handler.update()
        ):
            raise await _unavailable(
                device, "Application support could not be determined."
            )
        return {"apis": apis, "supported": device.vapix.applications.supported}


async def list_applications(record: DeviceRecord) -> list[dict[str, object]]:
    """Read installed applications without initializing unrelated interfaces."""
    async with _device(record.config) as device:
        return await _installed(device)


async def _installed(device: AxisDevice) -> list[dict[str, object]]:
    try:
        applications = await device.vapix.applications.list_applications()
    except PathNotFound:
        msg = "The device does not support applications."
        raise OperationError(msg, kind=ErrorKind.UNSUPPORTED) from None
    return [_row(app, device.config.password) for app in applications.values()]


async def read_applications(
    records: Sequence[DeviceRecord],
) -> tuple[list[DeviceApplications], dict[str, OperationError]]:
    """Read the applications on several devices, with what decides which packages suit.

    A few devices are read at a time. One that fails does not stop the others:
    its error is in the second result, under its serial. Both keep the order of
    ``records``.
    """
    found: dict[str, DeviceApplications] = {}
    failed: dict[str, OperationError] = {}

    async def read(record: DeviceRecord) -> None:
        try:
            found[record.serial] = await _read_applications(record)
        except OperationError as exc:
            failed[record.serial] = exc

    await for_each(records, read)
    serials = [record.serial for record in records]
    return (
        [found[serial] for serial in serials if serial in found],
        {serial: failed[serial] for serial in serials if serial in failed},
    )


async def _read_applications(record: DeviceRecord) -> DeviceApplications:
    """Read one device's applications after checking that it is the saved one."""
    async with _device(record.config) as device:
        await _identity(device)
        if device.vapix.serial_number.strip() != record.serial:
            msg = "Connected device identity differs from the saved target."
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        password = device.config.password
        return DeviceApplications(
            record.serial,
            _text(_architecture(device), password).strip(),
            _text(device.vapix.firmware_version, password).strip(),
            await _installed(device),
        )


async def control_application(
    record: DeviceRecord,
    action: Literal["start", "stop", "restart", "remove"],
    package: str,
    version: str,
    status: str,
    *,
    confirmed: bool = False,
) -> None:
    """Apply one confirmed action to a verified device and reviewed application."""
    if (
        action not in {"start", "stop", "restart", "remove"}
        or not isinstance(package, str)
        or not package
        or not isinstance(version, str)
        or not isinstance(status, str)
        or confirmed is not True
    ):
        msg = "Application actions require a valid target and explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            applications = await device.vapix.applications.list_applications()
            app = applications.get(package)
            if app is None or app.version != version or app.status != status:
                msg = "Application changed. Refresh the list before trying again."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        await _control_application(device, action, package)


async def _control_application(
    device: AxisDevice,
    action: Literal["start", "stop", "restart", "remove"],
    package: str,
) -> None:
    try:
        async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
            await device.vapix.applications.control_application(action, package)
    except ApplicationControlError as exc:
        if exc.code not in {8, 15}:
            msg = f"The device rejected the application action (code {exc.code})."
            raise OperationError(msg, kind=ErrorKind.OPERATION) from None
        msg = "Application action outcome is unknown. Check the application before trying again."
        raise OperationError(msg, outcome_unknown=True) from None
    except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
        failure = _failure(exc, outcome_unknown=True)
        if failure.outcome_unknown:
            msg = "Application action outcome is unknown. Check the application before trying again."
            raise OperationError(msg, kind=failure.kind, outcome_unknown=True) from None
        if failure.kind == ErrorKind.AUTHENTICATION:
            msg = "Device authentication failed."
            raise OperationError(msg, kind=failure.kind) from None
        if failure.kind == ErrorKind.PERMISSION:
            msg = "This account may not manage applications."
            raise OperationError(msg, kind=failure.kind) from None
        raise failure from None


async def application_sdks(record: DeviceRecord) -> list[str]:
    """Read the SDKs supported by the saved device."""
    async with _device(record.config) as device:
        return [
            _text(sdk, device.config.password)
            for sdk in await device.vapix.applications.supported_sdks()
        ]


async def application_policy(record: DeviceRecord) -> bool:
    """Read the device's actual unsigned-application policy."""
    async with _device(record.config) as device:
        return await device.vapix.applications.allow_unsigned()


async def set_application_policy(
    record: DeviceRecord, previous: bool, value: bool, *, confirmed: bool = False
) -> None:
    """Change a reviewed policy on the verified saved device once."""
    if type(previous) is not bool or type(value) is not bool or confirmed is not True:
        msg = "Policy changes require confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(
                    msg,
                    kind=ErrorKind.CONFLICT,
                )
            if await device.vapix.applications.allow_unsigned() != previous:
                msg = "Application policy changed. Refresh before trying again."
                raise OperationError(
                    msg,
                    kind=ErrorKind.CONFLICT,
                )
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                result = await device.vapix.applications.set_allow_unsigned(value)
                if result != value:
                    msg = "Unexpected policy value."
                    raise ValueError(msg)
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown or isinstance(exc, ValueError):
                msg = "Policy change outcome is unknown. Check the policy before trying again."
                raise OperationError(
                    msg,
                    kind=failure.kind,
                    outcome_unknown=True,
                ) from None
            raise failure from None


_LICENSE_ERRORS = {
    21: "The license key file is invalid.",
    22: "The device could not save the license key.",
    23: "The device could not remove the license key.",
    24: "The application is not installed.",
    25: "The license key is for a different application.",
    26: "The license key is incompatible with this application version.",
    30: "The license key is for a different device.",
    31: "The license key has expired.",
}


async def manage_application_license(
    record: DeviceRecord,
    package: str,
    version: str,
    status: str,
    license_status: str,
    license_file: IO[bytes] | None = None,
    *,
    confirmed: bool = False,
) -> None:
    """Upload or remove a license on a verified, unchanged application."""
    if (
        confirmed is not True
        or not isinstance(package, str)
        or not package
        or not all(
            isinstance(value, str) for value in (version, status, license_status)
        )
    ):
        msg = "License changes require confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(
                    msg,
                    kind=ErrorKind.CONFLICT,
                )
            app = (await device.vapix.applications.list_applications()).get(package)
            if (
                app is None
                or app.version != version
                or app.status != status
                or app.license_status != license_status
            ):
                msg = "Application changed. Refresh the list before trying again."
                raise OperationError(
                    msg,
                    kind=ErrorKind.CONFLICT,
                )
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                if license_file is None:
                    await device.vapix.applications.remove_license(package)
                else:
                    await device.vapix.applications.upload_license(
                        package, license_file
                    )
        except ApplicationControlError as exc:
            if exc.code != 15:
                raise OperationError(
                    _LICENSE_ERRORS.get(
                        exc.code, f"Device rejected the license (error {exc.code})."
                    ),
                    kind=ErrorKind.OPERATION,
                ) from None
            msg = "License change outcome is unknown. Check the application before trying again."
            raise OperationError(
                msg,
                outcome_unknown=True,
            ) from None
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = "License change outcome is unknown. Check the application before trying again."
                raise OperationError(
                    msg,
                    kind=failure.kind,
                    outcome_unknown=True,
                ) from None
            raise failure from None
