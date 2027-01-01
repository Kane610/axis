"""Test listing, starting, stopping, licensing, and removing device applications."""

from dataclasses import replace
from io import BytesIO
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

from aiohttp import web
import pytest

from app.application import operations
from app.application.application_overview import DeviceApplications
from app.application.errors import ErrorKind, OperationError
from axis.errors import (
    Forbidden,
    PathNotFound,
    RequestError,
    Unauthorized,
)
from axis.models.applications.application import (
    ApplicationControlError,
)

from tests.http_route_mock import Route

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from app.application.records import DeviceRecord
    from axis.device import AxisDevice

    from tests.http_route_mock import HttpRouteMock


@pytest.mark.parametrize(
    ("discovered", "listed", "fallback", "supported"),
    [(True, True, True, True), (True, False, True, True), (False, False, True, False)],
)
async def test_application_support(
    record: DeviceRecord,
    device: MagicMock,
    discovered: bool,
    listed: bool,
    fallback: bool,
    supported: bool,
) -> None:
    """Discovery is reused, and parameter support is checked only when needed."""
    device.vapix.api_discovery.update.return_value = discovered
    device.vapix.applications.listed_in_api_discovery = listed
    device.vapix.applications.supported = supported
    device.vapix.params.property_handler.update.return_value = fallback
    assert await operations.application_support(record) == {
        "apis": [] if discovered else None,
        "supported": supported,
    }
    assert device.vapix.params.property_handler.update.await_count == int(not listed)
    device.vapix.inspect_interfaces.assert_not_awaited()
    device.vapix.initialize.assert_not_awaited()


async def test_application_support_unknown(
    record: DeviceRecord, device: MagicMock
) -> None:
    """An unavailable fallback is not reported as lack of device support."""
    device.vapix.api_discovery.update.return_value = False
    device.vapix.applications.listed_in_api_discovery = False
    device.vapix.params.property_handler.update.return_value = False
    with pytest.raises(OperationError, match="support could not be determined"):
        await operations.application_support(record)


@pytest.mark.parametrize(
    ("listed", "version", "supported"),
    [(True, "0.0", True), (False, "1.20", True), (False, "1.19", False)],
)
async def test_application_support_through_real_handlers(
    record: DeviceRecord,
    aiohttp_mock_server,
    listed: bool,
    version: str,
    supported: bool,
) -> None:
    """Discovery and the legacy property fallback exercise real handler parsing."""
    parameter_calls = 0

    async def discovery(request: web.Request) -> web.Response:
        apis = (
            [{"id": "application", "name": "Application", "version": "1.0"}]
            if listed
            else []
        )
        return web.json_response(
            {
                "apiVersion": "1.0",
                "context": "",
                "method": "getApiList",
                "data": {"apiList": apis},
            }
        )

    async def params(request: web.Request) -> web.Response:
        nonlocal parameter_calls
        parameter_calls += 1
        return web.Response(
            text=(
                "root.Properties.API.HTTP.Version=3\n"
                "root.Properties.Firmware.BuildDate=date\n"
                "root.Properties.Firmware.BuildNumber=1\n"
                "root.Properties.Firmware.Version=1\n"
                "root.Properties.System.SerialNumber=SERIAL\n"
                f"root.Properties.EmbeddedDevelopment.Version={version}\n"
            )
        )

    mock_server, _ = await aiohttp_mock_server(
        {"/axis-cgi/apidiscovery.cgi": discovery, "/axis-cgi/param.cgi": params}
    )
    record.config.host = "127.0.0.1"
    record.config.port = mock_server.port
    record.config.auth_scheme = "basic"
    result = await operations.application_support(record)
    assert result["supported"] is supported
    assert len(result["apis"]) == int(listed)
    assert parameter_calls == int(not listed)


BASIC_DEVICE_INFO = (
    "Brand",
    "BuildDate",
    "HardwareID",
    "ProdFullName",
    "ProdNbr",
    "ProdShortName",
    "ProdType",
    "ProdVariant",
    "Soc",
    "SocSerialNumber",
    "WebURL",
)


@pytest.fixture
def camera(
    record: DeviceRecord, aiohttp_server
) -> Callable[..., Awaitable[DeviceRecord]]:
    """Start servers that answer like devices, each with a saved record."""

    async def start(
        serial: str, *, reports: str = "", login: int = 200, listing: int = 200
    ) -> DeviceRecord:
        information = dict.fromkeys(BASIC_DEVICE_INFO, "") | {
            "Architecture": "aarch64",
            "SerialNumber": reports or serial,
            "Version": "12.10.70",
        }

        async def answer(request: web.Request) -> web.Response:
            if login != 200:
                return web.Response(status=login)
            if request.path == "/axis-cgi/basicdeviceinfo.cgi":
                return web.json_response(
                    {
                        "apiVersion": "1.3",
                        "context": "",
                        "data": {"propertyList": information},
                    }
                )
            return web.Response(
                status=listing,
                text='<reply result="ok"><application Name="vmd" NiceName="Motion" '
                'Version="4.5.8" Status="Running"/></reply>',
            )

        app = web.Application()
        app.router.add_route("*", "/{path:.*}", answer)
        server = await aiohttp_server(app)
        config = replace(
            record.config, host=server.host, port=server.port, web_proto="http"
        )
        return replace(record, serial=serial, config=config)

    return start


async def test_reads_the_applications_of_several_devices(
    camera: Callable[..., Awaitable[DeviceRecord]],
) -> None:
    """A device that fails says why, and the others are still read, in order."""
    found, failed = await operations.read_applications(
        [
            await camera("LAST"),
            await camera("LOCKED", login=401),
            await camera("RELAY", listing=404),
            await camera("MOVED", reports="ANOTHER"),
            await camera("FIRST"),
        ]
    )
    assert [device.serial for device in found] == ["LAST", "FIRST"]
    (application,) = found[0].applications
    assert found[0] == DeviceApplications("LAST", "aarch64", "12.10.70", [application])
    assert application["name"] == "vmd"
    assert application["version"] == "4.5.8"
    assert {serial: error.kind for serial, error in failed.items()} == {
        "LOCKED": ErrorKind.AUTHENTICATION,
        "RELAY": ErrorKind.UNSUPPORTED,
        "MOVED": ErrorKind.CONFLICT,
    }
    assert str(failed["RELAY"]) == "The device does not support applications."


async def test_list_applications_uses_direct_read(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Application listing does not initialize unrelated handlers."""
    device.vapix.applications.list_applications = AsyncMock(
        return_value={"example": {"name": "example", "status": "Stopped"}}
    )
    assert await operations.list_applications(record) == [
        {"name": "example", "status": "Stopped"}
    ]
    device.vapix.initialize.assert_not_awaited()


@pytest.mark.parametrize("action", ["start", "stop", "restart", "remove"])
async def test_application_action_checks_identity_and_reviewed_state(
    record: DeviceRecord, device: MagicMock, action: str
) -> None:
    """Send exactly one action only after checking the selected device and app."""
    device.vapix.serial_number = record.serial
    app = MagicMock(version="1.0", status="Stopped")
    device.vapix.applications.list_applications = AsyncMock(
        return_value={"example": app}
    )
    device.vapix.applications.control_application = AsyncMock()
    await operations.control_application(
        record, action, "example", "1.0", "Stopped", confirmed=True
    )
    device.vapix.basic_device_info.update.assert_awaited_once()
    device.vapix.applications.control_application.assert_awaited_once_with(
        action, "example"
    )


@pytest.mark.parametrize("failure", ["confirmation", "identity", "missing", "changed"])
async def test_application_action_rejects_unsafe_preflight(
    record: DeviceRecord, device: MagicMock, failure: str
) -> None:
    """Unconfirmed, wrong-device, or stale application actions send nothing."""
    device.vapix.serial_number = "different" if failure == "identity" else record.serial
    app = MagicMock(version="new" if failure == "changed" else "1.0", status="Stopped")
    device.vapix.applications.list_applications = AsyncMock(
        return_value={} if failure == "missing" else {"example": app}
    )
    device.vapix.applications.control_application = AsyncMock()
    with pytest.raises(OperationError):
        await operations.control_application(
            record,
            "start",
            "example",
            "1.0",
            "Stopped",
            confirmed=failure != "confirmation",
        )
    device.vapix.applications.control_application.assert_not_awaited()


@pytest.mark.parametrize(
    ("error", "unknown"),
    [
        (ApplicationControlError(4), False),
        (ApplicationControlError(8), True),
        (ApplicationControlError(15), True),
        (RequestError("secret"), True),
        (Forbidden("secret"), False),
        (Unauthorized("secret"), False),
        (PathNotFound("secret"), False),
    ],
)
async def test_application_action_never_retries_uncertain_write(
    record: DeviceRecord, device: MagicMock, error: Exception, unknown: bool
) -> None:
    """Device errors and transport failures are safe and never replayed."""
    device.vapix.serial_number = record.serial
    device.vapix.applications.list_applications = AsyncMock(
        return_value={"example": MagicMock(version="1.0", status="Running")}
    )
    device.vapix.applications.control_application = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as raised:
        await operations.control_application(
            record, "remove", "example", "1.0", "Running", confirmed=True
        )
    assert raised.value.outcome_unknown is unknown
    assert "secret" not in str(raised.value)
    device.vapix.applications.control_application.assert_awaited_once()


async def test_application_action_through_real_handlers(
    record: DeviceRecord, axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Verify identity, list and dispatch the documented POST over mocked HTTP."""
    record.config.host = axis_device.config.host
    record.config.port = axis_device.config.port
    record.config.auth_scheme = "basic"
    properties = dict.fromkeys(
        (
            "Architecture",
            "Brand",
            "BuildDate",
            "Version",
            "HardwareID",
            "ProdFullName",
            "ProdNbr",
            "ProdShortName",
            "ProdType",
            "ProdVariant",
            "Soc",
            "SocSerialNumber",
            "WebURL",
        ),
        "",
    )
    properties["SerialNumber"] = record.serial
    identity = http_route_mock.post("/axis-cgi/basicdeviceinfo.cgi")
    assert isinstance(identity, Route)
    identity.respond(
        json={"apiVersion": "1.0", "context": "", "data": {"propertyList": properties}}
    )
    listing = http_route_mock.post("/axis-cgi/applications/list.cgi")
    assert isinstance(listing, Route)
    listing.respond(
        text='<reply result="ok"><application Name="example" NiceName="Example" '
        'Vendor="Axis" Version="1.0" License="None" Status="Stopped" /></reply>'
    )
    control = http_route_mock.post("/axis-cgi/applications/control.cgi")
    assert isinstance(control, Route)
    control.respond(text="OK")
    await operations.control_application(
        record, "start", "example", "1.0", "Stopped", confirmed=True
    )
    assert identity.call_count == listing.call_count == control.call_count == 1
    assert control.calls.last.request.url.params == {
        "action": "start",
        "package": "example",
    }


@pytest.mark.parametrize("failure", ["confirmation", "identity", "stale"])
async def test_application_policy_preflight_blocks_writes(record, device, failure):
    """Unconfirmed, wrong-device, or stale policy changes never dispatch."""
    device.vapix.serial_number = "other" if failure == "identity" else record.serial
    device.vapix.applications.allow_unsigned = AsyncMock(
        return_value=failure == "stale"
    )
    write = device.vapix.applications.set_allow_unsigned = AsyncMock()
    with pytest.raises(OperationError):
        await operations.set_application_policy(
            record, False, True, confirmed=failure != "confirmation"
        )
    write.assert_not_awaited()


async def test_read_application_information(record, device):
    """Expose SDKs and the current policy without leaking credentials."""
    device.vapix.applications.supported_sdks = AsyncMock(return_value=["acap4-native"])
    device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    assert await operations.application_sdks(record) == ["acap4-native"]
    assert await operations.application_policy(record) is False


@pytest.mark.parametrize("result", [True, False, TimeoutError(), Forbidden("private")])
async def test_application_policy_write_once(record, device, result):
    """Send one policy change and report uncertain results without replay."""
    device.vapix.serial_number = record.serial
    device.vapix.applications.allow_unsigned = AsyncMock(return_value=False)
    write = device.vapix.applications.set_allow_unsigned = AsyncMock(
        side_effect=result if isinstance(result, Exception) else None,
        return_value=result,
    )
    if result is True:
        await operations.set_application_policy(record, False, True, confirmed=True)
    else:
        with pytest.raises(OperationError) as raised:
            await operations.set_application_policy(record, False, True, confirmed=True)
        assert raised.value.outcome_unknown is not isinstance(result, Forbidden)
        assert "private" not in str(raised.value)
    write.assert_awaited_once_with(True)


@pytest.mark.parametrize(
    "failure", ["confirmation", "identity", "version", "status", "license", "missing"]
)
async def test_license_preflight_blocks_writes(record, device, failure):
    """Recheck identity and all reviewed application state before a license change."""
    device.vapix.serial_number = "other" if failure == "identity" else record.serial
    app = MagicMock(
        version="2" if failure == "version" else "1",
        status="Running" if failure == "status" else "Stopped",
        license_status="Valid" if failure == "license" else "Missing",
    )
    device.vapix.applications.list_applications = AsyncMock(
        return_value={} if failure == "missing" else {"app": app}
    )
    remove = device.vapix.applications.remove_license = AsyncMock()
    with pytest.raises(OperationError):
        await operations.manage_application_license(
            record,
            "app",
            "1",
            "Stopped",
            "Missing",
            confirmed=failure != "confirmation",
        )
    remove.assert_not_awaited()


@pytest.mark.parametrize("upload", [False, True])
async def test_license_write_once(record, device, upload):
    """Dispatch the selected license operation exactly once."""
    device.vapix.serial_number = record.serial
    device.vapix.applications.list_applications = AsyncMock(
        return_value={
            "app": MagicMock(version="1", status="Stopped", license_status="Missing")
        }
    )
    device.vapix.applications.upload_license = AsyncMock()
    device.vapix.applications.remove_license = AsyncMock()
    with BytesIO(b"private license") as file:
        await operations.manage_application_license(
            record,
            "app",
            "1",
            "Stopped",
            "Missing",
            file if upload else None,
            confirmed=True,
        )
        if upload:
            device.vapix.applications.upload_license.assert_awaited_once_with(
                "app", file
            )
        else:
            device.vapix.applications.remove_license.assert_awaited_once_with("app")


@pytest.mark.parametrize(
    ("error", "unknown"),
    [
        (ApplicationControlError(21), False),
        (ApplicationControlError(15), True),
        (TimeoutError(), True),
        (Forbidden("private"), False),
    ],
)
async def test_license_write_error_is_safe_and_not_replayed(
    record, device, error, unknown
):
    """Preserve uncertainty and keep device errors private."""
    device.vapix.serial_number = record.serial
    device.vapix.applications.list_applications = AsyncMock(
        return_value={
            "app": MagicMock(version="1", status="Stopped", license_status="Missing")
        }
    )
    write = device.vapix.applications.remove_license = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as raised:
        await operations.manage_application_license(
            record, "app", "1", "Stopped", "Missing", confirmed=True
        )
    assert raised.value.outcome_unknown is unknown
    assert "private" not in str(raised.value)
    write.assert_awaited_once()
