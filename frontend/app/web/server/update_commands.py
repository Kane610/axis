"""Answer commands about the batch of updates that the server carries out."""

from typing import TYPE_CHECKING, Any

from app.application.application_updates import ApplicationUpdate
from app.application.errors import ErrorKind, OperationError
from app.application.firmware_updates import FirmwareUpdate
from app.web.server.catalog_commands import (
    ACAP_SCAN_RUNNING,
    _available_packages,
    _match_firmware,
)
from app.web.server.catalogs import _firmware_image
from app.web.server.state import _Command
from app.web.server.uploads import _warnings

if TYPE_CHECKING:
    from app.web.server.state import _Request

MAX_BATCH = 1000


async def _read_progress(request: _Request) -> object:
    return request.server.updates.read()


async def _recheck(request: _Request) -> object:
    return request.server.updates.recheck()


async def _skip(request: _Request) -> object:
    identifier = request.message.get("job")
    if identifier is not None and not isinstance(identifier, str):
        raise ValueError
    return request.server.updates.skip(identifier)


def _confirmed_batch(message: dict[str, Any]) -> tuple[list[dict[str, Any]], int]:
    """Return the reviewed updates, and how many devices to update at a time."""
    selected, concurrency = message.get("updates"), message.get("concurrency")
    if (
        message.get("confirmed") is not True
        or not isinstance(selected, list)
        or not selected
        or not all(
            isinstance(item, dict) and isinstance(item.get("device"), str)
            for item in selected
        )
        or type(concurrency) is not int
    ):
        raise ValueError
    if len(selected) > MAX_BATCH:
        msg = f"Choose at most {MAX_BATCH} updates at a time."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    return selected, concurrency


async def _start_applications(request: _Request) -> object:
    """Queue the reviewed updates if every package is still in the folder."""
    selected, concurrency = _confirmed_batch(request.message)
    replace = request.message.get("replace")
    if not isinstance(replace, bool):
        raise ValueError
    packages = {
        (package.filename, package.digest): package
        for package in await _available_packages(request)
    }
    jobs = []
    for item in selected:
        version, status, vendor = (
            item.get("version"),
            item.get("status"),
            item.get("vendor"),
        )
        if (
            not isinstance(version, str)
            or not isinstance(status, str)
            or not isinstance(vendor, str)
        ):
            raise ValueError
        package = packages.get((str(item.get("filename")), str(item.get("digest"))))
        if package is None:
            msg = "A selected package is no longer in the ACAP folder. Check devices."
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        jobs.append(
            ApplicationUpdate(
                request.server.registry.resolve(item["device"]),
                package,
                version,
                status,
                vendor,
                _warnings(item.get("warnings")),
                _warnings(item.get("install_warnings")),
                replace,
            )
        )
    return request.server.updates.start(jobs, concurrency)


async def _start_firmware(request: _Request) -> object:
    """Queue the reviewed updates if every image still suits its device."""
    server = request.server
    selected, concurrency = _confirmed_batch(request.message)
    catalog = await _match_firmware(server, await server.firmware_catalog.read())
    jobs = []
    for item in selected:
        if not isinstance(item.get("previous"), dict):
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
    return server.updates.start(jobs, concurrency)


UPDATE_COMMANDS = {
    "updates/progress": _Command(_read_progress),
    "updates/recheck": _Command(_recheck),
    "updates/skip": _Command(_skip),
    "updates/start-applications": _Command(_start_applications, ACAP_SCAN_RUNNING),
    "updates/start-firmware": _Command(_start_firmware),
}
