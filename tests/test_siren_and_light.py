"""Test reading, starting and stopping sirens and lights via the Siren and light API.

The getCapabilities, getStatus and getProfiles replies come from a real device
with a siren and no light.
"""

from __future__ import annotations

import json
from typing import TYPE_CHECKING, Any

import pytest

from axis.errors import ApiError, ResponseError
from axis.models.api_discovery import Api
from axis.models.siren_and_light import (
    Duration,
    DurationUnit,
    GetCapabilitiesRequest,
    GetCapabilitiesResponse,
    GetProfilesRequest,
    GetProfilesResponse,
    GetStatusRequest,
    GetStatusResponse,
    GetSupportedVersionsRequest,
    LightColor,
    Signal,
    SirenAndLightFunction,
    SirenAndLightRequest,
    StartedOperations,
    StartRequest,
    StartResponse,
    StopRequest,
    decode_data,
)

from tests.conftest import MockApiResponseSpec

if TYPE_CHECKING:
    from axis.device import AxisDevice
    from axis.interfaces.siren_and_light import SirenAndLightHandler

PATH = "/axis-cgi/siren_and_light.cgi"


def reply(method: str, data: object) -> dict[str, Any]:
    """Return a reply envelope as the device sends it."""
    return {
        "apiVersion": "1.0",
        "context": "Axis library",
        "data": data,
        "method": method,
    }


def pattern(name: str, default: int, possible: list[int]) -> dict[str, Any]:
    """Return a siren pattern as the device lists it."""
    choice = {"default": default, "possible": possible}
    return {
        "intensity": {"poeClass": {"3": choice, "4": choice}},
        "name": name,
        "priority": {"default": 3, "possible": list(range(1, 11))},
    }


CAPABILITIES = {
    "capabilities": {
        "healthCheckSupport": False,
        "maintenanceModeSupport": False,
        "poeClass": "4",
        "siren": {
            "supportedPatterns": [
                pattern("Off", 0, [0]),
                pattern("Alarm: Alarm high pitch", 2, [1, 2, 3, 4, 5]),
                pattern("Siren: Evac", 2, [1, 2, 3, 4, 5]),
            ]
        },
    }
}

PROFILES = {
    "profiles": [
        {
            "description": "Indicates that the device is streaming",
            "light": {
                "colors": ["red"],
                "intensity": 10,
                "pattern": "Steady",
                "priority": 1,
                "speed": 1,
            },
            "name": "LiveStream",
            "AudioLED": {
                "colors": ["blue", "turquoise"],
                "intensity": 5,
                "pattern": "Rotate",
                "priority": 2,
                "speed": 3,
            },
        },
        {"description": "No name, skipped"},
        {
            "name": "Siren only",
            "siren": {
                "duration": {"unit": "repetitions", "value": 3},
                "intensity": 4,
                "pattern": "Siren: Evac",
                "priority": 5,
            },
        },
    ]
}


@pytest.fixture
def siren_and_light(axis_device: AxisDevice) -> SirenAndLightHandler:
    """Return the handler with API discovery listing version 1.0."""
    axis_device.vapix.api_discovery._items = {
        "siren-and-light": Api.decode(
            {"id": "siren-and-light", "version": "1.0", "name": "Siren and Light"}
        )
    }
    return axis_device.vapix.siren_and_light


def test_supported(axis_device: AxisDevice) -> None:
    """Report support only when API discovery lists the API."""
    handler = axis_device.vapix.siren_and_light
    assert not handler.supported
    axis_device.vapix.api_discovery._items = {
        "siren-and-light": Api.decode(
            {"id": "siren-and-light", "version": "1.0", "name": "Siren and Light"}
        )
    }
    assert handler.supported
    assert handler.api_version == "1.0"


async def test_update(mock_api_request, siren_and_light) -> None:
    """Load the stored profiles, keeping every function a profile uses."""
    route = mock_api_request(
        GetProfilesRequest,
        response=MockApiResponseSpec(json=reply("getProfiles", PROFILES)),
    )

    await siren_and_light.update()

    assert route.called
    assert route.calls.last.request.url.path == PATH
    assert json.loads(route.calls.last.request.content) == {
        "apiVersion": "1.0",
        "context": "Axis library",
        "method": "getProfiles",
    }
    assert siren_and_light.initialized
    assert list(siren_and_light.keys()) == ["LiveStream", "Siren only"]

    live = siren_and_light["LiveStream"]
    assert live.description == "Indicates that the device is streaming"
    assert live.siren is None
    assert live.light == Signal(
        pattern="Steady", colors=["red"], intensity=10, priority=1, speed=1
    )
    assert live.signals["AudioLED"].colors == ["blue", "turquoise"]

    siren_only = siren_and_light["Siren only"]
    assert siren_only.description == ""
    assert siren_only.light is None
    assert siren_only.siren == Signal(
        pattern="Siren: Evac",
        duration=Duration(unit=DurationUnit.REPETITIONS, value=3),
        intensity=4,
        priority=5,
    )


async def test_update_reported_error(mock_api_request, siren_and_light) -> None:
    """Leave the profiles empty on a reported error, unless asked to raise."""
    mock_api_request(
        GetProfilesRequest,
        response=MockApiResponseSpec(
            json={"apiVersion": "1.0", "error": {"code": 2003, "message": "Denied"}}
        ),
    )

    await siren_and_light.update()
    assert siren_and_light.initialized
    assert dict(siren_and_light.items()) == {}

    siren_and_light.vapix.raise_api_errors = True
    with pytest.raises(ApiError) as err:
        await siren_and_light.update()
    assert (err.value.code, err.value.message) == (2003, "Denied")


async def test_get_supported_versions(mock_api_request, siren_and_light) -> None:
    """Read the supported versions."""
    route = mock_api_request(
        GetSupportedVersionsRequest,
        response=MockApiResponseSpec(
            json=reply("getSupportedVersions", {"apiVersions": ["1.0", 2]})
        ),
    )

    assert await siren_and_light.get_supported_versions() == ["1.0"]
    assert json.loads(route.calls.last.request.content)["method"] == (
        "getSupportedVersions"
    )


async def test_get_capabilities(mock_api_request, siren_and_light) -> None:
    """Read the siren patterns of a device without a light."""
    mock_api_request(
        GetCapabilitiesRequest,
        response=MockApiResponseSpec(json=reply("getCapabilities", CAPABILITIES)),
    )

    capabilities = await siren_and_light.get_capabilities()

    assert not capabilities.health_check_support
    assert not capabilities.maintenance_mode_support
    assert capabilities.poe_class == "4"
    assert capabilities.light_patterns == []
    assert [p.name for p in capabilities.siren_patterns] == [
        "Off",
        "Alarm: Alarm high pitch",
        "Siren: Evac",
    ]
    evac = capabilities.siren_patterns[2]
    assert evac.colors is None
    assert evac.speed is None
    assert evac.intensity["3"].default == 2
    assert evac.intensity["4"].possible == [1, 2, 3, 4, 5]
    assert evac.priority is not None
    assert evac.priority.possible == list(range(1, 11))


def test_capabilities_light_and_malformed() -> None:
    """Read light colors and speeds, and skip malformed patterns and fields."""
    data = {
        "capabilities": {
            "healthCheckSupport": True,
            "maintenanceModeSupport": True,
            "poeClass": 3,
            "light": {
                "supportedPatterns": [
                    {
                        "colors": {
                            "default": ["red"],
                            "maxNbrColors": 2,
                            "minNbrColors": 1,
                            "possible": ["red", "green", 3],
                        },
                        "intensity": {"poeClass": {"3": {"possible": "bad"}}},
                        "name": "Rotate",
                        "speed": {"default": 2, "possible": [1, 2, "3"]},
                    },
                    {"intensity": {}},
                    "not a pattern",
                ]
            },
            "siren": {"supportedPatterns": "bad"},
            "other": {"supportedPatterns": [{"name": "Steady", "intensity": 1}]},
        }
    }

    capabilities = GetCapabilitiesResponse.decode(
        json.dumps(reply("getCapabilities", data)).encode()
    ).data

    assert capabilities.health_check_support
    assert capabilities.maintenance_mode_support
    assert capabilities.poe_class == "3"
    assert capabilities.siren_patterns == []
    rotate = capabilities.light_patterns[0]
    assert len(capabilities.light_patterns) == 1
    assert rotate.colors is not None
    assert rotate.colors.default == ["red"]
    assert rotate.colors.possible == ["red", "green"]
    assert (rotate.colors.minimum, rotate.colors.maximum) == (1, 2)
    assert rotate.intensity == {}
    assert rotate.priority is None
    assert rotate.speed is not None
    assert rotate.speed.possible == [1, 2]
    assert capabilities.patterns["other"][0].intensity == {}

    no_poe = GetCapabilitiesResponse.decode(
        json.dumps(reply("getCapabilities", {"capabilities": {}})).encode()
    ).data
    assert no_poe.poe_class == ""
    assert no_poe.patterns == {}


async def test_get_status_idle(mock_api_request, siren_and_light) -> None:
    """Read an idle device as no operations."""
    mock_api_request(
        GetStatusRequest, response=MockApiResponseSpec(json=reply("getStatus", {}))
    )

    assert await siren_and_light.get_status() == []


def test_status_operations() -> None:
    """Read running operations of each function, skipping malformed ones."""
    data = {
        "siren": [
            {
                "sirenId": 1,
                "pattern": "Siren: Evac",
                "intensity": 3,
                "priority": 2,
                "durationLeft": 12,
                "duration": {"unit": "seconds", "value": 30},
                "profile": "",
            },
            {"pattern": "No ID"},
            {"sirenId": 3},
            "not an operation",
        ],
        "light": [
            {
                "lightId": "a",
                "pattern": "Rotate",
                "colors": ["red"],
                "duration": {"unit": "minutes", "value": 1},
                "profile": "Alarm",
            }
        ],
        "other": "not a list",
    }

    siren, light = GetStatusResponse.decode(
        json.dumps(reply("getStatus", data)).encode()
    ).data

    assert (siren.function, siren.id, siren.duration_left) == ("siren", 1, 12)
    assert siren.profile is None
    assert siren.signal.duration == Duration(unit=DurationUnit.SECONDS, value=30)
    assert (light.function, light.id, light.profile) == ("light", "a", "Alarm")
    assert light.duration_left is None
    assert light.signal.duration == Duration(unit=DurationUnit.UNKNOWN, value=1)


def test_duration_malformed() -> None:
    """Read a duration without a value as no duration, and a missing unit as unknown."""
    assert Duration.decode({"unit": "seconds"}) is None
    assert Duration.decode("5") is None
    assert Duration.decode({"value": 0}) == Duration(DurationUnit.UNKNOWN, 0)


async def test_start(mock_api_request, siren_and_light) -> None:
    """Start a siren and a light once, sending only the settings given."""
    route = mock_api_request(
        StartRequest,
        response=MockApiResponseSpec(
            json=reply("start", {"sirenId": 1, "lightId": "2", "other": 3})
        ),
    )

    result = await siren_and_light.start(
        siren=Signal(
            pattern="Siren: Evac",
            duration=Duration(DurationUnit.SECONDS, 10),
            intensity=3,
            priority=4,
        ),
        light=Signal(pattern="Rotate", colors=[LightColor.RED, "magenta"], speed=2),
    )

    assert result == StartedOperations(light_id="2", siren_id=1)
    assert route.call_count == 1
    assert route.calls.last.request.method == "POST"
    assert json.loads(route.calls.last.request.content) == {
        "apiVersion": "1.0",
        "context": "Axis library",
        "method": "start",
        "params": {
            "siren": {
                "pattern": "Siren: Evac",
                "duration": {"unit": "seconds", "value": 10},
                "intensity": 3,
                "priority": 4,
            },
            "light": {"pattern": "Rotate", "colors": ["red", "magenta"], "speed": 2},
        },
    }


async def test_start_profile(mock_api_request, siren_and_light) -> None:
    """Start a stored profile by name."""
    route = mock_api_request(
        StartRequest,
        response=MockApiResponseSpec(json=reply("start", {"sirenId": 7})),
    )

    assert await siren_and_light.start_profile("Siren only") == StartedOperations(
        light_id=None, siren_id=7
    )
    assert json.loads(route.calls.last.request.content)["params"] == {
        "profile": "Siren only"
    }


async def test_start_reported_error(mock_api_request, siren_and_light) -> None:
    """Raise the device's reason when a start is refused."""
    mock_api_request(
        StartRequest,
        response=MockApiResponseSpec(
            json={"apiVersion": "1.0", "error": {"code": 2104, "message": "Busy"}}
        ),
    )

    with pytest.raises(ApiError) as err:
        await siren_and_light.start(siren=Signal(pattern="Siren: Evac"))
    assert (err.value.code, err.value.message) == (2104, "Busy")


@pytest.mark.parametrize(
    ("kwargs", "params"),
    [
        ({"siren_id": 1}, {"sirenId": 1}),
        ({"light_id": "2"}, {"lightId": "2"}),
        ({"profile": "Alarm"}, {"profile": "Alarm"}),
    ],
)
async def test_stop(mock_api_request, siren_and_light, kwargs, params) -> None:
    """Stop one operation or a profile once."""
    route = mock_api_request(
        StopRequest, response=MockApiResponseSpec(json=reply("stop", {}))
    )

    assert await siren_and_light.stop(**kwargs) is None
    assert route.call_count == 1
    body = json.loads(route.calls.last.request.content)
    assert body["method"] == "stop"
    assert body["params"] == params


async def test_stop_all(mock_api_request, siren_and_light) -> None:
    """Stop everything the siren and light do, or only the functions given."""
    route = mock_api_request(
        StopRequest, response=MockApiResponseSpec(json=reply("stop", {}))
    )

    await siren_and_light.stop_all()
    assert json.loads(route.calls.last.request.content)["params"] == {
        "all": ["siren", "light"]
    }
    await siren_and_light.stop_all([SirenAndLightFunction.SIREN])
    assert json.loads(route.calls.last.request.content)["params"] == {"all": ["siren"]}


@pytest.mark.parametrize(
    "kwargs",
    [{}, {"profile": "Alarm", "siren": Signal(pattern="Siren: Evac")}],
)
def test_invalid_start(kwargs) -> None:
    """Require either a profile or signals."""
    with pytest.raises(ValueError, match="Start either"):
        StartRequest(**kwargs)


@pytest.mark.parametrize(
    "kwargs", [{}, {"functions": []}, {"siren_id": 1, "light_id": 2}]
)
def test_invalid_stop(kwargs) -> None:
    """Require exactly one target."""
    with pytest.raises(ValueError, match="Stop exactly one"):
        StopRequest(**kwargs)


def test_request_without_operation() -> None:
    """Require each request to name its method."""
    with pytest.raises(NotImplementedError):
        _ = SirenAndLightRequest().content


@pytest.mark.parametrize(
    "body",
    [
        b"not json",
        b"[]",
        b'{"data": null}',
        b'{"error": {"code": "2001"}}',
    ],
)
def test_invalid_replies(body: bytes) -> None:
    """Reject replies that are not a data object or a reported error."""
    with pytest.raises(ResponseError, match="Invalid siren and light response"):
        decode_data(body)


def test_reported_error_without_message() -> None:
    """Keep a reported error's code when its message is missing."""
    with pytest.raises(ApiError) as err:
        decode_data(b'{"error": {"code": 1100}}')
    assert (err.value.code, err.value.message) == (1100, "")


def test_capabilities_without_capabilities() -> None:
    """Reject a capabilities reply without capabilities."""
    with pytest.raises(ResponseError):
        GetCapabilitiesResponse.decode(b'{"data": {}}')


def test_profiles_malformed() -> None:
    """Read a profiles reply without a profile list as no profiles."""
    assert GetProfilesResponse.decode(b'{"data": {"profiles": "x"}}').data == {}
    assert GetProfilesResponse.decode(b'{"data": {"profiles": [1]}}').data == {}
    assert StartResponse.decode(
        b'{"data": {"sirenId": null}}'
    ).data == StartedOperations(light_id=None, siren_id=None)


async def test_start_unknown_profile(mock_api_request, siren_and_light) -> None:
    """Refuse a profile name that is not among the loaded profiles."""
    mock_api_request(
        GetProfilesRequest,
        response=MockApiResponseSpec(json=reply("getProfiles", PROFILES)),
    )
    await siren_and_light.update()
    start = mock_api_request(
        StartRequest,
        response=MockApiResponseSpec(json=reply("start", {"lightId": 4})),
    )
    calls = start.call_count

    with pytest.raises(ValueError, match="No siren and light profile named 'Alarm'"):
        await siren_and_light.start_profile("Alarm")
    assert start.call_count == calls

    started = await siren_and_light.start_profile("LiveStream")
    assert started == StartedOperations(light_id=4, siren_id=None)
