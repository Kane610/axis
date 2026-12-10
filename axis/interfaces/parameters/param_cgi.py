"""Read device configuration through VAPIX param.cgi and distribute parameter-group updates."""

from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from collections.abc import Sequence

from ...models.api_discovery import ApiId
from ...models.parameters.param_cgi import ParameterGroup, ParamRequest
from ..api_handler import ApiHandler
from .brand import BrandParameterHandler
from .image import ImageParameterHandler
from .io_port import IOPortParameterHandler
from .light_control import LightControlParameterHandler
from .properties import PropertyParameterHandler
from .ptz import PtzParameterHandler
from .stream_profile import StreamProfileParameterHandler

if TYPE_CHECKING:
    from ..vapix import Vapix


class Params(ApiHandler[Any]):
    """Cache raw parameter groups and update handlers that decode each group."""

    api_id = ApiId.PARAM_CGI

    def __init__(self, vapix: Vapix) -> None:
        """Create handlers for product, image, port, firmware, PTZ, and stream settings."""
        super().__init__(vapix)

        self.brand_handler = BrandParameterHandler(self)
        self.image_handler = ImageParameterHandler(self)
        self.io_port_handler = IOPortParameterHandler(self)
        self.light_control_handler = LightControlParameterHandler(self)
        self.property_handler = PropertyParameterHandler(self)
        self.ptz_handler = PtzParameterHandler(self)
        self.stream_profile_handler = StreamProfileParameterHandler(self)

    async def _api_request(self, group: ParameterGroup | None = None) -> dict[str, Any]:
        """Fetch parameter data and convert it into a dictionary."""
        response = await self.vapix.api_request(ParamRequest(group))
        return response.data

    async def _update(self, group: ParameterGroup | None = None) -> Sequence[str]:
        """Request parameter data and update items."""
        objects = await self._api_request(group)
        self._items.update(objects)
        self.initialized = True
        return list(self.keys())

    async def request_group(self, group: ParameterGroup | None = None) -> Sequence[str]:
        """Request parameter data and signal subscribers."""
        if obj_ids := await self._update(group):
            for obj_id in obj_ids:
                self.signal_subscribers(obj_id)
        return obj_ids
