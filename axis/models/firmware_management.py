"""Models for the VAPIX Firmware Management API.

https://developer.axis.com/vapix/network-video/firmware-management-api/
"""

from dataclasses import dataclass
from typing import Any, ClassVar, Literal, Self

import orjson

from ..errors import ResponseError
from .api import CONTEXT, ApiRequest, ApiResponse

API_VERSION = "1.0"
PATH = "/axis-cgi/firmwaremanagement.cgi"

type FactoryDefaultMode = Literal["soft", "hard"]
type UpgradeDefaultMode = Literal["none", "soft", "hard"]
type AutoCommit = Literal["never", "boot", "started", "default"]


class FirmwareManagementError(ResponseError):
    """A firmware management error reported by the device."""

    def __init__(self, code: int, message: str) -> None:
        """Keep the device error code and message."""
        self.code = code
        self.message = message
        super().__init__(f"Firmware management error {code}: {message}")


def decode_data(bytes_data: bytes, method: str) -> dict[str, Any]:
    """Decode a response envelope and surface device errors."""
    msg = "Invalid firmware management response"
    try:
        result: Any = orjson.loads(bytes_data)
    except orjson.JSONDecodeError as err:
        raise ResponseError(msg) from err
    if not isinstance(result, dict):
        raise ResponseError(msg)
    if "error" in result:
        error = result["error"]
        if (
            not isinstance(error, dict)
            or type(error.get("code")) is not int
            or not isinstance(error.get("message"), str)
        ):
            raise ResponseError(msg)
        raise FirmwareManagementError(error["code"], error["message"])
    if result.get("method") != method or not isinstance(result.get("apiVersion"), str):
        raise ResponseError(msg)
    data = result.get("data")
    if not isinstance(data, dict):
        raise ResponseError(msg)
    return data


@dataclass(frozen=True)
class FirmwareStatus:
    """Firmware versions and optional rollback and commit status."""

    active_firmware_version: str
    active_firmware_part: str
    inactive_firmware_version: str | None = None
    is_committed: bool | None = None
    pending_commit: str | None = None
    time_to_rollback: int | None = None
    last_upgrade_at: str | None = None

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Validate status fields, including the API's isCommited spelling."""
        required = ("activeFirmwareVersion", "activeFirmwarePart")
        optional = {
            "inactiveFirmwareVersion": str,
            "isCommited": bool,
            "pendingCommit": str,
            "timeToRollback": int,
            "lastUpgradeAt": str,
        }
        if any(not isinstance(data.get(key), str) for key in required) or any(
            key in data and type(data[key]) is not field_type
            for key, field_type in optional.items()
        ):
            msg = "Invalid firmware management status"
            raise ResponseError(msg)
        return cls(
            active_firmware_version=data["activeFirmwareVersion"],
            active_firmware_part=data["activeFirmwarePart"],
            inactive_firmware_version=data.get("inactiveFirmwareVersion"),
            is_committed=data.get("isCommited"),
            pending_commit=data.get("pendingCommit"),
            time_to_rollback=data.get("timeToRollback"),
            last_upgrade_at=data.get("lastUpgradeAt"),
        )


@dataclass
class FirmwareStatusResponse(ApiResponse[FirmwareStatus]):
    """Current firmware status."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode a status response."""
        return cls(data=FirmwareStatus.decode(decode_data(bytes_data, "status")))


@dataclass
class FirmwareVersionResponse(ApiResponse[str]):
    """Firmware version returned by upgrade or commit."""

    operation: ClassVar[str] = "commit"

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode the reported firmware version."""
        version = decode_data(bytes_data, cls.operation).get("firmwareVersion")
        if not isinstance(version, str):
            msg = "Invalid firmware management version"
            raise ResponseError(msg)
        return cls(data=version)


class UpgradeResponse(FirmwareVersionResponse):
    """Firmware version returned by an upgrade."""

    operation = "upgrade"


@dataclass
class SupportedVersionsResponse(ApiResponse[list[str]]):
    """Versions supported by the firmware management API."""

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Decode the supported API versions."""
        versions = decode_data(bytes_data, "getSupportedVersions").get("apiVersions")
        if not isinstance(versions, list) or not all(
            isinstance(version, str) for version in versions
        ):
            msg = "Invalid firmware management versions"
            raise ResponseError(msg)
        return cls(data=versions)


@dataclass
class RebootResponse(ApiResponse[None]):
    """Successful result for an operation with no returned data."""

    operation: ClassVar[str] = "reboot"

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Validate the response and report any device error."""
        decode_data(bytes_data, cls.operation)
        return cls(data=None)


class RollbackResponse(RebootResponse):
    """Successful rollback result."""

    operation = "rollback"


class PurgeResponse(RebootResponse):
    """Successful purge result."""

    operation = "purge"


class StopAutoResponse(RebootResponse):
    """Successful stop-auto result."""

    operation = "stopAuto"


class FactoryDefaultResponse(RebootResponse):
    """Successful factory-default result."""

    operation = "factoryDefault"


@dataclass
class FirmwareRequest:
    """Common JSON request for the firmware management API."""

    method = "post"
    path = PATH
    content_type = "application/json"
    supports_companion_param = False
    operation: ClassVar[str]
    include_version: ClassVar[bool] = True

    api_version: str = API_VERSION
    context: str = CONTEXT

    @property
    def content(self) -> bytes:
        """Encode the firmware method as JSON."""
        payload: dict[str, Any] = {"context": self.context, "method": self.operation}
        if self.include_version:
            payload = {"apiVersion": self.api_version, **payload}
        return orjson.dumps(payload)


class StatusRequest(FirmwareRequest, ApiRequest[FirmwareStatusResponse]):
    """Read firmware status."""

    operation = "status"
    response_type = FirmwareStatusResponse


class SupportedVersionsRequest(FirmwareRequest, ApiRequest[SupportedVersionsResponse]):
    """Read supported API versions."""

    operation = "getSupportedVersions"
    include_version = False
    response_type = SupportedVersionsResponse


class CommitRequest(FirmwareRequest, ApiRequest[FirmwareVersionResponse]):
    """Commit the active firmware."""

    operation = "commit"
    response_type = FirmwareVersionResponse


class RebootRequest(FirmwareRequest, ApiRequest[RebootResponse]):
    """Reboot the device."""

    operation = "reboot"
    response_type = RebootResponse


class RollbackRequest(FirmwareRequest, ApiRequest[RollbackResponse]):
    """Restore the previous firmware and its configuration."""

    operation = "rollback"
    response_type = RollbackResponse


class PurgeRequest(FirmwareRequest, ApiRequest[PurgeResponse]):
    """Remove the previous firmware."""

    operation = "purge"
    response_type = PurgeResponse


class StopAutoRequest(FirmwareRequest, ApiRequest[StopAutoResponse]):
    """Stop the automatic rollback timer without committing."""

    operation = "stopAuto"
    response_type = StopAutoResponse


@dataclass
class FactoryDefaultRequest(FirmwareRequest, ApiRequest[FactoryDefaultResponse]):
    """Reset settings to factory defaults."""

    operation = "factoryDefault"
    response_type = FactoryDefaultResponse
    mode: FactoryDefaultMode = "soft"

    @property
    def content(self) -> bytes:
        """Encode the selected factory-default mode."""
        if self.mode not in ("soft", "hard"):
            msg = "Invalid factory default mode"
            raise ValueError(msg)
        payload = orjson.loads(super().content)
        payload["params"] = {"factoryDefaultMode": self.mode}
        return orjson.dumps(payload)


def upgrade_content(
    *,
    api_version: str = API_VERSION,
    context: str = CONTEXT,
    factory_default_mode: UpgradeDefaultMode = "none",
    auto_commit: AutoCommit = "default",
    auto_rollback: str = "default",
) -> bytes:
    """Encode the first multipart field for a firmware upgrade."""
    if factory_default_mode not in ("none", "soft", "hard"):
        msg = "Invalid upgrade factory default mode"
        raise ValueError(msg)
    if auto_commit not in ("never", "boot", "started", "default"):
        msg = "Invalid automatic commit mode"
        raise ValueError(msg)
    if not isinstance(auto_rollback, str) or (
        auto_rollback not in ("never", "default")
        and not (auto_rollback.isascii() and auto_rollback.isdecimal())
    ):
        msg = "Invalid automatic rollback value"
        raise ValueError(msg)
    return orjson.dumps(
        {
            "apiVersion": api_version,
            "context": context,
            "method": "upgrade",
            "params": {
                "factoryDefaultMode": factory_default_mode,
                "autoCommit": auto_commit,
                "autoRollback": auto_rollback,
            },
        }
    )
