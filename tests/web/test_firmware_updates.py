"""Exercise authenticated server-owned firmware batches through the web protocol."""

import asyncio
from datetime import UTC, datetime
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

from aiohttp import web
import pytest

from axis.application import operations
from axis.application.errors import OperationError, StorageError
from axis.application.firmware_updates import FirmwareUpdate, FirmwareUpdates
from axis.application.records import HealthSnapshot
from axis.web import server
from axis.web.cache import DeviceViewCache
from axis.web.server import (
    app as server_app,
    catalogs as server_catalogs,
    commands as server_commands,
)

from tests.web import test_server
from tests.web.test_server import TOKEN, command, connect

registry = test_server.registry
wire_results = test_server.wire_results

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
    monkeypatch.setattr(operations, "read_health", AsyncMock(return_value=health))
    monkeypatch.setattr(operations, "probe_device", AsyncMock())
    monkeypatch.setattr(
        operations,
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

    monkeypatch.setattr(operations, "upgrade_firmware", upload)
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
    conflict = await command(
        socket, type="device/restart", device="SERIAL", confirmed=True
    )
    assert conflict["error"]["code"] == "conflict"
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


@pytest.mark.parametrize(
    "case",
    [
        "missing-folder",
        "changed-settings",
        "same-version",
        "snapshot-error",
        "upload-timeout",
        "write-rejected",
        "write-unknown",
        "cache-warning",
    ],
)
async def test_batch_execution_preserves_safety_and_reports_failures(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    case: str,
) -> None:
    """Revalidate queued targets, never retry writes, and report persistence errors."""
    queues: list[FirmwareUpdates] = []

    def create(execute: Callable[..., Any], **kwargs: Any) -> FirmwareUpdates:
        queue = FirmwareUpdates(execute, **kwargs)
        queues.append(queue)
        return queue

    monkeypatch.setattr(server_app, "FirmwareUpdates", create)
    socket, request, _began, release = await setup_batch(
        aiohttp_client, registry, tmp_path, monkeypatch
    )
    record = registry.resolve("SERIAL")
    with (tmp_path / "P_2_0.bin").open("rb") as source:
        image = server_catalogs.inspect_image(source, "P_2_0.bin")
    item = FirmwareUpdate(record, image, request["devices"][0]["previous"])
    release.set()
    if case == "missing-folder":
        registry.update_web_settings(
            None, None, firmware_folder=None, update_firmware_folder=True
        )
    elif case == "changed-settings":
        changed = registry.resolve("SERIAL")
        changed.alias = "changed"
        registry.upsert(changed)
    elif case == "same-version":
        item.previous["active_firmware_version"] = "2.0"
    elif case == "snapshot-error":
        (tmp_path / "P_2_0.bin").write_bytes(b"changed")
    elif case in {"upload-timeout", "write-rejected", "write-unknown"}:
        failure = (
            TimeoutError()
            if case == "upload-timeout"
            else OperationError("write failed", outcome_unknown=case == "write-unknown")
        )
        monkeypatch.setattr(
            operations, "upgrade_firmware", AsyncMock(side_effect=failure)
        )
    elif case == "cache-warning":
        monkeypatch.setattr(
            DeviceViewCache,
            "write_view",
            MagicMock(side_effect=StorageError("cache unavailable")),
        )
    if case in {
        "missing-folder",
        "changed-settings",
        "same-version",
        "snapshot-error",
        "write-rejected",
    }:
        with pytest.raises(OperationError):
            await queues[0].execute(item)
    else:
        await queues[0].execute(item)
        assert item.stage == "updated"
        if case == "cache-warning":
            assert "may not survive" in item.message
    await socket.close()


async def test_update_commands_require_queue_and_match_wire_examples(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    wire_results: dict[str, object],
) -> None:
    """Keep the new progress contract aligned with the shared wire fixture."""
    with pytest.raises(ValueError, match=r"^$"):
        await server_commands._execute(
            AsyncMock(), registry, {"type": "firmware/updates"}, {}
        )
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765))
    socket = await connect(client)
    result = (await command(socket, type="firmware/updates"))["result"]
    expected = wire_results["firmware/updates"]
    assert result == {**expected, "server_time": result["server_time"]}
    assert result["server_time"] > 0
    await socket.close()


async def test_batch_refuses_an_invalid_internal_catalog(
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Do not enqueue anything if catalog retrieval cannot provide candidate data."""
    execute = server_commands._execute
    monkeypatch.setattr(server_commands, "_execute", AsyncMock(return_value=None))
    with pytest.raises(ValueError, match=r"^$"):
        await execute(
            AsyncMock(),
            registry,
            {
                "type": "firmware/updates-start",
                "confirmed": True,
                "devices": [{"device": "SERIAL", "previous": {}}],
                "concurrency": 1,
            },
            {},
            firmware_updates=FirmwareUpdates(AsyncMock()),
        )


async def test_recheck_only_reads_and_revalidates_saved_target(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Unresolved results can be checked again without reading an image or uploading."""
    queues = []

    def create(execute: Callable[..., Any], **kwargs: Any) -> FirmwareUpdates:
        queue = FirmwareUpdates(execute, **kwargs)
        queues.append(queue)
        return queue

    monkeypatch.setattr(server_app, "FirmwareUpdates", create)
    socket, request, _began, _release = await setup_batch(
        aiohttp_client, registry, tmp_path, monkeypatch
    )
    queue = queues[0]
    record = registry.resolve("SERIAL")
    with (tmp_path / "P_2_0.bin").open("rb") as source:
        image = server_catalogs.inspect_image(source, "P_2_0.bin")
    item = FirmwareUpdate(
        record, image, request["devices"][0]["previous"], stage="unknown"
    )
    item.on_change = queue.changed
    queue.jobs = [item]
    upload = AsyncMock()
    monkeypatch.setattr(operations, "upgrade_firmware", upload)
    result = await command(socket, type="firmware/updates-recheck")
    assert result["result"]["jobs"][0]["stage"] == "waiting"
    await queue.task
    assert item.stage == "updated"
    upload.assert_not_awaited()
    changed = registry.resolve("SERIAL")
    changed.alias = "different"
    registry.upsert(changed)
    item.stage = "unknown"
    await command(socket, type="firmware/updates-recheck")
    await queue.task
    assert item.stage == "unknown"
    assert "settings changed" in item.message
    upload.assert_not_awaited()
    await socket.close()


async def test_progress_notifications_tolerate_a_disconnected_client(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Progress delivery failure does not interrupt server-owned execution."""
    socket, request, began, release = await setup_batch(
        aiohttp_client, registry, tmp_path, monkeypatch
    )
    original = web.WebSocketResponse.send_json
    notified = asyncio.Event()

    async def send(self: web.WebSocketResponse, data: Any, **kwargs: Any) -> None:
        if data.get("type") == "firmware/updates-changed":
            notified.set()
            raise ConnectionError
        await original(self, data, **kwargs)

    monkeypatch.setattr(web.WebSocketResponse, "send_json", send)
    await command(socket, **request)
    await asyncio.wait_for(began.wait(), 1)
    await asyncio.wait_for(notified.wait(), 1)
    release.set()
    await socket.close()


async def test_progress_notification_matches_shared_job_contract(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, Any],
) -> None:
    """Deliver live job progress without a polling command or exposed credentials."""
    clients = []

    async def client_factory(app: object) -> Any:
        client = await aiohttp_client(app)
        clients.append(client)
        return client

    socket, request, began, release = await setup_batch(
        client_factory, registry, tmp_path, monkeypatch
    )
    observer = await connect(clients[0])
    await command(socket, **request)
    await asyncio.wait_for(began.wait(), 1)
    async with asyncio.timeout(1):
        while True:
            response = await observer.receive_json()
            if (
                response.get("type") == "firmware/updates-changed"
                and response["result"]["jobs"][0]["stage"] == "uploading"
            ):
                break
    result = response["result"]
    expected = wire_results["firmware/updates-changed"]
    actual_job = result["jobs"][0]
    assert result == {
        **expected,
        "revision": result["revision"],
        "server_time": result["server_time"],
        "jobs": [
            {
                **expected["jobs"][0],
                "id": actual_job["id"],
                "started_at": actual_job["started_at"],
            }
        ],
    }
    assert "private-password" not in str(response)
    release.set()
    await observer.close()
    await socket.close()
