"""Adapt public firmware checks to saved-device views and the local server lifecycle."""

import asyncio
from dataclasses import dataclass
from datetime import UTC, datetime
import logging
from pathlib import Path
from typing import TYPE_CHECKING, Any

import aiohttp

from app.application.errors import OperationError, StorageError
from app.application.firmware_catalog import compare_version
from app.application.firmware_download import download_firmware
from app.application.firmware_online import (
    DAY,
    OnlineFirmware,
    PublishedFirmware,
    model_key,
)

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from app.application.storage import DeviceRegistry
    from app.web.cache import DeviceViewCache

LOGGER = logging.getLogger(__name__)
_UNREADABLE = "The firmware repository could not be read. Try again later."


@dataclass
class _Download:
    version: str
    folder: str
    stage: str = "queued"
    filename: str = ""
    received: int = 0
    total: int | None = None
    error: str = ""
    task: asyncio.Task[None] | None = None

    def public(self) -> dict[str, object]:
        return {
            "version": self.version,
            "stage": self.stage,
            "filename": self.filename,
            "received": self.received,
            "total": self.total,
            "error": self.error,
        }


class OnlineFirmwareChecks:
    """Run browser-independent checks and persist credential-free results."""

    def __init__(
        self,
        registry: DeviceRegistry,
        cache: DeviceViewCache,
        refresh_catalog: Callable[[], Awaitable[object]] | None = None,
    ) -> None:
        """Bind checks to this registry and its owner-only view cache."""
        self.registry = registry
        self.cache = cache
        self.refresh_catalog = refresh_catalog
        self.service = OnlineFirmware()
        self.pending: set[str] = set()
        self.task: asyncio.Task[None] | None = None
        self.error = ""
        self.downloads: dict[str, _Download] = {}
        self._download_limit = asyncio.Semaphore(2)

    async def read(self) -> dict[str, Any]:
        """Combine last-known identity and online results without contacting devices."""
        # Decide before reading the cache: a check that finishes during the read
        # would otherwise report "not checking" alongside results it has not seen.
        checking = bool(self.task and not self.task.done())
        cached = await asyncio.to_thread(self.cache.read)
        folder = self.registry.web_firmware_folder()
        devices = {}
        for record in self.registry.load().values():
            views = cached["devices"].get(record.serial, {})
            identity = views.get("identity", {}).get("data", {})
            model = (
                identity.get("model")
                or record.model
                or (record.discovery.model if record.discovery else "")
            )
            installed = identity.get("firmware_version") or (
                record.discovery.firmware if record.discovery else ""
            )
            key = model_key(model)
            saved = views.get("firmware_online", {}).get("data")
            if saved and model_key(saved["model"]) == key:
                previous = self.service.results.get(key)
                if previous is None or (saved["attempted_at"] or 0) > (
                    previous.attempted_at or 0
                ):
                    self.service.results[key] = PublishedFirmware(**saved)
            result = self.service.results.get(key, PublishedFirmware(model))
            download = self.downloads.get(key)
            devices[record.serial] = {
                **result.public(),
                "model": model,
                "installed": installed,
                "comparison": compare_version(result.version, installed),
                "download": (
                    download.public()
                    if download and download.folder == folder
                    else None
                ),
            }
        return {
            "devices": devices,
            "checking": checking,
            "error": self.error,
            "folder": folder,
        }

    async def start_download(self, device: str, version: str) -> dict[str, Any]:
        """Download one listed release in the background, sharing identical model jobs.

        Any release in the model's published listing can be downloaded, older
        ones included; the checked latest release needs no new listing read.
        """
        snapshot = await self.read()
        record = self.registry.resolve(device)
        selected = snapshot["devices"][record.serial]
        folder = snapshot["folder"]
        if not folder:
            msg = "Configure a firmware folder in Server settings before downloading."
            raise ValueError(msg)
        key = model_key(selected["model"])
        previous = self.downloads.get(key)
        if previous and previous.task and not previous.task.done():
            if previous.version != version or previous.folder != folder:
                msg = "A firmware download is already running for this model."
                raise ValueError(msg)
            return await self.read()
        if (
            previous
            and previous.version == version
            and previous.folder == folder
            and previous.stage == "downloaded"
            and (Path(folder) / previous.filename).is_file()
        ):
            return snapshot
        job = _Download(version, folder)
        self.downloads[key] = job
        release = self.service.results.get(key)
        if release is None or not release.url or release.version != version:
            try:
                release = await self.service.release(selected["model"], version)
            except ValueError as exc:
                # Shown as a retryable failure: the wire hides ValueError text.
                job.stage, job.error = "failed", str(exc)
                return await self.read()

        async def run() -> None:
            try:
                async with self._download_limit:
                    job.stage = "downloading"
                    cached = await asyncio.to_thread(self.cache.read)
                    identity = (
                        cached["devices"]
                        .get(record.serial, {})
                        .get("identity", {})
                        .get("data", {})
                    )

                    def validate() -> None:
                        current = self.registry.resolve(record.serial)
                        identity = (
                            self.cache.read()["devices"]
                            .get(record.serial, {})
                            .get("identity", {})
                            .get("data", {})
                        )
                        current_model = (
                            identity.get("model")
                            or current.model
                            or (current.discovery.model if current.discovery else "")
                        )
                        if (
                            current.config != record.config
                            or current.model != record.model
                            or model_key(current_model) != key
                            or self.registry.web_firmware_folder() != folder
                        ):
                            msg = "Device registration or firmware folder changed during the download."
                            raise ValueError(msg)

                    def progress(received: int, total: int | None) -> None:
                        job.received, job.total = received, total

                    image = await download_firmware(
                        release,
                        folder,
                        identity.get("hardware_id", ""),
                        progress,
                        validate,
                    )
                    job.filename = image.filename
                    if self.refresh_catalog is not None:
                        await self.refresh_catalog()
                    job.stage = "downloaded"
            except (
                aiohttp.ClientError,
                TimeoutError,
                OSError,
                ValueError,
                StorageError,
                OperationError,
            ) as exc:
                job.stage = "downloaded" if job.filename else "failed"
                job.error = (
                    "Firmware saved, but the local catalog could not be refreshed."
                    if job.filename
                    else "A firmware file with this name already exists; it was not replaced."
                    if isinstance(exc, FileExistsError)
                    else str(exc)
                    if isinstance(exc, (ValueError, StorageError))
                    else "Firmware download failed. Check the repository and firmware folder."
                )
                LOGGER.warning("Firmware download failed: %s", job.error)

        job.task = asyncio.create_task(run())
        return await self.read()

    async def _model(self, device: str) -> tuple[str, str]:
        record = self.registry.resolve(device)
        return record.serial, (await self.read())["devices"][record.serial]["model"]

    async def releases(self, device: str) -> dict[str, Any]:
        """List the published releases for a device's model, newest first.

        Repository failures are reported in ``error`` with an empty list.
        """
        serial, model = await self._model(device)
        result: dict[str, Any] = {
            "device": serial,
            "model": model,
            "url": "",
            "releases": [],
            "error": "",
        }
        try:
            result["releases"] = [
                release.public() for release in await self.service.releases(model)
            ]
            result["url"] = await self.service.folder(model)
        except ValueError as exc:
            result["error"] = str(exc)
        except aiohttp.ClientError, TimeoutError, UnicodeError:
            result["error"] = _UNREADABLE
        return result

    async def release_files(self, device: str, version: str) -> dict[str, Any]:
        """List one release's files for a device's model, marking its image."""
        serial, model = await self._model(device)
        result: dict[str, Any] = {
            "device": serial,
            "version": version,
            "files": [],
            "error": "",
        }
        try:
            result["files"] = [
                file.public()
                for file in await self.service.release_files(model, version)
            ]
        except ValueError as exc:
            result["error"] = str(exc)
        except aiohttp.ClientError, TimeoutError, UnicodeError:
            result["error"] = _UNREADABLE
        return result

    async def start(self, device: str | None = None) -> dict[str, Any]:
        """Queue selected or all registered models without tying work to a socket."""
        snapshot = await self.read()
        serials = (
            [self.registry.resolve(device).serial]
            if device is not None
            else snapshot["devices"]
        )
        self.pending.update(serials)
        self.error = ""
        if self.task is None or self.task.done():
            self.task = asyncio.create_task(self._check())
        return {**snapshot, "checking": True, "error": ""}

    async def _check(self) -> None:
        try:
            while self.pending:
                serials, self.pending = self.pending, set()
                snapshot = await self.read()
                models = {
                    snapshot["devices"][serial]["model"]
                    for serial in serials
                    if serial in snapshot["devices"]
                }
                for model in sorted(models):
                    result = await self.service.check(model)
                    if result.error:
                        LOGGER.warning("Online firmware check: %s", result.error)
                    # Save against current registrations, not a stale request snapshot.
                    current = await self.read()
                    for serial, device in current["devices"].items():
                        if model_key(device["model"]) == model_key(model):
                            await asyncio.to_thread(
                                self.cache.write_view,
                                serial,
                                "firmware_online",
                                result.public(),
                                datetime.now(UTC).timestamp(),
                            )
        except StorageError as exc:
            self.error = str(exc)
            LOGGER.warning("Online firmware results could not be saved: %s", exc)

    async def run(self) -> None:
        """Check stale models daily when enabled, backing off on failed attempts."""
        while True:
            try:
                if self.registry.web_firmware_daily():
                    snapshot = await self.read()
                    now = datetime.now(UTC).timestamp()
                    for serial, device in snapshot["devices"].items():
                        stamp = device["attempted_at"]
                        if stamp is None or now - stamp >= DAY:
                            await self.start(serial)
            except StorageError as exc:
                self.error = str(exc)
                LOGGER.warning("Daily firmware checks could not read settings: %s", exc)
            await asyncio.sleep(60)

    async def clear(self) -> None:
        """Stop pending reads before clearing saved online results."""
        if self.task is not None:
            self.task.cancel()
            await asyncio.gather(self.task, return_exceptions=True)
        tasks = [job.task for job in self.downloads.values() if job.task is not None]
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
        self.downloads.clear()
        self.pending.clear()
        self.service.results.clear()
        self.error = ""
