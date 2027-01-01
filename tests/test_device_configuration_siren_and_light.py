"""Test the Siren and light configuration API (Device Configuration framework)."""

from datetime import UTC, datetime
import logging
from urllib.parse import quote

import orjson
import pytest

from axis.errors import ApiError, Forbidden, PathNotFound, ResponseError
from axis.models.device_configuration.siren_and_light import (
    BeamShape,
    CalibrationStatus,
    Duration,
    DurationUnit,
    FunctionClass,
    MaintenanceMode,
    PatternSettings,
    PowerMode,
    SetProfileFunctionRequest,
    SetTaskRequest,
    SirenAndLightConfiguration,
    StartedTask,
    StopRequest,
    name_segment,
    task_segment,
)

ROOT = "/config/rest/siren-and-light/v2"
CATALOG = {
    "siren-and-light": {
        "v2": {"rest_api": ROOT, "state": "released", "version": "2.0.0"}
    }
}
PATTERN = {
    "pattern": "Steady",
    "audioVisualizer": False,
    "colors": ["red", "white"],
    "colors_supported": True,
    "defaultColors": ["red"],
    "defaultIntensity": 3,
    "defaultIntensityLimited": 2,
    "defaultPriority": 5,
    "defaultSpeed": None,
    "defaultThreshold": None,
    "intensity": [0, 1, 2, 3, 4, 5],
    "intensityLimited": [0, 1, 2],
    "maxNbrColors": 2,
    "minNbrColors": 1,
    "priority": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    "speed": None,
}
TASK = {
    "taskId": "0",
    "beamShape": "Wide",
    "colors": ["red"],
    "durationLeft": 12,
    "intensity": 3,
    "pattern": "Steady",
    "priority": 5,
    "profile": None,
    "speed": None,
    "threshold": None,
}
LIGHT = {
    "function": "SignalingLED",
    "functionClass": "LIGHT",
    "beamShape": {"default": "Wide", "beamShapes": [{"beamShape": "Wide"}]},
    "calibrationStatus": "CALIBRATED",
    "healthCheckSupported": True,
    "patterns": [PATTERN],
    "powerMode": "FULL",
    "scheduledStartSupported": False,
    "scheduledStartToleranceMs": None,
    "tasks": [TASK],
}
SIREN = {
    "function": "AudioSpeaker",
    "functionClass": "SIREN",
    "healthCheckSupported": False,
    "patterns": [{"pattern": "Alarm", "intensity": [1, 2], "priority": [1]}],
    "powerMode": "LIMITED",
    "scheduledStartSupported": True,
    "scheduledStartToleranceMs": 50,
    "tasks": [],
}
PROFILE = {
    "profile": "Intruder",
    "description": "Flash and sound",
    "functions": [
        {
            "function": "SignalingLED",
            "functionClass": "LIGHT",
            "duration": {"unit": "SECONDS", "value": 30},
            "intensity": 4,
            "pattern": "Steady",
            "patternAvailable": True,
            "priority": 11,
        }
    ],
    "resumeOnStartup": True,
}
CONFIGURATION = {
    "functions": [LIGHT, SIREN],
    "maintenanceMode": {"running": False, "supported": True},
    "profiles": [PROFILE],
}


async def _ready(axis_device, http_route_mock, data=None):
    """Return the handler after discovery, with the root read mocked."""
    config = axis_device.vapix.device_configuration
    http_route_mock.get("/config/discover/apis").respond(json=CATALOG)
    http_route_mock.get(ROOT).respond(
        json={"status": "success", "data": CONFIGURATION if data is None else data}
    )
    await config.refresh_discovery()
    return config.siren_and_light_handler


async def test_read_caches_root_entity(axis_device, http_route_mock):
    """Read functions, patterns, tasks, profiles and maintenance mode as one item."""
    handler = await _ready(axis_device, http_route_mock)
    assert handler.supported
    assert handler.api_version == "2.0.0"
    await handler.refresh()
    assert handler.data_fresh
    item = handler["0"]
    assert isinstance(item, SirenAndLightConfiguration)
    light = item.functions["SignalingLED"]
    assert light.function_class is FunctionClass.LIGHT
    assert light.beam_shape == BeamShape(default="Wide", shapes=["Wide"])
    assert light.calibration_status is CalibrationStatus.CALIBRATED
    assert light.power_mode is PowerMode.FULL
    assert light.health_check_supported
    pattern = light.patterns["Steady"]
    assert pattern.intensities == [0, 1, 2, 3, 4, 5]
    assert pattern.intensities_limited == [0, 1, 2]
    assert pattern.default_colors == ["red"]
    assert pattern.speeds is None
    task = light.tasks["0"]
    assert (task.pattern, task.duration_left, task.beam_shape) == ("Steady", 12, "Wide")
    siren = item.functions["AudioSpeaker"]
    assert siren.function_class is FunctionClass.SIREN
    assert siren.beam_shape is None
    assert siren.calibration_status is None
    assert siren.scheduled_start_tolerance_ms == 50
    assert siren.patterns["Alarm"].audio_visualizer is False
    assert siren.tasks == {}
    profile = item.profiles["Intruder"]
    assert profile.resume_on_startup
    function = profile.functions["SignalingLED"]
    assert function.duration == Duration(DurationUnit.SECONDS, 30)
    assert function.priority == 11
    assert item.maintenance_mode == MaintenanceMode(running=False, supported=True)


async def test_registered_as_configuration_interface(axis_device, http_route_mock):
    """The handler is discoverable as device_configuration.siren_and_light."""
    vapix = axis_device.vapix
    handler = vapix.device_configuration.siren_and_light_handler
    name = "device_configuration.siren_and_light"
    assert vapix.interfaces()[name] is handler
    vapix.interfaces = lambda: {name: handler}
    http_route_mock.get("/config/discover/apis").respond(json=CATALOG)
    http_route_mock.get(ROOT).respond(json={"status": "success", "data": {}})
    state = (await vapix.inspect_interfaces(refresh_discovery=False, probe=True))[name]
    assert state.availability == "supported"
    assert state.configuration_api_id == "siren-and-light"
    assert state.items == 1


async def test_unsupported_without_catalog_entry(axis_device, http_route_mock):
    """Refreshing without the API in the catalog raises PathNotFound."""
    config = axis_device.vapix.device_configuration
    http_route_mock.get("/config/discover/apis").respond(json={})
    with pytest.raises(PathNotFound):
        await config.siren_and_light_handler.refresh()


async def test_empty_root_and_unknown_enums(axis_device, http_route_mock, caplog):
    """Missing collections read as empty; unknown enum values stay readable."""
    data = {
        "functions": [
            {
                "function": "Strobe",
                "functionClass": "BUZZER",
                "calibrationStatus": "PARTIAL",
                "powerMode": "BATTERY",
            }
        ],
        "profiles": [
            {
                "profile": "Old",
                "functions": [
                    {
                        "function": "Strobe",
                        "functionClass": "LIGHT",
                        "pattern": "Gone",
                        "duration": {"unit": "FOREVER"},
                    }
                ],
            }
        ],
    }
    handler = await _ready(axis_device, http_route_mock, data)
    with caplog.at_level(logging.WARNING):
        await handler.refresh()
    function = handler["0"].functions["Strobe"]
    assert function.function_class is FunctionClass.UNKNOWN
    assert function.calibration_status is CalibrationStatus.UNKNOWN
    assert function.power_mode is PowerMode.UNKNOWN
    assert function.patterns == {}
    assert function.tasks == {}
    profile = handler["0"].profiles["Old"]
    assert profile.description is None
    assert not profile.resume_on_startup
    assert profile.functions["Strobe"].duration == Duration(DurationUnit.UNKNOWN, 0)
    assert profile.functions["Strobe"].pattern_available
    assert handler["0"].maintenance_mode == MaintenanceMode(None, None)
    assert "BUZZER" in caplog.text


@pytest.mark.parametrize(
    "data",
    [
        [],
        {"functions": {}},
        {"functions": ["x"]},
        {"functions": [{"functionClass": "LIGHT"}]},
        {"functions": [{"function": "A"}]},
        {"functions": [{"function": "A", "functionClass": "LIGHT", "powerMode": 1}]},
        {"functions": [{"function": "A", "functionClass": "LIGHT", "patterns": [{}]}]},
        {
            "functions": [
                {
                    "function": "A",
                    "functionClass": "LIGHT",
                    "patterns": [{"pattern": "P", "intensity": ["1"]}],
                }
            ]
        },
        {
            "functions": [
                {
                    "function": "A",
                    "functionClass": "LIGHT",
                    "patterns": [{"pattern": "P", "colors": [1]}],
                }
            ]
        },
        {
            "functions": [
                {"function": "A", "functionClass": "LIGHT", "tasks": [{"taskId": "1"}]}
            ]
        },
        {
            "functions": [
                {
                    "function": "A",
                    "functionClass": "LIGHT",
                    "healthCheckSupported": "yes",
                }
            ]
        },
        {
            "functions": [
                {
                    "function": "A",
                    "functionClass": "LIGHT",
                    "beamShape": {"beamShapes": [{}]},
                }
            ]
        },
        {"profiles": [{"profile": "P", "functions": [{"function": "A"}]}]},
        {
            "profiles": [
                {
                    "profile": "P",
                    "functions": [
                        {
                            "function": "A",
                            "functionClass": "LIGHT",
                            "pattern": "X",
                            "duration": {},
                        }
                    ],
                }
            ]
        },
        {"profiles": [{"profile": "P", "description": 3}]},
        {
            "profiles": [
                {
                    "profile": "P",
                    "functions": [
                        {
                            "function": "A",
                            "functionClass": "LIGHT",
                            "pattern": "X",
                            "intensity": 1.5,
                        }
                    ],
                }
            ]
        },
        {"maintenanceMode": []},
    ],
)
async def test_malformed_root_is_rejected(data, axis_device, http_route_mock):
    """A reply with the wrong shape raises ResponseError and leaves no fresh data."""
    handler = await _ready(axis_device, http_route_mock, data)
    with pytest.raises(ResponseError):
        await handler.refresh()
    assert not handler.data_fresh


async def test_error_envelope_is_reported(axis_device, http_route_mock):
    """The framework error envelope is raised as ApiError, a ResponseError."""
    config = axis_device.vapix.device_configuration
    http_route_mock.get("/config/discover/apis").respond(json=CATALOG)
    http_route_mock.get(ROOT).respond(
        json={"status": "error", "error": {"code": 100, "message": "Bad"}}
    )
    await config.refresh_discovery()
    with pytest.raises(ApiError, match="100: Bad") as err:
        await config.siren_and_light_handler.refresh()
    assert (err.value.code, err.value.message) == (100, "Bad")
    assert isinstance(err.value, ResponseError)


@pytest.mark.parametrize(
    ("value", "segment"),
    [("Steady", "Steady"), ("Fast flash", "Fast%20flash"), ("A/B", "A%2FB")],
)
def test_name_segment_encodes_one_segment(value, segment):
    """Names are encoded so they stay one path segment."""
    assert name_segment(value, "The pattern") == segment


@pytest.mark.parametrize("value", ["", " lead", "trail ", "x" * 51, "ö", 3, None])
def test_name_segment_refuses_invalid_names(value):
    """Names the API does not allow are refused before anything is sent."""
    with pytest.raises(ValueError, match="The pattern"):
        name_segment(value, "The pattern")


def test_task_segment():
    """Task IDs are 1 to 10 characters of text."""
    assert task_segment("12") == "12"
    for value in ("", "x" * 11, 3):
        with pytest.raises(ValueError, match="task ID"):
            task_segment(value)


@pytest.mark.parametrize(
    "duration",
    [
        Duration(DurationUnit.UNKNOWN),
        Duration(DurationUnit.SECONDS, -1),
        Duration("SECONDS", 1),
    ],
)
def test_duration_refuses_what_cannot_be_sent(duration):
    """Only known units with whole values of at least 0 are encoded."""
    with pytest.raises(ValueError, match="duration"):
        duration.to_dict()


def test_duration_encodes():
    """A duration is encoded with the unit name and value."""
    assert Duration(DurationUnit.CONTINUOUS).to_dict() == {
        "unit": "CONTINUOUS",
        "value": 0,
    }


async def _fresh(axis_device, http_route_mock):
    """Return the handler with fresh cached data."""
    handler = await _ready(axis_device, http_route_mock)
    await handler.refresh()
    assert handler.data_fresh
    return handler


START_TIME = datetime(2026, 12, 20, 12, 0, tzinfo=UTC)


@pytest.mark.parametrize(
    ("call", "path", "reply", "payload", "result"),
    [
        (
            lambda h: h.start_pattern("SignalingLED", "Steady"),
            "/functions/SignalingLED/patterns/Steady/start",
            {"taskId": "7"},
            {"data": {}},
            "7",
        ),
        (
            lambda h: h.start_pattern(
                "Signaling LED",
                "Fast flash",
                PatternSettings(
                    beam_shape_override="Wide",
                    colors=["red", "white"],
                    duration=Duration(DurationUnit.REPETITIONS, 3),
                    intensity=0,
                    priority=10,
                    speed=5,
                    threshold=100,
                ),
                start_at=START_TIME,
            ),
            "/functions/Signaling LED/patterns/Fast flash/start",
            {"taskId": "8"},
            {
                "data": {
                    "beamShapeOverride": "Wide",
                    "colors": ["red", "white"],
                    "duration": {"unit": "REPETITIONS", "value": 3},
                    "intensity": 0,
                    "priority": 10,
                    "speed": 5,
                    "startAt": "2026-12-20T12:00:00+00:00",
                    "threshold": 100,
                }
            },
            "8",
        ),
        (
            lambda h: h.start_profile("Intruder"),
            "/profiles/Intruder/start",
            {"tasks": [{"function": "SignalingLED", "taskId": "1"}]},
            {"data": {}},
            [StartedTask(function="SignalingLED", task_id="1")],
        ),
        (
            lambda h: h.start_profile("Intruder", start_at=START_TIME),
            "/profiles/Intruder/start",
            {"tasks": []},
            {"data": {"startAt": "2026-12-20T12:00:00+00:00"}},
            [],
        ),
        (lambda h: h.stop(), "/stop", {}, {"data": {}}, None),
        (
            lambda h: h.stop_function("AudioSpeaker"),
            "/functions/AudioSpeaker/stop",
            {},
            {"data": {}},
            None,
        ),
        (
            lambda h: h.stop_task("SignalingLED", "0"),
            "/functions/SignalingLED/tasks/0/stop",
            {},
            {"data": {}},
            None,
        ),
        (
            lambda h: h.stop_profile("Intruder"),
            "/profiles/Intruder/stop",
            {},
            {"data": {}},
            None,
        ),
    ],
)
async def test_actions_are_sent_once(
    call, path, reply, payload, result, axis_device, http_route_mock
):
    """Each action posts its documented payload once and marks the cache stale."""
    handler = await _fresh(axis_device, http_route_mock)
    route = http_route_mock.post(f"{ROOT}{path}").respond(
        json={"status": "success", "data": reply}
    )
    assert await call(handler) == result
    assert route.call_count == 1
    assert route.calls.last.request.url.raw_path == quote(f"{ROOT}{path}")
    assert orjson.loads(route.calls.last.request.content) == payload
    assert not handler.data_fresh


@pytest.mark.parametrize(
    ("call", "match"),
    [
        (lambda h: h.start_pattern("A", " B"), "The pattern"),
        (lambda h: h.start_pattern("", "B"), "The function"),
        (lambda h: h.start_pattern("A", "B", PatternSettings(priority=11)), "1 to 10"),
        (
            lambda h: h.start_pattern("A", "B", PatternSettings(intensity=6)),
            "intensity",
        ),
        (lambda h: h.start_pattern("A", "B", PatternSettings(speed=0)), "speed"),
        (
            lambda h: h.start_pattern("A", "B", PatternSettings(threshold=-1)),
            "threshold",
        ),
        (lambda h: h.start_pattern("A", "B", PatternSettings(colors="red")), "colors"),
        (lambda h: h.start_pattern("A", "B", PatternSettings(colors=[""])), "colors"),
        (
            lambda h: h.start_pattern(
                "A", "B", PatternSettings(beam_shape_override="")
            ),
            "beam shape",
        ),
        (
            lambda h: h.start_pattern("A", "B", start_at=datetime(2026, 1, 1)),
            "time zone",
        ),
        (lambda h: h.start_profile("P", start_at="now"), "time zone"),
        (lambda h: h.stop_task("A", ""), "task ID"),
    ],
)
async def test_invalid_actions_send_nothing(call, match, axis_device, http_route_mock):
    """Values the API does not allow are refused before the cache goes stale."""
    handler = await _fresh(axis_device, http_route_mock)
    with pytest.raises(ValueError, match=match):
        await call(handler)
    assert handler.data_fresh


@pytest.mark.parametrize(
    ("kwargs", "match"),
    [
        ({"profile": "P", "function": "A"}, "not both"),
        ({"profile": "P", "task_id": "1"}, "not both"),
        ({"task_id": "1"}, "through its function"),
    ],
)
def test_stop_request_targets(kwargs, match):
    """A stop names one target."""
    with pytest.raises(ValueError, match=match):
        StopRequest(root=ROOT, **kwargs)


@pytest.mark.parametrize(
    ("call", "reply"),
    [
        (lambda h: h.start_pattern("A", "B"), {}),
        (lambda h: h.start_pattern("A", "B"), {"taskId": 1}),
        (lambda h: h.start_profile("P"), {"tasks": {}}),
        (lambda h: h.start_profile("P"), {"tasks": [{"function": "A"}]}),
        (lambda h: h.start_profile("P"), {"tasks": ["x"]}),
    ],
)
async def test_malformed_start_reply(call, reply, axis_device, http_route_mock):
    """A start reply without task IDs raises ResponseError."""
    handler = await _fresh(axis_device, http_route_mock)
    for path in ("/functions/A/patterns/B/start", "/profiles/P/start"):
        http_route_mock.post(f"{ROOT}{path}").respond(
            json={"status": "success", "data": reply}
        )
    with pytest.raises(ResponseError):
        await call(handler)


async def test_failed_action_is_not_retried(axis_device, http_route_mock):
    """A refused or failed action is raised, sent once, and leaves the cache stale."""
    handler = await _fresh(axis_device, http_route_mock)
    route = http_route_mock.post(f"{ROOT}/stop").respond(status_code=403)
    with pytest.raises(Forbidden):
        await handler.stop()
    assert route.call_count == 1
    assert not handler.data_fresh
    route = http_route_mock.post(f"{ROOT}/functions/A/stop").respond(
        json={"status": "error", "error": {"code": 101, "message": "Invalid function"}}
    )
    with pytest.raises(ResponseError, match="101"):
        await handler.stop_function("A")


@pytest.mark.parametrize(
    ("method", "call", "path", "reply", "payload", "result"),
    [
        (
            "patch",
            lambda h: h.set_task_beam_shape("SignalingLED", "0", "Narrow"),
            "/functions/SignalingLED/tasks/0/beamShape",
            None,
            {"data": "Narrow"},
            None,
        ),
        (
            "patch",
            lambda h: h.set_task_intensity("SignalingLED", "0", 5),
            "/functions/SignalingLED/tasks/0/intensity",
            None,
            {"data": 5},
            None,
        ),
        (
            "patch",
            lambda h: h.set_task_threshold("SignalingLED", "0", 40),
            "/functions/SignalingLED/tasks/0/threshold",
            None,
            {"data": 40},
            None,
        ),
        (
            "patch",
            lambda h: h.set_task_threshold("SignalingLED", "0", None),
            "/functions/SignalingLED/tasks/0/threshold",
            None,
            {"data": None},
            None,
        ),
        (
            "patch",
            lambda h: h.set_default_beam_shape("SignalingLED", "Narrow"),
            "/functions/SignalingLED/beamShape/default",
            None,
            {"data": "Narrow"},
            None,
        ),
        (
            "post",
            lambda h: h.run_health_check("SignalingLED"),
            "/functions/SignalingLED/runHealthCheck",
            {"isHealthy": False},
            {"data": {}},
            False,
        ),
        (
            "post",
            lambda h: h.start_maintenance_mode(),
            "/maintenanceMode/start",
            {},
            {"data": {"time": None}},
            None,
        ),
        (
            "post",
            lambda h: h.start_maintenance_mode(600),
            "/maintenanceMode/start",
            {},
            {"data": {"time": 600}},
            None,
        ),
        (
            "post",
            lambda h: h.stop_maintenance_mode(),
            "/maintenanceMode/stop",
            {},
            {"data": {}},
            None,
        ),
    ],
)
async def test_changes_are_sent_once(
    method, call, path, reply, payload, result, axis_device, http_route_mock
):
    """Each change sends its documented payload once and marks the cache stale."""
    handler = await _fresh(axis_device, http_route_mock)
    body = (
        {"status": "success"} if reply is None else {"status": "success", "data": reply}
    )
    route = getattr(http_route_mock, method)(f"{ROOT}{path}").respond(json=body)
    assert await call(handler) == result
    assert route.call_count == 1
    assert orjson.loads(route.calls.last.request.content) == payload
    assert not handler.data_fresh


@pytest.mark.parametrize(
    ("call", "match"),
    [
        (lambda h: h.set_task_beam_shape("A", "1", ""), "beam shape"),
        (lambda h: h.set_task_intensity("A", "1", 6), "intensity"),
        (lambda h: h.set_task_intensity("A", "1", None), "intensity"),
        (lambda h: h.set_task_threshold("A", "1", 101), "threshold"),
        (lambda h: h.set_default_beam_shape("A", " x"), "beam shape"),
        (lambda h: h.run_health_check(""), "function"),
        (lambda h: h.start_maintenance_mode(0), "maintenance time"),
    ],
)
async def test_invalid_changes_send_nothing(call, match, axis_device, http_route_mock):
    """Values the API does not allow are refused before the cache goes stale."""
    handler = await _fresh(axis_device, http_route_mock)
    with pytest.raises(ValueError, match=match):
        await call(handler)
    assert handler.data_fresh


def test_task_request_refuses_unknown_setting():
    """Only beam shape, intensity and threshold can change on a running task."""
    with pytest.raises(ValueError, match="pattern"):
        SetTaskRequest(ROOT, "A", "1", "pattern", "Steady")


async def test_malformed_health_check_reply(axis_device, http_route_mock):
    """A health check reply without a result raises ResponseError."""
    handler = await _fresh(axis_device, http_route_mock)
    http_route_mock.post(f"{ROOT}/functions/A/runHealthCheck").respond(
        json={"status": "success", "data": {"isHealthy": "yes"}}
    )
    with pytest.raises(ResponseError):
        await handler.run_health_check("A")


@pytest.mark.parametrize(
    ("method", "call", "path", "payload"),
    [
        (
            "post",
            lambda h: h.add_profile("Night"),
            "/profiles",
            {"data": {"profile": "Night"}},
        ),
        (
            "post",
            lambda h: h.add_profile(
                "Night", description="Quiet hours", resume_on_startup=False
            ),
            "/profiles",
            {
                "data": {
                    "profile": "Night",
                    "description": "Quiet hours",
                    "resumeOnStartup": False,
                }
            },
        ),
        (
            "delete",
            lambda h: h.remove_profile("Old profile"),
            "/profiles/Old profile",
            None,
        ),
        (
            "post",
            lambda h: h.add_profile_function("Night", "SignalingLED", "Steady"),
            "/profiles/Night/functions",
            {"data": {"function": "SignalingLED", "pattern": "Steady"}},
        ),
        (
            "post",
            lambda h: h.add_profile_function(
                "Night",
                "SignalingLED",
                "Steady",
                PatternSettings(
                    priority=13, duration=Duration(DurationUnit.CONTINUOUS)
                ),
            ),
            "/profiles/Night/functions",
            {
                "data": {
                    "function": "SignalingLED",
                    "pattern": "Steady",
                    "priority": 13,
                    "duration": {"unit": "CONTINUOUS", "value": 0},
                }
            },
        ),
        (
            "delete",
            lambda h: h.remove_profile_function("Night", "SignalingLED"),
            "/profiles/Night/functions/SignalingLED",
            None,
        ),
        (
            "patch",
            lambda h: h.set_profile_function_beam_shape(
                "Night", "SignalingLED", "Wide"
            ),
            "/profiles/Night/functions/SignalingLED/beamShapeOverride",
            {"data": "Wide"},
        ),
        (
            "patch",
            lambda h: h.set_profile_function_beam_shape("Night", "SignalingLED", None),
            "/profiles/Night/functions/SignalingLED/beamShapeOverride",
            {"data": None},
        ),
        (
            "patch",
            lambda h: h.set_profile_function_intensity("Night", "SignalingLED", 2),
            "/profiles/Night/functions/SignalingLED/intensity",
            {"data": 2},
        ),
        (
            "patch",
            lambda h: h.set_profile_function_threshold("Night", "SignalingLED", None),
            "/profiles/Night/functions/SignalingLED/threshold",
            {"data": None},
        ),
    ],
)
async def test_profile_changes_are_sent_once(
    method, call, path, payload, axis_device, http_route_mock
):
    """Each profile change sends its documented payload once and marks the cache stale."""
    handler = await _fresh(axis_device, http_route_mock)
    route = getattr(http_route_mock, method)(f"{ROOT}{path}").respond(
        json={"status": "success"}
    )
    await call(handler)
    assert route.call_count == 1
    content = route.calls.last.request.content
    assert (orjson.loads(content) if content else None) == payload
    assert route.calls.last.request.url.raw_path == quote(f"{ROOT}{path}")
    assert not handler.data_fresh


@pytest.mark.parametrize(
    ("call", "match"),
    [
        (lambda h: h.add_profile(""), "The profile"),
        (lambda h: h.add_profile("P", description=""), "description"),
        (lambda h: h.add_profile("P", description=" x"), "description"),
        (lambda h: h.add_profile("P", description="x" * 251), "description"),
        (lambda h: h.add_profile_function("P", "", "S"), "The function"),
        (lambda h: h.add_profile_function("P", "F", ""), "The pattern"),
        (
            lambda h: h.add_profile_function(
                "P", "F", "S", PatternSettings(priority=14)
            ),
            "1 to 13",
        ),
        (lambda h: h.remove_profile(" "), "The profile"),
        (lambda h: h.remove_profile_function("P", ""), "The function"),
        (lambda h: h.set_profile_function_intensity("P", "F", None), "intensity"),
        (lambda h: h.set_profile_function_beam_shape("P", "F", ""), "beam shape"),
    ],
)
async def test_invalid_profile_changes_send_nothing(
    call, match, axis_device, http_route_mock
):
    """Values the API does not allow are refused before the cache goes stale."""
    handler = await _fresh(axis_device, http_route_mock)
    with pytest.raises(ValueError, match=match):
        await call(handler)
    assert handler.data_fresh


def test_profile_function_request_refuses_unknown_setting():
    """Only beam shape override, intensity and threshold can change directly."""
    with pytest.raises(ValueError, match="pattern"):
        SetProfileFunctionRequest(ROOT, "P", "F", "pattern", "Steady")
