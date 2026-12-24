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
)
from app.application.errors import ErrorKind, OperationError
from app.application.records import ConnectionSettings, DeviceRecord

from tests.app.application.helpers import create_package

if TYPE_CHECKING:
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


def report(monkeypatch: pytest.MonkeyPatch, *answers: Answer) -> AsyncMock:
    """Answer each read with a version, None for no application, or an error."""

    def result(answer: Answer) -> tuple[list[DeviceApplications], dict[str, Any]]:
        if isinstance(answer, OperationError):
            return [], {"SERIAL": answer}
        installed = [{"name": "other", "version": "9.0.0"}]
        if answer is not None:
            installed.append({"name": "example", "version": answer})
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
    assert result[-1] == {"name": "example", "version": "2.0.0"}
    assert job.responded_at is not None
    assert job.target == ("SERIAL", "example")
    assert job.public()["name"] == "Example"
    assert job.public()["previous_version"] == "1.0.0"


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
    upload.side_effect = refused(27)
    away = OperationError("Away.", kind=ErrorKind.TIMEOUT)
    read = report(monkeypatch, away, version)
    await updates.carry_out_update(job, str(tmp_path))
    assert (job.stage, job.message, job.upload_message) == (
        "failed",
        message,
        "Refused.",
    )
    assert read.await_count == 2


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


async def test_a_review_asks_each_device_and_leaves_out_those_that_changed(
    job: updates.ApplicationUpdate, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Take what the device has now, and only the version that was listed."""
    older = replace(job.package, version="1.5.0", filename="older.eap")

    def answer(version: str) -> list[dict[str, Any]]:
        candidates = [
            {"package": package.public(), "warnings": ("Unknown.",)}
            for package in (job.package, older)
            if package.version != version
        ]
        return [
            {
                "name": "example",
                "version": version,
                "status": "Stopped",
                "vendor": "Vendor",
                "candidates": candidates,
            }
        ]

    away = OperationError("Away.", kind=ErrorKind.CONNECTION)
    answers = {"A": answer("1.2.0"), "B": answer("2.0.0"), "C": [], "D": away}

    async def ask(record: DeviceRecord, packages: list[Any]) -> list[dict[str, Any]]:
        assert packages == [job.package, older]
        result = answers[record.serial]
        if isinstance(result, OperationError):
            raise result
        return result

    monkeypatch.setattr(updates.operations, "application_updates", ask)
    records = {serial: DeviceRecord(serial, job.record.config) for serial in answers}
    rows = [
        InstalledApplication(serial, "example", "Example", "1.0.0", "Running", "2.0.0")
        for serial in answers
    ]
    found, failed = await updates.review_updates(records, rows, [job.package, older])
    assert found == [
        updates.ApplicationUpdate(
            records["A"],
            job.package,
            "1.2.0",
            "Stopped",
            "Vendor",
            ("Unknown.",),
            id=found[0].id,
        )
    ]
    assert {serial: str(error) for serial, error in failed.items()} == {
        "B": "example can no longer be updated to 2.0.0. List it to see why.",
        "C": "example can no longer be updated to 2.0.0. List it to see why.",
        "D": "Away.",
    }
