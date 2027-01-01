"""Test running a batch of updates: order, limits, exclusions, and results."""

import asyncio
from dataclasses import dataclass
from unittest.mock import AsyncMock

import pytest

from app.application.errors import OperationError
from app.application.records import ConnectionSettings, DeviceRecord
from app.application.update_queue import UpdateJob, UpdateQueue


@dataclass
class Job(UpdateJob):
    """An update of something on a device."""

    kind = "test"

    name: str = ""

    @property
    def target(self) -> tuple[str, ...]:
        """Each name on a device is updated on its own."""
        return (self.record.serial, self.name)

    def details(self) -> dict[str, object]:
        """Return only the name."""
        return {"name": self.name}


def job(serial: str = "SERIAL", name: str = "") -> Job:
    """Create a reviewed update without accessing a device."""
    config = ConnectionSettings("camera", "u", "secret")
    return Job(DeviceRecord(serial, config), name)


@pytest.mark.parametrize("concurrency", [1, 2, 4])
async def test_batch_concurrency_and_queued_exclusions(concurrency: int) -> None:
    """Run only the selected concurrency and allow opting out before execution."""
    release = asyncio.Event()
    full = asyncio.Event()
    active = maximum = 0

    async def execute(item: Job) -> None:
        nonlocal active, maximum
        active += 1
        maximum = max(maximum, active)
        if active == concurrency:
            full.set()
        await release.wait()
        item.stage = "updated"
        active -= 1

    queue = UpdateQueue(execute)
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
    queue = UpdateQueue(AsyncMock())
    with pytest.raises(OperationError, match="each update once"):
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
    queue = UpdateQueue(execute)
    queue.start([job()], 1)
    await queue.task
    assert queue.jobs[0].stage == ("unknown" if unknown else "failed")
    assert queue.jobs[0].message == "check device"
    execute.assert_awaited_once()


async def test_shutdown_and_unexpected_failure_are_reported() -> None:
    """Shutdown excludes queued jobs; interrupted writes never look successful."""
    began = asyncio.Event()

    async def hold(item: Job) -> None:
        began.set()
        await asyncio.Event().wait()

    queue = UpdateQueue(hold)
    queue.start([job("S1"), job("S2")], 1)
    await began.wait()
    await queue.close()
    assert [item.stage for item in queue.jobs] == ["unknown", "skipped"]
    queue.execute = AsyncMock(side_effect=RuntimeError("unexpected"))
    queue.start([job()], 1)
    await queue.task
    assert queue.jobs[0].stage == "unknown"
    assert "Unexpected update failure" in queue.jobs[0].message


async def test_read_only_recheck_and_ordered_notifications() -> None:
    """Rechecking an unresolved batch never invokes the upload executor again."""
    changes = []

    async def upload(item: Job) -> None:
        msg = "Unconfirmed"
        raise OperationError(msg, outcome_unknown=True)

    async def verify(item: Job) -> None:
        item.update("updated")

    queue = UpdateQueue(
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


async def test_updates_of_one_device_run_after_each_other() -> None:
    """Devices are updated in parallel, but never two things on the same one."""
    active: set[str] = set()
    order = []

    async def execute(item: Job) -> None:
        assert item.record.serial not in active
        active.add(item.record.serial)
        order.append(item.target)
        await asyncio.sleep(0)
        active.remove(item.record.serial)
        item.stage = "updated"

    queue = UpdateQueue(execute)
    jobs = [job("S1", "a"), job("S2", "a"), job("S1", "b"), job("S1", "c")]
    with pytest.raises(OperationError, match="parallel update limit"):
        queue.start(jobs, 3)  # Only two devices can be updated at once.
    queue.start(jobs, 2)
    queue.skip(jobs[3].id)
    await queue.task
    assert [item.stage for item in jobs] == ["updated"] * 3 + ["skipped"]
    assert order == [("S1", "a"), ("S2", "a"), ("S1", "b")]
