"""Test firmware-management support detection and reboot requests."""

from __future__ import annotations

from io import BytesIO
import json
from typing import TYPE_CHECKING

from aiohttp import web
import pytest

from axis.errors import ResponseError, Unauthorized
from axis.models.api_discovery import Api
from axis.models.firmware_management import (
    CommitRequest,
    FactoryDefaultRequest,
    FirmwareManagementError,
    FirmwareStatusResponse,
    FirmwareVersionResponse,
    PurgeRequest,
    RebootRequest,
    RollbackRequest,
    StatusRequest,
    StopAutoRequest,
    SupportedVersionsRequest,
    SupportedVersionsResponse,
    upgrade_content,
)

from tests.conftest import MockApiResponseSpec

if TYPE_CHECKING:
    from axis.device import AxisDevice
    from axis.interfaces.firmware_management import FirmwareManagementHandler


@pytest.fixture
def firmware_management(axis_device: AxisDevice) -> FirmwareManagementHandler:
    """Return the firmware-management handler attached to the mocked device."""
    return axis_device.vapix.firmware_management


def test_supported(
    axis_device: AxisDevice, firmware_management: FirmwareManagementHandler
) -> None:
    """Verify support is read from API discovery."""
    assert not firmware_management.supported

    axis_device.vapix.api_discovery._items = {
        "fwmgr": Api.decode(
            {"id": "fwmgr", "version": "1.4", "name": "Firmware Management"}
        )
    }
    assert firmware_management.supported


async def test_reboot(
    mock_api_request, firmware_management: FirmwareManagementHandler
) -> None:
    """Verify that reboot calls the reboot method."""
    route = mock_api_request(
        RebootRequest,
        response=MockApiResponseSpec(
            json={
                "apiVersion": "1.0",
                "context": "Axis library",
                "method": "reboot",
                "data": {},
            }
        ),
    )

    await firmware_management.reboot()

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/firmwaremanagement.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "apiVersion": "1.0",
        "context": "Axis library",
        "method": "reboot",
    }


async def test_reboot_companion_without_query_parameter(
    mock_api_request,
    axis_device: AxisDevice,
    firmware_management: FirmwareManagementHandler,
) -> None:
    """Verify Companion devices reboot without the Axis-Orig-Sw parameter."""
    axis_device.config.is_companion = True
    route = mock_api_request(
        RebootRequest,
        response=MockApiResponseSpec(
            json={"apiVersion": "1.4", "method": "reboot", "data": {}}
        ),
    )

    await firmware_management.reboot()

    assert not route.calls.last.request.url.params


@pytest.mark.parametrize(
    ("response", "message"),
    [
        (
            MockApiResponseSpec(
                json={
                    "apiVersion": "1.0",
                    "method": "reboot",
                    "error": {"code": 423, "message": "System is busy."},
                }
            ),
            "Firmware management error 423: System is busy.",
        ),
        (
            MockApiResponseSpec(content=b"not json"),
            "Invalid firmware management response",
        ),
        (
            MockApiResponseSpec(content=b"null"),
            "Invalid firmware management response",
        ),
        (
            MockApiResponseSpec(content=b"[]"),
            "Invalid firmware management response",
        ),
    ],
)
async def test_reboot_error(
    mock_api_request,
    firmware_management: FirmwareManagementHandler,
    response: MockApiResponseSpec,
    message: str,
) -> None:
    """Verify that device errors and malformed responses raise ResponseError."""
    mock_api_request(RebootRequest, response=response)

    with pytest.raises(ResponseError, match=message):
        await firmware_management.reboot()


async def test_reboot_unauthorized(
    mock_api_request, firmware_management: FirmwareManagementHandler
) -> None:
    """Verify that reboot raises when the account is not an administrator."""
    mock_api_request(RebootRequest, response=MockApiResponseSpec(status_code=401))

    with pytest.raises(Unauthorized):
        await firmware_management.reboot()


async def test_status(mock_api_request, firmware_management):
    """Read both mandatory and optional firmware status fields."""
    route = mock_api_request(
        StatusRequest,
        response=MockApiResponseSpec(
            json={
                "apiVersion": "1.0",
                "method": "status",
                "data": {
                    "activeFirmwareVersion": "12.0",
                    "activeFirmwarePart": "123",
                    "inactiveFirmwareVersion": "11.0",
                    "isCommited": False,
                    "pendingCommit": "started",
                    "timeToRollback": 60,
                    "lastUpgradeAt": "2024-01-01",
                },
            }
        ),
    )
    status = await firmware_management.status()
    assert status.active_firmware_version == "12.0"
    assert status.active_firmware_part == "123"
    assert status.inactive_firmware_version == "11.0"
    assert status.is_committed is False
    assert status.time_to_rollback == 60
    assert status.pending_commit == "started"
    assert status.last_upgrade_at == "2024-01-01"
    assert json.loads(route.calls.last.request.content)["method"] == "status"


def test_status_optional_fields():
    """Omitted rollback information remains unknown."""
    response = FirmwareStatusResponse.decode(
        b'{"apiVersion":"1.0","method":"status","data":{"activeFirmwareVersion":"12","activeFirmwarePart":"123"}}'
    )
    assert response.data.is_committed is None
    assert response.data.inactive_firmware_version is None


@pytest.mark.parametrize(
    "data",
    [
        {},
        {"activeFirmwareVersion": "12", "activeFirmwarePart": 42},
        {"activeFirmwareVersion": "12", "activeFirmwarePart": "1", "isCommited": 0},
        {
            "activeFirmwareVersion": "12",
            "activeFirmwarePart": "1",
            "timeToRollback": True,
        },
    ],
)
def test_invalid_status(data):
    """Reject missing or incorrectly typed status values."""
    with pytest.raises(ResponseError):
        FirmwareStatusResponse.decode(
            json.dumps({"apiVersion": "1.0", "method": "status", "data": data}).encode()
        )


async def test_supported_versions(mock_api_request, firmware_management):
    """Version discovery omits apiVersion from its request."""
    route = mock_api_request(
        SupportedVersionsRequest,
        response=MockApiResponseSpec(
            json={
                "apiVersion": "1.0",
                "method": "getSupportedVersions",
                "data": {"apiVersions": ["1.4", "2.0"]},
            }
        ),
    )
    assert await firmware_management.supported_versions() == ["1.4", "2.0"]
    assert json.loads(route.calls.last.request.content) == {
        "context": "Axis library",
        "method": "getSupportedVersions",
    }


@pytest.mark.parametrize(
    ("request_cls", "method", "response", "expected"),
    [
        (CommitRequest, "commit", {"firmwareVersion": "12"}, "12"),
        (RollbackRequest, "rollback", {}, None),
        (PurgeRequest, "purge", {}, None),
        (StopAutoRequest, "stop_auto", {}, None),
        (FactoryDefaultRequest, "factory_default", {}, None),
    ],
)
async def test_writes_once(
    mock_api_request, firmware_management, request_cls, method, response, expected
):
    """Send each firmware mutation once with the documented JSON method."""
    wire_method = {"stop_auto": "stopAuto", "factory_default": "factoryDefault"}.get(
        method, method
    )
    route = mock_api_request(
        request_cls,
        response=MockApiResponseSpec(
            json={"apiVersion": "1.0", "method": wire_method, "data": response}
        ),
    )
    assert await getattr(firmware_management, method)() == expected
    assert route.call_count == 1
    body = json.loads(route.calls.last.request.content)
    if method == "factory_default":
        assert body["method"] == "factoryDefault"
        assert body["params"] == {"factoryDefaultMode": "soft"}
    else:
        assert body["method"] == {"stop_auto": "stopAuto"}.get(method, method)


@pytest.mark.parametrize(
    ("response_cls", "body"),
    [
        (FirmwareVersionResponse, b'{"apiVersion":"1.0","method":"commit","data":{}}'),
        (
            SupportedVersionsResponse,
            b'{"apiVersion":"1.0","method":"getSupportedVersions","data":{"apiVersions":[1]}}',
        ),
        (
            SupportedVersionsResponse,
            b'{"apiVersion":"1.0","method":"getSupportedVersions","data":{"apiVersions":"1.0"}}',
        ),
        (FirmwareVersionResponse, b'{"error":"bad"}'),
        (FirmwareVersionResponse, b'{"error":{"code":true,"message":"bad"}}'),
        (
            FirmwareVersionResponse,
            b'{"apiVersion":"1.0","method":"commit","data":null}',
        ),
        (
            FirmwareVersionResponse,
            b'{"apiVersion":"1.0","method":"upgrade","data":{"firmwareVersion":"12"}}',
        ),
    ],
)
def test_invalid_responses(response_cls, body):
    """Reject malformed success and error envelopes."""
    with pytest.raises(ResponseError):
        response_cls.decode(body)


def test_device_error_code():
    """Preserve the device's error code for callers."""
    with pytest.raises(FirmwareManagementError) as raised:
        FirmwareVersionResponse.decode(
            b'{"error":{"code":421,"message":"Image does not match"}}'
        )
    assert raised.value.code == 421


@pytest.mark.parametrize(
    "kwargs",
    [
        {"factory_default_mode": "bad"},
        {"auto_commit": "bad"},
        {"auto_rollback": "-1"},
        {"auto_rollback": "\uff11\uff12"},
    ],
)
def test_invalid_upgrade_options(kwargs):
    """Reject invalid upgrade parameters before uploading."""
    with pytest.raises(ValueError, match="Invalid"):
        upgrade_content(**kwargs)


def test_invalid_factory_default_mode():
    """Reject unsupported factory-default modes."""
    with pytest.raises(ValueError, match="Invalid"):
        _ = FactoryDefaultRequest(mode="bad").content


async def test_upgrade_multipart(aiohttp_mock_server, firmware_management):
    """Send JSON first and the firmware binary second without query parameters."""
    received = []

    async def handler(request):
        reader = await request.multipart()
        received.extend(
            [
                (part.name, part.headers["Content-Type"], await part.read())
                async for part in reader
            ]
        )
        assert not request.query
        return web.json_response(
            {
                "apiVersion": "1.0",
                "method": "upgrade",
                "data": {"firmwareVersion": "12.1"},
            }
        )

    await aiohttp_mock_server(
        "/axis-cgi/firmwaremanagement.cgi", handler=handler, device=firmware_management
    )
    assert (
        await firmware_management.upgrade(
            BytesIO(b"firmware"),
            factory_default_mode="hard",
            auto_commit="never",
            auto_rollback="10",
        )
        == "12.1"
    )
    assert [(name, content_type) for name, content_type, _ in received] == [
        ("json", "application/json"),
        ("file", "application/octet-stream"),
    ]
    assert json.loads(received[0][2])["params"] == {
        "factoryDefaultMode": "hard",
        "autoCommit": "never",
        "autoRollback": "10",
    }
    assert received[1][2] == b"firmware"


@pytest.mark.parametrize("factory_default", [False, True])
async def test_legacy_upgrade_multipart(
    aiohttp_mock_server, firmware_management, factory_default
):
    """Send only a binary part and the documented legacy reset query once."""
    calls = []

    async def handler(request):
        calls.append(request)
        assert dict(request.query) == {
            "type": "factorydefault" if factory_default else "normal"
        }
        reader = await request.multipart()
        parts = [
            (part.name, part.headers["Content-Type"], await part.read())
            async for part in reader
        ]
        assert parts == [("file", "application/octet-stream", b"firmware")]
        return web.Response(body=b"<html>Device response</html>")

    await aiohttp_mock_server(
        "/axis-cgi/firmwareupgrade.cgi", handler=handler, device=firmware_management
    )
    assert (
        await firmware_management.upgrade_legacy(
            BytesIO(b"firmware"), factory_default=factory_default
        )
        == b"<html>Device response</html>"
    )
    assert len(calls) == 1


async def test_legacy_upgrade_does_not_retry_authentication(
    aiohttp_mock_server, firmware_management
):
    """Legacy streaming writes share the no-Basic-retry upload transport."""
    calls = []

    async def handler(request):
        calls.append(request)
        await request.read()
        return web.Response(status=401)

    await aiohttp_mock_server(
        "/axis-cgi/firmwareupgrade.cgi", handler=handler, device=firmware_management
    )
    with pytest.raises(Unauthorized):
        await firmware_management.upgrade_legacy(BytesIO(b"firmware"))
    assert len(calls) == 1
