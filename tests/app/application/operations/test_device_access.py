"""Test reading device identity and health, and the errors shown when a device cannot be used."""

import asyncio
from dataclasses import FrozenInstanceError, asdict, replace
from datetime import UTC, datetime
import json
from ssl import SSLError
from typing import TYPE_CHECKING, get_type_hints
from unittest.mock import AsyncMock, MagicMock

from aiohttp import ClientConnectionError, ClientPayloadError, web
import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from app.application.records import ConnectionSettings, DeviceRecord
from axis.errors import (
    Forbidden,
    HttpError,
    LoginRequired,
    MethodNotAllowed,
    PathNotFound,
    RequestError,
    ResponseError,
    ServerError,
    Unauthorized,
)
from axis.models.configuration import AuthScheme, Configuration, WebProtocol

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable


async def test_probe_device_only_checks_reachability(
    record: DeviceRecord, device: MagicMock
) -> None:
    """A pong does not read identity or turn a transport failure into success."""
    device.vapix.probe = AsyncMock()
    await operations.probe_device(record)
    device.vapix.probe.assert_awaited_once()
    device.vapix.basic_device_info.update.assert_not_awaited()
    device.vapix.probe.side_effect = TimeoutError()
    with pytest.raises(OperationError) as caught:
        await operations.probe_device(record)
    assert caught.value.kind == ErrorKind.TIMEOUT


@pytest.mark.parametrize("legacy", [False, True])
async def test_read_architecture_uses_device_identity(
    record: DeviceRecord, device: MagicMock, legacy: bool
) -> None:
    """Read the architecture from modern or legacy identity data."""
    device.vapix.serial_number = record.serial
    device.vapix.basic_device_info.update.return_value = not legacy
    device.vapix.basic_device_info.initialized = not legacy
    device.vapix.basic_device_info.__getitem__.return_value = MagicMock(
        architecture="armv7hf"
    )
    device.vapix.params.property_handler.__getitem__.return_value = MagicMock(
        system_architecture="crisv32"
    )
    assert await operations.read_architecture(record) == (
        "crisv32" if legacy else "armv7hf"
    )


async def test_read_architecture_reports_missing_or_wrong_device(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Do not show architecture for an unverified device or a missing value."""
    device.vapix.basic_device_info.initialized = True
    device.vapix.basic_device_info.__getitem__.return_value = MagicMock(
        architecture="  "
    )
    with pytest.raises(OperationError, match="identity differs"):
        await operations.read_architecture(record)
    device.vapix.serial_number = record.serial
    with pytest.raises(OperationError, match="did not report"):
        await operations.read_architecture(record)


@pytest.mark.parametrize("legacy", [False, True])
async def test_read_identity_through_real_handlers(
    record: DeviceRecord, aiohttp_mock_server, legacy: bool
) -> None:
    """Read the real VAPIX models, including legacy param.cgi fallback."""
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
    properties["Architecture"] = "armv7hf"
    properties["Brand"] = f"AXIS {record.config.password}"

    async def basic(request: web.Request) -> web.Response:
        if legacy:
            return web.Response(status=404)
        return web.json_response(
            {"apiVersion": "1.1", "context": "", "data": {"propertyList": properties}}
        )

    async def params(request: web.Request) -> web.Response:
        if (await request.post()).get("group") == "root.Brand":
            return web.Response(status=404)
        return web.Response(
            text=(
                "root.Properties.API.HTTP.Version=3\n"
                "root.Properties.Firmware.BuildDate=date\n"
                "root.Properties.Firmware.BuildNumber=1\n"
                "root.Properties.Firmware.Version=1.0.0\n"
                "root.Properties.System.SerialNumber=SERIAL\n"
                "root.Properties.System.Architecture=crisv32\n"
            )
        )

    mock_server, _ = await aiohttp_mock_server(
        {"/axis-cgi/basicdeviceinfo.cgi": basic, "/axis-cgi/param.cgi": params}
    )
    record.config.host = "127.0.0.1"
    record.config.port = mock_server.port
    record.config.auth_scheme = "basic"
    assert await operations.read_architecture(record) == (
        "crisv32" if legacy else "armv7hf"
    )
    snapshot = await operations.read_health(record)
    assert snapshot.device_information == (
        None
        if legacy
        else {
            "architecture": "armv7hf",
            "brand": "AXIS [redacted]",
            "build_date": "",
            "firmware_version": "",
            "hardware_id": "",
            "product_full_name": "",
            "product_number": "",
            "product_short_name": "",
            "product_type": "",
            "product_variant": "",
            "serial_number": record.serial,
            "soc": "",
            "soc_serial_number": "",
            "web_url": "",
        }
    )


async def test_identify_preserves_configuration_and_owns_session(
    record: DeviceRecord, device: MagicMock
) -> None:
    """All stored transport options survive normalization and the session closes."""
    record.config = ConnectionSettings(
        host="camera.local",
        username="root",
        password="very-secret-value",
        web_proto="https",
        verify_ssl=True,
        is_companion=True,
        auth_scheme="digest",
        websocket_enabled=True,
        websocket_force=True,
    )
    result = await operations.identify(record.config)
    assert result.serial == "CURRENT"
    assert result.model == "M1234"
    assert result.config is record.config
    assert result.config.port == 0
    assert result.config.web_proto == "https"
    assert device.config.port == 443
    assert device.config.web_proto is WebProtocol.HTTPS
    assert device.config.auth_scheme is AuthScheme.DIGEST
    assert device.config.verify_ssl is True
    assert device.connector._ssl is True
    assert device.config.is_companion is True
    assert device.config.websocket_enabled is True
    assert device.config.websocket_force is True
    assert device.config.session.closed
    device.vapix.basic_device_info.update.assert_awaited_once()
    device.vapix.params.property_handler.update.assert_not_awaited()


@pytest.mark.parametrize(
    ("protocol", "port", "resolved", "auth"),
    [("http", 0, 80, "auto"), ("https", 8443, 8443, "basic")],
)
async def test_identify_transport_options(
    record: DeviceRecord,
    device: MagicMock,
    protocol: str,
    port: int,
    resolved: int,
    auth: str,
) -> None:
    """Explicit ports, authentication, and disabled TLS verification are effective."""
    record.config.web_proto = protocol
    record.config.port = port
    record.config.auth_scheme = auth
    await operations.identify(record.config)
    assert device.config.port == resolved
    assert device.config.auth_scheme == auth
    assert device.connector._ssl is False


@pytest.mark.parametrize("basic", [False, PathNotFound("unsupported")])
async def test_identify_legacy_fallback(
    record: DeviceRecord, device: MagicMock, basic: bool | Exception
) -> None:
    """Older firmware falls back to properties and brand without CLI helpers."""
    if isinstance(basic, Exception):
        device.vapix.basic_device_info.update.side_effect = basic
    else:
        device.vapix.basic_device_info.update.return_value = basic
    device.vapix.params.brand_handler.update.side_effect = PathNotFound()
    assert (await operations.identify(record.config)).serial == "CURRENT"
    device.vapix.params.property_handler.update.assert_awaited_once()
    device.vapix.params.brand_handler.update.assert_awaited_once()
    assert device.config.session.closed


@pytest.mark.parametrize(
    "login", [None, PathNotFound(404), RequestError("secret"), ServerError(503)]
)
async def test_identify_unavailable(
    record: DeviceRecord, device: MagicMock, login: Exception | None
) -> None:
    """Failed probes are errors rather than fictitious identification results."""
    device.vapix.basic_device_info.update.return_value = False
    device.vapix.params.property_handler.update.return_value = False
    device.vapix.user_groups.get_user_groups.side_effect = login
    with pytest.raises(
        operations.OperationError, match=r"^Device identity is unavailable\.$"
    ) as caught:
        await operations.identify(record.config)
    assert caught.value.kind == ErrorKind.UNSUPPORTED
    assert device.config.session.closed


@pytest.mark.parametrize("status", [401, 403])
@pytest.mark.parametrize(
    "read",
    [
        lambda record: operations.identify(record.config),
        operations.health,
        operations.read_firmware,
        operations.application_support,
        operations.list_apis,
        operations.list_events,
        operations.parameters,
        lambda record: operations.read_interface(record, "io_port_management"),
    ],
    ids=[
        "identify",
        "health",
        "firmware",
        "applications",
        "apis",
        "events",
        "parameters",
        "interface",
    ],
)
async def test_a_refused_login_is_not_a_missing_api(
    record: DeviceRecord,
    aiohttp_server,
    read: Callable[[DeviceRecord], Awaitable[object]],
    status: int,
) -> None:
    """Every read through the real handlers says that the login is at fault.

    Newer devices answer 403 when failed logins trigger brute force protection.
    """

    async def refuse(_request: web.Request) -> web.Response:
        return web.Response(status=status)

    app = web.Application()
    app.router.add_route("*", "/{tail:.*}", refuse)
    server = await aiohttp_server(app)
    record.config = replace(
        record.config, host=server.host, port=server.port, web_proto="http"
    )
    with pytest.raises(OperationError, match=f"HTTP {status}") as caught:
        await read(record)
    assert caught.value.kind == ErrorKind.AUTHENTICATION


@pytest.mark.parametrize("serial", ["", " ", "UNKNOWN", "<unknown>", "none", "N/A"])
async def test_identify_rejects_unknown_serial(
    record: DeviceRecord, device: MagicMock, serial: str
) -> None:
    """Missing or explicitly unknown serial numbers cannot enter the registry."""
    device.vapix.serial_number = serial
    with pytest.raises(operations.OperationError, match="valid serial"):
        await operations.identify(record.config)


async def test_safe_failure(record: DeviceRecord, device: MagicMock) -> None:
    """Transport exception text and its credential-bearing cause are hidden."""
    device.vapix.basic_device_info.update.side_effect = RuntimeError(
        f"https://root:{record.config.password}@camera"
    )
    with pytest.raises(
        operations.OperationError, match="Device operation failed"
    ) as exc:
        await operations.identify(record.config)
    assert record.config.password not in str(exc.value)
    assert exc.value.__cause__ is None
    assert exc.value.__suppress_context__
    assert device.config.session.closed


async def test_configuration_failure_is_safe(record: DeviceRecord) -> None:
    """Invalid persisted settings do not expose values from configuration errors."""
    record.config.host = "https://camera/path"
    with pytest.raises(operations.OperationError, match="Device operation failed"):
        await operations.identify(record.config)


async def test_configuration_valueerror_redacts_exception(
    record: DeviceRecord, device: MagicMock, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Settings validation ValueErrors inside operations have safe error messages."""
    configuration = MagicMock(side_effect=ValueError(record.config.password))
    monkeypatch.setattr(operations.connection, "Configuration", configuration)
    with pytest.raises(
        operations.OperationError, match="Device operation failed"
    ) as exc:
        await operations.identify(record.config)
    assert record.config.password not in str(exc.value)
    assert exc.value.__suppress_context__
    session = configuration.call_args.kwargs["session"]
    assert session.closed


async def test_health_reads_live_information(
    record: DeviceRecord,
    device: MagicMock,
    capsys: pytest.CaptureFixture[str],
) -> None:
    """Health refreshes identity and never writes output."""
    assert await operations.health(record) == {
        "serial": "CURRENT",
        "model": "M1234",
        "product": "AXIS M1234",
        "firmware_version": "12.1",
    }
    device.vapix.basic_device_info.update.assert_awaited_once()
    assert capsys.readouterr() == ("", "")


async def test_typed_health_retains_target_and_redaction_during_edits(
    record: DeviceRecord, device: MagicMock
) -> None:
    """An in-flight read cannot adopt new selection/credentials or lose redaction."""
    original = record.summary()
    secret = record.config.password
    device.vapix.product_full_name = f"AXIS {secret}"

    async def update() -> bool:
        record.serial = "OTHER"
        record.alias = "Changed"
        record.config.host = "other.local"
        record.config.password = "replacement"
        return True

    device.vapix.basic_device_info.update.side_effect = update
    before = datetime.now(UTC)
    snapshot = await operations.read_health(record)
    assert snapshot.target == original
    assert snapshot.serial == "CURRENT"
    assert snapshot.product == "AXIS [redacted]"
    assert before <= snapshot.observed_at <= datetime.now(UTC)
    assert snapshot.observed_at.tzinfo is UTC
    assert get_type_hints(type(snapshot))["observed_at"] is datetime
    assert device.config.host == original.host
    assert device.config.password == secret
    assert device.config.session.closed
    payload = operations.normalize_payload(snapshot)
    assert isinstance(payload, dict)
    assert payload["observed_at"] == snapshot.observed_at.isoformat()
    assert secret not in json.dumps(payload)
    assert "root" not in json.dumps(asdict(original))
    with pytest.raises(FrozenInstanceError):
        snapshot.serial = "OTHER"


async def test_typed_health_rejects_malformed_identity(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Typed results do not disguise missing identity values as successful strings."""
    device.vapix.firmware_version = None
    with pytest.raises(OperationError) as caught:
        await operations.read_health(record)
    assert caught.value.kind is ErrorKind.RESPONSE
    assert device.config.session.closed


def _request_error(cause: Exception) -> RequestError:
    """Return a RequestError raised from a transport failure, as the library does."""
    error = RequestError("secret")
    error.__cause__ = cause
    return error


@pytest.mark.parametrize(
    ("failure", "kind"),
    [
        (Unauthorized("secret"), ErrorKind.AUTHENTICATION),
        (LoginRequired("secret"), ErrorKind.AUTHENTICATION),
        (Forbidden("secret"), ErrorKind.PERMISSION),
        (SSLError("secret"), ErrorKind.CERTIFICATE),
        (TimeoutError("secret"), ErrorKind.TIMEOUT),
        (RequestError("secret"), ErrorKind.CONNECTION),
        (_request_error(SSLError("secret")), ErrorKind.CERTIFICATE),
        (_request_error(TimeoutError("secret")), ErrorKind.TIMEOUT),
        (_request_error(ClientConnectionError("secret")), ErrorKind.CONNECTION),
        (_request_error(ClientPayloadError("secret")), ErrorKind.RESPONSE),
        (ClientConnectionError("secret"), ErrorKind.CONNECTION),
        (PathNotFound("secret"), ErrorKind.UNSUPPORTED),
        (MethodNotAllowed("secret"), ErrorKind.UNSUPPORTED),
        (ResponseError("secret"), ErrorKind.RESPONSE),
        (ClientPayloadError("secret"), ErrorKind.RESPONSE),
        (HttpError(400), ErrorKind.RESPONSE),
        (ServerError(503), ErrorKind.RESPONSE),
        (ValueError("secret"), ErrorKind.VALIDATION),
        (RuntimeError("secret"), ErrorKind.OPERATION),
    ],
)
async def test_safe_recovery_categories(
    record: DeviceRecord, device: MagicMock, failure: Exception, kind: ErrorKind
) -> None:
    """Adapters get actionable categories without raw exceptions or secret text."""
    device.vapix.api_discovery.update.side_effect = failure
    with pytest.raises(OperationError) as caught:
        await operations.list_apis(record)
    assert caught.value.kind is kind
    assert not caught.value.outcome_unknown
    assert "secret" not in str(caught.value)
    status = getattr(failure, "status", None)
    assert (f"The device answered HTTP {status}." in str(caught.value)) is (
        status is not None
    )
    assert caught.value.__cause__ is None
    assert caught.value.__suppress_context__
    assert device.config.session.closed


def test_unknown_error_category_is_safe(
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Future categories fall back without leaking arbitrary values through logging."""
    with caplog.at_level("DEBUG", logger="app.application.errors"):
        error = OperationError("Safe message", kind="secret-new-category")
    assert error.kind is ErrorKind.UNKNOWN
    assert "secret-new-category" not in caplog.text
    assert "Unknown application error category" in caplog.text


async def test_concurrent_health_owns_independent_targets_and_sessions(
    record: DeviceRecord, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Multiple consumers can await services without global selection or a runner."""
    other = DeviceRecord(
        "OTHER", ConnectionSettings("other.local", "operator", "other")
    )
    ready = asyncio.Event()
    devices: list[MagicMock] = []

    async def update() -> bool:
        await ready.wait()
        return True

    def construct(config: Configuration) -> MagicMock:
        instance = MagicMock(config=config)
        instance.vapix.basic_device_info.update = AsyncMock(side_effect=update)
        instance.vapix.serial_number = (
            "SERIAL" if config.host == "camera.local" else "OTHER"
        )
        instance.vapix.product_number = "M123"
        instance.vapix.product_full_name = "AXIS M123"
        instance.vapix.firmware_version = "12.1"
        devices.append(instance)
        if len(devices) == 2:
            ready.set()
        return instance

    monkeypatch.setattr(operations.connection, "AxisDevice", construct)
    results = await asyncio.gather(
        operations.read_health(record), operations.read_health(other)
    )
    assert [result.target.serial for result in results] == ["SERIAL", "OTHER"]
    assert [result.serial for result in results] == ["SERIAL", "OTHER"]
    assert devices[0].config.session is not devices[1].config.session
    assert all(device.config.session.closed for device in devices)
