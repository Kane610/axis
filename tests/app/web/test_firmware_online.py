"""Verify persistent public firmware checks and browser-independent scheduling."""

import asyncio
import dataclasses
from dataclasses import replace
from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

from aiohttp import ClientConnectionError
import pytest

from app.application.errors import StorageError
from app.application.firmware_online import OnlineFirmware, PublishedFirmware
from app.web import firmware_online as online, server
from app.web.cache import DeviceViewCache
from app.web.server import (
    catalogs as server_catalogs,
)
from axis.models.basic_device_info import DeviceInformation

from tests.app.web.helpers import TOKEN, command, connect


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
            "device_information": {
                item.name: "ABC" if item.name == "hardware_id" else ""
                for item in dataclasses.fields(DeviceInformation)
                if item.name != "id"
            },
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


async def test_read_reports_checking_when_check_finishes_during_read(registry):
    """A check finishing during the cache read must not look done without its result."""
    cache, checks = setup(registry)
    finished = False
    checks.task = MagicMock()
    checks.task.done.side_effect = lambda: finished
    real_read = cache.read

    def read():
        nonlocal finished
        snapshot = real_read()
        finished = True
        return snapshot

    with patch.object(cache, "read", side_effect=read):
        assert (await checks.read())["checking"] is True
    assert (await checks.read())["checking"] is False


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


def downloadable(registry, tmp_path):
    """Provide a reviewed newer release and a configured destination."""
    cache, checks = setup(registry)
    registry.update_web_settings(
        None, None, firmware_folder=str(tmp_path), update_firmware_folder=True
    )
    result = PublishedFirmware(
        "A9161",
        "1.84.4",
        "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
        100,
        100,
    )
    cache.write_view("SERIAL", "firmware_online", result.public(), 100)
    return cache, checks


async def test_download_survives_socket_closure_and_refreshes_catalog(
    aiohttp_client, registry, tmp_path, monkeypatch
):
    """An authenticated explicit download becomes local, never an automatic install."""
    cache, _ = downloadable(registry, tmp_path)
    began, release = asyncio.Event(), asyncio.Event()
    filename = "A9161_1_84_4.bin"

    async def download(result, folder, hardware_id, progress, validate):
        assert result.version == "1.84.4"
        assert hardware_id == "ABC"
        progress(10, 20)
        began.set()
        await release.wait()
        validate()
        (tmp_path / filename).write_bytes(b"synthetic firmware")
        return SimpleNamespace(filename=filename)

    monkeypatch.setattr(online, "download_firmware", download)
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765))
    socket = await connect(client)
    for fields in [
        {"device": True, "version": "1.84.4"},
        {"device": "SERIAL", "version": ""},
        {"device": "SERIAL", "version": []},
    ]:
        assert "error" in await command(socket, type="firmware/download", **fields)
    result = await command(
        socket, type="firmware/download", device="SERIAL", version="1.84.4"
    )
    assert result["result"]["devices"]["SERIAL"]["downloads"][0]["stage"] in (
        "queued",
        "downloading",
    )
    await began.wait()
    duplicate = await command(
        socket, type="firmware/download", device="SERIAL", version="1.84.4"
    )
    assert [
        job["received"] for job in duplicate["result"]["devices"]["SERIAL"]["downloads"]
    ] == [10]
    await socket.close()
    release.set()
    socket = await connect(client)
    async with asyncio.timeout(2):
        while True:
            result = (await command(socket, type="firmware/online"))["result"]
            if result["devices"]["SERIAL"]["downloads"][0]["stage"] == "downloaded":
                break
    catalog = (await command(socket, type="firmware/catalog"))["result"]
    assert catalog["images"][0]["filename"] == filename
    assert catalog["matches"]["SERIAL"][0]["comparison"] == "newer"
    assert "private-password" not in str(result)
    await command(socket, type="server/cache-clear", confirmed=True)
    assert (tmp_path / filename).exists()
    assert (await command(socket, type="firmware/online"))["result"]["devices"][
        "SERIAL"
    ]["downloads"] == []
    assert "download" not in cache.read()["devices"].get("SERIAL", {}).get(
        "firmware_online", {}
    ).get("data", {})
    await socket.close()


async def test_download_reuses_completed_images_and_handles_removed_files(
    registry, tmp_path
):
    """Identical completed jobs are reused; deleted local files can be downloaded again."""
    _, checks = downloadable(registry, tmp_path)
    filename = "A9161_1_84_4.bin"

    async def download(*args):
        (tmp_path / filename).write_bytes(b"synthetic")
        return SimpleNamespace(filename=filename)

    with patch.object(
        online, "download_firmware", AsyncMock(side_effect=download)
    ) as fetch:
        await checks.start_download("SERIAL", "1.84.4")
        await checks.downloads["a9161", "1.84.4"].task
        await checks.start_download("SERIAL", "1.84.4")
        assert fetch.await_count == 1
        (tmp_path / filename).unlink()
        await checks.start_download("SERIAL", "1.84.4")
        await checks.downloads["a9161", "1.84.4"].task
        assert fetch.await_count == 2


async def test_download_requires_a_folder(registry, tmp_path):
    """Never download without a configured destination."""
    _, checks = downloadable(registry, tmp_path)
    registry.update_web_settings(
        None, None, firmware_folder=None, update_firmware_folder=True
    )
    with pytest.raises(ValueError, match="folder"):
        await checks.start_download("SERIAL", "1.84.4")
    assert not checks.downloads


MODEL_INDEX = (
    '<a href="1_84_4/">1_84_4/</a> 01-Jan-2026 00:00 -\n'
    '<a href="1_80_0/">1_80_0/</a> 01-Jan-2025 00:00 -\n'
)
MODEL_INDEX_LONG = MODEL_INDEX + '<a href="1_79_0/">1_79_0/</a> 01-Jan-2024 00:00 -\n'


async def test_download_accepts_listed_older_releases(registry, tmp_path, monkeypatch):
    """Download any release in the model's listing, not only a newer latest one."""
    cache, checks = downloadable(registry, tmp_path)
    cache.write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "model": "A9161",
            "product": "Controller",
            "firmware_version": "1.84.4",
            "observed_at": "2026-01-01T00:00:00Z",
        },
        100,
    )
    folder = "https://ftp.axis.com/pub/axis/software/PACS/A9161/"
    checks.service.fetch = AsyncMock(return_value=MODEL_INDEX)
    received = []

    async def download(result, folder, hardware_id, progress, validate):
        received.append(result)
        return SimpleNamespace(filename=f"A9161_{result.version.replace('.', '_')}.bin")

    monkeypatch.setattr(online, "download_firmware", download)
    await checks.start_download("SERIAL", "1.84.4")
    await checks.downloads["a9161", "1.84.4"].task
    checks.service.fetch.assert_not_awaited()
    snapshot = await checks.start_download("SERIAL", "1.80.0")
    await checks.downloads["a9161", "1.80.0"].task
    checks.service.fetch.assert_awaited_once_with(folder)
    assert received[1] == PublishedFirmware("A9161", "1.80.0", folder)
    assert [job["version"] for job in snapshot["devices"]["SERIAL"]["downloads"]] == [
        "1.84.4",
        "1.80.0",
    ]
    failed = await checks.start_download("SERIAL", "1.79.0")
    assert failed["devices"]["SERIAL"]["downloads"][-1] == {
        "version": "1.79.0",
        "stage": "failed",
        "filename": "",
        "received": 0,
        "total": None,
        "error": "The release is not published for this model.",
    }
    assert checks.downloads["a9161", "1.79.0"].task is None


async def test_download_reports_unreadable_listings(registry, tmp_path):
    """Explain a failed listing read instead of starting a download."""
    _, checks = downloadable(registry, tmp_path)
    checks.service.fetch = AsyncMock(side_effect=ClientConnectionError())
    failed = await checks.start_download("SERIAL", "1.80.0")
    assert "could not be read" in failed["devices"]["SERIAL"]["downloads"][0]["error"]


@pytest.mark.parametrize(
    "failure", ["folder", "model", "identity", "network", "exists", "catalog"]
)
async def test_background_download_failures_are_visible(registry, tmp_path, failure):
    """Revalidate destinations and device identity and surface network or scan failures."""
    cache, checks = downloadable(registry, tmp_path)
    began, release = asyncio.Event(), asyncio.Event()

    async def download(result, folder, hardware_id, progress, validate):
        began.set()
        await release.wait()
        validate()
        if failure == "network":
            raise online.aiohttp.ClientConnectionError
        if failure == "exists":
            raise FileExistsError
        return SimpleNamespace(filename="A9161_1_84_4.bin")

    if failure == "catalog":
        checks.refresh_catalog = AsyncMock(
            side_effect=online.OperationError("Scan changed")
        )
    with patch.object(online, "download_firmware", AsyncMock(side_effect=download)):
        await checks.start_download("SERIAL", "1.84.4")
        await began.wait()
        if failure == "folder":
            registry.update_web_settings(
                None, None, firmware_folder=None, update_firmware_folder=True
            )
        if failure == "model":
            record = registry.resolve("SERIAL")
            record.model = "F9111"
            registry.upsert(record)
        if failure == "identity":
            cache.write_view(
                "SERIAL",
                "health",
                {
                    "serial": "SERIAL",
                    "model": "F9111",
                    "product": "Camera",
                    "firmware_version": "13.0",
                    "observed_at": "2026-01-01T00:00:00Z",
                },
                100,
            )
        release.set()
        await checks.downloads["a9161", "1.84.4"].task
    job = checks.downloads["a9161", "1.84.4"]
    assert job.stage == ("downloaded" if failure == "catalog" else "failed")
    assert job.error
    if failure == "exists":
        assert "not replaced" in job.error
    if failure == "folder":
        assert (await checks.read())["devices"]["SERIAL"]["downloads"] == []


async def test_releases_queue_and_download_two_at_a_time(registry, tmp_path):
    """Each release has its own job; a third waits as queued, and clearing cancels all."""
    _, checks = downloadable(registry, tmp_path)
    checks.service.fetch = AsyncMock(return_value=MODEL_INDEX_LONG)
    started: list[str] = []
    began = asyncio.Event()

    async def download(result, *args):
        started.append(result.version)
        if len(started) == 2:
            began.set()
        await asyncio.Event().wait()

    with patch.object(online, "download_firmware", AsyncMock(side_effect=download)):
        for version in ("1.84.4", "1.80.0", "1.79.0"):
            await checks.start_download("SERIAL", version)
        await began.wait()
        await asyncio.sleep(0)
        jobs = (await checks.read())["devices"]["SERIAL"]["downloads"]
        assert [(job["version"], job["stage"]) for job in jobs] == [
            ("1.84.4", "downloading"),
            ("1.80.0", "downloading"),
            ("1.79.0", "queued"),
        ]
        # Each of the two reads the cache in its own thread, so either can start first.
        assert sorted(started) == ["1.80.0", "1.84.4"]
        task = checks.downloads["a9161", "1.84.4"].task
        # Asking again for a running release shares its job.
        await checks.start_download("SERIAL", "1.84.4")
        assert checks.downloads["a9161", "1.84.4"].task is task
        registry.update_web_settings(
            None,
            None,
            firmware_folder=str(tmp_path / "other"),
            update_firmware_folder=True,
        )
        (tmp_path / "other").mkdir()
        with pytest.raises(ValueError, match="another folder"):
            await checks.start_download("SERIAL", "1.84.4")
        tasks = [job.task for job in checks.downloads.values()]
        await checks.clear()
        assert all(task.cancelled() for task in tasks)
        assert not checks.downloads


async def test_download_refresh_waits_for_older_catalog_scan(registry):
    """Coalescing must not return an image list captured before a download finished."""
    catalog = server_catalogs._FirmwareCatalog(registry)
    began, release = asyncio.Event(), asyncio.Event()

    async def scan():
        began.set()
        await release.wait()
        return {"folder": None}

    with patch.object(catalog, "_scan", AsyncMock(side_effect=scan)) as scan:
        old = asyncio.create_task(catalog.scan())
        await began.wait()
        fresh = asyncio.create_task(catalog.refresh())
        await asyncio.sleep(0)
        release.set()
        await old
        await fresh
        assert scan.await_count == 2


async def test_release_listings_match_the_wire_examples(
    aiohttp_client, registry, tmp_path, wire_results, monkeypatch
):
    """List a device model's releases without contacting the device."""
    downloadable(registry, tmp_path)
    monkeypatch.setattr(
        online,
        "OnlineFirmware",
        lambda: OnlineFirmware(AsyncMock(return_value=MODEL_INDEX)),
    )
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765))
    socket = await connect(client)
    releases = await command(socket, type="firmware/releases", device="SERIAL")
    assert releases["result"] == wire_results["firmware/releases"]
    for fields in [
        {"type": "firmware/releases"},
        {"type": "firmware/releases", "device": ""},
    ]:
        assert "error" in await command(socket, **fields)


@pytest.mark.parametrize(
    ("failure", "detail"),
    [(ClientConnectionError(), "could not be read"), (ValueError("empty"), "empty")],
)
async def test_release_listing_failures_are_reported(
    registry, tmp_path, failure, detail
):
    """Report repository failures and unresolved models in the result."""
    _, checks = downloadable(registry, tmp_path)
    checks.service.releases = AsyncMock(side_effect=failure)
    releases = await checks.releases("SERIAL")
    assert detail in releases["error"]
    assert releases["releases"] == []
