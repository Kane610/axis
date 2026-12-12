"""Discovery models for the VAPIX Device Configuration API framework.

https://developer.axis.com/vapix/device-configuration/device-configuration-apis/
"""

from dataclasses import dataclass
from typing import Any, Literal, Self, TypedDict

import orjson

from ...errors import ResponseError
from ..api import ApiItem, ApiRequest, ApiResponse


class DeviceConfigurationErrorDataT(TypedDict):
    """Error code and message returned by a Device Configuration API."""

    code: int
    message: str


class DeviceConfigurationErrorResponseT(TypedDict):
    """Error response returned by a Device Configuration API."""

    error: DeviceConfigurationErrorDataT
    status: Literal["error"]


def decode_response(bytes_data: bytes) -> dict[str, Any]:
    """Decode a Device Configuration response and reject failure envelopes."""
    msg = "Invalid device configuration response"
    try:
        result: Any = orjson.loads(bytes_data)
    except orjson.JSONDecodeError as err:
        raise ResponseError(msg) from err
    if not isinstance(result, dict):
        raise ResponseError(msg)
    if result.get("status") == "error":
        error = result.get("error")
        if (
            not isinstance(error, dict)
            or type(error.get("code")) is not int
            or not isinstance(error.get("message"), str)
        ):
            raise ResponseError(msg)
        msg = f"Device configuration error {error['code']}: {error['message']}"
        raise ResponseError(msg)
    if result.get("status") != "success":
        raise ResponseError(msg)
    return result


@dataclass(frozen=True)
class DeviceConfigurationApi(ApiItem):
    """One advertised configuration API and its major version."""

    api_id: str
    major_version: str
    rest_api: str
    state: str
    version: str

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Decode a discovery entry, retaining its original API identifier."""
        api_id = data["api_id"]
        major_version = data["major_version"]
        details = data["details"]
        if (
            not isinstance(api_id, str)
            or not isinstance(major_version, str)
            or not isinstance(details, dict)
            or not all(
                isinstance(details.get(key), str)
                for key in ("rest_api", "state", "version")
            )
        ):
            msg = "Invalid device configuration discovery entry"
            raise ResponseError(msg)
        return cls(
            id=f"{api_id}/{major_version}",
            api_id=api_id,
            major_version=major_version,
            rest_api=details["rest_api"],
            state=details["state"],
            version=details["version"],
        )


@dataclass
class GetApisResponse(ApiResponse[dict[str, DeviceConfigurationApi]]):
    """The configuration APIs advertised by the device."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode the discovery catalog and reject malformed responses."""
        msg = "Invalid device configuration discovery response"
        try:
            data: Any = orjson.loads(bytes_data)
        except orjson.JSONDecodeError as err:
            raise ResponseError(msg) from err
        if not isinstance(data, dict):
            raise ResponseError(msg)
        apis: dict[str, DeviceConfigurationApi] = {}
        for api_id, versions in data.items():
            if not isinstance(versions, dict):
                raise ResponseError(msg)
            for major_version, details in versions.items():
                api = DeviceConfigurationApi.decode(
                    {
                        "api_id": api_id,
                        "major_version": major_version,
                        "details": details,
                    }
                )
                apis[api.id] = api
        return cls(data=apis)


@dataclass
class GetApisRequest(ApiRequest[GetApisResponse]):
    """Request the Device Configuration API discovery catalog."""

    method = "get"
    path = "/config/discover/apis"
    content_type = "application/json"
    response_type = GetApisResponse
    supports_companion_param = False
