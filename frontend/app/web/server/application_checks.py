"""List the applications on all saved devices, and read them again when asked.

The list comes from what the server last saved about each device, so it also
shows what somebody read by opening one device. Only the reasons why a device
could not be read are kept here, in memory.
"""

import asyncio
from dataclasses import dataclass
import logging
from typing import TYPE_CHECKING, Any

from app.application.acap_catalog import Package
from app.application.application_overview import (
    DeviceApplications,
    compare_applications,
    newest_packages,
)
from app.application.concurrency import for_each
from app.application.errors import ErrorKind, OperationError, StorageError
from app.web.server.device_commands import _refresh_identity, _refresh_view
from app.web.server.errors import device_error_text
from app.web.server.state import DEVICE_TIMED_OUT
from app.web.server.view_cache import _now_milliseconds, _saved_identity

if TYPE_CHECKING:
    from app.web.server.state import _ServerState

LOGGER = logging.getLogger(__name__)


@dataclass(frozen=True)
class _Failure:
    """Why a device's applications could not be read, and when that was tried."""

    message: str
    supported: bool
    at: int


class _ApplicationChecks:
    """Read every saved device's applications, whether or not a browser waits."""

    def __init__(self) -> None:
        """Start without reading anything."""
        self._failures: dict[str, _Failure] = {}
        self._task: asyncio.Task[None] | None = None
        self._finish()

    def _finish(self) -> None:
        """Forget what was to be read, as when a check ends or is stopped."""
        self._waiting: list[str] = []
        self._remaining = 0
        self._all = False

    async def read(self, server: _ServerState) -> dict[str, Any]:
        """Compare the saved applications with the package folder.

        No device is contacted. ``remaining`` counts the devices that a check
        in progress has yet to read.
        """
        # Counted before the cache is read: a device that finishes in between
        # would otherwise be reported as read with its old applications.
        remaining = self._remaining
        catalog = await server.catalog.read()
        packages = [Package(**entry) for entry in catalog["packages"]]
        cached = await asyncio.to_thread(server.cache.read)
        installed = []
        devices = {}
        for serial in server.registry.load():
            views = cached["devices"].get(serial, {})
            saved = views.get("applications")
            read_at = saved["refreshed_at"] if saved else None
            if saved:
                identity = _saved_identity(views, serial)
                information = identity.get("device_information") or {}
                installed.append(
                    DeviceApplications(
                        serial,
                        information.get("architecture", ""),
                        identity.get("firmware_version", ""),
                        saved["data"],
                    )
                )
            failure = self._failures.get(serial)
            if failure is not None and failure.at < (read_at or 0):
                failure = None
            devices[serial] = {
                "read_at": read_at,
                "error": failure.message if failure else "",
                "supported": failure is None or failure.supported,
            }
        return {
            "folder": catalog["folder"],
            "error": catalog["error"],
            "remaining": remaining,
            "applications": [
                row.public() for row in compare_applications(installed, packages)
            ],
            "packages": newest_packages(packages),
            "devices": devices,
        }

    async def start(
        self, server: _ServerState, serial: str | None = None
    ) -> dict[str, Any]:
        """Read one device again, or all of them unless that is being done."""
        if serial is not None or not self._all:
            wanted = [serial] if serial is not None else server.registry.load()
            added = [item for item in wanted if item not in self._waiting]
            self._waiting += added
            self._remaining += len(added)
            self._all = self._all or serial is None
            if self._task is None or self._task.done():
                self._task = asyncio.create_task(self._check(server))
        return await self.read(server)

    async def stop(self) -> None:
        """Stop reading, and forget why devices could not be read."""
        if self._task is not None:
            self._task.cancel()
            await asyncio.gather(self._task, return_exceptions=True)
        # A task that never started has not done this itself.
        self._finish()
        self._failures.clear()

    async def _check(self, server: _ServerState) -> None:
        async def read(serial: str) -> None:
            self._failures.pop(serial, None)
            failure = await _read_device(server, serial)
            if failure is not None:
                self._failures[serial] = failure
            self._remaining -= 1

        try:
            if self._all:
                await _scan_folder(server)
            while self._waiting:
                serials, self._waiting = self._waiting, []
                await for_each(serials, read)
        finally:
            self._finish()


async def _scan_folder(server: _ServerState) -> None:
    """Look in the folder now, so that a package that was just added counts."""
    try:
        await server.catalog.scan()
    except (OperationError, StorageError) as exc:
        LOGGER.warning("Could not scan the ACAP folder: %s", exc)


async def _read_device(server: _ServerState, serial: str) -> _Failure | None:
    """Read and save one device's applications, or return why that failed."""
    supported = True
    try:
        await _refresh_identity(server, serial)
        await _refresh_view(server, serial, "device/applications")
    except OperationError as exc:
        supported = exc.kind != ErrorKind.UNSUPPORTED
        message = device_error_text(exc) if supported else str(exc)
    except StorageError as exc:
        message = str(exc)
    except TimeoutError:
        message = DEVICE_TIMED_OUT
    else:
        return None
    return _Failure(message, supported, _now_milliseconds())
