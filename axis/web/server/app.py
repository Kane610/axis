"""Put the web application together: its parts, page routes, and access checks."""

import asyncio
from importlib.resources import files
from typing import TYPE_CHECKING

from aiohttp import web

from axis.application.firmware_updates import FirmwareUpdates
from axis.application.sessions import DeviceSessions
from axis.web.cache import DeviceViewCache
from axis.web.firmware_online import OnlineFirmwareChecks
from axis.web.server.access import WebAccess
from axis.web.server.background import _Background
from axis.web.server.catalogs import _AcapCatalog, _FirmwareCatalog
from axis.web.server.connections import MAX_MESSAGE_SIZE, _Clients, _Connection
from axis.web.server.coordination import _DeviceReadCoordinator
from axis.web.server.firmware_jobs import _FirmwareJobs
from axis.web.server.state import _ServerState
from axis.web.server.uploads import _Uploads

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable
    from threading import Event

    from axis.application.storage import DeviceRegistry


def create_app(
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
    access = access or WebAccess(port)
    origins = access.origins
    clients = _Clients()
    sessions = DeviceSessions()
    cache = DeviceViewCache(registry.path)
    reads = _DeviceReadCoordinator(sessions)
    firmware_catalog = _FirmwareCatalog(registry)
    jobs = _FirmwareJobs(registry, cache, reads, clients)
    progress_changed = asyncio.Event()
    state = _ServerState(
        cache=cache,
        catalog=_AcapCatalog(registry),
        firmware_catalog=firmware_catalog,
        firmware_online=OnlineFirmwareChecks(registry, cache, firmware_catalog.refresh),
        firmware_updates=FirmwareUpdates(
            jobs.execute, verify=jobs.recheck, on_change=progress_changed.set
        ),
        reads=reads,
        registry=registry,
        startup_cancel=asyncio.Event(),
        startup_errors={},
    )
    background = _Background(
        state,
        clients,
        progress_changed,
        discover=startup_discovery,
        refresh_devices=startup_device_refresh,
    )

    async def websocket(request: web.Request) -> web.WebSocketResponse:
        if request.headers.get("Origin") not in origins:
            raise web.HTTPForbidden
        socket = web.WebSocketResponse(max_msg_size=MAX_MESSAGE_SIZE, heartbeat=30)
        await socket.prepare(request)
        clients.open.add(socket)
        connection = _Connection(state, clients, socket, background.discovery)
        try:
            if await connection.authenticate(token):
                if client_connected is not None:
                    client_connected.set()
                await connection.serve()
        finally:
            await connection.close()
            clients.open.discard(socket)
            clients.authenticated.discard(socket)
        return socket

    async def shutdown(_application: web.Application) -> None:
        await state.firmware_updates.close()
        if client_connected is not None:
            client_connected.set()
        await clients.close()

    async def close_device_sessions(_application: web.Application) -> None:
        await sessions.close()

    app = web.Application(
        client_max_size=MAX_MESSAGE_SIZE, middlewares=[_access_check(access)]
    )
    app.router.add_get("/", _static_file("index.html", "text/html"))
    app.router.add_get("/app.js", _static_file("app.js", "application/javascript"))
    app.router.add_get("/api/websocket", websocket)
    _Uploads(state, origins, token).add_routes(app.router)
    app.on_startup.append(background.start)
    app.on_shutdown.append(shutdown)
    app.on_cleanup.append(background.stop)
    app.on_cleanup.append(close_device_sessions)
    return app


def _static_file(
    name: str, content_type: str
) -> Callable[[web.Request], Awaitable[web.Response]]:
    """Serve one packaged file."""

    async def serve(_request: web.Request) -> web.Response:
        return web.Response(
            body=files("axis.web").joinpath("static", name).read_bytes(),
            content_type=content_type,
        )

    return serve


def _access_check(
    access: WebAccess,
) -> Callable[..., Awaitable[web.StreamResponse]]:
    """Answer only under accepted names, and limit what the page may load."""
    authorities = access.authorities
    policy = (
        f"default-src 'self'; connect-src 'self' {access.connect_sources()}; "
        "style-src 'self' 'unsafe-inline'; object-src 'none'; "
        "base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
    )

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
        response.headers["Content-Security-Policy"] = policy
        return response

    return guard
