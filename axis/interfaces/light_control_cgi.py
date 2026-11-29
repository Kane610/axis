"""Axis Vapix legacy light control.

Control lights through io/lightcontrol.cgi on firmware that predates the
Light Control API.
"""

from ..models.light_control_cgi import (
    LightIntensityCheckRequest,
    LightIntensityRequest,
)
from ..models.parameters.light_control import LightControlParam
from .api_handler import ApiHandler, HandlerGroup


class LegacyLightHandler(ApiHandler[LightControlParam]):
    """Read lights from parameters and set their intensity through io/lightcontrol.cgi."""

    handler_groups = (HandlerGroup.PARAM_CGI_FALLBACK,)

    @property
    def listed_in_parameters(self) -> bool:
        """Is legacy light control listed in parameters."""
        if prop := self.vapix.params.property_handler.get("0"):
            return prop.legacy_light_control
        return False

    def should_initialize_in_group(self, group: HandlerGroup) -> bool:
        """Prefer the Light Control API when the device supports it."""
        return not self.vapix.light_control.supported

    async def _api_request(self) -> dict[str, LightControlParam]:
        """Refresh lights through the parameter handler."""
        await self.vapix.params.light_control_handler.update()
        return dict(self.vapix.params.light_control_handler.items())

    async def set_intensity(self, light_id: str, intensity: int) -> None:
        """Set intensity in percent, where 0 turns the light off."""
        if not 0 <= intensity <= 100:
            msg = f"Intensity must be between 0 and 100, got {intensity}"
            raise ValueError(msg)
        await self.vapix.api_request(LightIntensityRequest(light_id, intensity))

    async def get_intensity(self, light_id: str) -> float:
        """Return current intensity in percent, where 0 means off."""
        response = await self.vapix.api_request(LightIntensityCheckRequest(light_id))
        return response.data
