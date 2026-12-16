"""Test sharing and invalidating in-flight device reads."""

import asyncio
from typing import TYPE_CHECKING

import pytest

from axis.application import operations
from axis.application.records import (
    ConnectionSettings,
    DeviceRecord,
)
from axis.web.cache import DeviceViewCache
from axis.web.server import (
    commands as server_commands,
    coordination as server_coordination,
)

from tests.web.helpers import offline_request

if TYPE_CHECKING:
    from typing import Any

    from axis.application.storage import DeviceRegistry


async def test_device_read_coordinator_shares_matching_inflight_reads() -> None:
    """Share only overlapping equivalent reads and shield the shared task."""
    coordinator = server_coordination._DeviceReadCoordinator()
    started = asyncio.Event()
    release = asyncio.Event()
    calls = 0

    async def read() -> object:
        nonlocal calls
        calls += 1
        result = calls
        started.set()
        await release.wait()
        return result

    first = asyncio.create_task(coordinator.run("SERIAL", "device/health", (), read))
    await started.wait()
    second = asyncio.create_task(coordinator.run("SERIAL", "device/health", (), read))
    await asyncio.sleep(0)
    try:
        assert (
            await coordinator.run(
                "SERIAL", "device/apis", (), lambda: asyncio.sleep(0, result="apis")
            )
            == "apis"
        )
        first.cancel()
        with pytest.raises(asyncio.CancelledError):
            await first
        release.set()
        assert await second == 1
        assert calls == 1
        assert await coordinator.run("SERIAL", "device/health", (), read) == 2
    finally:
        release.set()


async def test_device_mutation_prevents_old_read_from_being_saved() -> None:
    """Discard a read result that overlaps a write, then allow the next refresh."""
    coordinator = server_coordination._DeviceReadCoordinator()
    started = asyncio.Event()
    release = asyncio.Event()
    saved: list[object] = []

    async def read_old() -> object:
        started.set()
        await release.wait()
        return "old"

    async def save(value: object) -> object:
        saved.append(value)
        return value

    old_read = asyncio.create_task(
        coordinator.run("SERIAL", "device/apis", (), read_old, save)
    )
    await started.wait()

    async def mutate() -> object:
        release.set()
        return None

    await coordinator.mutate("SERIAL", mutate)
    assert await old_read == "old"
    assert saved == []
    assert (
        await coordinator.run(
            "SERIAL",
            "device/apis",
            (),
            lambda: asyncio.sleep(0, result="new"),
            save,
        )
        == "new"
    )
    assert saved == ["new"]


async def test_device_coordinator_tracks_overlapping_mutations() -> None:
    """Keep the mutation count until every overlapping write has completed."""
    coordinator = server_coordination._DeviceReadCoordinator()
    first_started = asyncio.Event()
    second_started = asyncio.Event()
    release_first = asyncio.Event()
    release_second = asyncio.Event()

    async def mutate(started: asyncio.Event, release: asyncio.Event) -> None:
        started.set()
        await release.wait()

    first = asyncio.create_task(
        coordinator.mutate("SERIAL", lambda: mutate(first_started, release_first))
    )
    second: asyncio.Task[object] | None = None
    try:
        await first_started.wait()
        second = asyncio.create_task(
            coordinator.mutate("SERIAL", lambda: mutate(second_started, release_second))
        )
        await second_started.wait()
        release_first.set()
        await first
        assert not second.done()
        release_second.set()
        await second
    finally:
        release_first.set()
        release_second.set()
        if second is not None:
            await asyncio.gather(first, second, return_exceptions=True)
        else:
            await asyncio.gather(first, return_exceptions=True)


@pytest.mark.parametrize("kind", ["device/apis", "device/cache", "device/restart"])
async def test_coordinated_operation_keeps_original_resolved_device(
    registry: DeviceRegistry, monkeypatch: pytest.MonkeyPatch, kind: str
) -> None:
    """Keep the original device and connection when its alias changes before work."""
    registry.upsert(
        DeviceRecord(
            "SERIAL-B", ConnectionSettings("other.local", "root", "other"), alias="Back"
        )
    )
    cache = DeviceViewCache(registry.path)
    cache.write_view("SERIAL", "policy", True, 1)
    cache.write_view("SERIAL-B", "policy", False, 1)
    records: list[DeviceRecord] = []

    async def list_apis(record: DeviceRecord) -> list[dict[str, str]]:
        records.append(record)
        return [
            {
                "id": record.serial,
                "name": "",
                "version": "",
                "status": "",
                "doc_link": "",
            }
        ]

    async def restart(record: DeviceRecord, *, confirmed: bool) -> None:
        assert confirmed
        records.append(record)

    monkeypatch.setattr(operations, "list_apis", list_apis)
    monkeypatch.setattr(operations, "restart_device", restart)

    class ReassignAlias(server_coordination._DeviceReadCoordinator):
        def reassign(self) -> None:
            original = registry.resolve("SERIAL")
            registry.update_settings(
                original, ConnectionSettings("changed.local", "root", "new"), "Lobby"
            )
            registry.update_alias("SERIAL-B", "Front")

        async def run(self, *args: Any, **kwargs: Any) -> object:
            self.reassign()
            return await super().run(*args, **kwargs)

        async def mutate(self, *args: Any, **kwargs: Any) -> object:
            self.reassign()
            return await super().mutate(*args, **kwargs)

    result = await server_commands._execute(
        offline_request(
            registry,
            {"type": kind, "device": "Front", "confirmed": True},
            reads=ReassignAlias(),
        )
    )
    if kind == "device/cache":
        assert result == {"views": {"policy": {"refreshed_at": 1, "data": True}}}
    else:
        assert records[0].serial == "SERIAL"
        assert records[0].config.host == "camera.local"
        assert records[0].config.password == "private-password"
        if kind == "device/apis":
            assert result[0]["id"] == "SERIAL"
            saved = cache.read()["devices"]
            assert saved["SERIAL"]["apis"]["data"][0]["id"] == "SERIAL"
            assert "apis" not in saved["SERIAL-B"]
        else:
            assert result is None


async def test_device_coordinator_invalidates_removed_device_reads() -> None:
    """Do not save a pending read after its device leaves the registry."""
    coordinator = server_coordination._DeviceReadCoordinator()
    started = asyncio.Event()
    release = asyncio.Event()
    saved: list[object] = []

    async def read() -> object:
        started.set()
        await release.wait()
        return "stale"

    async def save(result: object) -> object:
        saved.append(result)
        return result

    pending = asyncio.create_task(
        coordinator.run("SERIAL", "device/apis", (), read, save)
    )
    try:
        await started.wait()
        await coordinator.retain_devices(set())
        release.set()
        assert await pending == "stale"
        assert saved == []
    finally:
        release.set()
        await asyncio.gather(pending, return_exceptions=True)


async def test_cache_read_retries_after_cache_clear() -> None:
    """Do not return a saved-view snapshot captured before a concurrent clear."""
    coordinator = server_coordination._DeviceReadCoordinator()
    started = asyncio.Event()
    finish_first_read = asyncio.Event()
    calls = 0

    async def read_cache() -> object:
        nonlocal calls
        calls += 1
        if calls == 1:
            started.set()
            await finish_first_read.wait()
            return "before clear"
        return "after clear"

    old_snapshot = asyncio.create_task(
        coordinator.run("SERIAL", "device/cache", (), read_cache, clear_sensitive=True)
    )
    await started.wait()

    async def clear() -> None:
        finish_first_read.set()

    await coordinator.clear(clear)
    assert await old_snapshot == "after clear"
    assert calls == 2
