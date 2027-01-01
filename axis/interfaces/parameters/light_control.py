"""Light control parameters."""

from ...models.parameters.light_control import LightControlParam
from ...models.parameters.param_cgi import ParameterGroup
from .param_handler import ParamHandler


class LightControlParameterHandler(ParamHandler[LightControlParam]):
    """Handler for light control parameters."""

    parameter_group = ParameterGroup.LIGHTCONTROL
    parameter_item = LightControlParam
