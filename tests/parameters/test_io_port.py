"""Test normalization and parsing of Axis I/O port parameters."""

from typing import TYPE_CHECKING

import pytest

from axis.models.parameters.io_port import IOPortParam, PortAction, PortDirection

if TYPE_CHECKING:
    from axis.device import AxisDevice
    from axis.interfaces.parameters.io_port import IOPortParameterHandler

PORT_RESPONSE = """root.IOPort.I0.Configurable=no
root.IOPort.I0.Direction=input
root.IOPort.I0.Input.Name=PIR sensor
root.IOPort.I0.Input.Trig=closed
"""


@pytest.fixture
def io_port_handler(axis_device: AxisDevice) -> IOPortParameterHandler:
    """Return the I/O port parameter handler attached to the mocked device."""
    return axis_device.vapix.params.io_port_handler


async def test_port_action_enum():
    """Verify management of unsupported port action."""
    assert PortAction("unsupported") is PortAction.UNKNOWN


async def test_port_direction_enum():
    """Verify management of unsupported port direction."""
    assert PortDirection("unsupported") is PortDirection.UNKNOWN


async def test_io_port_handler(
    aiohttp_mock_server, io_port_handler: IOPortParameterHandler
):
    """Parse port direction, input trigger, and configurability from parameters."""
    await aiohttp_mock_server(
        "/axis-cgi/param.cgi",
        response=PORT_RESPONSE.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
        device=io_port_handler,
        capture_requests=False,
    )

    assert not io_port_handler.initialized

    await io_port_handler.update()

    assert io_port_handler.initialized
    port = io_port_handler["0"]
    assert not port.configurable
    assert port.direction == "input"
    assert port.name == "PIR sensor"
    assert port.input_trigger == "closed"
    assert port.output_active == ""
    assert port.port_settings == {
        "direction": "input",
        "input_name": "PIR sensor",
        "input_trigger": "closed",
    }


def test_port_settings_include_both_sides_and_numeric_values():
    """Keep all reported input and output settings, including inactive sides."""
    port = IOPortParam.decode(
        (
            "0",
            {
                "Direction": "input",
                "Usage": "Door",
                "Input": {"Name": "Input", "Trig": "open"},
                "Output": {
                    "Name": "Output",
                    "Active": "closed",
                    "Button": "pulse",
                    "DelayTime": 1,
                    "Mode": "monostable",
                    "PulseTime": 2,
                },
            },
        )
    )
    assert port.port_settings == {
        "direction": "input",
        "usage": "Door",
        "input_name": "Input",
        "input_trigger": "open",
        "output_name": "Output",
        "output_active": "closed",
        "output_button": "pulse",
        "output_delay_time": "1",
        "output_mode": "monostable",
        "output_pulse_time": "2",
    }
    assert isinstance(hash(port), int)
