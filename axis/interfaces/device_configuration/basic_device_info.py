"""Manage anonymous access through the VAPIX Basic Device Info configuration API."""

from typing import TYPE_CHECKING

from ...models.device_configuration.basic_device_info import (
    BasicDeviceInfo,
    GetAllowAnonymousRequest,
    GetBasicDeviceInfoRequest,
    SetAllowAnonymousRequest,
)
from ...models.device_configuration.device_configuration import decode_response
from .device_configuration_handler import DeviceConfigurationHandler

if TYPE_CHECKING:
    from collections.abc import Sequence

    from .device_configuration import DeviceConfiguration


def _validate_enabled(value: object) -> bool:
    if not isinstance(value, bool):
        msg = "enabled must be a bool"
        raise TypeError(msg)
    return value


class BasicDeviceInfoHandler(DeviceConfigurationHandler[BasicDeviceInfo]):
    """Read and change anonymous access to basic device information."""

    configuration_api_id = "basic-device-info"
    major_version = "v2"

    def __init__(self, configuration: DeviceConfiguration) -> None:
        """Start with no cached setting."""
        super().__init__(configuration)
        self.data_fresh = False

    async def _api_request(self) -> dict[str, BasicDeviceInfo]:
        """Read the root entity for this handler's cached data."""
        response = await self.vapix.api_request(
            GetBasicDeviceInfoRequest(root=self.api_path())
        )
        return {"0": response.data}

    async def _update(self) -> Sequence[str]:
        """Mark cached data current only after a successful refresh."""
        self.data_fresh = False
        ids = await super()._update()
        self.data_fresh = True
        return ids

    async def get_allow_anonymous(self) -> bool:
        """Read anonymous access from the device without changing cached data."""
        response = await self.vapix.api_request(
            GetAllowAnonymousRequest(root=self.api_path())
        )
        return response.data

    async def set_allow_anonymous(self, enabled: bool) -> None:
        """Change anonymous access; cached data must be refreshed afterward."""
        request = SetAllowAnonymousRequest(
            root=self.api_path(), enabled=_validate_enabled(enabled)
        )
        self.data_fresh = False
        response = await self.vapix.api_request_once(request)
        decode_response(response.data)
