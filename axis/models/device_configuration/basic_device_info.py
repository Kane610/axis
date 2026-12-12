"""Models for the VAPIX Basic Device Info configuration API.

https://developer.axis.com/vapix/device-configuration/basic-device-info-api/
"""

from dataclasses import dataclass
from typing import Any, Self

import orjson

from ...errors import ResponseError
from ..api import ApiItem, ApiRequest, ApiResponse, BytesResponse
from .device_configuration import decode_response


@dataclass(frozen=True)
class BasicDeviceInfo(ApiItem):
    """Whether anonymous clients may read basic device information."""

    allow_anonymous: bool

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Decode the root entity's anonymous-access setting."""
        allowed = data.get("allowAnonymous")
        if not isinstance(allowed, bool):
            msg = "Invalid basic device info configuration"
            raise ResponseError(msg)
        return cls(id="0", allow_anonymous=allowed)


@dataclass
class GetBasicDeviceInfoResponse(ApiResponse[BasicDeviceInfo]):
    """The root Basic Device Info configuration entity."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode the root entity response."""
        data = decode_response(bytes_data).get("data")
        if not isinstance(data, dict):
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
        return orjson.dumps({"data": {"allowAnonymous": self.enabled}})
