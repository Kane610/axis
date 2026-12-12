"""Discover device configuration APIs supported by an Axis device."""

from typing import TYPE_CHECKING, Any

from ...models.api_discovery import ApiId
from ...models.device_configuration.device_configuration import (
    DeviceConfigurationApi,
    GetApisRequest,
)
from ..api_handler import ApiHandler
from .basic_device_info import BasicDeviceInfoHandler
from .device_configuration_handler import DeviceConfigurationHandler
from .mdnssd import MdnsSdHandler

if TYPE_CHECKING:
    from collections.abc import Sequence

    from ..vapix import Vapix


class DeviceConfiguration(ApiHandler[DeviceConfigurationApi]):
    """Cache the Device Configuration discovery catalog."""

    api_id = ApiId.DEVICE_CONFIG

    def __init__(self, vapix: Vapix) -> None:
        """Create an empty catalog without contacting the device."""
        super().__init__(vapix)
        self.discovery_fresh = False
        self.basic_device_info_handler = BasicDeviceInfoHandler(self)
        self.mdnssd_handler = MdnsSdHandler(self)

    async def _api_request(self) -> dict[str, DeviceConfigurationApi]:
        """Fetch the current discovery catalog."""
        response = await self.vapix.api_request(GetApisRequest())
        return response.data

    async def _update(self) -> Sequence[str]:
        """Replace the catalog after a successful read."""
        self.discovery_fresh = False
        for handler in self.interfaces().values():
            handler.data_fresh = False
        objects = await self._api_request()
        self._items = objects
        self.initialized = True
        self.discovery_fresh = True
        return list(objects)

    async def refresh_discovery(self) -> None:
        """Refresh discovery and propagate authentication and endpoint errors."""
        for api_id in await self._update():
            self.signal_subscribers(api_id)

    def interfaces(self) -> dict[str, DeviceConfigurationHandler[Any]]:
        """Return the configuration handlers without contacting the device."""
        return {
            name.removesuffix("_handler"): handler
            for name, handler in vars(self).items()
            if name.endswith("_handler")
            and isinstance(handler, DeviceConfigurationHandler)
        }
