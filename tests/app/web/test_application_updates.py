"""Exercise a batch of application updates through the web protocol."""

import asyncio
from typing import IO, TYPE_CHECKING, Any
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.application import application_updates, operations
from app.application.application_overview import DeviceApplications
from app.application.errors import OperationError, StorageError
from app.application.records import ConnectionSettings, DeviceRecord
from app.web.cache import DeviceViewCache

from tests.app.application.helpers import create_package
from tests.app.web.helpers import command, connect

if TYPE_CHECKING:
    from collections.abc import Callable, Sequence
    from pathlib import Path

    from aiohttp import ClientWebSocketResponse
    from aiohttp.test_utils import TestClient

    from app.application.storage import DeviceRegistry


class Devices:
    """Keep the version of the example application on each saved device."""

    def __init__(self) -> None:
        """Start with an application that is older than the package."""
        self.versions: dict[str, str] = {}
        self.uploads: list[str] = []
        self.answer: OperationError | None = None
        self.replaced: list[str] = []
        self.began = asyncio.Event()
        self.release = asyncio.Event()
        self.release.set()

    async def update(
        self, record: DeviceRecord, _package: IO[bytes], *_args: Any, **_kwargs: Any
    ) -> None:
        """Install the package, or answer as the test asks."""
        self.uploads.append(record.serial)
        self.began.set()
        await self.release.wait()
        if self.answer is not None:
            raise self.answer
        self.versions[record.serial] = "2.0.0"

    async def replace(
        self,
        record: DeviceRecord,
        _package: IO[bytes],
        *_args: Any,
        report: Callable[[str], None],
        **_kwargs: Any,
    ) -> None:
        """Remove the application and install the package."""
        report("removed")
        self.replaced.append(record.serial)
        self.versions[record.serial] = "2.0.0"

    async def read(
        self, records: Sequence[DeviceRecord]
    ) -> tuple[list[DeviceApplications], dict[str, OperationError]]:
        """List the application on each device."""
        return [
            DeviceApplications(
                record.serial,
                "armv7hf",
                "12.10",
                [application(self.versions.get(record.serial, "1.0.0"))],
            )
            for record in records
        ], {}


def application(version: str) -> dict[str, Any]:
    """Describe the application that ``create_package`` builds a package for."""
    return {
        "name": "example",
        "nice_name": "Example",
        "status": "Running",
        "version": version,
        "signature_status": None,
    }


@pytest.fixture
def devices(monkeypatch: pytest.MonkeyPatch) -> Devices:
    """Update and read devices without contacting them."""
    fake = Devices()
    monkeypatch.setattr(operations, "update_application", fake.update)
    monkeypatch.setattr(operations, "replace_catalog_application", fake.replace)
    monkeypatch.setattr(operations, "read_applications", fake.read)
    monkeypatch.setattr(application_updates, "VERIFY_INTERVAL", 0)
    return fake


@pytest.fixture
def folder(registry: DeviceRegistry, tmp_path: Path) -> Path:
    """Choose an ACAP folder with version 2.0.0 of the application."""
    path = tmp_path / "packages"
    path.mkdir()
    create_package(path / "example.eap", signed=True)
    registry.update_web_settings(None, str(path))
    return path


async def reviewed(
    socket: ClientWebSocketResponse, *serials: str, **changes: object
) -> dict[str, Any]:
    """Return the command that starts a batch for the devices."""
    catalog = (await command(socket, type="acap/scan"))["result"]
    package = catalog["packages"][0]
    update = {
        "filename": package["filename"],
        "digest": package["digest"],
        "version": "1.0.0",
        "status": "Running",
        "vendor": "Vendor",
        "warnings": [],
        "install_warnings": [],
    }
    return {
        "type": "updates/start-applications",
        "confirmed": True,
        "concurrency": 1,
        "replace": False,
        "updates": [{"device": serial, **update, **changes} for serial in serials],
    }


async def finished(socket: ClientWebSocketResponse) -> list[dict[str, Any]]:
    """Wait until every update in the batch is over."""
    async with asyncio.timeout(5):
        while True:
            answer = await command(socket, type="updates/progress")
            jobs = answer["result"]["jobs"]
            if all(job["finished_at"] is not None for job in jobs):
                return jobs
            await asyncio.sleep(0.01)


async def test_a_batch_updates_devices_and_the_saved_list(
    client: TestClient,
    registry: DeviceRegistry,
    devices: Devices,
    folder: Path,
    wire_results: dict[str, Any],
) -> None:
    """The server checks each device, and tells every browser that it changed."""
    registry.upsert(
        DeviceRecord("OTHER", ConnectionSettings("other.local", "root", "secret"))
    )
    cache = DeviceViewCache(registry.path)
    for serial in ("SERIAL", "OTHER"):
        cache.write_view(serial, "applications", [application("1.0.0")], 1)
    socket, observer = await connect(client), await connect(client)
    devices.release.clear()
    one = await command(socket, **await reviewed(socket, "SERIAL"))
    expected = wire_results["updates/start-applications"]
    actual = one["result"]
    assert actual == {
        **expected,
        "server_time": actual["server_time"],
        "jobs": [{**expected["jobs"][0], "id": actual["jobs"][0]["id"]}],
    }
    devices.release.set()
    assert [job["stage"] for job in await finished(socket)] == ["updated"]
    async with asyncio.timeout(1):
        while (notice := await observer.receive_json())["type"] != "cache/changed":
            pass
    assert notice["result"] == {"type": "device-changed", "serial": "SERIAL"}

    result = await command(socket, **await reviewed(socket, "OTHER", "SERIAL"))
    assert [job["device"] for job in result["result"]["jobs"]] == ["OTHER", "SERIAL"]
    await finished(socket)
    listed = (await command(socket, type="applications/overview"))["result"]
    assert {row["version"] for row in listed["applications"]} == {"2.0.0"}
    assert listed["devices"]["OTHER"]["read_at"] > 1
    assert devices.uploads == ["SERIAL", "OTHER", "SERIAL"]
    await observer.close()
    await socket.close()


@pytest.mark.parametrize(
    ("change", "error"),
    [
        ({"confirmed": False}, "Invalid command"),
        ({"updates": []}, "Invalid command"),
        ({"updates": [None]}, "Invalid command"),
        ({"concurrency": "1"}, "Invalid command"),
        ({"concurrency": 2}, "valid parallel update limit"),
        ({"updates": [{"device": "SERIAL"}] * 1001}, "at most 1000 updates"),
        ({"status": None}, "Invalid command"),
        ({"warnings": [1]}, "Invalid command"),
        ({"install_warnings": None}, "Invalid command"),
        ({"replace": None}, "Invalid command"),
        ({"digest": "b" * 64}, "no longer in the ACAP folder"),
        ({"device": "MISSING"}, "Device not found"),
    ],
)
async def test_a_batch_that_was_not_reviewed_is_refused(
    client: TestClient,
    devices: Devices,
    folder: Path,
    change: dict[str, object],
    error: str,
) -> None:
    """Nothing starts unless every update is complete and its package remains."""
    socket = await connect(client)
    request = await reviewed(socket, "SERIAL")
    if change.keys() <= request.keys():
        request |= change
    else:
        request["updates"][0] |= change
    answer = await command(socket, **request)
    assert error in answer["error"]["message"]
    assert not devices.uploads
    assert (await command(socket, type="updates/progress"))["result"]["jobs"] == []
    await socket.close()


@pytest.mark.parametrize(
    ("case", "stage", "message"),
    [
        ("no folder", "failed", "No ACAP folder is configured."),
        ("another address", "failed", "Device or ACAP settings changed."),
        ("removed", "failed", "Cannot prepare the update: "),
        ("refused", "failed", "The device has version 1.0.0, not 2.0.0."),
        ("not saved", "updated", "may not survive a server restart"),
    ],
)
async def test_a_queued_update_is_checked_again_before_it_is_sent(
    client: TestClient,
    registry: DeviceRegistry,
    devices: Devices,
    folder: Path,
    monkeypatch: pytest.MonkeyPatch,
    case: str,
    stage: str,
    message: str,
) -> None:
    """Settings may change while other devices are updated."""
    registry.upsert(
        DeviceRecord("OTHER", ConnectionSettings("other.local", "root", "secret"))
    )
    socket = await connect(client)
    devices.release.clear()
    await command(socket, **await reviewed(socket, "OTHER", "SERIAL"))
    record = registry.resolve("SERIAL")
    if case == "no folder":
        registry.update_web_settings(None, None)
    elif case == "another address":
        record.config.host = "moved.local"
        registry.upsert(record)
    elif case == "removed":
        registry.remove("SERIAL")
    elif case == "refused":
        devices.answer = OperationError(
            "The package is incompatible.", outcome_unknown=True, device_code=5
        )
    else:
        monkeypatch.setattr(
            DeviceViewCache, "write_view", MagicMock(side_effect=StorageError("Full."))
        )
    devices.release.set()
    job = (await finished(socket))[1]
    assert job["stage"] == stage
    assert message in job["message"]
    if case == "refused":
        assert job["upload_message"] == "The package is incompatible."
    await socket.close()


async def test_an_unknown_result_is_checked_without_sending_again(
    client: TestClient,
    registry: DeviceRegistry,
    devices: Devices,
    folder: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """A later check reads the device, unless its settings have changed."""
    monkeypatch.setattr(application_updates, "VERIFY_TIMEOUT", 0.05)
    devices.answer = OperationError("Connection lost.", outcome_unknown=True)
    socket = await connect(client)
    await command(socket, **await reviewed(socket, "SERIAL"))
    job = (await finished(socket))[0]
    assert (job["stage"], job["upload_message"]) == ("unknown", "Connection lost.")

    record = registry.resolve("SERIAL")
    host, record.config.host = record.config.host, "moved.local"
    registry.upsert(record)
    await command(socket, type="updates/recheck")
    job = (await finished(socket))[0]
    assert job["stage"] == "unknown"
    assert "Device settings changed" in job["message"]

    record.config.host = host
    registry.upsert(record)
    devices.versions["SERIAL"] = "2.0.0"
    await command(socket, type="updates/recheck")
    assert (await finished(socket))[0]["stage"] == "updated"
    saved = DeviceViewCache(registry.path).read()["devices"]["SERIAL"]
    assert saved["applications"]["data"][0]["version"] == "2.0.0"
    assert devices.uploads == ["SERIAL"]
    await socket.close()


async def test_an_application_is_replaced_only_when_the_batch_allows_it(
    client: TestClient, devices: Devices, folder: Path
) -> None:
    """The reader agrees to it once for the batch."""
    devices.answer = OperationError(
        "The vendor differs.", outcome_unknown=True, device_code=27
    )
    socket = await connect(client)
    request = await reviewed(socket, "SERIAL")
    await command(socket, **request)
    [job] = await finished(socket)
    assert (job["stage"], job["removed"]) == ("failed", False)
    assert "allow the application to be removed" in job["upload_message"]
    await command(socket, **(request | {"replace": True}))
    [job] = await finished(socket)
    assert (job["stage"], job["removed"]) == ("updated", True)
    assert devices.replaced == ["SERIAL"]
    await socket.close()


async def test_no_other_change_runs_on_a_device_that_is_updated(
    client: TestClient,
    devices: Devices,
    folder: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Refuse a change until the update has been checked."""
    control = AsyncMock()
    monkeypatch.setattr(operations, "control_application", control)
    socket = await connect(client)
    devices.release.clear()
    await command(socket, **await reviewed(socket, "SERIAL"))
    await asyncio.wait_for(devices.began.wait(), 1)
    answer = await command(
        socket,
        type="device/application-action",
        device="SERIAL",
        action="stop",
        name="example",
        version="1.0.0",
        status="Running",
        confirmed=True,
    )
    assert answer["error"]["code"] == "conflict"
    control.assert_not_awaited()
    devices.release.set()
    await finished(socket)
    await socket.close()
