"""Describe a firmware update in a batch, and check the device after it."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
import time
from typing import TYPE_CHECKING

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from app.application.update_queue import UpdateJob

if TYPE_CHECKING:
    from app.application.firmware_catalog import FirmwareImage
    from app.application.records import HealthSnapshot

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
class FirmwareUpdate(UpdateJob):
    """One reviewed image for one device."""

    kind = "firmware"

    image: FirmwareImage
    previous: dict[str, object]

    @property
    def target(self) -> tuple[str, ...]:
        """A device runs one firmware."""
        return (self.record.serial,)

    def details(self) -> dict[str, object]:
        """Return the image and the version it replaces."""
        return {
            "name": "",
            "filename": self.image.filename,
            "version": self.image.version,
            "previous_version": self.previous.get("active_firmware_version"),
            "replaced": False,
        }
