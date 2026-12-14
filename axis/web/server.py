"""Serve a local web interface for discovering, saving, and reading Axis devices."""

import asyncio
from collections import deque
from dataclasses import dataclass, replace
from datetime import UTC, datetime
from importlib.resources import files
import json
import logging
import os
from pathlib import Path
import re
import secrets
import stat
import sys
from tempfile import TemporaryFile
from threading import Event, Thread
from typing import IO, TYPE_CHECKING, Any
from urllib.parse import unquote
import webbrowser

from aiohttp import WSMsgType, web

from axis.application import operations
from axis.application.acap_catalog import (
    MAX_PACKAGE_SIZE,
    Package,
    PackageError,
    inspect_package,
    open_package,
    scan_folder,
)
from axis.application.discovery import DiscoveredDevice, discover_axis_devices
from axis.application.errors import ErrorKind, OperationError, StorageError
from axis.application.firmware_catalog import (
    MAX_IMAGE_SIZE,
    FirmwareCatalogError,
    FirmwareImage,
    FirmwareProduct,
    compare_version,
    inspect_image,
    match_image,
    open_image,
    scan_folder as scan_firmware_folder,
)
from axis.application.firmware_updates import (
    FirmwareUpdate,
    FirmwareUpdates,
    verify_update,
)
from axis.application.records import ConnectionSettings, DeviceRecord, DiscoverySnapshot
from axis.application.storage import DeviceRegistry
from axis.web.cache import DeviceViewCache
from axis.web.firmware_online import OnlineFirmwareChecks
from axis.web.network import NetworkInterface, network_interfaces

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable
LOGGER = logging.getLogger(__name__)
MAX_MESSAGE_SIZE = 1024 * 1024
MAX_APPLICATION_PACKAGE_SIZE = 1024 * 1024 * 1024
MAX_APPLICATION_LICENSE_SIZE = 1024 * 1024
APPLICATION_UPLOAD_TIMEOUT = 1800
MAX_PENDING = 8
MAX_EVENT_QUEUE = 1000
COMMAND_TIMEOUT = 60
BROWSER_RECONNECT_WAIT = 10.0
STARTUP_DISCOVERY_MAX_AGE = 15.0
ACAP_SCAN_INTERVAL = 300
MAX_FOLDER_ENTRIES = 10000
STARTUP_DEVICE_READ_CONCURRENCY = 4


@dataclass(frozen=True)
class _WebResult:
    """Keep cache persistence warnings beside, not instead of, a device result."""

    result: object
    cache_warning: str = ""


class _DeviceReadCoordinator:
    """Share overlapping reads while excluding results invalidated by a write."""

    def __init__(self) -> None:
        self._inflight: dict[tuple[str, ...], asyncio.Task[object]] = {}
        self._waiters: dict[asyncio.Task[object], int] = {}
        self._versions: dict[str, int] = {}
        self._mutations: dict[str, int] = {}
        self._firmware_mutations: set[str] = set()
        self._clear_version = 0
        self._commit_lock = asyncio.Lock()

    async def run(
        self,
        serial: str,
        command: str,
        identity: tuple[str, ...],
        operation: Callable[[], Awaitable[object]],
        save: Callable[[object], Awaitable[object]] | None = None,
        *,
        clear_sensitive: bool = False,
    ) -> object:
        key = (serial, command, *identity)
        existing = self._inflight.get(key)
        if existing is not None and not existing.done():
            self._waiters[existing] = self._waiters.get(existing, 0) + 1
            return await self._wait(existing)
        version = self._versions.get(serial, 0)
        clear_version = self._clear_version

        async def execute() -> object:
            async with asyncio.timeout(COMMAND_TIMEOUT):
                observed_clear_version = clear_version
                while True:
                    result = await operation()
                    if save is None:
                        if not clear_sensitive:
                            return result
                        async with self._commit_lock:
                            if observed_clear_version == self._clear_version:
                                return result
                            observed_clear_version = self._clear_version
                        continue
                    async with self._commit_lock:
                        if (
                            version == self._versions.get(serial, 0)
                            and clear_version == self._clear_version
                            and not self._mutations.get(serial, 0)
                        ):
                            return await save(result)
                    return result

        task = asyncio.create_task(execute())
        self._inflight[key] = task
        self._waiters[task] = 1

        def forget(completed: asyncio.Task[object]) -> None:
            if self._inflight.get(key) is completed:
                self._inflight.pop(key)
            self._waiters.pop(completed, None)
            if not completed.cancelled():
                completed.exception()

        task.add_done_callback(forget)
        return await self._wait(task)

    async def _wait(self, task: asyncio.Task[object]) -> object:
        try:
            return await asyncio.shield(task)
        finally:
            remaining = self._waiters.get(task, 0) - 1
            if remaining > 0:
                self._waiters[task] = remaining
            else:
                self._waiters.pop(task, None)
                if not task.done():
                    task.cancel()

    async def mutate(
        self,
        serial: str,
        operation: Callable[[], Awaitable[object]],
        *,
        exclusive: bool = False,
    ) -> object:
        async with self._commit_lock:
            if serial in self._firmware_mutations or (
                exclusive and self._mutations.get(serial, 0)
            ):
                msg = "Another device operation is in progress."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            if exclusive:
                self._firmware_mutations.add(serial)
            self._invalidate_locked(serial)
            self._mutations[serial] = self._mutations.get(serial, 0) + 1
        try:
            return await operation()
        finally:
            async with self._commit_lock:
                if exclusive:
                    self._firmware_mutations.remove(serial)
                self._invalidate_locked(serial)
                remaining = self._mutations[serial] - 1
                if remaining:
                    self._mutations[serial] = remaining
                else:
                    self._mutations.pop(serial)

    async def invalidate(self, serial: str) -> None:
        async with self._commit_lock:
            self._invalidate_locked(serial)

    async def retain_devices(self, serials: set[str]) -> None:
        async with self._commit_lock:
            removed = (
                set(self._versions)
                | {key[0] for key in self._inflight}
                | set(self._mutations)
            ) - serials
            for serial in removed:
                self._invalidate_locked(serial)

    async def clear(self, operation: Callable[[], Awaitable[None]]) -> None:
        async with self._commit_lock:
            self._clear_version += 1
            self._inflight.clear()
            try:
                await operation()
            finally:
                self._clear_version += 1
                self._inflight.clear()

    def invalidate_locked(self, serial: str, except_key: tuple[str, ...]) -> None:
        """Invalidate other reads while their health refresh holds the commit lock."""
        self._invalidate_locked(serial, except_key)

    def _invalidate_locked(
        self, serial: str, except_key: tuple[str, ...] | None = None
    ) -> None:
        self._versions[serial] = self._versions.get(serial, 0) + 1
        for key in tuple(self._inflight):
            if key[0] == serial and key != except_key:
                self._inflight.pop(key)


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


async def _read_device_cache(
    cache: DeviceViewCache,
    record: DeviceRecord,
) -> _WebResult | dict[str, object]:
    try:
        views = (await asyncio.to_thread(cache.read))["devices"].get(record.serial, {})
    except StorageError as err:
        return _WebResult({"views": {}}, f"Saved view data is unavailable: {err}")
    return {"views": views}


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


def _server_settings(
    selected: list[str] | None,
    interfaces: list[NetworkInterface],
    acap_folder: str | None,
    firmware_folder: str | None,
    firmware_daily: bool = False,
) -> dict[str, object]:
    known = {item.name for item in interfaces}
    return {
        "selected": selected,
        "acap_folder": acap_folder,
        "firmware_folder": firmware_folder,
        "firmware_daily": firmware_daily,
        "interfaces": [
            {
                "name": item.name,
                "label": item.label,
                "addresses": item.addresses,
                "up": item.up,
            }
            for item in interfaces
        ]
        + [
            {"name": name, "label": name, "addresses": [], "up": None}
            for name in selected or []
            if name not in known
        ],
    }


def _browse_folders(path: str | None) -> dict[str, object]:
    """List directories on the server without reading their contents."""
    if path is not None and (
        not isinstance(path, str) or not path or not Path(path).is_absolute()
    ):
        raise ValueError
    try:
        folder = (Path(path) if path is not None else Path.home()).resolve(strict=True)
        directories = []
        with os.scandir(folder) as entries:
            for count, entry in enumerate(entries, start=1):
                if count > MAX_FOLDER_ENTRIES:
                    msg = "This folder contains too many entries to browse."
                    raise OperationError(msg, kind=ErrorKind.VALIDATION)
                if entry.is_dir():
                    directories.append(
                        {"name": entry.name, "path": str(folder / entry.name)}
                    )
    except (OSError, RuntimeError) as exc:
        msg = "Cannot browse this folder; check its path and permissions."
        raise OperationError(msg, kind=ErrorKind.VALIDATION) from exc
    directories.sort(key=lambda entry: entry["name"].casefold())
    return {
        "path": str(folder),
        "parent": str(folder.parent) if folder.parent != folder else None,
        "directories": directories,
    }


def _configure_server(registry: DeviceRegistry, message: dict[str, Any]) -> object:
    if message["type"] == "server/settings":
        return _server_settings(
            registry.web_discovery_interfaces(),
            network_interfaces(),
            registry.web_acap_folder(),
            registry.web_firmware_folder(),
            registry.web_firmware_daily(),
        )
    selected = message.get("interfaces")
    folder = message.get("acap_folder")
    firmware_folder = message.get("firmware_folder")
    update_interfaces = "interfaces" in message
    update_folder = "acap_folder" in message
    update_firmware_folder = "firmware_folder" in message
    update_daily = "firmware_daily" in message
    if update_daily and type(message["firmware_daily"]) is not bool:
        raise ValueError
    if not (
        update_interfaces or update_folder or update_firmware_folder or update_daily
    ) or (
        selected is not None
        and (
            not isinstance(selected, list)
            or not selected
            or any(not isinstance(name, str) or not name.strip() for name in selected)
            or len(set(selected)) != len(selected)
        )
    ):
        raise ValueError
    interfaces = network_interfaces()
    available = {item.name for item in interfaces}
    available.update(registry.web_discovery_interfaces() or [])
    if selected is not None and not set(selected) <= available:
        raise ValueError
    for update, path, label in (
        (update_folder, folder, "ACAP"),
        (update_firmware_folder, firmware_folder, "Firmware"),
    ):
        if not update or path is None:
            continue
        if (
            not isinstance(path, str)
            or not path.strip()
            or not Path(path).is_absolute()
        ):
            raise ValueError
        try:
            if not Path(path).is_dir():
                msg = f"{label} folder does not exist or is not a directory."
                raise OperationError(msg, kind=ErrorKind.VALIDATION)
            with os.scandir(path):
                pass
        except OSError as exc:
            msg = f"Cannot read {label} folder; check its path and permissions."
            raise OperationError(
                msg,
                kind=ErrorKind.VALIDATION,
            ) from exc
    registry.update_web_settings(
        selected,
        folder,
        update_interfaces=update_interfaces,
        update_acap_folder=update_folder,
        firmware_folder=firmware_folder,
        update_firmware_folder=update_firmware_folder,
        firmware_daily=message.get("firmware_daily"),
    )
    return _server_settings(
        registry.web_discovery_interfaces(),
        interfaces,
        registry.web_acap_folder(),
        registry.web_firmware_folder(),
        registry.web_firmware_daily(),
    )


async def _configure_saved(registry: DeviceRegistry, message: dict[str, Any]) -> object:
    identifier = message.get("device")
    if not isinstance(identifier, str) or not identifier:
        raise ValueError
    original = registry.resolve(identifier)
    if message["type"] == "device/settings":
        return {
            "device": operations.normalize_payload(original.summary()),
            "username": original.config.username,
        }

    host = message.get("host")
    port = message.get("port")
    username = message.get("username")
    password = message.get("password")
    proto = message.get("web_proto")
    verify_ssl = message.get("verify_ssl")
    if (
        not isinstance(host, str)
        or not isinstance(username, str)
        or not isinstance(password, str)
        or not isinstance(proto, str)
        or type(port) is not int
        or type(verify_ssl) is not bool
    ):
        raise ValueError
    config = replace(
        original.config,
        host=host.strip(),
        port=port,
        username=username.strip(),
        password=password or original.config.password,
        web_proto=proto,
        verify_ssl=verify_ssl,
    )
    if message["type"] == "device/test-connection":
        await _verify_settings(original, config, password)
        return original.serial

    alias = message.get("alias")
    if not isinstance(alias, str):
        raise ValueError
    alias = alias.strip()
    default_name = (
        (original.discovery.name.strip() if original.discovery else "")
        or original.model.strip()
        or original.serial
    )
    if alias == default_name:
        alias = ""
    replace(original, alias=alias, config=config)
    changed = config != original.config
    if changed:
        await _verify_settings(original, config, password)
    record = registry.update_settings(original, config, alias)
    return {
        "device": operations.normalize_payload(record.summary()),
        "connection_changed": changed,
    }


async def _verify_settings(
    original: DeviceRecord, config: ConnectionSettings, password: str
) -> None:
    if not re.fullmatch(r"[a-zA-Z0-9._-]+|\[[0-9a-fA-F:.]+\]", config.host):
        msg = "Enter a hostname or IP address without a scheme, port, or path."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    previous = original.config
    if not password and (
        (config.host, config.port, config.web_proto)
        != (previous.host, previous.port, previous.web_proto)
        or (previous.verify_ssl and not config.verify_ssl)
    ):
        msg = "Re-enter the device password to change its address, port, protocol, or relax certificate verification."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    identified = await operations.identify(config)
    if identified.serial != original.serial:
        msg = "The new settings reached a different device. Your saved settings were not changed."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)


async def _connect_discovered(
    registry: DeviceRegistry,
    message: dict[str, Any],
    discovered: dict[str, DiscoverySnapshot],
) -> str:
    host = message.get("host")
    username = message.get("username")
    password = message.get("password")
    testing = message["type"] == "devices/test-connection"
    alias = "" if testing else message.get("alias")
    verify_ssl = message.get("verify_ssl")
    port = message.get("port", 0)
    proto = message.get("web_proto", "https")
    if (
        not isinstance(host, str)
        or not isinstance(username, str)
        or not isinstance(password, str)
        or not password
        or not isinstance(alias, str)
        or type(verify_ssl) is not bool
        or type(port) is not int
        or not isinstance(proto, str)
    ):
        raise ValueError
    snapshot = discovered.get(host)
    if snapshot is None:
        msg = "Scan the local network and select a device first."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    record = await operations.identify(
        ConnectionSettings(
            host=snapshot.host,
            username=username.strip(),
            password=password,
            port=port,
            web_proto=proto,
            verify_ssl=verify_ssl,
        )
    )
    if testing:
        return record.serial
    record.alias = alias.strip()
    record.discovery = snapshot
    registry.upsert(record, create_only=True)
    return record.serial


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


async def _execute(  # noqa: C901, PLR0911 - commands have distinct responses
    socket: web.WebSocketResponse,
    registry: DeviceRegistry,
    message: dict[str, Any],
    discovered: dict[str, DiscoverySnapshot],
    startup: _StartupDiscovery | None = None,
    catalog: _AcapCatalog | None = None,
    cache: DeviceViewCache | None = None,
    reads: _DeviceReadCoordinator | None = None,
    firmware_catalog: _FirmwareCatalog | None = None,
    startup_errors: dict[str, str] | None = None,
    startup_cancel: asyncio.Event | None = None,
    firmware_updates: FirmwareUpdates | None = None,
    firmware_online: OnlineFirmwareChecks | None = None,
) -> object:
    view_cache = cache or DeviceViewCache(registry.path)
    read_coordinator = reads or _DeviceReadCoordinator()
    command = message.get("type")
    if command in ("firmware/online", "firmware/check-online", "firmware/download"):
        if firmware_online is None:
            raise ValueError
        if command == "firmware/download":
            identifier, version = message.get("device"), message.get("version")
            if (
                not isinstance(identifier, str)
                or not identifier
                or not isinstance(version, str)
                or not version
            ):
                raise ValueError
            return await firmware_online.start_download(identifier, version)
        if command == "firmware/check-online":
            identifier = message.get("device")
            if identifier is not None and (
                not isinstance(identifier, str) or not identifier
            ):
                raise ValueError
            return await firmware_online.start(identifier)
        return await firmware_online.read()
    if command in (
        "firmware/updates",
        "firmware/updates-start",
        "firmware/updates-skip",
        "firmware/updates-recheck",
    ):
        if firmware_updates is None:
            raise ValueError
        if command == "firmware/updates":
            return firmware_updates.read()
        if command == "firmware/updates-recheck":
            return firmware_updates.recheck()
        if command == "firmware/updates-skip":
            identifier = message.get("job")
            if identifier is not None and not isinstance(identifier, str):
                raise ValueError
            return firmware_updates.skip(identifier)
        if message.get("confirmed") is not True:
            raise ValueError
        selected = message.get("devices")
        concurrency = message.get("concurrency")
        if (
            not isinstance(selected, list)
            or not selected
            or len(selected) > 1000
            or type(concurrency) is not int
        ):
            raise ValueError
        catalog_result = await _execute(
            socket,
            registry,
            {"type": "firmware/catalog"},
            discovered,
            firmware_catalog=firmware_catalog,
            cache=view_cache,
        )
        if not isinstance(catalog_result, dict):
            raise ValueError
        jobs = []
        for item in selected:
            if (
                not isinstance(item, dict)
                or not isinstance(item.get("device"), str)
                or not isinstance(item.get("previous"), dict)
            ):
                raise ValueError
            record = registry.resolve(item["device"])
            device_matches = catalog_result["matches"].get(record.serial, [])
            entry = next(
                (
                    match["image"]
                    for match in device_matches
                    if match["image"]["filename"] == item.get("filename")
                    and match["image"]["digest"] == item.get("digest")
                ),
                None,
            )
            if entry is None:
                msg = "Selected firmware is no longer available for this device. Refresh updates."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            jobs.append(
                FirmwareUpdate(record, _firmware_image(entry), dict(item["previous"]))
            )
        return firmware_updates.start(jobs, concurrency)
    if command == "devices/list":
        records = registry.load()
        result = [
            operations.normalize_payload(record.summary())
            for record in records.values()
        ]
        try:
            await read_coordinator.retain_devices(set(records))
            await asyncio.to_thread(view_cache.retain_devices, set(records))
        except StorageError as err:
            return _WebResult(
                result,
                f"Saved view data may remain for removed devices: {err}",
            )
        return result
    if command == "device/cache":
        identifier = message.get("device")
        if not isinstance(identifier, str) or not identifier:
            raise ValueError
        record = registry.resolve(identifier)

        async def read_cache() -> object:
            return await _read_device_cache(view_cache, record)

        return await read_coordinator.run(
            record.serial, command, (), read_cache, clear_sensitive=True
        )
    if command == "server/cache-clear":
        if message.get("confirmed") is not True:
            raise ValueError
        if startup_cancel is not None:
            startup_cancel.set()
        if startup_errors is not None:
            startup_errors.clear()

        async def clear_cache() -> None:
            if firmware_online is not None:
                await firmware_online.clear()
            await asyncio.to_thread(view_cache.clear)

        await read_coordinator.clear(clear_cache)
        return None
    if command in ("server/settings", "server/configure"):
        return _configure_server(registry, message)
    if command == "server/browse-folders":
        return await asyncio.to_thread(_browse_folders, message.get("path"))
    if command in ("firmware/catalog", "firmware/scan"):
        if firmware_catalog is None:
            raise ValueError
        firmware_result = (
            await firmware_catalog.scan()
            if command == "firmware/scan"
            else await firmware_catalog.read()
        )
        cached = await asyncio.to_thread(view_cache.read)
        matches: dict[str, list[dict[str, object]]] = {}
        devices: dict[str, dict[str, str]] = {}
        for record in registry.load().values():
            views = cached["devices"].get(record.serial, {})
            saved = views.get("identity", views.get("health", {}))
            health = saved.get("data", {})
            if health.get("serial") != record.serial:
                health = {}
            information = health.get("device_information") or {}
            hardware_id = information.get("hardware_id", "")
            model = (
                health.get("model")
                or record.model
                or (record.discovery.model if record.discovery else "")
            )
            installed = health.get("firmware_version") or (
                record.discovery.firmware if record.discovery else ""
            )
            devices[record.serial] = {
                "model": model,
                "firmware_version": installed,
                "hardware_id": hardware_id,
                "observed_at": health.get("observed_at")
                or (record.discovery.last_seen.isoformat() if record.discovery else ""),
                "source": "device"
                if health
                else "discovery"
                if record.discovery
                else "registry",
                "refresh_error": (startup_errors or {}).get(record.serial, ""),
            }
            matches[record.serial] = []
            for entry in firmware_result["images"]:
                image = _firmware_image(entry)
                reason = match_image(image, model, hardware_id)
                comparison = compare_version(image.version, installed)
                if reason and comparison != "not_newer":
                    matches[record.serial].append(
                        {"image": entry, "reason": reason, "comparison": comparison}
                    )
        return {**firmware_result, "matches": matches, "devices": devices}
    if command in (
        "acap/catalog",
        "acap/scan",
        "device/acap-updates",
        "device/acap-install-candidates",
    ):
        if catalog is None:
            raise ValueError
        catalog_result = (
            await catalog.scan() if command == "acap/scan" else await catalog.read()
        )
        if command in ("acap/catalog", "acap/scan"):
            return catalog_result
        if catalog_result["error"]:
            raise OperationError(catalog_result["error"], kind=ErrorKind.OPERATION)
        identifier = message.get("device")
        if not isinstance(identifier, str) or not identifier:
            raise ValueError
        packages = [Package(**entry) for entry in catalog_result["packages"]]
        record = registry.resolve(identifier)
        package_identity = tuple(
            f"{package.filename}:{package.digest}" for package in packages
        )
        if command == "device/acap-updates":

            async def read_updates() -> object:
                return await operations.application_updates(record, packages)

            async def save_updates(result: object) -> object:
                return await _save_view_cache(
                    view_cache, record.serial, "updates", result
                )

            return await read_coordinator.run(
                record.serial,
                command,
                package_identity,
                read_updates,
                save_updates,
            )

        async def read_candidates() -> object:
            return await operations.application_install_candidates(record, packages)

        return await read_coordinator.run(
            record.serial, command, package_identity, read_candidates
        )
    if command == "devices/discover":
        discovered.clear()
        selected = registry.web_discovery_interfaces()
        if startup is not None and startup.selected != selected:
            startup = None
        started = startup.started if startup is not None else datetime.now(UTC)

        async def publish(entry: DiscoveredDevice) -> None:
            if message.get("stream") is True:
                await socket.send_json(
                    {"id": message["id"], "type": "discovery/device", "device": entry}
                )

        async def warn(warning: str) -> None:
            if message.get("stream") is True:
                await socket.send_json(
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
        discovered.clear()
        discovered.update(snapshots)
        return results
    if command in ("devices/save", "devices/test-connection"):
        return await _connect_discovered(registry, message, discovered)
    if command in ("device/settings", "device/configure", "device/test-connection"):
        configure_result = await _configure_saved(registry, message)
        if (
            command == "device/configure"
            and isinstance(configure_result, dict)
            and configure_result.get("connection_changed") is True
        ):
            serial = configure_result["device"]["serial"]
            await read_coordinator.invalidate(serial)
            try:
                await asyncio.to_thread(view_cache.invalidate_device, serial)
            except StorageError as err:
                return _WebResult(
                    configure_result,
                    f"Saved view data may remain after the connection changed: {err}",
                )
        return configure_result
    identifier = message.get("device")
    if isinstance(command, str) and command in {
        "device/restart",
        "device/firmware-action",
        "device/mdnssd-setting",
        "device/mdnssd-discover",
        "device/pir-sensitivity-set",
        "device/port-configuration-set",
        "device/port-state-set",
        "device/managed-port-set",
        "device/application-action",
        "device/application-policy-set",
        "device/application-license-remove",
    }:
        if not isinstance(identifier, str) or not identifier:
            raise ValueError
        record = registry.resolve(identifier)

        async def mutate_device() -> object:
            if command == "device/firmware-action":
                await asyncio.to_thread(view_cache.invalidate_device, record.serial)
            return await _saved_operation(registry, command, message, record=record)

        return await read_coordinator.mutate(
            record.serial,
            mutate_device,
            exclusive=command
            in {
                "device/firmware-action",
                "device/mdnssd-setting",
                "device/mdnssd-discover",
            },
        )
    if isinstance(command, str) and command in {
        "device/health",
        "device/architecture",
        "device/apis",
        "device/interfaces",
        "device/read",
        "device/configuration-resource",
        "device/mdnssd-property",
        "device/firmware",
        "device/port-states",
        "device/applications",
        "device/application-sdks",
        "device/application-support",
        "device/application-policy",
    }:
        if not isinstance(identifier, str) or not identifier:
            raise ValueError
        record = registry.resolve(identifier)
        identity: tuple[str, ...] = ()
        if command == "device/read":
            name = message.get("name")
            if not isinstance(name, str) or not name:
                raise ValueError
            identity = (name,)
        elif command == "device/configuration-resource":
            identity = _configuration_resource_identity(message)
        elif command == "device/mdnssd-property":
            identity = (_mdnssd_property(message),)

        async def read_device() -> object:
            return await _saved_operation(registry, command, message, record=record)

        view = _cache_view(command)
        save_result_callback: Callable[[object], Awaitable[object]] | None = None
        if view is not None:

            async def save_result(result: object) -> object:
                if view == "health":
                    try:
                        previous = await asyncio.to_thread(view_cache.read)
                    except StorageError:
                        previous_health = None
                    else:
                        previous_health = (
                            previous["devices"].get(record.serial, {}).get("health")
                        )
                    new_health = _cache_view_data(view, result)
                    if (
                        isinstance(previous_health, dict)
                        and isinstance(previous_health.get("data"), dict)
                        and isinstance(new_health, dict)
                        and any(
                            previous_health["data"].get(field) != new_health.get(field)
                            for field in (
                                "serial",
                                "product",
                                "model",
                                "firmware_version",
                            )
                        )
                    ):
                        read_coordinator.invalidate_locked(
                            record.serial, (record.serial, command, *identity)
                        )
                    if (
                        startup_errors is not None
                        and isinstance(new_health, dict)
                        and new_health.get("serial") == record.serial
                    ):
                        startup_errors.pop(record.serial, None)
                return await _save_view_cache(view_cache, record.serial, view, result)

            save_result_callback = save_result

        return await read_coordinator.run(
            record.serial,
            command,
            identity,
            read_device,
            save_result_callback,
        )
    return await _saved_operation(registry, command, message)


def _mdnssd_property(message: dict[str, Any]) -> str:
    field = message.get("field")
    if not isinstance(field, str) or field not in ("enabled", "friendly_name"):
        raise ValueError
    return field


def _configuration_resource_identity(message: dict[str, Any]) -> tuple[str, str, str]:
    api_id, version, resource = (
        message.get("api_id"),
        message.get("version"),
        message.get("resource"),
    )
    if (
        not isinstance(api_id, str)
        or not api_id
        or not isinstance(version, str)
        or not version
        or not isinstance(resource, str)
        or resource not in ("rest_api", "doc", "model", "rest_openapi")
    ):
        raise ValueError
    return api_id, version, resource


def _cache_view(command: object) -> str | None:
    return (
        {
            "device/health": "health",
            "device/apis": "apis",
            "device/interfaces": "interfaces",
            "device/applications": "applications",
            "device/application-policy": "policy",
            "device/acap-updates": "updates",
        }.get(command)
        if isinstance(command, str)
        else None
    )


def _cache_view_data(view: str, result: object) -> object:
    if view != "updates":
        return result
    error_message = "Application update results have an invalid format."
    if not isinstance(result, list):
        raise StorageError(error_message)
    updates = []
    for update in result:
        if not isinstance(update, dict) or not isinstance(
            update.get("candidates"), list
        ):
            raise StorageError(error_message)
        candidate_versions = []
        for candidate in update["candidates"]:
            if (
                not isinstance(candidate, dict)
                or not isinstance(candidate.get("package"), dict)
                or not isinstance(candidate["package"].get("version"), str)
            ):
                raise StorageError(error_message)
            candidate_versions.append(candidate["package"]["version"])
        updates.append(
            {
                "name": update.get("name"),
                "version": update.get("version"),
                "status": update.get("status"),
                "candidate_versions": candidate_versions,
            }
        )
    return updates


async def _save_view_cache(
    cache: DeviceViewCache, serial: str, view: str, result: object
) -> object:
    try:
        await asyncio.to_thread(
            cache.write_view,
            serial,
            view,
            _cache_view_data(view, result),
            _now_milliseconds(),
        )
    except StorageError as err:
        LOGGER.warning("Could not save refreshed %s view for device %s.", view, serial)
        return _WebResult(
            result,
            f"This {view} refresh may not survive a server restart: {err}",
        )
    return result


def _now_milliseconds() -> int:
    return int(datetime.now(UTC).timestamp() * 1000)


async def _saved_operation(  # noqa: C901, PLR0911 - each command validates and dispatches its own response
    registry: DeviceRegistry,
    command: object,
    message: dict[str, Any],
    *,
    record: DeviceRecord | None = None,
) -> object:
    identifier = message.get("device")
    if (
        not isinstance(command, str)
        or command
        not in {
            "device/health",
            "device/architecture",
            "device/apis",
            "device/interfaces",
            "device/read",
            "device/configuration-resource",
            "device/restart",
            "device/firmware",
            "device/firmware-action",
            "device/mdnssd-setting",
            "device/mdnssd-discover",
            "device/mdnssd-property",
            "device/pir-sensitivity-set",
            "device/port-configuration-set",
            "device/port-state-set",
            "device/port-states",
            "device/managed-port-set",
            "device/applications",
            "device/application-action",
            "device/application-sdks",
            "device/application-support",
            "device/application-policy",
            "device/application-policy-set",
            "device/application-license-remove",
        }
        or not isinstance(identifier, str)
        or not identifier
    ):
        raise ValueError
    if record is None:
        record = registry.resolve(identifier)
    if command == "device/configuration-resource":
        config_api_id, config_version, resource = _configuration_resource_identity(
            message
        )
        return await operations.read_configuration_resource(
            record, config_api_id, config_version, resource
        )
    if command == "device/mdnssd-property":
        return await operations.read_mdnssd_property(record, _mdnssd_property(message))
    if command == "device/mdnssd-discover":
        services, seconds = message.get("services"), message.get("scan_seconds")
        if (
            not isinstance(services, list)
            or not all(isinstance(service, str) for service in services)
            or type(seconds) is not int
            or not 1 <= seconds <= 15
            or message.get("confirmed") is not True
        ):
            msg = (
                "mDNS-SD discovery requires valid services, duration and confirmation."
            )
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        return await operations.discover_mdnssd(
            record, services, seconds, confirmed=True
        )
    if command == "device/firmware":
        return await operations.read_firmware(record)
    if command == "device/firmware-action":
        action, previous, mode = (
            message.get("action"),
            message.get("previous"),
            message.get("mode", "soft"),
        )
        if (
            action
            not in ("commit", "rollback", "purge", "stop_auto", "factory_default")
            or not isinstance(previous, dict)
            or mode not in ("soft", "hard")
            or message.get("confirmed") is not True
        ):
            msg = "Firmware action requires valid options and explicit confirmation."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.firmware_action(
            record, action, previous, mode=mode, confirmed=True
        )
        return None
    if command == "device/application-support":
        return await operations.application_support(record)
    if command == "device/application-action":
        action = message.get("action")
        package = message.get("package")
        version = message.get("version")
        status = message.get("status")
        if (
            action not in ("start", "stop", "restart", "remove")
            or not isinstance(package, str)
            or not isinstance(version, str)
            or not isinstance(status, str)
            or message.get("confirmed") is not True
        ):
            msg = (
                "Application actions require a valid target and explicit confirmation."
            )
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.control_application(
            record, action, package, version, status, confirmed=True
        )
        return None
    if command == "device/application-sdks":
        return await operations.application_sdks(record)
    if command == "device/application-policy":
        return await operations.application_policy(record)
    if command == "device/application-policy-set":
        previous, value = message.get("previous"), message.get("value")
        if (
            type(previous) is not bool
            or type(value) is not bool
            or message.get("confirmed") is not True
        ):
            msg_0 = "Policy changes require confirmation."
            raise OperationError(msg_0, kind=ErrorKind.VALIDATION)
        await operations.set_application_policy(record, previous, value, confirmed=True)
        return None
    if command == "device/application-license-remove":
        package, version, status, license_status = (
            message.get("package"),
            message.get("version"),
            message.get("status"),
            message.get("license_status"),
        )
        if (
            not isinstance(package, str)
            or not isinstance(version, str)
            or not isinstance(status, str)
            or not isinstance(license_status, str)
            or message.get("confirmed") is not True
        ):
            msg_0 = "License changes require confirmation."
            raise OperationError(msg_0, kind=ErrorKind.VALIDATION)
        await operations.manage_application_license(
            record, package, version, status, license_status, confirmed=True
        )
        return None
    if command == "device/restart":
        if message.get("confirmed") is not True:
            msg = "Device restart requires explicit confirmation."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.restart_device(record, confirmed=True)
        return None
    if command == "device/mdnssd-setting":
        field, previous, value = (
            message.get("field"),
            message.get("previous"),
            message.get("value"),
        )
        if (
            not isinstance(field, str)
            or not isinstance(previous, dict)
            or message.get("confirmed") is not True
        ):
            msg = "mDNS-SD changes require valid settings and confirmation."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.set_mdnssd_setting(
            record, field, previous, value, confirmed=True
        )
        return None
    if command == "device/pir-sensitivity-set":
        sensor_id = message.get("sensor_id")
        previous = message.get("previous")
        sensitivity = message.get("sensitivity")
        if (
            type(sensor_id) is not int
            or not isinstance(previous, (int, float))
            or isinstance(previous, bool)
            or not isinstance(sensitivity, (int, float))
            or isinstance(sensitivity, bool)
            or message.get("confirmed") is not True
        ):
            msg = "PIR sensitivity changes require valid values and confirmation."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.set_pir_sensitivity(
            record, sensor_id, previous, sensitivity, confirmed=True
        )
        return None
    if command == "device/managed-port-set":
        port_id, previous, settings = (
            message.get("port_id"),
            message.get("previous"),
            message.get("settings"),
        )
        if (
            not isinstance(port_id, str)
            or not isinstance(previous, dict)
            or not isinstance(settings, dict)
            or message.get("confirmed") is not True
        ):
            msg = "I/O port changes require valid values and confirmation."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.set_managed_port(
            record, port_id, previous, settings, confirmed=True
        )
        return None
    if command == "device/port-configuration-set":
        port_id = message.get("port_id")
        previous = message.get("previous")
        configurable = message.get("configurable")
        settings = message.get("settings")
        if (
            not isinstance(port_id, str)
            or not isinstance(previous, dict)
            or type(configurable) is not bool
            or not isinstance(settings, dict)
            or message.get("confirmed") is not True
        ):
            msg = "Port configuration changes require valid values and confirmation."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.set_port_configuration(
            record, port_id, previous, configurable, settings, confirmed=True
        )
        return None
    if command == "device/port-states":
        return await operations.read_port_states(record)
    if command == "device/port-state-set":
        port_id = message.get("port_id")
        previous, active = message.get("previous"), message.get("active")
        if (
            not isinstance(port_id, str)
            or type(previous) is not bool
            or type(active) is not bool
            or message.get("confirmed") is not True
        ):
            msg = "Output changes require valid values and confirmation."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.set_port_state(
            record, port_id, previous, active, confirmed=True
        )
        return None
    if command in ("device/health", "device/architecture"):
        result = (
            await operations.read_health(record)
            if command == "device/health"
            else await operations.read_architecture(record)
        )
        return operations.normalize_payload(result)
    if command in ("device/apis", "device/applications"):
        return (
            await operations.list_apis(record)
            if command == "device/apis"
            else await operations.list_applications(record)
        )
    if command == "device/interfaces":
        return await operations.list_interfaces(record)
    name = message.get("name")
    if not isinstance(name, str) or not name:
        raise ValueError
    return await operations.read_interface(record, name)


class _EventBuffer:
    """Hold pending stream messages, dropping the oldest events when full.

    Status messages are never dropped. ``dropped`` counts discarded events.
    """

    def __init__(self) -> None:
        self._items: deque[tuple[str, object]] = deque()
        self._events = 0
        self._available = asyncio.Event()
        self.dropped = 0

    def __bool__(self) -> bool:
        return bool(self._items)

    def put(self, kind: str, value: object = None) -> None:
        if kind == "event":
            if self._events >= MAX_EVENT_QUEUE:
                self._drop_oldest_event()
            self._events += 1
        self._items.append((kind, value))
        self._available.set()

    def _drop_oldest_event(self) -> None:
        status: list[tuple[str, object]] = []
        while (item := self._items.popleft())[0] != "event":
            status.append(item)
        self._items.extendleft(reversed(status))
        self._events -= 1
        self.dropped += 1

    async def get(self) -> tuple[str, object]:
        while not self._items:
            self._available.clear()
            await self._available.wait()
        item = self._items.popleft()
        if item[0] == "event":
            self._events -= 1
        return item


async def _stream_events(
    socket: web.WebSocketResponse,
    registry: DeviceRegistry,
    message: dict[str, Any],
) -> None:
    """Forward a bounded stream until the browser cancels it or it fails.

    When the browser falls behind, the oldest pending events are dropped and
    an ``events/dropped`` message reports the running total.
    """
    request_id = message["id"]
    buffer = _EventBuffer()
    reported = 0
    listener: asyncio.Task[None] | None = None
    receive: asyncio.Task[tuple[str, object]] | None = None

    async def send(kind: str, value: object) -> None:
        await socket.send_json(
            {"id": request_id, "type": f"events/{kind}", "result": value}
        )

    try:
        identifier = message.get("device")
        if not isinstance(identifier, str) or not identifier:
            raise ValueError
        record = registry.resolve(identifier)
        listener = asyncio.create_task(
            operations.listen_live(
                record,
                lambda event: buffer.put("event", event),
                lambda: buffer.put("ready"),
                lambda: buffer.put("reconnecting"),
                lambda transport: buffer.put("transport", transport),
            )
        )
        while True:
            if receive is None:
                receive = asyncio.create_task(buffer.get())
            done, _ = await asyncio.wait(
                (listener, receive), return_when=asyncio.FIRST_COMPLETED
            )
            if receive in done:
                kind, value = receive.result()
                receive = None
                if buffer.dropped != reported:
                    reported = buffer.dropped
                    await send("dropped", reported)
                await send(kind, value)
            if listener in done and not buffer:
                await listener
                msg = "Event stream ended."
                raise OperationError(msg, kind=ErrorKind.CONNECTION)
    except ValueError:
        error = "Device not found or invalid event stream request."
    except OperationError as err:
        error = str(err)
    except ConnectionError:
        return
    except Exception:  # noqa: BLE001 - prevent transport exceptions exposing secrets
        LOGGER.error("Unexpected event stream failure.")
        error = "Event stream failed."
    finally:
        tasks = [task for task in (listener, receive) if task is not None]
        for task in tasks:
            if not task.done():
                task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
    if not socket.closed:
        try:
            await socket.send_json(
                {"id": request_id, "error": {"code": "events", "message": error}}
            )
        except ConnectionError:
            LOGGER.debug("Web client disconnected before receiving an event error.")


async def _respond(
    socket: web.WebSocketResponse,
    registry: DeviceRegistry,
    message: dict[str, Any],
    discovered: dict[str, DiscoverySnapshot],
    startup: _StartupDiscovery | None = None,
    catalog: _AcapCatalog | None = None,
    cache: DeviceViewCache | None = None,
    reads: _DeviceReadCoordinator | None = None,
    firmware_catalog: _FirmwareCatalog | None = None,
    startup_errors: dict[str, str] | None = None,
    startup_cancel: asyncio.Event | None = None,
    firmware_updates: FirmwareUpdates | None = None,
    firmware_online: OnlineFirmwareChecks | None = None,
) -> None:
    request_id = message["id"]
    is_discovery = message.get("type") == "devices/discover"
    try:
        async with asyncio.timeout(COMMAND_TIMEOUT):
            result = await _execute(
                socket,
                registry,
                message,
                discovered,
                startup,
                catalog,
                cache,
                reads,
                firmware_catalog,
                startup_errors,
                startup_cancel,
                firmware_updates,
                firmware_online,
            )
    except StorageError as err:
        response = {"id": request_id, "error": {"code": "storage", "message": str(err)}}
    except OperationError as err:
        error_message = str(err)
        if err.outcome_unknown:
            error_message = str(err)
        elif is_discovery and err.kind != ErrorKind.VALIDATION:
            error_message = "Device discovery failed. Check this computer's local network access and try again."
        elif (
            message.get("type")
            in (
                "devices/save",
                "device/configure",
                "devices/test-connection",
                "device/test-connection",
            )
            and err.kind == ErrorKind.CONNECTION
        ):
            error_message = "Cannot reach the device. Check the address, port, protocol, and certificate settings."
        elif err.kind == ErrorKind.CONNECTION and message.get("type") not in (
            "server/settings",
            "server/configure",
        ):
            error_message = (
                "Cannot reach the device. Check that it is powered on, that this "
                "computer can reach its network, and that its saved address and port are correct."
            )
        elif err.kind == ErrorKind.TIMEOUT:
            error_message = "The device did not respond in time. Check its connection and try again."
        response = {
            "id": request_id,
            "error": {"code": err.kind.value, "message": error_message},
        }
        if err.outcome_unknown:
            response["error"]["outcome_unknown"] = True
    except ValueError:
        response = {
            "id": request_id,
            "error": {
                "code": "invalid_request",
                "message": "Invalid command or arguments.",
            },
        }
    except TimeoutError:
        response = {
            "id": request_id,
            "error": {
                "code": "timeout",
                "message": (
                    "Device discovery timed out. Try again."
                    if is_discovery
                    else "ACAP scan is still running. Try again shortly."
                    if message.get("type") in ("acap/catalog", "acap/scan")
                    else "Browsing the folder timed out. Try again."
                    if message.get("type") == "server/browse-folders"
                    else "Restart outcome is unknown. Check the device before trying again."
                    if message.get("type") == "device/restart"
                    else "Firmware operation outcome is unknown. Check the device before trying again."
                    if message.get("type") == "device/firmware-action"
                    else "mDNS-SD change outcome is unknown. Refresh before trying again."
                    if message.get("type") == "device/mdnssd-setting"
                    else "mDNS-SD discovery outcome is unknown. Check the device before retrying."
                    if message.get("type") == "device/mdnssd-discover"
                    else "PIR sensitivity change outcome is unknown. Refresh before trying again."
                    if message.get("type") == "device/pir-sensitivity-set"
                    else "Port configuration outcome is unknown. Refresh before trying again."
                    if message.get("type") == "device/port-configuration-set"
                    else "Output change outcome is unknown. Refresh before trying again."
                    if message.get("type") == "device/port-state-set"
                    else "I/O port change outcome is unknown. Refresh before trying again."
                    if message.get("type") == "device/managed-port-set"
                    else "Application action outcome is unknown. Check the application before trying again."
                    if message.get("type") == "device/application-action"
                    else "Policy change outcome is unknown. Check the policy before trying again."
                    if message.get("type") == "device/application-policy-set"
                    else "License change outcome is unknown. Check the application before trying again."
                    if message.get("type") == "device/application-license-remove"
                    else "The device did not respond in time. Check its connection and try again."
                ),
            },
        }
    except Exception:  # noqa: BLE001 - prevent transport exceptions exposing secrets
        LOGGER.error("Unexpected web operation failure.")
        response = {
            "id": request_id,
            "error": {"code": "internal", "message": "Device request failed."},
        }
    else:
        if isinstance(result, _WebResult):
            response = {"id": request_id, "result": result.result}
            if result.cache_warning:
                response["cache_warning"] = result.cache_warning
        else:
            response = {"id": request_id, "result": result}
    if not socket.closed:
        try:
            await socket.send_json(response)
        except ConnectionError:
            LOGGER.debug("Web client disconnected before receiving a response.")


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


def create_app(  # noqa: C901
    registry: DeviceRegistry,
    token: str,
    port: int,
    client_connected: Event | None = None,
    *,
    startup_discovery: bool = False,
    startup_device_refresh: bool = False,
) -> web.Application:
    """Create a loopback-only web application."""
    app = web.Application(client_max_size=MAX_MESSAGE_SIZE)
    authority = f"127.0.0.1:{port}"
    origin = f"http://{authority}"

    sockets: set[web.WebSocketResponse] = set()
    authenticated: set[web.WebSocketResponse] = set()
    upload_lock = asyncio.Lock()
    catalog = _AcapCatalog(registry)
    firmware_catalog = _FirmwareCatalog(registry)
    view_cache = DeviceViewCache(registry.path)
    firmware_online = OnlineFirmwareChecks(
        registry, view_cache, firmware_catalog.refresh
    )
    online_task: asyncio.Task[None] | None = None
    read_coordinator = _DeviceReadCoordinator()
    initial: _StartupDiscovery | None = None
    catalog_task: asyncio.Task[None] | None = None
    firmware_catalog_task: asyncio.Task[None] | None = None
    startup_read_task: asyncio.Task[None] | None = None
    startup_errors: dict[str, str] = {}
    startup_cancel = asyncio.Event()
    progress_changed = asyncio.Event()
    progress_task: asyncio.Task[None] | None = None

    async def verify_and_cache(job: FirmwareUpdate) -> None:
        if registry.resolve(job.record.serial) != job.record:
            msg = (
                "Device settings changed. Restore the reviewed target before verifying."
            )
            raise OperationError(msg, kind=ErrorKind.CONFLICT, outcome_unknown=True)
        health = await verify_update(job)
        try:
            await asyncio.to_thread(
                view_cache.write_view,
                job.record.serial,
                "health",
                operations.normalize_payload(health),
                datetime.now(UTC).timestamp() * 1000,
            )
        except StorageError:
            job.message += " Saved device information may not survive a server restart."
            LOGGER.warning(
                "Could not cache verified firmware for %s.", job.record.serial
            )
        await notify_identity()

    async def recheck_update(job: FirmwareUpdate) -> None:
        await read_coordinator.mutate(
            job.record.serial, lambda: verify_and_cache(job), exclusive=True
        )

    async def execute_update(job: FirmwareUpdate) -> None:
        folder = registry.web_firmware_folder()
        if folder is None:
            msg = "No firmware folder is configured."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)

        async def upgrade_and_verify() -> object:
            try:
                with TemporaryFile() as snapshot:
                    image = await asyncio.to_thread(
                        _snapshot_firmware,
                        folder,
                        job.image.filename,
                        job.image.digest,
                        snapshot,
                    )
                    current = registry.resolve(job.record.serial)
                    if (
                        current != job.record
                        or registry.web_firmware_folder() != folder
                    ):
                        msg = "Device or firmware settings changed. Review the update again."
                        raise OperationError(msg, kind=ErrorKind.CONFLICT)
                    installed = job.previous.get("active_firmware_version")
                    if (
                        isinstance(installed, str)
                        and compare_version(image.version, installed) == "not_newer"
                    ):
                        msg = "Selected firmware is not newer than the reviewed installed version."
                        raise OperationError(msg, kind=ErrorKind.CONFLICT)
                    await asyncio.to_thread(
                        view_cache.invalidate_device, job.record.serial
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
                    await verify_and_cache(job)
                    return None
            except (StorageError, FirmwareCatalogError, OSError) as exc:
                msg = f"Cannot prepare the update: {exc}"
                raise OperationError(msg, kind=ErrorKind.VALIDATION) from None

        await read_coordinator.mutate(
            job.record.serial, upgrade_and_verify, exclusive=True
        )

    firmware_updates = FirmwareUpdates(
        execute_update, verify=recheck_update, on_change=progress_changed.set
    )

    async def notify_progress() -> None:
        while True:
            await progress_changed.wait()
            progress_changed.clear()
            result = firmware_updates.read()
            for socket in tuple(authenticated):
                try:
                    await socket.send_json(
                        {"type": "firmware/updates-changed", "result": result}
                    )
                except ConnectionError:
                    LOGGER.debug(
                        "Web client disconnected before an update notification."
                    )

    async def notify_identity() -> None:
        for socket in tuple(authenticated):
            try:
                await socket.send_json({"type": "device/identity-updated"})
            except ConnectionError:
                LOGGER.debug("Web client disconnected before an identity update.")

    async def refresh_startup_devices() -> None:
        try:
            serials = list(registry.load())
        except StorageError:
            LOGGER.warning("Could not read registered devices for startup refresh.")
            return
        queue: asyncio.Queue[str] = asyncio.Queue()
        for serial in serials:
            queue.put_nowait(serial)

        async def worker() -> None:
            while not queue.empty() and not startup_cancel.is_set():
                serial = queue.get_nowait()
                try:
                    result = await _execute(
                        web.WebSocketResponse(),
                        registry,
                        {"type": "device/health", "device": serial},
                        {},
                        cache=view_cache,
                        reads=read_coordinator,
                        startup_errors=startup_errors,
                    )
                    if isinstance(result, _WebResult):
                        raise StorageError(result.cache_warning)
                    if not isinstance(result, dict) or result.get("serial") != serial:
                        msg = "Connected device identity differs from the saved target."
                        raise OperationError(msg, kind=ErrorKind.CONFLICT)
                except StorageError, OperationError, TimeoutError:
                    if not startup_cancel.is_set():
                        startup_errors[serial] = (
                            "Startup device information refresh failed; showing last saved data."
                        )
                        LOGGER.warning(
                            "Startup device information refresh failed for %s.", serial
                        )
                if not startup_cancel.is_set():
                    await notify_identity()

        await asyncio.gather(
            *(
                worker()
                for _ in range(min(len(serials), STARTUP_DEVICE_READ_CONCURRENCY))
            )
        )

    async def start_catalog(application: web.Application) -> None:
        nonlocal catalog_task, firmware_catalog_task, progress_task, online_task
        catalog_task = asyncio.create_task(catalog.run())
        firmware_catalog_task = asyncio.create_task(firmware_catalog.run())
        progress_task = asyncio.create_task(notify_progress())
        online_task = asyncio.create_task(firmware_online.run())

    async def stop_catalog(application: web.Application) -> None:
        if online_task is not None:
            online_task.cancel()
            await asyncio.gather(online_task, return_exceptions=True)
        await firmware_online.clear()
        if progress_task is not None:
            progress_task.cancel()
            await asyncio.gather(progress_task, return_exceptions=True)
        if catalog_task is not None:
            catalog_task.cancel()
            await asyncio.gather(catalog_task, return_exceptions=True)
        if catalog.pending is not None and not catalog.pending.done():
            catalog.pending.cancel()
            await asyncio.gather(catalog.pending, return_exceptions=True)
        if firmware_catalog_task is not None:
            firmware_catalog_task.cancel()
            await asyncio.gather(firmware_catalog_task, return_exceptions=True)
        if firmware_catalog.pending is not None and not firmware_catalog.pending.done():
            firmware_catalog.pending.cancel()
            await asyncio.gather(firmware_catalog.pending, return_exceptions=True)

    app.on_startup.append(start_catalog)
    app.on_cleanup.append(stop_catalog)

    async def start_device_refresh(application: web.Application) -> None:
        nonlocal startup_read_task
        startup_read_task = asyncio.create_task(refresh_startup_devices())

    async def stop_device_refresh(application: web.Application) -> None:
        if startup_read_task is not None:
            startup_read_task.cancel()
            await asyncio.gather(startup_read_task, return_exceptions=True)

    if startup_device_refresh:
        app.on_startup.append(start_device_refresh)
        app.on_cleanup.append(stop_device_refresh)

    async def start_discovery(application: web.Application) -> None:
        nonlocal initial
        initial = _StartupDiscovery(registry)

    async def stop_discovery(application: web.Application) -> None:
        if initial is not None:
            initial.task.cancel()
            await asyncio.gather(initial.task, return_exceptions=True)

    if startup_discovery:
        app.on_startup.append(start_discovery)
        app.on_cleanup.append(stop_discovery)

    @web.middleware
    async def guard(
        request: web.Request,
        handler: Callable[[web.Request], Awaitable[web.StreamResponse]],
    ) -> web.StreamResponse:
        if request.host != authority:
            raise web.HTTPForbidden
        response = await handler(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = (
            f"default-src 'self'; connect-src 'self' ws://{authority}; "
            "style-src 'self' 'unsafe-inline'; object-src 'none'; "
            "base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
        )
        return response

    app.middlewares.append(guard)

    async def index(request: web.Request) -> web.Response:
        return web.Response(
            body=files("axis.web").joinpath("static", "index.html").read_bytes(),
            content_type="text/html",
        )

    async def script(request: web.Request) -> web.Response:
        return web.Response(
            body=files("axis.web").joinpath("static", "app.js").read_bytes(),
            content_type="application/javascript",
        )

    async def upload_application(request: web.Request) -> web.Response:  # noqa: PLR0911
        supplied = request.headers.get("X-Axis-Token", "")
        if (
            request.headers.get("Origin") != origin
            or not supplied.isascii()
            or not secrets.compare_digest(supplied, token)
        ):
            raise web.HTTPForbidden
        if upload_lock.locked():
            return web.json_response(
                {"error": {"message": "Another application upload is in progress."}},
                status=409,
            )
        try:
            device_id = unquote(
                request.headers.get("X-Axis-Device", ""), errors="strict"
            )
            filename = unquote(
                request.headers.get("X-Axis-Filename", ""), errors="strict"
            )
            size = request.content_length
            if (
                not device_id
                or request.headers.get("X-Axis-Confirmed") != "true"
                or not filename.lower().endswith(".eap")
                or "/" in filename
                or "\\" in filename
                or len(filename) > 255
                or size is None
                or not 0 < size <= MAX_APPLICATION_PACKAGE_SIZE
            ):
                raise ValueError
            record = registry.resolve(device_id)
        except StorageError as exc:
            return web.json_response({"error": {"message": str(exc)}}, status=400)
        except ValueError:
            return web.json_response(
                {
                    "error": {
                        "message": "Choose a non-empty .eap file up to 1024 MB (1 GiB) and confirm the installation."
                    }
                },
                status=400,
            )
        async with upload_lock:
            try:
                with TemporaryFile() as package:
                    received = 0
                    async with asyncio.timeout(APPLICATION_UPLOAD_TIMEOUT):
                        async for chunk in request.content.iter_chunked(262144):
                            received += len(chunk)
                            if (
                                received > size
                                or received > MAX_APPLICATION_PACKAGE_SIZE
                            ):
                                raise ValueError
                            await asyncio.to_thread(package.write, chunk)
                    if received != size:
                        raise ValueError
                    await asyncio.to_thread(package.seek, 0)

                    async def install_application() -> None:
                        await operations.install_application(
                            record, package, confirmed=True
                        )

                    await read_coordinator.mutate(record.serial, install_application)
            except ValueError:
                return web.json_response(
                    {
                        "error": {
                            "message": "The package upload was incomplete or too large."
                        }
                    },
                    status=400,
                )
            except OSError, TimeoutError:
                return web.json_response(
                    {
                        "error": {
                            "message": "Could not receive the application package."
                        }
                    },
                    status=400,
                )
            except OperationError as exc:
                return web.json_response(
                    {
                        "error": {
                            "message": str(exc),
                            "outcome_unknown": exc.outcome_unknown,
                        }
                    },
                    status=400,
                )
        return web.json_response({"result": None})

    async def upload_firmware(request: web.Request) -> web.Response:  # noqa: PLR0911
        supplied = request.headers.get("X-Axis-Token", "")
        if (
            request.headers.get("Origin") != origin
            or not supplied.isascii()
            or not secrets.compare_digest(supplied, token)
        ):
            raise web.HTTPForbidden
        if upload_lock.locked():
            return web.json_response(
                {"error": {"message": "Another upload is in progress."}}, status=409
            )
        try:
            device_id = unquote(
                request.headers.get("X-Axis-Device", ""), errors="strict"
            )
            filename = unquote(
                request.headers.get("X-Axis-Filename", ""), errors="strict"
            )
            options = json.loads(
                unquote(
                    request.headers.get("X-Axis-Firmware-Options", ""), errors="strict"
                )
            )
            size = request.content_length
            if (
                not device_id
                or request.headers.get("X-Axis-Confirmed") != "true"
                or not filename.lower().endswith(".bin")
                or "/" in filename
                or "\\" in filename
                or len(filename) > 255
                or size is None
                or not 0 < size <= MAX_APPLICATION_PACKAGE_SIZE
                or not isinstance(options, dict)
                or not isinstance(options.get("previous"), dict)
                or options.get("factory_default_mode") not in ("none", "soft", "hard")
                or options.get("auto_commit")
                not in ("never", "boot", "started", "default")
                or not isinstance(options.get("auto_rollback"), str)
            ):
                raise ValueError
            record = registry.resolve(device_id)
        except StorageError as exc:
            return web.json_response({"error": {"message": str(exc)}}, status=400)
        except ValueError:
            return web.json_response(
                {
                    "error": {
                        "message": "Choose a non-empty .bin file and confirm the firmware upgrade."
                    }
                },
                status=400,
            )
        async with upload_lock:
            try:
                with TemporaryFile() as firmware:
                    received = 0
                    async with asyncio.timeout(APPLICATION_UPLOAD_TIMEOUT):
                        async for chunk in request.content.iter_chunked(262144):
                            received += len(chunk)
                            if (
                                received > size
                                or received > MAX_APPLICATION_PACKAGE_SIZE
                            ):
                                raise ValueError
                            await asyncio.to_thread(firmware.write, chunk)
                    if received != size:
                        raise ValueError
                    await asyncio.to_thread(firmware.seek, 0)

                    async def upgrade() -> None:
                        await asyncio.to_thread(
                            view_cache.invalidate_device, record.serial
                        )
                        await operations.upgrade_firmware(
                            record,
                            firmware,
                            options["previous"],
                            factory_default_mode=options["factory_default_mode"],
                            auto_commit=options["auto_commit"],
                            auto_rollback=options["auto_rollback"],
                            confirmed=True,
                        )

                    await read_coordinator.mutate(
                        record.serial, upgrade, exclusive=True
                    )
            except StorageError as exc:
                return web.json_response({"error": {"message": str(exc)}}, status=400)
            except ValueError:
                return web.json_response(
                    {
                        "error": {
                            "message": "The firmware upload was incomplete or too large."
                        }
                    },
                    status=400,
                )
            except OSError, TimeoutError:
                return web.json_response(
                    {"error": {"message": "Could not receive the firmware file."}},
                    status=400,
                )
            except OperationError as exc:
                return web.json_response(
                    {
                        "error": {
                            "message": str(exc),
                            "outcome_unknown": exc.outcome_unknown,
                            "device_code": exc.device_code,
                        }
                    },
                    status=400,
                )
        return web.json_response({"result": None})

    async def catalog_firmware(request: web.Request) -> web.Response:
        supplied = request.headers.get("X-Axis-Token", "")
        if (
            request.headers.get("Origin") != origin
            or not supplied.isascii()
            or not secrets.compare_digest(supplied, token)
        ):
            raise web.HTTPForbidden
        try:
            data = await request.json()
            if not isinstance(data, dict):
                raise ValueError
            device_id, filename, digest = (
                data.get("device"),
                data.get("filename"),
                data.get("digest"),
            )
            options = data.get("options")
            if (
                not isinstance(device_id, str)
                or not device_id
                or not isinstance(filename, str)
                or not filename
                or not isinstance(digest, str)
                or not re.fullmatch(r"[a-f0-9]{64}", digest)
                or data.get("confirmed") is not True
                or not isinstance(options, dict)
                or not isinstance(options.get("previous"), dict)
                or options.get("factory_default_mode") not in ("none", "soft", "hard")
                or options.get("auto_commit")
                not in ("never", "boot", "started", "default")
                or not isinstance(options.get("auto_rollback"), str)
            ):
                raise ValueError
            folder = registry.web_firmware_folder()
            if folder is None:
                msg = "No firmware folder is configured."
                raise FirmwareCatalogError(msg)
            record = registry.resolve(device_id)
        except (ValueError, StorageError, FirmwareCatalogError) as exc:
            return web.json_response(
                {"error": {"message": str(exc) or "Invalid catalog request."}},
                status=400,
            )
        if upload_lock.locked():
            return web.json_response(
                {"error": {"message": "Another upload is in progress."}}, status=409
            )
        async with upload_lock:
            try:
                with TemporaryFile() as snapshot:
                    image = await asyncio.to_thread(
                        _snapshot_firmware, folder, filename, digest, snapshot
                    )
                    if registry.web_firmware_folder() != folder:
                        msg = "Firmware folder changed. Refresh before upgrading."
                        raise FirmwareCatalogError(msg)

                    async def upgrade() -> None:
                        await asyncio.to_thread(
                            view_cache.invalidate_device, record.serial
                        )
                        await operations.upgrade_firmware(
                            record,
                            snapshot,
                            options["previous"],
                            factory_default_mode=options["factory_default_mode"],
                            auto_commit=options["auto_commit"],
                            auto_rollback=options["auto_rollback"],
                            confirmed=True,
                            reviewed_image=image,
                        )

                    await read_coordinator.mutate(
                        record.serial, upgrade, exclusive=True
                    )
            except (StorageError, FirmwareCatalogError) as exc:
                return web.json_response({"error": {"message": str(exc)}}, status=400)
            except OSError:
                return web.json_response(
                    {"error": {"message": "Cannot prepare firmware for upload."}},
                    status=400,
                )
            except OperationError as exc:
                return web.json_response(
                    {
                        "error": {
                            "message": str(exc),
                            "outcome_unknown": exc.outcome_unknown,
                            "device_code": exc.device_code,
                        }
                    },
                    status=400,
                )
        return web.json_response({"result": None})

    async def catalog_application(request: web.Request) -> web.Response:
        installing = request.path == "/api/application-catalog-install"
        replacing = request.path == "/api/application-replace"
        supplied = request.headers.get("X-Axis-Token", "")
        if (
            request.headers.get("Origin") != origin
            or not supplied.isascii()
            or not secrets.compare_digest(supplied, token)
        ):
            raise web.HTTPForbidden
        try:
            data = await request.json()
            if not isinstance(data, dict):
                raise ValueError
            device_id, filename, digest, version, status = (
                data.get("device"),
                data.get("filename"),
                data.get("digest"),
                data.get("version"),
                data.get("status"),
            )
            warnings = data.get("warnings")
            install_warnings = data.get("install_warnings")
            remove = data.get("remove")
            vendor = data.get("vendor")
            if (
                not isinstance(device_id, str)
                or not device_id
                or not isinstance(filename, str)
                or not filename
                or not isinstance(digest, str)
                or not re.fullmatch(r"[a-f0-9]{64}", digest)
                or not isinstance(warnings, list)
                or len(warnings) > 10
                or any(
                    not isinstance(warning, str) or len(warning) > 256
                    for warning in warnings
                )
                or data.get("confirmed") is not True
            ):
                raise ValueError
            update_details: tuple[str, str, str] | None = None
            if not installing:
                if (
                    not isinstance(version, str)
                    or not isinstance(status, str)
                    or not status
                    or not isinstance(vendor, str)
                ):
                    raise ValueError
                update_details = version, status, vendor
            replacement_details: tuple[bool, tuple[str, ...]] | None = None
            if replacing:
                if (
                    not isinstance(remove, bool)
                    or not isinstance(install_warnings, list)
                    or len(install_warnings) > 10
                    or any(
                        not isinstance(warning, str) or len(warning) > 256
                        for warning in install_warnings
                    )
                ):
                    raise ValueError
                replacement_details = remove, tuple(install_warnings)
            folder = registry.web_acap_folder()
            if folder is None:
                msg = "No ACAP folder is configured."
                raise PackageError(msg)
            record = registry.resolve(device_id)
        except (ValueError, StorageError, PackageError) as exc:
            return web.json_response(
                {"error": {"message": str(exc) or "Invalid catalog request."}},
                status=400,
            )
        if upload_lock.locked():
            return web.json_response(
                {"error": {"message": "Another application upload is in progress."}},
                status=409,
            )
        async with upload_lock:
            try:
                with TemporaryFile() as snapshot:
                    package = await asyncio.to_thread(
                        _snapshot_acap, folder, filename, digest, snapshot
                    )
                    if registry.web_acap_folder() != folder:
                        msg = "ACAP folder changed. Refresh before continuing."
                        raise PackageError(msg)

                    async def apply_catalog_package() -> None:
                        if update_details is None:
                            await operations.install_catalog_application(
                                record,
                                snapshot,
                                package,
                                confirmed=True,
                                reviewed_warnings=tuple(warnings),
                            )
                        else:
                            version, status, vendor = update_details
                            if replacement_details is not None:
                                remove, reviewed_install_warnings = replacement_details
                                await operations.replace_catalog_application(
                                    record,
                                    snapshot,
                                    package,
                                    version,
                                    status,
                                    remove=remove,
                                    confirmed=True,
                                    reviewed_warnings=tuple(warnings),
                                    reviewed_install_warnings=reviewed_install_warnings,
                                    reviewed_vendor=vendor,
                                )
                            else:
                                await operations.update_application(
                                    record,
                                    snapshot,
                                    package,
                                    version,
                                    status,
                                    confirmed=True,
                                    reviewed_warnings=tuple(warnings),
                                    reviewed_vendor=vendor,
                                )

                    await read_coordinator.mutate(record.serial, apply_catalog_package)
            except (PackageError, StorageError) as exc:
                return web.json_response({"error": {"message": str(exc)}}, status=400)
            except OperationError as exc:
                return web.json_response(
                    {
                        "error": {
                            "message": str(exc),
                            "outcome_unknown": exc.outcome_unknown,
                            "device_code": exc.device_code,
                        }
                    },
                    status=400,
                )
        return web.json_response({"result": None})

    async def upload_license(request: web.Request) -> web.Response:
        supplied = request.headers.get("X-Axis-Token", "")
        if (
            request.headers.get("Origin") != origin
            or not supplied.isascii()
            or not secrets.compare_digest(supplied, token)
        ):
            raise web.HTTPForbidden
        if upload_lock.locked():
            return web.json_response(
                {"error": {"message": "Another application upload is in progress."}},
                status=409,
            )
        try:
            device_id = unquote(
                request.headers.get("X-Axis-Device", ""), errors="strict"
            )
            package = unquote(
                request.headers.get("X-Axis-Package", ""), errors="strict"
            )
            version = unquote(
                request.headers.get("X-Axis-Version", ""), errors="strict"
            )
            status = unquote(request.headers.get("X-Axis-Status", ""), errors="strict")
            license_status = unquote(
                request.headers.get("X-Axis-License-Status", ""), errors="strict"
            )
            size = request.content_length
            if (
                not device_id
                or not package
                or request.headers.get("X-Axis-Confirmed") != "true"
                or size is None
                or not 0 < size <= MAX_APPLICATION_LICENSE_SIZE
            ):
                raise ValueError
            record = registry.resolve(device_id)
        except StorageError as exc:
            return web.json_response({"error": {"message": str(exc)}}, status=400)
        except ValueError:
            return web.json_response(
                {
                    "error": {
                        "message": "Choose a non-empty license file up to 1 MiB and confirm the upload."
                    }
                },
                status=400,
            )
        async with upload_lock:
            try:
                with TemporaryFile() as license_file:
                    received = 0
                    async with asyncio.timeout(APPLICATION_UPLOAD_TIMEOUT):
                        async for chunk in request.content.iter_chunked(65536):
                            received += len(chunk)
                            if (
                                received > size
                                or received > MAX_APPLICATION_LICENSE_SIZE
                            ):
                                raise ValueError
                            await asyncio.to_thread(license_file.write, chunk)
                    if received != size:
                        raise ValueError
                    await asyncio.to_thread(license_file.seek, 0)

                    async def upload_application_license() -> None:
                        await operations.manage_application_license(
                            record,
                            package,
                            version,
                            status,
                            license_status,
                            license_file,
                            confirmed=True,
                        )

                    await read_coordinator.mutate(
                        record.serial, upload_application_license
                    )
            except ValueError, OSError, TimeoutError:
                return web.json_response(
                    {"error": {"message": "Could not receive the license file."}},
                    status=400,
                )
            except OperationError as exc:
                return web.json_response(
                    {
                        "error": {
                            "message": str(exc),
                            "outcome_unknown": exc.outcome_unknown,
                        }
                    },
                    status=400,
                )
        return web.json_response({"result": None})

    async def websocket(request: web.Request) -> web.WebSocketResponse:
        if request.headers.get("Origin") != origin:
            raise web.HTTPForbidden
        socket = web.WebSocketResponse(max_msg_size=MAX_MESSAGE_SIZE, heartbeat=30)
        await socket.prepare(request)
        sockets.add(socket)
        pending: dict[int, asyncio.Task[None]] = {}
        event_request_id: int | None = None
        discovered: dict[str, DiscoverySnapshot] = {}
        first_discovery = True

        def forget(task: asyncio.Task[None]) -> None:
            nonlocal event_request_id
            request_id = int(task.get_name())
            pending.pop(request_id, None)
            if event_request_id == request_id:
                event_request_id = None

        try:
            try:
                async with asyncio.timeout(5):
                    auth = await socket.receive_json()
            except TimeoutError, ValueError, TypeError:
                await socket.close(code=1008, message=b"Authentication required")
                return socket
            supplied = auth.get("token") if isinstance(auth, dict) else None
            if (
                not isinstance(supplied, str)
                or not supplied.isascii()
                or not secrets.compare_digest(supplied, token)
            ):
                await socket.close(code=1008, message=b"Authentication required")
                return socket
            await socket.send_json({"type": "ready", "version": 1})
            authenticated.add(socket)
            if client_connected is not None:
                client_connected.set()
            async for incoming in socket:
                if incoming.type != WSMsgType.TEXT:
                    await socket.close(code=1003, message=b"Text messages required")
                    break
                try:
                    message = json.loads(incoming.data)
                except ValueError:
                    await socket.close(code=1008, message=b"Invalid message")
                    break
                if (
                    not isinstance(message, dict)
                    or type(message.get("id")) is not int
                    or message["id"] < 0
                ):
                    await socket.close(code=1008, message=b"Invalid message")
                    break
                if message["id"] in pending:
                    await socket.close(code=1008, message=b"Duplicate request ID")
                    break
                if message.get("type") == "device/events-stop":
                    if (
                        event_request_id is not None
                        and message.get("stream") == event_request_id
                    ):
                        event_task = pending.get(event_request_id)
                        if event_task is not None:
                            event_task.cancel()
                            await asyncio.gather(event_task, return_exceptions=True)
                        event_request_id = None
                    await socket.send_json({"id": message["id"], "result": None})
                    continue
                if message.get("type") == "device/events-start":
                    event_task = (
                        pending.get(event_request_id)
                        if event_request_id is not None
                        else None
                    )
                    if event_task is not None:
                        event_task.cancel()
                        await asyncio.gather(event_task, return_exceptions=True)
                    if len(pending) >= MAX_PENDING:
                        await socket.send_json(
                            {
                                "id": message["id"],
                                "error": {
                                    "code": "busy",
                                    "message": "Too many requests.",
                                },
                            }
                        )
                        continue
                    event_request_id = message["id"]
                    task = asyncio.create_task(
                        _stream_events(socket, registry, message),
                        name=str(message["id"]),
                    )
                    pending[message["id"]] = task
                    task.add_done_callback(forget)
                    continue
                if len(pending) >= MAX_PENDING:
                    await socket.send_json(
                        {
                            "id": message["id"],
                            "error": {"code": "busy", "message": "Too many requests."},
                        }
                    )
                    continue
                startup = _initial_scan_for_request(initial, first_discovery, message)
                first_discovery = (
                    first_discovery and message.get("type") != "devices/discover"
                )
                task = asyncio.create_task(
                    _respond(
                        socket,
                        registry,
                        message,
                        discovered,
                        startup,
                        catalog,
                        view_cache,
                        read_coordinator,
                        firmware_catalog,
                        startup_errors,
                        startup_cancel,
                        firmware_updates,
                        firmware_online,
                    ),
                    name=str(message["id"]),
                )
                pending[message["id"]] = task
                task.add_done_callback(forget)
        finally:
            tasks = tuple(pending.values())
            for task in tasks:
                task.cancel()
            await asyncio.gather(*tasks, return_exceptions=True)
            sockets.discard(socket)
            authenticated.discard(socket)
        return socket

    async def shutdown(application: web.Application) -> None:
        await firmware_updates.close()
        if client_connected is not None:
            client_connected.set()
        for socket in tuple(sockets):
            await socket.close(code=1001, message=b"Server shutting down")

    app.router.add_get("/", index)
    app.router.add_get("/app.js", script)
    app.router.add_get("/api/websocket", websocket)
    app.router.add_post("/api/application-upload", upload_application)
    app.router.add_post("/api/firmware-upload", upload_firmware)
    app.router.add_post("/api/firmware-catalog-upgrade", catalog_firmware)
    app.router.add_post("/api/application-update", catalog_application)
    app.router.add_post("/api/application-replace", catalog_application)
    app.router.add_post("/api/application-catalog-install", catalog_application)
    app.router.add_post("/api/application-license", upload_license)
    app.on_shutdown.append(shutdown)
    return app


def _open_browser(url: str) -> None:
    try:
        opened = webbrowser.open(url)
    except OSError, webbrowser.Error:
        opened = False
    if not opened:
        print("Could not open a browser; use the private URL above.", file=sys.stderr)  # noqa: T201


def _open_if_no_client(url: str, client_connected: Event) -> None:
    if not client_connected.wait(BROWSER_RECONNECT_WAIT):
        _open_browser(url)


def run_server(config_path: Path, port: int) -> None:
    """Run the local server and open its private URL if no existing tab connects."""
    registry = DeviceRegistry(config_path)
    token = registry.web_access_token()
    client_connected = Event()
    url = f"http://127.0.0.1:{port}/#{token}"

    def on_listening(_message: str) -> None:
        print(f"Open this private URL in your browser: {url}", flush=True)  # noqa: T201
        Thread(
            target=_open_if_no_client, args=(url, client_connected), daemon=True
        ).start()

    web.run_app(
        create_app(
            registry,
            token,
            port,
            client_connected,
            startup_discovery=True,
            startup_device_refresh=True,
        ),
        host="127.0.0.1",
        port=port,
        print=on_listening,
    )
