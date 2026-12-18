"""Read I/O port states and change port states and configuration."""

import asyncio
import re
from typing import TYPE_CHECKING

import orjson

from app.application.errors import ErrorKind, OperationError, _failure
from axis.errors import ResponseError
from axis.models.parameters.io_port import (
    PORT_CONFIGURATION_PARAMETERS,
    IOPortParam,
    PortAction,
    PortDirection,
)
from axis.models.parameters.param_cgi import ParameterGroup, ParamRequest
from axis.models.port_cgi import (
    PortActionRequest,
    PortActiveRequest,
    PortConfigurationRequest,
    decode_active_ports,
)
from axis.models.port_management import PortConfiguration, SetPortsRequest

if TYPE_CHECKING:
    from app.application.records import DeviceRecord
    from axis.device import AxisDevice

from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    RESTART_REQUEST_TIMEOUT,
    _device,
    _identity,
)


async def _output_port_states(device: AxisDevice) -> dict[str, bool]:
    parameters = await device.vapix.api_request(ParamRequest(ParameterGroup.IOPORT))
    raw = parameters.data.get("IOPort")
    if not isinstance(raw, dict):
        msg = "Invalid I/O port parameters."
        raise ResponseError(msg)
    ports = IOPortParam.decode_to_dict([raw])
    outputs = [
        port.id
        for port in ports.values()
        if port.direction == PortDirection.OUT
        and re.fullmatch(r"0|[1-9][0-9]*", port.id)
    ]
    if not outputs:
        return {}
    response = await device.vapix.api_request(PortActiveRequest(outputs))
    return decode_active_ports(response.data, outputs)


async def read_port_states(record: DeviceRecord) -> dict[str, bool]:
    """Read the current active state of each output on the verified device."""
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            return await _output_port_states(device)


async def set_managed_port(
    record: DeviceRecord,
    port_id: str,
    previous: dict[str, object],
    settings: dict[str, str],
    *,
    confirmed: bool = False,
) -> None:
    """Apply reviewed I/O Port Management settings once on the verified device."""
    string_fields = {"direction", "name", "normal_state", "state", "usage"}
    bool_fields = {"configurable", "readonly"}
    if (
        not isinstance(port_id, str)
        or not port_id
        or not isinstance(previous, dict)
        or set(previous) != string_fields | bool_fields
        or any(not isinstance(previous[key], str) for key in string_fields)
        or any(type(previous[key]) is not bool for key in bool_fields)
        or not isinstance(settings, dict)
        or not settings
        or any(
            key not in string_fields or not isinstance(value, str)
            for key, value in settings.items()
        )
        or (
            "direction" in settings and settings["direction"] not in {"input", "output"}
        )
        or any(
            key in settings and settings[key] not in {"open", "closed"}
            for key in ("normal_state", "state")
        )
        or ("state" in settings and len(settings) != 1)
        or confirmed is not True
    ):
        msg = "I/O port changes require valid reviewed settings and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            await device.vapix.api_discovery.update()
            handler = device.vapix.io_port_management
            port = (await handler.get_ports()).get(port_id)
            compare_state = "state" in settings or (
                "normal_state" in settings
                and (
                    previous["direction"] == "output"
                    or settings.get("direction") == "output"
                )
            )
            if (
                port is None
                or port.readonly is not False
                or any(
                    getattr(port, key) != previous[key]
                    for key in string_fields | bool_fields
                    if key != "state" or compare_state
                )
                or ("direction" in settings and not port.configurable)
                or (
                    "state" in settings
                    and (
                        port.direction != "output"
                        or port.state not in {"open", "closed"}
                        or settings["state"] == port.state
                    )
                )
            ):
                msg = "I/O port changed or is read-only. Refresh before trying again."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                result = await device.vapix.api_request_once(
                    SetPortsRequest(
                        PortConfiguration(
                            port_id,
                            usage=settings.get("usage"),
                            direction=settings.get("direction"),
                            name=settings.get("name"),
                            normal_state=settings.get("normal_state"),
                            state=settings.get("state"),
                        ),
                        api_version=handler.api_version,
                    )
                )
                try:
                    payload = orjson.loads(result.data)
                except orjson.JSONDecodeError as exc:
                    msg = "Invalid setPorts response."
                    raise ResponseError(msg) from exc
                if not isinstance(payload, dict) or payload.get("method") != "setPorts":
                    msg = "Invalid setPorts response."
                    raise ResponseError(msg)
                if "error" in payload:
                    error = payload["error"]
                    if (
                        not isinstance(error, dict)
                        or type(error.get("code")) is not int
                    ):
                        msg = "Invalid setPorts error response."
                        raise ResponseError(msg)
                    msg = (
                        f"I/O port change was rejected (code {error['code']}) and "
                        "may be partially applied. Refresh before trying again."
                    )
                    raise OperationError(
                        msg, kind=ErrorKind.OPERATION, outcome_unknown=True
                    )
                data = payload.get("data")
                if not isinstance(data, dict) or data.get("ports") != [port_id]:
                    msg = "Invalid setPorts response."
                    raise ResponseError(msg)
        except OperationError:
            raise
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = "I/O port change outcome is unknown. Refresh before trying again."
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
            raise failure from None


async def set_port_state(
    record: DeviceRecord,
    port_id: str,
    previous: bool,
    active: bool,
    *,
    confirmed: bool = False,
) -> None:
    """Change one reviewed output once after verifying its device and state."""
    if (
        not isinstance(port_id, str)
        or not re.fullmatch(r"0|[1-9][0-9]*", port_id)
        or type(previous) is not bool
        or type(active) is not bool
        or previous == active
        or confirmed is not True
    ):
        msg = "Output changes require a port, changed state, and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            states = await _output_port_states(device)
            if states.get(port_id) is not previous:
                msg = "Output state or direction changed. Refresh before trying again."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                result = await device.vapix.api_request_once(
                    PortActionRequest(
                        port_id, PortAction.HIGH if active else PortAction.LOW
                    )
                )
                if result.data.strip():
                    msg = (
                        "Output change outcome is unknown. Refresh before trying again."
                    )
                    raise OperationError(
                        msg, kind=ErrorKind.OPERATION, outcome_unknown=True
                    )
        except OperationError:
            raise
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = "Output change outcome is unknown. Refresh before trying again."
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
            raise failure from None


async def set_port_configuration(
    record: DeviceRecord,
    port_id: str,
    previous: dict[str, str],
    configurable: bool,
    settings: dict[str, str],
    *,
    confirmed: bool = False,
) -> None:
    """Update reviewed I/O parameters once on the verified saved device."""
    choices = {
        "direction": {"input", "output"},
        "input_trigger": {"open", "closed"},
        "output_active": {"open", "closed"},
        "output_button": {"none", "pulse", "actinact"},
        "output_mode": {"monostable", "bistable"},
    }
    if (
        not isinstance(port_id, str)
        or not re.fullmatch(r"[0-9]+", port_id)
        or (len(port_id) > 1 and port_id[0] == "0")
        or type(configurable) is not bool
        or confirmed is not True
        or not isinstance(previous, dict)
        or not isinstance(settings, dict)
        or not settings
        or any(
            key not in PORT_CONFIGURATION_PARAMETERS or not isinstance(value, str)
            for key, value in previous.items()
        )
        or any(
            key not in previous
            or not isinstance(value, str)
            or (key in choices and value not in choices[key])
            or (
                key in {"output_delay_time", "output_pulse_time"}
                and re.fullmatch(r"-?[0-9]+", value) is None
            )
            for key, value in settings.items()
        )
    ):
        msg = "Port configuration requires valid reported settings and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            response = await device.vapix.api_request(
                ParamRequest(ParameterGroup.IOPORT)
            )
            raw = response.data.get("IOPort", {}).get(f"I{port_id}")
            port = (
                IOPortParam.decode_to_dict([{f"I{port_id}": raw}])[port_id]
                if isinstance(raw, dict)
                else None
            )
            if (
                port is None
                or port.port_settings != previous
                or port.configurable != configurable
                or (
                    not port.configurable and ({"direction", "usage"} & settings.keys())
                )
            ):
                msg = "Port settings changed or are unavailable. Refresh before trying again."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                result = await device.vapix.api_request_once(
                    PortConfigurationRequest(port_id, settings)
                )
                if result.data.strip() != b"OK":
                    msg = "Port configuration outcome is unknown. Refresh before trying again."
                    raise OperationError(
                        msg, kind=ErrorKind.OPERATION, outcome_unknown=True
                    )
        except OperationError:
            raise
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = "Port configuration outcome is unknown. Refresh before trying again."
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
            raise failure from None
