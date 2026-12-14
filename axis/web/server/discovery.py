"""Discover devices on the local network at startup and on request."""

import asyncio
from datetime import UTC, datetime
import logging
from typing import TYPE_CHECKING, Any

from axis.application.discovery import DiscoveredDevice, discover_axis_devices
from axis.application.errors import ErrorKind, OperationError
from axis.web.network import network_interfaces

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from axis.application.storage import DeviceRegistry


LOGGER = logging.getLogger(__name__)
STARTUP_DISCOVERY_MAX_AGE = 15.0


class _StartupDiscovery:
    """Share the initial scan with authenticated pages without sharing their sessions."""

    def __init__(self, registry: DeviceRegistry) -> None:
        self.started = datetime.now(UTC)
        self.started_at = asyncio.get_running_loop().time()
        self.selected = registry.web_discovery_interfaces()
        self.entries: dict[str, DiscoveredDevice] = {}
        self.warning = ""
        self.subscribers: set[asyncio.Queue[DiscoveredDevice | str | None]] = set()
        self.task = asyncio.create_task(
            _web_discovery(self.selected, self.publish, self.publish_warning)
        )
        self.task.add_done_callback(self.finished)

    async def publish(self, entry: DiscoveredDevice) -> None:
        self.entries[entry["host"]] = entry
        for subscriber in self.subscribers:
            subscriber.put_nowait(entry)

    async def publish_warning(self, warning: str) -> None:
        self.warning = warning
        for subscriber in self.subscribers:
            subscriber.put_nowait(warning)

    def finished(self, task: asyncio.Task[list[DiscoveredDevice]]) -> None:
        if not task.cancelled() and task.exception() is not None:
            LOGGER.warning("Startup device discovery failed.")
        for subscriber in self.subscribers:
            subscriber.put_nowait(None)

    def fresh(self) -> bool:
        return (
            not self.task.done()
            or asyncio.get_running_loop().time() - self.started_at
            <= STARTUP_DISCOVERY_MAX_AGE
        )

    async def results(
        self,
        publish: Callable[[DiscoveredDevice], Awaitable[None]],
        warn: Callable[[str], Awaitable[None]],
    ) -> list[DiscoveredDevice]:
        queue: asyncio.Queue[DiscoveredDevice | str | None] = asyncio.Queue()
        self.subscribers.add(queue)
        try:
            if self.warning:
                await warn(self.warning)
            for entry in list(self.entries.values()):
                await publish(entry)
            if not self.task.done():
                while (queued := await queue.get()) is not None:
                    if isinstance(queued, str):
                        await warn(queued)
                    else:
                        await publish(queued)
            return await asyncio.shield(self.task)
        finally:
            self.subscribers.discard(queue)


def _initial_scan_for_request(
    startup: _StartupDiscovery | None,
    first: bool,
    message: dict[str, Any],
) -> _StartupDiscovery | None:
    if (
        first
        and message.get("type") == "devices/discover"
        and startup is not None
        and startup.fresh()
    ):
        return startup
    return None


async def _web_discovery(
    selected: list[str] | None,
    publish: Callable[[DiscoveredDevice], Awaitable[None]] | None,
    warn: Callable[[str], Awaitable[None]],
) -> list[DiscoveredDevice]:
    if selected is None:
        return (
            await discover_axis_devices(on_device=publish)
            if publish is not None
            else await discover_axis_devices()
        )
    available = {item.name: item for item in network_interfaces()}
    addresses = [
        address
        for name in selected
        if name in available and available[name].available
        for address in available[name].addresses
    ]
    unavailable = [
        name
        for name in selected
        if name not in available or not available[name].available
    ]
    if unavailable:
        warning = "Selected interfaces are down or unavailable: " + ", ".join(
            unavailable
        )
        LOGGER.warning("%s", warning)
        await warn(warning)
    if not addresses:
        msg = "No selected network interface is up with an IPv4 address."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    return await discover_axis_devices(interfaces=addresses, on_device=publish)
