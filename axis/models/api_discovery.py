"""Models for the VAPIX API Discovery endpoint and its API catalog."""

from dataclasses import dataclass
import enum
import logging
from typing import NotRequired, Self, TypedDict

import orjson

from .api import CONTEXT, ApiItem, ApiRequest, ApiResponse

API_VERSION = "1.0"

LOGGER = logging.getLogger(__name__)


class ApiId(enum.StrEnum):
    """The API discovery ID."""

    AIR_QUALITY = "airquality"
    ANALYTICS_METADATA_CONFIG = "analytics-metadata-config"
    API_DISCOVERY = "api-discovery"
    APPLICATION = "application"
    AUDIO_ANALYTICS = "audio-analytics"
    AUDIO_DEVICE_CONTROL = "audio-device-control"
    AUDIO_MIXER = "audio-mixer"
    AUDIO_STREAMING_CAPABILITIES = "audio-streaming-capabilities"
    AUDIT_LOG = "audit-log"
    BASIC_DEVICE_INFO = "basic-device-info"
    CAPTURE_MODE = "capture-mode"
    CUSTOM_HTTP_HEADER = "customhttpheader"
    CUSTOM_FIRMWARE_CERTIFICATE = "custom-firmware-certificate"
    DAY_NIGHT = "daynight"
    DEVICE_CONFIG = "device-config"
    DEVICE_SELF_TEST = "device-self-test"
    DISK_MANAGEMENT = "disk-management"
    DISK_NETWORK_SHARE = "disk-network-share"
    DISK_PROPERTIES = "disk-properties"
    DYNAMIC_OVERLAY = "dynamicoverlay"
    EVENT_MQTT_BRIDGE = "event-mqtt-bridge"
    EVENT_STREAMING_OVER_WEBSOCKET = "event-streaming-over-websocket"
    FEATURE_FLAG = "feature-flag"
    FIRMWARE_MANAGER = "fwmgr"
    GUARD_TOUR = "guard-tour"
    IMAGE_SIZE = "image-size"
    INTERCOM = "intercom-api"
    INTERCOM_READER = "intercom-reader"
    IO_PORT_MANAGEMENT = "io-port-management"
    LIGHT_CONTROL = "light-control"
    MEDIA_CGI = "media-cgi"
    MEDIA_CLIP = "mediaclip"
    MDNS_SD = "mdnssd"
    MQTT_CLIENT = "mqtt-client"
    NETWORK_SETTINGS = "network-settings"
    NETWORK_SPEAKER_PAIRING = "network-speaker-pairing"
    NTP = "ntp"
    OAK = "oak"
    ON_SCREEN_CONTROLS = "onscreencontrols"
    OPTICS_CONTROL = "optics-control"
    OVERLAY_IMAGE = "overlayimage"
    PACKAGE_MANAGER = "packagemanager"
    PARAM_CGI = "param-cgi"
    PIR_SENSOR_CONFIGURATION = "pir-sensor-configuration"
    POWER_SETTINGS = "power-settings"
    PRIVACY_MASK = "privacy-mask"
    PTZ_CONTROL = "ptz-control"
    RECORDING = "recording"
    RECORDING_EXPORT = "recording-export"
    RECORDING_GROUP = "recording-group"
    RECORDING_STORAGE_LIMIT = "recording-storage-limit"
    REMOTE_SERVICE = "remoteservice"
    REMOTE_SYSLOG = "remote-syslog"
    RTSP_OVER_WEBSOCKET = "rtsp-over-websocket"
    SERIAL_PORT = "serial-port"
    SHUTTERGAIN_CGI = "shuttergain-cgi"
    SIGNED_VIDEO = "signed-video"
    SIP = "sip"
    SIREN_AND_LIGHT = "siren-and-light"
    SSH = "ssh"
    STRAIGHTEN_IMAGE = "straightenimage"
    STREAM_PROFILES = "stream-profiles"
    STREAM_STATUS = "streamstatus"
    SUPERVISED_IO = "supervised-io"
    SYSTEM_READY = "systemready"
    TEMPERATURE_CONTROL = "temperaturecontrol"
    TIME_SERVICE = "time-service"
    UPNP = "upnp"
    USER_MANAGEMENT = "user-management"
    VIDEO_STREAMING_INDICATOR = "video-streaming-indicator"
    VIEW_AREA = "view-area"
    WIDGET_OVERLAY = "widget-overlay"
    ZIP_STREAM = "zipstream"

    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> ApiId:
        """Return UNKNOWN for an API identifier not defined by this package."""
        LOGGER.info("Unsupported API discovery ID '%s'", value)
        return ApiId.UNKNOWN


class ApiStatus(enum.StrEnum):
    """The API discovery status."""

    OFFICIAL = "official"
    RELEASED = "released"
    BETA = "beta"
    ALPHA = "alpha"
    DEPRECATED = "deprecated"

    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> ApiStatus:
        """Return UNKNOWN for a status value not recognized by this package."""
        LOGGER.debug("Unsupported API discovery status '%s'", value)
        return ApiStatus.UNKNOWN


class ErrorDataT(TypedDict):
    """Error code and message returned by an API Discovery request."""

    code: int
    message: str


class ApiDescriptionT(TypedDict):
    """One API's identifier, display name, version, status, and documentation link."""

    docLink: NotRequired[str]
    id: str
    name: str
    status: NotRequired[str]
    version: str


class ListApisDataT(TypedDict):
    """The API descriptions returned by the getApiList method."""

    apiList: list[ApiDescriptionT]


class ListApisResponseT(TypedDict):
    """JSON envelope returned by the getApiList method."""

    apiVersion: str
    context: str
    method: str
    data: ListApisDataT
    error: NotRequired[ErrorDataT]


class ApiVersionsT(TypedDict):
    """API versions supported by the device."""

    apiVersions: list[str]


class GetSupportedVersionsResponseT(TypedDict):
    """JSON envelope returned by the getSupportedVersions method."""

    apiVersion: str
    context: str
    method: str
    data: ApiVersionsT
    error: NotRequired[ErrorDataT]


error_codes = {
    1000: "Invalid parameter value specified",
    2002: "HTTP request type not supported. Only POST is supported",
    2003: "Requested API version is not supported",
    2004: "Method not supported",
    4000: "Invalid JSON",
    4002: "Required parameter missing or invalid",
    8000: "Internal error",
}


@dataclass(frozen=True)
class Api(ApiItem):
    """One VAPIX API advertised by the device."""

    name: str
    status: ApiStatus
    version: str
    doc_link: str = ""

    @property
    def api_id(self) -> ApiId:
        """Return the API identifier as a known or UNKNOWN enum value."""
        return ApiId(self.id)

    @classmethod
    def decode(cls, data: ApiDescriptionT) -> Self:
        """Convert an API Discovery catalog entry to an Api."""
        return cls(
            doc_link=data.get("docLink", ""),
            id=data["id"],
            name=data["name"],
            status=ApiStatus(data.get("status", "")),
            version=data["version"],
        )


@dataclass
class GetAllApisResponse(ApiResponse[dict[str, Api]]):
    """API catalog returned by the getApiList method."""

    api_version: str
    context: str
    method: str
    data: dict[str, Api]
    # error: ErrorDataT | None = None

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Parse the catalog response and index APIs by their identifiers."""
        data: ListApisResponseT = orjson.loads(bytes_data)
        return cls(
            api_version=data["apiVersion"],
            context=data["context"],
            method=data["method"],
            data=Api.decode_to_dict(data["data"]["apiList"]),
        )


@dataclass
class ListApisRequest(ApiRequest[GetAllApisResponse]):
    """Request the device's VAPIX API catalog."""

    method = "post"
    path = "/axis-cgi/apidiscovery.cgi"
    content_type = "application/json"
    response_type = GetAllApisResponse
    supports_companion_param = False
    error_codes = error_codes

    api_version: str = API_VERSION
    context: str = CONTEXT

    @property
    def content(self) -> bytes:
        """Encode a getApiList request as JSON."""
        return orjson.dumps(
            {
                "apiVersion": self.api_version,
                "context": self.context,
                "method": "getApiList",
            }
        )


@dataclass
class GetSupportedVersionsResponse(ApiResponse[list[str]]):
    """API versions supported by API Discovery."""

    api_version: str
    context: str
    method: str
    data: list[str]
    # error: ErrorDataT | None = None

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Parse the supported-version list from the response envelope."""
        data: GetSupportedVersionsResponseT = orjson.loads(bytes_data)
        return cls(
            api_version=data["apiVersion"],
            context=data["context"],
            method=data["method"],
            data=data.get("data", {}).get("apiVersions", []),
        )


@dataclass
class GetSupportedVersionsRequest(ApiRequest[GetSupportedVersionsResponse]):
    """Request the API versions supported by API Discovery."""

    method = "post"
    path = "/axis-cgi/apidiscovery.cgi"
    content_type = "application/json"
    response_type = GetSupportedVersionsResponse
    supports_companion_param = False
    error_codes = error_codes

    context: str = CONTEXT

    @property
    def content(self) -> bytes:
        """Encode a getSupportedVersions request as JSON."""
        return orjson.dumps(
            {
                "context": self.context,
                "method": "getSupportedVersions",
            }
        )
