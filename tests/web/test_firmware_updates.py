"""Exercise authenticated server-owned firmware batches through the web protocol."""

import asyncio
from datetime import UTC, datetime
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock

import pytest

from axis.application.records import HealthSnapshot
from axis.web import server
from axis.web.cache import DeviceViewCache

from tests.web import test_server
from tests.web.test_server import TOKEN, command, connect

registry = test_server.registry

if TYPE_CHECKING:
    from collections.abc import Callable
    from pathlib import Path
    from typing import Any

    from axis.application.storage import DeviceRegistry


async def setup_batch(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> tuple[Any, dict[str, Any], asyncio.Event, asyncio.Event]:
    """Provide one matching image and a write that can outlive its originating tab."""
    path = tmp_path / "P_2_0.bin"
    path.write_bytes(b"synthetic firmware")
    registry.update_web_settings(
        None, None, firmware_folder=str(tmp_path), update_firmware_folder=True
    )
    record = registry.resolve("SERIAL")
    record.model = "P"
    registry.upsert(record)
    health = HealthSnapshot(
        "2.0", "P", datetime.now(UTC), "Camera", "SERIAL", record.summary()
    )
    monkeypatch.setattr(
        server.operations, "read_health", AsyncMock(return_value=health)
    )
    monkeypatch.setattr(
        server.operations,
        "read_firmware",
        AsyncMock(
            return_value={
                "status": {
                    "active_firmware_version": "2.0",
                    "is_committed": True,
                    "pending_commit": None,
                }
            }
        ),
    )
    began, release = asyncio.Event(), asyncio.Event()

    async def upload(*args: object, **kwargs: object) -> None:
        began.set()
        await release.wait()

    monkeypatch.setattr(server.operations, "upgrade_firmware", upload)
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765))
    socket = await connect(client)
    catalog = (await command(socket, type="firmware/scan"))["result"]
    image = catalog["images"][0]
    return (
        socket,
        {
            "type": "firmware/updates-start",
            "confirmed": True,
            "concurrency": 1,
            "devices": [
                {
                    "device": "SERIAL",
                    "filename": image["filename"],
                    "digest": image["digest"],
                    "previous": {"active_firmware_version": "1.0"},
                }
            ],
        },
        began,
        release,
    )


async def test_batch_survives_disconnect_and_verifies_target(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Jobs belong to the server, not the command socket, and verify before success."""
    clients = []

    async def client_factory(app: object) -> Any:
        client = await aiohttp_client(app)
        clients.append(client)
        return client

    socket, request, began, release = await setup_batch(
        client_factory, registry, tmp_path, monkeypatch
    )
    result = await command(socket, **request)
    assert result["result"]["jobs"][0]["stage"] == "queued"
    await asyncio.wait_for(began.wait(), 2)
    await socket.close()
    release.set()
    reconnected = await connect(clients[0])
    for _ in range(100):
        response = await command(reconnected, type="firmware/updates")
        if response.get("type") == "device/identity-updated":
            response = await reconnected.receive_json()
        if response["result"]["jobs"][0]["finished_at"] is not None:
            break
        await asyncio.sleep(0.01)
    job = response["result"]["jobs"][0]
    assert job["stage"] == "updated"
    assert job["finished_at"] >= job["started_at"]
    assert (
        DeviceViewCache(registry.path).read()["devices"]["SERIAL"]["identity"]["data"][
            "firmware_version"
        ]
        == "2.0"
    )
    await reconnected.close()


@pytest.mark.parametrize(
    "patch",
    [
        {"confirmed": False},
        {"devices": []},
        {"devices": [None]},
        {"devices": [{"device": "SERIAL"}]},
        {"concurrency": True},
        {
            "devices": [
                {
                    "device": "SERIAL",
                    "previous": {},
                    "filename": "other.bin",
                    "digest": "a" * 64,
                }
            ]
        },
    ],
)
async def test_batch_rejects_unreviewed_requests(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    patch: dict[str, object],
) -> None:
    """No mutation begins when the batch or selected catalog image is invalid."""
    socket, request, began, release = await setup_batch(
        aiohttp_client, registry, tmp_path, monkeypatch
    )
    assert "error" in await command(socket, **(request | patch))
    assert not began.is_set()
    release.set()
    assert "error" in await command(socket, type="firmware/updates-skip", job=123)
    assert (await command(socket, type="firmware/updates-skip", job=None))["result"][
        "jobs"
    ] == []
    await socket.close()
