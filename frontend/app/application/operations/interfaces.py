"""Read the APIs, interfaces, configuration documents, and parameters a device offers."""

from contextlib import contextmanager
import re
from typing import TYPE_CHECKING, Any

import orjson

from app.application.errors import ErrorKind, OperationError, _failure
from axis.errors import (
    ApiError,
    AxisException,
    HttpError,
    RequestError,
)
from axis.interfaces.device_configuration.device_configuration_handler import (
    DeviceConfigurationHandler,
)
from axis.interfaces.device_service import DeviceServiceHandler
from axis.interfaces.mqtt import MqttClientHandler
from axis.interfaces.siren_and_light import SirenAndLightHandler
from axis.interfaces.vapix import InterfaceInspectionError

if TYPE_CHECKING:
    from collections.abc import Generator

    from app.application.records import DeviceRecord
    from axis.device import AxisDevice
    from axis.interfaces.api_handler import ApiHandler

from app.application.operations.connection import (
    _device,
    _row,
    _unavailable,
    normalize_payload,
)
from app.application.operations.device_services import read_service
from app.application.operations.siren_and_light import read_siren_and_light
from app.application.redaction import _redact_text, hide_passwords


def _api_rows(device: AxisDevice) -> list[dict[str, object]]:
    interfaces = {
        str(handler.api_id): name
        for name, handler in device.vapix.interfaces().items()
        if handler.api_id is not None
    }
    rows = []
    for api in device.vapix.api_discovery.values():
        row = _row(api, device.config.password)
        api_id = row.get("id")
        if isinstance(api_id, str) and api_id in interfaces:
            row["interface_name"] = interfaces[api_id]
        rows.append(row)
    return rows


async def list_apis(record: DeviceRecord) -> list[dict[str, object]]:
    """List advertised APIs and their implemented interface names, without probing."""
    async with _device(record.config) as device:
        if not await device.vapix.api_discovery.update():
            raise await _unavailable(device, "API discovery is unavailable.")
        return _api_rows(device)


async def read_configuration_documentation(
    record: DeviceRecord, api_id: str, major_version: str
) -> dict[str, object]:
    """Fetch one advertised configuration API's documentation without device writes."""
    async with _device(record.config) as device:
        docs = await device.vapix.device_configuration.documentation(
            api_id, major_version
        )
        if any(
            _redact_text(text, device.config.password) != text
            for text in (docs.doc, docs.model, docs.rest_openapi)
        ):
            msg = "Documentation contains sensitive data and cannot be returned intact."
            raise OperationError(msg, kind=ErrorKind.RESPONSE)
        return _row(docs, device.config.password)


async def read_configuration_resource(
    record: DeviceRecord, api_id: str, major_version: str, kind: str
) -> object:
    """Read one advertised resource, redacting sensitive REST configuration."""
    async with _device(record.config) as device:
        content = await device.vapix.device_configuration.resource(
            api_id, major_version, kind
        )
        password = device.config.password
        if kind != "rest_api":
            if _redact_text(content, password) != content:
                msg = "Documentation contains sensitive data and cannot be returned intact."
                raise OperationError(msg, kind=ErrorKind.RESPONSE)
            return content
        try:
            payload: object = orjson.loads(content)
        except orjson.JSONDecodeError as err:
            msg = "Invalid device configuration REST response."
            raise OperationError(msg, kind=ErrorKind.RESPONSE) from err
        if isinstance(payload, dict) and payload.get("status") == "error":
            msg = "Device configuration REST read failed."
            raise OperationError(msg, kind=ErrorKind.RESPONSE)
        return normalize_payload(payload, password)


async def list_interfaces(record: DeviceRecord) -> list[dict[str, object]]:
    """Check which library handlers the device advertises or responds to."""
    async with _device(record.config) as device:
        try:
            states = await device.vapix.inspect_interfaces(
                refresh_discovery=True, probe=True
            )
        except InterfaceInspectionError as exc:
            cause = exc.cause
            failure = _failure(cause)
            detail = (
                f"HTTP {cause.status}"
                if isinstance(cause, HttpError) and cause.status is not None
                else type(cause).__name__
            )
            if exc.decoder:
                detail += f" in {exc.decoder}"
            msg = f"Could not inspect interface {exc.interface} ({detail})."
            raise OperationError(msg, kind=failure.kind) from None
        return [_row(state, device.config.password) for state in states.values()]


def _traverse(value: object, path: str) -> object:
    for token in (part for part in path.split(".") if part):
        if isinstance(value, dict):
            if token not in value:
                msg = "Response path does not exist."
                raise OperationError(msg, kind=ErrorKind.VALIDATION)
            value = value[token]
        elif isinstance(value, list):
            if not token.isdecimal() or int(token) >= len(value):
                msg = "Response path does not exist."
                raise OperationError(msg, kind=ErrorKind.VALIDATION)
            value = value[int(token)]
        else:
            msg = "Response path cannot be traversed."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
    return value


async def _prepare_interface_read(device: AxisDevice) -> bool:
    """Load what one handler read depends on, or return False to initialize fully.

    API discovery supplies handler versions. Basic Device Information supplies
    the product name that marks companion devices, and needs a login, so a
    successful read also confirms the credentials.
    """
    vapix = device.vapix
    try:
        if (
            not await vapix.api_discovery.update()
            or not vapix.basic_device_info.listed_in_api_discovery
            or not await vapix.basic_device_info.update()
        ):
            return False
    except RequestError:
        raise
    except AxisException:
        return False
    if "Companion" in vapix.product_full_name:
        device.config.is_companion = True
    return True


@contextmanager
def _device_errors(device: AxisDevice) -> Generator[None]:
    """Raise errors the device reports, instead of reading them as missing data.

    Use this only around the read the user asked for. Initialization reads many
    APIs, and one that reports an error must not stop the others.
    """
    device.vapix.raise_api_errors = True
    try:
        yield
    finally:
        device.vapix.raise_api_errors = False


async def _read_handler(device: AxisDevice, handler: ApiHandler[Any]) -> bool:
    """Read one handler after a narrow preparation, then after full initialization.

    Connection and timeout errors, and errors the device reports, are raised at
    once, since full initialization would only repeat them.
    """
    if await _prepare_interface_read(device):
        try:
            with _device_errors(device):
                if handler.initialized or await handler.update():
                    return True
        except RequestError, ApiError:
            raise
        except AxisException:
            pass
    await device.vapix.initialize()
    if handler.initialized and len(handler) > 0:
        return True
    # Initialization reads an API that reports an error as empty. Ask again.
    with _device_errors(device):
        return await handler.update()


async def _read_mqtt(handler: MqttClientHandler) -> dict[str, object]:
    """Read MQTT settings, which the library does not load as handler items.

    ``client`` avoids the name ``config``, which normalization removes.
    """
    client = await handler.get_client_status()
    return {
        "client": client.config,
        "event_publication": await handler.get_event_publication_config(),
        "status": {
            "connection_status": client.status.connection_status,
            "state": client.status.state,
        },
    }


async def read_interface(
    record: DeviceRecord, name: str, path: str | None = None
) -> object:
    """Read a handler's data, optionally selecting a value with a dotted path."""
    async with _device(record.config) as device:
        handler = device.vapix.interfaces().get(name)
        if handler is None:
            msg = "Unknown device interface."
            raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
        items: dict[str, object]
        if isinstance(handler, DeviceServiceHandler):
            # Its fields are there to be read, also those that look like a login.
            parts = await read_service(name, handler)
            payload = hide_passwords(parts, device.config.password)
            return _traverse(payload, path) if path else payload
        if isinstance(
            handler,
            (DeviceConfigurationHandler, MqttClientHandler, SirenAndLightHandler),
        ):
            if not await _prepare_interface_read(device):
                await device.vapix.initialize()
            if isinstance(handler, MqttClientHandler):
                with _device_errors(device):
                    items = await _read_mqtt(handler)
            elif isinstance(handler, SirenAndLightHandler):
                with _device_errors(device):
                    items = await read_siren_and_light(handler)
            else:
                await handler.refresh()
                items = dict(handler.items())
        elif await _read_handler(device, handler):
            items = dict(handler.items())
        else:
            raise await _unavailable(device, "Device interface is unavailable.")
        payload = normalize_payload(items, device.config.password)
        return _traverse(payload, path) if path else payload


_PROBE_PATH = re.compile(r"/axis-cgi/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.cgi")
_PROBE_METHOD = re.compile(r"get[A-Z][A-Za-z0-9]*")
_PROBE_VERSION = re.compile(r"[0-9]{1,3}\.[0-9]{1,3}")


def _probe_request(path: str, method: str, api_version: str, params: object) -> bytes:
    """Check a probe and encode its body, refusing anything but a device read."""
    if not _PROBE_PATH.fullmatch(path):
        msg = "The path must be a device CGI, such as /axis-cgi/example.cgi."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    if not _PROBE_METHOD.fullmatch(method):
        msg = "Only read methods, whose names start with get, can be probed."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    if not _PROBE_VERSION.fullmatch(api_version):
        msg = "The API version must look like 1.0."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    if params is not None and not isinstance(params, dict):
        msg = "Parameters must be a JSON object."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    body: dict[str, object] = {
        "apiVersion": api_version,
        "context": "axis-probe",
        "method": method,
    }
    if params:
        body["params"] = params
    return orjson.dumps(body)


def _redact_json(value: object, password: str) -> object:
    """Hide the login password wherever it appears, keeping every field."""
    if isinstance(value, str):
        return _redact_text(value, password)
    if isinstance(value, dict):
        return {
            _redact_text(str(key), password): _redact_json(item, password)
            for key, item in value.items()
        }
    if isinstance(value, list):
        return [_redact_json(item, password) for item in value]
    return value


async def probe_json_api(
    record: DeviceRecord,
    path: str,
    method: str,
    api_version: str = "1.0",
    params: object = None,
) -> object:
    """Send one read to a VAPIX JSON API and return the device's reply as it is.

    Only read methods (``get…``) on the device's own CGI paths are sent, so a
    probe cannot change the device. An error the device reports is part of the
    returned reply, not raised. The login password is redacted from the reply.
    """
    content = _probe_request(path, method, api_version, params)
    async with _device(record.config) as device:
        reply = await device.vapix.request(
            "post",
            path,
            content=content,
            headers={"Content-Type": "application/json"},
        )
    try:
        decoded = orjson.loads(reply)
    except orjson.JSONDecodeError:
        msg = "The device did not answer with JSON."
        raise OperationError(msg, kind=ErrorKind.RESPONSE) from None
    return _redact_json(decoded, record.config.password)


async def parameters(record: DeviceRecord) -> object:
    """Read device parameters with credentials and private fields removed."""
    async with _device(record.config) as device:
        if not await device.vapix.params.update():
            raise await _unavailable(device, "Device parameters are unavailable.")
        return normalize_payload(
            dict(device.vapix.params.items()), device.config.password
        )
