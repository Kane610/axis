"""Manage mDNS-SD settings and discovery through the VAPIX configuration API."""

from ...models.device_configuration.device_configuration import decode_response
from ...models.device_configuration.mdnssd import (
    DiscoveredDevice,
    DiscoveryRequest,
    GetEnabledRequest,
    GetFriendlyNameRequest,
    GetMdnsSdRequest,
    MdnsSd,
    SetEnabledRequest,
    SetFriendlyNameRequest,
)
from .device_configuration_handler import DeviceConfigurationHandler


class MdnsSdHandler(DeviceConfigurationHandler[MdnsSd]):
    """Read or change mDNS-SD settings and discover network devices."""

    configuration_api_id = "mdnssd"
    major_version = "v2"

    async def _api_request(self) -> dict[str, MdnsSd]:
        """Read the root entity for this handler's cached data."""
        response = await self.vapix.api_request(GetMdnsSdRequest(root=self.api_path()))
        return {"0": response.data}

    async def get_enabled(self) -> bool:
        """Read the enabled property without changing cached data."""
        response = await self.vapix.api_request(GetEnabledRequest(root=self.api_path()))
        return response.data

    async def get_friendly_name(self) -> str:
        """Read the friendly name without changing cached data."""
        response = await self.vapix.api_request(
            GetFriendlyNameRequest(root=self.api_path())
        )
        return response.data

    async def set_enabled(self, enabled: bool) -> None:
        """Change the enabled property; cached data must be refreshed afterward."""
        request = SetEnabledRequest(root=self.api_path(), enabled=enabled)
        self.data_fresh = False
        response = await self.vapix.api_request_once(request)
        decode_response(response.data)

    async def set_friendly_name(self, friendly_name: str) -> None:
        """Change the friendly name; cached data must be refreshed afterward."""
        request = SetFriendlyNameRequest(
            root=self.api_path(), friendly_name=friendly_name
        )
        self.data_fresh = False
        response = await self.vapix.api_request_once(request)
        decode_response(response.data)

    async def discover(
        self, services: list[str], scan_seconds: int
    ) -> list[DiscoveredDevice]:
        """Ask the device to scan for services without changing cached settings."""
        request = DiscoveryRequest(
            root=self.api_path(), services=services, timeout=scan_seconds
        )
        response = await self.vapix.api_request_once(
            request, request_timeout=scan_seconds + 15
        )
        return response.data
