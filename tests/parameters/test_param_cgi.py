"""Test parameter-group normalization, requests, and subscriber notifications."""

from typing import TYPE_CHECKING
from unittest.mock import patch

import pytest

from axis.models.parameters.param_cgi import ParameterGroup, ParamRequest

from tests.response_fixtures import PARAM_CGI_RESPONSE

if TYPE_CHECKING:
    from axis.device import AxisDevice
    from axis.interfaces.parameters.param_cgi import Params


@pytest.fixture
def param_handler(axis_device: AxisDevice) -> Params:
    """Return the parameter collection attached to the mocked device."""
    return axis_device.vapix.params


async def test_parameter_group_enum():
    """Verify management of unsupported parameter groups."""
    assert ParameterGroup("unsupported") is ParameterGroup.UNKNOWN


async def test_parameter_request():
    """Verify parameter request specific group."""
    request = ParamRequest(ParameterGroup.AUDIO)
    assert request.data == {"action": "list", "group": "root.Audio"}


async def test_param_handler_request_signalling(param_handler: Params):
    """Verify that signalling to subscribers."""
    with (
        patch.object(param_handler, "_update") as update_mock,
        patch.object(param_handler, "signal_subscribers") as signal_mock,
    ):
        update_mock.return_value = ["obj_id"]
        await param_handler.request_group()
        signal_mock.assert_called_with("obj_id")


async def test_param_handler(aiohttp_mock_server, param_handler: Params):
    """Load parameter groups and initialize each group-specific handler."""
    await aiohttp_mock_server(
        "/axis-cgi/param.cgi",
        response=PARAM_CGI_RESPONSE.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
        device=param_handler,
        capture_requests=False,
    )

    assert not param_handler.initialized

    await param_handler.update()

    assert param_handler.initialized

    assert ParameterGroup.BRAND in param_handler
    assert param_handler.brand_handler.initialized
    assert ParameterGroup.IMAGE in param_handler
    assert param_handler.image_handler.initialized
    assert ParameterGroup.IOPORT in param_handler
    assert param_handler.io_port_handler.initialized
    assert ParameterGroup.PROPERTIES in param_handler
    assert param_handler.property_handler.initialized
    assert ParameterGroup.PTZ in param_handler
    assert param_handler.ptz_handler.initialized
    assert ParameterGroup.STREAMPROFILE in param_handler
    assert param_handler.stream_profile_handler.initialized


async def test_params_empty_raw(param_handler: Params):
    """Verify that params can take an empty raw on creation."""
    assert len(param_handler) == 0
    assert not param_handler.brand_handler.supported
    assert not param_handler.brand_handler.initialized
    assert not param_handler.image_handler.supported
    assert not param_handler.image_handler.initialized
    assert not param_handler.io_port_handler.supported
    assert not param_handler.io_port_handler.initialized
    assert not param_handler.property_handler.supported
    assert not param_handler.property_handler.initialized
    assert not param_handler.ptz_handler.supported
    assert not param_handler.ptz_handler.initialized
    assert not param_handler.stream_profile_handler.supported
    assert not param_handler.stream_profile_handler.initialized
