"""Test reviewed changes to the sensitivity of a PIR motion sensor."""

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
from axis.models.pir_sensor_configuration import PirSensorConfiguration

from tests.http_route_mock import Route

if TYPE_CHECKING:
    from axis.application.records import DeviceRecord
    from axis.device import AxisDevice

    from tests.http_route_mock import HttpRouteMock


async def test_set_pir_sensitivity_checks_review_and_writes_once(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Write only the reviewed configurable sensor on the verified device."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.pir_sensor_configuration
    handler.api_version = "1.0"
    handler.list_sensors = AsyncMock(
        return_value={"0": PirSensorConfiguration("0", True, 0.5)}
    )
    device.vapix.api_request_once = AsyncMock(
        return_value=MagicMock(data=b'{"method":"setSensitivity"}')
    )
    await operations.set_pir_sensitivity(record, 0, 0.5, 0.75, confirmed=True)
    request = device.vapix.api_request_once.await_args.args[0]
    assert json.loads(request.content)["params"] == {"id": 0, "sensitivity": 0.75}

    with pytest.raises(OperationError, match="sensor changed"):
        await operations.set_pir_sensitivity(record, 0, 0.25, 0.75, confirmed=True)
    handler.list_sensors.return_value = {"0": PirSensorConfiguration("0", False, 0.5)}
    with pytest.raises(OperationError, match="sensor changed"):
        await operations.set_pir_sensitivity(record, 0, 0.5, 0.75, confirmed=True)
    device.vapix.serial_number = "OTHER"
    with pytest.raises(OperationError, match="identity differs"):
        await operations.set_pir_sensitivity(record, 0, 0.5, 0.75, confirmed=True)
    with pytest.raises(OperationError, match="confirmation"):
        await operations.set_pir_sensitivity(record, 0, 0.5, 0.75)
    for invalid in (-0.1, 1.1, float("nan"), True):
        with pytest.raises(OperationError, match="values from 0 to 1"):
            await operations.set_pir_sensitivity(
                record, 0, 0.5, invalid, confirmed=True
            )
    device.vapix.api_request_once.assert_awaited_once()


async def test_set_pir_sensitivity_reports_device_and_uncertain_errors(
    record: DeviceRecord, device: MagicMock
) -> None:
    """A device rejection is not success; malformed replies are uncertain."""
    device.vapix.serial_number = record.serial
    handler = device.vapix.pir_sensor_configuration
    handler.list_sensors = AsyncMock(
        return_value={"0": PirSensorConfiguration("0", True, 0.5)}
    )
    device.vapix.api_request_once = AsyncMock(
        return_value=MagicMock(
            data=b'{"method":"setSensitivity","error":{"code":2201}}'
        )
    )
    with pytest.raises(OperationError, match="code 2201") as exc:
        await operations.set_pir_sensitivity(record, 0, 0.5, 1, confirmed=True)
    assert not exc.value.outcome_unknown
    for data in (
        b"invalid",
        b'{"method":"other"}',
        b'{"method":"setSensitivity","error":{"code":"invalid"}}',
    ):
        device.vapix.api_request_once.return_value.data = data
        with pytest.raises(OperationError, match="outcome is unknown") as exc:
            await operations.set_pir_sensitivity(record, 0, 0.5, 1, confirmed=True)
        assert exc.value.outcome_unknown


@pytest.mark.parametrize(
    ("error", "kind", "unknown"),
    [
        (RequestError("secret"), ErrorKind.CONNECTION, True),
        (TimeoutError(), ErrorKind.TIMEOUT, True),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
    ],
)
async def test_set_pir_sensitivity_write_failure(
    record: DeviceRecord,
    device: MagicMock,
    error: Exception,
    kind: ErrorKind,
    unknown: bool,
) -> None:
    """Report uncertain writes without repeating them or leaking device errors."""
    device.vapix.serial_number = record.serial
    device.vapix.pir_sensor_configuration.list_sensors = AsyncMock(
        return_value={"0": PirSensorConfiguration("0", True, 0.5)}
    )
    device.vapix.api_request_once = AsyncMock(side_effect=error)
    with pytest.raises(OperationError) as exc:
        await operations.set_pir_sensitivity(record, 0, 0.5, 1, confirmed=True)
    assert exc.value.kind == kind
    assert exc.value.outcome_unknown is unknown
    assert "secret" not in str(exc.value)
    device.vapix.api_request_once.assert_awaited_once()


async def test_set_pir_sensitivity_through_real_handlers(
    record: DeviceRecord, axis_device: AxisDevice, http_route_mock: HttpRouteMock
) -> None:
    """Verify identity, discovery, and the single actual PIR write over HTTP."""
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
        json={
            "apiVersion": "1.0",
            "context": "",
            "data": {"propertyList": properties},
        }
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
                    {"id": "pir-sensor-configuration", "name": "PIR", "version": "1.0"}
                ]
            },
        }
    )
    pir = http_route_mock.post("/axis-cgi/pirsensor.cgi")
    assert isinstance(pir, Route)

    def reply(request) -> None:
        body = json.loads(request.content)
        if body["method"] == "listSensors":
            pir.respond(
                json={
                    "apiVersion": "1.0",
                    "context": "",
                    "method": "listSensors",
                    "data": {
                        "sensors": [
                            {
                                "id": 0,
                                "sensitivityConfigurable": True,
                                "sensitivity": 0.5,
                            }
                        ]
                    },
                }
            )
        else:
            assert body["method"] == "setSensitivity"
            assert body["params"] == {"id": 0, "sensitivity": 0.75}
            pir.respond(
                json={"apiVersion": "1.0", "context": "", "method": "setSensitivity"}
            )

    pir.expect_request(reply)
    await operations.set_pir_sensitivity(record, 0, 0.5, 0.75, confirmed=True)
    assert pir.call_count == 2
    assert [json.loads(call.request.content)["method"] for call in pir.calls] == [
        "listSensors",
        "setSensitivity",
    ]
