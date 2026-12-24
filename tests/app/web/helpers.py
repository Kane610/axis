"""Connect to the web server under test and send WebSocket commands."""

import asyncio
import hashlib
from importlib.resources import files
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

from app.application.firmware_updates import FirmwareUpdates
from app.web.cache import DeviceViewCache
from app.web.firmware_online import OnlineFirmwareChecks
from app.web.server.application_checks import _ApplicationChecks
from app.web.server.catalogs import _AcapCatalog, _FirmwareCatalog
from app.web.server.coordination import _DeviceReadCoordinator
from app.web.server.state import _Request, _ServerState

if TYPE_CHECKING:
    from typing import Any

    from aiohttp import ClientWebSocketResponse
    from aiohttp.test_utils import TestClient

    from app.application.storage import DeviceRegistry


HOST = "127.0.0.1:8765"


HEADERS = {"Host": HOST, "Origin": f"http://{HOST}"}


TOKEN = "test-token"


BUILD = hashlib.sha256(
    files("app.web").joinpath("static", "app.js").read_bytes()
).hexdigest()


async def connect(client: TestClient) -> ClientWebSocketResponse:
    """Open and authenticate a WebSocket."""
    socket = await client.ws_connect("/api/websocket", headers=HEADERS)
    await socket.send_json({"token": TOKEN})
    assert await socket.receive_json() == {
        "type": "ready",
        "version": 1,
        "build": BUILD,
    }
    return socket


async def command(socket: ClientWebSocketResponse, **message: object) -> dict[str, Any]:
    """Send one command and return its response."""
    await socket.send_json({"id": 1, **message})
    while True:
        result = await socket.receive_json()
        if result.get("type") not in {
            "firmware/updates-changed",
            "device/identity-updated",
        }:
            return result


def offline_request(
    registry: DeviceRegistry,
    message: dict[str, Any],
    *,
    reads: _DeviceReadCoordinator | None = None,
    socket: MagicMock | None = None,
) -> _Request:
    """Build one command for a server that is not running."""
    cache = DeviceViewCache(registry.path)
    return _Request(
        _ServerState(
            application_checks=_ApplicationChecks(),
            cache=cache,
            catalog=_AcapCatalog(registry),
            firmware_catalog=_FirmwareCatalog(registry),
            firmware_online=OnlineFirmwareChecks(registry, cache),
            firmware_updates=FirmwareUpdates(AsyncMock()),
            reads=reads or _DeviceReadCoordinator(),
            registry=registry,
            startup_cancel=asyncio.Event(),
            startup_errors={},
        ),
        socket or MagicMock(),
        message,
    )
