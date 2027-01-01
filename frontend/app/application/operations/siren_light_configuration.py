"""Start, stop and configure sirens and lights through the Siren and light configuration API.

This is the Device Configuration API (``siren-and-light`` v2), the successor of
the CGI Siren and light API. Reading it needs no operation of its own: read the
``device_configuration.siren_and_light`` interface.

Each operation opens its own connection, verifies the device's identity, and
sends its change once without retrying. An unclear reply is reported as an
unknown outcome, so the caller reads the configuration before trying again.
The device library checks names, ranges and settings before anything is sent.
"""

import asyncio
from datetime import datetime
from typing import TYPE_CHECKING

from app.application.errors import ErrorKind, OperationError
from app.application.operations.siren_and_light import _write_failure
from axis.models.device_configuration.siren_and_light import (
    Duration,
    DurationUnit,
    PatternSettings,
)

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from app.application.records import DeviceRecord
    from axis.interfaces.device_configuration.siren_and_light import (
        SirenAndLightConfigurationHandler,
    )

from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    RESTART_REQUEST_TIMEOUT,
    _device,
    _identity,
)

SETTING_KEYS = frozenset(
    {
        "beam_shape_override",
        "colors",
        "duration",
        "intensity",
        "priority",
        "speed",
        "threshold",
    }
)
TASK_SETTINGS = ("beam_shape", "intensity", "threshold")
PROFILE_FUNCTION_SETTINGS = ("beam_shape_override", "intensity", "threshold")


def _invalid(message: str) -> OperationError:
    return OperationError(message, kind=ErrorKind.VALIDATION)


def _optional_flag(value: object) -> bool:
    """Tell whether a value is true, false or left out; 1 and 0 are not flags."""
    return value is None or type(value) is bool


def _duration(value: object) -> Duration | None:
    """Read a duration given as ``{"unit": ..., "value": ...}``."""
    if value is None:
        return None
    if not isinstance(value, dict) or not set(value) <= {"unit", "value"}:
        msg = "The duration must have a unit and, unless continuous, a value."
        raise _invalid(msg)
    unit = value.get("unit")
    if unit not in ("CONTINUOUS", "REPETITIONS", "SECONDS"):
        msg = "The duration unit must be CONTINUOUS, REPETITIONS or SECONDS."
        raise _invalid(msg)
    amount = value.get("value", 0)
    if type(amount) is not int:
        msg = "The duration value must be a whole number."
        raise _invalid(msg)
    return Duration(DurationUnit(unit), amount)


def _settings(value: object) -> PatternSettings:
    """Read pattern settings given by their snake_case names."""
    if value is None:
        return PatternSettings()
    if not isinstance(value, dict) or not set(value) <= SETTING_KEYS:
        msg = "Pattern settings must use the names: " + ", ".join(sorted(SETTING_KEYS))
        raise _invalid(msg + ".")
    return PatternSettings(**{**value, "duration": _duration(value.get("duration"))})


def _start_time(value: object) -> datetime | None:
    """Read a scheduled start given as ISO 8601 text with a time zone."""
    if value is None:
        return None
    try:
        start = datetime.fromisoformat(value) if isinstance(value, str) else None
    except ValueError:
        start = None
    if start is None or start.tzinfo is None:
        msg = "The start time must be ISO 8601 text with a time zone."
        raise _invalid(msg)
    return start


async def _run[T](
    record: DeviceRecord,
    action: str,
    call: Callable[[SirenAndLightConfigurationHandler], Awaitable[T]],
) -> T:
    """Verify the saved device, then send one change through the API, once."""
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            configuration = device.vapix.device_configuration
            await configuration.refresh_discovery()
            handler = configuration.siren_and_light_handler
            if not handler.supported:
                msg = "The device does not have the Siren and light configuration API."
                raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                return await call(handler)
        except ValueError as exc:
            # The library refused the input before sending anything.
            msg = f"{exc}."
            raise _invalid(msg) from None
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            raise _write_failure(exc, action) from None


async def start_siren_light_pattern(
    record: DeviceRecord,
    *,
    function: str,
    pattern: str,
    settings: dict[str, object] | None = None,
    start_at: str | None = None,
) -> dict[str, object]:
    """Start a pattern on a siren or light and return the new task's ID.

    ``settings`` overrides the pattern's defaults; ``start_at`` schedules the
    start on functions that support it. Returns ``{"task_id": ...}``.
    """
    pattern_settings = _settings(settings)
    start = _start_time(start_at)
    task_id = await _run(
        record,
        "start the pattern",
        lambda handler: handler.start_pattern(
            function, pattern, pattern_settings, start_at=start
        ),
    )
    return {"task_id": task_id}


async def start_siren_light_profile(
    record: DeviceRecord, *, profile: str, start_at: str | None = None
) -> dict[str, object]:
    """Start a stored profile and return the tasks it started on each function."""
    start = _start_time(start_at)
    started = await _run(
        record,
        "start the profile",
        lambda handler: handler.start_profile(profile, start_at=start),
    )
    return {
        "tasks": [
            {"function": task.function, "task_id": task.task_id} for task in started
        ]
    }


async def stop_siren_light_tasks(
    record: DeviceRecord,
    *,
    function: str | None = None,
    task_id: str | None = None,
    profile: str | None = None,
    stop_all: bool = False,
) -> None:
    """Stop one task, a function's tasks, a profile's tasks, or everything."""
    if type(stop_all) is not bool or (
        sum((function is not None, profile is not None, stop_all)) != 1
        or (task_id is not None and function is None)
    ):
        msg = "Stop exactly one of: a task of a function, a function, a profile, or everything."
        raise _invalid(msg)

    async def stop(handler: SirenAndLightConfigurationHandler) -> None:
        if stop_all:
            await handler.stop()
        elif profile is not None:
            await handler.stop_profile(profile)
        elif task_id is not None:
            await handler.stop_task(str(function), task_id)
        else:
            await handler.stop_function(str(function))

    await _run(record, "stop", stop)


async def change_siren_light_task(
    record: DeviceRecord, *, function: str, task_id: str, setting: str, value: object
) -> None:
    """Change the beam shape, intensity or threshold of a running task."""
    if setting not in TASK_SETTINGS:
        msg = "A task's setting must be one of: " + ", ".join(TASK_SETTINGS)
        raise _invalid(msg + ".")
    await _run(
        record,
        "change the task",
        lambda handler: getattr(handler, f"set_task_{setting}")(
            function, task_id, value
        ),
    )


async def set_siren_light_default_beam_shape(
    record: DeviceRecord, *, function: str, beam_shape: str
) -> None:
    """Change the beam shape a light uses when a start does not choose one."""
    await _run(
        record,
        "change the beam shape",
        lambda handler: handler.set_default_beam_shape(function, beam_shape),
    )


async def check_siren_light_health(
    record: DeviceRecord, *, function: str
) -> dict[str, object]:
    """Run a function's health check, which may sound or light it up."""
    healthy = await _run(
        record,
        "run the health check",
        lambda handler: handler.run_health_check(function),
    )
    return {"healthy": healthy}


async def set_siren_light_maintenance_mode(
    record: DeviceRecord, *, running: bool, seconds: int | None = None
) -> None:
    """Start maintenance mode, for some seconds or until stopped, or stop it."""
    if type(running) is not bool or (not running and seconds is not None):
        msg = "Start maintenance mode, with optional seconds, or stop it."
        raise _invalid(msg)
    await _run(
        record,
        "start maintenance mode" if running else "stop maintenance mode",
        lambda handler: (
            handler.start_maintenance_mode(seconds)
            if running
            else handler.stop_maintenance_mode()
        ),
    )


async def add_siren_light_profile(
    record: DeviceRecord,
    *,
    profile: str,
    description: str | None = None,
    resume_on_startup: bool | None = None,
) -> None:
    """Add an empty profile; add its functions with add_siren_light_profile_function."""
    if not _optional_flag(resume_on_startup):
        msg = "Resume on startup must be true or false."
        raise _invalid(msg)
    await _run(
        record,
        "add the profile",
        lambda handler: handler.add_profile(
            profile, description=description, resume_on_startup=resume_on_startup
        ),
    )


async def remove_siren_light_profile(record: DeviceRecord, *, profile: str) -> None:
    """Remove a stored profile."""
    await _run(
        record, "remove the profile", lambda handler: handler.remove_profile(profile)
    )


async def add_siren_light_profile_function(
    record: DeviceRecord,
    *,
    profile: str,
    function: str,
    pattern: str,
    settings: dict[str, object] | None = None,
) -> None:
    """Add a function to a profile with the pattern and settings it starts."""
    pattern_settings = _settings(settings)
    await _run(
        record,
        "add the function to the profile",
        lambda handler: handler.add_profile_function(
            profile, function, pattern, pattern_settings
        ),
    )


async def remove_siren_light_profile_function(
    record: DeviceRecord, *, profile: str, function: str
) -> None:
    """Remove a function from a profile."""
    await _run(
        record,
        "remove the function from the profile",
        lambda handler: handler.remove_profile_function(profile, function),
    )


async def change_siren_light_profile_function(
    record: DeviceRecord, *, profile: str, function: str, setting: str, value: object
) -> None:
    """Change the beam shape, intensity or threshold a profile uses for a function."""
    if setting not in PROFILE_FUNCTION_SETTINGS:
        msg = "A profile function's setting must be one of: " + ", ".join(
            PROFILE_FUNCTION_SETTINGS
        )
        raise _invalid(msg + ".")
    name = "beam_shape" if setting == "beam_shape_override" else setting
    await _run(
        record,
        "change the profile",
        lambda handler: getattr(handler, f"set_profile_function_{name}")(
            profile, function, value
        ),
    )
