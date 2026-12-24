"""Run the work that starts and stops with the web server."""

import asyncio
import logging
from typing import TYPE_CHECKING, Any

from aiohttp import web

from app.application.diagnostics import record_device_requests
from app.application.errors import ErrorKind, OperationError, StorageError
from app.web.server.commands import _execute
from app.web.server.coordination import _WebResult
from app.web.server.discovery import _StartupDiscovery
from app.web.server.state import _Request

if TYPE_CHECKING:
    from app.web.server.connections import _Clients
    from app.web.server.state import _ServerState

LOGGER = logging.getLogger(__name__)
STARTUP_DEVICE_READ_CONCURRENCY = 4


class _Background:
    """Keep catalogs current, report update progress, and refresh devices at startup."""

    def __init__(
        self,
        state: _ServerState,
        clients: _Clients,
        progress_changed: asyncio.Event,
        *,
        discover: bool,
        refresh_devices: bool,
    ) -> None:
        """Choose the optional startup work without starting anything.

        ``progress_changed`` is set whenever the firmware update queue changes.
        """
        self._state = state
        self._clients = clients
        self._progress_changed = progress_changed
        self._discover = discover
        self._refresh_devices = refresh_devices
        self._online: asyncio.Task[None] | None = None
        self._services: list[asyncio.Task[None]] = []
        self._refresh: asyncio.Task[None] | None = None
        self._discovery: _StartupDiscovery | None = None

    def discovery(self) -> _StartupDiscovery | None:
        """Return the device search made at startup, if there is one."""
        return self._discovery

    async def start(self, _application: web.Application) -> None:
        """Start the lasting work, then the work done once, recording its requests."""
        state = self._state
        with record_device_requests(state.request_log):
            self._start(state)

    def _start(self, state: _ServerState) -> None:
        """Create the startup tasks, which keep the caller's request log."""
        self._services = [
            asyncio.create_task(self._notify_progress()),
            asyncio.create_task(state.catalog.run()),
            asyncio.create_task(state.firmware_catalog.run()),
        ]
        self._online = asyncio.create_task(state.firmware_online.run())
        if self._refresh_devices:
            self._refresh = asyncio.create_task(self._read_saved_devices())
        if self._discover:
            self._discovery = _StartupDiscovery(state.registry)

    async def stop(self, _application: web.Application) -> None:
        """Stop everything, including folder scans and downloads in progress."""
        state = self._state
        await _cancel(self._online)
        await state.firmware_online.clear()
        for task in self._services:
            await _cancel(task)
        await _cancel(state.catalog.pending)
        await _cancel(state.firmware_catalog.pending)
        await _cancel(self._refresh)
        if self._discovery is not None:
            await _cancel(self._discovery.task)

    async def _notify_progress(self) -> None:
        while True:
            await self._progress_changed.wait()
            self._progress_changed.clear()
            await self._clients.notify(
                {
                    "type": "firmware/updates-changed",
                    "result": self._state.firmware_updates.read(),
                },
                "an update notification",
            )

    async def _read_saved_devices(self) -> None:
        """Refresh the saved information of every device, a few at a time."""
        try:
            serials = list(self._state.registry.load())
        except StorageError:
            LOGGER.warning("Could not read registered devices for startup refresh.")
            return
        cancelled = self._state.startup_cancel
        queue = iter(serials)

        async def worker() -> None:
            for serial in queue:
                if cancelled.is_set():
                    return
                await self._read_saved_device(serial)
                if not cancelled.is_set():
                    await self._clients.notify_identity()

        await asyncio.gather(
            *(
                worker()
                for _ in range(min(len(serials), STARTUP_DEVICE_READ_CONCURRENCY))
            )
        )

    async def _read_saved_device(self, serial: str) -> None:
        """Read one device, and remember the failure to show beside its old data."""
        try:
            result = await _execute(
                _Request(
                    self._state,
                    web.WebSocketResponse(),
                    {"type": "device/health", "device": serial},
                )
            )
            if isinstance(result, _WebResult):
                raise StorageError(result.cache_warning)
            if not isinstance(result, dict) or result.get("serial") != serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        except StorageError, OperationError, TimeoutError:
            if not self._state.startup_cancel.is_set():
                self._state.startup_errors[serial] = (
                    "Startup device information refresh failed; showing last saved data."
                )
                LOGGER.warning(
                    "Startup device information refresh failed for %s.", serial
                )


async def _cancel(task: asyncio.Task[Any] | None) -> None:
    """Cancel a task that may be missing or finished, and wait for it to end."""
    if task is not None:
        task.cancel()
        await asyncio.gather(task, return_exceptions=True)
