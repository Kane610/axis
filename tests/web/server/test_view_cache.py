"""Test saving device views to the cache and reading them back."""

import asyncio
from datetime import UTC, datetime
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from axis.application import operations
from axis.application.errors import StorageError
from axis.application.records import (
    DeviceRecord,
    HealthSnapshot,
)
from axis.web.cache import DeviceViewCache
from axis.web.server import (
    commands as server_commands,
    view_cache as server_view_cache,
)

from tests.web.helpers import command, connect

if TYPE_CHECKING:
    from aiohttp.test_utils import TestClient

    from axis.application.storage import DeviceRegistry


async def test_concurrent_health_requests_share_one_device_read(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Coalesce identical health reads requested by separate browser tabs."""
    snapshot = HealthSnapshot(
        firmware_version="12",
        model="M1",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
        product="Camera",
        serial="SERIAL",
        target=registry.resolve("SERIAL").summary(),
    )
    started = asyncio.Event()
    release = asyncio.Event()

    async def read_health(_record: DeviceRecord) -> HealthSnapshot:
        started.set()
        await release.wait()
        return snapshot

    health = AsyncMock(side_effect=read_health)
    monkeypatch.setattr(operations, "read_health", health)
    first_socket = await connect(client)
    second_socket = await connect(client)
    first = asyncio.create_task(
        command(first_socket, type="device/health", device="SERIAL")
    )
    await started.wait()
    second = asyncio.create_task(
        command(second_socket, type="device/health", device="SERIAL")
    )
    await asyncio.sleep(0.01)
    read_count = health.await_count
    release.set()
    assert (await first)["result"]["serial"] == "SERIAL"
    assert (await second)["result"]["serial"] == "SERIAL"
    assert read_count == 1
    await first_socket.close()
    await second_socket.close()


async def test_health_identity_change_invalidates_an_inflight_view_read(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Prevent an older view result from repopulating cache after identity changes."""
    cache = DeviceViewCache(registry.path)
    cache.write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "product": "Camera",
            "model": "Old model",
            "firmware_version": "11",
            "observed_at": "2026-01-01T00:00:00+00:00",
        },
        1,
    )
    cache.write_view(
        "SERIAL",
        "apis",
        [
            {
                "id": "old-api",
                "name": "Old API",
                "version": "1",
                "status": "official",
                "doc_link": "",
            }
        ],
        1,
    )
    api_started = asyncio.Event()
    release_api = asyncio.Event()

    async def read_apis(_record: DeviceRecord) -> list[dict[str, str]]:
        api_started.set()
        await release_api.wait()
        return [
            {
                "id": "old-api",
                "name": "Old API",
                "version": "1",
                "status": "official",
                "doc_link": "",
            }
        ]

    snapshot = HealthSnapshot(
        firmware_version="12",
        model="New model",
        observed_at=datetime(2026, 1, 2, tzinfo=UTC),
        product="Camera",
        serial="SERIAL",
        target=registry.resolve("SERIAL").summary(),
    )
    monkeypatch.setattr(operations, "list_apis", AsyncMock(side_effect=read_apis))
    monkeypatch.setattr(operations, "read_health", AsyncMock(return_value=snapshot))
    api_socket = await connect(client)
    health_socket = await connect(client)
    api_request = asyncio.create_task(
        command(api_socket, type="device/apis", device="SERIAL")
    )
    await api_started.wait()
    try:
        health_result = await command(
            health_socket, type="device/health", device="SERIAL"
        )
        assert health_result["result"]["model"] == "New model"
    finally:
        release_api.set()
    assert (await api_request)["result"][0]["id"] == "old-api"
    cache_result = await command(health_socket, type="device/cache", device="SERIAL")
    assert "apis" not in cache_result["result"]["views"]
    await api_socket.close()
    await health_socket.close()


async def test_successful_health_read_is_persisted_without_device_target(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Expose the reviewed health snapshot without its connection target."""
    snapshot = HealthSnapshot(
        firmware_version="12",
        model="M1",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
        product="Camera",
        serial="SERIAL",
        target=registry.resolve("SERIAL").summary(),
    )
    monkeypatch.setattr(operations, "read_health", AsyncMock(return_value=snapshot))
    socket = await connect(client)
    health_result = await command(socket, type="device/health", device="SERIAL")
    assert health_result["result"]["serial"] == "SERIAL"
    response = await command(socket, type="device/cache", device="SERIAL")
    saved = response["result"]["views"]["health"]
    assert saved["data"] == {
        "device_information": None,
        "serial": "SERIAL",
        "product": "Camera",
        "model": "M1",
        "firmware_version": "12",
        "observed_at": health_result["result"]["observed_at"],
    }
    assert "target" not in str(response)
    assert "private-password" not in str(response)
    assert saved["refreshed_at"] > 0
    await socket.close()


async def test_cache_write_failure_keeps_successful_device_result(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Report a cache warning without turning a successful read into an error."""
    snapshot = HealthSnapshot(
        firmware_version="12",
        model="M1",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
        product="Camera",
        serial="SERIAL",
        target=registry.resolve("SERIAL").summary(),
    )
    monkeypatch.setattr(operations, "read_health", AsyncMock(return_value=snapshot))

    def fail_write(*_args: object, **_kwargs: object) -> None:
        message = "cache disk full"
        raise StorageError(message)

    monkeypatch.setattr(DeviceViewCache, "write_view", fail_write)
    socket = await connect(client)
    response = await command(socket, type="device/health", device="SERIAL")
    assert response["result"]["serial"] == "SERIAL"
    assert "may not survive a server restart" in response["cache_warning"]
    await socket.close()


async def test_unavailable_cache_is_reported_without_blocking_live_reads(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Return an explicit cache warning while leaving device reads usable."""
    path = registry.path.with_name(registry.path.name + ".web-cache.json")
    path.write_text("{", encoding="utf-8")
    path.chmod(0o600)
    snapshot = HealthSnapshot(
        firmware_version="12",
        model="M1",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
        product="Camera",
        serial="SERIAL",
        target=registry.resolve("SERIAL").summary(),
    )
    monkeypatch.setattr(operations, "read_health", AsyncMock(return_value=snapshot))
    socket = await connect(client)
    listed = await command(socket, type="devices/list")
    assert len(listed["result"]) == 1
    assert "may remain for removed devices" in listed["cache_warning"]
    cached = await command(socket, type="device/cache", device="SERIAL")
    assert cached["result"] == {"views": {}}
    assert "unavailable" in cached["cache_warning"]
    health_result = await command(socket, type="device/health", device="SERIAL")
    assert health_result["result"]["serial"] == "SERIAL"
    assert "cache_warning" in health_result
    assert path.read_text(encoding="utf-8") == "{"
    await socket.close()


async def test_connection_change_removes_persisted_views(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Invalidate the cache for a changed connection target."""
    cache = DeviceViewCache(registry.path)
    cache.write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "product": "Camera",
            "model": "M1",
            "firmware_version": "12",
            "observed_at": "2026-01-01T00:00:00Z",
        },
        1000,
    )
    monkeypatch.setattr(
        server_commands,
        "_configure_saved",
        AsyncMock(
            return_value={
                "device": {"serial": "SERIAL"},
                "connection_changed": True,
            }
        ),
    )
    socket = await connect(client)
    await command(socket, type="device/configure", device="SERIAL")
    assert set(cache.read()["devices"]["SERIAL"]) == {"identity"}
    await socket.close()


async def test_connection_change_reports_cache_removal_failure(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Report when saved views may remain after a connection change."""
    configure_result = {
        "device": {"serial": "SERIAL"},
        "connection_changed": True,
    }
    monkeypatch.setattr(
        server_commands, "_configure_saved", AsyncMock(return_value=configure_result)
    )
    monkeypatch.setattr(
        DeviceViewCache,
        "invalidate_device",
        MagicMock(side_effect=StorageError("cache unavailable")),
    )
    socket = await connect(client)
    response = await command(socket, type="device/configure", device="SERIAL")
    assert response["result"] == configure_result
    assert "may remain after the connection changed" in response["cache_warning"]
    await socket.close()


@pytest.mark.parametrize(
    "result",
    [
        None,
        [None],
        [{"candidates": None}],
        [{"candidates": [None]}],
        [{"candidates": [{"package": None}]}],
        [{"candidates": [{"package": {"version": None}}]}],
    ],
)
def test_cache_view_data_rejects_invalid_update_results(result: object) -> None:
    """Reject malformed update and candidate records before persisting them."""
    with pytest.raises(StorageError, match="invalid format"):
        server_view_cache._cache_view_data("updates", result)


def test_cache_view_data_persists_candidate_versions() -> None:
    """Keep only the update fields needed to show available versions."""
    result = server_view_cache._cache_view_data(
        "updates",
        [
            {
                "name": "example",
                "version": "1.0",
                "status": "Running",
                "candidates": [{"package": {"version": "2.0"}}],
            }
        ],
    )
    assert result == [
        {
            "name": "example",
            "version": "1.0",
            "status": "Running",
            "candidate_versions": ["2.0"],
        }
    ]
