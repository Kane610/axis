"""Test network inventory and device discovery."""

import asyncio
import socket
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from axis.application import operations
from axis.application.errors import ErrorKind, OperationError
from axis.application.records import (
    ConnectionSettings,
    DeviceRecord,
)
from axis.application.storage import DeviceRegistry
from axis.web import network, server
from axis.web.network import NetworkInterface
from axis.web.server import (
    discovery as server_discovery,
    settings as server_settings,
)

from tests.web.helpers import TOKEN, command, connect

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable
    from typing import Any

    from aiohttp.test_utils import TestClient


def test_network_interface_inventory(monkeypatch: pytest.MonkeyPatch) -> None:
    """Keep down, addressless, and unknown-status interfaces distinct."""
    monkeypatch.setattr(
        network.psutil,
        "net_if_addrs",
        lambda: {
            "lan": [MagicMock(family=socket.AF_INET, address="192.0.2.10")],
            "unknown": [MagicMock(family=socket.AF_INET6, address="::1")],
        },
    )
    monkeypatch.setattr(
        network.psutil,
        "net_if_stats",
        lambda: {"lan": MagicMock(isup=True), "down": MagicMock(isup=False)},
    )
    interfaces = network.network_interfaces()
    assert interfaces == [
        NetworkInterface("down", "down", (), False),
        NetworkInterface("lan", "lan", ("192.0.2.10",), True),
        NetworkInterface("unknown", "unknown", (), None),
    ]
    assert [item.available for item in interfaces] == [False, True, False]


@pytest.mark.parametrize("method", ["net_if_addrs", "net_if_stats"])
def test_network_inventory_failure_is_explicit(
    monkeypatch: pytest.MonkeyPatch, method: str
) -> None:
    """Surface operating-system failures instead of silently selecting all interfaces."""
    monkeypatch.setattr(network.psutil, "net_if_addrs", dict)
    monkeypatch.setattr(network.psutil, "net_if_stats", dict)
    monkeypatch.setattr(
        network.psutil, method, MagicMock(side_effect=OSError("unavailable"))
    )
    with pytest.raises(OperationError, match="Cannot list local network interfaces"):
        network.network_interfaces()


async def test_discovery_is_explicit_and_does_not_update_registry(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, object],
) -> None:
    """Return announced devices without changing the saved device configuration."""
    discover = AsyncMock(return_value=wire_results["devices/discover"])
    monkeypatch.setattr(server_discovery, "discover_axis_devices", discover)
    before = registry.load()
    socket = await connect(client)
    assert await command(socket, type="devices/list") == {
        "id": 1,
        "result": wire_results["devices/list"],
    }
    discover.assert_not_awaited()
    assert await command(socket, type="devices/discover") == {
        "id": 1,
        "result": wire_results["devices/discover"],
    }
    discover.assert_awaited_once_with()
    assert registry.load() == before
    await socket.close()


async def test_streams_discovery_without_authorizing_provisional_devices(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Keep the request open for updates and require a final result before connecting."""
    finish = asyncio.Event()
    entry = {
        "name": "Entrance",
        "host": "192.0.2.2",
        "macaddress": "00:40:8c:01:02:03",
    }

    async def discover(
        *, on_device: Callable[[dict[str, str]], Awaitable[None]]
    ) -> list[dict[str, str]]:
        await on_device(entry)
        await finish.wait()
        return [entry]

    monkeypatch.setattr(server_discovery, "discover_axis_devices", discover)
    socket = await connect(client)
    await socket.send_json({"id": 2, "type": "devices/discover", "stream": True})
    assert await socket.receive_json(timeout=2) == {
        "id": 2,
        "type": "discovery/device",
        "device": entry,
    }
    attempt = await command(
        socket,
        type="devices/test-connection",
        host=entry["host"],
        username="root",
        password="test-password",
        verify_ssl=True,
    )
    assert attempt["error"]["code"] == "validation"
    finish.set()
    assert await socket.receive_json(timeout=2) == {"id": 2, "result": [entry]}
    await socket.close()


async def test_web_network_settings_control_discovery(
    client: TestClient, registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Persist choices and scan only available selected IPv4 addresses."""
    adapters = [
        NetworkInterface("lan", "Ethernet", ("192.0.2.10", "192.0.2.11"), True),
        NetworkInterface("vpn", "VPN", ("192.0.2.30",), False),
        NetworkInterface("other", "Other", ("192.0.2.20",), True),
    ]
    monkeypatch.setattr(server_discovery, "network_interfaces", lambda: adapters)
    monkeypatch.setattr(server_settings, "network_interfaces", lambda: adapters)
    discover = AsyncMock(return_value=[])
    monkeypatch.setattr(server_discovery, "discover_axis_devices", discover)
    socket = await connect(client)
    assert (await command(socket, type="server/settings"))["result"]["selected"] is None
    for invalid in (
        {},
        {"interfaces": []},
        {"interfaces": ["other", "other"]},
        {"interfaces": ["unknown"]},
        {"interfaces": [None]},
    ):
        response = await command(socket, type="server/configure", **invalid)
        assert response["error"]["code"] == "invalid_request"
    response = await command(socket, type="server/configure", interfaces=["lan", "vpn"])
    assert response["result"]["selected"] == ["lan", "vpn"]
    assert DeviceRegistry(registry.path).web_discovery_interfaces() == ["lan", "vpn"]
    await socket.send_json({"id": 2, "type": "devices/discover", "stream": True})
    warning = await socket.receive_json(timeout=2)
    assert warning["type"] == "discovery/warning"
    assert "vpn" in warning["message"]
    assert await socket.receive_json(timeout=2) == {"id": 2, "result": []}
    assert discover.call_args.kwargs["interfaces"] == ["192.0.2.10", "192.0.2.11"]

    adapters[:] = [adapters[1]]
    settings = (await command(socket, type="server/settings"))["result"]
    assert any(
        item["name"] == "lan" and item["addresses"] == []
        for item in settings["interfaces"]
    )
    await socket.send_json({"id": 3, "type": "devices/discover", "stream": True})
    assert (await socket.receive_json(timeout=2))["type"] == "discovery/warning"
    assert (await socket.receive_json(timeout=2))["error"]["message"] == (
        "No selected network interface is up with an IPv4 address."
    )
    assert discover.await_count == 1
    assert (await command(socket, type="server/configure", interfaces=None))["result"][
        "selected"
    ] is None
    assert registry.web_discovery_interfaces() is None
    await command(socket, type="devices/discover")
    discover.assert_awaited_with()
    await socket.close()


async def test_network_settings_report_inventory_failures(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Keep local interface errors distinct from device connection errors."""
    monkeypatch.setattr(
        server_discovery,
        "network_interfaces",
        MagicMock(
            side_effect=OperationError(
                "Cannot list local network interfaces.", kind=ErrorKind.CONNECTION
            )
        ),
    )
    monkeypatch.setattr(
        server_settings,
        "network_interfaces",
        MagicMock(
            side_effect=OperationError(
                "Cannot list local network interfaces.", kind=ErrorKind.CONNECTION
            )
        ),
    )
    socket = await connect(client)
    response = await command(socket, type="server/settings")
    assert response["error"]["message"] == "Cannot list local network interfaces."
    await socket.close()


async def test_changed_network_settings_do_not_reuse_startup_scan(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """A first client scan uses new settings, not an earlier in-flight scan."""
    started, finish = asyncio.Event(), asyncio.Event()

    async def discover(
        *,
        on_device: Callable[[dict[str, str]], Awaitable[None]] | None = None,
        interfaces: list[str] | None = None,
    ) -> list[dict[str, str]]:
        if interfaces is None:
            started.set()
            await finish.wait()
        return []

    mock = AsyncMock(side_effect=discover)
    monkeypatch.setattr(server_discovery, "discover_axis_devices", mock)
    monkeypatch.setattr(
        server_discovery,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "LAN", ("192.0.2.10",), True)],
    )
    monkeypatch.setattr(
        server_settings,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "LAN", ("192.0.2.10",), True)],
    )
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    await asyncio.wait_for(started.wait(), 2)
    socket = await connect(client)
    await command(socket, type="server/configure", interfaces=["lan"])
    assert await command(socket, type="devices/discover", stream=True) == {
        "id": 1,
        "result": [],
    }
    assert mock.call_args.kwargs["interfaces"] == ["192.0.2.10"]
    finish.set()
    await socket.close()


async def test_startup_warning_is_replayed_to_late_client(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """An authenticated late client receives the startup scan warning."""
    registry.update_web_discovery_interfaces(["lan", "vpn"])
    monkeypatch.setattr(
        server_discovery,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "LAN", ("192.0.2.10",), True)],
    )
    monkeypatch.setattr(
        server_settings,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "LAN", ("192.0.2.10",), True)],
    )
    done = asyncio.Event()

    async def discover(**kwargs: object) -> list[dict[str, str]]:
        done.set()
        return []

    monkeypatch.setattr(server_discovery, "discover_axis_devices", discover)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    await asyncio.wait_for(done.wait(), 2)
    socket = await connect(client)
    await socket.send_json({"id": 2, "type": "devices/discover", "stream": True})
    assert (await socket.receive_json(timeout=2))["message"].endswith("vpn")
    assert await socket.receive_json(timeout=2) == {"id": 2, "result": []}
    await socket.close()


async def test_startup_warning_is_streamed_to_waiting_client(
    registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Deliver warnings raised after an authenticated client subscribes."""
    release = asyncio.Event()

    async def discover(
        selected: list[str] | None,
        publish: Callable[[dict[str, str]], Awaitable[None]],
        warn: Callable[[str], Awaitable[None]],
    ) -> list[dict[str, str]]:
        await release.wait()
        await warn("An interface is unavailable.")
        return []

    monkeypatch.setattr(server_discovery, "_web_discovery", discover)
    startup = server_discovery._StartupDiscovery(registry)
    warn = AsyncMock()
    waiting = asyncio.create_task(startup.results(AsyncMock(), warn))
    await asyncio.sleep(0)
    release.set()
    assert await waiting == []
    warn.assert_awaited_once_with("An interface is unavailable.")


async def test_startup_discovery_is_shared_and_authorized_per_socket(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Replay and stream a startup scan without authorizing provisional results."""
    first = {"name": "First", "host": "192.0.2.2", "macaddress": "00:40:8c:01:02:03"}
    second = {"name": "Second", "host": "192.0.2.3", "macaddress": "00:40:8c:01:02:04"}
    started, next_device, published, finish = (asyncio.Event() for _ in range(4))

    async def discover(
        *, on_device: Callable[[dict[str, str]], Awaitable[None]]
    ) -> list[dict[str, str]]:
        await on_device(first)
        started.set()
        await next_device.wait()
        await on_device(second)
        published.set()
        await finish.wait()
        return [first, second]

    mock = AsyncMock(side_effect=discover)
    monkeypatch.setattr(server_discovery, "discover_axis_devices", mock)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    await asyncio.wait_for(started.wait(), 2)
    socket = await connect(client)
    other = await connect(client)
    await socket.send_json({"id": 2, "type": "devices/discover", "stream": True})
    await other.send_json({"id": 3, "type": "devices/discover", "stream": True})
    assert (await socket.receive_json(timeout=2))["device"] == first
    assert (await other.receive_json(timeout=2))["device"] == first
    args = {
        "type": "devices/test-connection",
        "host": first["host"],
        "username": "root",
        "password": "test-password",
        "verify_ssl": True,
    }
    assert (await command(other, **args))["error"]["code"] == "validation"
    await socket.close()
    next_device.set()
    await asyncio.wait_for(published.wait(), 2)
    assert (await other.receive_json(timeout=2))["device"] == second
    identify = AsyncMock(
        return_value=DeviceRecord("NEW", ConnectionSettings("x", "x", "x"))
    )
    monkeypatch.setattr(operations, "identify", identify)
    finish.set()
    assert await other.receive_json(timeout=2) == {"id": 3, "result": [first, second]}
    assert await command(other, **args) == {"id": 1, "result": "NEW"}
    mock.assert_awaited_once()
    late = await connect(client)
    assert (await command(late, **args))["error"]["code"] == "validation"
    await late.send_json({"id": 4, "type": "devices/discover", "stream": True})
    assert (await late.receive_json(timeout=2))["device"] == first
    assert (await late.receive_json(timeout=2))["device"] == second
    assert await late.receive_json(timeout=2) == {"id": 4, "result": [first, second]}
    nonstream = await connect(client)
    assert await command(nonstream, type="devices/discover") == {
        "id": 1,
        "result": [first, second],
    }
    mock.assert_awaited_once()
    await nonstream.close()
    await late.send_json({"id": 5, "type": "devices/discover", "stream": True})
    assert (await late.receive_json(timeout=2))["device"] == first
    assert (await late.receive_json(timeout=2))["device"] == second
    assert await late.receive_json(timeout=2) == {"id": 5, "result": [first, second]}
    assert mock.await_count == 2
    await late.close()
    await other.close()


async def test_startup_discovery_expires_and_manual_scans_are_fresh(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Completed old startup results are not reused, nor are manual scans."""
    startup_done = asyncio.Event()
    calls = 0

    async def discover(
        *, on_device: Callable[[dict[str, str]], Awaitable[None]]
    ) -> list[dict[str, str]]:
        nonlocal calls
        calls += 1
        entry = {
            "name": str(calls),
            "host": "192.0.2.2",
            "macaddress": "00:40:8c:01:02:03",
        }
        if calls == 1:
            startup_done.set()
        await on_device(entry)
        return [entry]

    monkeypatch.setattr(server_discovery, "discover_axis_devices", discover)
    monkeypatch.setattr(server_discovery, "STARTUP_DISCOVERY_MAX_AGE", 0.0)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    await asyncio.wait_for(startup_done.wait(), 2)
    socket = await connect(client)
    for expected in ("2", "3"):
        await socket.send_json({"id": 2, "type": "devices/discover", "stream": True})
        assert (await socket.receive_json(timeout=2))["device"]["name"] == expected
        assert (await socket.receive_json(timeout=2))["result"][0]["name"] == expected
    await socket.close()


async def test_startup_discovery_failure_and_shutdown(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Report startup failures and cancel a running scan on application cleanup."""
    failure = AsyncMock(side_effect=OperationError("failed", kind=ErrorKind.CONNECTION))
    monkeypatch.setattr(server_discovery, "discover_axis_devices", failure)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    socket = await connect(client)
    response = await command(socket, type="devices/discover", stream=True)
    assert response["error"]["code"] == "connection"
    assert "Startup device discovery failed" in caplog.text
    await client.close()

    started, cancelled = asyncio.Event(), asyncio.Event()

    async def running(
        *, on_device: Callable[[dict[str, str]], Awaitable[None]]
    ) -> list[dict[str, str]]:
        started.set()
        try:
            await asyncio.Event().wait()
        finally:
            cancelled.set()
        return []

    monkeypatch.setattr(server_discovery, "discover_axis_devices", running)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8765, startup_discovery=True)
    )
    await asyncio.wait_for(started.wait(), 2)
    await client.close()
    assert cancelled.is_set()


@pytest.mark.parametrize(
    ("failure", "code", "message"),
    [
        (
            OperationError("Unusable interface.", kind=ErrorKind.CONNECTION),
            "connection",
            "Device discovery failed. Check this computer's local network access and try again.",
        ),
        (TimeoutError(), "timeout", "Device discovery timed out. Try again."),
    ],
)
async def test_discovery_errors(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    failure: Exception,
    code: str,
    message: str,
) -> None:
    """Report scan failures without suggesting edits to a saved device."""
    monkeypatch.setattr(
        server_discovery, "discover_axis_devices", AsyncMock(side_effect=failure)
    )
    socket = await connect(client)
    assert await command(socket, type="devices/discover") == {
        "id": 1,
        "error": {"code": code, "message": message},
    }
    await socket.close()
