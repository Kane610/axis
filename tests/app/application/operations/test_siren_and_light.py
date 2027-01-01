"""Test reading, starting and stopping sirens and lights on a saved device."""

from typing import TYPE_CHECKING
from unittest.mock import AsyncMock

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from axis.errors import ApiError, Forbidden, RequestError, Unauthorized
from axis.models.siren_and_light import (
    Capabilities,
    Duration,
    DurationUnit,
    Operation,
    Profile,
    Signal,
    SirenAndLightFunction,
    StartedOperations,
)

if TYPE_CHECKING:
    from unittest.mock import MagicMock

    from app.application.records import DeviceRecord


@pytest.fixture
def sirens(record: DeviceRecord, device: MagicMock) -> MagicMock:
    """Fake the Siren and light API on the saved device, with nothing running."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.siren_and_light
    handler.supported = True
    handler.start = AsyncMock(return_value=StartedOperations(None, 1))
    handler.start_profile = AsyncMock(return_value=StartedOperations(2, None))
    return handler


async def test_read_interface_reads_capabilities_profiles_and_status(
    record: DeviceRecord, device: MagicMock, sirens: MagicMock
) -> None:
    """One interface read returns what the device can do, its profiles and what runs."""
    sirens.initialized = True
    sirens.get_capabilities = AsyncMock(
        return_value=Capabilities(False, False, {"siren": []}, "4")
    )
    sirens.get_profiles = AsyncMock(
        return_value={"Alarm": Profile("Alarm", "", {"siren": Signal("Siren: Evac")})}
    )
    sirens.get_status = AsyncMock(
        return_value=[
            Operation(12, "siren", 1, None, Signal("Siren: Evac", intensity=3))
        ]
    )
    device.vapix.interfaces.return_value = {"siren_and_light": sirens}

    result = await operations.read_interface(record, "siren_and_light")

    assert result == {
        "capabilities": {
            "health_check_support": False,
            "maintenance_mode_support": False,
            "patterns": {"siren": []},
            "poe_class": "4",
        },
        "profiles": {
            "Alarm": {
                "id": "Alarm",
                "description": "",
                "signals": {
                    "siren": {
                        "pattern": "Siren: Evac",
                        "colors": [],
                        "duration": None,
                        "intensity": None,
                        "priority": None,
                        "speed": None,
                    }
                },
            }
        },
        "status": [
            {
                "duration_left": 12,
                "function": "siren",
                "id": 1,
                "profile": None,
                "signal": {
                    "pattern": "Siren: Evac",
                    "colors": [],
                    "duration": None,
                    "intensity": 3,
                    "priority": None,
                    "speed": None,
                },
            }
        ],
    }
    device.vapix.initialize.assert_not_awaited()


async def test_start_pattern_once(record: DeviceRecord, sirens: MagicMock) -> None:
    """Start the siren with the given settings, once, on the verified device."""
    result = await operations.start_siren_and_light(
        record, pattern="Siren: Evac", intensity=3, duration=10, priority=2
    )

    assert result == {"light_id": None, "siren_id": 1}
    sirens.start.assert_awaited_once_with(
        siren=Signal(
            pattern="Siren: Evac",
            duration=Duration(DurationUnit.SECONDS, 10),
            intensity=3,
            priority=2,
        )
    )
    sirens.start_profile.assert_not_awaited()


async def test_start_profile_once(record: DeviceRecord, sirens: MagicMock) -> None:
    """Start a stored profile by name."""
    result = await operations.start_siren_and_light(record, profile="Alarm")

    assert result == {"light_id": 2, "siren_id": None}
    sirens.start_profile.assert_awaited_once_with("Alarm")
    sirens.start.assert_not_awaited()


@pytest.mark.parametrize(
    "kwargs",
    [
        {},
        {"pattern": "Siren: Evac", "profile": "Alarm"},
        {"profile": "Alarm", "intensity": 3},
        {"pattern": " "},
        {"pattern": "Siren: Evac", "intensity": -1},
        {"pattern": "Siren: Evac", "duration": 1.5},
        {"pattern": "Siren: Evac", "priority": 0},
        {"pattern": "Siren: Evac", "priority": True},
    ],
)
async def test_start_validation(
    record: DeviceRecord, sirens: MagicMock, kwargs: dict
) -> None:
    """Refuse incomplete or contradictory starts without contacting the device."""
    with pytest.raises(OperationError) as err:
        await operations.start_siren_and_light(record, **kwargs)
    assert err.value.kind == ErrorKind.VALIDATION
    sirens.start.assert_not_awaited()


@pytest.mark.parametrize(
    ("kwargs", "call"),
    [
        ({"siren_id": 1}, {"siren_id": 1, "light_id": None, "profile": None}),
        ({"light_id": "a"}, {"siren_id": None, "light_id": "a", "profile": None}),
        (
            {"profile": "Alarm"},
            {"siren_id": None, "light_id": None, "profile": "Alarm"},
        ),
    ],
)
async def test_stop_once(
    record: DeviceRecord, sirens: MagicMock, kwargs: dict, call: dict
) -> None:
    """Stop one operation or a profile."""
    await operations.stop_siren_and_light(record, **kwargs)
    sirens.stop.assert_awaited_once_with(**call)


async def test_stop_all(record: DeviceRecord, sirens: MagicMock) -> None:
    """Stop everything the siren and the light do."""
    await operations.stop_siren_and_light(record, stop_all=True)
    sirens.stop_all.assert_awaited_once_with(
        (SirenAndLightFunction.SIREN, SirenAndLightFunction.LIGHT)
    )


@pytest.mark.parametrize(
    "kwargs",
    [
        {},
        {"siren_id": 1, "profile": "Alarm"},
        {"siren_id": ""},
        {"light_id": 1.5},
        {"stop_all": "yes"},
        {"profile": ""},
    ],
)
async def test_stop_validation(
    record: DeviceRecord, sirens: MagicMock, kwargs: dict
) -> None:
    """Refuse a stop without exactly one valid target."""
    with pytest.raises(OperationError) as err:
        await operations.stop_siren_and_light(record, **kwargs)
    assert err.value.kind == ErrorKind.VALIDATION
    sirens.stop.assert_not_awaited()
    sirens.stop_all.assert_not_awaited()


async def test_write_checks_device(
    record: DeviceRecord, device: MagicMock, sirens: MagicMock
) -> None:
    """Refuse to write to another device or one without the API."""
    device.vapix.serial_number = "OTHER"
    with pytest.raises(OperationError, match="identity differs") as err:
        await operations.stop_siren_and_light(record, stop_all=True)
    assert err.value.kind == ErrorKind.CONFLICT

    device.vapix.serial_number = record.serial
    sirens.supported = False
    with pytest.raises(OperationError, match="does not have") as err:
        await operations.start_siren_and_light(record, profile="Alarm")
    assert err.value.kind == ErrorKind.UNSUPPORTED
    sirens.stop_all.assert_not_awaited()
    sirens.start_profile.assert_not_awaited()


@pytest.mark.parametrize(
    ("error", "kind", "unknown", "message"),
    [
        (
            ApiError(2104, "Busy"),
            ErrorKind.OPERATION,
            False,
            r"refused to start \(code 2104\): Busy\.",
        ),
        (ApiError(2104, ""), ErrorKind.OPERATION, False, r"\(code 2104\)\.$"),
        (RequestError("lost"), ErrorKind.CONNECTION, True, "outcome is unknown"),
        (
            Forbidden("no"),
            ErrorKind.PERMISSION,
            False,
            "may not start the siren and light",
        ),
        (Unauthorized("no"), ErrorKind.AUTHENTICATION, False, "failed"),
    ],
)
async def test_start_failures(
    record: DeviceRecord,
    sirens: MagicMock,
    error: Exception,
    kind: ErrorKind,
    unknown: bool,
    message: str,
) -> None:
    """Report refusals plainly and unclear replies as unknown outcomes, never retrying."""
    sirens.start.side_effect = error
    with pytest.raises(OperationError, match=message) as err:
        await operations.start_siren_and_light(record, pattern="Siren: Evac")
    assert (err.value.kind, err.value.outcome_unknown) == (kind, unknown)
    sirens.start.assert_awaited_once()


async def test_stop_failure(record: DeviceRecord, sirens: MagicMock) -> None:
    """Name the stop in a failed stop's message."""
    sirens.stop.side_effect = RequestError("lost")
    with pytest.raises(OperationError, match="The stop outcome is unknown"):
        await operations.stop_siren_and_light(record, siren_id=1)
