"""Answer commands about firmware images and ACAP packages in local folders."""

import asyncio
from typing import TYPE_CHECKING, Any

from app.application import operations
from app.application.acap_catalog import Package
from app.application.errors import ErrorKind, OperationError
from app.application.firmware_catalog import compare_version, match_image
from app.application.firmware_updates import FirmwareUpdate
from app.web.server.catalogs import _firmware_image
from app.web.server.state import _Command
from app.web.server.view_cache import _save_view_cache, _saved_identity

if TYPE_CHECKING:
    from app.web.server.state import _Request, _ServerState

ACAP_SCAN_RUNNING = "ACAP scan is still running. Try again shortly."


async def _read_online_firmware(request: _Request) -> object:
    return await request.server.firmware_online.read()


async def _check_online_firmware(request: _Request) -> object:
    identifier = request.message.get("device")
    if identifier is not None and (not isinstance(identifier, str) or not identifier):
        raise ValueError
    return await request.server.firmware_online.start(identifier)


async def _download_firmware(request: _Request) -> object:
    identifier = request.message.get("device")
    version = request.message.get("version")
    if (
        not isinstance(identifier, str)
        or not identifier
        or not isinstance(version, str)
        or not version
    ):
        raise ValueError
    return await request.server.firmware_online.start_download(identifier, version)


async def _read_firmware_releases(request: _Request) -> object:
    identifier = request.message.get("device")
    if not isinstance(identifier, str) or not identifier:
        raise ValueError
    return await request.server.firmware_online.releases(identifier)


async def _read_firmware_catalog(request: _Request) -> object:
    server = request.server
    return await _match_firmware(server, await server.firmware_catalog.read())


async def _scan_firmware_catalog(request: _Request) -> object:
    server = request.server
    return await _match_firmware(server, await server.firmware_catalog.scan())


async def _match_firmware(
    server: _ServerState, catalog: dict[str, Any]
) -> dict[str, Any]:
    """Add the images that suit each saved device, using what is known locally."""
    cached = await asyncio.to_thread(server.cache.read)
    parked = await asyncio.to_thread(server.registry.web_firmware_parked)
    matches: dict[str, list[dict[str, object]]] = {}
    devices: dict[str, dict[str, str]] = {}
    for record in server.registry.load().values():
        views = cached["devices"].get(record.serial, {})
        health = _saved_identity(views, record.serial)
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
            "refresh_error": server.startup_errors.get(record.serial, ""),
            "parked": parked.get(record.serial, ""),
        }
        matches[record.serial] = []
        for entry in catalog["images"]:
            image = _firmware_image(entry)
            reason = match_image(image, model, hardware_id)
            comparison: str = compare_version(image.version, installed)
            if comparison == "not_newer":
                # Older images are offered for a reviewed downgrade; the same
                # version is not offered at all.
                if compare_version(installed, image.version) != "newer":
                    continue
                comparison = "older"
            if reason:
                matches[record.serial].append(
                    {"image": entry, "reason": reason, "comparison": comparison}
                )
    return {**catalog, "matches": matches, "devices": devices}


async def _park_firmware(request: _Request) -> object:
    """Park a device's update notice at a version, or unpark it with ""."""
    identifier = request.message.get("device")
    version = request.message.get("version")
    if (
        not isinstance(identifier, str)
        or not identifier
        or not isinstance(version, str)
    ):
        raise ValueError
    server = request.server
    record = server.registry.resolve(identifier)
    await asyncio.to_thread(
        server.registry.park_firmware, record.serial, version or None
    )
    return await _match_firmware(server, await server.firmware_catalog.read())


async def _read_firmware_updates(request: _Request) -> object:
    return request.server.firmware_updates.read()


async def _recheck_firmware_updates(request: _Request) -> object:
    return request.server.firmware_updates.recheck()


async def _skip_firmware_update(request: _Request) -> object:
    identifier = request.message.get("job")
    if identifier is not None and not isinstance(identifier, str):
        raise ValueError
    return request.server.firmware_updates.skip(identifier)


async def _start_firmware_updates(request: _Request) -> object:
    """Queue the reviewed updates if every image still suits its device."""
    server, message = request.server, request.message
    selected = message.get("devices")
    concurrency = message.get("concurrency")
    if (
        message.get("confirmed") is not True
        or not isinstance(selected, list)
        or not selected
        or len(selected) > 1000
        or type(concurrency) is not int
    ):
        raise ValueError
    catalog = await _match_firmware(server, await server.firmware_catalog.read())
    jobs = []
    for item in selected:
        if (
            not isinstance(item, dict)
            or not isinstance(item.get("device"), str)
            or not isinstance(item.get("previous"), dict)
        ):
            raise ValueError
        record = server.registry.resolve(item["device"])
        entry = next(
            (
                match["image"]
                for match in catalog["matches"].get(record.serial, [])
                if match["image"]["filename"] == item.get("filename")
                and match["image"]["digest"] == item.get("digest")
                and match["comparison"] != "older"
            ),
            None,
        )
        if entry is None:
            msg = (
                "Selected firmware is no longer available for this device. "
                "Refresh updates."
            )
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        jobs.append(
            FirmwareUpdate(record, _firmware_image(entry), dict(item["previous"]))
        )
    return server.firmware_updates.start(jobs, concurrency)


async def _read_acap_catalog(request: _Request) -> object:
    return await request.server.catalog.read()


async def _scan_acap_catalog(request: _Request) -> object:
    return await request.server.catalog.scan()


async def _read_applications(request: _Request) -> object:
    """List the applications on all saved devices, from what was last read."""
    return await request.server.application_checks.read(request.server)


async def _check_applications(request: _Request) -> object:
    """Start reading all saved devices, or one, and return the list as it is now."""
    serial = request.device().serial if "device" in request.message else None
    return await request.server.application_checks.start(request.server, serial)


async def _available_packages(request: _Request) -> list[Package]:
    catalog = await request.server.catalog.read()
    if catalog["error"]:
        # The server's folder is at fault, not a device, so no device advice fits.
        raise OperationError(catalog["error"], kind=ErrorKind.VALIDATION)
    return [Package(**entry) for entry in catalog["packages"]]


def _package_identity(packages: list[Package]) -> tuple[str, ...]:
    """Share a read only between requests that compare the same packages."""
    return tuple(f"{package.filename}:{package.digest}" for package in packages)


async def _read_acap_updates(request: _Request) -> object:
    server = request.server
    packages = await _available_packages(request)
    record = request.device()

    async def read() -> object:
        return await server.reads.read_device(
            lambda: operations.application_updates(record, packages)
        )

    async def save(result: object) -> object:
        return await _save_view_cache(server.cache, record.serial, "updates", result)

    return await server.reads.run(
        record.serial,
        "device/acap-updates",
        _package_identity(packages),
        read,
        save,
    )


async def _read_acap_install_candidates(request: _Request) -> object:
    packages = await _available_packages(request)
    record = request.device()

    async def read() -> object:
        return await request.server.reads.read_device(
            lambda: operations.application_install_candidates(record, packages)
        )

    return await request.server.reads.run(
        record.serial,
        "device/acap-install-candidates",
        _package_identity(packages),
        read,
    )


CATALOG_COMMANDS = {
    "applications/check": _Command(_check_applications, ACAP_SCAN_RUNNING),
    "applications/overview": _Command(_read_applications, ACAP_SCAN_RUNNING),
    "acap/catalog": _Command(_read_acap_catalog, ACAP_SCAN_RUNNING),
    "acap/scan": _Command(_scan_acap_catalog, ACAP_SCAN_RUNNING),
    "device/acap-install-candidates": _Command(_read_acap_install_candidates),
    "device/acap-updates": _Command(_read_acap_updates),
    "firmware/catalog": _Command(_read_firmware_catalog),
    "firmware/check-online": _Command(_check_online_firmware),
    "firmware/download": _Command(_download_firmware),
    "firmware/online": _Command(_read_online_firmware),
    "firmware/park": _Command(_park_firmware),
    "firmware/releases": _Command(_read_firmware_releases),
    "firmware/scan": _Command(_scan_firmware_catalog),
    "firmware/updates": _Command(_read_firmware_updates),
    "firmware/updates-recheck": _Command(_recheck_firmware_updates),
    "firmware/updates-skip": _Command(_skip_firmware_update),
    "firmware/updates-start": _Command(_start_firmware_updates),
}
