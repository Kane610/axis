"""Models for the VAPIX Siren and light configuration API.

The Device Configuration variant of the Siren and light API, ``siren-and-light``
version 2. A device has named functions, each a siren or a light, such as
``SignalingLED`` or ``AudioSpeaker``. Each function offers patterns with their
intensities, priorities, speeds and colors, and lists the tasks running now.
Profiles combine patterns for several functions under one name. Maintenance
mode keeps the device quiet while it is serviced.

Function, pattern, profile and beam shape names are device-specific, so they
are kept as the device reports them.

https://developer.axis.com/vapix/device-configuration/siren-and-light-configuration/
"""

from dataclasses import dataclass, field
from datetime import datetime
import enum
import logging
import re
from typing import Any, Self
from urllib.parse import quote

import orjson

from ...errors import ResponseError
from ..api import ApiItem, ApiRequest, ApiResponse, BytesResponse
from .device_configuration import decode_response

LOGGER = logging.getLogger(__name__)

INVALID_RESPONSE = "Invalid siren and light configuration"

NAME_PATTERN = re.compile(r"(?! )[a-zA-Z0-9 .:*,;/_\-+{}!#$%()='\"?@\[\]^]{1,50}(?<! )")
"""The characters and length the API allows in function, pattern, profile and beam shape names."""


class CalibrationStatus(enum.StrEnum):
    """Whether a function has been calibrated."""

    CALIBRATED = "CALIBRATED"
    UNCALIBRATED = "UNCALIBRATED"
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> CalibrationStatus:
        """Keep an unknown status readable instead of failing the read."""
        LOGGER.warning("Unexpected calibration status %s", value)
        return cls.UNKNOWN


class DurationUnit(enum.StrEnum):
    """How a duration is counted."""

    CONTINUOUS = "CONTINUOUS"
    REPETITIONS = "REPETITIONS"
    SECONDS = "SECONDS"
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> DurationUnit:
        """Keep an unknown unit readable instead of failing the read."""
        LOGGER.warning("Unexpected duration unit %s", value)
        return cls.UNKNOWN


class FunctionClass(enum.StrEnum):
    """Whether a function is a siren or a light."""

    LIGHT = "LIGHT"
    SIREN = "SIREN"
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> FunctionClass:
        """Keep an unknown class readable instead of failing the read."""
        LOGGER.warning("Unexpected siren and light function class %s", value)
        return cls.UNKNOWN


class PowerMode(enum.StrEnum):
    """The power a function has, which limits the intensities it offers."""

    FULL = "FULL"
    LIMITED = "LIMITED"
    LIMITED_LEVEL_2 = "LIMITED_LEVEL_2"
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> PowerMode:
        """Keep an unknown power mode readable instead of failing the read."""
        LOGGER.warning("Unexpected siren and light power mode %s", value)
        return cls.UNKNOWN


def name_segment(value: object, kind: str) -> str:
    """Return a checked name as one percent-encoded path segment.

    Raise ValueError for a value the API does not allow as a name.
    """
    if not isinstance(value, str) or not NAME_PATTERN.fullmatch(value):
        msg = f"{kind} must be 1 to 50 allowed characters without surrounding spaces"
        raise ValueError(msg)
    return quote(value, safe="")


def task_segment(value: object) -> str:
    """Return a checked task ID as one percent-encoded path segment."""
    if not isinstance(value, str) or not 1 <= len(value) <= 10:
        msg = "The task ID must be text of 1 to 10 characters"
        raise ValueError(msg)
    return quote(value, safe="")


def _ranged(value: object, name: str, low: int, high: int | None = None) -> int:
    """Return a whole number within the documented range, or raise ValueError."""
    if type(value) is not int or value < low or (high is not None and value > high):
        limit = f"from {low} to {high}" if high is not None else f"of at least {low}"
        msg = f"{name} must be a whole number {limit}"
        raise ValueError(msg)
    return value


def _timestamp(value: object) -> str:
    """Return a scheduled start as an ISO 8601 timestamp with a time zone."""
    if not isinstance(value, datetime) or value.tzinfo is None:
        msg = "The start time must be a datetime with a time zone"
        raise ValueError(msg)
    return value.isoformat()


def _object(value: object) -> dict[str, Any]:
    if not isinstance(value, dict):
        raise ResponseError(INVALID_RESPONSE)
    return value


def _objects(value: object) -> list[dict[str, Any]]:
    """Return a collection, which the device sends as a list of objects."""
    if value is None:
        return []
    if not isinstance(value, list):
        raise ResponseError(INVALID_RESPONSE)
    return [_object(item) for item in value]


def _name(data: dict[str, Any], key: str) -> str:
    value = data.get(key)
    if not isinstance(value, str) or not value:
        raise ResponseError(INVALID_RESPONSE)
    return value


def _text(data: dict[str, Any], key: str) -> str | None:
    value = data.get(key)
    if value is not None and not isinstance(value, str):
        raise ResponseError(INVALID_RESPONSE)
    return value


def _int(data: dict[str, Any], key: str) -> int | None:
    value = data.get(key)
    if value is not None and type(value) is not int:
        raise ResponseError(INVALID_RESPONSE)
    return value


def _flag(data: dict[str, Any], key: str) -> bool | None:
    value = data.get(key)
    if value is not None and not isinstance(value, bool):
        raise ResponseError(INVALID_RESPONSE)
    return value


def _ints(data: dict[str, Any], key: str) -> list[int] | None:
    value = data.get(key)
    if value is not None and (
        not isinstance(value, list) or any(type(item) is not int for item in value)
    ):
        raise ResponseError(INVALID_RESPONSE)
    return value


def _texts(data: dict[str, Any], key: str) -> list[str] | None:
    value = data.get(key)
    if value is not None and (
        not isinstance(value, list) or any(not isinstance(item, str) for item in value)
    ):
        raise ResponseError(INVALID_RESPONSE)
    return value


@dataclass(frozen=True)
class Duration:
    """How long a pattern runs: seconds, repetitions, or until it is stopped.

    ``value`` is ignored for ``CONTINUOUS``.
    """

    unit: DurationUnit
    value: int = 0

    @classmethod
    def decode(cls, data: object) -> Self | None:
        """Decode a duration, keeping an unknown unit readable."""
        if data is None:
            return None
        duration = _object(data)
        unit = duration.get("unit")
        if not isinstance(unit, str):
            raise ResponseError(INVALID_RESPONSE)
        return cls(unit=DurationUnit(unit), value=_int(duration, "value") or 0)

    def to_dict(self) -> dict[str, Any]:
        """Encode the duration, refusing a unit or value that cannot be sent."""
        if not isinstance(self.unit, DurationUnit) or self.unit is DurationUnit.UNKNOWN:
            msg = "The duration unit must be CONTINUOUS, REPETITIONS or SECONDS"
            raise ValueError(msg)
        if type(self.value) is not int or self.value < 0:
            msg = "The duration value must be a whole number of at least 0"
            raise ValueError(msg)
        return {"unit": self.unit.value, "value": self.value}


@dataclass(frozen=True)
class BeamShape:
    """The beam shapes a light can use and the one it uses by default."""

    default: str | None
    shapes: list[str]

    @classmethod
    def decode(cls, data: object) -> Self | None:
        """Decode the beam shape entity, which only some lights have."""
        if data is None:
            return None
        beam_shape = _object(data)
        return cls(
            default=_text(beam_shape, "default"),
            shapes=[
                _name(item, "beamShape")
                for item in _objects(beam_shape.get("beamShapes"))
            ],
        )


@dataclass(frozen=True)
class Pattern:
    """A pattern a function can run and the settings it accepts.

    The ``limited`` intensities apply when the function runs on limited power.
    Fields the device does not support are None.
    """

    name: str
    audio_visualizer: bool
    colors: list[str] | None
    default_colors: list[str] | None
    default_intensity: int | None
    default_intensity_limited: int | None
    default_priority: int | None
    default_speed: int | None
    default_threshold: int | None
    intensities: list[int]
    intensities_limited: list[int] | None
    max_colors: int | None
    min_colors: int | None
    priorities: list[int]
    speeds: list[int] | None

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Decode one pattern."""
        return cls(
            name=_name(data, "pattern"),
            audio_visualizer=_flag(data, "audioVisualizer") is True,
            colors=_texts(data, "colors"),
            default_colors=_texts(data, "defaultColors"),
            default_intensity=_int(data, "defaultIntensity"),
            default_intensity_limited=_int(data, "defaultIntensityLimited"),
            default_priority=_int(data, "defaultPriority"),
            default_speed=_int(data, "defaultSpeed"),
            default_threshold=_int(data, "defaultThreshold"),
            intensities=_ints(data, "intensity") or [],
            intensities_limited=_ints(data, "intensityLimited"),
            max_colors=_int(data, "maxNbrColors"),
            min_colors=_int(data, "minNbrColors"),
            priorities=_ints(data, "priority") or [],
            speeds=_ints(data, "speed"),
        )


@dataclass(frozen=True)
class Task:
    """A pattern running now on a function.

    ``duration_left`` is in seconds, and None when it runs until stopped or the
    device does not report it. ``profile`` names the profile that started it.
    """

    id: str
    beam_shape: str | None
    colors: list[str] | None
    duration_left: int | None
    intensity: int | None
    pattern: str
    priority: int | None
    profile: str | None
    speed: int | None
    threshold: int | None

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Decode one running task."""
        return cls(
            id=_name(data, "taskId"),
            beam_shape=_text(data, "beamShape"),
            colors=_texts(data, "colors"),
            duration_left=_int(data, "durationLeft"),
            intensity=_int(data, "intensity"),
            pattern=_name(data, "pattern"),
            priority=_int(data, "priority"),
            profile=_text(data, "profile"),
            speed=_int(data, "speed"),
            threshold=_int(data, "threshold"),
        )


@dataclass(frozen=True)
class Function:
    """A siren or light on the device, its patterns, and what it runs now."""

    name: str
    function_class: FunctionClass
    beam_shape: BeamShape | None
    calibration_status: CalibrationStatus | None
    health_check_supported: bool
    patterns: dict[str, Pattern]
    power_mode: PowerMode | None
    scheduled_start_supported: bool
    scheduled_start_tolerance_ms: int | None
    tasks: dict[str, Task]

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Decode one function with its patterns and running tasks."""
        function_class = data.get("functionClass")
        calibration = _text(data, "calibrationStatus")
        power = _text(data, "powerMode")
        if not isinstance(function_class, str):
            raise ResponseError(INVALID_RESPONSE)
        patterns = [Pattern.decode(item) for item in _objects(data.get("patterns"))]
        tasks = [Task.decode(item) for item in _objects(data.get("tasks"))]
        return cls(
            name=_name(data, "function"),
            function_class=FunctionClass(function_class),
            beam_shape=BeamShape.decode(data.get("beamShape")),
            calibration_status=None
            if calibration is None
            else CalibrationStatus(calibration),
            health_check_supported=_flag(data, "healthCheckSupported") is True,
            patterns={pattern.name: pattern for pattern in patterns},
            power_mode=None if power is None else PowerMode(power),
            scheduled_start_supported=_flag(data, "scheduledStartSupported") is True,
            scheduled_start_tolerance_ms=_int(data, "scheduledStartToleranceMs"),
            tasks={task.id: task for task in tasks},
        )


@dataclass(frozen=True)
class ProfileFunction:
    """The pattern and settings a profile runs on one function.

    ``pattern_available`` is False when the function no longer offers the
    pattern, for example on limited power.
    """

    function: str
    function_class: FunctionClass
    beam_shape_override: str | None
    colors: list[str] | None
    duration: Duration | None
    intensity: int | None
    pattern: str
    pattern_available: bool
    priority: int | None
    speed: int | None
    threshold: int | None

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Decode one function of a profile."""
        function_class = data.get("functionClass")
        if not isinstance(function_class, str):
            raise ResponseError(INVALID_RESPONSE)
        return cls(
            function=_name(data, "function"),
            function_class=FunctionClass(function_class),
            beam_shape_override=_text(data, "beamShapeOverride"),
            colors=_texts(data, "colors"),
            duration=Duration.decode(data.get("duration")),
            intensity=_int(data, "intensity"),
            pattern=_name(data, "pattern"),
            pattern_available=_flag(data, "patternAvailable") is not False,
            priority=_int(data, "priority"),
            speed=_int(data, "speed"),
            threshold=_int(data, "threshold"),
        )


@dataclass(frozen=True)
class Profile:
    """A stored combination of patterns started and stopped together."""

    name: str
    description: str | None
    functions: dict[str, ProfileFunction]
    resume_on_startup: bool

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Decode one profile and its functions."""
        functions = [
            ProfileFunction.decode(item) for item in _objects(data.get("functions"))
        ]
        return cls(
            name=_name(data, "profile"),
            description=_text(data, "description"),
            functions={function.function: function for function in functions},
            resume_on_startup=_flag(data, "resumeOnStartup") is True,
        )


@dataclass(frozen=True)
class MaintenanceMode:
    """Whether the device offers maintenance mode and whether it is on."""

    running: bool | None
    supported: bool | None

    @classmethod
    def decode(cls, data: object) -> Self:
        """Decode the maintenance mode entity."""
        if data is None:
            return cls(running=None, supported=None)
        mode = _object(data)
        return cls(running=_flag(mode, "running"), supported=_flag(mode, "supported"))


@dataclass(frozen=True)
class SirenAndLightConfiguration(ApiItem):
    """Everything the API reports: functions, profiles and maintenance mode."""

    functions: dict[str, Function]
    maintenance_mode: MaintenanceMode
    profiles: dict[str, Profile]

    @classmethod
    def decode(cls, data: object) -> Self:
        """Decode the root entity."""
        root = _object(data)
        functions = [Function.decode(item) for item in _objects(root.get("functions"))]
        profiles = [Profile.decode(item) for item in _objects(root.get("profiles"))]
        return cls(
            id="0",
            functions={function.name: function for function in functions},
            maintenance_mode=MaintenanceMode.decode(root.get("maintenanceMode")),
            profiles={profile.name: profile for profile in profiles},
        )


@dataclass
class GetSirenAndLightResponse(ApiResponse[SirenAndLightConfiguration]):
    """The root entity with its functions, profiles and maintenance mode."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode the root entity response."""
        return cls(
            data=SirenAndLightConfiguration.decode(
                decode_response(bytes_data).get("data")
            )
        )


@dataclass
class GetSirenAndLightRequest(ApiRequest[GetSirenAndLightResponse]):
    """Read the root entity, including the nested collections."""

    method = "get"
    content_type = "application/json"
    response_type = GetSirenAndLightResponse
    supports_companion_param = False
    root: str

    def __post_init__(self) -> None:
        """Use the discovered endpoint."""
        self.path = self.root


@dataclass(frozen=True)
class PatternSettings:
    """Optional settings for a pattern; a field left None uses the pattern's default.

    The device decides which values a pattern accepts; read them from its
    ``Pattern``. Intensity is 0 to 5, speed 1 to 5 and threshold 0 to 100.
    """

    beam_shape_override: str | None = None
    colors: list[str] | None = None
    duration: Duration | None = None
    intensity: int | None = None
    priority: int | None = None
    speed: int | None = None
    threshold: int | None = None

    def to_dict(self, max_priority: int) -> dict[str, Any]:
        """Encode the settings that are set, refusing values the API does not allow.

        Starting a pattern allows priority 1 to 10, a profile function 1 to 13.
        """
        data: dict[str, Any] = {}
        if self.beam_shape_override is not None:
            name_segment(self.beam_shape_override, "The beam shape")
            data["beamShapeOverride"] = self.beam_shape_override
        if self.colors is not None:
            if not isinstance(self.colors, list) or not all(
                isinstance(color, str) and color for color in self.colors
            ):
                msg = "The colors must be a list of color names"
                raise ValueError(msg)
            data["colors"] = self.colors
        if self.duration is not None:
            data["duration"] = self.duration.to_dict()
        if self.intensity is not None:
            data["intensity"] = _ranged(self.intensity, "The intensity", 0, 5)
        if self.priority is not None:
            data["priority"] = _ranged(self.priority, "The priority", 1, max_priority)
        if self.speed is not None:
            data["speed"] = _ranged(self.speed, "The speed", 1, 5)
        if self.threshold is not None:
            data["threshold"] = _ranged(self.threshold, "The threshold", 0, 100)
        return data


@dataclass(frozen=True)
class StartedTask:
    """A task a start created, by function name and task ID."""

    function: str
    task_id: str


def decode_task_id(data: object) -> str:
    """Return the task ID from a pattern start reply."""
    task_id = _object(data).get("taskId")
    if not isinstance(task_id, str) or not task_id:
        raise ResponseError(INVALID_RESPONSE)
    return task_id


def decode_started_tasks(data: object) -> list[StartedTask]:
    """Return the tasks from a profile start reply."""
    tasks = _object(data).get("tasks")
    if not isinstance(tasks, list):
        raise ResponseError(INVALID_RESPONSE)
    return [
        StartedTask(function=_name(task, "function"), task_id=_name(task, "taskId"))
        for task in (_object(item) for item in tasks)
    ]


@dataclass
class _ConfigurationAction(ApiRequest[BytesResponse]):
    """Post an action at the root; subclasses set the path and the data sent."""

    method = "post"
    content_type = "application/json"
    response_type = BytesResponse
    supports_companion_param = False
    root: str

    def __post_init__(self) -> None:
        """Address the root entity."""
        self.path = self.root

    def body(self) -> object:
        """Return the value sent as ``data``."""
        return {}

    @property
    def content(self) -> bytes | None:
        """Encode the request body in the framework's data envelope."""
        return orjson.dumps({"data": self.body()})


@dataclass
class StartPatternRequest(_ConfigurationAction):
    """Start a pattern on a function, now or at a scheduled time."""

    function: str
    pattern: str
    settings: PatternSettings = field(default_factory=PatternSettings)
    start_at: datetime | None = None
    _data: dict[str, Any] = field(init=False, default_factory=dict, repr=False)

    def __post_init__(self) -> None:
        """Check the settings and address the pattern's start action."""
        self._data = self.settings.to_dict(max_priority=10)
        if self.start_at is not None:
            self._data["startAt"] = _timestamp(self.start_at)
        function = name_segment(self.function, "The function")
        pattern = name_segment(self.pattern, "The pattern")
        self.path = f"{self.root}/functions/{function}/patterns/{pattern}/start"

    def body(self) -> object:
        """Send the settings that are set."""
        return self._data


@dataclass
class StartProfileRequest(_ConfigurationAction):
    """Start a profile, now or at a scheduled time."""

    profile: str
    start_at: datetime | None = None
    _data: dict[str, Any] = field(init=False, default_factory=dict, repr=False)

    def __post_init__(self) -> None:
        """Check the start time and address the profile's start action."""
        self._data = (
            {} if self.start_at is None else {"startAt": _timestamp(self.start_at)}
        )
        self.path = (
            f"{self.root}/profiles/{name_segment(self.profile, 'The profile')}/start"
        )

    def body(self) -> object:
        """Send the scheduled start, if any."""
        return self._data


@dataclass
class StopRequest(_ConfigurationAction):
    """Stop everything, a function, one task of a function, or a profile."""

    function: str | None = None
    task_id: str | None = None
    profile: str | None = None

    def __post_init__(self) -> None:
        """Address the stop action of the chosen target."""
        if self.profile is not None:
            if self.function is not None or self.task_id is not None:
                msg = "Stop a profile, or a function and its tasks, not both"
                raise ValueError(msg)
            target = f"/profiles/{name_segment(self.profile, 'The profile')}"
        elif self.function is not None:
            target = f"/functions/{name_segment(self.function, 'The function')}"
            if self.task_id is not None:
                target += f"/tasks/{task_segment(self.task_id)}"
        elif self.task_id is not None:
            msg = "A task is stopped through its function"
            raise ValueError(msg)
        else:
            target = ""
        self.path = f"{self.root}{target}/stop"


def decode_health(data: object) -> bool:
    """Return whether a health check passed."""
    healthy = _object(data).get("isHealthy")
    if not isinstance(healthy, bool):
        raise ResponseError(INVALID_RESPONSE)
    return healthy


@dataclass
class RunHealthCheckRequest(_ConfigurationAction):
    """Ask a function to check itself."""

    function: str

    def __post_init__(self) -> None:
        """Address the function's health check action."""
        function = name_segment(self.function, "The function")
        self.path = f"{self.root}/functions/{function}/runHealthCheck"


@dataclass
class StartMaintenanceModeRequest(_ConfigurationAction):
    """Start maintenance mode for a number of seconds, or until it is stopped."""

    seconds: int | None = None

    def __post_init__(self) -> None:
        """Check the time and address the start action."""
        if self.seconds is not None:
            _ranged(self.seconds, "The maintenance time", 1)
        self.path = f"{self.root}/maintenanceMode/start"

    def body(self) -> object:
        """Send the time, null meaning until it is stopped."""
        return {"time": self.seconds}


@dataclass
class StopMaintenanceModeRequest(_ConfigurationAction):
    """Stop maintenance mode."""

    def __post_init__(self) -> None:
        """Address the stop action."""
        self.path = f"{self.root}/maintenanceMode/stop"


@dataclass
class _SetPropertyRequest(_ConfigurationAction):
    """Change one property; subclasses set the path and check the value."""

    method = "patch"


@dataclass
class SetDefaultBeamShapeRequest(_SetPropertyRequest):
    """Change the beam shape a light uses by default."""

    function: str
    beam_shape: str

    def __post_init__(self) -> None:
        """Check the beam shape and address the property."""
        name_segment(self.beam_shape, "The beam shape")
        function = name_segment(self.function, "The function")
        self.path = f"{self.root}/functions/{function}/beamShape/default"

    def body(self) -> object:
        """Send the beam shape name."""
        return self.beam_shape


def _checked_setting(
    name: str, value: object, allowed: tuple[str, ...], nullable: tuple[str, ...]
) -> None:
    """Check a value for a task or profile function property."""
    if name not in allowed:
        msg = f"Cannot change the setting {name}"
        raise ValueError(msg)
    if value is None and name in nullable:
        return
    if name == "intensity":
        _ranged(value, "The intensity", 0, 5)
    elif name == "threshold":
        _ranged(value, "The threshold", 0, 100)
    else:
        name_segment(value, "The beam shape")


@dataclass
class SetTaskRequest(_SetPropertyRequest):
    """Change a running task's beam shape, intensity or threshold.

    ``setting`` is ``beamShape``, ``intensity`` or ``threshold``; a threshold
    of None clears it.
    """

    function: str
    task_id: str
    setting: str
    new_value: object

    def __post_init__(self) -> None:
        """Check the value and address the task's property."""
        _checked_setting(
            self.setting,
            self.new_value,
            ("beamShape", "intensity", "threshold"),
            ("threshold",),
        )
        function = name_segment(self.function, "The function")
        task = task_segment(self.task_id)
        self.path = f"{self.root}/functions/{function}/tasks/{task}/{self.setting}"

    def body(self) -> object:
        """Send the new value."""
        return self.new_value


@dataclass
class AddProfileRequest(_ConfigurationAction):
    """Add an empty profile; add its functions afterwards.

    ``description`` is 1 to 250 characters.
    """

    profile: str
    description: str | None = None
    resume_on_startup: bool | None = None

    def __post_init__(self) -> None:
        """Check the profile and address the profile collection."""
        name_segment(self.profile, "The profile")
        if self.description is not None and (
            not isinstance(self.description, str)
            or not 1 <= len(self.description) <= 250
            or self.description != self.description.strip()
        ):
            msg = (
                "The description must be 1 to 250 characters without surrounding spaces"
            )
            raise ValueError(msg)
        self.path = f"{self.root}/profiles"

    def body(self) -> object:
        """Send the profile name and the settings that are set."""
        data: dict[str, Any] = {"profile": self.profile}
        if self.description is not None:
            data["description"] = self.description
        if self.resume_on_startup is not None:
            data["resumeOnStartup"] = self.resume_on_startup
        return data


@dataclass
class AddProfileFunctionRequest(_ConfigurationAction):
    """Add a function with a pattern and settings to a profile.

    A profile function allows priority 1 to 13.
    """

    profile: str
    function: str
    pattern: str
    settings: PatternSettings = field(default_factory=PatternSettings)
    _data: dict[str, Any] = field(init=False, default_factory=dict, repr=False)

    def __post_init__(self) -> None:
        """Check the function and address the profile's functions."""
        name_segment(self.function, "The function")
        name_segment(self.pattern, "The pattern")
        self._data = {
            "function": self.function,
            "pattern": self.pattern,
            **self.settings.to_dict(max_priority=13),
        }
        profile = name_segment(self.profile, "The profile")
        self.path = f"{self.root}/profiles/{profile}/functions"

    def body(self) -> object:
        """Send the function, pattern and settings."""
        return self._data


@dataclass
class _RemoveRequest(_ConfigurationAction):
    """Remove an item from a collection; subclasses set the path."""

    method = "delete"

    @property
    def content(self) -> bytes | None:
        """Send no body."""
        return None


@dataclass
class RemoveProfileRequest(_RemoveRequest):
    """Remove a profile."""

    profile: str

    def __post_init__(self) -> None:
        """Address the profile."""
        self.path = f"{self.root}/profiles/{name_segment(self.profile, 'The profile')}"


@dataclass
class RemoveProfileFunctionRequest(_RemoveRequest):
    """Remove a function from a profile."""

    profile: str
    function: str

    def __post_init__(self) -> None:
        """Address the profile's function."""
        profile = name_segment(self.profile, "The profile")
        function = name_segment(self.function, "The function")
        self.path = f"{self.root}/profiles/{profile}/functions/{function}"


@dataclass
class SetProfileFunctionRequest(_SetPropertyRequest):
    """Change a profile function's beam shape override, intensity or threshold.

    ``setting`` is ``beamShapeOverride``, ``intensity`` or ``threshold``; a beam
    shape override or threshold of None clears it.
    """

    profile: str
    function: str
    setting: str
    new_value: object

    def __post_init__(self) -> None:
        """Check the value and address the profile function's property."""
        _checked_setting(
            self.setting,
            self.new_value,
            ("beamShapeOverride", "intensity", "threshold"),
            ("beamShapeOverride", "threshold"),
        )
        profile = name_segment(self.profile, "The profile")
        function = name_segment(self.function, "The function")
        self.path = (
            f"{self.root}/profiles/{profile}/functions/{function}/{self.setting}"
        )

    def body(self) -> object:
        """Send the new value."""
        return self.new_value
