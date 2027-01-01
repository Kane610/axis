"""Discover device configuration APIs supported by an Axis device."""

from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

from ...errors import PathNotFound, ResponseError
from ...models.api_discovery import ApiId
from ...models.device_configuration.device_configuration import (
    DeviceConfigurationApi,
    GetApisRequest,
    GetConfigurationRestRequest,
    GetDocumentationRequest,
)
from ..api_handler import ApiHandler
from .basic_device_info import BasicDeviceInfoHandler
from .device_configuration_handler import DeviceConfigurationHandler
from .mdnssd import MdnsSdHandler
from .siren_and_light import SirenAndLightConfigurationHandler

if TYPE_CHECKING:
    from collections.abc import Sequence

    from ..vapix import Vapix


@dataclass(frozen=True)
class DeviceConfigurationDocumentation:
    """Advertised documentation for one API version as UTF-8 text."""

    api_id: str
    major_version: str
    version: str
    state: str
    doc: str
    model: str
    rest_openapi: str


class DeviceConfiguration(ApiHandler[DeviceConfigurationApi]):
    """Cache the Device Configuration discovery catalog."""

    api_id = ApiId.DEVICE_CONFIG

    def __init__(self, vapix: Vapix) -> None:
        """Create an empty catalog without contacting the device."""
        super().__init__(vapix)
        self.discovery_fresh = False
        self.basic_device_info_handler = BasicDeviceInfoHandler(self)
        self.mdnssd_handler = MdnsSdHandler(self)
        self.siren_and_light_handler = SirenAndLightConfigurationHandler(self)

    async def _api_request(self) -> dict[str, DeviceConfigurationApi]:
        """Fetch the current discovery catalog."""
        response = await self.vapix.api_request(GetApisRequest())
        return response.data

    async def _update(self) -> Sequence[str]:
        """Replace the catalog after a successful read."""
        self.discovery_fresh = False
        for handler in self.interfaces().values():
            handler.data_fresh = False
        objects = await self._api_request()
        self._items = objects
        self.initialized = True
        self.discovery_fresh = True
        return list(objects)

    async def refresh_discovery(self) -> None:
        """Refresh discovery and propagate authentication and endpoint errors."""
        for api_id in await self._update():
            self.signal_subscribers(api_id)

    async def documentation(
        self, api_id: str, major_version: str
    ) -> DeviceConfigurationDocumentation:
        """Fetch one advertised API's documentation without reading configuration."""
        response = await self.vapix.api_request_no_redirect(GetApisRequest())
        api = response.data.get(f"{api_id}/{major_version}")
        if api is None:
            msg = "Device configuration API version not advertised"
            raise PathNotFound(msg)
        if api.doc is None or api.model is None or api.rest_openapi is None:
            msg = "Device configuration documentation links not advertised"
            raise ResponseError(msg)
        requests = [
            GetDocumentationRequest(path)
            for path in (api.doc, api.model, api.rest_openapi)
        ]
        documents = []
        for request in requests:
            content = await self.vapix.api_request_no_redirect(request)
            try:
                documents.append(content.data.decode("utf-8"))
            except UnicodeDecodeError as err:
                msg = "Device configuration documentation is not UTF-8"
                raise ResponseError(msg) from err
        return DeviceConfigurationDocumentation(
            api_id=api.api_id,
            major_version=api.major_version,
            version=api.version,
            state=api.state,
            doc=documents[0],
            model=documents[1],
            rest_openapi=documents[2],
        )

    async def resource(self, api_id: str, major_version: str, kind: str) -> str:
        """Read one freshly advertised REST root or documentation resource."""
        if kind not in {"rest_api", "doc", "model", "rest_openapi"}:
            msg = "Unknown device configuration resource"
            raise ValueError(msg)
        response = await self.vapix.api_request_no_redirect(GetApisRequest())
        api = response.data.get(f"{api_id}/{major_version}")
        if api is None:
            msg = "Device configuration API version not advertised"
            raise PathNotFound(msg)
        path = getattr(api, kind)
        if not path:
            msg = "Device configuration resource not advertised"
            raise PathNotFound(msg)
        request = (
            GetConfigurationRestRequest(path)
            if kind == "rest_api"
            else GetDocumentationRequest(path)
        )
        content = await self.vapix.api_request_no_redirect(request)
        try:
            return content.data.decode("utf-8")
        except UnicodeDecodeError as err:
            msg = "Device configuration resource is not UTF-8"
            raise ResponseError(msg) from err

    def interfaces(self) -> dict[str, DeviceConfigurationHandler[Any]]:
        """Return the configuration handlers without contacting the device."""
        return {
            name.removesuffix("_handler"): handler
            for name, handler in vars(self).items()
            if name.endswith("_handler")
            and isinstance(handler, DeviceConfigurationHandler)
        }
