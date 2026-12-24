"""Hold what the web server shares between commands and what one command needs."""

from dataclasses import dataclass, field
from typing import TYPE_CHECKING, Any

from app.application.diagnostics import RequestLog

if TYPE_CHECKING:
    import asyncio
    from collections.abc import Awaitable, Callable

    from aiohttp import web

    from app.application.firmware_updates import FirmwareUpdate
    from app.application.records import DeviceRecord, DiscoverySnapshot
    from app.application.storage import DeviceRegistry
    from app.application.update_queue import UpdateQueue
    from app.web.cache import DeviceViewCache
    from app.web.firmware_online import OnlineFirmwareChecks
    from app.web.server.application_checks import _ApplicationChecks
    from app.web.server.catalogs import _AcapCatalog, _FirmwareCatalog
    from app.web.server.coordination import _DeviceReadCoordinator
    from app.web.server.discovery import _StartupDiscovery

DEVICE_TIMED_OUT = (
    "The device did not respond in time. Check its connection and try again."
)
DEVICE_UNREACHABLE = (
    "Cannot reach the device. Check that it is powered on, that this "
    "computer can reach its network, and that its saved address and port are correct."
)


@dataclass(frozen=True, slots=True, kw_only=True)
class _ServerState:
    """Share one set of saved devices, caches, and services between connections.

    ``startup_errors`` maps a device serial to the reason its information could
    not be refreshed when the server started. Setting ``startup_cancel`` stops
    that refresh. ``request_log`` keeps the latest requests sent to each device,
    by commands and by the work the server starts on its own.
    """

    application_checks: _ApplicationChecks
    cache: DeviceViewCache
    catalog: _AcapCatalog
    firmware_catalog: _FirmwareCatalog
    firmware_online: OnlineFirmwareChecks
    reads: _DeviceReadCoordinator
    registry: DeviceRegistry
    startup_cancel: asyncio.Event
    startup_errors: dict[str, str]
    updates: UpdateQueue[FirmwareUpdate]
    request_log: RequestLog = field(default_factory=RequestLog)


@dataclass(frozen=True, slots=True)
class _Request:
    """One command together with the connection that sent it.

    ``discovered`` belongs to the connection: it holds the devices its last
    search found, so that one of them can be saved. ``startup`` is the search
    made when the server started, if this command may answer from it.
    """

    server: _ServerState
    socket: web.WebSocketResponse
    message: dict[str, Any]
    discovered: dict[str, DiscoverySnapshot] = field(default_factory=dict)
    startup: _StartupDiscovery | None = None

    def device(self) -> DeviceRecord:
        """Return the saved device that the command names."""
        identifier = self.message.get("device")
        if not isinstance(identifier, str) or not identifier:
            raise ValueError
        return self.server.registry.resolve(identifier)


@dataclass(frozen=True, slots=True)
class _Command:
    """What one command runs, and what it tells the user when that fails.

    ``timeout_message`` is shown when the command runs out of time. A command
    that changes something must say there that the change may have happened.
    ``connection_message`` is shown when the device cannot be reached; None
    keeps the text of the failed operation. ``failure_message`` replaces the
    text of every failure except invalid input and an unknown outcome.
    """

    run: Callable[[_Request], Awaitable[object]]
    timeout_message: str = DEVICE_TIMED_OUT
    connection_message: str | None = DEVICE_UNREACHABLE
    failure_message: str | None = None
