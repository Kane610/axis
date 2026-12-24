"""Update applications from the ACAP folder, and check what each device then has.

An ``ApplicationUpdate`` is one reviewed package for one application on one
device. The update queue carries out several of them.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from tempfile import TemporaryFile
import time
from typing import IO, TYPE_CHECKING, Any

from app.application import operations
from app.application.acap_catalog import (
    Package,
    PackageError,
    same_version,
    snapshot_package,
)
from app.application.concurrency import for_each
from app.application.errors import ErrorKind, OperationError
from app.application.operations.application_install import CHECK_APPLICATIONS
from app.application.update_queue import UpdateJob

if TYPE_CHECKING:
    from collections.abc import Callable, Iterable, Mapping, Sequence

    from app.application.application_overview import InstalledApplication
    from app.application.records import DeviceRecord

VERIFY_TIMEOUT = 120
VERIFY_INTERVAL = 2
VERIFY_READ_TIMEOUT = 15
# The device gave up waiting for the installation, which may still finish.
INSTALLATION_TIMED_OUT = 15
NO_LONGER_NEWER = "No newer package suits the device any longer."


@dataclass
class ApplicationUpdate(UpdateJob):
    """One reviewed package for one application that a device has.

    ``version``, ``status``, ``vendor`` and ``warnings`` are what was reviewed.
    Nothing is sent if they no longer hold.
    """

    kind = "application"

    package: Package
    version: str
    status: str
    vendor: str
    warnings: tuple[str, ...]

    @property
    def target(self) -> tuple[str, ...]:
        """A device has an application once."""
        return (self.record.serial, self.package.name)

    def details(self) -> dict[str, object]:
        """Return the package and the version it replaces."""
        return {
            "name": self.package.friendly_name or self.package.name,
            "filename": self.package.filename,
            "version": self.package.version,
            "previous_version": self.version or None,
        }


@dataclass(frozen=True)
class ReviewedUpdates:
    """The updates that can be carried out now, and what is left out of them.

    ``left_out`` has each application that can no longer be updated, with the
    reason, and ``failed`` each device that could not be read, by its serial.
    """

    updates: list[ApplicationUpdate]
    left_out: list[tuple[InstalledApplication, str]]
    failed: dict[str, OperationError]


async def review_updates(
    records: Mapping[str, DeviceRecord],
    rows: Iterable[InstalledApplication],
    packages: list[Package],
) -> ReviewedUpdates:
    """Ask the devices again about the applications in ``rows``, a few at a time.

    The rows may be old. An application gets the newest package that suits its
    device now, which is what ``rows`` said unless something has changed.
    """
    wanted: dict[str, list[InstalledApplication]] = {}
    for row in rows:
        wanted.setdefault(row.device, []).append(row)
    answers: dict[str, dict[str, dict[str, Any]]] = {}
    failed: dict[str, OperationError] = {}

    async def ask(serial: str) -> None:
        try:
            found: list[dict[str, Any]] = await operations.application_updates(
                records[serial], packages
            )
        except OperationError as exc:
            failed[serial] = exc
        else:
            answers[serial] = {app["name"]: app for app in found}

    await for_each(wanted, ask)
    updates = []
    left_out = []
    for row in (row for serial in wanted for row in wanted[serial]):
        if row.device in failed:
            continue
        app = answers[row.device].get(row.name, {})
        if app.get("update"):
            updates.append(_reviewed(records[row.device], app))
        else:
            left_out.append((row, app.get("reason") or NO_LONGER_NEWER))
    return ReviewedUpdates(
        updates,
        left_out,
        {serial: failed[serial] for serial in wanted if serial in failed},
    )


def _reviewed(record: DeviceRecord, app: Mapping[str, Any]) -> ApplicationUpdate:
    """Describe the update of an application, as its device answered just now."""
    candidate = next(
        candidate
        for candidate in app["candidates"]
        if candidate["package"]["version"] == app["update"]
    )
    return ApplicationUpdate(
        record,
        Package(**candidate["package"]),
        app["version"],
        app["status"],
        app["vendor"],
        candidate["warnings"],
    )


async def carry_out_update(
    job: ApplicationUpdate,
    folder: str,
    *,
    before_sending: Callable[[], None] = lambda: None,
) -> Sequence[Mapping[str, Any]]:
    """Send the reviewed package once, and return what the device then has.

    ``before_sending`` is called when the package is copied from the folder,
    and stops the update by raising. ``check_update`` says how the update ends.
    """
    try:
        with TemporaryFile() as snapshot:
            await asyncio.to_thread(
                snapshot_package,
                folder,
                job.package.filename,
                job.package.digest,
                snapshot,
            )
            before_sending()
            finished = await _send(job, snapshot)
    except (PackageError, OSError) as exc:
        msg = f"Cannot prepare the update: {exc}"
        raise OperationError(msg, kind=ErrorKind.VALIDATION) from None
    return await check_update(job, finished=finished)


async def _send(job: ApplicationUpdate, package: IO[bytes]) -> bool:
    """Send the package, and say whether the device has certainly refused it."""
    job.update("uploading")
    try:
        await operations.update_application(
            job.record,
            package,
            job.package,
            job.version,
            job.status,
            confirmed=True,
            reviewed_warnings=job.warnings,
            reviewed_vendor=job.vendor,
        )
    except OperationError as exc:
        if not exc.outcome_unknown:
            raise
        # What the device then has is read below, so nobody needs to be told to.
        job.upload_message = str(exc).removesuffix(CHECK_APPLICATIONS).strip()
        return (
            # The device wants a login that no upload can use.
            exc.kind == ErrorKind.UNSUPPORTED
            or exc.device_code not in {None, INSTALLATION_TIMED_OUT}
        )
    return False


async def check_update(
    job: ApplicationUpdate, *, finished: bool
) -> Sequence[Mapping[str, Any]]:
    """Read the device's applications until it has the reviewed version.

    The update has failed if the device has another version, or lost the
    application, when it is ``finished`` with the package: it refused it, or
    this is a later check. Until then it may still be installing, so it is read
    again for a while. An update that cannot be settled has an unknown outcome.
    """
    state = "The device did not answer."
    try:
        async with asyncio.timeout(VERIFY_TIMEOUT):
            while True:
                job.update("verifying")
                applications = await _read_applications(job)
                if applications is not None:
                    versions = {app["name"]: app["version"] for app in applications}
                    version = versions.get(job.package.name)
                    if version and same_version(version, job.package.version):
                        job.update("updated", "The device reports the new version.")
                        return applications
                    state = (
                        "The application is no longer installed."
                        if version is None
                        else f"The device has version {version or 'unknown'}, "
                        f"not {job.package.version}."
                    )
                    if finished:
                        job.update("failed", state)
                        return applications
                await asyncio.sleep(VERIFY_INTERVAL)
    except TimeoutError:
        msg = f"{state} Check the device before trying again."
        raise OperationError(msg, outcome_unknown=True) from None


async def _read_applications(
    job: ApplicationUpdate,
) -> Sequence[Mapping[str, Any]] | None:
    """Return the applications on the saved device, or None when it does not answer."""
    try:
        async with asyncio.timeout(VERIFY_READ_TIMEOUT):
            found, failed = await operations.read_applications([job.record])
    except TimeoutError:
        return None
    for error in failed.values():
        if error.kind in {ErrorKind.CONNECTION, ErrorKind.RESPONSE, ErrorKind.TIMEOUT}:
            return None
        msg = f"Cannot check the update: {error}"
        raise OperationError(msg, kind=error.kind, outcome_unknown=True)
    job.responded_at = time.time() * 1000
    return found[0].applications
