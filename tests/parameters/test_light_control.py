"""Test parsing of light control parameters."""

from typing import TYPE_CHECKING

import pytest

if TYPE_CHECKING:
    from axis.device import AxisDevice
    from axis.interfaces.parameters.light_control import LightControlParameterHandler

LIGHT_CONTROL_RESPONSE = """root.LightControl.L0.Name=Light
root.LightControl.L0.DriverType=pwm
root.LightControl.L0.SourceType=whiteled
root.LightControl.L0.Driver=16
root.LightControl.L0.Button=actinact
root.LightControl.L0.Activate=-100
root.LightControl.L0.Inactivate=-0
root.LightControl.L0.PulseTime=0
"""


@pytest.fixture
def light_control_handler(axis_device: AxisDevice) -> LightControlParameterHandler:
    """Return the light control parameter handler attached to the mocked device."""
    return axis_device.vapix.params.light_control_handler


async def test_light_control_handler(
    aiohttp_mock_server, light_control_handler: LightControlParameterHandler
) -> None:
    """Parse light name, source, and driver type from parameters."""
    await aiohttp_mock_server(
        "/axis-cgi/param.cgi",
        response=LIGHT_CONTROL_RESPONSE.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
        device=light_control_handler,
        capture_requests=False,
    )

    assert not light_control_handler.initialized

    await light_control_handler.update()

    assert light_control_handler.initialized
    light = light_control_handler["0"]
    assert light.id == "0"
    assert light.name == "Light"
    assert light.source_type == "whiteled"
    assert light.driver_type == "pwm"
