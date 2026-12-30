"""List every WebSocket command, and answer those about the server and its devices.

To add a command, write its handler and add one entry to the table it belongs
to: ``DEVICE_COMMANDS`` for reading or changing one saved device,
``CATALOG_COMMANDS`` for firmware images and ACAP packages,
``UPDATE_COMMANDS`` for the batch of updates the server carries out, or
``SERVER_COMMANDS`` here for everything else.
"""

import asyncio
from dataclasses import asdict
from datetime import UTC, datetime
from typing import TYPE_CHECKING

from app.application import operations
from app.application.diagnostics import device_address
from app.application.errors import StorageError
from app.application.records import DiscoverySnapshot
from app.web.server.catalog_commands import CATALOG_COMMANDS
from app.web.server.coordination import _WebResult
from app.web.server.device_commands import DEVICE_COMMANDS
from app.web.server.devices import _configure_saved, _connect_discovered
from app.web.server.discovery import _web_discovery
from app.web.server.settings import _browse_folders, _configure_server
from app.web.server.state import _Command
from app.web.server.update_commands import UPDATE_COMMANDS

if TYPE_CHECKING:
    from app.application.discovery import DiscoveredDevice
    from app.web.server.state import _Request

CHECK_CONNECTION_SETTINGS = (
    "Cannot reach the device. Check the address, port, protocol, "
    "and certificate settings."
)


async def _execute(request: _Request) -> object:
    """Run one command and return its result."""
    return await _find_command(request.message.get("type")).run(request)


def _find_command(name: object) -> _Command:
    """Return the command with this name, or one that rejects the request."""
    return COMMANDS.get(name, UNKNOWN) if isinstance(name, str) else UNKNOWN


async def _reject(request: _Request) -> object:
    raise ValueError


async def _list_devices(request: _Request) -> object:
    """List saved devices, and forget saved views of devices that are gone."""
    server = request.server
    records = server.registry.load()
    result = [
        operations.normalize_payload(record.summary()) for record in records.values()
    ]
    try:
        await server.reads.retain_devices(set(records))
        await asyncio.to_thread(server.cache.retain_devices, set(records))
    except StorageError as err:
        return _WebResult(
            result,
            f"Saved view data may remain for removed devices: {err}",
        )
    return result


async def _discover_devices(request: _Request) -> object:
    """Search the local network, sending each device found if asked to stream."""
    message, startup = request.message, request.startup
    request.discovered.clear()
    selected = request.server.registry.web_discovery_interfaces()
    if startup is not None and startup.selected != selected:
        startup = None
    started = startup.started if startup is not None else datetime.now(UTC)

    async def publish(entry: DiscoveredDevice) -> None:
        if message.get("stream") is True:
            await request.socket.send_json(
                {"id": message["id"], "type": "discovery/device", "device": entry}
            )

    async def warn(warning: str) -> None:
        if message.get("stream") is True:
            await request.socket.send_json(
                {
                    "id": message["id"],
                    "type": "discovery/warning",
                    "message": warning,
                }
            )

    if startup is not None:
        results = await startup.results(publish, warn)
    else:
        results = await _web_discovery(
            selected,
            publish if message.get("stream") is True else None,
            warn,
        )
    snapshots = {
        entry["host"]: DiscoverySnapshot(
            host=entry["host"],
            last_seen=started,
            macaddress=entry["macaddress"],
            name=entry["name"],
        )
        for entry in results
    }
    request.discovered.clear()
    request.discovered.update(snapshots)
    return results


async def _save_discovered(request: _Request) -> object:
    """Save a discovered device, or only test its connection."""
    return await _connect_discovered(
        request.server.registry, request.message, request.discovered
    )


async def _saved_settings(request: _Request) -> object:
    """Show a saved device's settings, or only test a changed connection."""
    return await _configure_saved(request.server.registry, request.message)


async def _change_saved_settings(request: _Request) -> object:
    """Change a saved device, and drop its views if it now connects elsewhere."""
    server = request.server
    result = await _configure_saved(server.registry, request.message)
    if isinstance(result, dict) and result.get("connection_changed") is True:
        serial = result["device"]["serial"]
        await server.reads.invalidate(serial)
        try:
            await asyncio.to_thread(server.cache.invalidate_device, serial)
        except StorageError as err:
            return _WebResult(
                result,
                f"Saved view data may remain after the connection changed: {err}",
            )
    return result


async def _server_settings(request: _Request) -> object:
    return _configure_server(request.server.registry, request.message)


async def _browse_server_folders(request: _Request) -> object:
    return await asyncio.to_thread(_browse_folders, request.message.get("path"))


async def _clear_cache(request: _Request) -> object:
    """Remove all saved views, and stop work that would save new ones."""
    server = request.server
    if request.message.get("confirmed") is not True:
        raise ValueError
    server.startup_cancel.set()
    server.startup_errors.clear()

    async def clear() -> None:
        await server.application_checks.stop()
        await server.firmware_online.clear()
        await asyncio.to_thread(server.cache.clear)

    await server.reads.clear(clear)
    return None


def _requests_address(request: _Request) -> str:
    """Name the address the requested device's requests are recorded under."""
    config = request.device().config
    port = config.port or (443 if config.web_proto == "https" else 80)
    return device_address(config.host, port)


async def _device_requests(request: _Request) -> object:
    """List the latest requests sent to a saved device, oldest first."""
    address = _requests_address(request)
    return [entry.public() for entry in request.server.request_log.read(address)]


async def _clear_device_requests(request: _Request) -> object:
    """Forget the requests recorded for a saved device."""
    request.server.request_log.clear(_requests_address(request))
    return None


async def _interface_methods(request: _Request) -> object:
    """Describe the methods that can be called, without contacting a device."""
    interface = request.message.get("interface")
    if not isinstance(interface, str):
        raise ValueError
    return [
        asdict(method) for method in operations.interface_methods(interface).values()
    ]


UNKNOWN = _Command(_reject)

SERVER_COMMANDS = {
    "device/configure": _Command(
        _change_saved_settings, connection_message=CHECK_CONNECTION_SETTINGS
    ),
    "device/requests": _Command(_device_requests),
    "device/requests-clear": _Command(_clear_device_requests),
    "device/settings": _Command(_saved_settings),
    "device/test-connection": _Command(
        _saved_settings, connection_message=CHECK_CONNECTION_SETTINGS
    ),
    "devices/discover": _Command(
        _discover_devices,
        "Device discovery timed out. Try again.",
        failure_message=(
            "Device discovery failed. Check this computer's local network access "
            "and try again."
        ),
    ),
    "devices/list": _Command(_list_devices),
    "devices/save": _Command(
        _save_discovered, connection_message=CHECK_CONNECTION_SETTINGS
    ),
    "devices/test-connection": _Command(
        _save_discovered, connection_message=CHECK_CONNECTION_SETTINGS
    ),
    "interface/methods": _Command(_interface_methods),
    "server/browse-folders": _Command(
        _browse_server_folders, "Browsing the folder timed out. Try again."
    ),
    "server/cache-clear": _Command(_clear_cache),
    "server/configure": _Command(_server_settings, connection_message=None),
    "server/settings": _Command(_server_settings, connection_message=None),
}

COMMANDS = {
    **CATALOG_COMMANDS,
    **DEVICE_COMMANDS,
    **SERVER_COMMANDS,
    **UPDATE_COMMANDS,
}
