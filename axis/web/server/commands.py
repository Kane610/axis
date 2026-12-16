"""Dispatch WebSocket commands to the server's features."""

import asyncio
from datetime import UTC, datetime
from typing import TYPE_CHECKING, Any

from axis.application import operations
from axis.application.acap_catalog import Package
from axis.application.errors import ErrorKind, OperationError, StorageError
from axis.application.firmware_catalog import (
    compare_version,
    match_image,
)
from axis.application.firmware_updates import (
    FirmwareUpdate,
    FirmwareUpdates,
)
from axis.application.records import DiscoverySnapshot
from axis.web.cache import DeviceViewCache
from axis.web.server.catalogs import _AcapCatalog, _firmware_image, _FirmwareCatalog
from axis.web.server.coordination import _DeviceReadCoordinator, _WebResult
from axis.web.server.device_commands import (
    _configuration_resource_identity,
    _mdnssd_property,
    _saved_operation,
)
from axis.web.server.devices import _configure_saved, _connect_discovered
from axis.web.server.discovery import _StartupDiscovery, _web_discovery
from axis.web.server.settings import _browse_folders, _configure_server
from axis.web.server.view_cache import (
    _cache_view,
    _cache_view_data,
    _read_device_cache,
    _save_view_cache,
)

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from aiohttp import web

    from axis.application.discovery import DiscoveredDevice
    from axis.application.storage import DeviceRegistry
    from axis.web.firmware_online import OnlineFirmwareChecks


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
            return await read_coordinator.read_device(
                lambda: _saved_operation(registry, command, message, record=record)
            )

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
