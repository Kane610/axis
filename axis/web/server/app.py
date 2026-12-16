"""Create the web application: routes, access checks, uploads, and the WebSocket."""

import asyncio
from datetime import UTC, datetime
from importlib.resources import files
import json
import logging
import secrets
from tempfile import TemporaryFile
from typing import TYPE_CHECKING

from aiohttp import WSMsgType, web

from axis.application import operations
from axis.application.errors import ErrorKind, OperationError, StorageError
from axis.application.firmware_catalog import (
    FirmwareCatalogError,
    compare_version,
)
from axis.application.firmware_updates import (
    FirmwareUpdate,
    FirmwareUpdates,
    verify_update,
)
from axis.application.sessions import DeviceSessions
from axis.web.cache import DeviceViewCache
from axis.web.firmware_online import OnlineFirmwareChecks
from axis.web.server.access import WebAccess
from axis.web.server.catalogs import (
    _AcapCatalog,
    _FirmwareCatalog,
    _snapshot_firmware,
)
from axis.web.server.commands import _execute
from axis.web.server.coordination import _DeviceReadCoordinator, _WebResult
from axis.web.server.discovery import _initial_scan_for_request, _StartupDiscovery
from axis.web.server.events import _stream_events
from axis.web.server.notices import _cache_change, _relay_cache_change
from axis.web.server.state import _Request, _ServerState
from axis.web.server.uploads import APPLICATION_UPLOAD_TIMEOUT, _Uploads
from axis.web.server.websocket import _respond

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable
    from threading import Event

    from axis.application.records import DiscoverySnapshot
    from axis.application.storage import DeviceRegistry

LOGGER = logging.getLogger(__name__)
MAX_MESSAGE_SIZE = 1024 * 1024
MAX_PENDING = 8
STARTUP_DEVICE_READ_CONCURRENCY = 4


def create_app(  # noqa: C901
    registry: DeviceRegistry,
    token: str,
    port: int,
    client_connected: Event | None = None,
    *,
    startup_discovery: bool = False,
    startup_device_refresh: bool = False,
    access: WebAccess | None = None,
) -> web.Application:
    """Create the web application, reachable only under the names in ``access``.

    Without ``access`` it answers only browsers that use 127.0.0.1 and ``port``.
    """
    app = web.Application(client_max_size=MAX_MESSAGE_SIZE)
    access = access or WebAccess(port)
    authorities = access.authorities
    origins = access.origins
    connect_sources = access.connect_sources()

    sockets: set[web.WebSocketResponse] = set()
    authenticated: set[web.WebSocketResponse] = set()
    catalog = _AcapCatalog(registry)
    firmware_catalog = _FirmwareCatalog(registry)
    view_cache = DeviceViewCache(registry.path)
    firmware_online = OnlineFirmwareChecks(
        registry, view_cache, firmware_catalog.refresh
    )
    online_task: asyncio.Task[None] | None = None
    device_sessions = DeviceSessions()
    read_coordinator = _DeviceReadCoordinator(device_sessions)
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

    state = _ServerState(
        cache=view_cache,
        catalog=catalog,
        firmware_catalog=firmware_catalog,
        firmware_online=firmware_online,
        firmware_updates=firmware_updates,
        reads=read_coordinator,
        registry=registry,
        startup_cancel=startup_cancel,
        startup_errors=startup_errors,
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
                        _Request(
                            state,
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

    async def close_device_sessions(application: web.Application) -> None:
        await device_sessions.close()

    app.on_cleanup.append(close_device_sessions)

    @web.middleware
    async def guard(
        request: web.Request,
        handler: Callable[[web.Request], Awaitable[web.StreamResponse]],
    ) -> web.StreamResponse:
        if request.host not in authorities:
            raise web.HTTPForbidden
        response = await handler(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = (
            f"default-src 'self'; connect-src 'self' {connect_sources}; "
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

    async def websocket(request: web.Request) -> web.WebSocketResponse:
        if request.headers.get("Origin") not in origins:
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
                if message.get("type") == "cache/notify":
                    change = _cache_change(message.get("change"))
                    if change is None:
                        await socket.send_json(
                            {
                                "id": message["id"],
                                "error": {
                                    "code": "invalid_request",
                                    "message": "Invalid command or arguments.",
                                },
                            }
                        )
                        continue
                    await _relay_cache_change(authenticated, socket, change)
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
                    _respond(_Request(state, socket, message, discovered, startup)),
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
    _Uploads(state, origins, token).add_routes(app.router)
    app.on_shutdown.append(shutdown)
    return app
