"""Models for the VAPIX Siren and light API.

Strobe sirens, speakers and some cameras signal with sirens and lights. The API
reads which patterns, intensities, priorities, speeds and colors the device
offers, which operations are running now, and the stored profiles that combine
them, and it starts and stops sirens, lights and profiles.

Pattern names, intensity levels and colors are device-specific, so they are kept
as the device reports them. Besides ``siren`` and ``light``, a device can have
other functions, such as ``AudioLED`` in profiles, which are kept by name.

https://developer.axis.com/vapix/network-video/siren-and-light/
"""

from dataclasses import dataclass, field
import enum
import logging
from typing import Any, Self

import orjson

from ..errors import ApiError, ResponseError
from .api import CONTEXT, ApiItem, ApiRequest, ApiResponse

LOGGER = logging.getLogger(__name__)

API_VERSION = "1.0"
PATH = "/axis-cgi/siren_and_light.cgi"

INVALID_RESPONSE = "Invalid siren and light response"

type OperationId = int | str
"""The handle the device returns for a started operation, sent back unchanged."""


def decode_data(bytes_data: bytes) -> dict[str, Any]:
    """Return a reply's data, or raise the error the device reports.

    Raise ApiError with the device's code and message for a reported error, and
    ResponseError for a reply that is not a JSON object with a data object.
    """
    try:
        result: Any = orjson.loads(bytes_data)
    except orjson.JSONDecodeError as err:
        raise ResponseError(INVALID_RESPONSE) from err
    if not isinstance(result, dict):
        raise ResponseError(INVALID_RESPONSE)
    if isinstance(error := result.get("error"), dict):
        code, message = error.get("code"), error.get("message")
        if type(code) is not int:
            raise ResponseError(INVALID_RESPONSE)
        raise ApiError(code, message if isinstance(message, str) else "")
    data = result.get("data")
    if not isinstance(data, dict):
        raise ResponseError(INVALID_RESPONSE)
    return data


def _int(value: object) -> int | None:
    """Return an integer field, or None when it is missing or not an integer."""
    return value if type(value) is int else None


def _strings(value: object) -> list[str]:
    """Return the strings of a list field, leaving out anything else."""
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str)]


class SirenAndLightFunction(enum.StrEnum):
    """The functions a request can start or stop.

    Profiles and capabilities can list other functions, such as ``AudioLED``,
    which are kept by name.
    """

    LIGHT = "light"
    SIREN = "siren"


class LightColor(enum.StrEnum):
    """Light colors seen on devices.

    Which colors a pattern accepts is device-specific: read them from
    ``Capabilities``. A color is a string, so a color missing here can still be
    sent and is read back as text.
    """

    AMBER = "amber"
    BLUE = "blue"
    GREEN = "green"
    PINK = "pink"
    PURPLE = "purple"
    RED = "red"
    TURQUOISE = "turquoise"
    WHITE = "white"
    YELLOW = "yellow"


class DurationUnit(enum.StrEnum):
    """What a duration counts: seconds, or repetitions of the pattern."""

    REPETITIONS = "repetitions"
    SECONDS = "seconds"
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> DurationUnit:
        """Treat an unrecognized unit as unknown."""
        LOGGER.debug("Unsupported siren and light duration unit %s", value)
        return cls.UNKNOWN


@dataclass(frozen=True)
class Duration:
    """How long an operation runs: a number of seconds or of repetitions.

    A value of 0 runs until the operation is stopped.
    """

    unit: DurationUnit
    value: int

    @classmethod
    def decode(cls, data: object) -> Self | None:
        """Build a duration, or None when the field is missing or malformed."""
        if not isinstance(data, dict) or (value := _int(data.get("value"))) is None:
            return None
        unit = data.get("unit")
        return cls(
            unit=DurationUnit(unit if isinstance(unit, str) else ""), value=value
        )

    def to_dict(self) -> dict[str, object]:
        """Encode the duration for a request."""
        return {"unit": str(self.unit), "value": self.value}


@dataclass(frozen=True)
class Signal:
    """How one siren or light signals: its pattern and optional settings.

    The device chooses defaults for settings that are left out. Lights also
    take a speed and colors; sirens ignore them.
    """

    pattern: str
    colors: list[str] = field(default_factory=list)
    duration: Duration | None = None
    intensity: int | None = None
    priority: int | None = None
    speed: int | None = None

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self | None:
        """Build settings from a profile or status entry, or None without a pattern."""
        if not isinstance(pattern := data.get("pattern"), str):
            return None
        return cls(
            pattern=pattern,
            colors=_strings(data.get("colors")),
            duration=Duration.decode(data.get("duration")),
            intensity=_int(data.get("intensity")),
            priority=_int(data.get("priority")),
            speed=_int(data.get("speed")),
        )

    def to_dict(self) -> dict[str, object]:
        """Encode the settings for a start request, leaving out unset ones."""
        data: dict[str, object] = {"pattern": self.pattern}
        if self.colors:
            data["colors"] = list(self.colors)
        if self.duration is not None:
            data["duration"] = self.duration.to_dict()
        if self.intensity is not None:
            data["intensity"] = self.intensity
        if self.priority is not None:
            data["priority"] = self.priority
        if self.speed is not None:
            data["speed"] = self.speed
        return data


@dataclass(frozen=True)
class Profile(ApiItem):
    """A stored combination of signals that starts together, identified by name.

    ``signals`` maps each function the profile uses, such as ``siren``,
    ``light`` or ``AudioLED``, to its settings.
    """

    description: str
    signals: dict[str, Signal]

    @property
    def light(self) -> Signal | None:
        """Return the profile's light settings, if it uses the light."""
        return self.signals.get(SirenAndLightFunction.LIGHT)

    @property
    def siren(self) -> Signal | None:
        """Return the profile's siren settings, if it uses the siren."""
        return self.signals.get(SirenAndLightFunction.SIREN)

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Build a profile; every object with a pattern is one of its signals."""
        description = data.get("description")
        signals = {
            function: signal
            for function, value in data.items()
            if isinstance(value, dict) and (signal := Signal.decode(value)) is not None
        }
        return cls(
            id=data["name"],
            description=description if isinstance(description, str) else "",
            signals=signals,
        )


@dataclass(frozen=True)
class Choice:
    """The values a setting accepts, and the one used when it is left out."""

    default: int | None
    possible: list[int]

    @classmethod
    def decode(cls, data: object) -> Self | None:
        """Build a choice, or None when the field is missing or malformed."""
        if not isinstance(data, dict) or not isinstance(data.get("possible"), list):
            return None
        return cls(
            default=_int(data.get("default")),
            possible=[item for item in data["possible"] if type(item) is int],
        )


@dataclass(frozen=True)
class ColorChoice:
    """The colors a light pattern accepts, and how many it takes."""

    default: list[str]
    maximum: int | None
    minimum: int | None
    possible: list[str]

    @classmethod
    def decode(cls, data: object) -> Self | None:
        """Build a color choice, or None when the field is missing or malformed."""
        if not isinstance(data, dict):
            return None
        return cls(
            default=_strings(data.get("default")),
            maximum=_int(data.get("maxNbrColors")),
            minimum=_int(data.get("minNbrColors")),
            possible=_strings(data.get("possible")),
        )


@dataclass(frozen=True)
class PatternCapability:
    """A pattern a siren or light can play, and the settings it accepts.

    ``intensity`` holds the intensity levels for each PoE class, keyed by the
    class as text (``"3"``, ``"4"``): a device powered by a lower class offers
    fewer levels.
    """

    name: str
    colors: ColorChoice | None
    intensity: dict[str, Choice]
    priority: Choice | None
    speed: Choice | None

    @classmethod
    def decode(cls, data: object) -> Self | None:
        """Build a pattern, or None when it has no name."""
        if not isinstance(data, dict) or not isinstance(name := data.get("name"), str):
            return None
        intensity = data.get("intensity")
        classes = intensity.get("poeClass") if isinstance(intensity, dict) else None
        return cls(
            name=name,
            colors=ColorChoice.decode(data.get("colors")),
            intensity={
                poe_class: choice
                for poe_class, value in (
                    classes.items() if isinstance(classes, dict) else ()
                )
                if (choice := Choice.decode(value)) is not None
            },
            priority=Choice.decode(data.get("priority")),
            speed=Choice.decode(data.get("speed")),
        )


@dataclass(frozen=True)
class Capabilities:
    """What the device's sirens and lights can do.

    ``patterns`` maps each function the device has, such as ``siren`` or
    ``light``, to the patterns it can play. ``poe_class`` is the PoE class the
    device is powered by, which selects the intensity levels it offers.
    """

    health_check_support: bool
    maintenance_mode_support: bool
    patterns: dict[str, list[PatternCapability]]
    poe_class: str

    @property
    def light_patterns(self) -> list[PatternCapability]:
        """Return the light's patterns; empty when the device has no light."""
        return self.patterns.get(SirenAndLightFunction.LIGHT, [])

    @property
    def siren_patterns(self) -> list[PatternCapability]:
        """Return the siren's patterns; empty when the device has no siren."""
        return self.patterns.get(SirenAndLightFunction.SIREN, [])

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Build capabilities; every object with supported patterns is a function."""
        patterns = {
            function: [
                pattern
                for item in value["supportedPatterns"]
                if (pattern := PatternCapability.decode(item)) is not None
            ]
            for function, value in data.items()
            if isinstance(value, dict)
            and isinstance(value.get("supportedPatterns"), list)
        }
        poe_class = data.get("poeClass")
        return cls(
            health_check_support=data.get("healthCheckSupport") is True,
            maintenance_mode_support=data.get("maintenanceModeSupport") is True,
            patterns=patterns,
            poe_class=str(poe_class) if isinstance(poe_class, (int, str)) else "",
        )


@dataclass(frozen=True)
class Operation:
    """A siren or light operation that is running or waiting for its turn.

    Only the operation with the highest priority of a function plays; the
    others keep counting down ``duration_left`` (seconds) meanwhile.
    """

    duration_left: int | None
    function: str
    id: OperationId
    profile: str | None
    signal: Signal

    @classmethod
    def decode(cls, function: str, data: object) -> Self | None:
        """Build an operation, or None without an ID or pattern."""
        if not isinstance(data, dict):
            return None
        operation_id = data.get(f"{function}Id")
        signal = Signal.decode(data)
        if not isinstance(operation_id, (int, str)) or signal is None:
            return None
        profile = data.get("profile")
        return cls(
            function=function,
            id=operation_id,
            duration_left=_int(data.get("durationLeft")),
            profile=profile if isinstance(profile, str) and profile else None,
            signal=signal,
        )


@dataclass
class GetSupportedVersionsResponse(ApiResponse[list[str]]):
    """API versions the device supports, such as ``1.0``."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Return the supported versions."""
        return cls(data=_strings(decode_data(bytes_data).get("apiVersions")))


@dataclass
class GetCapabilitiesResponse(ApiResponse[Capabilities]):
    """What the device's sirens and lights can do."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Return the capabilities."""
        capabilities = decode_data(bytes_data).get("capabilities")
        if not isinstance(capabilities, dict):
            raise ResponseError(INVALID_RESPONSE)
        return cls(data=Capabilities.decode(capabilities))


@dataclass
class GetStatusResponse(ApiResponse[list[Operation]]):
    """The operations running or waiting now; empty when the device is idle."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Return every operation of every function."""
        return cls(
            data=[
                operation
                for function, items in decode_data(bytes_data).items()
                if isinstance(items, list)
                for item in items
                if (operation := Operation.decode(function, item)) is not None
            ]
        )


@dataclass
class GetProfilesResponse(ApiResponse[dict[str, Profile]]):
    """Stored profiles indexed by name."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Return the profiles that have a name."""
        profiles = decode_data(bytes_data).get("profiles")
        return cls(
            data=Profile.decode_to_dict(
                [
                    item
                    for item in (profiles if isinstance(profiles, list) else [])
                    if isinstance(item, dict) and isinstance(item.get("name"), str)
                ]
            )
        )


@dataclass(frozen=True)
class StartedOperations:
    """The IDs of what a start began, used to stop each one on its own.

    An ID is None when the start did not use that function.
    """

    light_id: OperationId | None
    siren_id: OperationId | None


def _operation_id(value: object) -> OperationId | None:
    """Return an operation ID, or None when it is missing or malformed."""
    return value if isinstance(value, (int, str)) else None


@dataclass
class StartResponse(ApiResponse[StartedOperations]):
    """The IDs of the operations a start began."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Return the siren and light IDs."""
        data = decode_data(bytes_data)
        return cls(
            data=StartedOperations(
                light_id=_operation_id(data.get("lightId")),
                siren_id=_operation_id(data.get("sirenId")),
            )
        )


@dataclass
class StopResponse(ApiResponse[None]):
    """Confirms that the device stopped what was asked."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Raise the error the device reports, if any."""
        decode_data(bytes_data)
        return cls(data=None)


@dataclass
class SirenAndLightRequest:
    """A Siren and light API request: one method with optional parameters."""

    method = "post"
    path = PATH
    content_type = "application/json"

    api_version: str = API_VERSION
    context: str = CONTEXT

    @property
    def operation(self) -> str:
        """Return the API method this request calls."""
        raise NotImplementedError

    @property
    def parameters(self) -> dict[str, object] | None:
        """Return the method's parameters, if it takes any."""
        return None

    @property
    def content(self) -> bytes:
        """Encode the request as JSON."""
        payload: dict[str, object] = {
            "apiVersion": self.api_version,
            "context": self.context,
            "method": self.operation,
        }
        if (parameters := self.parameters) is not None:
            payload["params"] = parameters
        return orjson.dumps(payload)


@dataclass
class GetSupportedVersionsRequest(
    SirenAndLightRequest, ApiRequest[GetSupportedVersionsResponse]
):
    """Read the API versions the device supports."""

    response_type = GetSupportedVersionsResponse

    @property
    def operation(self) -> str:
        """Call getSupportedVersions."""
        return "getSupportedVersions"


@dataclass
class GetCapabilitiesRequest(SirenAndLightRequest, ApiRequest[GetCapabilitiesResponse]):
    """Read what the device's sirens and lights can do."""

    response_type = GetCapabilitiesResponse

    @property
    def operation(self) -> str:
        """Call getCapabilities."""
        return "getCapabilities"


@dataclass
class GetStatusRequest(SirenAndLightRequest, ApiRequest[GetStatusResponse]):
    """Read the siren and light operations running or waiting now."""

    response_type = GetStatusResponse

    @property
    def operation(self) -> str:
        """Call getStatus."""
        return "getStatus"


@dataclass
class GetProfilesRequest(SirenAndLightRequest, ApiRequest[GetProfilesResponse]):
    """Read the stored profiles."""

    response_type = GetProfilesResponse

    @property
    def operation(self) -> str:
        """Call getProfiles."""
        return "getProfiles"


@dataclass
class StartRequest(SirenAndLightRequest, ApiRequest[StartResponse]):
    """Start a stored profile, or a siren and/or a light with the given settings.

    A start with the same priority as a running operation replaces it.
    """

    response_type = StartResponse

    light: Signal | None = None
    profile: str | None = None
    siren: Signal | None = None

    def __post_init__(self) -> None:
        """Require either a profile or signals, as the API does."""
        if (self.profile is None) == (self.siren is None and self.light is None):
            msg = "Start either a profile or a siren and/or a light."
            raise ValueError(msg)

    @property
    def operation(self) -> str:
        """Call start."""
        return "start"

    @property
    def parameters(self) -> dict[str, object]:
        """Name the profile, or give the siren and light settings."""
        if self.profile is not None:
            return {"profile": self.profile}
        parameters: dict[str, object] = {}
        if self.siren is not None:
            parameters[SirenAndLightFunction.SIREN.value] = self.siren.to_dict()
        if self.light is not None:
            parameters[SirenAndLightFunction.LIGHT.value] = self.light.to_dict()
        return parameters


@dataclass
class StopRequest(SirenAndLightRequest, ApiRequest[StopResponse]):
    """Stop one operation, a profile, or everything a function is doing.

    ``functions`` stops every operation of those functions, whoever started
    them and whatever their priority.
    """

    response_type = StopResponse

    functions: list[SirenAndLightFunction] | None = None
    light_id: OperationId | None = None
    profile: str | None = None
    siren_id: OperationId | None = None

    def __post_init__(self) -> None:
        """Require exactly one target, as the API does."""
        functions = self.functions or None
        targets = (functions, self.light_id, self.profile, self.siren_id)
        if sum(target is not None for target in targets) != 1:
            msg = "Stop exactly one of: functions, a siren, a light or a profile."
            raise ValueError(msg)

    @property
    def operation(self) -> str:
        """Call stop."""
        return "stop"

    @property
    def parameters(self) -> dict[str, object]:
        """Name what to stop."""
        if self.functions is not None:
            return {"all": [str(function) for function in self.functions]}
        if self.siren_id is not None:
            return {"sirenId": self.siren_id}
        if self.light_id is not None:
            return {"lightId": self.light_id}
        return {"profile": self.profile}
