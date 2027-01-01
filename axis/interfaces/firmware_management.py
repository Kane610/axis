"""Manage Axis device firmware through the VAPIX firmware management API.

Listed in API discovery from AXIS OS 7.40, it replaces restart.cgi for
rebooting. Requires an administrator account.
"""

from typing import IO

from aiohttp import FormData

from ..models.api import ApiItem
from ..models.api_discovery import ApiId
from ..models.firmware_management import (
    API_VERSION,
    PATH,
    AutoCommit,
    CommitRequest,
    FactoryDefaultMode,
    FactoryDefaultRequest,
    FirmwareStatus,
    PurgeRequest,
    RebootRequest,
    RollbackRequest,
    StatusRequest,
    StopAutoRequest,
    SupportedVersionsRequest,
    UpgradeDefaultMode,
    UpgradeResponse,
    upgrade_content,
)
from .api_handler import ApiHandler


class FirmwareManagementHandler(ApiHandler[ApiItem]):
    """Read and manage firmware using the firmware management API."""

    api_id = ApiId.FIRMWARE_MANAGER
    default_api_version = API_VERSION

    async def reboot(self) -> None:
        """Reboot the device."""
        await self.vapix.api_request_once(RebootRequest())

    async def status(self) -> FirmwareStatus:
        """Read the current firmware status."""
        return (await self.vapix.api_request(StatusRequest())).data

    async def supported_versions(self) -> list[str]:
        """Read the API versions supported by the device."""
        return (await self.vapix.api_request(SupportedVersionsRequest())).data

    async def commit(self) -> str:
        """Commit the active firmware and return its version."""
        return (await self.vapix.api_request_once(CommitRequest())).data

    async def rollback(self) -> None:
        """Restore the previous firmware and configuration."""
        await self.vapix.api_request_once(RollbackRequest())

    async def purge(self) -> None:
        """Remove the inactive firmware."""
        await self.vapix.api_request_once(PurgeRequest())

    async def stop_auto(self) -> None:
        """Stop the automatic rollback timer without committing."""
        await self.vapix.api_request_once(StopAutoRequest())

    async def factory_default(self, mode: FactoryDefaultMode = "soft") -> None:
        """Reset device settings to factory defaults."""
        await self.vapix.api_request_once(FactoryDefaultRequest(mode=mode))

    async def upgrade(
        self,
        firmware: IO[bytes],
        *,
        factory_default_mode: UpgradeDefaultMode = "none",
        auto_commit: AutoCommit = "default",
        auto_rollback: str = "default",
    ) -> str:
        """Upload firmware once and return the version reported by the device."""
        data = FormData()
        data.add_field(
            "json",
            upgrade_content(
                factory_default_mode=factory_default_mode,
                auto_commit=auto_commit,
                auto_rollback=auto_rollback,
            ).decode("utf-8"),
            content_type="application/json",
        )
        data.add_field(
            "file",
            firmware,
            filename="firmware.bin",
            content_type="application/octet-stream",
        )
        response = await self.vapix.upload_multipart(PATH, data, request_timeout=1800)
        return UpgradeResponse.decode(response).data

    async def upgrade_legacy(
        self, firmware: IO[bytes], *, factory_default: bool = False
    ) -> bytes:
        """Upload once using VAPIX system settings' firmwareupgrade.cgi.

        The legacy API does not specify a structured success response. Returned
        bytes are not proof of an upgrade; verify the installed version afterward.
        https://developer.axis.com/vapix/network-video/system-settings/#axis-os-upgrade
        """
        data = FormData()
        data.add_field(
            "file",
            firmware,
            filename="firmware.bin",
            content_type="application/octet-stream",
        )
        return await self.vapix.upload_multipart(
            "/axis-cgi/firmwareupgrade.cgi",
            data,
            params={"type": "factorydefault" if factory_default else "normal"},
            request_timeout=1800,
        )
