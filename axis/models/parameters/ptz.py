"""PTZ parameters from param.cgi."""

from dataclasses import dataclass
import logging
from typing import Any, NotRequired, Self, TypedDict

from .param_cgi import ParamItem

LOGGER = logging.getLogger(__name__)


class PtzImageSourceParamT(TypedDict):
    """Whether PTZ is enabled for one image source."""

    PTZEnabled: bool


class PtzLimitParamT(TypedDict):
    """Optional minimum and maximum movement, focus, iris, zoom, and brightness limits."""

    MaxBrightness: NotRequired[int]
    MaxFieldAngle: NotRequired[int]
    MaxFocus: NotRequired[int]
    MaxIris: NotRequired[int]
    MaxPan: NotRequired[int]
    MaxTilt: NotRequired[int]
    MaxZoom: NotRequired[int]
    MinBrightness: NotRequired[int]
    MinFieldAngle: NotRequired[int]
    MinFocus: NotRequired[int]
    MinIris: NotRequired[int]
    MinPan: NotRequired[int]
    MinTilt: NotRequired[int]
    MinZoom: NotRequired[int]


class PresetPositionT(TypedDict):
    """Coordinates and optional name for one saved PTZ position."""

    data: tuple[float, float, float]
    name: str | None


class PtzPresetParamT(TypedDict):
    """Home position, image source, name, and saved positions for a preset group."""

    HomePosition: int
    ImageSource: int
    Name: str | None
    Position: dict[str, PresetPositionT]


class PtzSupportParamT(TypedDict):
    """PTZ operations and features supported by a video-channel driver."""

    AbsoluteBrightness: bool
    AbsoluteFocus: bool
    AbsoluteIris: bool
    AbsolutePan: bool
    AbsoluteTilt: bool
    AbsoluteZoom: bool
    ActionNotification: bool
    AreaZoom: bool
    AutoFocus: bool
    AutoIrCutFilter: bool
    AutoIris: bool
    Auxiliary: bool
    BackLight: bool
    ContinuousBrightness: bool
    ContinuousFocus: bool
    ContinuousIris: bool
    ContinuousPan: bool
    ContinuousTilt: bool
    ContinuousZoom: bool
    DevicePreset: bool
    DigitalZoom: bool
    GenericHTTP: NotRequired[bool]  # Removed with AXIS OS 13
    IrCutFilter: bool
    JoyStickEmulation: NotRequired[bool]  # Removed with AXIS OS 13
    LensOffset: bool
    OSDMenu: bool
    ProportionalSpeed: bool
    RelativeBrightness: bool
    RelativeFocus: bool
    RelativeIris: bool
    RelativePan: bool
    RelativeTilt: bool
    RelativeZoom: bool
    ServerPreset: bool
    SpeedCtl: bool


class PtzUserAdvParamT(TypedDict):
    """Advanced movement-speed setting for a PTZ video channel."""

    MoveSpeed: int


class PtzUserCtlQueueParamT(TypedDict):
    """User control queue policy and timeout settings for a PTZ channel."""

    Priority: int
    TimeoutTime: int
    TimeoutType: str
    UseCookie: str
    UserGroup: str


class PtzVariousParamT(TypedDict):
    """Control-queue and optional movement settings for a PTZ video channel."""

    CtlQueueing: bool
    CtlQueueLimit: int
    CtlQueuePollTime: int
    HomePresetSet: NotRequired[bool]  # Removed with AXIS OS 13
    Locked: NotRequired[bool]
    MaxProportionalSpeed: NotRequired[int]
    PanEnabled: NotRequired[bool]
    ProportionalSpeedEnabled: NotRequired[bool]
    ReturnToOverview: int
    SpeedCtlEnabled: NotRequired[bool]
    TiltEnabled: NotRequired[bool]
    ZoomEnabled: NotRequired[bool]


class PtzParamT(TypedDict):
    """Top-level PTZ channel, driver, preset, limit, and capability settings."""

    BoaProtPTZOperator: str
    CameraDefault: int
    NbrOfCameras: int
    NbrOfSerPorts: int
    CamPorts: dict[str, int]
    ImageSource: dict[str, PtzImageSourceParamT]
    Limit: NotRequired[dict[str, PtzLimitParamT]]
    Preset: dict[str, PtzPresetParamT]
    PTZDriverStatuses: dict[str, int]
    Support: NotRequired[dict[str, PtzSupportParamT]]
    UserAdv: dict[str, PtzUserAdvParamT]
    UserCtlQueue: dict[str, PtzUserCtlQueueParamT]
    Various: NotRequired[dict[str, PtzVariousParamT]]


@dataclass
class PtzImageSource:
    """PTZ enablement for one image source."""

    ptz_enabled: bool

    @classmethod
    def decode(cls, data: PtzImageSourceParamT) -> Self:
        """Convert image-source PTZ settings into a model."""
        return cls(ptz_enabled=data["PTZEnabled"])

    @classmethod
    def from_dict(cls, data: dict[str, PtzImageSourceParamT]) -> dict[str, Self]:
        """Convert image-source entries and index them by source number."""
        return {k[1:]: cls.decode(v) for k, v in data.items()}


@dataclass
class PtzLimit:
    """PTZ.Limit.L# are populated when a driver is installed on a video channel.

    Index # is the video channel number, starting on 1.
    When it is possible to obtain the current position from the driver,
    for example the current pan position, it is possible to apply limit restrictions
    to the requested operation. For instance, if an absolute pan to position 150
    is requested, but the upper limit is set to 140, the new pan position will be 140.
    This is the purpose of all but MinFieldAngle and MaxFieldAngle in this group.
    The purpose of those two parameters is to calibrate image centering.
    """

    max_brightness: int | None
    min_brightness: int | None
    max_field_angle: int | None
    min_field_angle: int | None
    max_focus: int | None
    min_focus: int | None
    max_iris: int | None
    min_iris: int | None
    max_pan: int | None
    min_pan: int | None
    max_tilt: int | None
    min_tilt: int | None
    max_zoom: int | None
    min_zoom: int | None

    @classmethod
    def decode(cls, data: PtzLimitParamT) -> Self:
        """Convert the available movement limits into normalized fields."""
        return cls(
            max_zoom=data.get("MaxZoom"),
            min_zoom=data.get("MinZoom"),
            max_brightness=data.get("MaxBrightness"),
            min_brightness=data.get("MinBrightness"),
            max_field_angle=data.get("MaxFieldAngle"),
            min_field_angle=data.get("MinFieldAngle"),
            max_focus=data.get("MaxFocus"),
            min_focus=data.get("MinFocus"),
            max_iris=data.get("MaxIris"),
            min_iris=data.get("MinIris"),
            max_pan=data.get("MaxPan"),
            min_pan=data.get("MinPan"),
            max_tilt=data.get("MaxTilt"),
            min_tilt=data.get("MinTilt"),
        )

    @classmethod
    def from_dict(cls, data: dict[str, PtzLimitParamT]) -> dict[str, Self]:
        """Convert limit entries and index them by video-channel number."""
        return {k[1:]: cls.decode(v) for k, v in data.items()}


@dataclass
class PtzSupport:
    """Movement and lens capabilities reported for a PTZ video channel.

    A parameter in the group has the value true if the corresponding capability
    is supported by the driver. The index # is the video channel number
    which starts from 1.
    An absolute operation means moving to a certain position,
    a relative operation means moving relative to the current position.
    Arguments referred to apply to PTZ control.
    """

    absolute_brightness: bool
    absolute_focus: bool
    absolute_iris: bool
    absolute_pan: bool
    absolute_tilt: bool
    absolute_zoom: bool
    action_notification: bool
    area_zoom: bool
    auto_focus: bool
    auto_ir_cut_filter: bool
    auto_iris: bool
    auxiliary: bool
    back_light: bool
    continuous_brightness: bool
    continuous_focus: bool
    continuous_iris: bool
    continuous_pan: bool
    continuous_tilt: bool
    continuous_zoom: bool
    device_preset: bool
    digital_zoom: bool
    generic_http: bool | None  # Removed with AXIS OS 13
    ir_cut_filter: bool
    joystick_emulation: bool | None  # Removed with AXIS OS 13
    lens_offset: bool
    osd_menu: bool
    proportional_speed: bool
    relative_brightness: bool
    relative_focus: bool
    relative_iris: bool
    relative_pan: bool
    relative_tilt: bool
    relative_zoom: bool
    server_preset: bool
    speed_control: bool

    @classmethod
    def decode(cls, data: PtzSupportParamT) -> Self:
        """Convert the driver's PTZ capability flags into normalized fields."""
        return cls(
            absolute_brightness=data["AbsoluteBrightness"],
            absolute_focus=data["AbsoluteFocus"],
            absolute_iris=data["AbsoluteIris"],
            absolute_pan=data["AbsolutePan"],
            absolute_tilt=data["AbsoluteTilt"],
            absolute_zoom=data["AbsoluteZoom"],
            action_notification=data["ActionNotification"],
            area_zoom=data["AreaZoom"],
            auto_focus=data["AutoFocus"],
            auto_ir_cut_filter=data["AutoIrCutFilter"],
            auto_iris=data["AutoIris"],
            auxiliary=data["Auxiliary"],
            back_light=data["BackLight"],
            continuous_brightness=data["ContinuousBrightness"],
            continuous_focus=data["ContinuousFocus"],
            continuous_iris=data["ContinuousIris"],
            continuous_pan=data["ContinuousPan"],
            continuous_tilt=data["ContinuousTilt"],
            continuous_zoom=data["ContinuousZoom"],
            device_preset=data["DevicePreset"],
            digital_zoom=data["DigitalZoom"],
            generic_http=data.get("GenericHTTP"),
            ir_cut_filter=data["IrCutFilter"],
            joystick_emulation=data.get("JoyStickEmulation"),
            lens_offset=data["LensOffset"],
            osd_menu=data["OSDMenu"],
            proportional_speed=data["ProportionalSpeed"],
            relative_brightness=data["RelativeBrightness"],
            relative_focus=data["RelativeFocus"],
            relative_iris=data["RelativeIris"],
            relative_pan=data["RelativePan"],
            relative_tilt=data["RelativeTilt"],
            relative_zoom=data["RelativeZoom"],
            server_preset=data["ServerPreset"],
            speed_control=data["SpeedCtl"],
        )

    @classmethod
    def from_dict(cls, data: dict[str, PtzSupportParamT]) -> dict[str, Self]:
        """Convert capability entries and index them by video-channel number."""
        return {k[1:]: cls.decode(v) for k, v in data.items()}


@dataclass
class PtzVarious:
    """Control-queue and optional movement settings reported for a PTZ channel.

    The index # is the video channel number which starts from 1.
    The group consists of several different types of parameters for the video channel.
    To distinguish the parameter types, the group is presented as
    three different categories below. The Enabled parameters determine
    if a specific feature can be controlled using ptz.cgi (see section PTZ control).
    """

    control_queueing: bool
    control_queue_limit: int
    control_queue_poll_time: int
    home_preset_set: bool | None
    locked: bool
    max_proportional_speed: int | None
    pan_enabled: bool | None
    proportional_speed_enabled: bool | None
    return_to_overview: int | None
    speed_control_enabled: bool | None
    tilt_enabled: bool | None
    zoom_enabled: bool | None

    @classmethod
    def decode(cls, data: PtzVariousParamT) -> Self:
        """Convert the driver's miscellaneous PTZ settings into normalized fields."""
        return cls(
            control_queueing=data["CtlQueueing"],
            control_queue_limit=data["CtlQueueLimit"],
            control_queue_poll_time=data["CtlQueuePollTime"],
            home_preset_set=data.get("HomePresetSet"),  # Removed with AXIS OS 13
            locked=data.get("Locked", False),
            max_proportional_speed=data.get("MaxProportionalSpeed"),
            pan_enabled=data.get("PanEnabled"),
            proportional_speed_enabled=data.get("ProportionalSpeedEnabled"),
            return_to_overview=data.get("ReturnToOverview"),
            speed_control_enabled=data.get("SpeedCtlEnabled"),
            tilt_enabled=data.get("TiltEnabled"),
            zoom_enabled=data.get("ZoomEnabled"),
        )

    @classmethod
    def from_dict(cls, data: dict[str, PtzVariousParamT]) -> dict[str, Self]:
        """Convert miscellaneous settings and index them by video-channel number."""
        return {k[1:]: cls.decode(v) for k, v in data.items()}


@dataclass(frozen=True)
class PtzParam(ParamItem):
    """Device PTZ channels, image sources, movement limits, and driver capabilities."""

    camera_default: int
    """Default video channel used by PTZ requests when they omit a camera number.

    """

    number_of_cameras: int
    """Number of video channels available for PTZ control."""

    number_of_serial_ports: int
    """Number of serial ports used by PTZ drivers."""

    cam_ports: dict[str, int]

    image_source: dict[str, PtzImageSource]

    limits: dict[str, PtzLimit]
    """Per-channel movement and lens limits reported by installed PTZ drivers."""

    support: dict[str, PtzSupport]
    """PTZ operations and features supported by each installed driver."""

    various: dict[str, PtzVarious]
    """Additional movement and control-queue settings reported by each driver."""

    @classmethod
    def decode_to_dict(cls, data: list[Any]) -> dict[str, Self]:
        """Decode camera settings, leaving non-camera PTZ groups without entries."""
        if "CameraDefault" not in data[0]:
            LOGGER.warning(
                "PTZ parameters do not include a default camera; "
                "no PTZ camera data was loaded."
            )
            return {}
        return super().decode_to_dict(data)

    @classmethod
    def decode(cls, data: PtzParamT) -> Self:
        """Convert the param.cgi PTZ group into normalized channel models."""
        return cls(
            id="ptz",
            camera_default=data["CameraDefault"],
            number_of_cameras=data.get("NbrOfCameras", 1),
            number_of_serial_ports=data["NbrOfSerPorts"],
            cam_ports=data["CamPorts"],
            image_source=PtzImageSource.from_dict(data["ImageSource"]),
            limits=PtzLimit.from_dict(data.get("Limit", {})),
            support=PtzSupport.from_dict(data.get("Support", {})),
            various=PtzVarious.from_dict(data.get("Various", {})),
        )
