"""Schedule confirmed firmware updates and retain progress for reconnecting clients."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
import logging
import time
from typing import TYPE_CHECKING
from uuid import uuid4

from axis.application import operations
from axis.application.errors import ErrorKind, OperationError

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from axis.application.firmware_catalog import FirmwareImage
    from axis.application.records import DeviceRecord, HealthSnapshot

LOGGER = logging.getLogger(__name__)
VERIFY_TIMEOUT = 600
VERIFY_INTERVAL = 5


async def verify_update(job: FirmwareUpdate) -> HealthSnapshot:
    """Wait for the saved serial and target version, without repeating a write."""
    try:
        async with asyncio.timeout(VERIFY_TIMEOUT):
            while True:
                job.stage = "waiting"
                try:
                    info = await operations.read_firmware(job.record)
                    job.stage = "verifying"
                    health = await operations.read_health(job.record)
                except OperationError as exc:
                    if exc.kind not in {ErrorKind.CONNECTION, ErrorKind.TIMEOUT}:
                        msg = "Cannot verify the upgrade. Check the device before retrying."
                        raise OperationError(msg, outcome_unknown=True) from None
                else:
                    status = info["status"]
                    if (
                        isinstance(status, dict)
                        and health.serial == job.record.serial
                        and health.firmware_version == job.image.version
                        and status.get("active_firmware_version") == job.image.version
                    ):
                        job.stage = (
                            "updated"
                            if (
                                status.get("active_firmware_part", "") is None
                                or status.get("is_committed") is True
                            )
                            and status.get("pending_commit") is None
                            else "awaiting_commit"
                        )
                        job.message = (
                            "Target firmware verified."
                            if job.stage == "updated"
                            else "Target firmware verified; commitment is not confirmed."
                        )
                        return health
                await asyncio.sleep(VERIFY_INTERVAL)
    except TimeoutError:
        msg = "Verification timed out. Check the device before retrying."
        raise OperationError(msg, outcome_unknown=True) from None


@dataclass
class FirmwareUpdate:
    """Keep one reviewed target and its server-timed execution progress."""

    record: DeviceRecord
    image: FirmwareImage
    previous: dict[str, object]
    id: str = field(default_factory=lambda: uuid4().hex)
    stage: str = "queued"
    started_at: float | None = None
    finished_at: float | None = None
    message: str = ""

    def public(self) -> dict[str, object]:
        """Return progress without credentials or connection settings."""
        return {
            "id": self.id,
            "device": self.record.serial,
            "filename": self.image.filename,
            "version": self.image.version,
            "stage": self.stage,
            "started_at": self.started_at,
            "finished_at": self.finished_at,
            "message": self.message,
        }


class FirmwareUpdates:
    """Run a bounded batch independently of any browser's request lifetime."""

    def __init__(self, execute: Callable[[FirmwareUpdate], Awaitable[None]]) -> None:
        """Use the host's coordinated upload and verification workflow."""
        self.execute = execute
        self.jobs: list[FirmwareUpdate] = []
        self.task: asyncio.Task[None] | None = None
        self.concurrency = 1

    def read(self) -> dict[str, object]:
        """Expose current jobs and server time for elapsed-time rendering."""
        return {
            "jobs": [job.public() for job in self.jobs],
            "concurrency": self.concurrency,
            "server_time": time.time() * 1000,
        }

    def start(self, jobs: list[FirmwareUpdate], concurrency: int) -> dict[str, object]:
        """Start one explicitly reviewed batch, refusing overlaps and duplicates."""
        if self.task is not None and not self.task.done():
            msg = "An update batch is already running."
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        if (
            not jobs
            or type(concurrency) is not int
            or not 1 <= concurrency <= len(jobs)
            or len({job.record.serial for job in jobs}) != len(jobs)
        ):
            msg = "Choose distinct devices and a valid parallel update limit."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        self.jobs = jobs
        self.concurrency = concurrency
        self.task = asyncio.create_task(self._run())
        return self.read()

    def skip(self, identifier: str | None) -> dict[str, object]:
        """Exclude queued devices without interrupting an upgrade already started."""
        found = identifier is None
        for job in self.jobs:
            if identifier is None or job.id == identifier:
                found = True
                if job.stage == "queued":
                    job.stage = "skipped"
                    job.finished_at = time.time() * 1000
                    job.message = "Excluded before execution."
                elif identifier is not None:
                    msg = "Only queued updates can be excluded."
                    raise OperationError(msg, kind=ErrorKind.CONFLICT)
        if not found:
            msg = "The queued update no longer exists."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        return self.read()

    async def close(self) -> None:
        """Stop queued work on shutdown; never retry interrupted device writes."""
        self.skip(None)
        if self.task is not None:
            self.task.cancel()
            await asyncio.gather(self.task, return_exceptions=True)

    async def _run(self) -> None:
        queue = iter(self.jobs)

        async def worker() -> None:
            for job in queue:
                if job.stage != "queued":
                    continue
                job.started_at = time.time() * 1000
                job.stage = "checking"
                try:
                    await self.execute(job)
                except asyncio.CancelledError:
                    job.stage = "unknown"
                    job.message = "Server stopped. Check the device before retrying."
                    raise
                except OperationError as exc:
                    job.stage = "unknown" if exc.outcome_unknown else "failed"
                    job.message = str(exc)
                except Exception:  # noqa: BLE001 - keep transport secrets out of logs
                    LOGGER.error(
                        "Firmware update job failed for %s.", job.record.serial
                    )
                    job.stage = "unknown"
                    job.message = (
                        "Unexpected update failure. Check the device before retrying."
                    )
                finally:
                    job.finished_at = time.time() * 1000

        await asyncio.gather(*(worker() for _ in range(self.concurrency)))
