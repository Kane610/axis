"""Axis Vapix I/O light control.

Control lights through io/lightcontrol.cgi on firmware that predates the
Light Control API.
"""

from ..models.io_light_control import (
    GetIoLightIntensityRequest,
    SetIoLightIntensityRequest,
)
from ..models.parameters.light_control import LightControlParam
from .api_handler import ApiHandler, HandlerGroup


class IoLightControlHandler(ApiHandler[LightControlParam]):
    """Read lights from parameters and set their intensity through io/lightcontrol.cgi.

    Tested on an M1034-W.
    """

    handler_groups = (HandlerGroup.PARAM_CGI_FALLBACK,)

    @property
    def listed_in_parameters(self) -> bool:
        """Is I/O light control listed in parameters."""
        if prop := self.vapix.params.property_handler.get("0"):
            return prop.io_light_control
        return False

    def should_initialize_in_group(self, group: HandlerGroup) -> bool:
        """Prefer the Light Control API when the device supports it."""
        return not self.vapix.light_control.supported

    async def _api_request(self) -> dict[str, LightControlParam]:
        """Refresh lights through the parameter handler."""
        await self.vapix.params.light_control_handler.update()
        return dict(self.vapix.params.light_control_handler.items())

    async def set_intensity(self, light_id: str, intensity: int) -> None:
        """Set intensity in percent, where 0 turns the light off.

        Raises KeyError for an unknown light, since the device accepts any light.
        """
        if not 0 <= intensity <= 100:
            msg = f"Intensity must be between 0 and 100, got {intensity}"
            raise ValueError(msg)
        if light_id not in self:
            raise KeyError(light_id)
        await self.vapix.api_request(SetIoLightIntensityRequest(light_id, intensity))

    async def get_intensity(self, light_id: str) -> float:
        """Return current intensity in percent, where 0 means off."""
        response = await self.vapix.api_request(GetIoLightIntensityRequest(light_id))
        return response.data
