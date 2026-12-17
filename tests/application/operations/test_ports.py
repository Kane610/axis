"""Test reading and changing input and output ports, and switching their outputs."""

from dataclasses import replace
import json
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from axis.application import operations
from axis.application.errors import ErrorKind, OperationError
from axis.errors import (
    Forbidden,
    RequestError,
)
from axis.models.port_management import Port

from tests.http_route_mock import Route

if TYPE_CHECKING:
    from axis.application.records import DeviceRecord
    from axis.device import AxisDevice

    from tests.http_route_mock import HttpRouteMock


async def test_set_port_configuration_checks_snapshot_and_writes_once(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Write only reported settings after verifying identity and the full snapshot."""
    device.vapix.serial_number = record.serial
    raw = {
        "Configurable": True,
        "Direction": "input",
        "Input": {"Name": "Door", "Trig": "open"},
        "Output": {"Mode": "bistable", "DelayTime": 1},
    }
    previous = {
        "direction": "input",
        "input_name": "Door",
        "input_trigger": "open",
        "output_mode": "bistable",
        "output_delay_time": "1",
    }
    device.vapix.api_request = AsyncMock(
        return_value=MagicMock(data={"IOPort": {"I0": raw}})
    )
    device.vapix.api_request_once = AsyncMock(return_value=MagicMock(data=b"OK\n"))
    await operations.set_port_configuration(
        record, "0", previous, True, {"input_name": "Front door"}, confirmed=True
    )
    request = device.vapix.api_request_once.await_args.args[0]
    assert request.params == {
        "action": "update",
        "IOPort.I0.Input.Name": "Front door",
    }
    with pytest.raises(OperationError, match="changed"):
        await operations.set_port_configuration(
            record,
            "0",
            previous | {"input_name": "Old"},
            True,
            {"input_name": "New"},
            confirmed=True,
        )
    raw["Configurable"] = False
    with pytest.raises(OperationError, match="changed"):
        await operations.set_port_configuration(
            record, "0", previous, False, {"direction": "output"}, confirmed=True
        )
    await operations.set_port_configuration(
        record, "0", previous, False, {"input_trigger": "closed"}, confirmed=True
    )
    assert device.vapix.api_request_once.await_count == 2


async def test_set_managed_port_verifies_and_writes_reviewed_values(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Use setPorts for reviewed settings and output state, including fixed ports."""
    device.vapix.serial_number = record.serial
    port = Port(
        id="relay",
        configurable=False,
        direction="output",
        name="Door",
        normal_state="open",
        state="closed",
        usage="Door",
        readonly=False,
    )
    previous = {
        "configurable": False,
        "direction": "output",
        "name": "Door",
        "normal_state": "open",
        "readonly": False,
        "state": "closed",
        "usage": "Door",
    }
    handler = device.vapix.io_port_management
    handler.api_version = "1.1"
    handler.get_ports = AsyncMock(return_value={"relay": port})
    device.vapix.api_request_once = AsyncMock(
        return_value=MagicMock(data=b'{"method":"setPorts","data":{"ports":["relay"]}}')
    )
    await operations.set_managed_port(
        record,
        "relay",
        previous,
        {"name": "Gate", "normal_state": "closed"},
        confirmed=True,
    )
    sent = json.loads(device.vapix.api_request_once.await_args.args[0].content)
    assert sent["apiVersion"] == "1.1"
    assert sent["params"] == {
        "ports": [{"port": "relay", "name": "Gate", "normalState": "closed"}]
    }
    await operations.set_managed_port(
        record, "relay", previous, {"state": "open"}, confirmed=True
    )
    sent = json.loads(device.vapix.api_request_once.await_args.args[0].content)
    assert sent["params"] == {"ports": [{"port": "relay", "state": "open"}]}
    for changed, settings in (
        ({"name": "Old"}, {"name": "Gate"}),
        ({"state": "open"}, {"state": "open"}),
        ({"state": "open"}, {"normal_state": "closed"}),
        ({}, {"direction": "input"}),
    ):
        with pytest.raises(OperationError, match="changed or is read-only"):
            await operations.set_managed_port(
                record, "relay", previous | changed, settings, confirmed=True
            )
    handler.get_ports.return_value = {"relay": replace(port, readonly=True)}
    with pytest.raises(OperationError, match="read-only"):
        await operations.set_managed_port(
            record,
            "relay",
            previous | {"readonly": True},
            {"name": "Gate"},
            confirmed=True,
        )
    handler.get_ports.return_value = {
        "relay": replace(port, direction="input", state="open")
    }
    await operations.set_managed_port(
        record,
        "relay",
        previous | {"direction": "input"},
        {"name": "Gate"},
        confirmed=True,
    )
    assert device.vapix.api_request_once.await_count == 3


@pytest.mark.parametrize(
    "response",
    [
        b"invalid",
        b'{"method":"other"}',
        b'{"method":"setPorts","error":{"code":"invalid"}}',
        b'{"method":"setPorts","data":{"ports":[]}}',
        b'{"method":"setPorts","error":{"code":2104,"details":{"propertyName":"name"}}}',
    ],
)
async def test_set_managed_port_rejects_unsuccessful_responses(
    record: DeviceRecord, device: MagicMock, response: bytes
) -> None:
    """Do not report malformed or partly applied changes as success."""
    device.vapix.serial_number = record.serial
    port = Port("0", True, "output", "Door", "open", "closed", "")
    device.vapix.io_port_management.get_ports = AsyncMock(return_value={"0": port})
    device.vapix.api_request_once = AsyncMock(return_value=MagicMock(data=response))
    previous = {
        "configurable": True,
        "direction": "output",
        "name": "Door",
        "normal_state": "open",
        "readonly": False,
        "state": "closed",
        "usage": "",
    }
    with pytest.raises(OperationError) as exc:
        await operations.set_managed_port(
            record, "0", previous, {"name": "New"}, confirmed=True
        )
    assert exc.value.outcome_unknown
    device.vapix.api_request_once.assert_awaited_once()


async def test_set_managed_port_rejects_invalid_and_stale_requests(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Reject invalid inputs and stale or ineligible ports before sending a write."""
    previous = {
        "configurable": True,
        "direction": "input",
        "name": "Door",
        "normal_state": "open",
        "readonly": False,
        "state": "open",
        "usage": "",
    }
    for port_id, snapshot, settings, confirmed in (
        ("", previous, {"name": "New"}, True),
        ("0", {}, {"name": "New"}, True),
        ("0", previous | {"readonly": 0}, {"name": "New"}, True),
        ("0", previous, {}, True),
        ("0", previous, {"direction": "invalid"}, True),
        ("0", previous, {"state": "invalid"}, True),
        ("0", previous, {"state": "open", "name": "New"}, True),
        ("0", previous, {"name": "New"}, False),
    ):
        with pytest.raises(OperationError, match="valid reviewed settings"):
            await operations.set_managed_port(
                record, port_id, snapshot, settings, confirmed=confirmed
            )
    with pytest.raises(OperationError, match="identity differs"):
        await operations.set_managed_port(
            record, "0", previous, {"name": "New"}, confirmed=True
        )
    device.vapix.serial_number = record.serial
    handler = device.vapix.io_port_management
    port = Port("0", True, "input", "Door", "open", "open", "")
    handler.get_ports = AsyncMock(return_value={})
    for ports, settings in (
        ({}, {"name": "New"}),
        ({"0": port}, {"state": "closed"}),
        (
            {"0": replace(port, state="closed")},
            {"direction": "output", "normal_state": "closed"},
        ),
    ):
        handler.get_ports.return_value = ports
        with pytest.raises(OperationError, match="changed or is read-only"):
            await operations.set_managed_port(
                record, "0", previous, settings, confirmed=True
            )
    device.vapix.api_request_once.assert_not_called()


@pytest.mark.parametrize(
    ("error", "unknown"),
    [(RequestError("secret"), True), (Forbidden("secret"), False)],
)
async def test_set_managed_port_write_failures(
    record: DeviceRecord, device: MagicMock, error: Exception, unknown: bool
) -> None:
    """Send no retries and distinguish uncertain transport outcomes from permissions."""
    device.vapix.serial_number = record.serial
    port = Port("0", True, "output", "Door", "open", "closed", "")
    device.vapix.io_port_management.get_ports = AsyncMock(return_value={"0": port})
    device.vapix.api_request_once = AsyncMock(side_effect=error)
    previous = {
        "configurable": True,
        "direction": "output",
        "name": "Door",
        "normal_state": "open",
        "readonly": False,
        "state": "closed",
        "usage": "",
    }
    with pytest.raises(OperationError) as exc:
        await operations.set_managed_port(
            record, "0", previous, {"name": "New"}, confirmed=True
        )
    assert exc.value.outcome_unknown is unknown
    device.vapix.api_request_once.assert_awaited_once()


async def test_set_managed_port_through_real_handlers(
    record: DeviceRecord, axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Verify discovery, port reads, and the single setPorts HTTP request."""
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
    discovery = http_route_mock.post("/axis-cgi/apidiscovery.cgi")
    assert isinstance(discovery, Route)
    discovery.respond(
        json={
            "apiVersion": "1.0",
            "context": "",
            "method": "getApiList",
            "data": {
                "apiList": [
                    {"id": "io-port-management", "name": "IO", "version": "1.0"}
                ]
            },
        }
    )
    route = http_route_mock.post("/axis-cgi/io/portmanagement.cgi")
    assert isinstance(route, Route)
    previous = {
        "configurable": True,
        "direction": "output",
        "name": "Relay",
        "normal_state": "closed",
        "readonly": False,
        "state": "closed",
        "usage": "",
    }

    def reply(request) -> None:
        body = json.loads(request.content)
        if body["method"] == "getPorts":
            route.respond(
                json={
                    "apiVersion": "1.0",
                    "context": "",
                    "method": "getPorts",
                    "data": {
                        "numberOfPorts": 1,
                        "items": [
                            {
                                "port": "0",
                                "configurable": True,
                                "direction": "output",
                                "name": "Relay",
                                "normalState": "closed",
                                "state": "closed",
                                "usage": "",
                            }
                        ],
                    },
                }
            )
        else:
            assert body["method"] == "setPorts"
            assert body["apiVersion"] == "1.0"
            assert body["params"] == {"ports": [{"port": "0", "state": "open"}]}
            route.respond(json={"method": "setPorts", "data": {"ports": ["0"]}})

    route.expect_request(reply)
    await operations.set_managed_port(
        record, "0", previous, {"state": "open"}, confirmed=True
    )
    assert route.call_count == 2


async def test_read_and_set_port_output_states(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Read output activity and send exactly one reviewed action."""
    device.vapix.serial_number = record.serial
    parameters = MagicMock(
        data={
            "IOPort": {
                "I0": {"Direction": "input"},
                "I1": {"Direction": "output"},
                "I2": {"Direction": "output"},
            }
        }
    )
    states = MagicMock(data=b"port2=active\nport3=inactive\n")
    device.vapix.api_request = AsyncMock(side_effect=[parameters, states])
    assert await operations.read_port_states(record) == {"1": True, "2": False}
    request = device.vapix.api_request.await_args.args[0]
    assert request.params == {"checkactive": "2,3"}

    device.vapix.api_request.side_effect = [parameters, states]
    device.vapix.api_request_once = AsyncMock(return_value=MagicMock(data=b""))
    await operations.set_port_state(record, "1", True, False, confirmed=True)
    assert device.vapix.api_request_once.await_args.args[0].params == {"action": "2:\\"}

    device.vapix.api_request.side_effect = [parameters, states]
    await operations.set_port_state(record, "2", False, True, confirmed=True)
    assert device.vapix.api_request_once.await_args.args[0].params == {"action": "3:/"}

    for port_id, previous in (("0", False), ("1", False), ("5", False)):
        device.vapix.api_request.side_effect = [parameters, states]
        with pytest.raises(OperationError, match="state or direction changed"):
            await operations.set_port_state(
                record, port_id, previous, not previous, confirmed=True
            )
    assert device.vapix.api_request_once.await_count == 2


@pytest.mark.parametrize(
    "body",
    [
        b"port2=unknown\n",
        b"port3=active\n",
        b"port2=active\nport2=active\n",
        b"\xff",
        b"",
    ],
)
async def test_read_port_states_rejects_malformed_responses(
    record: DeviceRecord, device: MagicMock, body: bytes
) -> None:
    """Do not present malformed or incomplete responses as known states."""
    device.vapix.serial_number = record.serial
    device.vapix.api_request = AsyncMock(
        side_effect=[
            MagicMock(data={"IOPort": {"I1": {"Direction": "output"}}}),
            MagicMock(data=body),
        ]
    )
    with pytest.raises(OperationError) as exc:
        await operations.read_port_states(record)
    assert exc.value.kind == ErrorKind.RESPONSE


async def test_port_output_state_validation_and_missing_ports(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Require confirmation and reject changed identity or unavailable outputs."""
    device.vapix.api_request = AsyncMock()
    device.vapix.api_request_once = AsyncMock()
    for port_id, previous, active, confirmed in (
        ("0", False, True, False),
        ("0", False, False, True),
        ("01", False, True, True),
        ("0", 0, True, True),
    ):
        with pytest.raises(OperationError, match="require"):
            await operations.set_port_state(
                record, port_id, previous, active, confirmed=confirmed
            )
    with pytest.raises(OperationError, match="identity differs"):
        await operations.read_port_states(record)
    with pytest.raises(OperationError, match="identity differs"):
        await operations.set_port_state(record, "0", False, True, confirmed=True)
    device.vapix.serial_number = record.serial
    device.vapix.api_request.return_value = MagicMock(
        data={"IOPort": {"I0": {"Direction": "input"}}}
    )
    assert await operations.read_port_states(record) == {}
    with pytest.raises(OperationError, match="state or direction changed"):
        await operations.set_port_state(record, "0", False, True, confirmed=True)
    device.vapix.api_request.return_value = MagicMock(data={})
    with pytest.raises(OperationError) as exc:
        await operations.read_port_states(record)
    assert exc.value.kind == ErrorKind.RESPONSE
    device.vapix.api_request_once.assert_not_awaited()


@pytest.mark.parametrize(
    ("error", "kind", "unknown"),
    [
        (RequestError("secret"), ErrorKind.CONNECTION, True),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
    ],
)
async def test_port_output_write_errors(
    record: DeviceRecord,
    device: MagicMock,
    error: Exception,
    kind: ErrorKind,
    unknown: bool,
) -> None:
    """Report transport failures without retrying the output action."""
    device.vapix.serial_number = record.serial
    device.vapix.api_request = AsyncMock(
        side_effect=[
            MagicMock(data={"IOPort": {"I0": {"Direction": "output"}}}),
            MagicMock(data=b"port1=inactive\n"),
        ]
    )
    device.vapix.api_request_once = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as exc:
        await operations.set_port_state(record, "0", False, True, confirmed=True)
    assert exc.value.kind == kind
    assert exc.value.outcome_unknown is unknown
    assert "secret" not in str(exc.value)
    device.vapix.api_request_once.assert_awaited_once()


async def test_port_output_nonempty_write_response_is_uncertain(
    record: DeviceRecord, device: MagicMock
) -> None:
    """An unexpected action response does not imply the output changed."""
    device.vapix.serial_number = record.serial
    device.vapix.api_request = AsyncMock(
        side_effect=[
            MagicMock(data={"IOPort": {"I0": {"Direction": "output"}}}),
            MagicMock(data=b"port1=inactive\n"),
        ]
    )
    device.vapix.api_request_once = AsyncMock(return_value=MagicMock(data=b"# Error"))
    with pytest.raises(OperationError, match="outcome is unknown") as exc:
        await operations.set_port_state(record, "0", False, True, confirmed=True)
    assert exc.value.outcome_unknown
    device.vapix.api_request_once.assert_awaited_once()


async def test_port_output_action_through_real_handlers(
    record: DeviceRecord, axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Verify the actual one-based state check and encoded output action."""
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
    parameters = http_route_mock.post("/axis-cgi/param.cgi")
    assert isinstance(parameters, Route)
    parameters.respond(
        content=b"root.IOPort.I0.Direction=input\nroot.IOPort.I1.Direction=output\n",
        headers={"Content-Type": "text/plain; charset=utf-8"},
    )
    port = http_route_mock.get("/axis-cgi/io/port.cgi")
    assert isinstance(port, Route)

    def reply(request) -> None:
        if "checkactive" in request.url.params:
            assert request.url.params["checkactive"] == "2"
            port.respond(text="port2=inactive\n")
        else:
            assert request.url.params == {"action": "2:/"}
            port.respond(text="")

    port.expect_request(reply)
    await operations.set_port_state(record, "1", False, True, confirmed=True)
    assert [dict(call.request.url.params) for call in port.calls] == [
        {"checkactive": "2"},
        {"action": "2:/"},
    ]


async def test_set_port_configuration_rejects_invalid_and_uncertain_writes(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Reject invalid changes and surface unconfirmed device write outcomes."""
    device.vapix.serial_number = record.serial
    device.vapix.api_request = AsyncMock(
        return_value=MagicMock(
            data={"IOPort": {"I0": {"Direction": "input", "Configurable": True}}}
        )
    )
    device.vapix.api_request_once = AsyncMock(return_value=MagicMock(data=b"# Error"))
    previous = {"direction": "input"}
    for port_id, settings, confirmed in (
        ("0", {"direction": "unknown"}, True),
        ("0", {"input_name": "name"}, True),
        ("0", {"direction": "output"}, False),
        ("../0", {"direction": "output"}, True),
    ):
        with pytest.raises(OperationError, match="requires valid"):
            await operations.set_port_configuration(
                record, port_id, previous, True, settings, confirmed=confirmed
            )
    with pytest.raises(OperationError, match="outcome is unknown") as exc:
        await operations.set_port_configuration(
            record, "0", previous, True, {"direction": "output"}, confirmed=True
        )
    assert exc.value.outcome_unknown
    device.vapix.api_request_once.assert_awaited_once()


@pytest.mark.parametrize(
    ("error", "kind", "unknown"),
    [
        (RequestError("secret"), ErrorKind.CONNECTION, True),
        (TimeoutError(), ErrorKind.TIMEOUT, True),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
    ],
)
async def test_set_port_configuration_write_failure(
    record: DeviceRecord,
    device: MagicMock,
    error: Exception,
    kind: ErrorKind,
    unknown: bool,
) -> None:
    """Do not retry failed writes, and do not leak device error details."""
    device.vapix.serial_number = record.serial
    device.vapix.api_request = AsyncMock(
        return_value=MagicMock(
            data={"IOPort": {"I0": {"Direction": "input", "Configurable": True}}}
        )
    )
    device.vapix.api_request_once = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as exc:
        await operations.set_port_configuration(
            record,
            "0",
            {"direction": "input"},
            True,
            {"direction": "output"},
            confirmed=True,
        )
    assert exc.value.kind == kind
    assert exc.value.outcome_unknown is unknown
    assert "secret" not in str(exc.value)
    device.vapix.api_request_once.assert_awaited_once()


async def test_set_port_configuration_rejects_wrong_device(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Never read or write port settings on a different device."""
    device.vapix.api_request = AsyncMock()
    device.vapix.api_request_once = AsyncMock()
    with pytest.raises(OperationError, match="identity differs"):
        await operations.set_port_configuration(
            record,
            "0",
            {"direction": "input"},
            True,
            {"direction": "output"},
            confirmed=True,
        )
    device.vapix.api_request.assert_not_awaited()
    device.vapix.api_request_once.assert_not_awaited()


async def test_set_port_configuration_through_real_handlers(
    record: DeviceRecord, axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Read the actual parameter group and send one encoded update request."""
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
    read = http_route_mock.post("/axis-cgi/param.cgi")
    assert isinstance(read, Route)
    read.respond(
        content=(
            b"root.IOPort.I0.Configurable=yes\n"
            b"root.IOPort.I0.Direction=input\n"
            b"root.IOPort.I0.Input.Name=Door\n"
        ),
        headers={"Content-Type": "text/plain; charset=utf-8"},
    )
    write = http_route_mock.get("/axis-cgi/param.cgi")
    assert isinstance(write, Route)
    write.respond(text="OK\n")
    await operations.set_port_configuration(
        record,
        "0",
        {"direction": "input", "input_name": "Door"},
        True,
        {"input_name": "Door & gate"},
        confirmed=True,
    )
    assert read.call_count == 1
    assert write.call_count == 1
    assert write.calls.last.request.url.params == {
        "action": "update",
        "IOPort.I0.Input.Name": "Door & gate",
    }
