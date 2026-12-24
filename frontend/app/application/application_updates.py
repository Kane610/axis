"""Update applications from the ACAP folder, and check what each device then has.

An ``ApplicationUpdate`` is one reviewed package for one application on one
device. The update queue carries out several of them.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from tempfile import TemporaryFile
import time
from typing import IO, TYPE_CHECKING, Any, Literal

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
    from collections.abc import Awaitable, Callable, Iterable, Mapping, Sequence

    from app.application.application_overview import (
        InstalledApplication,
        PackageChoice,
    )
    from app.application.records import DeviceRecord

VERIFY_TIMEOUT = 120
VERIFY_INTERVAL = 2
VERIFY_READ_TIMEOUT = 15
# The device gave up waiting for the installation, which may still finish.
INSTALLATION_TIMED_OUT = 15
# The application on the device has another vendor ID than the package.
VENDOR_DIFFERS = 27
REMOVED_FIRST = "The application was removed first, because the vendor differs."


@dataclass
class ApplicationUpdate(UpdateJob):
    """One reviewed package for one application that a device has.

    ``version``, ``status``, ``vendor`` and ``warnings`` are what was reviewed.
    Nothing is sent if they no longer hold. With ``replace``, the application is
    removed first if the device refuses the package because the vendor differs.
    That deletes its data and settings, so somebody must have agreed to it.
    ``install_warnings`` are the ones to review for that, and ``removed`` says
    that it happened.
    """

    kind = "application"

    package: Package
    version: str
    status: str
    vendor: str
    warnings: tuple[str, ...]
    install_warnings: tuple[str, ...] = ()
    replace: bool = False
    removed: bool = False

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
            "removed": self.removed,
        }


@dataclass(frozen=True)
class ReviewedUpdates:
    """The updates that can be carried out now, and what is left out of them.

    ``left_out`` has each application whose package can no longer be installed,
    with the reason, and ``failed`` each device that could not be read, by its
    serial.
    """

    updates: list[ApplicationUpdate]
    left_out: list[tuple[InstalledApplication, str]]
    failed: dict[str, OperationError]


async def review_updates(
    records: Mapping[str, DeviceRecord],
    chosen: Iterable[tuple[InstalledApplication, PackageChoice]],
    packages: list[Package],
    *,
    replace: bool = False,
) -> ReviewedUpdates:
    """Ask the devices again about the chosen packages, a few at a time.

    The list that they were chosen from may be old. ``replace`` is explained at
    ``ApplicationUpdate``.
    """
    wanted: dict[str, list[tuple[InstalledApplication, PackageChoice]]] = {}
    for row, choice in chosen:
        wanted.setdefault(row.device, []).append((row, choice))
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
    for row, choice in (item for items in wanted.values() for item in items):
        if row.device in failed:
            continue
        app = answers[row.device].get(row.name, {"choices": [], "reason": ""})
        if choice.filename in {item["filename"] for item in app["choices"]}:
            updates.append(
                _reviewed(records[row.device], app, choice.filename, replace)
            )
        else:
            reason = f"Version {choice.version} is no longer an update for it."
            left_out.append((row, f"{reason} {app['reason']}".strip()))
    return ReviewedUpdates(
        updates,
        left_out,
        {serial: failed[serial] for serial in wanted if serial in failed},
    )


def _reviewed(
    record: DeviceRecord, app: Mapping[str, Any], filename: str, replace: bool
) -> ApplicationUpdate:
    """Describe the update of an application, as its device answered just now."""
    candidate = next(
        candidate
        for candidate in app["candidates"]
        if candidate["package"]["filename"] == filename
    )
    return ApplicationUpdate(
        record,
        Package(**candidate["package"]),
        app["version"],
        app["status"],
        app["vendor"],
        candidate["warnings"],
        candidate["replacement"]["warnings"],
        replace,
    )


async def carry_out_update(
    job: ApplicationUpdate,
    folder: str,
    *,
    before_sending: Callable[[], None] = lambda: None,
) -> Sequence[Mapping[str, Any]]:
    """Send the reviewed package once, and return what the device then has.

    A package that is refused because the vendor differs is sent once more if
    the application may be replaced. ``before_sending`` is called each time the
    package is copied from the folder, and stops the update by raising.
    ``check_update`` says how the update ends.
    """

    async def update(package: IO[bytes]) -> None:
        job.update("uploading")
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

    async def replace(package: IO[bytes]) -> None:
        job.update("removing")
        await operations.replace_catalog_application(
            job.record,
            package,
            job.package,
            job.version,
            job.status,
            remove=True,
            confirmed=True,
            reviewed_warnings=job.warnings,
            reviewed_install_warnings=job.install_warnings,
            reviewed_vendor=job.vendor,
            report=report,
        )

    def report(step: Literal["removed", "uploading"]) -> None:
        if step == "removed":
            job.removed = True
        else:
            job.update("uploading")

    refusal = await _send(job, folder, before_sending, update)
    if refusal is not None and refusal.device_code == VENDOR_DIFFERS:
        if job.replace:
            refusal = await _send(job, folder, before_sending, replace)
        else:
            job.upload_message += (
                " To install it anyway, update again and allow the application to be "
                "removed first."
            )
    # Without an upload, there is nothing that the device may still finish.
    finished = refusal is not None and (job.stage != "uploading" or _is_final(refusal))
    return await check_update(job, finished=finished)


async def _send(
    job: ApplicationUpdate,
    folder: str,
    before_sending: Callable[[], None],
    install: Callable[[IO[bytes]], Awaitable[None]],
) -> OperationError | None:
    """Copy the package and send it, and return a refusal that needs a check."""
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
            await install(snapshot)
    except (PackageError, OSError) as exc:
        msg = f"Cannot prepare the update: {exc}"
        raise OperationError(msg, kind=ErrorKind.VALIDATION) from None
    except OperationError as exc:
        # Once the application is removed, nothing is as it was before.
        if not exc.outcome_unknown and not job.removed:
            raise
        # What the device then has is read afterwards, so nobody needs to be told to.
        job.upload_message = str(exc).removesuffix(CHECK_APPLICATIONS).strip()
        return exc
    return None


def _is_final(refusal: OperationError) -> bool:
    """Tell whether the device is certainly done with a package it did not accept."""
    return (
        not refusal.outcome_unknown
        # The device wants a login that no upload can use.
        or refusal.kind == ErrorKind.UNSUPPORTED
        or refusal.device_code not in {None, INSTALLATION_TIMED_OUT}
    )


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
                    found = {app["name"]: app for app in applications}
                    app = found.get(job.package.name)
                    version = app["version"] if app else None
                    if app and version and same_version(version, job.package.version):
                        if job.removed:
                            job.upload_message = REMOVED_FIRST
                        job.update("updated", _success(job, app))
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


def _success(job: ApplicationUpdate, app: Mapping[str, Any]) -> str:
    """Say that the version is new, and whether a new application is running."""
    message = "The device reports the new version."
    if job.removed and app["status"] in {"Idle", "Stopped"}:
        message += f" The application is {app['status'].lower()}."
    return message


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
