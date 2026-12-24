"""Schedule confirmed firmware updates and retain progress for reconnecting clients."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
import logging
import time
from typing import TYPE_CHECKING
from uuid import uuid4

from app.application import operations
from app.application.errors import ErrorKind, OperationError

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from app.application.firmware_catalog import FirmwareImage
    from app.application.records import DeviceRecord, HealthSnapshot

LOGGER = logging.getLogger(__name__)
VERIFY_TIMEOUT = 600
VERIFY_INTERVAL = 2
PROBE_TIMEOUT = 2
VERIFY_READ_TIMEOUT = 5


async def verify_update(job: FirmwareUpdate) -> HealthSnapshot:
    """Wait for the saved serial and target version, without repeating a write."""
    try:
        async with asyncio.timeout(VERIFY_TIMEOUT):
            while True:
                began = asyncio.get_running_loop().time()
                job.update("waiting")
                try:
                    async with asyncio.timeout(PROBE_TIMEOUT):
                        await operations.probe_device(job.record)
                    job.responded_at = time.time() * 1000
                    job.update("responding")
                    async with asyncio.timeout(VERIFY_READ_TIMEOUT):
                        health = await operations.read_health(job.record)
                    if health.serial != job.record.serial:
                        msg = "Connected device identity differs from the saved target."
                        raise OperationError(msg, kind=ErrorKind.CONFLICT)
                    job.update("verifying")
                    async with asyncio.timeout(VERIFY_READ_TIMEOUT):
                        info = await operations.read_firmware(job.record)
                except TimeoutError:
                    pass
                except OperationError as exc:
                    # A device may refuse every login while it is starting.
                    starting = (
                        job.stage == "responding"
                        and exc.kind == ErrorKind.AUTHENTICATION
                    )
                    if not starting and exc.kind not in {
                        ErrorKind.CONNECTION,
                        ErrorKind.TIMEOUT,
                        ErrorKind.RESPONSE,
                        ErrorKind.UNSUPPORTED,
                    }:
                        msg = f"Cannot verify the upgrade: {exc}"
                        raise OperationError(msg, outcome_unknown=True) from None
                else:
                    status = info["status"]
                    if (
                        isinstance(status, dict)
                        and health.serial == job.record.serial
                        and health.firmware_version == job.image.version
                        and status.get("active_firmware_version") == job.image.version
                    ):
                        stage = (
                            "updated"
                            if (
                                status.get("active_firmware_part", "") is None
                                or status.get("is_committed") is True
                            )
                            and status.get("pending_commit") is None
                            else "awaiting_commit"
                        )
                        message = (
                            "Target firmware verified."
                            if stage == "updated"
                            else "Target firmware verified; commitment is not confirmed."
                        )
                        job.update(stage, message)
                        return health
                await asyncio.sleep(
                    max(
                        0, VERIFY_INTERVAL - (asyncio.get_running_loop().time() - began)
                    )
                )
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
    responded_at: float | None = None
    upload_message: str = ""
    on_change: Callable[[], None] | None = field(
        default=None, repr=False, compare=False
    )

    def update(self, stage: str, message: str = "") -> None:
        """Publish a state change without retaining stale recovery messages."""
        self.stage = stage
        self.message = message
        if self.on_change is not None:
            self.on_change()

    def public(self) -> dict[str, object]:
        """Return progress without credentials or connection settings."""
        return {
            "id": self.id,
            "device": self.record.serial,
            "filename": self.image.filename,
            "version": self.image.version,
            "previous_version": self.previous.get("active_firmware_version"),
            "stage": self.stage,
            "started_at": self.started_at,
            "finished_at": self.finished_at,
            "message": self.message,
            "responded_at": self.responded_at,
            "upload_message": self.upload_message,
        }


class FirmwareUpdates:
    """Run a bounded batch independently of any browser's request lifetime."""

    def __init__(
        self,
        execute: Callable[[FirmwareUpdate], Awaitable[None]],
        *,
        verify: Callable[[FirmwareUpdate], Awaitable[None]] | None = None,
        on_change: Callable[[], None] | None = None,
    ) -> None:
        """Use the host's coordinated upload and verification workflow."""
        self.execute = execute
        self.jobs: list[FirmwareUpdate] = []
        self.task: asyncio.Task[None] | None = None
        self.concurrency = 1
        self.verify = verify
        self.on_change = on_change
        self.revision = 0

    def changed(self) -> None:
        """Advance progress ordering and notify the hosting application."""
        self.revision += 1
        if self.on_change is not None:
            self.on_change()

    def read(self) -> dict[str, object]:
        """Expose current jobs and server time for elapsed-time rendering."""
        return {
            "jobs": [job.public() for job in self.jobs],
            "concurrency": self.concurrency,
            "server_time": time.time() * 1000,
            "revision": self.revision,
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
        for job in jobs:
            job.on_change = self.changed
        self.concurrency = concurrency
        self.changed()
        self.task = asyncio.create_task(self._run(jobs, self.execute))
        return self.read()

    def recheck(self) -> dict[str, object]:
        """Recheck unresolved results without submitting any firmware upload."""
        if self.verify is None or (self.task is not None and not self.task.done()):
            msg = "Verification cannot start while updates are running."
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        jobs = [job for job in self.jobs if job.stage in {"unknown", "awaiting_commit"}]
        if not jobs:
            msg = "There are no unresolved updates to verify."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        for job in jobs:
            job.finished_at = None
            job.update("waiting")
        self.task = asyncio.create_task(self._run(jobs, self.verify, verify_only=True))
        return self.read()

    def skip(self, identifier: str | None) -> dict[str, object]:
        """Exclude queued devices without interrupting an upgrade already started."""
        found = identifier is None
        for job in self.jobs:
            if identifier is None or job.id == identifier:
                found = True
                if job.stage == "queued":
                    job.finished_at = time.time() * 1000
                    job.update("skipped", "Excluded before execution.")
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

    async def _run(
        self,
        jobs: list[FirmwareUpdate],
        execute: Callable[[FirmwareUpdate], Awaitable[None]],
        *,
        verify_only: bool = False,
    ) -> None:
        queue = iter(jobs)

        async def worker() -> None:
            for job in queue:
                if not verify_only and job.stage != "queued":
                    continue
                if job.started_at is None:
                    job.started_at = time.time() * 1000
                job.update("verifying" if verify_only else "checking")
                try:
                    await execute(job)
                except asyncio.CancelledError:
                    job.update(
                        "unknown", "Server stopped. Check the device before retrying."
                    )
                    raise
                except OperationError as exc:
                    job.update("unknown" if exc.outcome_unknown else "failed", str(exc))
                except Exception:  # noqa: BLE001 - keep transport secrets out of logs
                    LOGGER.error(
                        "Firmware update job failed for %s.", job.record.serial
                    )
                    job.update(
                        "unknown",
                        "Unexpected update failure. Check the device before retrying.",
                    )
                finally:
                    job.finished_at = time.time() * 1000
                    self.changed()

        await asyncio.gather(*(worker() for _ in range(self.concurrency)))
