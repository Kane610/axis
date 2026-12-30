"""Models for the VAPIX Intercom service: call button, keypad, card reader, feedback.

The service has the settings of an intercom and of its card reader, reads and
simulates cards and key presses, connects to a door controller, and controls the
lights, sounds and pictures that tell a visitor what happens.

Every field that Axis documents has its own type and can be None, which means
that the device did not send it, or that it is left out of a call. In a change,
a field that is left out keeps its value.

Texts are as the device writes them. The enumerations name the values that Axis
documents, for comparing and for writing. Axis says that most of these lists can
grow, and the capabilities tell which values a device supports.

The states of the events ``EventTopic.INTERCOM_MAIN_STATE`` and
``EventTopic.INTERCOM_KEYPAD_STATE`` are here too.

https://developer.axis.com/vapix/intercom/intercom-service/
"""

from dataclasses import dataclass, field
import enum
import logging
from typing import Any, Self

import orjson

from ..errors import ApiError, ResponseError
from .api import ApiItem, ApiRequest
from .events.event import (
    DEFAULT_STATE_ITEM,
    EVENT_SOURCE,
    EVENT_SOURCE_IDX,
    EVENT_TOPIC,
    EVENT_TYPE,
    EVENT_VALUE,
    EVENT_VALUES,
    TOPIC_TO_SOURCE_ITEM,
    TOPIC_TO_STATE_ITEM,
    Event,
    EventTopic,
    extract_name_value,
    extract_values,
)
from .json_object import JsonObject, JsonResponse, json_field, to_json

LOGGER = logging.getLogger(__name__)

INVALID_MESSAGE = "Invalid message from the intercom"


class KeypadState(enum.StrEnum):
    """What an intercom's keypad waits for."""

    IDLE = "KSM_IDLE"
    """No key has been pressed."""
    MIXED_MODE = "KSM_MIXED_MODE"
    """A key sequence that ends with # for a PIN, or with the call button for a call."""
    PIN_MODE = "KSM_PIN_MODE"
    """A PIN with the configured number of digits."""
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> KeypadState:
        """Treat a state that Axis has added later as unknown."""
        LOGGER.debug("Unsupported keypad state %s", value)
        return cls.UNKNOWN


class MainState(enum.StrEnum):
    """What an intercom is doing."""

    CONVERSATION = "MSM_CONVERSATION"
    """A call, also before somebody has answered it."""
    IDLE = "MSM_IDLE"
    KEYING = "MSM_KEYING"
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> MainState:
        """Treat a state that Axis has added later as unknown."""
        LOGGER.debug("Unsupported main state %s", value)
        return cls.UNKNOWN


class AccessControlIntegrationProtocol(enum.StrEnum):
    """How the intercom sends cards and codes to an access control system."""

    IP_ACCESS = "IPAccess"
    """Over the network to an Axis door controller; see ``IPAccessConfiguration``."""
    NONE = "None"
    OSDP = "OSDP"
    """Over RS485."""
    WIEGAND = "Wiegand"


class CallButtonIdleBehavior(enum.StrEnum):
    """What the call button's light does when nobody uses it."""

    AUTOMATIC = "Automatic"
    OFF = "Off"
    ON = "On"


class CardDataSource(enum.StrEnum):
    """Where on a card data is read from."""

    CSN = "CSN"
    """The card's serial number, which all cards have."""
    DATA = "Data"
    SECURE_ID = "SecureId"


class CardOutputFormat(enum.StrEnum):
    """How a card is written to the access control system."""

    CUSTOM = "Custom"
    """As ``CustomOutputFormatConfiguration`` says."""
    RAW = "Raw"
    WIEGAND_26 = "Wiegand26"
    WIEGAND_34 = "Wiegand34"
    WIEGAND_37 = "Wiegand37"
    WIEGAND_37_FACILITY_CODE = "Wiegand37FacilityCode"


class CardTypeCategory(enum.StrEnum):
    """The radio frequency of a card: 13.56 MHz or 125 kHz."""

    HIGH_FREQUENCY = "HighFrequency"
    LOW_FREQUENCY = "LowFrequency"


class CardTypeName(enum.StrEnum):
    """The card types that Axis documents. A device supports some of them."""

    AWID = "AWID"
    BLE = "BLE"
    CARDAX = "CARDAX"
    COTAG = "COTAG"
    CTS = "CTS"
    DEISTER = "DEISTER"
    EM4026 = "EM4026"
    EM4305 = "EM4305"
    EM4X02 = "EM4X02"
    EM4X50 = "EM4X50"
    FELICA = "FELICA"
    GPROX = "GPROX"
    HID_ICLASS = "HID_ICLASS"
    HID_PROX = "HID_PROX"
    HITAG_1_S = "HITAG_1_S"
    HITAG_2 = "HITAG_2"
    HITAG_U = "HITAG_U"
    ICT = "ICT"
    IDTECK = "IDTECK"
    INDALA = "INDALA"
    IOPROX = "IOPROX"
    ISO14443B = "ISO14443B"
    ISO15693 = "ISO15693"
    ISOFDX_B = "ISOFDX_B"
    ISOHDX_TIRIS = "ISOHDX_TIRIS"
    ISONAS = "ISONAS"
    KERI = "KERI"
    LEGIC = "LEGIC"
    MIFARE = "MIFARE"
    MIFARE_CLASSIC = "MIFARE_Classic"
    MIFARE_DESFIRE = "MIFARE_DESFire"
    MIFARE_PLUS = "MIFARE_Plus"
    MIFARE_ULTRALIGHT = "MIFARE_Ultralight"
    NEDAP = "NEDAP"
    NEXWATCH = "NEXWATCH"
    NFC_P2P = "NFC_P2P"
    PAC = "PAC"
    PYRAMID = "PYRAMID"
    SRX = "SRX"
    T55X7 = "T55X7"
    TOPAZ = "TOPAZ"
    ULTRAPROX = "ULTRAPROX"


class ColorName(enum.StrEnum):
    """Colors of lights. A device can also take others, written as #RRGGBB."""

    AMBER = "amber"
    BLUE = "blue"
    CYAN = "cyan"
    GREEN = "green"
    MAGENTA = "magenta"
    OFF = "off"
    RED = "red"
    WHITE = "white"


class CompatibilityFlag(enum.StrEnum):
    """Names of the attributes in ``CompatibilityConfiguration``."""

    BYTE_REVERSAL = "ByteReversal"
    MAX_32_BIT = "Max32bit"


class DefaultContactSorting(enum.StrEnum):
    """How contacts are sorted."""

    FIRST_NAME = "SortByFirstName"
    LAST_NAME = "SortByLastName"


class DefaultNameFormat(enum.StrEnum):
    """How the names of contacts are written."""

    FIRST_NAME_FIRST = "FirstNameFirst"
    LAST_NAME_FIRST = "LastNameFirst"


class DESFireCommMode(enum.StrEnum):
    """How data is sent between a MIFARE DESFire card and the reader."""

    AUTO = "Auto"
    ENCRYPTED = "Encrypted"
    PLAIN = "Plain"
    PLAIN_MACED = "Plain_MACed"


class DESFireKeyType(enum.StrEnum):
    """What kind of key a MIFARE DESFire card has."""

    COMPATIBLE_3DES = "Compatible_3DES"
    EV1_3DES = "EV1_3DES"
    EV1_3K3DES = "EV1_3K3DES"
    EV1_AES = "EV1_AES"


class FacilityCodeOverrideMode(enum.StrEnum):
    """When the configured facility code replaces the one of a card."""

    AUTO = "Auto"
    """Never; a missing code is made from the card's other bits."""
    OPTIONAL = "Optional"
    """When the card has none."""
    OVERRIDE = "Override"
    """Always."""


class FeedbackSourceType(enum.StrEnum):
    """Senders of feedback that the device itself uses."""

    EXTERNAL_OSDP = "ExternalOSDP"
    INTERNAL = "Internal"


class IOPinName(enum.StrEnum):
    """The inputs that wires from an access control system can use."""

    I1 = "I1"
    I2 = "I2"
    I3 = "I3"
    I4 = "I4"


class IPAccessScheme(enum.StrEnum):
    """How the intercom connects to a door controller."""

    HTTP = "http"
    HTTPS = "https"


class IPIntegrationProtocol(enum.StrEnum):
    """What the intercom and a door controller say to each other."""

    NONE = "None"
    REMOTE_ACTIVITY = "RemoteActivity"
    """A connection that stays open, so the controller can give feedback at any time."""
    REQUEST_ACCESS = "RequestAccess"
    """A request for each card or code, with feedback in the answer only."""


class KeyFormat(enum.StrEnum):
    """How the key of a card is written."""

    PLAINTEXT = "Plaintext"
    PROTECTED = "Protected"


class KeypressOutputFormat(enum.StrEnum):
    """How a PIN is written on a Wiegand wire."""

    EIGHT_BIT_INVERT_PADDED = "EightBitInvertPadded"
    EIGHT_BIT_ZERO_PADDED = "EightBitZeroPadded"
    FOUR_BIT = "FourBit"
    WIEGAND_26 = "Wiegand26"
    WIEGAND_34 = "Wiegand34"
    WIEGAND_37 = "Wiegand37"
    WIEGAND_37_FACILITY_CODE = "Wiegand37FacilityCode"


class LedControlType(enum.StrEnum):
    """What a light can show."""

    NONE = "none"
    ONOFF = "onoff"
    PWM = "pwm"
    RGB = "rgb"
    RGBPWM = "rgbpwm"


class ParityType(enum.StrEnum):
    """How a parity bit is counted."""

    EVEN = "Even"
    FIX_0 = "Fix0"
    FIX_1 = "Fix1"
    NONE = "None"
    ODD = "Odd"


class PinSourceType(enum.StrEnum):
    """Senders of key presses that the device itself uses."""

    INTERNAL = "Internal"
    UNKNOWN = "Unknown"


class ProbeIPAccessStatus(enum.StrEnum):
    """How the attempt to reach a door controller went."""

    AUTHENTICATION_ERROR = "AuthenticationError"
    CERTIFICATE_ERROR = "CertificateError"
    CONNECTION_ERROR = "ConnectionError"
    NO_ACCESS_POINTS = "NoAccessPoints"
    """The controller answered, but has no door for the intercom."""
    OK = "OK"
    UNKNOWN_ERROR = "UnknownError"


class ReaderId(enum.StrEnum):
    """Readers that the device itself has."""

    INTERNAL = "Internal"


class RegisteredReaderPolicy(enum.StrEnum):
    """Who decides which readers may send cards to the access control system."""

    AUTO = "Auto"
    """The readers that register, which can mask the others."""
    FIXED = "Fixed"
    """The configuration, whatever a reader asks for."""


class RunStyleType(enum.StrEnum):
    """Whether feedback is shown once or until something else replaces it."""

    ONESHOT = "oneshot"
    PERMANENT = "permanent"


class SuppressionMode(enum.StrEnum):
    """When the call button can end a call."""

    NEVER_HANG_UP = "NeverHangUp"
    NONE = "None"
    """Always."""
    TIMEOUT = "Timeout"
    """After ``CallButtonConfiguration.suppression_timeout``."""


class TargetLedType(enum.StrEnum):
    """The lights of an intercom."""

    BACKLIGHT = "backlight"
    """The light behind the keypad."""
    CALL_BUTTON = "callButton"
    STATUS_CALL = "statusCall"
    STATUS_DOOR = "statusDoor"
    STATUS_SPEAK = "statusSpeak"
    STRIPE = "stripe"
    """Mostly shows whether access is granted."""


class UIHighLevelFeedback(enum.StrEnum):
    """What a visitor is told. The device chooses the lights and sounds for it."""

    ACCESS_DENIED = "AccessDenied"
    ACCESS_GRANTED = "AccessGranted"
    ACCESS_GRANTED_AND_REQUIRE = "AccessGrantedAndRequire"
    ALARM = "Alarm"
    AUTHENTICATION_FAILED = "AuthenticationFailed"
    CUSTOM = "Custom"
    DOOR_LOCKED = "DoorLocked"
    DOOR_OPEN_TOO_LONG = "DoorOpenTooLong"
    DOOR_PRE_ALARM_WARNING = "DoorPreAlarmWarning"
    DOOR_UNLOCKED = "DoorUnlocked"
    EARLY_RFID = "EarlyRFID"
    FAULT = "Fault"
    IDLE = "Idle"
    INVALID_CREDENTIAL = "InvalidCredential"
    LOWLEVEL_CONTROL = "LowlevelControl"
    OK = "Ok"
    OTHER = "Other"
    PIN_PAD_CANCEL = "PINPadCancel"
    PIN_PAD_REQUEST = "PINPadRequest"
    PROCESSING = "Processing"
    PROGRESS = "Progress"
    REQUIRE_CARD = "RequireCard"
    REQUIRE_INTERACTION = "RequireInteraction"
    REQUIRE_PIN = "RequirePIN"
    WARNING = "Warning"


@dataclass
class IntercomRequest(ApiRequest[JsonResponse]):
    """Call a method of the service, which is the only field of a JSON object."""

    method = "post"
    path = "/vapix/intercom"
    content_type = "application/json"
    response_type = JsonResponse
    # The service reads arguments from the address too, and refuses unknown ones.
    supports_companion_param = False

    call: str
    arguments: dict[str, Any] = field(default_factory=dict)

    @property
    def content(self) -> bytes:
        """Return the call, without the arguments that are None."""
        return orjson.dumps({self.call: to_json(self.arguments)})


@dataclass(frozen=True)
class Attribute(JsonObject):
    """A name and a value, for settings that have no field of their own."""

    name: str | None = json_field("Name")
    value: str | None = json_field("Value")


@dataclass(frozen=True)
class AttributeInfo(JsonObject):
    """An attribute that a device supports, with its value and type."""

    name: str | None = json_field("Name")
    value: str | None = json_field("Value")
    type: str | None = json_field("Type")
    """``string``, ``int`` or ``bool``."""


# Card reader


@dataclass(frozen=True)
class CardType(JsonObject):
    """A type of card that the reader can read."""

    name: CardTypeName | str | None = json_field("Name")
    """How the type is written in a configuration."""
    display_name: str | None = json_field("DisplayName")
    category: CardTypeCategory | str | None = json_field("Category")
    data_sources: list[CardDataSource | str] | None = json_field("DataSources")


@dataclass(frozen=True)
class CustomOutputFormatConfiguration(JsonObject):
    """The bits of a card, when no other output format fits."""

    facility_code_size: int | None = json_field("facilityCodeSize")
    card_number_size: int | None = json_field("cardNumberSize")
    start_parity: ParityType | str | None = json_field("startParity")
    start_parity_bits: int | None = json_field("startParityBits")
    """How many data bits the start parity covers, from the first one."""
    stop_parity: ParityType | str | None = json_field("stopParity")
    stop_parity_bits: int | None = json_field("stopParityBits")
    """How many data bits the stop parity covers, back from the last one."""


@dataclass(frozen=True)
class OutputFormatConfiguration(JsonObject):
    """How a card is written to the access control system."""

    card_format: CardOutputFormat | str | None = json_field("cardFormat")
    """With ``Raw``, the default, the other fields are not used."""
    card_facility_code_override_mode: FacilityCodeOverrideMode | str | None = (
        json_field("cardFacilityCodeOverrideMode")
    )
    card_facility_code: int | None = json_field("cardFacilityCode")
    """At most 255 for Wiegand 26, and 65535 for the formats with 16 bits."""
    custom: CustomOutputFormatConfiguration | None = json_field("Custom")


@dataclass(frozen=True)
class WiegandConfiguration(JsonObject):
    """The wires, colors and timing of a Wiegand connection."""

    nbr_of_led_pins: int | None = json_field("nbrOfLEDPins")
    """How many wires control the light: 0, 1 or 2."""
    beeper: bool | None = json_field("beeper")
    beeper_pin: IOPinName | str | None = json_field("beeperPin")
    led1_pin: IOPinName | str | None = json_field("LED1Pin")
    led2_pin: IOPinName | str | None = json_field("LED2Pin")
    pulse_width: int | None = json_field("pulseWidth")
    """In microseconds, 20 to 100."""
    pulse_interval: int | None = json_field("pulseInterval")
    """In microseconds, 200 to 20000."""
    frame_interval: int | None = json_field("frameInterval")
    """In microseconds, 20000 to 1000000."""
    led_color_default: ColorName | str | None = json_field("LEDColorDefault")
    """The color without wires. The others are for the state of one or two wires."""
    led_color_0: ColorName | str | None = json_field("LEDColor0")
    led_color_1: ColorName | str | None = json_field("LEDColor1")
    led_color_00: ColorName | str | None = json_field("LEDColor00")
    led_color_01: ColorName | str | None = json_field("LEDColor01")
    led_color_10: ColorName | str | None = json_field("LEDColor10")
    led_color_11: ColorName | str | None = json_field("LEDColor11")
    keypress_format: KeypressOutputFormat | str | None = json_field("keypressFormat")
    keypress_facility_code: int | None = json_field("keypressFacilityCode")


@dataclass(frozen=True)
class OSDPConfiguration(JsonObject):
    """The intercom's address on an OSDP connection."""

    osdp_address: int | None = json_field("OSDPAddress")
    """0 to 126."""


@dataclass(frozen=True)
class PinConfiguration(JsonObject):
    """How a PIN is entered, which has to match the access control system."""

    pin_length: int | None = json_field("pinLength")
    """Digits, at most 32. With 0 there is no PIN."""
    pin_timeout: int | None = json_field("pinTimeout")
    """Seconds to wait for the PIN, 1 to 60."""


@dataclass(frozen=True)
class RequestAccessConfiguration(JsonObject):
    """Which door and reader of a door controller the intercom belongs to."""

    name: str | None = json_field("Name")
    id: str | None = json_field("Id")
    address: str | None = json_field("Address")
    access_controller_token: str | None = json_field("AccessControllerToken")
    """This and the other tokens name things in the controller. They are not secret."""
    source_token: str | None = json_field("SourceToken")
    """The reader."""
    target_token: str | None = json_field("TargetToken")
    """The door."""
    access_point_token: str | None = json_field("AccessPointToken")


@dataclass(frozen=True)
class IPAccessConfiguration(JsonObject):
    """How the intercom signs in to a door controller on the network."""

    scheme: IPAccessScheme | str | None = json_field("Scheme")
    address: str | None = json_field("Address")
    """A host name, with a port if it is not the usual one."""
    username: str | None = json_field("Username")
    password: str | None = json_field("Password")
    verify_certificate: bool | None = json_field("VerifyCertificate")
    ip_protocol: IPIntegrationProtocol | str | None = json_field("IPProtocol")
    request_access_configuration: RequestAccessConfiguration | None = json_field(
        "RequestAccessConfiguration"
    )


@dataclass(frozen=True)
class CompatibilityConfiguration(JsonObject):
    """Settings for access control systems that read cards in their own way."""

    compatibility_configs: list[Attribute] | None = json_field("CompatibilityConfigs")
    """See ``CompatibilityFlag`` for the names."""


@dataclass(frozen=True)
class DESFireEncryption(JsonObject):
    """The key and the file of a MIFARE DESFire card."""

    aid: str | None = json_field("AID")
    """The application on the card, in hexadecimal with the lowest byte first."""
    key_format: KeyFormat | str | None = json_field("keyFormat")
    key: str | None = json_field("key")
    """In hexadecimal: 16 bytes for 3DES and AES, 24 bytes for 3K3DES."""
    key_type: DESFireKeyType | str | None = json_field("keyType")
    comm_mode: DESFireCommMode | str | None = json_field("commMode")
    key_nbr: int | None = json_field("keyNbr")
    """0 to 13, where 0 is the main key."""
    file_nbr: int | None = json_field("fileNbr")
    """0 to 31."""


@dataclass(frozen=True)
class MifareClassicEncryption(JsonObject):
    """The keys and the place on a MIFARE Classic card."""

    key_a_format: KeyFormat | str | None = json_field("keyAFormat")
    key_a: str | None = json_field("keyA")
    """6 bytes in hexadecimal, as ``key_b``."""
    key_b_format: KeyFormat | str | None = json_field("keyBFormat")
    key_b: str | None = json_field("keyB")
    start_sector: int | None = json_field("startSector")
    """0 to 39. Sectors from 32 have 16 blocks, the others 4, of 16 bytes each."""
    start_block: int | None = json_field("startBlock")
    skip_last_block_in_sector: bool | None = json_field("skipLastBlockInSector")


@dataclass(frozen=True)
class MifareULEncryption(JsonObject):
    """The key of a MIFARE Ultralight C card."""

    key_format: KeyFormat | str | None = json_field("keyFormat")
    key: str | None = json_field("key")
    """16 bytes in hexadecimal."""


@dataclass(frozen=True)
class CardDataConfig(JsonObject):
    """How to read a piece of data from a card: where it is, and the keys to it."""

    name: str | None = json_field("name")
    """Names the data, such as an employee number. ``CardData`` has the same name."""
    card_type: CardTypeName | str | None = json_field("cardType")
    data_source: CardDataSource | str | None = json_field("dataSource")
    enabled: bool | None = json_field("enabled")
    required: bool | None = json_field("required")
    """Whether a card without the data is ignored."""
    use_as_uid: bool | None = json_field("useAsUid")
    """Whether the data replaces the card's own ID. Several are put together."""
    offset_byte: int | None = json_field("offsetByte")
    length_in_bytes: int | None = json_field("lengthInBytes")
    """0 reads everything. The lengths in bytes and in bits are added."""
    offset_bits: int | None = json_field("offsetBits")
    length_in_bits: int | None = json_field("lengthInBits")
    attributes: list[Attribute] | None = json_field("attributes")
    desfire_encryption: DESFireEncryption | None = json_field("DESFireEncryption")
    mifare_classic_encryption: MifareClassicEncryption | None = json_field(
        "MifareClassicEncryption"
    )
    mifare_ul_encryption: MifareULEncryption | None = json_field("MifareULEncryption")


@dataclass(frozen=True)
class RegisteredReaderConfiguration(JsonObject):
    """Which readers may send cards to the access control system."""

    reader_ids: list[ReaderId | str] | None = json_field("ReaderIds")
    """Used with the policy ``Fixed``."""
    policy: RegisteredReaderPolicy | str | None = json_field("Policy")


@dataclass(frozen=True)
class CardReaderConfiguration(JsonObject):
    """What cards are read, and how cards and codes reach the access control system."""

    protocol: AccessControlIntegrationProtocol | str | None = json_field("Protocol")
    card_types: list[CardTypeName | str] | None = json_field("CardTypes")
    """The types that are read. Types that are not used should be left out."""
    wiegand_configuration: WiegandConfiguration | None = json_field(
        "WiegandConfiguration"
    )
    osdp_configuration: OSDPConfiguration | None = json_field("OSDPConfiguration")
    pin_configuration: PinConfiguration | None = json_field("PinConfiguration")
    ip_access_configuration: IPAccessConfiguration | None = json_field(
        "IPAccessConfiguration"
    )
    compatibility_configuration: CompatibilityConfiguration | None = json_field(
        "CompatibilityConfiguration"
    )
    card_data_configs: list[CardDataConfig] | None = json_field("CardDataConfigs")
    registered_reader_configuration: RegisteredReaderConfiguration | None = json_field(
        "RegisteredReaderConfiguration"
    )
    output_format: OutputFormatConfiguration | None = json_field("OutputFormat")
    sensitive_rfid_event_enabled: bool | None = json_field("SensitiveRFIDEventEnabled")
    """Whether card events have the card's ID and number, which are empty otherwise."""
    sensitive_pin_event_enabled: bool | None = json_field("SensitivePINEventEnabled")
    """Whether key events have the PIN, which is empty otherwise."""


@dataclass(frozen=True)
class ReaderIdWithMask(JsonObject):
    """A reader, and whether its cards are kept from the access control system."""

    reader_id: str | None = json_field("readerId")
    is_masked: bool | None = json_field("isMasked")


@dataclass(frozen=True)
class TagPresentedInfo(JsonObject):
    """A card that was shown to a reader, or that is simulated."""

    tag_uid: str | None = json_field("TagUid")
    """At most 32 bytes in hexadecimal."""
    bit_count: int | None = json_field("BitCount")
    tag_type: CardTypeName | str | None = json_field("TagType")
    reader_id: ReaderId | str | None = json_field("ReaderId")
    age: int | None = json_field("Age")
    """Seconds since the card was shown."""
    facility_code: str | None = json_field("FacilityCode")
    card_number: str | None = json_field("CardNumber")
    format: CardOutputFormat | str | None = json_field("Format")
    masked: bool | None = json_field("Masked")


@dataclass(frozen=True)
class CardData(JsonObject):
    """A piece of data from a card, as a ``CardDataConfig`` describes it."""

    name: str | None = json_field("name")
    bit_count: int | None = json_field("bitCount")
    """How many of the bits count, from the left."""
    byte_count: int | None = json_field("byteCount")
    data: str | None = json_field("data")
    """In hexadecimal."""


# Configuration and report


@dataclass(frozen=True)
class CallButtonConfiguration(JsonObject):
    """What the call button does during a call."""

    call_button_key_trigger: str | None = json_field("callButtonKeyTrigger")
    """The button, which is ``C`` in this service."""
    suppression_timeout: int | None = json_field("suppressionTimeout")
    """Seconds before the button can end the call."""
    suppression_mode: SuppressionMode | str | None = json_field("suppressionMode")


@dataclass(frozen=True)
class Configuration(JsonObject, ApiItem):
    """All settings of the service. Gains are in decibels."""

    id: str = "0"
    version: str | None = json_field("Version")
    call_triggers_enabled: bool | None = json_field("CallTriggersEnabled")
    call_by_numbers_enabled: bool | None = json_field("CallByNumbersEnabled")
    """Whether a number that is not in the phone book can be called."""
    default_contact_sorting: DefaultContactSorting | str | None = json_field(
        "DefaultContactSorting"
    )
    default_name_format: DefaultNameFormat | str | None = json_field(
        "DefaultNameFormat"
    )
    audioclip_volume: int | None = json_field("AudioclipVolume")
    """Replaced by the gains, and only written; it changes all of them."""
    beeper_volume: int | None = json_field("BeeperVolume")
    """Replaced by ``beeper_gain``, and only written."""
    feedback_enabled: bool | None = json_field("FeedbackEnabled")
    feedback_gain: int | None = json_field("FeedbackGain")
    """The sound of keys and cards, -20 to 10."""
    outgoing_ringtone_enabled: bool | None = json_field("OutgoingRingtoneEnabled")
    outgoing_ringtone_gain: int | None = json_field("OutgoingRingtoneGain")
    """-20 to 10."""
    outgoing_ringtone: str | None = json_field("OutgoingRingtone")
    """The path of an audio clip on the device."""
    incoming_ringtone_enabled: bool | None = json_field("IncomingRingtoneEnabled")
    incoming_ringtone_gain: int | None = json_field("IncomingRingtoneGain")
    """-20 to 10."""
    incoming_ringtone: str | None = json_field("IncomingRingtone")
    """The path of an audio clip on the device."""
    beeper_enabled: bool | None = json_field("BeeperEnabled")
    beeper_gain: int | None = json_field("BeeperGain")
    """The sound that Wiegand and OSDP control, -20 to 0."""
    presence_timeout: int | None = json_field("PresenceTimeout")
    """Seconds without a sign of a visitor before nobody is there, 2 to 86400."""
    card_reader_configuration: CardReaderConfiguration | None = json_field(
        "CardReaderConfiguration"
    )
    call_button_configurations: list[CallButtonConfiguration] | None = json_field(
        "CallButtonConfigurations"
    )
    call_button_idle_behavior: CallButtonIdleBehavior | str | None = json_field(
        "CallButtonIdleBehavior"
    )


@dataclass(frozen=True)
class CallButtonInformation(JsonObject):
    """Who the call button calls."""

    vms_call_enabled: bool | None = json_field("VMSCallEnabled")
    """Whether it makes a call that a video management system can answer."""
    number_of_recipients: int | None = json_field("NumberOfRecipients")


@dataclass(frozen=True)
class ContactsInformation(JsonObject):
    """How large the phone book is."""

    number_of_contacts: int | None = json_field("NumberOfContacts")
    number_of_organizations: int | None = json_field("NumberOfOrganizations")


@dataclass(frozen=True)
class ServerReport(JsonObject):
    """The configuration without what is secret, and a summary of the call button."""

    configuration: Configuration | None = json_field("Configuration")
    discarded_fields: list[str] | None = json_field("DiscardedFields")
    """The fields that the device left out, as they are secret."""
    call_button_information: CallButtonInformation | None = json_field(
        "CallButtonInformation"
    )
    contacts_information: ContactsInformation | None = json_field("ContactsInformation")


# Capabilities


@dataclass(frozen=True)
class IntegerValidator(JsonObject):
    """The lowest and highest value of a number in the configuration."""

    name: str | None = json_field("Name")
    min: int | None = json_field("Min")
    max: int | None = json_field("Max")


@dataclass(frozen=True)
class UiLed(JsonObject):
    """A light that the device has, and what it can show."""

    led_id: TargetLedType | str | None = json_field("ledId")
    led_type: LedControlType | str | None = json_field("ledType")


@dataclass(frozen=True)
class ServiceCapabilities(JsonObject):
    """What the device has, and which values its configuration can take."""

    version: str | None = json_field("Version")
    call: bool | None = json_field("Call")
    dtmf_event: bool | None = json_field("DTMFEvent")
    call_button: bool | None = json_field("CallButton")
    call_keypad: bool | None = json_field("CallKeypad")
    """Whether a number can be called from the keypad."""
    pin_keypad: bool | None = json_field("PinKeypad")
    """Whether a PIN can be entered on the keypad."""
    reader: bool | None = json_field("Reader")
    ui_leds: list[UiLed] | None = json_field("uiLeds")
    access_control_integration_protocols: (
        list[AccessControlIntegrationProtocol | str] | None
    ) = json_field("AccesscontrolIntegrationProtocols")
    supported_cards: list[CardType] | None = json_field("SupportedCards")
    supported_io_pins: list[IOPinName | str] | None = json_field("SupportedIOPins")
    supported_color_names: list[ColorName | str] | None = json_field(
        "SupportedColorNames"
    )
    integer_validators: list[IntegerValidator] | None = json_field("IntegerValidators")
    compatibility_configs: list[AttributeInfo] | None = json_field(
        "CompatibilityConfigs"
    )
    supported_keypress_output_format_wiegand: (
        list[KeypressOutputFormat | str] | None
    ) = json_field("SupportedKeypressOutputFormatWiegand")
    supported_card_output_format: list[CardOutputFormat | str] | None = json_field(
        "SupportedCardOutputFormat"
    )
    supported_facility_code_override_mode: (
        list[FacilityCodeOverrideMode | str] | None
    ) = json_field("SupportedFacilityCodeOverrideMode")
    supported_parity_type: list[ParityType | str] | None = json_field(
        "SupportedParityType"
    )
    supported_call_button_idle_behavior: list[CallButtonIdleBehavior | str] | None = (
        json_field("SupportedCallButtonIdleBehavior")
    )
    supported_default_contact_sorting: list[DefaultContactSorting | str] | None = (
        json_field("SupportedDefaultContactSorting")
    )
    supported_default_name_format: list[DefaultNameFormat | str] | None = json_field(
        "SupportedDefaultNameFormat"
    )


# Door controller


@dataclass(frozen=True)
class IPAccessOption(JsonObject):
    """A door of a controller that the intercom can belong to."""

    name: str | None = json_field("Name")
    id: str | None = json_field("Id")
    ip_protocol: IPIntegrationProtocol | str | None = json_field("IPProtocol")


@dataclass(frozen=True)
class IPAccessProbe(JsonObject):
    """What the intercom found when it connected to a door controller."""

    status: ProbeIPAccessStatus | str | None = json_field("Status")
    status_text: str | None = json_field("StatusText")
    ip_access_options: list[IPAccessOption] | None = json_field("IPAccessOptions")
    suggested_id: str | None = json_field("SuggestedId")
    """The option that is used now, if it was found."""
    current_name: str | None = json_field("CurrentName")


# Keys


@dataclass(frozen=True)
class KeySequence(JsonObject):
    """Keys that were pressed. ``C`` is the call button, and # ends a PIN."""

    key_sequence: str | None = json_field("KeySequence")
    source: PinSourceType | str | None = json_field("Source")
    timestamp: str | None = json_field("timestamp")


# Lights, sounds and pictures


@dataclass(frozen=True)
class UiLedFeedback(JsonObject):
    """Blink a light, or keep it on."""

    led: TargetLedType | str | None = json_field("led")
    run_style: RunStyleType | str | None = json_field("runStyle")
    duration_on_millisec: int | None = json_field("durationOnMillisec")
    duration_off_millisec: int | None = json_field("durationOffMillisec")
    value_on: ColorName | str | None = json_field("valueOn")
    """A color name or #RRGGBB, where the last byte is the level of a light without color."""
    value_off: ColorName | str | None = json_field("valueOff")
    loops: int | None = json_field("loops")
    handled: bool | None = json_field("handled")
    """Set by the device when the feedback has been shown."""


@dataclass(frozen=True)
class UiAudioFeedback(JsonObject):
    """Beep, or play an audio file."""

    duration_on_millisec: int | None = json_field("durationOnMillisec")
    duration_off_millisec: int | None = json_field("durationOffMillisec")
    loops: int | None = json_field("loops")
    handled: bool | None = json_field("handled")
    """Set by the device when the feedback has been played."""
    file: str | None = json_field("file")


@dataclass(frozen=True)
class UiGraphicFeedback(JsonObject):
    """Show a picture for a while."""

    image: str | None = json_field("image")
    """A path on the device, or a data URL with the picture in base64."""
    duration_millisec: int | None = json_field("durationMillisec")


# WebSocket

NOTIFY = "axev:notify"
"""The method of a message with events, which a subscription asks for."""
CALL_PREFIX = "axdsapi:"
"""Stands before the service's methods in a subscription and its messages."""
INTERCOM_CHANGES = (
    "InjectKeySequence",
    "InjectTag",
    "KeepAliveReader",
    "ProbeIPAccessConfiguration",
    "RegisterReader",
    "SetConfiguration",
    "SetUiFeedback",
    "UnregisterReader",
    "UpdateConfiguration",
    "UpdateIPAccessConfiguration",
)
"""The methods that change the intercom, or make it do something."""
INTERCOM_TOPICS = tuple(
    topic.value for topic in EventTopic if "/tnsaxis:Intercom/" in topic
)
"""The topics of all events that only an intercom has."""


def _items(part: object) -> dict[str, Any]:
    """Return a part of an event with its values, without anything that is not one."""
    items = part.get("SimpleItem") if isinstance(part, dict) else None
    found = items if isinstance(items, list) else [items]
    return {"SimpleItem": [item for item in found if isinstance(item, dict)]}


@dataclass(frozen=True)
class EventNotification:
    """An event of the intercom, which came over the service's WebSocket."""

    event: Event
    timestamp: str
    """When it happened. ``get_tag`` and ``get_last_key_sequence`` take it."""

    @classmethod
    def decode(cls, data: dict[str, Any]) -> Self:
        """Read one notification, with the same state as in the event stream."""
        topic = str(data.get("topic") or "")
        message = data.get("data")
        if not isinstance(message, dict):
            message = {}
        source, source_id = extract_name_value(
            _items(message.get("Source")), TOPIC_TO_SOURCE_ITEM.get(topic)
        )
        content = _items(message.get("Data"))
        name, value = extract_name_value(
            content, TOPIC_TO_STATE_ITEM.get(topic, DEFAULT_STATE_ITEM)
        )
        return cls(
            event=Event.decode(
                {
                    EVENT_TOPIC: topic,
                    EVENT_SOURCE: source,
                    EVENT_SOURCE_IDX: source_id,
                    EVENT_TYPE: name,
                    EVENT_VALUE: value,
                    EVENT_VALUES: extract_values(content),
                }
            ),
            timestamp=str(data.get("timestamp") or ""),
        )


@dataclass(frozen=True)
class CallNotification:
    """A call that a client, or the device itself, made to the service."""

    method: str
    """Such as ``SetUiFeedback``."""
    arguments: dict[str, Any]


type IntercomNotification = EventNotification | CallNotification


def encode_message(method: str, params: dict[str, Any]) -> str:
    """Write a call for the WebSocket, which has an envelope unlike the others."""
    return orjson.dumps(
        {"apiVersion": "1.0", "method": method, "params": params, "id": "axis"}
    ).decode()


def decode_message(data: str) -> dict[str, Any]:
    """Read a message from the WebSocket, or raise the error that it reports."""
    try:
        message = orjson.loads(data)
    except orjson.JSONDecodeError as err:
        raise ResponseError(INVALID_MESSAGE) from err
    if not isinstance(message, dict):
        raise ResponseError(INVALID_MESSAGE)
    if isinstance(error := message.get("error"), dict):
        code, text = error.get("code"), error.get("message")
        raise ApiError(
            code if isinstance(code, (int, str)) else 0,
            text if isinstance(text, str) else "",
        )
    return message


def decode_notifications(message: dict[str, Any]) -> list[IntercomNotification]:
    """Read what a message tells: events, a call, or nothing when it is an answer."""
    method, params = message.get("method"), message.get("params")
    if not isinstance(method, str) or not isinstance(params, dict):
        return []
    if method != NOTIFY:
        return [CallNotification(method.removeprefix(CALL_PREFIX), params)]
    notifications = params.get("notifications")
    if not isinstance(notifications, list):
        return []
    return [
        EventNotification.decode(item)
        for item in notifications
        if isinstance(item, dict)
    ]
