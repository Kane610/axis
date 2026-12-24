"""Test WebSocket commands that read or change one device."""

import asyncio
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from app.application.records import (
    ConnectionSettings,
    HealthSnapshot,
)
from app.web.server import (
    commands as server_commands,
)
from axis.interfaces.vapix import InterfaceState
from axis.models.api_discovery import Api, ApiId, ApiStatus

from tests.app.web.helpers import command, connect, offline_request

if TYPE_CHECKING:
    from collections.abc import AsyncIterator

    from aiohttp.test_utils import TestClient

    from app.application.storage import DeviceRegistry


async def test_restart_requires_confirmation_and_reports_unknown(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The authenticated command requires confirmation and preserves uncertainty."""
    restart = AsyncMock()
    monkeypatch.setattr(operations, "restart_device", restart)
    socket = await connect(client)
    for confirmation in (None, False, 1, "true"):
        result = await command(
            socket, type="device/restart", device="SERIAL", confirmed=confirmation
        )
        assert result["error"]["code"] == "validation"
    restart.assert_not_awaited()
    result = await command(
        socket, type="device/restart", device="SERIAL", confirmed=True
    )
    assert result == {"id": 1, "result": None}
    assert restart.await_args.args[0].serial == "SERIAL"
    assert restart.await_args.kwargs == {"confirmed": True}
    restart.side_effect = OperationError(
        "Restart outcome is unknown. Check the device before trying again.",
        kind=ErrorKind.CONNECTION,
        outcome_unknown=True,
    )
    result = await command(
        socket, type="device/restart", device="SERIAL", confirmed=True
    )
    assert result["error"] == {
        "code": "connection",
        "message": "Restart outcome is unknown. Check the device before trying again.",
        "outcome_unknown": True,
    }


async def test_firmware_commands_require_confirmation(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Firmware status is readable and actions require reviewed confirmation."""
    read = AsyncMock(return_value={"status": {"active_firmware_version": "12"}})
    action = AsyncMock()
    monkeypatch.setattr(operations, "read_firmware", read)
    monkeypatch.setattr(operations, "firmware_action", action)
    socket = await connect(client)
    result = await command(socket, type="device/firmware", device="SERIAL")
    assert result["result"]["status"]["active_firmware_version"] == "12"
    payload = {
        "type": "device/firmware-action",
        "device": "SERIAL",
        "action": "rollback",
        "previous": {"active_firmware_version": "12"},
    }
    assert (await command(socket, **payload, confirmed=False))["error"][
        "code"
    ] == "validation"
    assert await command(socket, **payload, confirmed=True) == {"id": 1, "result": None}
    action.assert_awaited_once()


async def test_legacy_firmware_wire_response(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, object],
) -> None:
    """Keep actual legacy status reads aligned with the nullable frontend contract."""
    device = MagicMock()
    device.config.password = ""
    device.vapix.basic_device_info.update = AsyncMock(return_value=False)
    device.vapix.params.property_handler.update = AsyncMock(return_value=True)
    device.vapix.params.brand_handler.update = AsyncMock(return_value=True)
    device.vapix.serial_number = "SERIAL"
    device.vapix.firmware_version = "6.50"
    device.vapix.api_discovery.update = AsyncMock(return_value=False)

    @asynccontextmanager
    async def open_device(_settings: ConnectionSettings) -> AsyncIterator[MagicMock]:
        yield device

    monkeypatch.setattr(operations.firmware, "_device", open_device)
    socket = await connect(client)
    assert (await command(socket, type="device/firmware", device="SERIAL"))[
        "result"
    ] == wire_results["device/firmware"]
    await socket.close()


async def test_pir_sensitivity_command_requires_valid_arguments(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Route confirmed, typed PIR writes through the saved-device operation."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "set_pir_sensitivity", write)
    socket = await connect(client)
    for patch in ({"confirmed": False}, {"sensor_id": True}, {"previous": "0.5"}):
        args = {"sensor_id": 0, "previous": 0.5, "sensitivity": 0.8, "confirmed": True}
        args.update(patch)
        result = await command(
            socket, type="device/pir-sensitivity-set", device="SERIAL", **args
        )
        assert result["error"]["code"] == "validation"
    write.assert_not_awaited()
    result = await command(
        socket,
        type="device/pir-sensitivity-set",
        device="SERIAL",
        sensor_id=0,
        previous=0.5,
        sensitivity=0.8,
        confirmed=True,
    )
    assert result == {"id": 1, "result": None}
    assert write.await_args.args[1:] == (0, 0.5, 0.8)
    assert write.await_args.kwargs == {"confirmed": True}


async def test_mdnssd_setting_command(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, wire_results: dict[str, object]
) -> None:
    """Route confirmed mDNS-SD changes through the saved-device operation."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "set_mdnssd_setting", write)
    socket = await connect(client)
    args = {
        "field": "friendly_name",
        "previous": {"enabled": True, "friendly_name": "Camera"},
        "value": "Front door",
        "confirmed": True,
    }
    for override in ({"confirmed": False}, {"field": 1}, {"previous": []}):
        result = await command(
            socket, type="device/mdnssd-setting", device="SERIAL", **(args | override)
        )
        assert result["error"]["code"] == "validation"
    write.assert_not_awaited()
    result = await command(
        socket, type="device/mdnssd-setting", device="SERIAL", **args
    )
    assert result == {"id": 1, "result": wire_results["device/mdnssd-setting"]}
    assert write.await_args.args[1:] == (
        "friendly_name",
        {"enabled": True, "friendly_name": "Camera"},
        "Front door",
    )
    assert write.await_args.kwargs == {"confirmed": True}
    await socket.close()


async def test_mdnssd_writes_exclude_other_device_writes(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Prevent simultaneous web writes from passing the same reviewed snapshot."""
    started = asyncio.Event()
    release = asyncio.Event()

    async def write(*args, **kwargs):
        started.set()
        await release.wait()

    monkeypatch.setattr(operations, "set_mdnssd_setting", write)
    first = await connect(client)
    second = await connect(client)
    args = {
        "type": "device/mdnssd-setting",
        "device": "SERIAL",
        "field": "enabled",
        "previous": {"enabled": True, "friendly_name": "Camera"},
        "value": False,
        "confirmed": True,
    }
    task = asyncio.create_task(command(first, **args))
    try:
        await started.wait()
        result = await command(second, **args)
        assert result["error"]["code"] == "conflict"
    finally:
        release.set()
        await task
        await first.close()
        await second.close()


async def test_mdnssd_property_and_discovery_commands(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Validate and route individual property reads and confirmed scans."""
    read = AsyncMock(return_value="Camera")
    scan = AsyncMock(return_value=[])
    monkeypatch.setattr(operations, "read_mdnssd_property", read)
    monkeypatch.setattr(operations, "discover_mdnssd", scan)
    socket = await connect(client)
    result = await command(
        socket, type="device/mdnssd-property", device="SERIAL", field="friendly_name"
    )
    assert result["result"] == "Camera"
    read.assert_awaited_once()
    result = await command(
        socket, type="device/mdnssd-property", device="SERIAL", field="unknown"
    )
    assert "error" in result
    args = {"services": ["_http._tcp"], "scan_seconds": 5, "confirmed": True}
    for override in (
        {"services": "bad"},
        {"services": [1]},
        {"scan_seconds": 0},
        {"scan_seconds": 16},
        {"scan_seconds": True},
        {"confirmed": False},
    ):
        result = await command(
            socket, type="device/mdnssd-discover", device="SERIAL", **(args | override)
        )
        assert result["error"]["code"] == "validation"
    scan.assert_not_awaited()
    result = await command(
        socket, type="device/mdnssd-discover", device="SERIAL", **args
    )
    assert result["result"] == []
    assert scan.await_args.args[1:] == (["_http._tcp"], 5)
    assert scan.await_args.kwargs == {"confirmed": True}
    await socket.close()


async def test_mdnssd_scan_excludes_other_scans(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Concurrent scans cannot trigger duplicate device actions."""
    started, release = asyncio.Event(), asyncio.Event()

    async def scan(*args, **kwargs):
        started.set()
        await release.wait()
        return []

    monkeypatch.setattr(operations, "discover_mdnssd", scan)
    first, second = await connect(client), await connect(client)
    args = {
        "type": "device/mdnssd-discover",
        "device": "SERIAL",
        "services": [],
        "scan_seconds": 5,
        "confirmed": True,
    }
    task = asyncio.create_task(command(first, **args))
    try:
        await started.wait()
        result = await command(second, **args)
        assert result["error"]["code"] == "conflict"
    finally:
        release.set()
        await task
        await first.close()
        await second.close()


async def test_port_configuration_command_requires_valid_arguments(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Route confirmed port changes through the serialized device operation."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "set_port_configuration", write)
    socket = await connect(client)
    args = {
        "port_id": "0",
        "previous": {"direction": "input"},
        "configurable": True,
        "settings": {"direction": "output"},
        "confirmed": True,
    }
    for patch in (
        {"confirmed": False},
        {"port_id": 0},
        {"configurable": 1},
        {"previous": []},
        {"settings": None},
    ):
        result = await command(
            socket,
            type="device/port-configuration-set",
            device="SERIAL",
            **(args | patch),
        )
        assert result["error"]["code"] == "validation"
    write.assert_not_awaited()
    result = await command(
        socket, type="device/port-configuration-set", device="SERIAL", **args
    )
    assert result == {"id": 1, "result": None}
    assert write.await_args.args[1:] == (
        "0",
        {"direction": "input"},
        True,
        {"direction": "output"},
    )
    assert write.await_args.kwargs == {"confirmed": True}


async def test_managed_port_command_requires_valid_arguments(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Route confirmed managed-port writes through the device coordinator."""
    write = AsyncMock()
    monkeypatch.setattr(operations, "set_managed_port", write)
    socket = await connect(client)
    args = {
        "port_id": "relay",
        "previous": {"direction": "output"},
        "settings": {"state": "open"},
        "confirmed": True,
    }
    for patch in (
        {"confirmed": False},
        {"port_id": 0},
        {"previous": []},
        {"settings": None},
    ):
        result = await command(
            socket, type="device/managed-port-set", device="SERIAL", **(args | patch)
        )
        assert result["error"]["code"] == "validation"
    write.assert_not_awaited()
    assert await command(
        socket, type="device/managed-port-set", device="SERIAL", **args
    ) == {"id": 1, "result": None}
    assert write.await_args.args[1:] == (
        "relay",
        {"direction": "output"},
        {"state": "open"},
    )
    assert write.await_args.kwargs == {"confirmed": True}


async def test_port_output_commands(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Expose output reads and route only confirmed boolean changes."""
    read = AsyncMock(return_value={"0": False})
    write = AsyncMock()
    monkeypatch.setattr(operations, "read_port_states", read)
    monkeypatch.setattr(operations, "set_port_state", write)
    socket = await connect(client)
    result = await command(socket, type="device/port-states", device="SERIAL")
    assert result == {"id": 1, "result": {"0": False}}
    args = {"port_id": "0", "previous": False, "active": True, "confirmed": True}
    for patch in ({"confirmed": False}, {"port_id": 0}, {"previous": 0}, {"active": 1}):
        result = await command(
            socket, type="device/port-state-set", device="SERIAL", **(args | patch)
        )
        assert result["error"]["code"] == "validation"
    write.assert_not_awaited()
    result = await command(
        socket, type="device/port-state-set", device="SERIAL", **args
    )
    assert result == {"id": 1, "result": None}
    assert write.await_args.args[1:] == ("0", False, True)
    assert write.await_args.kwargs == {"confirmed": True}


async def test_application_action_requires_confirmation(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Only explicit confirmed application actions reach the device operation."""
    action = AsyncMock()
    monkeypatch.setattr(operations, "control_application", action)
    socket = await connect(client)
    request = {
        "type": "device/application-action",
        "device": "SERIAL",
        "action": "remove",
        "package": "example",
        "version": "1.0",
        "status": "Stopped",
    }
    for confirmed in (False, 1, None):
        response = await command(socket, **request, confirmed=confirmed)
        assert response["error"]["code"] == "validation"
    action.assert_not_awaited()
    assert await command(socket, **request, confirmed=True) == {"id": 1, "result": None}
    assert action.await_args.args[1:] == ("remove", "example", "1.0", "Stopped")
    assert action.await_args.kwargs == {"confirmed": True}


async def test_application_support_command(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Return lightweight support results and propagate unavailable discovery."""
    support = AsyncMock(return_value={"apis": [], "supported": True})
    monkeypatch.setattr(operations, "application_support", support)
    socket = await connect(client)
    assert await command(
        socket, type="device/application-support", device="SERIAL"
    ) == {"id": 1, "result": {"apis": [], "supported": True}}
    assert support.await_args.args[0].serial == "SERIAL"
    support.side_effect = OperationError(
        "Application support could not be determined.", kind=ErrorKind.UNSUPPORTED
    )
    result = await command(socket, type="device/application-support", device="SERIAL")
    assert result["error"]["code"] == "unsupported"
    assert result["error"]["message"] == (
        "Application support could not be determined. The device may not offer "
        "this API, or not to this account; check the APIs it lists."
    )


async def test_application_policy_and_license_commands(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Require confirmation for policy and license writes over the authenticated socket."""
    policy = AsyncMock()
    license_write = AsyncMock()
    monkeypatch.setattr(operations, "set_application_policy", policy)
    monkeypatch.setattr(operations, "manage_application_license", license_write)
    monkeypatch.setattr(
        operations, "application_sdks", AsyncMock(return_value=["acap3"])
    )
    monkeypatch.setattr(operations, "application_policy", AsyncMock(return_value=False))
    socket = await connect(client)
    assert await command(socket, type="device/application-sdks", device="SERIAL") == {
        "id": 1,
        "result": ["acap3"],
    }
    assert await command(socket, type="device/application-policy", device="SERIAL") == {
        "id": 1,
        "result": False,
    }
    policy_request = {
        "type": "device/application-policy-set",
        "device": "SERIAL",
        "previous": False,
        "value": True,
    }
    license_request = {
        "type": "device/application-license-remove",
        "device": "SERIAL",
        "package": "app",
        "version": "1",
        "status": "Stopped",
        "license_status": "Valid",
    }
    for request in (policy_request, license_request):
        assert (await command(socket, **request, confirmed=False))["error"][
            "code"
        ] == "validation"
        assert await command(socket, **request, confirmed=True) == {
            "id": 1,
            "result": None,
        }
    policy.assert_awaited_once()
    license_write.assert_awaited_once()
    assert (await command(socket, **{**policy_request, "previous": 1}, confirmed=True))[
        "error"
    ]["code"] == "validation"


async def test_architecture_command_reads_saved_device(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Expose the reported architecture through the authenticated protocol."""
    read = AsyncMock(return_value="armv7hf")
    monkeypatch.setattr(operations, "read_architecture", read)
    socket = await connect(client)
    assert await command(socket, type="device/architecture", device="SERIAL") == {
        "id": 1,
        "result": "armv7hf",
    }
    assert read.await_args.args[0].serial == "SERIAL"


async def test_health_and_api_reads(
    client: TestClient,
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, object],
) -> None:
    """Dispatch read commands through the shared application operations."""
    snapshot = HealthSnapshot(
        device_information=wire_results["device/health"]["device_information"],
        firmware_version="12",
        model="M1",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
        product="Camera",
        serial="OTHER",
        target=registry.resolve("SERIAL").summary(),
    )
    health = AsyncMock(return_value=snapshot)
    device = MagicMock()
    device.config.password = "private-password"
    device.vapix.interfaces.return_value = {
        "light_control": MagicMock(api_id=ApiId.LIGHT_CONTROL)
    }
    device.vapix.api_discovery.update = AsyncMock(return_value=True)
    device.vapix.api_discovery.values.return_value = [
        Api(
            doc_link="https://developer.axis.com/vapix/network-video/light-control/",
            id="light-control",
            name="Light control",
            status=ApiStatus.OFFICIAL,
            version="1.0",
        )
    ]
    device.vapix.inspect_interfaces = AsyncMock(
        return_value={
            "light_control": InterfaceState(
                name="light_control",
                api_id="light-control",
                api_version="1.0",
                listed=True,
                probe_attempted=False,
                probe_succeeded=False,
                supported=True,
                initialized=True,
                items=1,
            )
        }
    )

    @asynccontextmanager
    async def open_device(_settings: ConnectionSettings) -> AsyncIterator[MagicMock]:
        yield device

    read = AsyncMock(return_value={"state": "on"})
    monkeypatch.setattr(operations, "read_health", health)
    monkeypatch.setattr(operations.interfaces, "_device", open_device)
    monkeypatch.setattr(operations, "read_interface", read)
    socket = await connect(client)
    for kind in ("device/health", "device/apis", "device/interfaces", "device/read"):
        args = {"name": "light_control"} if kind == "device/read" else {}
        assert await command(socket, type=kind, device="SERIAL", **args) == {
            "id": 1,
            "result": wire_results[kind],
        }
    health.assert_awaited_once()
    read.assert_awaited_once()
    await socket.close()


@pytest.mark.parametrize(
    "name", ["device_configuration.basic_device_info", "device_configuration.mdnssd"]
)
async def test_read_configuration_interface(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, name: str
) -> None:
    """Route the nested read-only interface name to shared operations."""
    read = AsyncMock(return_value={"0": {"allow_anonymous": True}})
    monkeypatch.setattr(operations, "read_interface", read)
    socket = await connect(client)
    result = await command(socket, type="device/read", device="SERIAL", name=name)
    assert result == {"id": 1, "result": {"0": {"allow_anonymous": True}}}
    assert read.await_args.args[1] == name
    await socket.close()


async def test_probe_json_api(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    wire_results: dict[str, object],
) -> None:
    """Pass a probe to the shared operation and return the device's reply."""
    probe = AsyncMock(return_value=wire_results["device/probe"])
    monkeypatch.setattr(operations, "probe_json_api", probe)
    socket = await connect(client)
    args = {
        "device": "SERIAL",
        "path": "/axis-cgi/siren_and_light.cgi",
        "method": "getSupportedVersions",
        "api_version": "1.0",
    }
    assert await command(socket, type="device/probe", **args) == {
        "id": 1,
        "result": wire_results["device/probe"],
    }
    assert probe.await_args.args[1:] == (
        "/axis-cgi/siren_and_light.cgi",
        "getSupportedVersions",
        "1.0",
        None,
    )
    await command(socket, type="device/probe", **args, params={"id": 1})
    assert probe.await_args.args[4] == {"id": 1}
    for override in ({"path": None}, {"method": 1}, {"api_version": 1.0}):
        assert "error" in await command(
            socket, type="device/probe", **{**args, **override}
        )
    result = await command(socket, type="device/probe", **args, params=[1])
    assert "error" in result
    assert probe.await_count == 2
    await socket.close()


async def test_read_configuration_resource(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Dispatch only valid resource selectors for saved devices."""
    read = AsyncMock(return_value={"status": "success"})
    monkeypatch.setattr(operations, "read_configuration_resource", read)
    socket = await connect(client)
    args = {
        "device": "SERIAL",
        "api_id": "mdnssd",
        "version": "v2",
        "resource": "rest_api",
    }
    assert await command(socket, type="device/configuration-resource", **args) == {
        "id": 1,
        "result": {"status": "success"},
    }
    assert read.await_args.args[1:] == ("mdnssd", "v2", "rest_api")
    args["resource"] = "/config/rest/other"
    result = await command(socket, type="device/configuration-resource", **args)
    assert "error" in result
    assert read.await_count == 1
    await socket.close()


async def test_device_cache_and_interface_read_validate_inputs(
    registry: DeviceRegistry,
) -> None:
    """Reject missing device identifiers and interface names at the operation boundary."""
    with pytest.raises(ValueError, match=r"^$"):
        await server_commands._execute(
            offline_request(registry, {"type": "device/cache", "device": ""})
        )
    with pytest.raises(ValueError, match=r"^$"):
        await server_commands._execute(
            offline_request(registry, {"type": "device/read", "device": "SERIAL"})
        )


async def test_siren_start_command(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, wire_results: dict[str, object]
) -> None:
    """Route a confirmed start to the saved-device operation and return the IDs."""
    start = AsyncMock(return_value=wire_results["device/siren-start"])
    monkeypatch.setattr(operations, "start_siren_and_light", start)
    socket = await connect(client)
    result = await command(
        socket, type="device/siren-start", device="SERIAL", pattern="Siren: Evac"
    )
    assert result["error"]["code"] == "validation"
    start.assert_not_awaited()
    result = await command(
        socket,
        type="device/siren-start",
        device="SERIAL",
        pattern="Siren: Evac",
        intensity=3,
        duration=10,
        confirmed=True,
    )
    assert result == {"id": 1, "result": wire_results["device/siren-start"]}
    assert start.await_args.kwargs == {
        "pattern": "Siren: Evac",
        "intensity": 3,
        "duration": 10,
        "priority": None,
        "profile": None,
    }
    await socket.close()


async def test_siren_stop_command(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Route a confirmed stop to the saved-device operation."""
    stop = AsyncMock()
    monkeypatch.setattr(operations, "stop_siren_and_light", stop)
    socket = await connect(client)
    result = await command(socket, type="device/siren-stop", device="SERIAL", all=True)
    assert result["error"]["code"] == "validation"
    stop.assert_not_awaited()
    result = await command(
        socket, type="device/siren-stop", device="SERIAL", all=True, confirmed=True
    )
    assert result == {"id": 1, "result": None}
    assert stop.await_args.kwargs == {
        "siren_id": None,
        "light_id": None,
        "profile": None,
        "stop_all": True,
    }
    await command(
        socket, type="device/siren-stop", device="SERIAL", siren_id=1, confirmed=True
    )
    assert stop.await_args.kwargs["siren_id"] == 1
    assert stop.await_args.kwargs["stop_all"] is False
    await socket.close()


async def test_device_service_commands(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, wire_results: dict[str, object]
) -> None:
    """A read and a confirmed change reach the service by its own names."""
    read = AsyncMock(return_value=wire_results["device/service-read"])
    change = AsyncMock(return_value=wire_results["device/service-change"])
    monkeypatch.setattr(operations, "read_device_service", read)
    monkeypatch.setattr(operations, "change_device_service", change)
    socket = await connect(client)
    call = {"device": "SERIAL", "service": "intercom"}
    result = await command(
        socket, type="device/service-read", method="GetLastTag", **call
    )
    assert result == {"id": 1, "result": wire_results["device/service-read"]}
    assert read.await_args.args[1:] == ("intercom", "GetLastTag", None)
    await command(
        socket,
        type="device/service-read",
        method="GetTag",
        arguments={"timestamp": "2026"},
        **call,
    )
    assert read.await_args.args[1:] == ("intercom", "GetTag", {"timestamp": "2026"})
    result = await command(
        socket,
        type="device/service-change",
        method="RegisterReader",
        arguments={"ReaderId": "app"},
        confirmed=True,
        **call,
    )
    assert result == {"id": 1, "result": wire_results["device/service-change"]}
    assert change.await_args.args[1:] == (
        "intercom",
        "RegisterReader",
        {"ReaderId": "app"},
    )
    await socket.close()


@pytest.mark.parametrize(
    ("fields", "code"),
    [
        ({"type": "device/service-read"}, "invalid_request"),
        (
            {"type": "device/service-read", "service": "intercom", "method": 1},
            "invalid_request",
        ),
        (
            {
                "type": "device/service-read",
                "service": "intercom",
                "method": "GetTag",
                "arguments": [],
            },
            "invalid_request",
        ),
        (
            {
                "type": "device/service-change",
                "service": "intercom",
                "method": "InjectTag",
            },
            "validation",
        ),
        (
            {
                "type": "device/service-change",
                "service": "intercom",
                "method": 1,
                "confirmed": True,
            },
            "validation",
        ),
    ],
)
async def test_device_service_commands_refuse_unclear_requests(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    fields: dict[str, object],
    code: str,
) -> None:
    """Nothing is sent without a method, valid arguments, and confirmation."""
    call = AsyncMock()
    monkeypatch.setattr(operations, "read_device_service", call)
    monkeypatch.setattr(operations, "change_device_service", call)
    socket = await connect(client)
    result = await command(socket, device="SERIAL", **fields)
    assert result["error"]["code"] == code
    call.assert_not_awaited()
    await socket.close()


async def test_siren_config_command_routes_each_action(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, wire_results: dict[str, object]
) -> None:
    """A confirmed action reaches its shared operation with only its own fields."""
    start = AsyncMock(return_value=wire_results["device/siren-config"])
    stop = AsyncMock(return_value=None)
    monkeypatch.setattr(operations, "start_siren_light_pattern", start)
    monkeypatch.setattr(operations, "stop_siren_light_tasks", stop)
    socket = await connect(client)
    result = await command(
        socket,
        type="device/siren-config",
        device="SERIAL",
        action="start-pattern",
        function="Light",
        pattern="Pulse",
        settings={"intensity": 2},
        profile="ignored",
        confirmed=True,
    )
    assert result == {"id": 1, "result": wire_results["device/siren-config"]}
    assert start.await_args.kwargs == {
        "function": "Light",
        "pattern": "Pulse",
        "settings": {"intensity": 2},
    }
    await command(
        socket,
        type="device/siren-config",
        device="SERIAL",
        action="stop",
        stop_all=True,
        confirmed=True,
    )
    assert stop.await_args.kwargs == {"stop_all": True}
    await socket.close()


@pytest.mark.parametrize(
    ("fields", "message"),
    [
        ({"action": "stop", "stop_all": True}, "confirmation"),
        ({"action": "explode", "confirmed": True}, "known action"),
        ({"action": "health-check", "confirmed": True}, "needs: function"),
    ],
)
async def test_siren_config_command_refuses_unclear_requests(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    fields: dict[str, object],
    message: str,
) -> None:
    """Unconfirmed, unknown or incomplete actions are refused before any request."""
    stop = AsyncMock()
    check = AsyncMock()
    monkeypatch.setattr(operations, "stop_siren_light_tasks", stop)
    monkeypatch.setattr(operations, "check_siren_light_health", check)
    socket = await connect(client)
    result = await command(
        socket, type="device/siren-config", device="SERIAL", **fields
    )
    assert result["error"]["code"] == "validation"
    assert message in result["error"]["message"]
    stop.assert_not_awaited()
    check.assert_not_awaited()
    await socket.close()


def test_siren_config_actions_name_shared_operations() -> None:
    """Every action names an exported operation that takes exactly its fields."""
    from annotationlib import Format  # noqa: PLC0415
    from inspect import signature  # noqa: PLC0415

    from app.web.server.device_commands import SIREN_CONFIG_ACTIONS  # noqa: PLC0415

    for name, required, optional in SIREN_CONFIG_ACTIONS.values():
        parameters = signature(
            getattr(operations, name), annotation_format=Format.STRING
        ).parameters
        assert set(parameters) == {"record", *required, *optional}, name
        for key in required:
            assert parameters[key].default is parameters[key].empty, (name, key)
