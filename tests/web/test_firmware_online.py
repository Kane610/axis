"""Verify persistent public firmware checks and browser-independent scheduling."""

import asyncio
from dataclasses import replace
from datetime import UTC, datetime
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from axis.application.errors import StorageError
from axis.application.firmware_online import PublishedFirmware
from axis.web import firmware_online as online, server
from axis.web.cache import DeviceViewCache

from tests.web import test_server
from tests.web.test_server import TOKEN, command, connect

registry = test_server.registry
wire_results = test_server.wire_results


def setup(registry):
    """Use a saved controller and an isolated result cache."""
    record = registry.resolve("SERIAL")
    record.model = "A9161"
    registry.upsert(record)
    cache = DeviceViewCache(registry.path)
    cache.write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "model": "A9161",
            "product": "Controller",
            "firmware_version": "1.84.3",
            "observed_at": "2026-01-01T00:00:00Z",
        },
        1,
    )
    return cache, online.OnlineFirmwareChecks(registry, cache)


async def test_cached_online_contract_and_identity_changes(
    registry, wire_results, aiohttp_client
):
    """Reuse successful model results across restarts without confusing installed versions."""
    cache, checks = setup(registry)
    result = PublishedFirmware(
        "A9161",
        "1.84.4",
        "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
        100,
        100,
    )
    cache.write_view("SERIAL", "firmware_online", result.public(), 100)
    assert await checks.read() == wire_results["firmware/online"]
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765))
    socket = await connect(client)
    assert (await command(socket, type="firmware/online"))["result"] == wire_results[
        "firmware/online"
    ]
    await socket.close()
    checks.service.results["a9161"] = replace(result, attempted_at=200)
    assert (await checks.read())["devices"]["SERIAL"]["attempted_at"] == 200
    cache.invalidate_device("SERIAL")
    assert "firmware_online" in cache.read()["devices"]["SERIAL"]
    health = cache.read()["devices"]["SERIAL"]["identity"]["data"]
    cache.write_view("SERIAL", "health", {**health, "firmware_version": "1.84.4"}, 300)
    assert (await checks.read())["devices"]["SERIAL"]["comparison"] == "not_newer"


async def test_check_runs_without_browser_and_saves_current_results(registry):
    """Coalesce queued work, retain failures, and clear in-flight state safely."""
    cache, checks = setup(registry)
    began, release = asyncio.Event(), asyncio.Event()
    result = PublishedFirmware(
        "A9161",
        "1.84.4",
        "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
        100,
        100,
        "Repository unavailable",
    )

    async def check(model):
        began.set()
        await release.wait()
        return result

    checks.service.check = AsyncMock(side_effect=check)
    assert (await checks.start("SERIAL"))["checking"]
    await began.wait()
    await checks.start()
    release.set()
    await checks.task
    assert not (await checks.read())["checking"]
    assert (
        cache.read()["devices"]["SERIAL"]["firmware_online"]["data"] == result.public()
    )
    await checks.clear()
    assert not checks.pending
    assert not checks.service.results


async def test_cache_failure_is_visible(registry):
    """A failed save must not pretend the result was persisted."""
    cache, checks = setup(registry)
    checks.service.check = AsyncMock(return_value=PublishedFirmware("A9161"))
    with patch.object(
        cache, "write_view", side_effect=StorageError("Cannot write cache")
    ):
        await checks.start()
        await checks.task
    assert "Cannot write cache" in (await checks.read())["error"]


@pytest.mark.parametrize("enabled", [False, True])
async def test_daily_checks_are_opt_in_and_skip_recent_models(registry, enabled):
    """Only stale, opted-in models are scheduled, even while the browser is closed."""
    cache, checks = setup(registry)
    registry.update_web_settings(
        None,
        None,
        update_interfaces=False,
        update_acap_folder=False,
        firmware_daily=enabled,
    )
    cache.write_view(
        "SERIAL",
        "firmware_online",
        PublishedFirmware("A9161", attempted_at=datetime.now(UTC).timestamp()).public(),
        1,
    )
    checks.start = AsyncMock()

    async def stop(_):
        raise asyncio.CancelledError

    with (
        patch.object(online.asyncio, "sleep", side_effect=stop),
        pytest.raises(asyncio.CancelledError),
    ):
        await checks.run()
    checks.start.assert_not_awaited()
    cache.write_view(
        "SERIAL", "firmware_online", PublishedFirmware("A9161").public(), 1
    )
    checks.service.results.clear()
    with (
        patch.object(online.asyncio, "sleep", side_effect=stop),
        pytest.raises(asyncio.CancelledError),
    ):
        await checks.run()
    assert checks.start.await_count == int(enabled)


async def test_daily_storage_failure_is_reported(registry):
    """Keep the scheduler alive and make broken settings visible."""
    _, checks = setup(registry)

    async def stop(_):
        raise asyncio.CancelledError

    with (
        patch.object(
            registry, "web_firmware_daily", side_effect=StorageError("Bad settings")
        ),
        patch.object(online.asyncio, "sleep", side_effect=stop),
        pytest.raises(asyncio.CancelledError),
    ):
        await checks.run()
    assert checks.error == "Bad settings"


async def test_authenticated_online_commands_and_setting(
    aiohttp_client, registry, monkeypatch
):
    """Start work independently of the requesting socket, then read the persisted result."""
    setup(registry)
    result = PublishedFirmware(
        "A9161",
        "1.84.4",
        "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
        100,
        100,
    )
    began, release = asyncio.Event(), asyncio.Event()

    async def check(self, model):
        began.set()
        await release.wait()
        return result

    monkeypatch.setattr(online.OnlineFirmware, "check", check)
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765))
    socket = await connect(client)
    settings = await command(socket, type="server/configure", firmware_daily=False)
    assert settings["result"]["firmware_daily"] is False
    assert (await command(socket, type="firmware/check-online", device="SERIAL"))[
        "result"
    ]["checking"]
    await began.wait()
    await socket.close()
    release.set()
    socket = await connect(client)
    async with asyncio.timeout(2):
        while (result := (await command(socket, type="firmware/online"))["result"])[
            "checking"
        ]:
            continue
    assert result["devices"]["SERIAL"]["version"] == "1.84.4"
    assert "private-password" not in str(result)
    for invalid in [True, "", []]:
        assert "error" in await command(
            socket, type="firmware/check-online", device=invalid
        )
    assert "error" in await command(
        socket, type="server/configure", firmware_daily="yes"
    )
    await command(socket, type="server/cache-clear", confirmed=True)
    assert (await command(socket, type="firmware/online"))["result"]["devices"][
        "SERIAL"
    ]["version"] == ""
    await socket.close()


async def test_missing_service_is_rejected(registry):
    """Do not silently treat an unconfigured online checker as a successful check."""
    with pytest.raises(ValueError, match=r"^$"):
        await server._execute(MagicMock(), registry, {"type": "firmware/online"}, {})
