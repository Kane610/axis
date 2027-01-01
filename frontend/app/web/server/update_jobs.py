"""Carry out the updates that wait in the server's queue."""

from abc import ABC, abstractmethod
import asyncio
from datetime import UTC, datetime
import logging
from tempfile import TemporaryFile
from typing import TYPE_CHECKING, Any, ClassVar

from app.application import operations
from app.application.application_updates import (
    ApplicationUpdate,
    carry_out_update,
    check_update,
)
from app.application.errors import ErrorKind, OperationError, StorageError
from app.application.firmware_catalog import FirmwareCatalogError, compare_version
from app.application.firmware_updates import FirmwareUpdate, verify_update
from app.application.update_queue import UpdateJob
from app.web.server.catalogs import _snapshot_firmware
from app.web.server.uploads import APPLICATION_UPLOAD_TIMEOUT

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from app.application.storage import DeviceRegistry
    from app.web.cache import DeviceViewCache
    from app.web.server.connections import _Clients
    from app.web.server.coordination import _DeviceReadCoordinator

LOGGER = logging.getLogger(__name__)


class _Updater[JobT: UpdateJob](ABC):
    """Carry out one kind of update, with no other change running on the device."""

    folder_name: ClassVar[str]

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

    @abstractmethod
    def _folder(self) -> str | None:
        """Return the folder with the reviewed files."""

    @abstractmethod
    async def _update(self, job: JobT, folder: str) -> None:
        """Send the reviewed file once, then check and save the result."""

    @abstractmethod
    async def _verify(self, job: JobT) -> None:
        """Check and save the result without sending anything."""

    async def execute(self, job: JobT) -> None:
        """Carry out an update whose turn has come."""
        folder = self._folder()
        if folder is None:
            msg = f"No {self.folder_name} folder is configured."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await self._alone(job, lambda: self._update(job, folder))

    async def recheck(self, job: JobT) -> None:
        """Check an update again whose outcome is unknown."""
        await self._alone(job, lambda: self._verify(job))

    async def _alone(self, job: JobT, work: Callable[[], Awaitable[None]]) -> None:
        """Do the work unless the device is being changed by something else."""
        await self._reads.mutate(job.record.serial, work, exclusive=True)

    def _require_reviewed(self, job: JobT, folder: str) -> None:
        """Stop an update that was reviewed with other settings."""
        if (
            self._registry.resolve(job.record.serial) != job.record
            or self._folder() != folder
        ):
            msg = (
                f"Device or {self.folder_name} settings changed. "
                "Review the update again."
            )
            raise OperationError(msg, kind=ErrorKind.CONFLICT)

    def _require_same_target(self, job: JobT) -> None:
        """Refuse to check another device than the one that was updated."""
        if self._registry.resolve(job.record.serial) != job.record:
            msg = (
                "Device settings changed. Restore the reviewed target before verifying."
            )
            raise OperationError(msg, kind=ErrorKind.CONFLICT, outcome_unknown=True)

    async def _save(self, job: JobT, view: str, result: object) -> None:
        """Save what the device reported, and say so if that was not possible."""
        try:
            await asyncio.to_thread(
                self._cache.write_view,
                job.record.serial,
                view,
                result,
                datetime.now(UTC).timestamp() * 1000,
            )
        except StorageError:
            job.message += " Saved device information may not survive a server restart."
            LOGGER.warning("Could not save %s of %s.", view, job.record.serial)


class _FirmwareUpdater(_Updater[FirmwareUpdate]):
    """Upload an image, and wait until the device has started with it."""

    folder_name = "firmware"

    def _folder(self) -> str | None:
        return self._registry.web_firmware_folder()

    async def _update(self, job: FirmwareUpdate, folder: str) -> None:
        try:
            with TemporaryFile() as snapshot:
                image = await asyncio.to_thread(
                    _snapshot_firmware,
                    folder,
                    job.image.filename,
                    job.image.digest,
                    snapshot,
                )
                self._require_reviewed(job, folder)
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
        self._require_same_target(job)
        health = await verify_update(job)
        await self._save(job, "health", operations.normalize_payload(health))
        await self._clients.notify_identity()


class _ApplicationUpdater(_Updater[ApplicationUpdate]):
    """Install a package over an application, and read what the device then has."""

    folder_name = "ACAP"

    def _folder(self) -> str | None:
        return self._registry.web_acap_folder()

    async def _alone(
        self, job: ApplicationUpdate, work: Callable[[], Awaitable[None]]
    ) -> None:
        try:
            await super()._alone(job, work)
        finally:
            # A browser may show the applications as they were before this.
            await self._clients.notify_device(job.record.serial)

    async def _update(self, job: ApplicationUpdate, folder: str) -> None:
        try:
            applications = await carry_out_update(
                job, folder, before_sending=lambda: self._require_reviewed(job, folder)
            )
        except StorageError as exc:
            msg = f"Cannot prepare the update: {exc}"
            raise OperationError(msg, kind=ErrorKind.VALIDATION) from None
        await self._save(job, "applications", applications)

    async def _verify(self, job: ApplicationUpdate) -> None:
        self._require_same_target(job)
        applications = await check_update(job, finished=True)
        await self._save(job, "applications", applications)


def _updaters(
    registry: DeviceRegistry,
    cache: DeviceViewCache,
    reads: _DeviceReadCoordinator,
    clients: _Clients,
) -> dict[str, _Updater[Any]]:
    """Return what carries out each kind of update."""
    return {
        FirmwareUpdate.kind: _FirmwareUpdater(registry, cache, reads, clients),
        ApplicationUpdate.kind: _ApplicationUpdater(registry, cache, reads, clients),
    }
