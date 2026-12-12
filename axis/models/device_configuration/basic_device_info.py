"""Models for the VAPIX Basic Device Info configuration API.

https://developer.axis.com/vapix/device-configuration/basic-device-info-api/
"""

from dataclasses import dataclass
from typing import Literal, Self, TypedDict, TypeGuard

import orjson

from ...errors import ResponseError
from ..api import ApiItem, ApiRequest, ApiResponse, BytesResponse
from .device_configuration import decode_response


class BasicDeviceInfoDescriptionT(TypedDict):
    """All properties in the Basic Device Info v2 root entity."""

    allowAnonymous: bool


class GetBasicDeviceInfoResponseT(TypedDict):
    """Successful response containing the root entity."""

    data: BasicDeviceInfoDescriptionT
    status: Literal["success"]


class GetAllowAnonymousResponseT(TypedDict):
    """Successful response containing the anonymous-access property."""

    data: bool
    status: Literal["success"]


class SetAllowAnonymousRequestT(TypedDict):
    """Request payload for the anonymous-access property."""

    data: BasicDeviceInfoDescriptionT


class SetAllowAnonymousResponseT(TypedDict):
    """Successful response after changing the anonymous-access property."""

    status: Literal["success"]


def _is_basic_device_info_data(data: object) -> TypeGuard[BasicDeviceInfoDescriptionT]:
    """Check the root entity before decoding its typed properties."""
    return isinstance(data, dict) and isinstance(data.get("allowAnonymous"), bool)


@dataclass(frozen=True)
class BasicDeviceInfo(ApiItem):
    """Properties of the Basic Device Info v2 configuration root entity."""

    allow_anonymous: bool

    @classmethod
    def decode(cls, data: BasicDeviceInfoDescriptionT) -> Self:
        """Decode the root entity's anonymous-access setting."""
        if not _is_basic_device_info_data(data):
            msg = "Invalid basic device info configuration"
            raise ResponseError(msg)
        return cls(id="0", allow_anonymous=data["allowAnonymous"])


@dataclass
class GetBasicDeviceInfoResponse(ApiResponse[BasicDeviceInfo]):
    """The root Basic Device Info configuration entity."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode the root entity response."""
        data = decode_response(bytes_data).get("data")
        if not _is_basic_device_info_data(data):
            msg = "Invalid basic device info configuration"
            raise ResponseError(msg)
        return cls(data=BasicDeviceInfo.decode(data))


@dataclass
class GetAllowAnonymousResponse(ApiResponse[bool]):
    """The live anonymous-access property."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode the boolean property response."""
        data = decode_response(bytes_data).get("data")
        if not isinstance(data, bool):
            msg = "Invalid basic device info anonymous-access property"
            raise ResponseError(msg)
        return cls(data=data)


@dataclass
class GetBasicDeviceInfoRequest(ApiRequest[GetBasicDeviceInfoResponse]):
    """Read the Basic Device Info root entity."""

    method = "get"
    content_type = "application/json"
    response_type = GetBasicDeviceInfoResponse
    supports_companion_param = False

    root: str

    def __post_init__(self) -> None:
        """Use the endpoint advertised by configuration discovery."""
        self.path = self.root


@dataclass
class GetAllowAnonymousRequest(ApiRequest[GetAllowAnonymousResponse]):
    """Read the anonymous-access property."""

    method = "get"
    content_type = "application/json"
    response_type = GetAllowAnonymousResponse
    supports_companion_param = False

    root: str

    def __post_init__(self) -> None:
        """Address the anonymous-access property."""
        self.path = f"{self.root}/allowAnonymous"


@dataclass
class SetAllowAnonymousRequest(ApiRequest[BytesResponse]):
    """Change whether anonymous clients can read basic device information."""

    method = "patch"
    content_type = "application/json"
    response_type = BytesResponse
    supports_companion_param = False

    root: str
    enabled: bool

    def __post_init__(self) -> None:
        """Address the anonymous-access property."""
        self.path = f"{self.root}/allowAnonymous"

    @property
    def content(self) -> bytes:
        """Encode the API-specific property write payload."""
        data: SetAllowAnonymousRequestT = {"data": {"allowAnonymous": self.enabled}}
        return orjson.dumps(data)
