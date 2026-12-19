"""Read, start and stop a device's sirens and lights through the Siren and light API.

Each operation opens its own connection. Starts and stops verify the device's
identity first, are sent once and never retried; an unclear reply is reported
as an unknown outcome, so the caller reads the status before trying again.
"""

import asyncio
from typing import TYPE_CHECKING

from app.application.errors import ErrorKind, OperationError, _failure
from axis.errors import ApiError
from axis.models.siren_and_light import (
    Duration,
    DurationUnit,
    Signal,
    SirenAndLightFunction,
)

if TYPE_CHECKING:
    from app.application.records import DeviceRecord
    from axis.device import AxisDevice
    from axis.interfaces.siren_and_light import SirenAndLightHandler

from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    RESTART_REQUEST_TIMEOUT,
    _device,
    _identity,
)


async def read_siren_and_light(handler: SirenAndLightHandler) -> dict[str, object]:
    """Read what the sirens and lights can do, the profiles, and what is running.

    The keys are ``capabilities``, ``profiles`` (by name) and ``status`` (the
    running or waiting operations, empty when idle).
    """
    return {
        "capabilities": await handler.get_capabilities(),
        "profiles": await handler.get_profiles(),
        "status": await handler.get_status(),
    }


def _whole(value: object, name: str, minimum: int) -> int | None:
    """Return an optional whole number of at least ``minimum``, or refuse it."""
    if value is None:
        return None
    if type(value) is not int or value < minimum:
        msg = f"{name} must be a whole number of at least {minimum}."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    return value


def _text(value: object, name: str) -> str | None:
    """Return optional non-empty text, or refuse it."""
    if value is None:
        return None
    if not isinstance(value, str) or not value.strip():
        msg = f"{name} must be non-empty text."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    return value


async def _verified_handler(
    device: AxisDevice, record: DeviceRecord
) -> SirenAndLightHandler:
    """Check that the connected device is the saved one and has the API."""
    async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
        await _identity(device)
        if device.vapix.serial_number.strip() != record.serial:
            msg = "Connected device identity differs from the saved target."
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        await device.vapix.api_discovery.update()
        handler = device.vapix.siren_and_light
        if not handler.supported:
            msg = "The device does not have the Siren and light API."
            raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
        return handler


def _write_failure(exc: Exception, action: str) -> OperationError:
    """Describe a failed start or stop, saying when its outcome is unknown."""
    if isinstance(exc, ApiError):
        detail = f": {exc.message}" if exc.message else ""
        msg = f"The device refused to {action} (code {exc.code}){detail}."
        return OperationError(msg, kind=ErrorKind.OPERATION)
    failure = _failure(exc, outcome_unknown=True)
    if failure.outcome_unknown:
        msg = f"The {action} outcome is unknown. Read the status before trying again."
        return OperationError(msg, kind=failure.kind, outcome_unknown=True)
    if failure.kind == ErrorKind.PERMISSION:
        msg = f"An operator or administrator account is required to {action}."
        return OperationError(msg, kind=failure.kind)
    return failure


async def start_siren_and_light(
    record: DeviceRecord,
    *,
    pattern: str | None = None,
    intensity: int | None = None,
    duration: int | None = None,
    priority: int | None = None,
    profile: str | None = None,
) -> dict[str, object]:
    """Start the siren with a pattern, or a stored profile, on the saved device.

    ``duration`` is in seconds; leave it out or use 0 to run until stopped.
    Returns the started operations' IDs as ``siren_id`` and ``light_id``.
    """
    pattern = _text(pattern, "The pattern")
    profile = _text(profile, "The profile")
    intensity = _whole(intensity, "Intensity", 0)
    duration = _whole(duration, "Duration", 0)
    priority = _whole(priority, "Priority", 1)
    if (pattern is None) == (profile is None) or (
        profile is not None and (intensity, duration, priority) != (None, None, None)
    ):
        msg = "Start either a pattern, with optional settings, or a profile."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    siren = (
        None
        if pattern is None
        else Signal(
            pattern=pattern,
            duration=None
            if duration is None
            else Duration(DurationUnit.SECONDS, duration),
            intensity=intensity,
            priority=priority,
        )
    )
    async with _device(record.config) as device:
        handler = await _verified_handler(device, record)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                started = (
                    await handler.start(siren=siren)
                    if profile is None
                    else await handler.start_profile(profile)
                )
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            raise _write_failure(exc, "start") from None
    return {"light_id": started.light_id, "siren_id": started.siren_id}


async def stop_siren_and_light(
    record: DeviceRecord,
    *,
    siren_id: int | str | None = None,
    light_id: int | str | None = None,
    profile: str | None = None,
    stop_all: bool = False,
) -> None:
    """Stop one operation, a profile, or everything the siren and light do."""
    profile = _text(profile, "The profile")
    for value in (siren_id, light_id):
        if value is not None and (
            type(value) not in (int, str) or (isinstance(value, str) and not value)
        ):
            msg = "An operation ID must be a number or non-empty text."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
    targets = (siren_id, light_id, profile, True if stop_all else None)
    if stop_all not in (True, False) or sum(t is not None for t in targets) != 1:
        msg = "Stop exactly one of: a siren, a light, a profile, or everything."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        handler = await _verified_handler(device, record)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                if stop_all:
                    await handler.stop_all(
                        (SirenAndLightFunction.SIREN, SirenAndLightFunction.LIGHT)
                    )
                else:
                    await handler.stop(
                        siren_id=siren_id, light_id=light_id, profile=profile
                    )
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            raise _write_failure(exc, "stop") from None
