"""Verify batch scheduling, exclusions, and read-only post-upgrade checks."""

import asyncio
from datetime import UTC, datetime
from unittest.mock import AsyncMock

import pytest

from app.application import firmware_updates as updates
from app.application.errors import ErrorKind, OperationError
from app.application.firmware_catalog import FirmwareImage
from app.application.records import ConnectionSettings, DeviceRecord, HealthSnapshot


@pytest.fixture(autouse=True)
def probe(monkeypatch: pytest.MonkeyPatch) -> AsyncMock:
    """Keep verification's HTTP-only probe separate from identity/version mocks."""
    request = AsyncMock()
    monkeypatch.setattr(updates.operations, "probe_device", request)
    return request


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
    # A device may refuse every login while it is starting.
    refused = OperationError("no access", kind=ErrorKind.AUTHENTICATION)
    monkeypatch.setattr(updates, "VERIFY_INTERVAL", 0)
    monkeypatch.setattr(updates.operations, "read_firmware", read)
    monkeypatch.setattr(
        updates.operations,
        "read_health",
        AsyncMock(side_effect=[refused, health, health, health]),
    )
    assert await updates.verify_update(item) == health
    assert item.stage == ("updated" if committed is True else "awaiting_commit")
    assert read.await_count == 3


@pytest.mark.parametrize("authentication", [False, True])
async def test_unverifiable_upgrade_has_unknown_outcome(
    monkeypatch: pytest.MonkeyPatch, authentication: bool
) -> None:
    """Timeouts and authentication failures cannot be presented as success."""
    item = job()
    monkeypatch.setattr(
        updates.operations,
        "read_health",
        AsyncMock(
            return_value=HealthSnapshot(
                "2.0", "P", datetime.now(UTC), "Camera", "SERIAL", item.record.summary()
            )
        ),
    )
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
        await updates.verify_update(item)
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
    if mismatch == "serial":
        with pytest.raises(OperationError, match="identity differs") as caught:
            await updates.verify_update(item)
        assert caught.value.outcome_unknown
        assert read.await_count == 1
    else:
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


async def test_probe_timeout_recovers_and_publishes_response_before_verification(
    monkeypatch: pytest.MonkeyPatch, probe: AsyncMock
) -> None:
    """A stalled probe is bounded; its successor publishes reachability immediately."""
    item = job()
    stages = []
    item.on_change = lambda: stages.append(item.stage)
    calls = 0

    async def request(record: DeviceRecord) -> None:
        nonlocal calls
        calls += 1
        if calls == 1:
            await asyncio.Event().wait()

    probe.side_effect = request
    monkeypatch.setattr(updates, "PROBE_TIMEOUT", 0.01)
    monkeypatch.setattr(updates, "VERIFY_INTERVAL", 0)
    health = HealthSnapshot(
        "2.0", "P", datetime.now(UTC), "Camera", "SERIAL", item.record.summary()
    )

    async def read(record: DeviceRecord) -> HealthSnapshot:
        assert item.stage == "responding"
        assert item.responded_at is not None
        return health

    monkeypatch.setattr(updates.operations, "read_health", read)
    monkeypatch.setattr(
        updates.operations,
        "read_firmware",
        AsyncMock(
            return_value={
                "status": {
                    "active_firmware_version": "2.0",
                    "active_firmware_part": None,
                }
            }
        ),
    )
    await updates.verify_update(item)
    assert calls == 2
    assert stages == ["waiting", "waiting", "responding", "verifying", "updated"]


async def test_read_only_recheck_and_ordered_notifications() -> None:
    """Rechecking an unresolved batch never invokes the upload executor again."""
    changes = []

    async def upload(item: updates.FirmwareUpdate) -> None:
        msg = "Unconfirmed"
        raise OperationError(msg, outcome_unknown=True)

    async def verify(item: updates.FirmwareUpdate) -> None:
        item.update("updated")

    queue = updates.FirmwareUpdates(
        upload, verify=verify, on_change=lambda: changes.append(queue.revision)
    )
    with pytest.raises(OperationError, match="no unresolved"):
        queue.recheck()
    queue.start([job()], 1)
    with pytest.raises(OperationError, match="while updates"):
        queue.recheck()
    await queue.task
    assert queue.jobs[0].stage == "unknown"
    revision = queue.revision
    queue.recheck()
    await queue.task
    assert queue.jobs[0].stage == "updated"
    assert queue.revision > revision
    assert changes == sorted(set(changes))
