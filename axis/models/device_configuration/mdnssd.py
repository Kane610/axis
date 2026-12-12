"""Models for the VAPIX mDNS-SD Configuration API.

https://developer.axis.com/vapix/device-configuration/mdns-sd-api/
"""

from dataclasses import dataclass
from typing import Literal, Self, TypedDict, TypeGuard

import orjson

from ...errors import ResponseError
from ..api import ApiItem, ApiRequest, ApiResponse, BytesResponse
from .device_configuration import decode_response


class MdnsSdDescriptionT(TypedDict):
    """Properties of the mDNS-SD root entity."""

    enabled: bool
    friendlyName: str


class DeviceServiceDescriptionT(TypedDict):
    """A service advertised by a discovered device."""

    serviceName: str
    servicePort: int
    serviceTxt: str


class DiscoveredDeviceDescriptionT(TypedDict):
    """A device returned by mDNS-SD discovery."""

    deviceServices: list[DeviceServiceDescriptionT]
    friendlyName: str
    hostname: str
    interface: str
    ipv4Address: list[str]
    ipv6Address: list[str]


class DiscoveryDataT(TypedDict):
    """Parameters for a device-triggered discovery scan."""

    services: list[str]
    timeout: int


class DiscoveryRequestT(TypedDict):
    """Request envelope for a device-triggered discovery scan."""

    data: DiscoveryDataT


class SetEnabledRequestT(TypedDict):
    """Request envelope for changing the enabled property."""

    data: bool


class SetFriendlyNameRequestT(TypedDict):
    """Request envelope for changing the friendly name."""

    data: str


class GetMdnsSdResponseT(TypedDict):
    """Successful root-entity response."""

    data: MdnsSdDescriptionT
    status: Literal["success"]


class GetEnabledResponseT(TypedDict):
    """Successful enabled-property response."""

    data: bool
    status: Literal["success"]


class GetFriendlyNameResponseT(TypedDict):
    """Successful friendly-name response."""

    data: str
    status: Literal["success"]


class SetMdnsSdResponseT(TypedDict):
    """Successful response to a property change."""

    status: Literal["success"]


class DiscoveryResponseT(TypedDict):
    """Successful response to a discovery scan."""

    data: list[DiscoveredDeviceDescriptionT]
    status: Literal["success"]


def _is_mdns_sd(data: object) -> TypeGuard[MdnsSdDescriptionT]:
    return (
        isinstance(data, dict)
        and isinstance(data.get("enabled"), bool)
        and isinstance(data.get("friendlyName"), str)
    )


def _is_service(data: object) -> TypeGuard[DeviceServiceDescriptionT]:
    return (
        isinstance(data, dict)
        and isinstance(data.get("serviceName"), str)
        and type(data.get("servicePort")) is int
        and isinstance(data.get("serviceTxt"), str)
    )


def _is_device(data: object) -> TypeGuard[DiscoveredDeviceDescriptionT]:
    return (
        isinstance(data, dict)
        and isinstance(data.get("deviceServices"), list)
        and all(_is_service(service) for service in data["deviceServices"])
        and all(
            isinstance(data.get(key), str)
            for key in ("friendlyName", "hostname", "interface")
        )
        and all(
            isinstance(data.get(key), list)
            and all(isinstance(address, str) for address in data[key])
            for key in ("ipv4Address", "ipv6Address")
        )
    )


def _validate_enabled(value: object) -> None:
    if not isinstance(value, bool):
        msg = "enabled must be a bool"
        raise TypeError(msg)


def _validate_friendly_name(value: object) -> None:
    if not isinstance(value, str):
        msg = "friendly_name must be a string"
        raise TypeError(msg)


@dataclass(frozen=True)
class MdnsSd(ApiItem):
    """The device's mDNS-SD settings."""

    enabled: bool
    friendly_name: str

    @classmethod
    def decode(cls, data: MdnsSdDescriptionT) -> Self:
        """Decode the root entity."""
        if not _is_mdns_sd(data):
            msg = "Invalid mDNS-SD configuration"
            raise ResponseError(msg)
        return cls(id="0", enabled=data["enabled"], friendly_name=data["friendlyName"])


@dataclass(frozen=True)
class DeviceService:
    """A service advertised by a device discovered by mDNS-SD."""

    name: str
    port: int
    txt: str

    @classmethod
    def decode(cls, data: DeviceServiceDescriptionT) -> Self:
        """Decode a discovered service."""
        if not _is_service(data):
            msg = "Invalid mDNS-SD service"
            raise ResponseError(msg)
        return cls(
            name=data["serviceName"], port=data["servicePort"], txt=data["serviceTxt"]
        )


@dataclass(frozen=True)
class DiscoveredDevice:
    """A device and its services found by a device-triggered scan."""

    device_services: list[DeviceService]
    friendly_name: str
    hostname: str
    interface: str
    ipv4_address: list[str]
    ipv6_address: list[str]

    @classmethod
    def decode(cls, data: DiscoveredDeviceDescriptionT) -> Self:
        """Decode a discovered device and its services."""
        if not _is_device(data):
            msg = "Invalid mDNS-SD discovered device"
            raise ResponseError(msg)
        return cls(
            device_services=[
                DeviceService.decode(item) for item in data["deviceServices"]
            ],
            friendly_name=data["friendlyName"],
            hostname=data["hostname"],
            interface=data["interface"],
            ipv4_address=data["ipv4Address"],
            ipv6_address=data["ipv6Address"],
        )


@dataclass
class GetMdnsSdResponse(ApiResponse[MdnsSd]):
    """The mDNS-SD root entity."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode the root entity response."""
        data = decode_response(bytes_data).get("data")
        if not _is_mdns_sd(data):
            msg = "Invalid mDNS-SD configuration"
            raise ResponseError(msg)
        return cls(data=MdnsSd.decode(data))


@dataclass
class GetEnabledResponse(ApiResponse[bool]):
    """The live mDNS-SD enabled property."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode the enabled property."""
        data = decode_response(bytes_data).get("data")
        if not isinstance(data, bool):
            msg = "Invalid mDNS-SD enabled property"
            raise ResponseError(msg)
        return cls(data=data)


@dataclass
class GetFriendlyNameResponse(ApiResponse[str]):
    """The live mDNS-SD friendly name."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode the friendly-name property."""
        data = decode_response(bytes_data).get("data")
        if not isinstance(data, str):
            msg = "Invalid mDNS-SD friendly name"
            raise ResponseError(msg)
        return cls(data=data)


@dataclass
class DiscoveryResponse(ApiResponse[list[DiscoveredDevice]]):
    """Devices returned by an mDNS-SD discovery scan."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode discovered devices and reject malformed results."""
        data = decode_response(bytes_data).get("data")
        if not isinstance(data, list) or not all(_is_device(item) for item in data):
            msg = "Invalid mDNS-SD discovery response"
            raise ResponseError(msg)
        return cls(data=[DiscoveredDevice.decode(item) for item in data])


@dataclass
class GetMdnsSdRequest(ApiRequest[GetMdnsSdResponse]):
    """Read the mDNS-SD root entity."""

    method = "get"
    content_type = "application/json"
    response_type = GetMdnsSdResponse
    supports_companion_param = False
    root: str

    def __post_init__(self) -> None:
        """Use the discovered endpoint."""
        self.path = self.root


@dataclass
class GetEnabledRequest(ApiRequest[GetEnabledResponse]):
    """Read the mDNS-SD enabled property."""

    method = "get"
    content_type = "application/json"
    response_type = GetEnabledResponse
    supports_companion_param = False
    root: str

    def __post_init__(self) -> None:
        """Address the enabled property."""
        self.path = f"{self.root}/enabled"


@dataclass
class GetFriendlyNameRequest(ApiRequest[GetFriendlyNameResponse]):
    """Read the mDNS-SD friendly-name property."""

    method = "get"
    content_type = "application/json"
    response_type = GetFriendlyNameResponse
    supports_companion_param = False
    root: str

    def __post_init__(self) -> None:
        """Address the friendly-name property."""
        self.path = f"{self.root}/friendlyName"


@dataclass
class SetEnabledRequest(ApiRequest[BytesResponse]):
    """Set the mDNS-SD enabled property."""

    method = "patch"
    content_type = "application/json"
    response_type = BytesResponse
    supports_companion_param = False
    root: str
    enabled: bool

    def __post_init__(self) -> None:
        """Validate and address the enabled property."""
        _validate_enabled(self.enabled)
        self.path = f"{self.root}/enabled"

    @property
    def content(self) -> bytes:
        """Encode the enabled property value."""
        data: SetEnabledRequestT = {"data": self.enabled}
        return orjson.dumps(data)


@dataclass
class SetFriendlyNameRequest(ApiRequest[BytesResponse]):
    """Set the mDNS-SD friendly-name property."""

    method = "patch"
    content_type = "application/json"
    response_type = BytesResponse
    supports_companion_param = False
    root: str
    friendly_name: str

    def __post_init__(self) -> None:
        """Validate and address the friendly-name property."""
        _validate_friendly_name(self.friendly_name)
        self.path = f"{self.root}/friendlyName"

    @property
    def content(self) -> bytes:
        """Encode the friendly-name property value."""
        data: SetFriendlyNameRequestT = {"data": self.friendly_name}
        return orjson.dumps(data)


@dataclass
class DiscoveryRequest(ApiRequest[DiscoveryResponse]):
    """Ask the device to discover network services."""

    method = "post"
    content_type = "application/json"
    response_type = DiscoveryResponse
    supports_companion_param = False
    root: str
    services: list[str]
    timeout: int

    def __post_init__(self) -> None:
        """Validate the documented parameters and address the action."""
        if not isinstance(self.services, list) or not all(
            isinstance(service, str) for service in self.services
        ):
            msg = "services must be a list of strings"
            raise TypeError(msg)
        if type(self.timeout) is not int or not 1 <= self.timeout <= 15:
            msg = "timeout must be an integer from 1 to 15 seconds"
            raise ValueError(msg)
        self.path = f"{self.root}/discovery"

    @property
    def content(self) -> bytes:
        """Encode the requested services and scan duration."""
        data: DiscoveryRequestT = {
            "data": {"services": self.services, "timeout": self.timeout}
        }
        return orjson.dumps(data)
