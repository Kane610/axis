"""Test sending a reviewed application package, and checking what the device then has."""

from dataclasses import replace
from typing import IO, TYPE_CHECKING, Any
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.application import application_updates as updates
from app.application.acap_catalog import inspect_package
from app.application.application_overview import (
    DeviceApplications,
    InstalledApplication,
    PackageChoice,
)
from app.application.errors import ErrorKind, OperationError
from app.application.records import ConnectionSettings, DeviceRecord

from tests.app.application.helpers import create_package

if TYPE_CHECKING:
    from collections.abc import Callable
    from pathlib import Path

type Answer = str | OperationError | None


@pytest.fixture
def job(tmp_path: Path) -> updates.ApplicationUpdate:
    """Review version 2.0.0 for an application that is installed as 1.0.0."""
    path = tmp_path / "example.eap"
    create_package(path, signed=True)
    with path.open("rb") as package:
        reviewed = inspect_package(package, path.name)
    return updates.ApplicationUpdate(
        DeviceRecord("SERIAL", ConnectionSettings("camera", "u", "secret")),
        reviewed,
        "1.0.0",
        "Running",
        "Vendor",
        ("Reviewed warning.",),
    )


@pytest.fixture
def upload(monkeypatch: pytest.MonkeyPatch) -> AsyncMock:
    """Accept the package without a device, and keep a copy of what was sent."""

    async def send(_record: DeviceRecord, package: IO[bytes], *_args: Any, **_: Any):
        request.sent = package.read()

    request = AsyncMock(side_effect=send)
    monkeypatch.setattr(updates.operations, "update_application", request)
    monkeypatch.setattr(updates, "VERIFY_INTERVAL", 0)
    return request


def report(
    monkeypatch: pytest.MonkeyPatch, *answers: Answer, status: str = "Running"
) -> AsyncMock:
    """Answer each read with a version, None for no application, or an error."""

    def result(answer: Answer) -> tuple[list[DeviceApplications], dict[str, Any]]:
        if isinstance(answer, OperationError):
            return [], {"SERIAL": answer}
        installed = [{"name": "other", "version": "9.0.0", "status": "Running"}]
        if answer is not None:
            installed.append({"name": "example", "version": answer, "status": status})
        return [DeviceApplications("SERIAL", "armv7hf", "12.10", installed)], {}

    read = AsyncMock(side_effect=[result(answer) for answer in answers])
    monkeypatch.setattr(updates.operations, "read_applications", read)
    return read


def refused(code: int | None) -> OperationError:
    """Describe an upload that may have changed something."""
    return OperationError(
        "Refused. Check applications before trying again.",
        outcome_unknown=True,
        device_code=code,
    )


async def test_sends_the_reviewed_package_once_and_waits_for_its_version(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """A device may not answer, or show the old version, while it is installing."""
    away = OperationError("Away.", kind=ErrorKind.CONNECTION)
    read = report(monkeypatch, away, None, "1.0.0", "2.0.0")
    stages: list[str] = []
    job.on_change = lambda: stages.append(job.stage)
    ready = MagicMock()
    result = await updates.carry_out_update(
        job, str(tmp_path), before_sending=lambda: ready(job.stage)
    )
    ready.assert_called_once_with("queued")
    upload.assert_awaited_once()
    record, _package, *reviewed = upload.await_args.args
    assert (record, reviewed) == (job.record, [job.package, "1.0.0", "Running"])
    assert upload.await_args.kwargs == {
        "confirmed": True,
        "reviewed_warnings": ("Reviewed warning.",),
        "reviewed_vendor": "Vendor",
    }
    assert upload.sent == (tmp_path / "example.eap").read_bytes()
    assert read.await_count == 4
    assert stages == ["uploading", *["verifying"] * 4, "updated"]
    assert result[-1] == {
        "name": "example",
        "version": "2.0.0",
        "status": "Running",
    }
    assert job.responded_at is not None
    assert job.target == ("SERIAL", "example")
    assert job.public()["name"] == "Example"
    assert job.public()["previous_version"] == "1.0.0"
    assert job.public()["removed"] is False


@pytest.mark.parametrize(
    ("version", "message"),
    [
        ("1.0.0", "The device has version 1.0.0, not 2.0.0."),
        ("", "The device has version unknown, not 2.0.0."),
        (None, "The application is no longer installed."),
    ],
)
async def test_a_refused_package_has_failed_at_the_first_answer(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    version: str | None,
    message: str,
) -> None:
    """The device is done with a package that it refused, so nothing is waited for."""
    upload.side_effect = refused(5)
    away = OperationError("Away.", kind=ErrorKind.TIMEOUT)
    read = report(monkeypatch, away, version)
    await updates.carry_out_update(job, str(tmp_path))
    assert (job.stage, job.message, job.upload_message) == (
        "failed",
        message,
        "Refused.",
    )
    assert read.await_count == 2


@pytest.fixture
def replacement(monkeypatch: pytest.MonkeyPatch) -> AsyncMock:
    """Remove an application and install the package without a device."""

    async def replace(
        _record: DeviceRecord,
        package: IO[bytes],
        *_: Any,
        report: Callable[[str], None],
        **__: Any,
    ):
        for step in request.steps:
            report(step)
        request.sent = package.read()
        if request.failure is not None:
            raise request.failure

    request = AsyncMock(side_effect=replace)
    request.steps, request.failure = ("removed", "uploading"), None
    monkeypatch.setattr(updates.operations, "replace_catalog_application", request)
    return request


@pytest.mark.parametrize(
    ("status", "message"),
    [
        ("Running", "The device reports the new version."),
        (
            "Stopped",
            "The device reports the new version. The application is stopped.",
        ),
    ],
)
async def test_an_application_is_removed_first_when_that_is_agreed_to(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    replacement: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    status: str,
    message: str,
) -> None:
    """Only a device that refuses the vendor loses its application."""
    job.replace, job.install_warnings = True, ("Install warning.",)
    upload.side_effect = refused(updates.VENDOR_DIFFERS)
    report(monkeypatch, "2.0.0", status=status)
    stages: list[str] = []
    job.on_change = lambda: stages.append(job.stage)
    ready = MagicMock()
    await updates.carry_out_update(job, str(tmp_path), before_sending=ready)
    assert stages == ["uploading", "removing", "uploading", "verifying", "updated"]
    assert job.message == message
    assert job.upload_message == updates.REMOVED_FIRST
    assert job.public()["removed"] is True
    assert ready.call_count == 2
    replacement.assert_awaited_once()
    record, _package, *reviewed = replacement.await_args.args
    assert (record, reviewed) == (job.record, [job.package, "1.0.0", "Running"])
    assert replacement.await_args.kwargs.pop("report")
    assert replacement.await_args.kwargs == {
        "remove": True,
        "confirmed": True,
        "reviewed_warnings": ("Reviewed warning.",),
        "reviewed_install_warnings": ("Install warning.",),
        "reviewed_vendor": "Vendor",
    }
    assert replacement.sent == (tmp_path / "example.eap").read_bytes()


async def test_nothing_is_removed_from_a_device_that_takes_the_package(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    replacement: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """The vendor's name may differ without its ID, or the package be refused for more."""
    job.replace = True
    report(monkeypatch, "2.0.0", "1.0.0")
    await updates.carry_out_update(job, str(tmp_path))
    assert (job.stage, job.removed, job.upload_message) == ("updated", False, "")
    upload.side_effect = refused(5)
    await updates.carry_out_update(job, str(tmp_path))
    assert (job.stage, job.upload_message) == ("failed", "Refused.")
    replacement.assert_not_awaited()


async def test_a_refused_vendor_says_how_to_go_on(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    replacement: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """The application stays when nobody has agreed to lose it."""
    upload.side_effect = refused(updates.VENDOR_DIFFERS)
    report(monkeypatch, "1.0.0")
    await updates.carry_out_update(job, str(tmp_path))
    assert job.stage == "failed"
    assert job.upload_message == (
        "Refused. To install it anyway, update again and allow the application to be "
        "removed first."
    )
    replacement.assert_not_awaited()


@pytest.mark.parametrize(
    ("steps", "failure"),
    [
        (
            ("removed", "uploading"),
            OperationError("No space.", outcome_unknown=True, device_code=3),
        ),
        # A refused login leaves the device as it was, but not without the removal.
        (
            ("removed", "uploading"),
            OperationError("No access.", kind=ErrorKind.AUTHENTICATION),
        ),
        (("removed",), OperationError("Not started.", outcome_unknown=True)),
        ((), OperationError("No answer to the removal.", outcome_unknown=True)),
    ],
)
async def test_an_application_may_be_gone_when_its_replacement_fails(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    replacement: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    steps: tuple[str, ...],
    failure: OperationError,
) -> None:
    """Read at once what is left, when the device is not installing anything."""
    job.replace = True
    upload.side_effect = refused(updates.VENDOR_DIFFERS)
    replacement.steps, replacement.failure = steps, failure
    read = report(monkeypatch, None)
    await updates.carry_out_update(job, str(tmp_path))
    assert (job.stage, job.removed) == ("failed", "removed" in steps)
    assert job.message == "The application is no longer installed."
    assert job.upload_message == str(failure)
    read.assert_awaited_once()


async def test_nothing_is_read_when_the_removal_was_refused(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    replacement: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Keep the reason for the update beside the one for the removal."""
    job.replace = True
    upload.side_effect = refused(updates.VENDOR_DIFFERS)
    replacement.steps = ()
    replacement.failure = OperationError("The device rejected the action.")
    read = report(monkeypatch)
    with pytest.raises(OperationError, match="rejected the action"):
        await updates.carry_out_update(job, str(tmp_path))
    assert (job.upload_message, job.removed) == ("Refused.", False)
    read.assert_not_awaited()


async def test_a_removal_is_told_also_when_the_answer_was_lost(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    replacement: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """The device installed the package, but the data and settings are gone."""
    job.replace = True
    upload.side_effect = refused(updates.VENDOR_DIFFERS)
    replacement.failure = OperationError("Connection lost.", outcome_unknown=True)
    report(monkeypatch, None, "2.0.0", status="Stopped")
    await updates.carry_out_update(job, str(tmp_path))
    assert (job.stage, job.removed) == ("updated", True)
    assert job.upload_message == updates.REMOVED_FIRST
    assert job.message.endswith("The application is stopped.")


@pytest.mark.parametrize("code", [None, updates.INSTALLATION_TIMED_OUT])
async def test_an_upload_without_a_result_may_still_succeed(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    code: int | None,
) -> None:
    """Follow the device when the connection broke or the installation took too long."""
    upload.side_effect = refused(code)
    report(monkeypatch, "1.0.0", "2.0.0")
    await updates.carry_out_update(job, str(tmp_path))
    assert job.stage == "updated"
    assert job.upload_message == "Refused."


@pytest.mark.parametrize(
    ("answer", "message"),
    [
        ("1.0.0", "The device has version 1.0.0, not 2.0.0. Check the device"),
        (OperationError("Busy.", kind=ErrorKind.RESPONSE), "The device did not answer"),
    ],
)
async def test_an_update_that_cannot_be_settled_has_an_unknown_outcome(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    answer: Answer,
    message: str,
) -> None:
    """Say what the device had last when the time is up."""
    monkeypatch.setattr(updates, "VERIFY_TIMEOUT", 0.05)
    monkeypatch.setattr(updates, "VERIFY_INTERVAL", 1)
    report(monkeypatch, answer)
    with pytest.raises(OperationError, match=message) as caught:
        await updates.carry_out_update(job, str(tmp_path))
    assert caught.value.outcome_unknown
    upload.assert_awaited_once()


async def test_a_login_that_no_upload_can_use_is_not_waited_for(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """The package never reached the device, so its first answer decides."""
    upload.side_effect = OperationError(
        "Needs auth-int.", kind=ErrorKind.UNSUPPORTED, outcome_unknown=True
    )
    read = report(monkeypatch, "1.0.0")
    await updates.carry_out_update(job, str(tmp_path))
    assert (job.stage, job.upload_message) == ("failed", "Needs auth-int.")
    read.assert_awaited_once()


async def test_an_older_device_may_write_the_version_in_its_own_way(
    job: updates.ApplicationUpdate, monkeypatch: pytest.MonkeyPatch
) -> None:
    """AXIS OS 9.80 lists version 2.0.0 as 2.0-0."""
    report(monkeypatch, "2.0-0")
    await updates.check_update(job, finished=True)
    assert job.stage == "updated"


async def test_a_device_that_stalls_is_read_again(
    job: updates.ApplicationUpdate, monkeypatch: pytest.MonkeyPatch
) -> None:
    """One read without an end does not use up the time for the check."""
    monkeypatch.setattr(updates, "VERIFY_INTERVAL", 0)
    read = report(monkeypatch, "2.0.0")
    answers = read.side_effect
    read.side_effect = [TimeoutError(), *answers]
    await updates.check_update(job, finished=True)
    assert job.stage == "updated"


async def test_another_device_at_the_address_leaves_the_outcome_unknown(
    job: updates.ApplicationUpdate, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Reading goes on only when the device may answer the next time."""
    other = OperationError("Another device answered.", kind=ErrorKind.CONFLICT)
    read = report(monkeypatch, other)
    with pytest.raises(OperationError, match="Another device answered") as caught:
        await updates.check_update(job, finished=True)
    assert caught.value.outcome_unknown
    read.assert_awaited_once()


async def test_nothing_is_sent_when_the_update_no_longer_holds(
    job: updates.ApplicationUpdate,
    upload: AsyncMock,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Stop for a changed file, changed settings, or an application that changed."""
    read = report(monkeypatch)
    stop = MagicMock(side_effect=OperationError("Settings changed."))
    with pytest.raises(OperationError, match="Settings changed"):
        await updates.carry_out_update(job, str(tmp_path), before_sending=stop)
    job.package = replace(job.package, digest="b" * 64)
    with pytest.raises(OperationError, match="Cannot prepare the update: Package"):
        await updates.carry_out_update(job, str(tmp_path))
    upload.assert_not_awaited()
    assert job.stage == "queued"

    with (tmp_path / "example.eap").open("rb") as package:
        job.package = inspect_package(package, "example.eap")
    upload.side_effect = OperationError("Application changed.")
    with pytest.raises(OperationError, match="Application changed"):
        await updates.carry_out_update(job, str(tmp_path))
    read.assert_not_awaited()


async def test_a_review_takes_what_each_device_has_now(
    job: updates.ApplicationUpdate, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Leave out single applications, and devices that do not answer."""
    other = replace(job.package, version="1.5.0", filename="other.eap")

    def answer(name: str, *packages: Any, reason: str = "") -> dict[str, Any]:
        return {
            "name": name,
            "version": "1.2.0",
            "status": "Stopped",
            "vendor": "Vendor",
            "update": "",
            "reason": reason,
            "choices": [{"filename": package.filename} for package in packages],
            "candidates": [
                {
                    "package": package.public(),
                    "warnings": ("Unknown.",),
                    "replacement": {"warnings": ("New.",)},
                }
                for package in (other, job.package)
            ],
        }

    away = OperationError("Away.", kind=ErrorKind.CONNECTION)
    answers = {
        "A": [
            answer("example", other, job.package),
            answer("other", other, reason="Version 2.0.0 is built for armv7hf."),
        ],
        "B": away,
        "C": [],
    }

    async def ask(record: DeviceRecord, packages: list[Any]) -> list[dict[str, Any]]:
        assert packages == [job.package]
        result = answers[record.serial]
        if isinstance(result, OperationError):
            raise result
        return result

    monkeypatch.setattr(updates.operations, "application_updates", ask)
    records = {serial: DeviceRecord(serial, job.record.config) for serial in answers}
    choice = PackageChoice(job.package.filename, "2.0.0", "Vendor")
    chosen = [
        (InstalledApplication(serial, name, "", "1.0.0", "Running"), choice)
        for name in ("example", "other")
        for serial in answers
        if name == "example" or serial == "A"
    ]
    review = await updates.review_updates(records, chosen, [job.package], replace=True)
    [update] = review.updates
    assert update == updates.ApplicationUpdate(
        records["A"],
        job.package,
        "1.2.0",
        "Stopped",
        "Vendor",
        ("Unknown.",),
        ("New.",),
        replace=True,
        id=update.id,
    )
    gone = "Version 2.0.0 is no longer an update for it."
    assert [(row.device, row.name, reason) for row, reason in review.left_out] == [
        ("A", "other", f"{gone} Version 2.0.0 is built for armv7hf."),
        ("C", "example", gone),
    ]
    assert review.failed == {"B": away}
