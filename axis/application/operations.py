"""Read device information, manage accounts, and receive events for Axis applications.

These async functions can be used by the CLI or other applications without
terminal prompts. Each operation opens its HTTP connection and closes it when
finished, unless an application runs it as a read that shares connections (see
``axis.application.sessions``). An event listener keeps its connection until
stopped or disconnected.
"""

import asyncio
from base64 import b64decode
from collections.abc import AsyncGenerator, Callable, Generator, Mapping
from contextlib import asynccontextmanager, contextmanager, nullcontext, suppress
from dataclasses import fields, is_dataclass, replace
from datetime import UTC, datetime
from enum import Enum
import math
import re
import time
from typing import IO, TYPE_CHECKING, Any, Literal
from urllib.parse import quote, quote_plus

from aiohttp import ClientSession, TCPConnector
import orjson

from axis.application.acap_catalog import (
    Package,
    UpdateAssessment,
    assess_install,
    assess_update,
    version_key,
)
from axis.application.accounts import (
    _PRIVILEGES,
    AccountChange,
    AccountChangeResult,
    _validate_account,
    _validate_password,
    check_account_answer,
    prepare_account_change,
    validate_account_username,
)
from axis.application.diagnostics import request_trace_configs
from axis.application.errors import ErrorKind, OperationError, _failure
from axis.application.firmware_catalog import FirmwareImage, match_image
from axis.application.records import ConnectionSettings, DeviceRecord, HealthSnapshot
from axis.application.sessions import shared_session
from axis.device import AxisDevice
from axis.errors import (
    ApiError,
    AxisException,
    Forbidden,
    MethodNotAllowed,
    PathNotFound,
    RequestError,
    ResponseError,
)
from axis.interfaces.device_configuration.device_configuration_handler import (
    DeviceConfigurationHandler,
)
from axis.interfaces.events.event_manager import BLACK_LISTED_TOPICS
from axis.interfaces.mqtt import MqttClientHandler
from axis.interfaces.vapix import InterfaceInspectionError, UploadDigestError
from axis.models.applications.application import Application, ApplicationControlError
from axis.models.configuration import AuthScheme, Configuration, WebProtocol
from axis.models.events.event import TOPIC_TO_STATE, EventTopic
from axis.models.firmware_management import (
    AutoCommit,
    FactoryDefaultMode,
    FirmwareManagementError,
    FirmwareStatus,
    UpgradeDefaultMode,
    upgrade_content,
)
from axis.models.parameters.io_port import (
    PORT_CONFIGURATION_PARAMETERS,
    IOPortParam,
    PortAction,
    PortDirection,
)
from axis.models.parameters.param_cgi import ParameterGroup, ParamRequest
from axis.models.pir_sensor_configuration import SetSensitivityRequest
from axis.models.port_cgi import (
    PortActionRequest,
    PortActiveRequest,
    PortConfigurationRequest,
)
from axis.models.port_management import PortConfiguration, SetPortsRequest
from axis.rtsp import Signal

if TYPE_CHECKING:
    from axis.interfaces.api_handler import ApiHandler
    from axis.models.events.event import Event

__all__ = [
    "STARTUP_TIMEOUT",
    "OperationError",
    "apply_account_change",
    "change_account",
    "control_application",
    "discover_mdnssd",
    "firmware_action",
    "health",
    "identify",
    "install_application",
    "list_accounts",
    "list_apis",
    "list_applications",
    "list_events",
    "list_interfaces",
    "listen",
    "normalize_payload",
    "parameters",
    "prepare_account_change",
    "probe_device",
    "read_architecture",
    "read_configuration_documentation",
    "read_configuration_resource",
    "read_firmware",
    "read_health",
    "read_interface",
    "read_mdnssd_property",
    "read_port_states",
    "restart_device",
    "set_managed_port",
    "set_mdnssd_setting",
    "set_pir_sensitivity",
    "set_port_configuration",
    "set_port_state",
    "upgrade_firmware",
    "validate_account_username",
]

STARTUP_TIMEOUT = 30.0
RESTART_PREFLIGHT_TIMEOUT = 20.0
RESTART_REQUEST_TIMEOUT = 30.0
_SENSITIVE = (
    "password",
    "passwd",
    "pwd",
    "secret",
    "token",
    "credential",
    "auth",
    "cookie",
    "privatekey",
    "apikey",
    "accesskey",
    "passphrase",
    "username",
)


@asynccontextmanager
async def _device(settings: ConnectionSettings) -> AsyncGenerator[AxisDevice]:
    try:
        settings = replace(settings)
        shared = shared_session(settings.verify_ssl)
        async with (
            ClientSession(
                connector=TCPConnector(ssl=settings.verify_ssl),
                trace_configs=request_trace_configs() or None,
            )
            if shared is None
            else nullcontext(shared)
        ) as session:
            yield AxisDevice(
                Configuration(
                    session=session,
                    host=settings.host,
                    username=settings.username,
                    password=settings.password,
                    port=settings.port,
                    web_proto=WebProtocol(settings.web_proto),
                    verify_ssl=settings.verify_ssl,
                    is_companion=settings.is_companion,
                    auth_scheme=AuthScheme(settings.auth_scheme),
                    websocket_enabled=settings.websocket_enabled,
                    websocket_force=settings.websocket_force,
                )
            )
    except OperationError:
        raise
    except ApiError as exc:
        text = "".join(char for char in exc.message if char.isprintable())
        reason = _redact_text(text, settings.password).strip()[:200].rstrip(".")
        msg = (
            f"The device reported an error: {reason or 'no reason given'} "
            f"(code {exc.code})."
        )
        raise OperationError(
            msg, kind=ErrorKind.OPERATION, device_code=exc.code
        ) from None
    except Exception as exc:  # noqa: BLE001 - safe application boundary
        raise _failure(exc) from None


def _private(key: str) -> bool:
    normalized = re.sub(r"[^a-z0-9]", "", key.lower())
    return (
        any(part.startswith("_") for part in key.split("."))
        or normalized in {"config", "configuration", "session", "auth", "user"}
        or any(part in normalized for part in _SENSITIVE)
    )


def _serialize(value: object, password: str = "") -> object:
    if isinstance(value, datetime):
        value = value.isoformat()
    if isinstance(value, Enum):
        return _serialize(value.value, password)
    if is_dataclass(value) and not isinstance(value, type):
        return {
            field.name: _serialize(getattr(value, field.name), password)
            for field in fields(value)
            if not _private(field.name)
        }
    if isinstance(value, Mapping):
        return {
            _redact_text(str(key), password): _serialize(item, password)
            for key, item in value.items()
            if not _private(str(key))
        }
    if isinstance(value, (list, tuple, set, frozenset)):
        return [_serialize(item, password) for item in value]
    if isinstance(value, bytes):
        value = value.decode(errors="replace")
    if isinstance(value, str):
        return _redact_text(value, password)
    if value is None or isinstance(value, (bool, int, float)):
        return value
    msg = "Unsupported device response."
    raise OperationError(msg, kind=ErrorKind.RESPONSE)


def _redact_auth(match: re.Match[str]) -> str:
    if match[1].casefold() == "basic":
        token = match[2]
        try:
            credentials = b64decode(token + "=" * (-len(token) % 4), validate=True)
        except ValueError:
            return match[0]
        if b":" not in credentials:
            return match[0]
    return f"{match[1]} [redacted]"


def _redact_text(value: str, password: str) -> str:
    value = re.sub(r"(://)[^/\s]+@", r"\1[redacted]@", value)
    value = re.sub(
        r"(?i)\b(Basic|Bearer)\s+([A-Za-z0-9+/._~-]+={0,2})",
        _redact_auth,
        value,
    )
    if password:
        for secret in {password, quote(password, safe=""), quote_plus(password)}:
            value = value.replace(secret, "[redacted]")
    return value


def normalize_payload(value: object, password: str = "") -> object:
    """Convert device data into JSON-compatible values and hide login details.

    Supply the connection password to redact its raw and URL-encoded forms in
    arbitrary strings and keys. Credential field matching is case-insensitive;
    URL user-info and HTTP Basic/Bearer credentials are redacted independently.
    Basic credentials must decode to a username/password pair, so ordinary API
    names such as Basic Device Information are preserved.
    Unsupported or malformed data raises a safe OperationError.
    """
    try:
        return _serialize(value, password)
    except OperationError:
        raise
    except Exception:  # noqa: BLE001 - normalization is also a public safe boundary
        msg = "Invalid device response."
        raise OperationError(msg, kind=ErrorKind.RESPONSE) from None


def _row(value: object, password: str) -> dict[str, object]:
    result = normalize_payload(value, password)
    if not isinstance(result, dict):
        msg = "Unexpected device response."
        raise OperationError(msg, kind=ErrorKind.RESPONSE)
    return {str(key): item for key, item in result.items()}


async def _identity(device: AxisDevice) -> None:
    try:
        if await device.vapix.basic_device_info.update():
            return
    except AxisException:
        pass
    if not await device.vapix.params.property_handler.update():
        msg = "Device identity is unavailable."
        raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
    with suppress(AxisException):
        await device.vapix.params.brand_handler.update()


async def identify(settings: ConnectionSettings) -> DeviceRecord:
    """Read a device's serial and model, falling back to parameters on older devices."""
    async with _device(settings) as device:
        await _identity(device)
        serial = device.vapix.serial_number.strip()
        if not serial or serial.lower() in {"unknown", "<unknown>", "none", "n/a"}:
            msg = "Device did not provide a valid serial number."
            raise OperationError(msg, kind=ErrorKind.RESPONSE)
        return DeviceRecord(
            serial=serial,
            config=settings,
            model=device.vapix.product_number,
        )


def _text(value: object, password: str) -> str:
    if not isinstance(value, str):
        msg = "Unexpected device identity response."
        raise OperationError(msg, kind=ErrorKind.RESPONSE)
    return _redact_text(value, password)


async def read_health(record: DeviceRecord) -> HealthSnapshot:
    """Read identity and all Basic Device Info fields, with the target and read time."""
    target = record.summary()
    async with _device(record.config) as device:
        await _identity(device)
        password = device.config.password
        information = next(iter(device.vapix.basic_device_info.values()), None)
        return HealthSnapshot(
            device_information=(
                {
                    item.name: _text(getattr(information, item.name), password)
                    for item in fields(information)
                    if item.name != "id"
                }
                if information is not None
                else None
            ),
            firmware_version=_text(device.vapix.firmware_version, password),
            model=_text(device.vapix.product_number, password),
            observed_at=datetime.now(UTC),
            product=_text(device.vapix.product_full_name, password),
            serial=_text(device.vapix.serial_number, password),
            target=target,
        )


async def probe_device(record: DeviceRecord) -> None:
    """Check HTTP reachability only; a response does not verify identity or firmware."""
    async with _device(record.config) as device:
        await device.vapix.probe()


async def read_architecture(record: DeviceRecord) -> str:
    """Read the architecture of the saved device using its identity endpoints."""
    async with _device(record.config) as device:
        await _identity(device)
        if device.vapix.serial_number.strip() != record.serial:
            msg = "Connected device identity differs from the saved target."
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        if device.vapix.basic_device_info.initialized:
            architecture = device.vapix.basic_device_info["0"].architecture
        else:
            architecture = device.vapix.params.property_handler["0"].system_architecture
        if not isinstance(architecture, str) or not architecture.strip():
            msg = "The device did not report its hardware architecture."
            raise OperationError(msg, kind=ErrorKind.RESPONSE)
        return _text(architecture.strip(), device.config.password)


async def health(record: DeviceRecord) -> dict[str, object]:
    """Return serial, model, product, and firmware in the CLI's existing dictionary format."""
    snapshot = await read_health(record)
    return {
        "serial": snapshot.serial,
        "model": snapshot.model,
        "product": snapshot.product,
        "firmware_version": snapshot.firmware_version,
    }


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
            msg = "API discovery is unavailable."
            raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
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


async def application_support(record: DeviceRecord) -> dict[str, object]:
    """Discover the application API, falling back to legacy device properties."""
    async with _device(record.config) as device:
        discovered = await device.vapix.api_discovery.update()
        apis = _api_rows(device) if discovered else None
        if (
            not device.vapix.applications.listed_in_api_discovery
            and not await device.vapix.params.property_handler.update()
        ):
            msg = "Application support could not be determined."
            raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
        return {"apis": apis, "supported": device.vapix.applications.supported}


async def list_applications(record: DeviceRecord) -> list[dict[str, object]]:
    """Read installed applications without initializing unrelated interfaces."""
    async with _device(record.config) as device:
        applications = await device.vapix.applications.list_applications()
        return [_row(app, device.config.password) for app in applications.values()]


async def control_application(
    record: DeviceRecord,
    action: Literal["start", "stop", "restart", "remove"],
    package: str,
    version: str,
    status: str,
    *,
    confirmed: bool = False,
) -> None:
    """Apply one confirmed action to a verified device and reviewed application."""
    if (
        action not in {"start", "stop", "restart", "remove"}
        or not isinstance(package, str)
        or not package
        or not isinstance(version, str)
        or not isinstance(status, str)
        or confirmed is not True
    ):
        msg = "Application actions require a valid target and explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            applications = await device.vapix.applications.list_applications()
            app = applications.get(package)
            if app is None or app.version != version or app.status != status:
                msg = "Application changed. Refresh the list before trying again."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        await _control_application(device, action, package)


async def _control_application(
    device: AxisDevice,
    action: Literal["start", "stop", "restart", "remove"],
    package: str,
) -> None:
    try:
        async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
            await device.vapix.applications.control_application(action, package)
    except ApplicationControlError as exc:
        if exc.code not in {8, 15}:
            msg = f"The device rejected the application action (code {exc.code})."
            raise OperationError(msg, kind=ErrorKind.OPERATION) from None
        msg = "Application action outcome is unknown. Check the application before trying again."
        raise OperationError(msg, outcome_unknown=True) from None
    except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
        failure = _failure(exc, outcome_unknown=True)
        if failure.outcome_unknown:
            msg = "Application action outcome is unknown. Check the application before trying again."
            raise OperationError(msg, kind=failure.kind, outcome_unknown=True) from None
        if failure.kind == ErrorKind.AUTHENTICATION:
            msg = "Device authentication failed. Check the saved credentials."
            raise OperationError(msg, kind=failure.kind) from None
        if failure.kind == ErrorKind.PERMISSION:
            msg = "Administrator permission is required to manage applications."
            raise OperationError(msg, kind=failure.kind) from None
        raise failure from None


async def application_sdks(record: DeviceRecord) -> list[str]:
    """Read the SDKs supported by the saved device."""
    async with _device(record.config) as device:
        return [
            _text(sdk, device.config.password)
            for sdk in await device.vapix.applications.supported_sdks()
        ]


async def application_policy(record: DeviceRecord) -> bool:
    """Read the device's actual unsigned-application policy."""
    async with _device(record.config) as device:
        return await device.vapix.applications.allow_unsigned()


async def set_application_policy(
    record: DeviceRecord, previous: bool, value: bool, *, confirmed: bool = False
) -> None:
    """Change a reviewed policy on the verified saved device once."""
    if type(previous) is not bool or type(value) is not bool or confirmed is not True:
        msg = "Policy changes require confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(
                    msg,
                    kind=ErrorKind.CONFLICT,
                )
            if await device.vapix.applications.allow_unsigned() != previous:
                msg = "Application policy changed. Refresh before trying again."
                raise OperationError(
                    msg,
                    kind=ErrorKind.CONFLICT,
                )
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                result = await device.vapix.applications.set_allow_unsigned(value)
                if result != value:
                    msg = "Unexpected policy value."
                    raise ValueError(msg)
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown or isinstance(exc, ValueError):
                msg = "Policy change outcome is unknown. Check the policy before trying again."
                raise OperationError(
                    msg,
                    kind=failure.kind,
                    outcome_unknown=True,
                ) from None
            raise failure from None


_LICENSE_ERRORS = {
    21: "The license key file is invalid.",
    22: "The device could not save the license key.",
    23: "The device could not remove the license key.",
    24: "The application is not installed.",
    25: "The license key is for a different application.",
    26: "The license key is incompatible with this application version.",
    30: "The license key is for a different device.",
    31: "The license key has expired.",
}


async def manage_application_license(
    record: DeviceRecord,
    package: str,
    version: str,
    status: str,
    license_status: str,
    license_file: IO[bytes] | None = None,
    *,
    confirmed: bool = False,
) -> None:
    """Upload or remove a license on a verified, unchanged application."""
    if (
        confirmed is not True
        or not isinstance(package, str)
        or not package
        or not all(
            isinstance(value, str) for value in (version, status, license_status)
        )
    ):
        msg = "License changes require confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(
                    msg,
                    kind=ErrorKind.CONFLICT,
                )
            app = (await device.vapix.applications.list_applications()).get(package)
            if (
                app is None
                or app.version != version
                or app.status != status
                or app.license_status != license_status
            ):
                msg = "Application changed. Refresh the list before trying again."
                raise OperationError(
                    msg,
                    kind=ErrorKind.CONFLICT,
                )
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                if license_file is None:
                    await device.vapix.applications.remove_license(package)
                else:
                    await device.vapix.applications.upload_license(
                        package, license_file
                    )
        except ApplicationControlError as exc:
            if exc.code != 15:
                raise OperationError(
                    _LICENSE_ERRORS.get(
                        exc.code, f"Device rejected the license (error {exc.code})."
                    ),
                    kind=ErrorKind.OPERATION,
                ) from None
            msg = "License change outcome is unknown. Check the application before trying again."
            raise OperationError(
                msg,
                outcome_unknown=True,
            ) from None
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = "License change outcome is unknown. Check the application before trying again."
                raise OperationError(
                    msg,
                    kind=failure.kind,
                    outcome_unknown=True,
                ) from None
            raise failure from None


_UPLOAD_ERRORS = {
    1: "The application package is invalid.",
    2: "Package verification failed (error 2): its signature is missing or invalid. Obtain a correctly signed package and check applications before trying again.",
    3: "The package is too large or the device disk is full.",
    5: "The package is incompatible with this device.",
    10: "Installation failed; inspect the device system log.",
    12: "Another application upload is in progress.",
    13: "The package requires a user or group that is not allowed.",
    14: "An application with the same name but different capitalization exists.",
    15: "The installation timed out and its outcome is unknown.",
    27: "The device rejected the upgrade (error 27): the package vendor ID does not match the installed application's vendor ID. Obtain an upgrade from the original application vendor.",
    29: "The package manifest or configuration is invalid.",
    51: "The developer-mode serial number does not match this device.",
    52: "The developer-mode vendor changed; the upgrade is not allowed.",
    53: "The application vendor does not match the developer-mode vendor.",
    54: "The developer-mode policy does not allow this manifest.",
}


async def install_application(
    record: DeviceRecord, package: IO[bytes], *, confirmed: bool = False
) -> None:
    """Upload one confirmed package to the verified saved device."""
    if confirmed is not True:
        msg = "Application installation requires explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        await _upload_application(device, package)


async def _upload_application(device: AxisDevice, package: IO[bytes]) -> None:
    try:
        await device.vapix.applications.upload_application(package)
    except UploadDigestError:
        msg = (
            "The device requires digest auth-int, which cannot stream this package. "
            "Check applications before trying again."
        )
        raise OperationError(
            msg, kind=ErrorKind.UNSUPPORTED, outcome_unknown=True
        ) from None
    except ApplicationControlError as exc:
        detail = _UPLOAD_ERRORS.get(exc.code, f"Device reported error {exc.code}.")
        msg = (
            detail
            if exc.code == 2
            else f"{detail} Check applications before trying again."
        )
        raise OperationError(msg, outcome_unknown=True, device_code=exc.code) from None
    except Exception as exc:  # noqa: BLE001 - device write may have begun
        failure = _failure(exc, outcome_unknown=True)
        if failure.outcome_unknown:
            msg = "Installation outcome is unknown. Check applications before trying again."
            raise OperationError(msg, kind=failure.kind, outcome_unknown=True) from None
        if failure.kind == ErrorKind.AUTHENTICATION:
            msg = "Device authentication failed. Check the saved credentials."
            raise OperationError(msg, kind=failure.kind) from None
        if failure.kind == ErrorKind.PERMISSION:
            msg = "Administrator permission is required to install applications."
            raise OperationError(msg, kind=failure.kind) from None
        raise failure from None


async def _acap_device_info(
    device: AxisDevice, record: DeviceRecord
) -> tuple[str, str, bool | None]:
    await _identity(device)
    if device.vapix.serial_number.strip() != record.serial:
        msg = "Connected device identity differs from the saved target."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    if device.vapix.basic_device_info.initialized:
        architecture = device.vapix.basic_device_info["0"].architecture
    else:
        architecture = device.vapix.params.property_handler["0"].system_architecture
    firmware = device.vapix.firmware_version
    try:
        policy = await device.vapix.applications.allow_unsigned()
    except Forbidden, MethodNotAllowed, PathNotFound, ResponseError:
        policy = None
    return architecture.strip(), firmware.strip(), policy


async def application_updates(
    record: DeviceRecord, packages: list[Package]
) -> list[dict[str, object]]:
    """Compare local packages with installed applications on a verified device."""
    if not packages:
        return []
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            architecture, firmware, policy = await _acap_device_info(device, record)
            installed = await device.vapix.applications.list_applications()
        results: list[dict[str, object]] = []
        for app in installed.values():
            candidates: list[tuple[Package, UpdateAssessment]] = []
            replacements: dict[str, UpdateAssessment] = {}
            for package in packages:
                if package.name != app.name:
                    continue
                assessment = assess_update(
                    package,
                    app.name,
                    app.version,
                    architecture,
                    firmware,
                    policy,
                    app.vendor,
                )
                if assessment is None:
                    continue
                replacement = assess_install(package, architecture, firmware, policy)
                if replacement is not None:
                    replacements[package.digest] = replacement
                candidates.append((package, assessment))
            if candidates:
                ranked = _rank_acap_candidates(candidates)
                for candidate in ranked:
                    replacement = replacements.get(candidate["package"]["digest"])
                    if replacement is not None:
                        candidate["replacement"] = _assessment_details(replacement)
                results.append(
                    {
                        "name": _text(app.name, device.config.password),
                        "version": _text(app.version, device.config.password),
                        "status": app.status.value,
                        "candidates": ranked,
                    }
                )
        return results


def _rank_acap_candidates(
    candidates: list[tuple[Package, UpdateAssessment]],
) -> list[dict[str, Any]]:
    candidates.sort(
        key=lambda item: (
            version_key(item[0].version) or (-1,),
            -item[1].severity,
            -len(item[1].warnings),
        ),
        reverse=True,
    )
    return [
        {
            "package": package.public(),
            **_assessment_details(assessment),
            "downgrade": assessment.downgrade,
        }
        for package, assessment in candidates
    ]


def _assessment_details(assessment: UpdateAssessment) -> dict[str, Any]:
    return {
        "warnings": assessment.warnings,
        "findings": [
            {"kind": finding.kind, "message": finding.message}
            for finding in assessment.findings
        ],
    }


async def application_install_candidates(
    record: DeviceRecord, packages: list[Package]
) -> list[dict[str, Any]]:
    """Find catalog packages that do not target an installed application."""
    if not packages:
        return []
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            architecture, firmware, policy = await _acap_device_info(device, record)
            installed = await device.vapix.applications.list_applications()
        candidates = []
        for package in packages:
            if package.name in installed:
                continue
            assessment = assess_install(package, architecture, firmware, policy)
            if assessment is not None:
                candidates.append((package, assessment))
        return _rank_acap_candidates(candidates)


async def install_catalog_application(
    record: DeviceRecord,
    stream: IO[bytes],
    package: Package,
    *,
    confirmed: bool = False,
    reviewed_warnings: tuple[str, ...] = (),
) -> None:
    """Install a reviewed catalog package only if it is still a new application."""
    if confirmed is not True:
        msg = "Application installation requires explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            architecture, firmware, policy = await _acap_device_info(device, record)
            installed = await device.vapix.applications.list_applications()
            if package.name in installed:
                msg = "Application is already installed. Refresh before continuing."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            assessment = assess_install(package, architecture, firmware, policy)
            if assessment is None:
                msg = "Package identity or architecture is no longer applicable."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            if assessment.warnings != reviewed_warnings:
                msg = "Compatibility warnings changed. Refresh before installing."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        await _upload_application(device, stream)


async def update_application(
    record: DeviceRecord,
    stream: IO[bytes],
    package: Package,
    version: str,
    status: str,
    *,
    confirmed: bool = False,
    reviewed_warnings: tuple[str, ...] = (),
    reviewed_vendor: str,
) -> None:
    """Update an existing, unchanged application using an inspected snapshot."""
    if confirmed is not True:
        msg = "Application updates require explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            architecture, firmware, policy = await _acap_device_info(device, record)
            applications = await device.vapix.applications.list_applications()
            _check_update(
                device,
                applications,
                package,
                version,
                status,
                reviewed_vendor,
                reviewed_warnings,
                architecture,
                firmware,
                policy,
            )
        await _upload_application(device, stream)


def _check_update(
    device: AxisDevice,
    applications: Mapping[str, Application],
    package: Package,
    version: str,
    status: str,
    vendor: str,
    warnings: tuple[str, ...],
    architecture: str,
    firmware: str,
    policy: bool | None,
) -> None:
    app = applications.get(package.name)
    if app is None or app.version != version or app.status != status:
        msg = "Application changed. Refresh the list before trying again."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    if _text(app.vendor, device.config.password) != vendor:
        msg = "Application vendor changed. Refresh before updating."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    assessment = assess_update(
        package, app.name, app.version, architecture, firmware, policy, app.vendor
    )
    if assessment is None:
        msg = "Architecture or application no longer matches the package."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    if assessment.warnings != warnings:
        msg = "Compatibility warnings changed. Refresh before updating."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)


async def replace_catalog_application(
    record: DeviceRecord,
    stream: IO[bytes],
    package: Package,
    version: str,
    status: str,
    *,
    remove: bool,
    confirmed: bool = False,
    reviewed_vendor: str,
    reviewed_warnings: tuple[str, ...],
    reviewed_install_warnings: tuple[str, ...],
) -> None:
    """Replace a reviewed application or install its package if already absent."""
    if confirmed is not True or type(remove) is not bool:
        msg = "Replacement requires explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            architecture, firmware, policy = await _acap_device_info(device, record)
            applications = await device.vapix.applications.list_applications()
            if remove:
                _check_update(
                    device,
                    applications,
                    package,
                    version,
                    status,
                    reviewed_vendor,
                    reviewed_warnings,
                    architecture,
                    firmware,
                    policy,
                )
            elif package.name in applications:
                msg = "Application is installed. Refresh before continuing."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            _check_install_assessment(
                package, architecture, firmware, policy, reviewed_install_warnings
            )
        if remove:
            await _control_application(device, "remove", package.name)
            try:
                async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
                    architecture, firmware, policy = await _acap_device_info(
                        device, record
                    )
                    applications = await device.vapix.applications.list_applications()
                    if package.name in applications:
                        msg = "Application is still installed."
                        raise OperationError(msg, kind=ErrorKind.CONFLICT)
                    _check_install_assessment(
                        package,
                        architecture,
                        firmware,
                        policy,
                        reviewed_install_warnings,
                    )
            except Exception as exc:  # noqa: BLE001 - removal was already requested
                failure = _failure(exc)
                msg = "Removal was accepted, but installation was not started. Check applications and review the package before continuing."
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
        try:
            await _upload_application(device, stream)
        except OperationError as exc:
            if not remove:
                raise
            msg = f"Removal was accepted, but installation failed: {exc}"
            raise OperationError(
                msg, kind=exc.kind, outcome_unknown=exc.outcome_unknown
            ) from None


def _check_install_assessment(
    package: Package,
    architecture: str,
    firmware: str,
    policy: bool | None,
    warnings: tuple[str, ...],
) -> None:
    assessment = assess_install(package, architecture, firmware, policy)
    if assessment is None:
        msg = "Package identity or architecture is no longer applicable."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    if assessment.warnings != warnings:
        msg = "Compatibility warnings changed. Refresh before installing."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)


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
            detail = type(cause).__name__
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
        if isinstance(handler, (DeviceConfigurationHandler, MqttClientHandler)):
            if not await _prepare_interface_read(device):
                await device.vapix.initialize()
            if isinstance(handler, MqttClientHandler):
                with _device_errors(device):
                    items = await _read_mqtt(handler)
            else:
                await handler.refresh()
                items = dict(handler.items())
        elif await _read_handler(device, handler):
            items = dict(handler.items())
        else:
            msg = "Device interface is unavailable."
            raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
        payload = normalize_payload(items, device.config.password)
        return _traverse(payload, path) if path else payload


async def read_mdnssd_property(record: DeviceRecord, field: str) -> object:
    """Read one live mDNS-SD property without altering cached settings."""
    if field not in ("enabled", "friendly_name"):
        msg = "Unknown mDNS-SD property."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        configuration = device.vapix.device_configuration
        await configuration.refresh_discovery()
        handler = configuration.mdnssd_handler
        value = (
            await handler.get_enabled()
            if field == "enabled"
            else await handler.get_friendly_name()
        )
        return normalize_payload(value, device.config.password)


async def discover_mdnssd(
    record: DeviceRecord,
    services: list[str],
    scan_seconds: int,
    *,
    confirmed: bool = False,
) -> object:
    """Ask the verified device to scan for the selected mDNS-SD services once."""
    if (
        confirmed is not True
        or not isinstance(services, list)
        or not all(isinstance(service, str) for service in services)
        or type(scan_seconds) is not int
        or not 1 <= scan_seconds <= 15
    ):
        msg = "mDNS-SD discovery requires valid services, duration and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            configuration = device.vapix.device_configuration
            await configuration.refresh_discovery()
        try:
            result = await configuration.mdnssd_handler.discover(services, scan_seconds)
        except Exception as exc:  # noqa: BLE001 - the scan may have started
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = "mDNS-SD discovery outcome is unknown. Check the device before retrying."
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
            raise failure from None
        return normalize_payload(result, device.config.password)


async def set_mdnssd_setting(
    record: DeviceRecord,
    field: str,
    previous: dict[str, object],
    value: object,
    *,
    confirmed: bool = False,
) -> None:
    """Change one reviewed mDNS-SD setting on the verified device."""
    if (
        confirmed is not True
        or not isinstance(previous, dict)
        or set(previous) != {"enabled", "friendly_name"}
        or type(previous["enabled"]) is not bool
        or not isinstance(previous["friendly_name"], str)
        or not (
            (field == "enabled" and type(value) is bool)
            or (field == "friendly_name" and isinstance(value, str))
        )
    ):
        msg = "mDNS-SD changes require valid settings and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            handler = device.vapix.device_configuration.mdnssd_handler
            await handler.refresh()
            current = handler["0"]
            if previous != {
                "enabled": current.enabled,
                "friendly_name": current.friendly_name,
            }:
                msg = "mDNS-SD settings changed. Refresh before trying again."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                if field == "enabled" and isinstance(value, bool):
                    await handler.set_enabled(value)
                elif isinstance(value, str):
                    await handler.set_friendly_name(value)
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = "mDNS-SD change outcome is unknown. Refresh before trying again."
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
            raise failure from None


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


async def _output_port_states(device: AxisDevice) -> dict[str, bool]:
    response = await device.vapix.api_request(ParamRequest(ParameterGroup.IOPORT))
    raw = response.data.get("IOPort")
    if not isinstance(raw, dict):
        msg = "Invalid I/O port parameters."
        raise ResponseError(msg)
    ports = IOPortParam.decode_to_dict([raw])
    outputs = {
        port.id: f"port{int(port.id) + 1}"
        for port in ports.values()
        if port.direction == PortDirection.OUT
        and re.fullmatch(r"0|[1-9][0-9]*", port.id)
    }
    if not outputs:
        return {}
    state_response = await device.vapix.api_request(PortActiveRequest(list(outputs)))
    expected = set(outputs.values())
    states: dict[str, bool] = {}
    try:
        lines = state_response.data.decode("ascii").splitlines()
    except UnicodeDecodeError as exc:
        msg = "Invalid I/O port state response."
        raise ResponseError(msg) from exc
    for line in lines:
        key, separator, value = line.partition("=")
        if (
            separator != "="
            or key not in expected
            or key in states
            or value
            not in {
                "active",
                "inactive",
            }
        ):
            msg = "Invalid I/O port state response."
            raise ResponseError(msg)
        states[key] = value == "active"
    if states.keys() != expected:
        msg = "Incomplete I/O port state response."
        raise ResponseError(msg)
    return {port: states[key] for port, key in outputs.items()}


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


async def restart_device(record: DeviceRecord, *, confirmed: bool = False) -> None:
    """Restart a verified saved device once, using its advertised reboot API."""
    if confirmed is not True:
        msg = "Device restart requires explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            discovered = await device.vapix.api_discovery.update()
            use_firmware = discovered and device.vapix.firmware_management.supported
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                if use_firmware:
                    await device.vapix.firmware_management.reboot()
                else:
                    await device.vapix.restart_cgi.restart()
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            failure = _failure(exc, outcome_unknown=True)
            if failure.outcome_unknown:
                msg = (
                    "Restart outcome is unknown. Check the device before trying again."
                )
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
            if failure.kind == ErrorKind.AUTHENTICATION:
                msg = "Device authentication failed. Check the saved credentials."
                raise OperationError(msg, kind=failure.kind) from None
            if failure.kind == ErrorKind.PERMISSION:
                msg = "Administrator permission is required to restart this device."
                raise OperationError(msg, kind=failure.kind) from None
            raise failure from None


async def _firmware_preflight(
    device: AxisDevice, record: DeviceRecord, *, allow_legacy: bool = False
) -> bool:
    await _identity(device)
    if device.vapix.serial_number.strip() != record.serial:
        msg = "Connected device identity differs from the saved target."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    modern = (
        await device.vapix.api_discovery.update()
        and device.vapix.firmware_management.supported
    )
    if not modern and not allow_legacy:
        msg = "Firmware management is unavailable on this device."
        raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
    return modern


def _legacy_firmware_status(device: AxisDevice) -> dict[str, object]:
    version = _text(device.vapix.firmware_version, device.config.password).strip()
    if not version or version.lower() in {"unknown", "<unknown>", "none", "n/a"}:
        msg = "The device did not report its installed firmware version."
        raise OperationError(msg, kind=ErrorKind.RESPONSE)
    return {
        "active_firmware_version": version,
        "active_firmware_part": None,
        "inactive_firmware_version": None,
        "is_committed": None,
        "pending_commit": None,
        "time_to_rollback": None,
        "last_upgrade_at": None,
    }


def _firmware_review(status: FirmwareStatus, password: str) -> dict[str, object]:
    result = _row(status, password)
    result.pop("time_to_rollback")
    return result


async def read_firmware(record: DeviceRecord) -> dict[str, object]:
    """Read modern status, or installed version with null legacy-only unknowns.

    A null active_firmware_part identifies the legacy upgrade API. Legacy
    devices have no modern status, API versions, or commit/rollback controls.
    """
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            modern = await _firmware_preflight(device, record, allow_legacy=True)
            if not modern:
                return {"status": _legacy_firmware_status(device), "versions": []}
            handler = device.vapix.firmware_management
            status = await handler.status()
            versions = await handler.supported_versions()
        return {
            "status": _row(status, device.config.password),
            "versions": normalize_payload(versions, device.config.password),
        }


def _firmware_failure(exc: Exception) -> OperationError:
    if isinstance(exc, FirmwareManagementError):
        return OperationError(
            f"Device rejected the firmware operation (code {exc.code}). "
            "Refresh firmware status before trying again.",
            kind=ErrorKind.OPERATION,
            device_code=exc.code,
        )
    failure = _failure(exc, outcome_unknown=True)
    if failure.outcome_unknown:
        return OperationError(
            "Firmware operation outcome is unknown. Check the device before trying again.",
            kind=failure.kind,
            outcome_unknown=True,
        )
    return failure


async def _check_firmware_review(
    device: AxisDevice, previous: dict[str, object]
) -> FirmwareStatus:
    status = await device.vapix.firmware_management.status()
    reviewed = _firmware_review(status, device.config.password)
    if reviewed != previous or any(
        type(previous[key]) is not type(value) for key, value in reviewed.items()
    ):
        msg = "Firmware status changed. Refresh before trying again."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    return status


async def firmware_action(
    record: DeviceRecord,
    action: Literal["commit", "rollback", "purge", "stop_auto", "factory_default"],
    previous: dict[str, object],
    *,
    mode: FactoryDefaultMode = "soft",
    confirmed: bool = False,
) -> None:
    """Perform a confirmed firmware action once after checking the reviewed status."""
    if (
        action not in {"commit", "rollback", "purge", "stop_auto", "factory_default"}
        or mode not in {"soft", "hard"}
        or not isinstance(previous, dict)
        or confirmed is not True
    ):
        msg = "Firmware action requires valid options and explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _firmware_preflight(device, record)
            status = await _check_firmware_review(device, previous)
            if (
                (
                    action in {"rollback", "purge"}
                    and status.inactive_firmware_version is None
                )
                or (action == "purge" and status.is_committed is not True)
                or (action == "commit" and status.is_committed is not False)
                or (action == "stop_auto" and status.time_to_rollback is None)
            ):
                msg = "The firmware action is not available for the current status."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        try:
            async with asyncio.timeout(RESTART_REQUEST_TIMEOUT):
                handler = device.vapix.firmware_management
                if action == "factory_default":
                    await handler.factory_default(mode)
                else:
                    await getattr(handler, action)()
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            raise _firmware_failure(exc) from None


async def upgrade_firmware(
    record: DeviceRecord,
    firmware: IO[bytes],
    previous: dict[str, object],
    *,
    factory_default_mode: UpgradeDefaultMode = "none",
    auto_commit: AutoCommit = "default",
    auto_rollback: str = "default",
    confirmed: bool = False,
    reviewed_image: FirmwareImage | None = None,
) -> str:
    """Upload a confirmed firmware image once after checking the reviewed status."""
    if confirmed is not True or not isinstance(previous, dict):
        msg = "Firmware upgrade requires reviewed status and explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    try:
        upgrade_content(
            factory_default_mode=factory_default_mode,
            auto_commit=auto_commit,
            auto_rollback=auto_rollback,
        )
    except ValueError as exc:
        raise OperationError(str(exc), kind=ErrorKind.VALIDATION) from None
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            modern = await _firmware_preflight(device, record, allow_legacy=True)
            if reviewed_image is not None:
                basic = device.vapix.basic_device_info
                hardware_id = basic["0"].hardware_id if basic.initialized else ""
                if not match_image(
                    reviewed_image, device.vapix.product_number, hardware_id
                ):
                    msg = "Firmware no longer matches this device. Refresh before upgrading."
                    raise OperationError(msg, kind=ErrorKind.CONFLICT)
            if modern:
                status = await _check_firmware_review(device, previous)
                if status.is_committed is False:
                    msg = "Commit the active firmware before upgrading."
                    raise OperationError(msg, kind=ErrorKind.CONFLICT)
            else:
                reviewed = _legacy_firmware_status(device)
                reviewed.pop("time_to_rollback")
                if reviewed != previous:
                    msg = "Firmware status changed. Refresh before trying again."
                    raise OperationError(msg, kind=ErrorKind.CONFLICT)
                if (
                    factory_default_mode == "soft"
                    or auto_commit != "default"
                    or auto_rollback != "default"
                ):
                    msg = "Legacy upgrades support only preserve settings or hard reset, without automatic commit/rollback options."
                    raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
        try:
            if not modern:
                await device.vapix.firmware_management.upgrade_legacy(
                    firmware, factory_default=factory_default_mode == "hard"
                )
            else:
                return await device.vapix.firmware_management.upgrade(
                    firmware,
                    factory_default_mode=factory_default_mode,
                    auto_commit=auto_commit,
                    auto_rollback=auto_rollback,
                )
        except Exception as exc:  # noqa: BLE001 - write outcome can be uncertain
            raise _firmware_failure(exc) from None
        msg = "Legacy firmware upload sent. The result is unconfirmed; verify the installed version before retrying."
        raise OperationError(msg, kind=ErrorKind.RESPONSE, outcome_unknown=True)


async def parameters(record: DeviceRecord) -> object:
    """Read device parameters with credentials and private fields removed."""
    async with _device(record.config) as device:
        if not await device.vapix.params.update():
            msg = "Device parameters are unavailable."
            raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
        return normalize_payload(
            dict(device.vapix.params.items()), device.config.password
        )


async def list_events(record: DeviceRecord) -> list[dict[str, object]]:
    """List the event types and sources advertised by the device."""
    async with _device(record.config) as device:
        if not await device.vapix.event_instances.update():
            msg = "Device event definitions are unavailable."
            raise OperationError(msg, kind=ErrorKind.UNSUPPORTED)
        return [
            _row(event, device.config.password)
            for event in device.vapix.event_instances.values()
        ]


async def list_accounts(record: DeviceRecord) -> object:
    """List account names and privileges without passwords."""
    async with _device(record.config) as device:
        users = await device.vapix.users.list()
        return {
            username: normalize_payload(user, device.config.password)
            for username, user in users.items()
        }


async def change_account(
    record: DeviceRecord,
    action: str,
    username: str,
    password: str | None = None,
    privilege: str = "viewer",
    *,
    expected_serial: str | None = None,
) -> None:
    """Create, update, or delete an account without a separate review step.

    Retained for existing callers. New applications should prepare an account
    change and use apply_account_change to enforce authorization and target checks.
    """
    _validate_account(action, username, privilege)
    _validate_password(action, password)
    async with _device(record.config) as device:
        if expected_serial is not None:
            await _identity(device)
            if device.vapix.serial_number.strip() != expected_serial:
                msg = "Connected device identity differs from the reviewed target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        users = await device.vapix.users.list()
        if action == "create":
            if username in users:
                msg = "Account already exists."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        elif username not in users:
            msg = "Account does not exist."
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        try:
            if action == "create":
                answer = await device.vapix.users.create(
                    username, pwd=password or "", sgrp=_PRIVILEGES[privilege]
                )
            elif action == "update":
                answer = await device.vapix.users.modify(
                    username, pwd=password, sgrp=_PRIVILEGES[privilege]
                )
            else:
                answer = await device.vapix.users.delete(username)
            check_account_answer(answer)
        except OperationError:
            raise
        except Exception as exc:  # noqa: BLE001 - no secrets or automatic write retries
            raise _failure(exc, outcome_unknown=True) from None


async def apply_account_change(
    record: DeviceRecord,
    intent: AccountChange,
    password: str | None = None,
    *,
    authorized: bool = False,
    confirmed: bool = False,
) -> AccountChangeResult:
    """Apply an approved account change after checking its device and password intent."""
    if authorized is not True:
        msg = "Account changes require explicit authorization."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    if intent.action == "delete" and confirmed is not True:
        msg = "Account deletion requires confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    if not intent.target.same_target(record.summary()):
        msg = "Reviewed device target changed; prepare and review the action again."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    if intent.password_change != (password is not None):
        msg = "Password input does not match the reviewed intention."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    snapshot = replace(record, config=replace(record.config))
    await change_account(
        snapshot,
        intent.action,
        intent.username,
        password,
        intent.privilege,
        expected_serial=intent.target.serial,
    )
    return AccountChangeResult(intent)


_REFERENCE_TOKEN = re.compile(r"[A-Za-z]*(?:Source|Configuration|Profile|Node)Token")


def _reference_token(key: str) -> bool:
    """Return whether a key names an ONVIF reference token, a public identifier.

    Such tokens name a video source, profile, or configuration, for example
    ``VideoSourceConfigurationToken``; they are not credentials.
    """
    return bool(_REFERENCE_TOKEN.fullmatch(key)) and not _private(
        key.removesuffix("Token")
    )


def _live_event_payload(event: Event, password: str) -> dict[str, object]:
    payload = _row(event, password)
    # is_tripped is only meaningful for topics the library maps to binary
    # sensors; for others (such as metadata readings) it reads as an alarm.
    payload.pop("is_tripped", None)
    details = payload.get("data")
    if isinstance(details, dict) and not isinstance(details.get("operation"), str):
        details.pop("operation", None)
    if _private(str(event.data.get("type", ""))):
        payload.pop("state", None)
        if isinstance(details, dict):
            details.pop("value", None)
    if _private(event.source) and not _reference_token(event.source):
        payload.pop("id", None)
        if isinstance(details, dict):
            details.pop("source_idx", None)
    payload["library"] = _library_reading(event, hidden="state" not in payload)
    payload["received_at"] = round(time.time() * 1000)
    return payload


def _library_reading(event: Event, *, hidden: bool) -> dict[str, object]:
    """Describe what the event manager does with an event, for library developers.

    Unsupported topics and filtered topics never reach subscribers such as Home
    Assistant. For delivered events, ``active`` is the library's ``is_tripped``
    reading and ``rule`` says whether it comes from a topic's explicit state
    mapping or from the generic reading of the value. The reading is left out
    when the event's value is hidden.
    """
    if event.topic_base is EventTopic.UNKNOWN:
        return {"support": "unsupported"}
    if event.topic in BLACK_LISTED_TOPICS:
        return {"support": "filtered"}
    reading: dict[str, object] = {"support": "supported"}
    if not hidden:
        reading["active"] = event.is_tripped
        reading["rule"] = "topic" if event.topic_base in TOPIC_TO_STATE else "value"
    return reading


async def listen(
    record: DeviceRecord,
    emit: Callable[[object], None],
    topic: str | None = None,
    stream_mode: str = "auto",
    *,
    all_events: bool = False,
    on_ready: Callable[[], None] | None = None,
    on_transport: Callable[[str], None] | None = None,
) -> None:
    """Send each received event to a callback until cancelled or the stream fails.

    ``auto`` preserves stored WebSocket settings; ``rtsp`` disables WebSockets,
    ``event`` forces WebSocket, and ``prefer`` selects it when advertised.
    ``all_events`` includes topics normally filtered by the event manager.
    STARTUP_TIMEOUT limits the wait for the first healthy connection.
    """
    if stream_mode not in {"auto", "rtsp", "event", "prefer"}:
        msg = "Unknown event stream mode."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        if stream_mode != "auto":
            device.config.websocket_enabled = stream_mode in {"event", "prefer"}
            device.config.websocket_force = stream_mode == "event"
        loop = asyncio.get_running_loop()
        connected: asyncio.Future[None] = loop.create_future()
        finished: asyncio.Future[None] = loop.create_future()

        def fail(message: str, kind: ErrorKind = ErrorKind.CONNECTION) -> None:
            future = finished if connected.done() else connected
            if not future.done():
                future.set_exception(OperationError(message, kind=kind))

        def on_event(event: Event) -> None:
            if topic is not None and event.topic != topic:
                return
            try:
                payload = (
                    _live_event_payload(event, device.config.password)
                    if all_events
                    else normalize_payload(event, device.config.password)
                )
                emit(payload)
            except Exception:  # noqa: BLE001 - callbacks must not strand the listener
                fail("Event callback failed.", ErrorKind.OPERATION)

        def on_signal(signal: Signal) -> None:
            if signal == Signal.FAILED:
                fail("Event stream connection failed.")
            elif signal == Signal.PLAYING and not connected.done():
                try:
                    if on_ready is not None:
                        on_ready()
                except Exception:  # noqa: BLE001 - callbacks must not strand the listener
                    fail("Event callback failed.", ErrorKind.OPERATION)
                else:
                    connected.set_result(None)

        def on_task(task: asyncio.Task[None]) -> None:
            if not task.cancelled() and task.exception() is not None:
                fail("Event stream connection failed.")

        unsubscribe = (
            device.event.subscribe_all(on_event)
            if all_events
            else device.event.subscribe(on_event)
        )
        device.stream.connection_status_callback.append(on_signal)
        tasks: tuple[asyncio.Task[None], ...] = ()
        try:
            try:
                async with asyncio.timeout(STARTUP_TIMEOUT):
                    await device.vapix.api_discovery.update()
                    device.enable_events()
                    if on_transport is not None:
                        on_transport(
                            "websocket" if device.stream.use_websocket else "rtsp"
                        )
                    device.stream.start()
                    tasks = tuple(device.stream.background_tasks)
                    for task in tasks:
                        task.add_done_callback(on_task)
                    await connected
            except TimeoutError:
                msg = "Event stream startup timed out."
                raise OperationError(msg, kind=ErrorKind.TIMEOUT) from None
            await finished
        finally:
            device.stream.connection_status_callback.remove(on_signal)
            tasks = tuple(set(tasks) | device.stream.background_tasks)
            try:
                device.stream.stop()
            finally:
                unsubscribe()
                if tasks:
                    await asyncio.gather(*tasks, return_exceptions=True)
                for future in (connected, finished):
                    if not future.done():
                        future.cancel()
                    elif not future.cancelled():
                        future.exception()


async def listen_live(
    record: DeviceRecord,
    emit: Callable[[object], None],
    on_ready: Callable[[], None],
    on_retry: Callable[[], None] | None = None,
    on_transport: Callable[[str], None] | None = None,
) -> None:
    """Receive all decoded events, falling back from WebSocket to RTSP on failure.

    ``on_transport`` receives ``websocket`` or ``rtsp`` before each connection.
    """
    transport = ""

    def select_transport(selected: str) -> None:
        nonlocal transport
        transport = selected
        if on_transport is None:
            return
        try:
            on_transport(selected)
        except Exception:  # noqa: BLE001 - callbacks must not strand the listener
            msg = "Event callback failed."
            raise OperationError(msg, kind=ErrorKind.OPERATION) from None

    try:
        await listen(
            record,
            emit,
            stream_mode="prefer",
            all_events=True,
            on_ready=on_ready,
            on_transport=select_transport,
        )
    except OperationError as err:
        if transport != "websocket" or err.kind not in {
            ErrorKind.CONNECTION,
            ErrorKind.TIMEOUT,
        }:
            raise
        if on_retry is not None:
            on_retry()
        await listen(
            record,
            emit,
            stream_mode="rtsp",
            all_events=True,
            on_ready=on_ready,
            on_transport=select_transport,
        )
