"""Connect to the web server under test and send WebSocket commands."""

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from typing import Any

    from aiohttp import ClientWebSocketResponse
    from aiohttp.test_utils import TestClient


HOST = "127.0.0.1:8765"


HEADERS = {"Host": HOST, "Origin": f"http://{HOST}"}


TOKEN = "test-token"


async def connect(client: TestClient) -> ClientWebSocketResponse:
    """Open and authenticate a WebSocket."""
    socket = await client.ws_connect("/api/websocket", headers=HEADERS)
    await socket.send_json({"token": TOKEN})
    assert await socket.receive_json() == {"type": "ready", "version": 1}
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
