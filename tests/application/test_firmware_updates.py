"""Verify batch scheduling, exclusions, and read-only post-upgrade checks."""

import asyncio
from datetime import UTC, datetime
from unittest.mock import AsyncMock

import pytest

from axis.application import firmware_updates as updates
from axis.application.errors import ErrorKind, OperationError
from axis.application.firmware_catalog import FirmwareImage
from axis.application.records import ConnectionSettings, DeviceRecord, HealthSnapshot


def job(serial: str = "SERIAL") -> updates.FirmwareUpdate:
    """Create a reviewed update without accessing a device."""
    return updates.FirmwareUpdate(
        DeviceRecord(serial, ConnectionSettings("camera", "u", "secret")),
        FirmwareImage("P_2_0.bin", "a" * 64, 10, "2.0", (), (), (), "filename"),
        {"active_firmware_version": "1.0"},
    )


@pytest.mark.parametrize("concurrency", [1, 2, 4])
async def test_batch_concurrency_and_queued_exclusions(concurrency: int) -> None:
    """Run only the selected concurrency and allow opting out before execution."""
    release = asyncio.Event()
    full = asyncio.Event()
    active = maximum = 0

    async def execute(item: updates.FirmwareUpdate) -> None:
        nonlocal active, maximum
        active += 1
        maximum = max(maximum, active)
        if active == concurrency:
            full.set()
        await release.wait()
        item.stage = "updated"
        active -= 1

    queue = updates.FirmwareUpdates(execute)
    jobs = [job(f"S{i}") for i in range(6)]
    queue.start(jobs, concurrency)
    await asyncio.wait_for(full.wait(), 1)
    assert maximum == concurrency
    with pytest.raises(OperationError, match="already running"):
        queue.start([job()], 1)
    with pytest.raises(OperationError, match="Only queued"):
        queue.skip(jobs[0].id)
    queue.skip(jobs[-1].id)
    release.set()
    await queue.task
    assert jobs[-1].stage == "skipped"
    assert all(item.stage == "updated" for item in jobs[:-1])
    assert all(item.started_at <= item.finished_at for item in jobs[:-1])
    assert "secret" not in str(queue.read())
    await queue.close()


@pytest.mark.parametrize("limit", [0, -1, True, 2])
async def test_invalid_batch_limits(limit: int) -> None:
    """Reject invalid concurrency before launching work."""
    queue = updates.FirmwareUpdates(AsyncMock())
    with pytest.raises(OperationError, match="distinct devices"):
        queue.start([job()], limit)
    with pytest.raises(OperationError):
        queue.start([], 1)
    with pytest.raises(OperationError):
        queue.start([job(), job()], 1)
    with pytest.raises(OperationError, match="no longer exists"):
        queue.skip("missing")


@pytest.mark.parametrize("unknown", [False, True])
async def test_job_failure_is_not_retried(unknown: bool) -> None:
    """Preserve actionable failures and uncertain outcomes without repeating writes."""
    execute = AsyncMock(
        side_effect=OperationError("check device", outcome_unknown=unknown)
    )
    queue = updates.FirmwareUpdates(execute)
    queue.start([job()], 1)
    await queue.task
    assert queue.jobs[0].stage == ("unknown" if unknown else "failed")
    assert queue.jobs[0].message == "check device"
    execute.assert_awaited_once()


async def test_shutdown_and_unexpected_failure_are_reported() -> None:
    """Shutdown excludes queued jobs; interrupted writes never look successful."""
    began = asyncio.Event()

    async def hold(item: updates.FirmwareUpdate) -> None:
        began.set()
        await asyncio.Event().wait()

    queue = updates.FirmwareUpdates(hold)
    queue.start([job("S1"), job("S2")], 1)
    await began.wait()
    await queue.close()
    assert [item.stage for item in queue.jobs] == ["unknown", "skipped"]
    queue.execute = AsyncMock(side_effect=RuntimeError("unexpected"))
    queue.start([job()], 1)
    await queue.task
    assert queue.jobs[0].stage == "unknown"
    assert "Unexpected update failure" in queue.jobs[0].message


@pytest.mark.parametrize("committed", [True, False, None])
async def test_verification_waits_for_matching_identity_and_version(
    monkeypatch: pytest.MonkeyPatch, committed: bool | None
) -> None:
    """A returned device is successful only when both serial and firmware agree."""
    item = job()
    health = HealthSnapshot(
        "2.0", "P", datetime.now(UTC), "Camera", "SERIAL", item.record.summary()
    )
    read = AsyncMock(
        side_effect=[
            OperationError("offline", kind=ErrorKind.CONNECTION),
            {"status": {"active_firmware_version": "1.0"}},
            {
                "status": {
                    "active_firmware_version": "2.0",
                    "is_committed": committed,
                    "pending_commit": None,
                }
            },
        ]
    )
    monkeypatch.setattr(updates, "VERIFY_INTERVAL", 0)
    monkeypatch.setattr(updates.operations, "read_firmware", read)
    monkeypatch.setattr(
        updates.operations, "read_health", AsyncMock(return_value=health)
    )
    assert await updates.verify_update(item) == health
    assert item.stage == ("updated" if committed is True else "awaiting_commit")
    assert read.await_count == 3


@pytest.mark.parametrize("authentication", [False, True])
async def test_unverifiable_upgrade_has_unknown_outcome(
    monkeypatch: pytest.MonkeyPatch, authentication: bool
) -> None:
    """Timeouts and authentication failures cannot be presented as success."""
    monkeypatch.setattr(
        updates.operations,
        "read_firmware",
        AsyncMock(
            side_effect=OperationError("no access", kind=ErrorKind.AUTHENTICATION)
        ),
    )
    if not authentication:
        monkeypatch.setattr(updates, "VERIFY_TIMEOUT", 0)
        monkeypatch.setattr(
            updates.operations,
            "read_firmware",
            AsyncMock(side_effect=asyncio.TimeoutError),
        )
    with pytest.raises(OperationError) as caught:
        await updates.verify_update(job())
    assert caught.value.outcome_unknown


@pytest.mark.parametrize("mismatch", ["serial", "version"])
async def test_verification_does_not_accept_a_mismatching_device_read(
    monkeypatch: pytest.MonkeyPatch,
    mismatch: str,
) -> None:
    """Firmware status alone cannot establish that the saved target was upgraded."""
    item = job()
    good = HealthSnapshot(
        "2.0", "P", datetime.now(UTC), "Camera", "SERIAL", item.record.summary()
    )
    wrong = HealthSnapshot(
        "1.0" if mismatch == "version" else "2.0",
        "P",
        datetime.now(UTC),
        "Camera",
        "OTHER" if mismatch == "serial" else "SERIAL",
        item.record.summary(),
    )
    monkeypatch.setattr(updates, "VERIFY_INTERVAL", 0)
    monkeypatch.setattr(
        updates.operations,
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
    read = AsyncMock(side_effect=[wrong, good])
    monkeypatch.setattr(updates.operations, "read_health", read)
    assert await updates.verify_update(item) == good
    assert read.await_count == 2


@pytest.mark.parametrize("modern_after_upgrade", [False, True])
async def test_legacy_upgrade_verification(
    monkeypatch: pytest.MonkeyPatch, modern_after_upgrade: bool
) -> None:
    """Legacy targets finish after read-back; newly modern targets retain commit checks."""
    item = job()
    item.previous = {
        "active_firmware_version": "1.0",
        "active_firmware_part": None,
    }
    health = HealthSnapshot(
        "2.0", "P", datetime.now(UTC), "Camera", "SERIAL", item.record.summary()
    )
    monkeypatch.setattr(
        updates.operations,
        "read_firmware",
        AsyncMock(
            return_value={
                "status": {
                    "active_firmware_version": "2.0",
                    "active_firmware_part": "part" if modern_after_upgrade else None,
                    "is_committed": None,
                    "pending_commit": None,
                }
            }
        ),
    )
    monkeypatch.setattr(
        updates.operations, "read_health", AsyncMock(return_value=health)
    )
    assert await updates.verify_update(item) == health
    assert item.stage == ("awaiting_commit" if modern_after_upgrade else "updated")
