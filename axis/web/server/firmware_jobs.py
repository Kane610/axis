"""Upload and verify the firmware updates that wait in the server's queue."""

import asyncio
from datetime import UTC, datetime
import logging
from tempfile import TemporaryFile
from typing import TYPE_CHECKING

from axis.application import operations
from axis.application.errors import ErrorKind, OperationError, StorageError
from axis.application.firmware_catalog import FirmwareCatalogError, compare_version
from axis.application.firmware_updates import verify_update
from axis.web.server.catalogs import _snapshot_firmware
from axis.web.server.uploads import APPLICATION_UPLOAD_TIMEOUT

if TYPE_CHECKING:
    from axis.application.firmware_updates import FirmwareUpdate
    from axis.application.storage import DeviceRegistry
    from axis.web.cache import DeviceViewCache
    from axis.web.server.connections import _Clients
    from axis.web.server.coordination import _DeviceReadCoordinator

LOGGER = logging.getLogger(__name__)


class _FirmwareJobs:
    """Carry out reviewed updates, with no other change running on the device."""

    def __init__(
        self,
        registry: DeviceRegistry,
        cache: DeviceViewCache,
        reads: _DeviceReadCoordinator,
        clients: _Clients,
    ) -> None:
        """Use the server's saved devices, views, reads, and connected browsers."""
        self._registry = registry
        self._cache = cache
        self._reads = reads
        self._clients = clients

    async def recheck(self, job: FirmwareUpdate) -> None:
        """Verify an update again without uploading anything."""
        await self._reads.mutate(
            job.record.serial, lambda: self._verify(job), exclusive=True
        )

    async def execute(self, job: FirmwareUpdate) -> None:
        """Upload the reviewed image and verify the version the device then reports."""
        folder = self._registry.web_firmware_folder()
        if folder is None:
            msg = "No firmware folder is configured."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await self._reads.mutate(
            job.record.serial, lambda: self._upgrade(job, folder), exclusive=True
        )

    async def _upgrade(self, job: FirmwareUpdate, folder: str) -> None:
        try:
            with TemporaryFile() as snapshot:
                image = await asyncio.to_thread(
                    _snapshot_firmware,
                    folder,
                    job.image.filename,
                    job.image.digest,
                    snapshot,
                )
                current = self._registry.resolve(job.record.serial)
                if (
                    current != job.record
                    or self._registry.web_firmware_folder() != folder
                ):
                    msg = (
                        "Device or firmware settings changed. Review the update again."
                    )
                    raise OperationError(msg, kind=ErrorKind.CONFLICT)
                installed = job.previous.get("active_firmware_version")
                if (
                    isinstance(installed, str)
                    and compare_version(image.version, installed) == "not_newer"
                ):
                    msg = "Selected firmware is not newer than the reviewed installed version."
                    raise OperationError(msg, kind=ErrorKind.CONFLICT)
                await asyncio.to_thread(
                    self._cache.invalidate_device, job.record.serial
                )
                job.update("uploading")
                try:
                    async with asyncio.timeout(APPLICATION_UPLOAD_TIMEOUT):
                        await operations.upgrade_firmware(
                            job.record,
                            snapshot,
                            job.previous,
                            confirmed=True,
                            reviewed_image=image,
                        )
                except TimeoutError:
                    job.message = "Upload response timed out."
                except OperationError as exc:
                    if not exc.outcome_unknown:
                        raise
                    job.message = str(exc)
                job.upload_message = job.message
                await self._verify(job)
        except (StorageError, FirmwareCatalogError, OSError) as exc:
            msg = f"Cannot prepare the update: {exc}"
            raise OperationError(msg, kind=ErrorKind.VALIDATION) from None

    async def _verify(self, job: FirmwareUpdate) -> None:
        """Wait for the device to report its version, and save what it reports."""
        serial = job.record.serial
        if self._registry.resolve(serial) != job.record:
            msg = (
                "Device settings changed. Restore the reviewed target before verifying."
            )
            raise OperationError(msg, kind=ErrorKind.CONFLICT, outcome_unknown=True)
        health = await verify_update(job)
        try:
            await asyncio.to_thread(
                self._cache.write_view,
                serial,
                "health",
                operations.normalize_payload(health),
                datetime.now(UTC).timestamp() * 1000,
            )
        except StorageError:
            job.message += " Saved device information may not survive a server restart."
            LOGGER.warning("Could not cache verified firmware for %s.", serial)
        await self._clients.notify_identity()
