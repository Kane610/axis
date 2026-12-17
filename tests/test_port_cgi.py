"""Test parsing of legacy I/O port parameters and open/close control requests.

pytest --cov-report term-missing --cov=axis.port_cgi tests/test_port_cgi.py
"""

from __future__ import annotations

import pytest

from axis.errors import ResponseError
from axis.models.parameters.io_port import PortAction, PortDirection
from axis.models.port_cgi import PortActionRequest, PortActiveRequest

from tests.conftest import MockApiResponseSpec, bind_mock_api_request


@pytest.fixture
def mock_port_action_request(mock_api_request):
    """Register port action route mocks via ApiRequest classes."""
    bound_request = bind_mock_api_request(mock_api_request, PortActionRequest)

    def _register(*, text: str | None = None):
        return bound_request(
            response=MockApiResponseSpec(text=text),
        )

    return _register


async def test_ports(mock_param_request, mock_port_action_request, axis_device) -> None:
    """Parse input and output ports and send their expected open and close actions."""
    param_route = mock_param_request(
        content="""root.Input.NbrOfInputs=3
root.IOPort.I0.Direction=input
root.IOPort.I0.Usage=Button
root.IOPort.I1.Configurable=no
root.IOPort.I1.Direction=input
root.IOPort.I1.Input.Name=PIR sensor
root.IOPort.I1.Input.Trig=closed
root.IOPort.I2.Direction=input
root.IOPort.I2.Usage=
root.IOPort.I2.Output.Active=closed
root.IOPort.I2.Output.Button=none
root.IOPort.I2.Output.DelayTime=0
root.IOPort.I2.Output.Mode=bistable
root.IOPort.I2.Output.Name=Output 2
root.IOPort.I2.Output.PulseTime=0
root.IOPort.I3.Direction=output
root.IOPort.I3.Usage=Tampering
root.IOPort.I3.Output.Active=open
root.IOPort.I3.Output.Button=none
root.IOPort.I3.Output.DelayTime=0
root.IOPort.I3.Output.Mode=bistable
root.IOPort.I3.Output.Name=Tampering
root.IOPort.I3.Output.PulseTime=0
root.Output.NbrOfOutputs=1
""".encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    io_route = mock_port_action_request(text="")

    ports = axis_device.vapix.port_cgi

    await ports.update()
    assert param_route.called

    assert ports["0"].id == "0"
    assert ports["0"].configurable is False
    assert ports["0"].direction == PortDirection.IN
    assert ports["0"].name == ""

    await ports.action("0", action=PortAction.LOW)

    assert ports["1"].id == "1"
    assert ports["1"].configurable is False
    assert ports["1"].direction == PortDirection.IN
    assert ports["1"].name == "PIR sensor"
    assert ports["1"].input_trigger == "closed"

    assert ports["2"].id == "2"
    assert ports["2"].configurable is False
    assert ports["2"].direction == PortDirection.IN
    assert ports["2"].name == ""
    assert ports["2"].output_active == "closed"

    assert ports["3"].id == "3"
    assert ports["3"].configurable is False
    assert ports["3"].direction == PortDirection.OUT
    assert ports["3"].name == "Tampering"
    assert ports["3"].output_active == "open"

    low_count = len(io_route.calls)
    await ports.close("3")
    assert len(io_route.calls) == low_count + 1
    assert io_route.calls.last.request.url.params == {"action": "4:/"}

    high_count = len(io_route.calls)
    await ports.open("3")
    assert len(io_route.calls) == high_count + 1
    assert io_route.calls.last.request.url.params == {"action": "4:\\"}


async def test_no_ports(
    mock_param_request, mock_port_action_request, axis_device
) -> None:
    """Initialize with an empty parameter response and expose no ports."""
    param_route = mock_param_request(
        content="".encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
    )
    ports = axis_device.vapix.port_cgi

    await ports.update()
    assert param_route.called

    assert len(ports.values()) == 0


@pytest.mark.parametrize(
    ("enum", "input", "output"),
    [
        (PortAction, "/", PortAction.HIGH),
        (PortAction, "\\", PortAction.LOW),
        (PortAction, ".", PortAction.UNKNOWN),
        (PortDirection, "input", PortDirection.IN),
        (PortDirection, "output", PortDirection.OUT),
        (PortDirection, ".", PortDirection.UNKNOWN),
    ],
)
def test_enums(enum, input, output) -> None:
    """Normalize supported port action and direction values, including unknowns."""
    assert enum(input) == output


async def test_get_active(mock_api_request, axis_device) -> None:
    """Read the state of several ports in one request, using zero-based IDs."""
    route = bind_mock_api_request(mock_api_request, PortActiveRequest)(
        response=MockApiResponseSpec(text="port2=active\r\nport4=inactive\r\n")
    )

    assert await axis_device.vapix.port_cgi.get_active(["1", "3"]) == {
        "1": True,
        "3": False,
    }
    assert route.call_count == 1
    assert route.calls.last.request.url.params == {"checkactive": "2,4"}


async def test_get_active_requires_every_port(mock_api_request, axis_device) -> None:
    """Do not guess the state of a port that the device left out."""
    bind_mock_api_request(mock_api_request, PortActiveRequest)(
        response=MockApiResponseSpec(text="port2=active\n")
    )
    with pytest.raises(ResponseError, match="Incomplete"):
        await axis_device.vapix.port_cgi.get_active(["1", "3"])
