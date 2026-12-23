"""Test starting, stopping and configuring sirens and lights through the configuration API."""

from datetime import UTC, datetime
from typing import TYPE_CHECKING, Any
from unittest.mock import AsyncMock

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from axis.errors import ApiError, Forbidden, RequestError
from axis.models.device_configuration.siren_and_light import (
    Duration,
    DurationUnit,
    PatternSettings,
    StartedTask,
)

from tests.app.application.operations.conftest import strict_mock

if TYPE_CHECKING:
    from unittest.mock import MagicMock

    from app.application.records import DeviceRecord
    from axis.device import AxisDevice


@pytest.fixture
def sirens(
    record: DeviceRecord, device: MagicMock, real_device: AxisDevice
) -> MagicMock:
    """Fake the configuration API on the saved device, with only its real methods."""
    device.vapix.serial_number = record.serial
    configuration = device.vapix.device_configuration
    configuration.refresh_discovery = AsyncMock()
    handler = strict_mock(
        real_device.vapix.device_configuration.siren_and_light_handler
    )
    handler.supported = True
    handler.start_pattern.return_value = "7"
    handler.start_profile.return_value = [
        StartedTask("Light", "1"),
        StartedTask("Siren", "2"),
    ]
    handler.run_health_check.return_value = True
    configuration.siren_and_light_handler = handler
    return handler


async def test_start_pattern_sends_settings_and_returns_task(
    record: DeviceRecord, sirens: MagicMock
) -> None:
    """Settings arrive by their snake_case names and the task ID comes back."""
    result = await operations.start_siren_light_pattern(
        record,
        function="Light",
        pattern="Pulse",
        settings={
            "colors": ["Red"],
            "duration": {"unit": "SECONDS", "value": 30},
            "intensity": 3,
        },
        start_at="2026-12-20T10:00:00+00:00",
    )

    assert result == {"task_id": "7"}
    sirens.start_pattern.assert_awaited_once_with(
        "Light",
        "Pulse",
        PatternSettings(
            colors=["Red"], duration=Duration(DurationUnit.SECONDS, 30), intensity=3
        ),
        start_at=datetime(2026, 12, 20, 10, tzinfo=UTC),
    )


async def test_start_pattern_without_settings_uses_defaults(
    record: DeviceRecord, sirens: MagicMock
) -> None:
    """A start without settings or a time uses the pattern's defaults now."""
    await operations.start_siren_light_pattern(
        record,
        function="Siren",
        pattern="Evac",
        settings={"duration": {"unit": "CONTINUOUS"}},
    )
    sirens.start_pattern.assert_awaited_once_with(
        "Siren",
        "Evac",
        PatternSettings(duration=Duration(DurationUnit.CONTINUOUS)),
        start_at=None,
    )


async def test_start_profile_returns_started_tasks(
    record: DeviceRecord, sirens: MagicMock
) -> None:
    """Starting a profile reports the task started on each function."""
    result = await operations.start_siren_light_profile(record, profile="Alarm")

    assert result == {
        "tasks": [
            {"function": "Light", "task_id": "1"},
            {"function": "Siren", "task_id": "2"},
        ]
    }
    sirens.start_profile.assert_awaited_once_with("Alarm", start_at=None)


@pytest.mark.parametrize(
    ("kwargs", "method", "args"),
    [
        ({"stop_all": True}, "stop", ()),
        ({"profile": "Alarm"}, "stop_profile", ("Alarm",)),
        ({"function": "Light"}, "stop_function", ("Light",)),
        ({"function": "Light", "task_id": "3"}, "stop_task", ("Light", "3")),
    ],
)
async def test_stop_sends_one_stop(
    record: DeviceRecord,
    sirens: MagicMock,
    kwargs: dict[str, Any],
    method: str,
    args: tuple[str, ...],
) -> None:
    """Each kind of stop reaches the matching library call once."""
    await operations.stop_siren_light_tasks(record, **kwargs)
    getattr(sirens, method).assert_awaited_once_with(*args)


@pytest.mark.parametrize(
    "kwargs",
    [
        {},
        {"stop_all": True, "profile": "Alarm"},
        {"function": "Light", "profile": "Alarm"},
        {"task_id": "3"},
        {"stop_all": "yes"},
        {"stop_all": 1},
    ],
)
async def test_stop_needs_exactly_one_target(
    record: DeviceRecord, sirens: MagicMock, kwargs: dict[str, Any]
) -> None:
    """A stop with no target, or several, is refused before connecting."""
    with pytest.raises(OperationError, match="Stop exactly one") as err:
        await operations.stop_siren_light_tasks(record, **kwargs)
    assert err.value.kind == ErrorKind.VALIDATION
    sirens.stop.assert_not_awaited()


@pytest.mark.parametrize(
    ("operation", "kwargs", "method", "args"),
    [
        (
            "change_siren_light_task",
            {"function": "Light", "task_id": "3", "setting": "intensity", "value": 2},
            "set_task_intensity",
            ("Light", "3", 2),
        ),
        (
            "change_siren_light_task",
            {
                "function": "Light",
                "task_id": "3",
                "setting": "beam_shape",
                "value": "Wide",
            },
            "set_task_beam_shape",
            ("Light", "3", "Wide"),
        ),
        (
            "change_siren_light_task",
            {
                "function": "Light",
                "task_id": "3",
                "setting": "threshold",
                "value": None,
            },
            "set_task_threshold",
            ("Light", "3", None),
        ),
        (
            "set_siren_light_default_beam_shape",
            {"function": "Light", "beam_shape": "Narrow"},
            "set_default_beam_shape",
            ("Light", "Narrow"),
        ),
        (
            "set_siren_light_maintenance_mode",
            {"running": True, "seconds": 60},
            "start_maintenance_mode",
            (60,),
        ),
        (
            "set_siren_light_maintenance_mode",
            {"running": False},
            "stop_maintenance_mode",
            (),
        ),
        (
            "remove_siren_light_profile",
            {"profile": "Alarm"},
            "remove_profile",
            ("Alarm",),
        ),
        (
            "add_siren_light_profile_function",
            {
                "profile": "Alarm",
                "function": "Siren",
                "pattern": "Evac",
                "settings": {"priority": 12},
            },
            "add_profile_function",
            ("Alarm", "Siren", "Evac", PatternSettings(priority=12)),
        ),
        (
            "remove_siren_light_profile_function",
            {"profile": "Alarm", "function": "Siren"},
            "remove_profile_function",
            ("Alarm", "Siren"),
        ),
        (
            "change_siren_light_profile_function",
            {
                "profile": "Alarm",
                "function": "Light",
                "setting": "beam_shape_override",
                "value": None,
            },
            "set_profile_function_beam_shape",
            ("Alarm", "Light", None),
        ),
        (
            "change_siren_light_profile_function",
            {
                "profile": "Alarm",
                "function": "Light",
                "setting": "intensity",
                "value": 4,
            },
            "set_profile_function_intensity",
            ("Alarm", "Light", 4),
        ),
        (
            "change_siren_light_profile_function",
            {
                "profile": "Alarm",
                "function": "Siren",
                "setting": "threshold",
                "value": 50,
            },
            "set_profile_function_threshold",
            ("Alarm", "Siren", 50),
        ),
    ],
)
async def test_changes_reach_the_library_once(
    record: DeviceRecord,
    sirens: MagicMock,
    operation: str,
    kwargs: dict[str, Any],
    method: str,
    args: tuple[object, ...],
) -> None:
    """Each change is sent once through the matching library call."""
    assert await getattr(operations, operation)(record, **kwargs) is None
    getattr(sirens, method).assert_awaited_once_with(*args)


async def test_add_profile_sends_description_and_startup(
    record: DeviceRecord, sirens: MagicMock
) -> None:
    """A new profile keeps its description and resume-on-startup choice."""
    await operations.add_siren_light_profile(
        record, profile="Alarm", description="Night", resume_on_startup=True
    )
    sirens.add_profile.assert_awaited_once_with(
        "Alarm", description="Night", resume_on_startup=True
    )


async def test_health_check_reports_health(
    record: DeviceRecord, sirens: MagicMock
) -> None:
    """The health check reports what the function said about itself."""
    result = await operations.check_siren_light_health(record, function="Siren")

    assert result == {"healthy": True}
    sirens.run_health_check.assert_awaited_once_with("Siren")


@pytest.mark.parametrize(
    ("operation", "kwargs", "match"),
    [
        (
            "start_siren_light_pattern",
            {"function": "Light", "pattern": "Pulse", "settings": {"color": "Red"}},
            "must use the names",
        ),
        (
            "start_siren_light_pattern",
            {"function": "Light", "pattern": "Pulse", "settings": ["Red"]},
            "must use the names",
        ),
        (
            "start_siren_light_pattern",
            {"function": "L", "pattern": "P", "settings": {"duration": 30}},
            "must have a unit",
        ),
        (
            "start_siren_light_pattern",
            {"function": "L", "pattern": "P", "settings": {"duration": {"unit": []}}},
            "duration unit must be",
        ),
        (
            "start_siren_light_pattern",
            {
                "function": "L",
                "pattern": "P",
                "settings": {"duration": {"unit": "SECONDS", "value": "5"}},
            },
            "duration value must be",
        ),
        (
            "start_siren_light_pattern",
            {"function": "L", "pattern": "P", "start_at": "2026-12-20T10:00:00"},
            "start time must be",
        ),
        (
            "start_siren_light_profile",
            {"profile": "Alarm", "start_at": "tomorrow"},
            "start time must be",
        ),
        (
            "start_siren_light_profile",
            {"profile": "Alarm", "start_at": 1700000000},
            "start time must be",
        ),
        (
            "change_siren_light_task",
            {"function": "L", "task_id": "1", "setting": "speed", "value": 2},
            "setting must be one of",
        ),
        (
            "change_siren_light_profile_function",
            {"profile": "A", "function": "L", "setting": "beam_shape", "value": "W"},
            "setting must be one of",
        ),
        (
            "set_siren_light_maintenance_mode",
            {"running": False, "seconds": 10},
            "Start maintenance mode",
        ),
        (
            "add_siren_light_profile",
            {"profile": "Alarm", "resume_on_startup": "yes"},
            "true or false",
        ),
        (
            "add_siren_light_profile",
            {"profile": "Alarm", "resume_on_startup": 1},
            "true or false",
        ),
        (
            "set_siren_light_maintenance_mode",
            {"running": 1},
            "Start maintenance mode",
        ),
    ],
)
async def test_invalid_input_is_refused_before_connecting(
    record: DeviceRecord,
    device: MagicMock,
    sirens: MagicMock,
    operation: str,
    kwargs: dict[str, Any],
    match: str,
) -> None:
    """Input the app can check is refused without contacting the device."""
    with pytest.raises(OperationError, match=match) as err:
        await getattr(operations, operation)(record, **kwargs)
    assert err.value.kind == ErrorKind.VALIDATION
    device.vapix.device_configuration.refresh_discovery.assert_not_awaited()


async def test_library_refusal_is_reported_as_validation(
    record: DeviceRecord, sirens: MagicMock
) -> None:
    """A value the library refuses before sending is reported with its reason."""
    sirens.start_pattern.side_effect = ValueError(
        "The intensity must be a whole number from 0 to 5"
    )
    with pytest.raises(OperationError, match="intensity must be") as err:
        await operations.start_siren_light_pattern(
            record, function="Light", pattern="Pulse", settings={"intensity": 9}
        )
    assert err.value.kind == ErrorKind.VALIDATION
    assert not err.value.outcome_unknown


@pytest.mark.parametrize(
    ("error", "kind", "match", "unknown"),
    [
        (
            ApiError(101, "Busy"),
            ErrorKind.OPERATION,
            r"refused to stop \(code 101\)",
            False,
        ),
        (RequestError("lost"), ErrorKind.CONNECTION, "stop outcome is unknown", True),
        (
            Forbidden("no"),
            ErrorKind.PERMISSION,
            "may not stop the siren and light",
            False,
        ),
    ],
)
async def test_failed_change_is_reported_once(
    record: DeviceRecord,
    sirens: MagicMock,
    error: Exception,
    kind: ErrorKind,
    match: str,
    unknown: bool,
) -> None:
    """A failed change is not retried and says whether its outcome is unknown."""
    sirens.stop.side_effect = error
    with pytest.raises(OperationError, match=match) as err:
        await operations.stop_siren_light_tasks(record, stop_all=True)
    assert (err.value.kind, err.value.outcome_unknown) == (kind, unknown)
    sirens.stop.assert_awaited_once()


async def test_other_device_is_refused(
    record: DeviceRecord, device: MagicMock, sirens: MagicMock
) -> None:
    """A different device at the saved address gets nothing."""
    device.vapix.serial_number = "OTHER"
    with pytest.raises(OperationError, match="identity differs") as err:
        await operations.stop_siren_light_tasks(record, stop_all=True)
    assert err.value.kind == ErrorKind.CONFLICT
    sirens.stop.assert_not_awaited()


async def test_device_without_the_api_is_refused(
    record: DeviceRecord, sirens: MagicMock
) -> None:
    """A device without the configuration API is reported as unsupported."""
    sirens.supported = False
    with pytest.raises(OperationError, match="does not have") as err:
        await operations.check_siren_light_health(record, function="Siren")
    assert err.value.kind == ErrorKind.UNSUPPORTED
    sirens.run_health_check.assert_not_awaited()
