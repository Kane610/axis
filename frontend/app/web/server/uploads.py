"""Receive files from the browser, or take them from a catalog folder, and install them."""

import asyncio
import json
import re
import secrets
from tempfile import TemporaryFile
from typing import IO, TYPE_CHECKING, Any
from urllib.parse import unquote

from aiohttp import web

from app.application import operations
from app.application.acap_catalog import PackageError, snapshot_package
from app.application.errors import OperationError, StorageError
from app.application.firmware_catalog import FirmwareCatalogError
from app.web.server.catalogs import _snapshot_firmware
from app.web.server.errors import device_error_text

if TYPE_CHECKING:
    from app.application.firmware_catalog import FirmwareImage
    from app.application.records import DeviceRecord
    from app.web.server.state import _ServerState

MAX_APPLICATION_PACKAGE_SIZE = 1024 * 1024 * 1024
MAX_APPLICATION_LICENSE_SIZE = 1024 * 1024
APPLICATION_UPLOAD_TIMEOUT = 1800
CHUNK_SIZE = 256 * 1024
APPLICATION_UPLOAD_BUSY = "Another application upload is in progress."
UPLOAD_BUSY = "Another upload is in progress."


class _Uploads:
    """Handle one upload at a time for the whole server."""

    def __init__(
        self, state: _ServerState, origins: frozenset[str], token: str
    ) -> None:
        """Accept requests from these origins that carry the access token."""
        self._state = state
        self._origins = origins
        self._token = token
        self._lock = asyncio.Lock()

    def add_routes(self, router: web.UrlDispatcher) -> None:
        """Serve the upload and install endpoints."""
        router.add_post("/api/application-upload", self._application)
        router.add_post("/api/firmware-upload", self._firmware)
        router.add_post("/api/firmware-catalog-upgrade", self._catalog_firmware)
        router.add_post("/api/application-update", self._catalog_application)
        router.add_post("/api/application-replace", self._catalog_application)
        router.add_post("/api/application-catalog-install", self._catalog_application)
        router.add_post("/api/application-license", self._license)

    def _authorize(self, request: web.Request) -> None:
        supplied = request.headers.get("X-Axis-Token", "")
        if (
            request.headers.get("Origin") not in self._origins
            or not supplied.isascii()
            or not secrets.compare_digest(supplied, self._token)
        ):
            raise web.HTTPForbidden

    async def _application(self, request: web.Request) -> web.Response:  # noqa: PLR0911
        self._authorize(request)
        if self._lock.locked():
            return _error(APPLICATION_UPLOAD_BUSY, status=409)
        try:
            size = _confirmed_size(request, MAX_APPLICATION_PACKAGE_SIZE)
            _check_filename(_header(request, "X-Axis-Filename"), ".eap")
            record = self._device(request)
        except StorageError as exc:
            return _error(str(exc))
        except ValueError:
            return _error(
                "Choose a non-empty .eap file up to 1 GiB and confirm the installation."
            )
        async with self._lock:
            try:
                with TemporaryFile() as package:
                    await _receive(request, package, size)
                    await self._state.reads.mutate(
                        record.serial,
                        lambda: operations.install_application(
                            record, package, confirmed=True
                        ),
                    )
            except ValueError:
                return _error("The package upload was incomplete or too large.")
            except OSError, TimeoutError:
                return _error("Could not receive the application package.")
            except OperationError as exc:
                return _operation_error(exc, include_code=False)
        return _done()

    async def _firmware(self, request: web.Request) -> web.Response:  # noqa: PLR0911
        self._authorize(request)
        if self._lock.locked():
            return _error(UPLOAD_BUSY, status=409)
        try:
            size = _confirmed_size(request, MAX_APPLICATION_PACKAGE_SIZE)
            _check_filename(_header(request, "X-Axis-Filename"), ".bin")
            options = _firmware_options(
                json.loads(_header(request, "X-Axis-Firmware-Options"))
            )
            record = self._device(request)
        except StorageError as exc:
            return _error(str(exc))
        except ValueError:
            return _error(
                "Choose a non-empty .bin file and confirm the firmware upgrade."
            )
        async with self._lock:
            try:
                with TemporaryFile() as firmware:
                    await _receive(request, firmware, size)
                    await self._upgrade(record, firmware, options)
            except StorageError as exc:
                return _error(str(exc))
            except ValueError:
                return _error("The firmware upload was incomplete or too large.")
            except OSError, TimeoutError:
                return _error("Could not receive the firmware file.")
            except OperationError as exc:
                return _operation_error(exc)
        return _done()

    async def _catalog_firmware(self, request: web.Request) -> web.Response:
        self._authorize(request)
        registry = self._state.registry
        try:
            data, device_id, filename, digest = await _catalog_request(request)
            options = _firmware_options(data.get("options"))
            folder = registry.web_firmware_folder()
            if folder is None:
                msg = "No firmware folder is configured."
                raise FirmwareCatalogError(msg)
            record = registry.resolve(device_id)
        except (ValueError, StorageError, FirmwareCatalogError) as exc:
            return _error(str(exc) or "Invalid catalog request.")
        if self._lock.locked():
            return _error(UPLOAD_BUSY, status=409)
        async with self._lock:
            try:
                with TemporaryFile() as snapshot:
                    image = await asyncio.to_thread(
                        _snapshot_firmware, folder, filename, digest, snapshot
                    )
                    if registry.web_firmware_folder() != folder:
                        msg = "Firmware folder changed. Refresh before upgrading."
                        raise FirmwareCatalogError(msg)
                    await self._upgrade(record, snapshot, options, reviewed_image=image)
            except (StorageError, FirmwareCatalogError) as exc:
                return _error(str(exc))
            except OSError:
                return _error("Cannot prepare firmware for upload.")
            except OperationError as exc:
                return _operation_error(exc)
        return _done()

    async def _upgrade(
        self,
        record: DeviceRecord,
        firmware: IO[bytes],
        options: dict[str, Any],
        **reviewed: FirmwareImage,
    ) -> None:
        """Forget the device's saved views and upgrade it, with no other change running."""

        async def upgrade() -> None:
            await asyncio.to_thread(self._state.cache.invalidate_device, record.serial)
            await operations.upgrade_firmware(
                record,
                firmware,
                options["previous"],
                factory_default_mode=options["factory_default_mode"],
                auto_commit=options["auto_commit"],
                auto_rollback=options["auto_rollback"],
                confirmed=True,
                **reviewed,
            )

        await self._state.reads.mutate(record.serial, upgrade, exclusive=True)

    async def _catalog_application(self, request: web.Request) -> web.Response:
        """Install, update, or replace an application, depending on the endpoint."""
        self._authorize(request)
        registry = self._state.registry
        try:
            data, device_id, filename, digest = await _catalog_request(request)
            warnings = _warnings(data.get("warnings"))
            update: tuple[str, str, str] | None = None
            if request.path != "/api/application-catalog-install":
                version, status, vendor = (
                    data.get("version"),
                    data.get("status"),
                    data.get("vendor"),
                )
                if (
                    not isinstance(version, str)
                    or not isinstance(status, str)
                    or not status
                    or not isinstance(vendor, str)
                ):
                    raise ValueError
                update = version, status, vendor
            replacement: tuple[bool, tuple[str, ...]] | None = None
            if request.path == "/api/application-replace":
                remove = data.get("remove")
                if not isinstance(remove, bool):
                    raise ValueError
                replacement = remove, _warnings(data.get("install_warnings"))
            folder = registry.web_acap_folder()
            if folder is None:
                msg = "No ACAP folder is configured."
                raise PackageError(msg)
            record = registry.resolve(device_id)
        except (ValueError, StorageError, PackageError) as exc:
            return _error(str(exc) or "Invalid catalog request.")
        if self._lock.locked():
            return _error(APPLICATION_UPLOAD_BUSY, status=409)
        async with self._lock:
            try:
                with TemporaryFile() as snapshot:
                    package = await asyncio.to_thread(
                        snapshot_package, folder, filename, digest, snapshot
                    )
                    if registry.web_acap_folder() != folder:
                        msg = "ACAP folder changed. Refresh before continuing."
                        raise PackageError(msg)

                    async def apply_package() -> None:
                        if update is None:
                            await operations.install_catalog_application(
                                record,
                                snapshot,
                                package,
                                confirmed=True,
                                reviewed_warnings=warnings,
                            )
                            return
                        version, status, vendor = update
                        if replacement is None:
                            await operations.update_application(
                                record,
                                snapshot,
                                package,
                                version,
                                status,
                                confirmed=True,
                                reviewed_warnings=warnings,
                                reviewed_vendor=vendor,
                            )
                            return
                        remove, install_warnings = replacement
                        await operations.replace_catalog_application(
                            record,
                            snapshot,
                            package,
                            version,
                            status,
                            remove=remove,
                            confirmed=True,
                            reviewed_warnings=warnings,
                            reviewed_install_warnings=install_warnings,
                            reviewed_vendor=vendor,
                        )

                    await self._state.reads.mutate(record.serial, apply_package)
            except (PackageError, StorageError) as exc:
                return _error(str(exc))
            except OperationError as exc:
                return _operation_error(exc)
        return _done()

    async def _license(self, request: web.Request) -> web.Response:
        self._authorize(request)
        if self._lock.locked():
            return _error(APPLICATION_UPLOAD_BUSY, status=409)
        try:
            size = _confirmed_size(request, MAX_APPLICATION_LICENSE_SIZE)
            package = _header(request, "X-Axis-Package")
            version = _header(request, "X-Axis-Version")
            status = _header(request, "X-Axis-Status")
            license_status = _header(request, "X-Axis-License-Status")
            if not package:
                raise ValueError
            record = self._device(request)
        except StorageError as exc:
            return _error(str(exc))
        except ValueError:
            return _error(
                "Choose a non-empty license file up to 1 MiB and confirm the upload."
            )
        async with self._lock:
            try:
                with TemporaryFile() as license_file:
                    await _receive(request, license_file, size)
                    await self._state.reads.mutate(
                        record.serial,
                        lambda: operations.manage_application_license(
                            record,
                            package,
                            version,
                            status,
                            license_status,
                            license_file,
                            confirmed=True,
                        ),
                    )
            except ValueError, OSError, TimeoutError:
                return _error("Could not receive the license file.")
            except OperationError as exc:
                return _operation_error(exc, include_code=False)
        return _done()

    def _device(self, request: web.Request) -> DeviceRecord:
        """Find the device named in a header. Check the rest of the request first."""
        identifier = _header(request, "X-Axis-Device")
        if not identifier:
            raise ValueError
        return self._state.registry.resolve(identifier)


def _done() -> web.Response:
    return web.json_response({"result": None})


def _error(message: str, *, status: int = 400) -> web.Response:
    return web.json_response({"error": {"message": message}}, status=status)


def _operation_error(exc: OperationError, *, include_code: bool = True) -> web.Response:
    """Report a device failure, and whether the change may have happened anyway."""
    error: dict[str, object] = {
        "message": device_error_text(exc),
        "outcome_unknown": exc.outcome_unknown,
    }
    if include_code:
        error["device_code"] = exc.device_code
    return web.json_response({"error": error}, status=400)


def _header(request: web.Request, name: str) -> str:
    """Decode a header that the browser percent-encoded to allow any text."""
    return unquote(request.headers.get(name, ""), errors="strict")


def _confirmed_size(request: web.Request, limit: int) -> int:
    """Return the announced size of a confirmed, non-empty upload."""
    size = request.content_length
    if (
        request.headers.get("X-Axis-Confirmed") != "true"
        or size is None
        or not 0 < size <= limit
    ):
        raise ValueError
    return size


def _check_filename(filename: str, suffix: str) -> None:
    if (
        not filename.lower().endswith(suffix)
        or "/" in filename
        or "\\" in filename
        or len(filename) > 255
    ):
        raise ValueError


async def _receive(request: web.Request, file: IO[bytes], size: int) -> None:
    """Write exactly the announced number of bytes, ready to be read from the start."""
    received = 0
    async with asyncio.timeout(APPLICATION_UPLOAD_TIMEOUT):
        async for chunk in request.content.iter_chunked(CHUNK_SIZE):
            received += len(chunk)
            if received > size:
                raise ValueError
            await asyncio.to_thread(file.write, chunk)
    if received != size:
        raise ValueError
    await asyncio.to_thread(file.seek, 0)


async def _catalog_request(
    request: web.Request,
) -> tuple[dict[str, Any], str, str, str]:
    """Return the body, device, filename, and digest of a confirmed request."""
    data = await request.json()
    if not isinstance(data, dict):
        raise ValueError
    device_id, filename, digest = (
        data.get("device"),
        data.get("filename"),
        data.get("digest"),
    )
    if (
        not isinstance(device_id, str)
        or not device_id
        or not isinstance(filename, str)
        or not filename
        or not isinstance(digest, str)
        or not re.fullmatch(r"[a-f0-9]{64}", digest)
        or data.get("confirmed") is not True
    ):
        raise ValueError
    return data, device_id, filename, digest


def _firmware_options(options: object) -> dict[str, Any]:
    if (
        not isinstance(options, dict)
        or not isinstance(options.get("previous"), dict)
        or options.get("factory_default_mode") not in ("none", "soft", "hard")
        or options.get("auto_commit") not in ("never", "boot", "started", "default")
        or not isinstance(options.get("auto_rollback"), str)
    ):
        raise ValueError
    return options


def _warnings(value: object) -> tuple[str, ...]:
    """Return the compatibility warnings that the user has reviewed."""
    if (
        not isinstance(value, list)
        or len(value) > 10
        or any(not isinstance(warning, str) or len(warning) > 256 for warning in value)
    ):
        raise ValueError
    return tuple(value)
