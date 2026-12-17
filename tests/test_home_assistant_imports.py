"""Keep the imports the Home Assistant Axis integration uses working.

The list comes from the integration in Home Assistant 2026.12.2, which pins
axis==75. Update it when the integration starts using something new, and
treat a failure here as a breaking change for Home Assistant.
"""

from importlib import import_module

import pytest

HOME_ASSISTANT_IMPORTS = {
    "axis": ("AxisDevice",),
    "axis.errors": ("Unauthorized",),
    "axis.interfaces.applications.fence_guard": ("FenceGuardHandler",),
    "axis.interfaces.applications.loitering_guard": ("LoiteringGuardHandler",),
    "axis.interfaces.applications.motion_guard": ("MotionGuardHandler",),
    "axis.interfaces.applications.vmd4": ("Vmd4Handler",),
    "axis.models.configuration": ("Configuration",),
    "axis.models.event": ("Event", "EventOperation", "EventTopic"),
    "axis.models.mqtt": ("ClientState", "mqtt_json_to_event"),
    "axis.stream_manager": ("Signal", "State"),
}


@pytest.mark.parametrize(("module", "names"), HOME_ASSISTANT_IMPORTS.items())
def test_home_assistant_imports(module: str, names: tuple[str, ...]) -> None:
    """Each module and name the integration imports still exists."""
    imported = import_module(module)
    assert [name for name in names if not hasattr(imported, name)] == []


def test_axis_exceptions_stay_available_from_the_package() -> None:
    """The integration catches exceptions through the top-level axis package."""
    axis = import_module("axis")
    for name in ("AxisException", "RequestError", "Unauthorized"):
        assert hasattr(axis, name)
