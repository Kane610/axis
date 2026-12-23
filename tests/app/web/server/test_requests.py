"""Test the device request log the web server keeps and its two commands."""

import asyncio
from typing import TYPE_CHECKING

import aiohttp
from aiohttp import web
import pytest

from app.application import operations
from app.application.diagnostics import request_trace_configs
from app.application.errors import ErrorKind, OperationError
from app.application.records import ConnectionSettings, DeviceRecord
from app.web import server
from app.web.server import commands as server_commands

from tests.app.web.helpers import TOKEN, command, connect, offline_request

if TYPE_CHECKING:
    from collections.abc import Callable
    from typing import Any

    from aiohttp.test_utils import TestServer

    from app.application.storage import DeviceRegistry


@pytest.fixture
async def device_server(aiohttp_server: Callable[..., Any]) -> TestServer:
    """Stand in for a device that answers one JSON API."""

    async def reply(_request: web.Request) -> web.Response:
        return web.json_response({"apiVersion": "1.0", "data": {}})

    app = web.Application()
    app.router.add_post("/axis-cgi/basicdeviceinfo.cgi", reply)
    return await aiohttp_server(app)


def _send_request(device_server: TestServer) -> Callable[..., Any]:
    """Fake an operation that sends one request to ``device_server``."""

    async def operation(*_args: object, **_kwargs: object) -> object:
        async with aiohttp.ClientSession(
            trace_configs=request_trace_configs()
        ) as session:
            response = await session.post(
                device_server.make_url("/axis-cgi/basicdeviceinfo.cgi"),
                json={"apiVersion": "1.0", "method": "getAllProperties"},
            )
            await response.read()
        return {"apiVersion": "1.0", "data": {}}

    return operation


def _local_device(registry: DeviceRegistry, port: int) -> None:
    registry.upsert(
        DeviceRecord("LOCAL", ConnectionSettings("127.0.0.1", "root", "pw", port=port))
    )


async def test_device_requests_lists_and_clears_command_requests(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    device_server: TestServer,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, Any],
) -> None:
    """Requests a command sends are listed for that device until cleared."""
    _local_device(registry, device_server.port)
    monkeypatch.setattr(operations, "probe_json_api", _send_request(device_server))
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765))
    socket = await connect(client)
    assert await command(socket, type="device/requests", device="LOCAL") == {
        "id": 1,
        "result": [],
    }
    probe = await command(
        socket,
        type="device/probe",
        device="LOCAL",
        path="/axis-cgi/basicdeviceinfo.cgi",
        method="getAllProperties",
        api_version="1.0",
    )
    assert "error" not in probe, probe
    entries = (await command(socket, type="device/requests", device="LOCAL"))["result"]
    expected = wire_results["device/requests"][0]
    assert [{**entry, "started_at": 0, "duration_ms": 0} for entry in entries] == [
        {**expected, "started_at": 0, "duration_ms": 0}
    ]
    other = await command(socket, type="device/requests", device="SERIAL")
    assert other == {"id": 1, "result": []}
    assert await command(socket, type="device/requests-clear", device="LOCAL") == {
        "id": 1,
        "result": None,
    }
    assert (await command(socket, type="device/requests", device="LOCAL"))[
        "result"
    ] == []
    await socket.close()


@pytest.mark.parametrize(
    ("web_proto", "port", "address"),
    [
        ("http", 0, "camera.local:80"),
        ("https", 0, "camera.local:443"),
        ("https", 8443, "camera.local:8443"),
    ],
)
def test_requests_are_found_under_the_port_requests_go_to(
    registry: DeviceRegistry, web_proto: str, port: int, address: str
) -> None:
    """A device saved without a port is found under its protocol's default port."""
    registry.upsert(
        DeviceRecord(
            "SERIAL",
            ConnectionSettings(
                "Camera.local", "root", "pw", port=port, web_proto=web_proto
            ),
        )
    )
    request = offline_request(registry, {"type": "device/requests", "device": "SERIAL"})
    assert server_commands._requests_address(request) == address


async def test_startup_work_is_recorded(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    device_server: TestServer,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Requests sent by the startup refresh show in the log too."""
    registry.remove("SERIAL")
    _local_device(registry, device_server.port)
    done = asyncio.Event()
    send = _send_request(device_server)

    async def read_health(record: DeviceRecord) -> object:
        await send()
        done.set()
        msg = "stop here"
        raise OperationError(msg, kind=ErrorKind.CONNECTION)

    monkeypatch.setattr(operations, "read_health", read_health)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_device_refresh=True)
    )
    await asyncio.wait_for(done.wait(), 2)
    socket = await connect(client)
    entries = (await command(socket, type="device/requests", device="LOCAL"))["result"]
    assert [entry["path"] for entry in entries] == ["/axis-cgi/basicdeviceinfo.cgi"]
    await socket.close()
