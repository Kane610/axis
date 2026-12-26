"""Manage one device's VAPIX API handlers and send requests through its HTTP session."""

import asyncio
from contextlib import contextmanager
from dataclasses import dataclass
from functools import cached_property
import logging
import re
from types import SimpleNamespace
from typing import TYPE_CHECKING, Any, Literal

import aiohttp
import orjson

from ..errors import (
    ERRORS,
    ApiError,
    AxisException,
    Forbidden,
    HttpError,
    LoginRequired,
    PathNotFound,
    RequestError,
    ResponseError,
    Unauthorized,
    raise_error,
)
from ..models.api import raise_reported_error, raise_reported_fault
from ..models.configuration import AuthScheme
from ..models.pwdgrp_cgi import SecondaryGroup
from .api_discovery import ApiDiscoveryHandler
from .api_handler import ApiHandler, HandlerGroup
from .applications import ApplicationsHandler
from .applications.application_handler import ApplicationHandler
from .applications.fence_guard import FenceGuardHandler
from .applications.loitering_guard import LoiteringGuardHandler
from .applications.motion_guard import MotionGuardHandler
from .applications.object_analytics import ObjectAnalyticsHandler
from .applications.vmd4 import Vmd4Handler
from .basic_device_info import BasicDeviceInfoHandler
from .device_configuration.device_configuration import DeviceConfiguration
from .device_configuration.device_configuration_handler import (
    DeviceConfigurationHandler,
)
from .events.event_instances import EventInstanceHandler
from .firmware_management import FirmwareManagementHandler
from .light_control import LightHandler
from .mqtt import MqttClientHandler
from .parameters.param_cgi import Params
from .pir_sensor_configuration import PirSensorConfigurationHandler
from .port_cgi import Ports
from .port_management import IoPortManagement
from .ptz import PtzControl
from .pwdgrp_cgi import Users
from .restart_cgi import RestartHandler
from .siren_and_light import SirenAndLightHandler
from .stream_profiles import StreamProfilesHandler
from .temperature_control import TemperatureControlHandler
from .user_groups import UserGroups
from .view_areas import ViewAreaHandler
from .virtual_input import VirtualInputHandler

if TYPE_CHECKING:
    from collections.abc import Awaitable, Iterator
    from contextlib import AbstractAsyncContextManager

    from yarl import URL

    from ..device import AxisDevice
    from ..models.api import ApiRequest
    from ..models.stream_profile import StreamProfile
    from .call_service import CallServiceHandler
    from .intercom import IntercomHandler

LOGGER = logging.getLogger(__name__)

REDACTED = "***"
SECRET_NAME_PARTS = ("passphrase", "passwd", "password", "pwd", "secret", "token")
SECRET_LINE = re.compile(
    rb"^([^=\r\n]*(?:" + b"|".join(part.encode() for part in SECRET_NAME_PARTS) + rb")"
    rb"[^=\r\n]*)=[^\r\n]*",
    re.IGNORECASE | re.MULTILINE,
)


def _is_secret(name: str) -> bool:
    """Return whether a field name suggests that its value is a secret."""
    lowered = name.lower()
    return any(part in lowered for part in SECRET_NAME_PARTS)


def _redact_fields[T](fields: T) -> T | dict[str, str]:
    """Return form fields or query parameters with secret values hidden.

    Multipart form data is returned as it is: its repr does not show the values.
    """
    if not isinstance(fields, dict) or not fields:
        return fields
    return {
        name: REDACTED if _is_secret(name) else value for name, value in fields.items()
    }


def _redact_json(value: Any) -> Any:
    """Hide values stored under secret names at any depth of decoded JSON."""
    if isinstance(value, dict):
        return {
            name: REDACTED if _is_secret(name) else _redact_json(item)
            for name, item in value.items()
        }
    if isinstance(value, list):
        return [_redact_json(item) for item in value]
    return value


def _redact_body(body: bytes | None) -> bytes | None:
    """Return a request or reply body with secret values hidden, for logging.

    JSON bodies are redacted by key; other bodies by ``name=value`` lines, the
    format ``param.cgi`` uses.
    """
    if not body:
        return body
    try:
        decoded = orjson.loads(body)
    except orjson.JSONDecodeError:
        return SECRET_LINE.sub(rb"\1=" + REDACTED.encode(), body)
    if not isinstance(decoded, (dict, list)):
        return body
    return orjson.dumps(_redact_json(decoded))


TIME_OUT = 15
WEBSOCKET_HEARTBEAT = 15


@contextmanager
def _request_errors() -> Iterator[None]:
    """Raise timeouts and aiohttp failures as RequestError, keeping the cause."""
    try:
        yield
    except TimeoutError as err:
        message = "Timeout"
        raise RequestError(message) from err
    except aiohttp.ClientConnectionError as err:
        LOGGER.debug("%s", err)
        message = f"Connection error: {err}"
        raise RequestError(message) from err
    except aiohttp.ClientError as err:
        LOGGER.debug("%s", err)
        message = f"Unknown error: {err}"
        raise RequestError(message) from err


@contextmanager
def _handshake_errors() -> Iterator[None]:
    """Raise a WebSocket that is refused as the HTTP error that it is."""
    try:
        yield
    except aiohttp.WSServerHandshakeError as err:
        if err.status >= 400:
            raise_error(err.status)
        message = "The device did not open a WebSocket."
        raise ResponseError(message) from err


class UploadDigestError(ResponseError):
    """The device requires digest authentication that cannot stream a package."""


class _StreamingDigestAuthMiddleware(aiohttp.DigestAuthMiddleware):
    """Avoid aiohttp's full-body buffering for multipart digest authentication."""

    async def _encode(
        self, method: str, url: URL, body: aiohttp.payload.Payload | Literal[b""]
    ) -> str:
        if isinstance(body, aiohttp.MultipartWriter):
            qops = {qop.strip() for qop in self._challenge.get("qop", "").split(",")}
            if "auth-int" in qops:
                if "auth" not in qops:
                    msg = "Digest auth-int cannot stream an application package."
                    raise UploadDigestError(msg)
                self._challenge["qop"] = "auth"
        return await super()._encode(method, url, body)

    async def websocket_login(self, url: str) -> str | None:
        """Return the login for a WebSocket, or None before the first challenge."""
        address: Any = url  # Only its path is used
        return await self._encode("GET", address, b"") if self._challenge else None

    def accept_challenge(self, refused: aiohttp.WSServerHandshakeError) -> bool:
        """Keep the challenge of a refused WebSocket, and return whether it has one."""
        response: Any = SimpleNamespace(
            status=refused.status,
            headers=refused.headers or {},
            url=refused.request_info.url,
        )
        return self._authenticate(response)


class InterfaceInspectionError(AxisException):
    """Identify a failed interface probe without including device data."""

    def __init__(self, interface: str, cause: Exception) -> None:
        """Store the name of the interface that could not be inspected."""
        self.interface = interface
        self.cause = cause
        self.decoder: str | None = None
        traceback = cause.__traceback__
        while traceback is not None:
            frame = traceback.tb_frame
            if frame.f_globals.get("__name__", "").startswith("axis.models."):
                self.decoder = f"{frame.f_code.co_qualname}:{traceback.tb_lineno}"
            traceback = traceback.tb_next
        super().__init__(interface)


@dataclass(frozen=True)
class InterfaceState:
    """Availability and loaded-data status for one library handler.

    The CLI and other consumers should render this state directly instead of
    guessing API availability from a separate set of rules.
    """

    name: str
    api_id: str
    api_version: str
    listed: bool
    probe_attempted: bool
    probe_succeeded: bool
    supported: bool
    initialized: bool
    items: int


@dataclass(frozen=True)
class DeviceConfigurationInterfaceState(InterfaceState):
    """Discovery status for a Device Configuration child interface."""

    availability: Literal["supported", "unsupported", "unknown"]
    configuration_api_id: str
    discovery_error: Literal["authentication", "permission"] | None


class Vapix:
    """Provide device API handlers, initialize supported features, and send HTTP requests."""

    auth: str | None
    raise_api_errors = False
    """Raise ApiError from ``api_request`` when a JSON reply reports an error.

    Off by default: such replies are then decoded like any other, which often
    gives an empty result. Turn it on to learn why a request was refused.
    """

    def __init__(self, device: AxisDevice) -> None:
        """Set up authentication and API handlers without contacting the device."""
        self.device = device
        self._aiohttp_digest_middleware: Any | None = None

        if device.config.auth_scheme == AuthScheme.BASIC:
            self.auth = self._basic_auth_header()
        else:
            self.auth = None
            self._aiohttp_digest_middleware = self._aiohttp_digest_middleware_obj()

        # Grouped handlers are registered in handler-construction order.
        # Handlers with empty handler_groups are intentionally excluded.
        self._handler_registry: dict[HandlerGroup, list[ApiHandler[Any]]] = {
            group: [] for group in HandlerGroup
        }

        self.users = Users(self)
        self.user_groups = UserGroups(self)

        self.api_discovery: ApiDiscoveryHandler = ApiDiscoveryHandler(self)
        self.device_configuration = DeviceConfiguration(self)
        self.params: Params = Params(self)

        self.basic_device_info = BasicDeviceInfoHandler(self)
        self.firmware_management = FirmwareManagementHandler(self)
        self.io_port_management = IoPortManagement(self)
        self.light_control = LightHandler(self)
        self.mqtt = MqttClientHandler(self)
        self.pir_sensor_configuration = PirSensorConfigurationHandler(self)
        self.siren_and_light = SirenAndLightHandler(self)
        self.temperature_control = TemperatureControlHandler(self)
        self.stream_profiles = StreamProfilesHandler(self)
        self.view_areas = ViewAreaHandler(self)

        self.port_cgi = Ports(self)
        self.ptz = PtzControl(self)
        self.restart_cgi = RestartHandler(self)
        self.virtual_input = VirtualInputHandler(self)

        self.applications: ApplicationsHandler = ApplicationsHandler(self)
        self.fence_guard = FenceGuardHandler(self)
        self.loitering_guard = LoiteringGuardHandler(self)
        self.motion_guard = MotionGuardHandler(self)
        self.object_analytics = ObjectAnalyticsHandler(self)
        self.vmd4 = Vmd4Handler(self)

        self.event_instances = EventInstanceHandler(self)

    # A handler that nothing reads at startup is created on first use. Only then is its
    # module loaded, which takes a while when it has many types.

    @cached_property
    def call_service(self) -> CallServiceHandler:
        """Calls, SIP accounts, DTMF and audio codecs of a device."""
        from .call_service import CallServiceHandler  # noqa: PLC0415

        return CallServiceHandler(self)

    @cached_property
    def intercom(self) -> IntercomHandler:
        """Settings, card reader, keypad and feedback of an intercom."""
        from .intercom import IntercomHandler  # noqa: PLC0415

        return IntercomHandler(self)

    @property
    def firmware_version(self) -> str:
        """Return the firmware version from already loaded device data."""
        if self.basic_device_info.initialized:
            return self.basic_device_info["0"].firmware_version
        if self.params.property_handler.initialized:
            return self.params.property_handler["0"].firmware_version
        return ""

    @property
    def product_full_name(self) -> str:
        """Return the full product name from already loaded device data."""
        if self.basic_device_info.initialized:
            return self.basic_device_info["0"].product_full_name
        if self.params.brand_handler.initialized:
            return self.params.brand_handler["0"].product_full_name
        return ""

    @property
    def product_number(self) -> str:
        """Return the product number from already loaded device data."""
        if self.basic_device_info.initialized:
            return self.basic_device_info["0"].product_number
        if self.params.brand_handler.initialized:
            return self.params.brand_handler["0"].product_number
        return ""

    @property
    def product_type(self) -> str:
        """Return the product type from already loaded device data."""
        if self.basic_device_info.initialized:
            return self.basic_device_info["0"].product_type
        if self.params.brand_handler.initialized:
            return self.params.brand_handler["0"].product_type
        return ""

    @property
    def serial_number(self) -> str:
        """Return the serial number from already loaded device data."""
        if self.basic_device_info.initialized:
            return self.basic_device_info["0"].serial_number
        if self.params.property_handler.initialized:
            return self.params.property_handler["0"].system_serial_number
        return ""

    @property
    def access_rights(self) -> SecondaryGroup:
        """Return the logged-in account's cached privileges, or UNKNOWN if not loaded."""
        if user := self.user_groups.get("0"):
            return user.privileges
        return SecondaryGroup.UNKNOWN

    @property
    def streaming_profiles(self) -> list[StreamProfile]:
        """Return cached video-stream profiles, falling back to parameter data."""
        if self.stream_profiles.initialized:
            return list(self.stream_profiles.values())
        if self.params.stream_profile_handler.initialized:
            return self.params.stream_profile_handler["0"].stream_profiles
        return []

    @property
    def ports(self) -> IoPortManagement | Ports:
        """Use the newer I/O API when supported, otherwise the older port.cgi handler."""
        if self.io_port_management.supported:
            return self.io_port_management
        return self.port_cgi

    async def initialize(self) -> None:
        """Discover device APIs, load fallback parameters, and initialize applications."""
        await self.initialize_api_discovery()
        await self.initialize_param_cgi(preload_data=False)
        await self._verify_credentials()
        if "Companion" in self.product_full_name:
            self.device.config.is_companion = True
        await self.initialize_applications()

    async def _verify_credentials(self) -> None:
        """Raise Unauthorized if no device information was readable with the credentials.

        API discovery can answer without authentication, and handlers skip
        APIs the account is not allowed to use. Every account can read its own
        user groups. Newer devices answer with 403 once failed logins trigger
        brute force protection.
        """
        if (
            self.basic_device_info.initialized
            or self.params.property_handler.initialized
        ):
            return
        try:
            await self.user_groups.get_user_groups()
        except PathNotFound:
            return
        except Forbidden as err:
            raise Unauthorized(*err.args) from err

    async def initialize_api_discovery(self) -> None:
        """Read advertised APIs and initialize handlers in the discovery phase."""
        if not await self.api_discovery.update():
            return

        await self._initialize_handlers(HandlerGroup.API_DISCOVERY)

    def _register_handler(self, handler: ApiHandler[Any]) -> None:
        """Register a handler for grouped initialization.

        Registration order is the effective initialization order for each group.
        Handlers with empty ``handler_groups`` remain excluded by design.
        """
        for group in handler.handler_groups:
            if handler not in self._handler_registry[group]:
                self._handler_registry[group].append(handler)

    def _handlers_by_group(self, group: HandlerGroup) -> tuple[ApiHandler[Any], ...]:
        """Return handlers assigned to an initialization group."""
        return tuple(self._handler_registry[group])

    def interfaces(self) -> dict[str, ApiHandler[Any]]:
        """Return all Vapix interface handlers mapped by attribute name.

        This is a read-only discovery helper and does not trigger initialization
        or network requests. It creates the handlers that wait for their first use.
        """
        for name, attribute in vars(Vapix).items():
            if isinstance(attribute, cached_property):
                getattr(self, name)
        handlers = {
            name: value
            for name, value in vars(self).items()
            if isinstance(value, ApiHandler)
        }
        handlers.update(
            {
                f"device_configuration.{name}": handler
                for name, handler in self.device_configuration.interfaces().items()
            }
        )
        return handlers

    async def inspect_interfaces(
        self,
        *,
        refresh_discovery: bool = True,
        probe: bool = False,
    ) -> dict[str, InterfaceState]:
        """Report each handler's availability and loaded data, optionally testing its endpoint.

        Args:
            refresh_discovery: Refresh API discovery before evaluation.
            probe: Best-effort update of non-initialized handlers to determine
                practical support and current item counts. Application handlers
                are probed only when their application is known to be running.
                A probe the device refuses is reported as failed; a lost
                connection or an unexpected reply raises
                ``InterfaceInspectionError`` naming the interface.

        """
        if refresh_discovery:
            await self._inspect_update("api_discovery", self.api_discovery)

        handlers = self.interfaces()
        discovery_error: Unauthorized | Forbidden | PathNotFound | None = None
        configuration_probed = probe and any(
            isinstance(handler, DeviceConfigurationHandler)
            for handler in handlers.values()
        )
        if configuration_probed:
            try:
                await self.device_configuration.refresh_discovery()
            except (Unauthorized, Forbidden, PathNotFound) as err:
                discovery_error = err
            except (
                AxisException,
                AttributeError,
                LookupError,
                TypeError,
                ValueError,
            ) as err:
                name = "device_configuration"
                raise InterfaceInspectionError(name, err) from err

        states: dict[str, InterfaceState] = {}
        for name, handler in sorted(handlers.items()):
            try:
                listed = handler.supported
                probe_attempted = False
                probe_succeeded = False

                if handler is self.device_configuration and configuration_probed:
                    probe_attempted = True
                    probe_succeeded = discovery_error is None
                elif isinstance(handler, DeviceConfigurationHandler):
                    if self.device_configuration.discovery_fresh:
                        listed = (
                            self.device_configuration.get(
                                f"{handler.configuration_api_id}/{handler.major_version}"
                            )
                            is not None
                        )
                        if probe and handler.supported:
                            probe_attempted = True
                            probe_succeeded = await self._probe(name, handler)
                elif (
                    probe
                    and not handler.initialized
                    and (
                        not isinstance(handler, ApplicationHandler)
                        or handler.listed_in_applications
                    )
                ):
                    probe_attempted = True
                    probe_succeeded = await self._probe(name, handler)

                items = len(handler)
                initialized = handler.initialized
                supported = bool(listed or probe_succeeded or initialized or items > 0)
                state = InterfaceState(
                    name=name,
                    api_id=str(getattr(handler.api_id, "value", "") or ""),
                    api_version=handler.api_version,
                    listed=listed,
                    probe_attempted=probe_attempted,
                    probe_succeeded=probe_succeeded,
                    supported=supported,
                    initialized=initialized,
                    items=items,
                )
                if isinstance(handler, DeviceConfigurationHandler):
                    availability: Literal["supported", "unsupported", "unknown"]
                    if self.device_configuration.discovery_fresh:
                        availability = (
                            "supported" if handler.supported else "unsupported"
                        )
                    elif isinstance(discovery_error, PathNotFound):
                        availability = "unsupported"
                    else:
                        availability = "unknown"
                    error_kind: Literal["authentication", "permission"] | None = None
                    if isinstance(discovery_error, Unauthorized):
                        error_kind = "authentication"
                    elif isinstance(discovery_error, Forbidden):
                        error_kind = "permission"
                    states[name] = DeviceConfigurationInterfaceState(
                        name=state.name,
                        api_id=state.api_id,
                        api_version=state.api_version,
                        listed=state.listed,
                        probe_attempted=state.probe_attempted,
                        probe_succeeded=state.probe_succeeded,
                        supported=handler.supported,
                        initialized=state.initialized,
                        items=state.items,
                        availability=availability,
                        configuration_api_id=handler.configuration_api_id,
                        discovery_error=error_kind,
                    )
                else:
                    states[name] = state
            except (
                AxisException,
                AttributeError,
                LookupError,
                TypeError,
                ValueError,
            ) as err:
                raise InterfaceInspectionError(name, err) from err

        return states

    async def _probe(self, name: str, handler: ApiHandler[Any]) -> bool:
        """Probe one handler; a refusal by the device is a failed probe, not an error.

        The device refuses with an HTTP error status, a login demand, or an
        error envelope. Other failures still stop the inspection: a lost
        connection would repeat for every handler, and a decoder failure
        points at a library bug.
        """
        try:
            return await handler.update()
        except (ApiError, HttpError, LoginRequired) as err:
            status = getattr(err, "status", None)
            LOGGER.debug(
                "Probe of %s was refused: %s%s",
                name,
                type(err).__name__,
                f" (HTTP {status})" if status is not None else "",
            )
            return False

    async def _inspect_update(self, name: str, handler: ApiHandler[Any]) -> bool:
        """Add safe context to an unsuccessful discovery or interface probe."""
        try:
            return await handler.update()
        except (
            AxisException,
            AttributeError,
            LookupError,
            TypeError,
            ValueError,
        ) as err:
            raise InterfaceInspectionError(name, err) from err

    async def _initialize_handlers(self, group: HandlerGroup) -> None:
        """Initialize handlers in a group."""
        handlers = self._handlers_by_group(group)
        await asyncio.gather(
            *[
                handler.update()
                for handler in handlers
                if handler.supported and handler.should_initialize_in_group(group)
            ]
        )

    async def initialize_param_cgi(self, preload_data: bool = True) -> None:
        """Read parameter groups and initialize handlers that use parameter-based support.

        With ``preload_data``, every parameter group is read in one request.
        Without it, which is how ``initialize`` calls this, only the groups
        needed for what API discovery did not cover are read:

        - Properties, always: the product identity, and the flags that tell
          which APIs an older device supports.
        - Brand, when Basic Device Info is unsupported or could not be read.
        - I/O ports, when the I/O port management API is unsupported.
        - Stream profiles, when the stream profile API is unsupported.
        - Image, when the view area API is supported: the image sources that
          view areas are cut from.

        If the device has no properties group, no parameter-based fallback is
        possible and the method stops. Otherwise it initializes the handlers
        in the parameter fallback phase, builds the port list from the I/O
        port group when the newer port API is missing, and reads the PTZ
        group when the properties report PTZ support.
        """
        tasks: list[Awaitable[bool]] = []

        if preload_data:
            tasks.append(self.params.update())

        else:
            tasks.append(self.params.property_handler.update())

            if (
                not self.basic_device_info.supported
                or not self.basic_device_info.initialized
            ):
                tasks.append(self.params.brand_handler.update())

            if not self.io_port_management.supported:
                tasks.append(self.params.io_port_handler.update())

            if not self.stream_profiles.supported:
                tasks.append(self.params.stream_profile_handler.update())

            if self.view_areas.supported:
                tasks.append(self.params.image_handler.update())

        await asyncio.gather(*tasks)

        if not self.params.property_handler.supported:
            return

        await self._initialize_handlers(HandlerGroup.PARAM_CGI_FALLBACK)

        if not self.io_port_management.supported and self.port_cgi.supported:
            self.port_cgi.load_ports()

        if self.params.property_handler["0"].ptz:
            await self.params.ptz_handler.update()

    async def initialize_applications(self) -> None:
        """Load data for applications on device."""
        if not self.applications.supported or not await self.applications.update():
            return

        await self._initialize_handlers(HandlerGroup.APPLICATION)

    async def initialize_event_instances(self) -> None:
        """Read the event sources and types supported by the device."""
        await self.event_instances.update()

    async def initialize_users(self) -> None:
        """Load device user data and initialize user management."""
        await self.users.update()

    async def load_user_groups(self) -> None:
        """Load user groups to know the access rights of the user.

        If information is available from pwdgrp.cgi use that.
        """
        user_groups = {}
        if len(self.users) > 0 and self.device.config.username in self.users:
            user_groups = {"0": self.users[self.device.config.username]}

        if not user_groups and await self.user_groups.update():
            return
        self.user_groups.update_items(user_groups)

    async def api_request[ApiResponseT](
        self,
        api_request: ApiRequest[ApiResponseT],
    ) -> ApiResponseT:
        """Send an API request and decode its bytes using the request's response type."""
        return await self._api_request(api_request, allow_auto_basic_retry=True)

    async def api_request_once[ApiResponseT](
        self,
        api_request: ApiRequest[ApiResponseT],
        *,
        request_timeout: float = TIME_OUT,
    ) -> ApiResponseT:
        """Send a request exactly once: no redirects and no automatic Basic retry.

        Use it for writes, which must not reach the device twice.
        """
        return await self._api_request(
            api_request, allow_redirects=False, request_timeout=request_timeout
        )

    async def api_request_no_redirect[ApiResponseT](
        self, api_request: ApiRequest[ApiResponseT]
    ) -> ApiResponseT:
        """Read a device endpoint without following redirects."""
        if api_request.method.lower() != "get":
            msg = "Only GET requests can use this read method."
            raise ValueError(msg)
        return await self._api_request(
            api_request, allow_auto_basic_retry=True, allow_redirects=False
        )

    async def _api_request[ApiResponseT](
        self,
        api_request: ApiRequest[ApiResponseT],
        *,
        allow_auto_basic_retry: bool = False,
        allow_redirects: bool = True,
        request_timeout: float = TIME_OUT,
    ) -> ApiResponseT:
        """Send an API request, then decode the reply or raise the error it reports."""
        bytes_data = await self._request(
            method=api_request.method,
            path=api_request.path,
            content=api_request.content,
            data=api_request.data,
            headers=api_request.headers,
            params=self._api_params(api_request),
            allow_auto_basic_retry=allow_auto_basic_retry,
            allow_redirects=allow_redirects,
            request_timeout=request_timeout,
        )
        if self.raise_api_errors:
            raise_reported_error(bytes_data)
        return api_request.response_type.decode(bytes_data)

    def _api_params(self, api_request: ApiRequest[Any]) -> dict[str, str]:
        """Return the request's query parameters, marked for companion devices."""
        params = api_request.params or {}
        if self.device.config.is_companion and api_request.supports_companion_param:
            params["Axis-Orig-Sw"] = "true"
        return params

    async def request(
        self,
        method: str,
        path: str,
        content: bytes | None = None,
        data: dict[str, str] | None = None,
        headers: dict[str, str] | None = None,
        params: dict[str, str] | None = None,
    ) -> bytes:
        """Send an HTTP request to the device and return its response bytes."""
        return await self._request(
            method=method,
            path=path,
            content=content,
            data=data,
            headers=headers,
            params=params,
            allow_auto_basic_retry=True,
        )

    async def _request(
        self,
        method: str,
        path: str,
        content: bytes | None = None,
        data: dict[str, str] | aiohttp.FormData | None = None,
        headers: dict[str, str] | None = None,
        params: dict[str, str] | None = None,
        allow_auto_basic_retry: bool = False,
        allow_redirects: bool = True,
        request_timeout: float = TIME_OUT,
    ) -> bytes:
        """Send an HTTP request, handle failures, and optionally retry with Basic authentication.

        Transport failures are raised as ``RequestError`` with the original
        error as its cause. Without ``allow_redirects``, a redirect raises
        ``ResponseError`` instead of being followed.
        """
        url = self.device.config.url + path
        if LOGGER.isEnabledFor(logging.DEBUG):
            LOGGER.debug(
                "%s, %s, '%s', '%s', '%s'",
                method,
                url,
                _redact_body(content),
                _redact_fields(data),
                _redact_fields(params),
            )

        with _request_errors():
            (
                status_code,
                response_headers,
                response_content,
            ) = await self._perform_request(
                method=method,
                url=url,
                content=content,
                data=data,
                headers=headers,
                params=params,
                request_timeout=request_timeout,
                allow_redirects=allow_redirects,
            )

        if status_code >= 400:
            if self._should_retry_with_basic(response_headers, allow_auto_basic_retry):
                self.auth = self._basic_auth_header()
                self._aiohttp_digest_middleware = None
                return await self._request(
                    method=method,
                    path=path,
                    content=content,
                    data=data,
                    headers=headers,
                    params=params,
                    allow_auto_basic_retry=False,
                    allow_redirects=allow_redirects,
                    request_timeout=request_timeout,
                )

            LOGGER.debug("status=%s headers=%s", status_code, response_headers)
            # Callers act on the statuses that have an error of their own.
            if status_code not in ERRORS:
                raise_reported_fault(response_content)
            raise_error(status_code)

        if not allow_redirects and status_code >= 300:
            msg = "Unexpected device redirect."
            raise ResponseError(msg)

        if LOGGER.isEnabledFor(logging.DEBUG):
            LOGGER.debug(
                "Response (from %s %s): %s",
                self.device.config.host,
                path,
                _redact_body(response_content),
            )

        return response_content

    async def _perform_request(
        self,
        method: str,
        url: str,
        content: bytes | None,
        data: dict[str, str] | aiohttp.FormData | None,
        headers: dict[str, str] | None,
        params: dict[str, str] | None,
        *,
        request_timeout: float = TIME_OUT,
        allow_redirects: bool = True,
    ) -> tuple[int, dict[str, str], bytes]:
        """Execute request with the configured HTTP session."""
        async with self._session_request(
            method,
            url,
            content,
            data,
            headers,
            params,
            request_timeout=request_timeout,
            allow_redirects=allow_redirects,
        ) as response:
            response_content = await response.read()
            return response.status, dict(response.headers), response_content

    def stream_request(
        self, api_request: ApiRequest[Any], request_timeout: aiohttp.ClientTimeout
    ) -> AbstractAsyncContextManager[aiohttp.ClientResponse]:
        """Open a response that the caller reads while the device keeps sending it.

        The caller checks the status. Leaving the context closes the connection.
        """
        return self._session_request(
            api_request.method,
            self.device.config.url + api_request.path,
            api_request.content,
            api_request.data,
            api_request.headers,
            self._api_params(api_request),
            request_timeout=request_timeout,
            allow_redirects=False,
        )

    def _session_request(
        self,
        method: str,
        url: str,
        content: bytes | None,
        data: dict[str, str] | aiohttp.FormData | None,
        headers: dict[str, str] | None,
        params: dict[str, str] | None,
        *,
        request_timeout: float | aiohttp.ClientTimeout,
        allow_redirects: bool,
    ) -> AbstractAsyncContextManager[aiohttp.ClientResponse]:
        """Add authentication and prepare a request in the configured HTTP session."""
        request_data: bytes | dict[str, str] | aiohttp.FormData | None = (
            content if content is not None else data
        )
        session = self.device.config.session

        request_headers = dict(headers or {})
        if self.auth is not None and not any(
            header.lower() == "authorization" for header in request_headers
        ):
            request_headers["Authorization"] = self.auth

        request_kwargs: dict[str, Any] = {
            "data": request_data,
            "headers": request_headers,
            "params": params,
            "timeout": request_timeout,
        }
        if not allow_redirects:
            request_kwargs["allow_redirects"] = False
        if self._aiohttp_digest_middleware is not None:
            request_kwargs["middlewares"] = (self._aiohttp_digest_middleware,)

        return session.request(method, url, **request_kwargs)

    async def probe(self) -> None:
        """Check for an HTTP response without redirects or claiming device identity.

        Any HTTP status counts as a response. Transport failures are raised as
        ``RequestError`` with the original error as its cause.
        """
        with _request_errors():
            await self._perform_request(
                method="head",
                url=self.device.config.url + "/",
                content=None,
                data=None,
                headers=None,
                params=None,
                request_timeout=2,
                allow_redirects=False,
            )

    async def open_websocket(
        self, path: str, message: str
    ) -> aiohttp.ClientWebSocketResponse:
        """Open a WebSocket on the device, and send what is asked for on it.

        The caller closes it. It is signed in as the device's requests are. aiohttp
        does not run the middleware that does that when it opens a WebSocket, so the
        login that the device asks for is answered here, once.
        """
        url = self.device.config.url + path
        with _request_errors(), _handshake_errors():
            try:
                socket = await self._connect_websocket(url)
            except aiohttp.WSServerHandshakeError as err:
                if err.status != 401 or not self._accept_challenge(err):
                    raise
                socket = await self._connect_websocket(url)
            try:
                await socket.send_str(message)
            except aiohttp.ClientError:
                await socket.close()
                raise
            return socket

    async def _connect_websocket(self, url: str) -> aiohttp.ClientWebSocketResponse:
        """Open a WebSocket with the login that is known, if there is one."""
        login = self.auth
        if login is None and self._aiohttp_digest_middleware is not None:
            login = await self._aiohttp_digest_middleware.websocket_login(url)
        async with asyncio.timeout(TIME_OUT):
            return await self.device.config.session.ws_connect(
                url,
                headers={"Authorization": login} if login else None,
                heartbeat=WEBSOCKET_HEARTBEAT,
                ssl=self.device.config.verify_ssl,
            )

    def _accept_challenge(self, refused: aiohttp.WSServerHandshakeError) -> bool:
        """Prepare the login that the device asks for, and return whether it can be."""
        digest = self._aiohttp_digest_middleware
        if digest is not None and digest.accept_challenge(refused):
            return True
        if self._should_retry_with_basic(dict(refused.headers or {}), True):
            self.auth = self._basic_auth_header()
            self._aiohttp_digest_middleware = None
            return True
        return False

    async def upload_multipart(
        self,
        path: str,
        data: aiohttp.FormData,
        *,
        request_timeout: float,
        params: dict[str, str] | None = None,
    ) -> bytes:
        """Send one multipart request without redirect or automatic Basic retry."""
        return await self._request(
            method="post",
            path=path,
            data=data,
            params=params,
            allow_redirects=False,
            request_timeout=request_timeout,
        )

    def _aiohttp_digest_middleware_obj(self) -> Any | None:
        """Create aiohttp digest middleware when available and relevant."""
        if self.device.config.auth_scheme == AuthScheme.BASIC:
            return None

        middleware_cls = getattr(aiohttp, "DigestAuthMiddleware", None)
        if middleware_cls is None:
            LOGGER.debug("aiohttp DigestAuthMiddleware unavailable, digest disabled")
            return None

        return _StreamingDigestAuthMiddleware(
            login=self.device.config.username,
            password=self.device.config.password,
        )

    def _basic_auth_header(self) -> str:
        """Create an HTTP Basic Authorization header value."""
        return aiohttp.encode_basic_auth(
            self.device.config.username, self.device.config.password
        )

    def _should_retry_with_basic(
        self, headers: dict[str, str], allow_auto_basic_retry: bool
    ) -> bool:
        """Return if request should retry once with basic authentication."""
        if not allow_auto_basic_retry:
            return False

        if self.device.config.auth_scheme != AuthScheme.AUTO:
            return False

        expected_auth = ""
        for header_name, header_value in headers.items():
            if header_name.lower() == "www-authenticate":
                expected_auth = header_value.lower()
                break
        return "basic" in expected_auth
