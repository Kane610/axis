"""Test I/O light control through io/lightcontrol.cgi."""

from __future__ import annotations

from typing import TYPE_CHECKING

import pytest

from axis.errors import ResponseError
from axis.interfaces.api_handler import HandlerGroup
from axis.models.api_discovery import ApiId
from axis.models.io_light_control import (
    GetIoLightIntensityRequest,
    SetIoLightIntensityRequest,
)
from axis.models.parameters.param_cgi import ParamRequest

from tests.conftest import MockApiResponseSpec, bind_mock_api_request

if TYPE_CHECKING:
    from axis.device import AxisDevice

PARAM_RESPONSE = """root.Properties.API.HTTP.Version=3
root.Properties.Firmware.BuildDate=Nov 23 2021 10:56
root.Properties.Firmware.BuildNumber=1
root.Properties.Firmware.Version=5.51.7.6
root.Properties.LightControl.LightControl=yes
root.Properties.System.SerialNumber=00408C123456
root.LightControl.L0.Name=Light
root.LightControl.L0.DriverType=pwm
root.LightControl.L0.SourceType=whiteled
"""


@pytest.fixture
def mock_param_request(mock_api_request):
    """Answer every param.cgi request with properties and light parameters."""
    return bind_mock_api_request(mock_api_request, ParamRequest)(
        response=MockApiResponseSpec(
            content=PARAM_RESPONSE.encode("iso-8859-1"),
            headers={"Content-Type": "text/plain; charset=iso-8859-1"},
        )
    )


@pytest.fixture
def mock_intensity_request(mock_api_request):
    """Register io/lightcontrol.cgi route mock."""
    return bind_mock_api_request(mock_api_request, SetIoLightIntensityRequest)(
        response=MockApiResponseSpec(text="")
    )


@pytest.mark.usefixtures("mock_param_request")
async def test_io_lights(mock_intensity_request, axis_device: AxisDevice) -> None:
    """Load lights during parameter initialization and set their intensity."""
    vapix = axis_device.vapix
    lights = vapix.io_light_control

    assert not lights.supported

    await vapix.initialize_param_cgi(preload_data=False)

    assert lights.supported
    assert lights.initialized
    assert lights["0"].name == "Light"
    assert lights["0"].source_type == "whiteled"

    await lights.set_intensity("0", 40)
    assert mock_intensity_request.calls.last.request.url.path == (
        "/axis-cgi/io/lightcontrol.cgi"
    )
    assert mock_intensity_request.calls.last.request.url.params == {"action": "L1:40"}

    await lights.set_intensity("0", 0)
    assert mock_intensity_request.calls.last.request.url.params == {"action": "L1:0"}


@pytest.mark.usefixtures("mock_param_request")
async def test_set_intensity_unknown_light(
    mock_intensity_request, axis_device: AxisDevice
) -> None:
    """Reject a light the device does not have without contacting the device."""
    await axis_device.vapix.initialize_param_cgi(preload_data=False)

    with pytest.raises(KeyError, match="1"):
        await axis_device.vapix.io_light_control.set_intensity("1", 40)
    assert not mock_intensity_request.called


@pytest.mark.parametrize("intensity", [-1, 101])
async def test_set_intensity_out_of_range(
    mock_intensity_request, axis_device: AxisDevice, intensity: int
) -> None:
    """Reject intensities outside 0-100 without contacting the device."""
    with pytest.raises(ValueError, match="between 0 and 100"):
        await axis_device.vapix.io_light_control.set_intensity("0", intensity)
    assert not mock_intensity_request.called


async def test_prefer_light_control_api(axis_device: AxisDevice) -> None:
    """Skip I/O lights when the Light Control API is available."""
    lights = axis_device.vapix.io_light_control
    assert lights.should_initialize_in_group(HandlerGroup.PARAM_CGI_FALLBACK)

    axis_device.vapix.api_discovery._items[ApiId.LIGHT_CONTROL] = object()

    assert not lights.should_initialize_in_group(HandlerGroup.PARAM_CGI_FALLBACK)


async def test_get_intensity(mock_api_request, axis_device: AxisDevice) -> None:
    """Read the current intensity in percent."""
    route = bind_mock_api_request(mock_api_request, GetIoLightIntensityRequest)(
        response=MockApiResponseSpec(text="light1=39.528471\r\n")
    )

    intensity = await axis_device.vapix.io_light_control.get_intensity("0")

    assert intensity == pytest.approx(39.528471)
    assert route.calls.last.request.url.params == {"check": "1"}


@pytest.mark.parametrize("text", ["", "light1=", "Error: Request failed."])
async def test_get_intensity_unexpected_response(
    mock_api_request, axis_device: AxisDevice, text: str
) -> None:
    """Raise on a response without an intensity value."""
    bind_mock_api_request(mock_api_request, GetIoLightIntensityRequest)(
        response=MockApiResponseSpec(text=text)
    )

    with pytest.raises(ResponseError, match="Unexpected light intensity response"):
        await axis_device.vapix.io_light_control.get_intensity("0")
