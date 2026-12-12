"""Share discovery-based support checks for Device Configuration API handlers."""

from typing import TYPE_CHECKING

from ...errors import PathNotFound, ResponseError
from ...models.api import ApiItem
from ..api_handler import ApiHandler

if TYPE_CHECKING:
    from collections.abc import Sequence

    from .device_configuration import DeviceConfiguration


class DeviceConfigurationHandler[ItemT: ApiItem](ApiHandler[ItemT]):
    """Use the configuration discovery catalog rather than CGI API discovery."""

    configuration_api_id: str
    major_version: str

    def __init__(self, configuration: DeviceConfiguration) -> None:
        """Associate the handler with its configuration discovery catalog."""
        self.configuration = configuration
        super().__init__(configuration.vapix)
        self.data_fresh = False

    async def _update(self) -> Sequence[str]:
        """Mark cached data current only after a successful refresh."""
        self.data_fresh = False
        ids = await super()._update()
        self.data_fresh = True
        return ids

    @property
    def supported(self) -> bool:
        """Report whether fresh discovery lists a released API version."""
        api = self.configuration.get(
            f"{self.configuration_api_id}/{self.major_version}"
        )
        return bool(
            self.configuration.discovery_fresh and api and api.state == "released"
        )

    @property
    def api_version(self) -> str:
        """Return the version from fresh configuration discovery, if present."""
        if self.configuration.discovery_fresh:
            api = self.configuration.get(
                f"{self.configuration_api_id}/{self.major_version}"
            )
            if api:
                return api.version
        return ""

    def api_path(self) -> str:
        """Return the discovered released endpoint or raise if unavailable."""
        if not self.configuration.discovery_fresh:
            msg = "Device configuration discovery is not current"
            raise ResponseError(msg)
        api = self.configuration.get(
            f"{self.configuration_api_id}/{self.major_version}"
        )
        if api is None or api.state != "released":
            msg = f"Released device configuration API {self.configuration_api_id}/{self.major_version} is unavailable"
            raise ResponseError(msg)
        expected = f"/config/rest/{self.configuration_api_id}/{self.major_version}"
        if api.rest_api != expected:
            msg = f"Invalid device configuration endpoint for {api.id}"
            raise ResponseError(msg)
        return api.rest_api

    async def refresh(self) -> None:
        """Refresh cached configuration data, propagating discovery and read errors."""
        if not self.configuration.discovery_fresh:
            await self.configuration.refresh_discovery()
        if not self.supported:
            msg = f"Device configuration API {self.configuration_api_id}/{self.major_version} is unavailable"
            raise PathNotFound(msg)
        for item_id in await self._update():
            self.signal_subscribers(item_id)
