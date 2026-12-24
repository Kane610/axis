"""Carry out one reviewed batch of software updates, and keep its progress.

A batch belongs to the application that runs it and not to whoever started it,
so it goes on, and its progress can be read, when a browser is closed.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
import asyncio
from dataclasses import dataclass, field
import logging
import time
from typing import TYPE_CHECKING, ClassVar
from uuid import uuid4

from app.application.concurrency import for_each
from app.application.errors import ErrorKind, OperationError

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable, Sequence

    from app.application.records import DeviceRecord

LOGGER = logging.getLogger(__name__)


@dataclass
class UpdateJob(ABC):
    """One reviewed update of one device, and how far it has come.

    Each kind of update extends this with what it installs.
    """

    kind: ClassVar[str]

    record: DeviceRecord
    id: str = field(default_factory=lambda: uuid4().hex, kw_only=True)
    stage: str = field(default="queued", kw_only=True)
    started_at: float | None = field(default=None, kw_only=True)
    finished_at: float | None = field(default=None, kw_only=True)
    message: str = field(default="", kw_only=True)
    responded_at: float | None = field(default=None, kw_only=True)
    upload_message: str = field(default="", kw_only=True)
    on_change: Callable[[], None] | None = field(
        default=None, repr=False, compare=False, kw_only=True
    )

    @property
    @abstractmethod
    def target(self) -> tuple[str, ...]:
        """What the update changes. A batch changes each thing at most once."""

    @abstractmethod
    def details(self) -> dict[str, object]:
        """Return ``name``, ``filename``, ``version``, ``previous_version`` and ``replaced``.

        ``name`` is empty when the update is of the device itself, and
        ``replaced`` says that what was there had to be removed first.
        """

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
            "kind": self.kind,
            "device": self.record.serial,
            **self.details(),
            "stage": self.stage,
            "started_at": self.started_at,
            "finished_at": self.finished_at,
            "message": self.message,
            "responded_at": self.responded_at,
            "upload_message": self.upload_message,
        }


class UpdateQueue[JobT: UpdateJob]:
    """Run one batch at a time, independently of any browser's request."""

    def __init__(
        self,
        execute: Callable[[JobT], Awaitable[None]],
        *,
        verify: Callable[[JobT], Awaitable[None]] | None = None,
        on_change: Callable[[], None] | None = None,
    ) -> None:
        """Use the host's coordinated upload and verification workflow."""
        self.execute = execute
        self.jobs: Sequence[JobT] = ()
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

    def start(self, jobs: Sequence[JobT], concurrency: int) -> dict[str, object]:
        """Start one explicitly reviewed batch, refusing overlaps and duplicates.

        ``concurrency`` is how many devices are updated at the same time.
        """
        if self.task is not None and not self.task.done():
            msg = "An update batch is already running."
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        if (
            type(concurrency) is not int
            or not 1 <= concurrency <= len({job.record.serial for job in jobs})
            or len({job.target for job in jobs}) != len(jobs)
        ):
            msg = "Choose each update once and a valid parallel update limit."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        self.jobs = jobs
        for job in jobs:
            job.on_change = self.changed
        self.concurrency = concurrency
        self.changed()
        self.task = asyncio.create_task(self._run(jobs, self.execute))
        return self.read()

    def recheck(self) -> dict[str, object]:
        """Recheck unresolved results without submitting any upload."""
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
        """Exclude queued updates without interrupting one already started."""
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

    async def wait(self) -> None:
        """Wait until every update in the batch is over."""
        if self.task is not None:
            await self.task

    async def close(self) -> None:
        """Stop queued work on shutdown; never retry interrupted device writes."""
        self.skip(None)
        if self.task is not None:
            self.task.cancel()
            await asyncio.gather(self.task, return_exceptions=True)

    async def _run(
        self,
        jobs: Sequence[JobT],
        execute: Callable[[JobT], Awaitable[None]],
        *,
        verify_only: bool = False,
    ) -> None:
        """Run the jobs of a few devices at a time, and of one device in order."""
        devices: dict[str, list[JobT]] = {}
        for job in jobs:
            devices.setdefault(job.record.serial, []).append(job)

        async def run_device(jobs: list[JobT]) -> None:
            for job in jobs:
                if verify_only or job.stage == "queued":
                    await self._run_job(
                        job, execute, "verifying" if verify_only else "checking"
                    )

        await for_each(devices.values(), run_device, limit=self.concurrency)

    async def _run_job(
        self,
        job: JobT,
        execute: Callable[[JobT], Awaitable[None]],
        stage: str,
    ) -> None:
        if job.started_at is None:
            job.started_at = time.time() * 1000
        job.update(stage)
        try:
            await execute(job)
        except asyncio.CancelledError:
            job.update("unknown", "Interrupted. Check the device before trying again.")
            raise
        except OperationError as exc:
            job.update("unknown" if exc.outcome_unknown else "failed", str(exc))
        except Exception:  # noqa: BLE001 - keep transport secrets out of logs
            LOGGER.error("Update job failed for %s.", job.record.serial)
            job.update(
                "unknown",
                "Unexpected update failure. Check the device before retrying.",
            )
        finally:
            job.finished_at = time.time() * 1000
            self.changed()
