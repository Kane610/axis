"""Read and control sirens and lights through the Siren and light configuration API.

The handler caches the root entity: the functions with their patterns and
running tasks, the profiles, and maintenance mode. Starting, stopping and
changing settings are sent once and mark the cache stale; refresh it to see
the result.
"""

from ...models.device_configuration.siren_and_light import (
    GetSirenAndLightRequest,
    SirenAndLightConfiguration,
)
from .device_configuration_handler import DeviceConfigurationHandler


class SirenAndLightConfigurationHandler(
    DeviceConfigurationHandler[SirenAndLightConfiguration]
):
    """Read and control a device's sirens, lights and profiles."""

    configuration_api_id = "siren-and-light"
    major_version = "v2"

    async def _api_request(self) -> dict[str, SirenAndLightConfiguration]:
        """Read the root entity for this handler's cached data."""
        response = await self.vapix.api_request(
            GetSirenAndLightRequest(root=self.api_path())
        )
        return {"0": response.data}
