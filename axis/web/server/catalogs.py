"""Keep the server's ACAP and firmware folder catalogs and file snapshots."""

import asyncio
import logging
import os
import stat
from typing import IO, TYPE_CHECKING, Any

from axis.application.acap_catalog import (
    MAX_PACKAGE_SIZE,
    Package,
    PackageError,
    inspect_package,
    open_package,
    scan_folder,
)
from axis.application.errors import ErrorKind, OperationError, StorageError
from axis.application.firmware_catalog import (
    MAX_IMAGE_SIZE,
    FirmwareCatalogError,
    FirmwareImage,
    FirmwareProduct,
    inspect_image,
    open_image,
    scan_folder as scan_firmware_folder,
)

if TYPE_CHECKING:
    from axis.application.storage import DeviceRegistry

LOGGER = logging.getLogger(__name__)
ACAP_SCAN_INTERVAL = 300


class _AcapCatalog:
    """Keep local package inspection off the event loop."""

    def __init__(self, registry: DeviceRegistry) -> None:
        self.registry = registry
        self.lock = asyncio.Lock()
        self.folder: str | None = None
        self.initialized = False
        self.result: dict[str, Any] = {"packages": [], "errors": [], "error": ""}
        self.pending: asyncio.Task[dict[str, Any]] | None = None

    async def scan(self) -> dict[str, Any]:
        for _ in range(2):
            if self.pending is None or self.pending.done():
                self.pending = asyncio.create_task(self._scan())
            result = await asyncio.shield(self.pending)
            if result["folder"] == self.registry.web_acap_folder():
                return result
        msg = "ACAP folder changed during scanning. Try again."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)

    async def _scan(self) -> dict[str, Any]:
        async with self.lock:
            folder = self.registry.web_acap_folder()
            try:
                result = await asyncio.to_thread(scan_folder, folder)
            except PackageError as exc:
                LOGGER.warning("ACAP catalog scan failed: %s", exc)
                result = {"packages": [], "errors": [], "error": str(exc)}
            else:
                result["error"] = ""
            if self.registry.web_acap_folder() != folder:
                self.initialized = False
            else:
                self.folder = folder
                self.result = result
                self.initialized = True
            return {"folder": folder, **result}

    async def read(self) -> dict[str, Any]:
        if not self.initialized or self.folder != self.registry.web_acap_folder():
            return await self.scan()
        return {"folder": self.folder, **self.result}

    async def run(self) -> None:
        while True:
            try:
                await self.scan()
            except StorageError, OperationError:
                LOGGER.warning("ACAP catalog could not read server settings.")
            await asyncio.sleep(ACAP_SCAN_INTERVAL)


class _FirmwareCatalog:
    """Scan local firmware files without blocking the event loop."""

    def __init__(self, registry: DeviceRegistry) -> None:
        self.registry = registry
        self.folder: str | None = None
        self.initialized = False
        self.result: dict[str, Any] = {"images": [], "errors": [], "error": ""}
        self.pending: asyncio.Task[dict[str, Any]] | None = None

    async def scan(self) -> dict[str, Any]:
        for _ in range(2):
            if self.pending is None or self.pending.done():
                self.pending = asyncio.create_task(self._scan())
            result = await asyncio.shield(self.pending)
            if result["folder"] == self.registry.web_firmware_folder():
                return result
        msg = "Firmware folder changed during scanning. Try again."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)

    async def _scan(self) -> dict[str, Any]:
        folder = self.registry.web_firmware_folder()
        try:
            result = await asyncio.to_thread(scan_firmware_folder, folder)
        except FirmwareCatalogError as exc:
            LOGGER.warning("Firmware catalog scan failed: %s", exc)
            result = {"images": [], "errors": [], "error": str(exc)}
        else:
            result["error"] = ""
        if self.registry.web_firmware_folder() != folder:
            self.initialized = False
        else:
            self.folder = folder
            self.result = result
            self.initialized = True
        return {"folder": folder, **result}

    async def refresh(self) -> dict[str, Any]:
        """Include newly published files even if an older scan is still in flight."""
        if self.pending is not None and not self.pending.done():
            await asyncio.shield(self.pending)
        return await self.scan()

    async def read(self) -> dict[str, Any]:
        if not self.initialized or self.folder != self.registry.web_firmware_folder():
            return await self.scan()
        return {"folder": self.folder, **self.result}

    async def run(self) -> None:
        while True:
            try:
                await self.scan()
            except StorageError, OperationError:
                LOGGER.warning("Firmware catalog could not read server settings.")
            await asyncio.sleep(ACAP_SCAN_INTERVAL)


def _firmware_image(entry: dict[str, Any]) -> FirmwareImage:
    return FirmwareImage(
        filename=entry["filename"],
        digest=entry["digest"],
        size=entry["size"],
        version=entry["version"],
        products=tuple(FirmwareProduct(**product) for product in entry["products"]),
        hardware_ids=tuple(entry["hardware_ids"]),
        upgradeable_from=tuple(entry["upgradeable_from"]),
        source=entry["source"],
    )


def _snapshot_acap(
    folder: str, filename: str, digest: str, snapshot: IO[bytes]
) -> Package:
    """Copy the reviewed package into an immutable private upload snapshot."""
    try:
        with open_package(folder, filename) as source:
            info = os.fstat(source.fileno())
            if (
                not stat.S_ISREG(info.st_mode)
                or not 0 < info.st_size <= MAX_PACKAGE_SIZE
            ):
                msg = "Package must be a non-empty regular file up to 1 GiB."
                raise PackageError(msg)
            size = 0
            while chunk := source.read(262144):
                size += len(chunk)
                if size > MAX_PACKAGE_SIZE:
                    msg = "Package exceeds the 1 GiB size limit."
                    raise PackageError(msg)
                snapshot.write(chunk)
        snapshot.seek(0)
        package = inspect_package(snapshot, filename)
        if package.digest != digest:
            msg = "Package changed. Refresh before updating."
            raise PackageError(msg)
        snapshot.seek(0)
        return package
    except OSError as exc:
        msg = "Cannot read the package; check folder permissions."
        raise PackageError(msg) from exc


def _snapshot_firmware(
    folder: str, filename: str, digest: str, snapshot: IO[bytes]
) -> FirmwareImage:
    """Copy and re-inspect the reviewed image in a private temporary file."""
    try:
        with open_image(folder, filename) as source:
            info = os.fstat(source.fileno())
            if not stat.S_ISREG(info.st_mode) or not 0 < info.st_size <= MAX_IMAGE_SIZE:
                msg = "Firmware must be a non-empty regular file up to 1 GiB."
                raise FirmwareCatalogError(msg)
            size = 0
            while chunk := source.read(262144):
                size += len(chunk)
                if size > MAX_IMAGE_SIZE:
                    msg = "Firmware exceeds the 1 GiB size limit."
                    raise FirmwareCatalogError(msg)
                snapshot.write(chunk)
        snapshot.seek(0)
        image = inspect_image(snapshot, filename)
        if image.digest != digest:
            msg = "Firmware changed. Refresh before upgrading."
            raise FirmwareCatalogError(msg)
        snapshot.seek(0)
        return image
    except OSError as exc:
        msg = "Cannot read the firmware; check folder permissions."
        raise FirmwareCatalogError(msg) from exc
