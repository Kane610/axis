"""Adapt public firmware checks to saved-device views and the local server lifecycle."""

import asyncio
from datetime import UTC, datetime
import logging
from typing import TYPE_CHECKING, Any

from axis.application.errors import StorageError
from axis.application.firmware_catalog import compare_version
from axis.application.firmware_online import (
    DAY,
    OnlineFirmware,
    PublishedFirmware,
    model_key,
)

if TYPE_CHECKING:
    from axis.application.storage import DeviceRegistry
    from axis.web.cache import DeviceViewCache

LOGGER = logging.getLogger(__name__)


class OnlineFirmwareChecks:
    """Run browser-independent checks and persist credential-free results."""

    def __init__(self, registry: DeviceRegistry, cache: DeviceViewCache) -> None:
        """Bind checks to this registry and its owner-only view cache."""
        self.registry = registry
        self.cache = cache
        self.service = OnlineFirmware()
        self.pending: set[str] = set()
        self.task: asyncio.Task[None] | None = None
        self.error = ""

    async def read(self) -> dict[str, Any]:
        """Combine last-known identity and online results without contacting devices."""
        cached = await asyncio.to_thread(self.cache.read)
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
            devices[record.serial] = {
                **result.public(),
                "model": model,
                "installed": installed,
                "comparison": compare_version(result.version, installed),
            }
        return {
            "devices": devices,
            "checking": bool(self.task and not self.task.done()),
            "error": self.error,
        }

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
        self.pending.clear()
        self.service.results.clear()
        self.error = ""
