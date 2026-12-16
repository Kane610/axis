"""Hold what the web server shares between commands and what one command needs."""

from dataclasses import dataclass, field
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    import asyncio

    from aiohttp import web

    from axis.application.firmware_updates import FirmwareUpdates
    from axis.application.records import DiscoverySnapshot
    from axis.application.storage import DeviceRegistry
    from axis.web.cache import DeviceViewCache
    from axis.web.firmware_online import OnlineFirmwareChecks
    from axis.web.server.catalogs import _AcapCatalog, _FirmwareCatalog
    from axis.web.server.coordination import _DeviceReadCoordinator
    from axis.web.server.discovery import _StartupDiscovery


@dataclass(frozen=True, slots=True, kw_only=True)
class _ServerState:
    """Share one set of saved devices, caches, and services between connections.

    ``startup_errors`` maps a device serial to the reason its information could
    not be refreshed when the server started. Setting ``startup_cancel`` stops
    that refresh.
    """

    cache: DeviceViewCache
    catalog: _AcapCatalog
    firmware_catalog: _FirmwareCatalog
    firmware_online: OnlineFirmwareChecks
    firmware_updates: FirmwareUpdates
    reads: _DeviceReadCoordinator
    registry: DeviceRegistry
    startup_cancel: asyncio.Event
    startup_errors: dict[str, str]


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
