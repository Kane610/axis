"""Siren and light API.

Start and stop the sirens and lights of strobe sirens, speakers and cameras,
and read what they can do, what is running now, and the stored profiles that
combine them. Listed in API discovery as ``siren-and-light``. Requires an
operator or administrator account.

The handler's items are the stored profiles, read during initialization.

https://developer.axis.com/vapix/network-video/siren-and-light/
"""

from typing import TYPE_CHECKING

from ..errors import ApiError
from ..models.api_discovery import ApiId
from ..models.siren_and_light import (
    API_VERSION,
    Capabilities,
    GetCapabilitiesRequest,
    GetProfilesRequest,
    GetStatusRequest,
    GetSupportedVersionsRequest,
    Operation,
    OperationId,
    Profile,
    Signal,
    StartRequest,
    StopRequest,
)
from .api_handler import ApiHandler, HandlerGroup

if TYPE_CHECKING:
    from collections.abc import Sequence


class SirenAndLightHandler(ApiHandler[Profile]):
    """Sirens and lights of a device, with its stored profiles as items."""

    api_id = ApiId.SIREN_AND_LIGHT
    default_api_version = API_VERSION
    handler_groups = (HandlerGroup.API_DISCOVERY,)

    async def _api_request(self) -> dict[str, Profile]:
        """Read the stored profiles for the handler's cached data.

        An error the device reports leaves the profiles empty, so it does not
        stop the device's other APIs from initializing, unless the caller asks
        for reported errors with ``Vapix.raise_api_errors``.
        """
        try:
            return await self.get_profiles()
        except ApiError:
            if self.vapix.raise_api_errors:
                raise
            return {}

    async def get_supported_versions(self) -> list[str]:
        """Read the API versions the device supports."""
        response = await self.vapix.api_request(GetSupportedVersionsRequest())
        return response.data

    async def get_capabilities(self) -> Capabilities:
        """Read the patterns and settings the device's sirens and lights offer."""
        response = await self.vapix.api_request(
            GetCapabilitiesRequest(api_version=self.api_version)
        )
        return response.data

    async def get_status(self) -> list[Operation]:
        """Read the operations running or waiting now; empty when idle."""
        response = await self.vapix.api_request(
            GetStatusRequest(api_version=self.api_version)
        )
        return response.data

    async def get_profiles(self) -> dict[str, Profile]:
        """Read the stored profiles, indexed by name."""
        response = await self.vapix.api_request(
            GetProfilesRequest(api_version=self.api_version)
        )
        return response.data

    async def start(
        self, *, siren: Signal | None = None, light: Signal | None = None
    ) -> dict[str, OperationId]:
        """Start a siren and/or a light; return their IDs by function.

        A start with the same priority as a running operation replaces it.
        """
        response = await self.vapix.api_request_once(
            StartRequest(api_version=self.api_version, siren=siren, light=light)
        )
        return response.data

    async def start_profile(self, name: str) -> dict[str, OperationId]:
        """Start a stored profile; return the started operations' IDs by function."""
        response = await self.vapix.api_request_once(
            StartRequest(api_version=self.api_version, profile=name)
        )
        return response.data

    async def stop(
        self,
        *,
        siren_id: OperationId | None = None,
        light_id: OperationId | None = None,
        profile: str | None = None,
    ) -> None:
        """Stop one siren or light operation, or a profile."""
        await self.vapix.api_request_once(
            StopRequest(
                api_version=self.api_version,
                light_id=light_id,
                profile=profile,
                siren_id=siren_id,
            )
        )

    async def stop_all(self, functions: Sequence[str] = ("siren", "light")) -> None:
        """Stop everything the functions do, whoever started it and at any priority."""
        await self.vapix.api_request_once(
            StopRequest(api_version=self.api_version, functions=list(functions))
        )
