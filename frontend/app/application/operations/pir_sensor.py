"""Change the sensitivity of a device's PIR motion sensors."""

import asyncio
import math
from typing import TYPE_CHECKING

import orjson

from app.application.errors import ErrorKind, OperationError, _failure
from axis.errors import ResponseError
from axis.models.pir_sensor_configuration import SetSensitivityRequest

if TYPE_CHECKING:
    from app.application.records import DeviceRecord

from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    RESTART_REQUEST_TIMEOUT,
    _device,
    _identity,
)


async def set_pir_sensitivity(
    record: DeviceRecord,
    sensor_id: int,
    previous: float,
    sensitivity: float,
    *,
    confirmed: bool = False,
) -> None:
    """Set a reviewed sensor's sensitivity on the verified saved device once."""
    if (
        type(sensor_id) is not int
        or type(previous) not in (int, float)
        or type(sensitivity) not in (int, float)
        or not 0 <= previous <= 1
        or not 0 <= sensitivity <= 1
        or not math.isfinite(previous)
        or not math.isfinite(sensitivity)
        or confirmed is not True
    ):
        msg = "PIR sensitivity requires a sensor, values from 0 to 1, and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            await device.vapix.api_discovery.update()
            handler = device.vapix.pir_sensor_configuration
            sensors = await handler.list_sensors()
            sensor = sensors.get(str(sensor_id))
            if (
                sensor is None
                or not sensor.configurable
                or sensor.sensitivity != previous
            ):
                msg = "PIR sensor changed. Refresh before trying again."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                response = await device.vapix.api_request_once(
                    SetSensitivityRequest(sensor_id, sensitivity, handler.api_version)
                )
                payload = orjson.loads(response.data)
                if (
                    not isinstance(payload, dict)
                    or payload.get("method") != "setSensitivity"
                ):
                    msg = "Invalid PIR sensitivity response."
                    raise ResponseError(msg)
                if "error" in payload:
                    error = payload["error"]
                    if (
                        not isinstance(error, dict)
                        or type(error.get("code")) is not int
                    ):
                        msg = "Invalid PIR sensitivity response."
                        raise ResponseError(msg)
                    msg = f"The device rejected the PIR sensitivity change (code {error['code']})."
                    raise OperationError(msg, kind=ErrorKind.OPERATION)
        except OperationError:
            raise
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown or isinstance(exc, ValueError):
                msg = "PIR sensitivity change outcome is unknown. Refresh before trying again."
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
            raise failure from None
