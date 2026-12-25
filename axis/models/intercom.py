"""Models for the VAPIX Intercom service: call button, keypad, card reader, feedback.

The service has the settings of an intercom and of its card reader, reads and
simulates cards and key presses, connects to a door controller, and controls the
lights, sounds and pictures that tell a visitor what happens.

Every field that Axis documents has its own type and can be None, which means
that the device did not send it, or that it is left out of a call. In a change,
a field that is left out keeps its value.

Fields hold the text that the device sends. The enumerations name the values
that Axis documents, for comparing and for writing. Axis says that most of these
lists can grow, and the capabilities tell which values a device supports.

The states of the events ``EventTopic.INTERCOM_MAIN_STATE`` and
``EventTopic.INTERCOM_KEYPAD_STATE`` are here too.

https://developer.axis.com/vapix/intercom/intercom-service/
"""

from dataclasses import dataclass
import enum
import logging
from typing import Any, Self

import orjson

from ..errors import ApiError, ResponseError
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
    extract_name_value,
    extract_values,
)
from .vapix_service import (
    INVALID_RESPONSE,
    Attribute,
    ServiceType,
    named,
)

LOGGER = logging.getLogger(__name__)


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
class AttributeInfo(ServiceType):
    """An attribute that a device supports, with its value and type."""

    name: str | None = named("Name")
    value: str | None = named("Value")
    type: str | None = named("Type")
    """``string``, ``int`` or ``bool``."""


# Card reader


@dataclass
class CardType(ServiceType):
    """A type of card that the reader can read."""

    name: str | None = named("Name")
    """How the type is written in a configuration; see ``CardTypeName``."""
    display_name: str | None = named("DisplayName")
    category: str | None = named("Category")
    data_sources: list[str] | None = named("DataSources")


@dataclass
class CustomOutputFormatConfiguration(ServiceType):
    """The bits of a card, when no other output format fits."""

    facility_code_size: int | None = named("facilityCodeSize")
    card_number_size: int | None = named("cardNumberSize")
    start_parity: str | None = named("startParity")
    start_parity_bits: int | None = named("startParityBits")
    """How many data bits the start parity covers, from the first one."""
    stop_parity: str | None = named("stopParity")
    stop_parity_bits: int | None = named("stopParityBits")
    """How many data bits the stop parity covers, back from the last one."""


@dataclass
class OutputFormatConfiguration(ServiceType):
    """How a card is written to the access control system."""

    card_format: str | None = named("cardFormat")
    """With ``Raw``, the default, the other fields are not used."""
    card_facility_code_override_mode: str | None = named("cardFacilityCodeOverrideMode")
    card_facility_code: int | None = named("cardFacilityCode")
    """At most 255 for Wiegand 26, and 65535 for the formats with 16 bits."""
    custom: CustomOutputFormatConfiguration | None = named("Custom")


@dataclass
class WiegandConfiguration(ServiceType):
    """The wires, colors and timing of a Wiegand connection."""

    nbr_of_led_pins: int | None = named("nbrOfLEDPins")
    """How many wires control the light: 0, 1 or 2."""
    beeper: bool | None = named("beeper")
    beeper_pin: str | None = named("beeperPin")
    led1_pin: str | None = named("LED1Pin")
    led2_pin: str | None = named("LED2Pin")
    pulse_width: int | None = named("pulseWidth")
    """In microseconds, 20 to 100."""
    pulse_interval: int | None = named("pulseInterval")
    """In microseconds, 200 to 20000."""
    frame_interval: int | None = named("frameInterval")
    """In microseconds, 20000 to 1000000."""
    led_color_default: str | None = named("LEDColorDefault")
    """The color without wires. The others are for the state of one or two wires."""
    led_color_0: str | None = named("LEDColor0")
    led_color_1: str | None = named("LEDColor1")
    led_color_00: str | None = named("LEDColor00")
    led_color_01: str | None = named("LEDColor01")
    led_color_10: str | None = named("LEDColor10")
    led_color_11: str | None = named("LEDColor11")
    keypress_format: str | None = named("keypressFormat")
    keypress_facility_code: int | None = named("keypressFacilityCode")


@dataclass
class OSDPConfiguration(ServiceType):
    """The intercom's address on an OSDP connection."""

    osdp_address: int | None = named("OSDPAddress")
    """0 to 126."""


@dataclass
class PinConfiguration(ServiceType):
    """How a PIN is entered, which has to match the access control system."""

    pin_length: int | None = named("pinLength")
    """Digits, at most 32. With 0 there is no PIN."""
    pin_timeout: int | None = named("pinTimeout")
    """Seconds to wait for the PIN, 1 to 60."""


@dataclass
class RequestAccessConfiguration(ServiceType):
    """Which door and reader of a door controller the intercom belongs to."""

    name: str | None = named("Name")
    id: str | None = named("Id")
    address: str | None = named("Address")
    access_controller_token: str | None = named("AccessControllerToken")
    """This and the other tokens name things in the controller. They are not secret."""
    source_token: str | None = named("SourceToken")
    """The reader."""
    target_token: str | None = named("TargetToken")
    """The door."""
    access_point_token: str | None = named("AccessPointToken")


@dataclass
class IPAccessConfiguration(ServiceType):
    """How the intercom signs in to a door controller on the network."""

    scheme: str | None = named("Scheme")
    address: str | None = named("Address")
    """A host name, with a port if it is not the usual one."""
    username: str | None = named("Username")
    password: str | None = named("Password")
    verify_certificate: bool | None = named("VerifyCertificate")
    ip_protocol: str | None = named("IPProtocol")
    request_access_configuration: RequestAccessConfiguration | None = named(
        "RequestAccessConfiguration"
    )


@dataclass
class CompatibilityConfiguration(ServiceType):
    """Settings for access control systems that read cards in their own way."""

    compatibility_configs: list[Attribute] | None = named("CompatibilityConfigs")
    """See ``CompatibilityFlag`` for the names."""


@dataclass
class DESFireEncryption(ServiceType):
    """The key and the file of a MIFARE DESFire card."""

    aid: str | None = named("AID")
    """The application on the card, in hexadecimal with the lowest byte first."""
    key_format: str | None = named("keyFormat")
    key: str | None = named("key")
    """In hexadecimal: 16 bytes for 3DES and AES, 24 bytes for 3K3DES."""
    key_type: str | None = named("keyType")
    comm_mode: str | None = named("commMode")
    key_nbr: int | None = named("keyNbr")
    """0 to 13, where 0 is the main key."""
    file_nbr: int | None = named("fileNbr")
    """0 to 31."""


@dataclass
class MifareClassicEncryption(ServiceType):
    """The keys and the place on a MIFARE Classic card."""

    key_a_format: str | None = named("keyAFormat")
    key_a: str | None = named("keyA")
    """6 bytes in hexadecimal, as ``key_b``."""
    key_b_format: str | None = named("keyBFormat")
    key_b: str | None = named("keyB")
    start_sector: int | None = named("startSector")
    """0 to 39. Sectors from 32 have 16 blocks, the others 4, of 16 bytes each."""
    start_block: int | None = named("startBlock")
    skip_last_block_in_sector: bool | None = named("skipLastBlockInSector")


@dataclass
class MifareULEncryption(ServiceType):
    """The key of a MIFARE Ultralight C card."""

    key_format: str | None = named("keyFormat")
    key: str | None = named("key")
    """16 bytes in hexadecimal."""


@dataclass
class CardDataConfig(ServiceType):
    """How to read a piece of data from a card: where it is, and the keys to it."""

    name: str | None = named("name")
    """Names the data, such as an employee number. ``CardData`` has the same name."""
    card_type: str | None = named("cardType")
    data_source: str | None = named("dataSource")
    enabled: bool | None = named("enabled")
    required: bool | None = named("required")
    """Whether a card without the data is ignored."""
    use_as_uid: bool | None = named("useAsUid")
    """Whether the data replaces the card's own ID. Several are put together."""
    offset_byte: int | None = named("offsetByte")
    length_in_bytes: int | None = named("lengthInBytes")
    """0 reads everything. The lengths in bytes and in bits are added."""
    offset_bits: int | None = named("offsetBits")
    length_in_bits: int | None = named("lengthInBits")
    attributes: list[Attribute] | None = named("attributes")
    desfire_encryption: DESFireEncryption | None = named("DESFireEncryption")
    mifare_classic_encryption: MifareClassicEncryption | None = named(
        "MifareClassicEncryption"
    )
    mifare_ul_encryption: MifareULEncryption | None = named("MifareULEncryption")


@dataclass
class RegisteredReaderConfiguration(ServiceType):
    """Which readers may send cards to the access control system."""

    reader_ids: list[str] | None = named("ReaderIds")
    """Used with the policy ``Fixed``."""
    policy: str | None = named("Policy")


@dataclass
class CardReaderConfiguration(ServiceType):
    """What cards are read, and how cards and codes reach the access control system."""

    protocol: str | None = named("Protocol")
    card_types: list[str] | None = named("CardTypes")
    """The types that are read. Types that are not used should be left out."""
    wiegand_configuration: WiegandConfiguration | None = named("WiegandConfiguration")
    osdp_configuration: OSDPConfiguration | None = named("OSDPConfiguration")
    pin_configuration: PinConfiguration | None = named("PinConfiguration")
    ip_access_configuration: IPAccessConfiguration | None = named(
        "IPAccessConfiguration"
    )
    compatibility_configuration: CompatibilityConfiguration | None = named(
        "CompatibilityConfiguration"
    )
    card_data_configs: list[CardDataConfig] | None = named("CardDataConfigs")
    registered_reader_configuration: RegisteredReaderConfiguration | None = named(
        "RegisteredReaderConfiguration"
    )
    output_format: OutputFormatConfiguration | None = named("OutputFormat")
    sensitive_rfid_event_enabled: bool | None = named("SensitiveRFIDEventEnabled")
    """Whether card events have the card's ID and number, which are empty otherwise."""
    sensitive_pin_event_enabled: bool | None = named("SensitivePINEventEnabled")
    """Whether key events have the PIN, which is empty otherwise."""


@dataclass
class ReaderIdWithMask(ServiceType):
    """A reader, and whether its cards are kept from the access control system."""

    reader_id: str | None = named("readerId")
    is_masked: bool | None = named("isMasked")


@dataclass
class TagPresentedInfo(ServiceType):
    """A card that was shown to a reader, or that is simulated."""

    tag_uid: str | None = named("TagUid")
    """At most 32 bytes in hexadecimal."""
    bit_count: int | None = named("BitCount")
    tag_type: str | None = named("TagType")
    reader_id: str | None = named("ReaderId")
    age: int | None = named("Age")
    """Seconds since the card was shown."""
    facility_code: str | None = named("FacilityCode")
    card_number: str | None = named("CardNumber")
    format: str | None = named("Format")
    masked: bool | None = named("Masked")


@dataclass
class CardData(ServiceType):
    """A piece of data from a card, as a ``CardDataConfig`` describes it."""

    name: str | None = named("name")
    bit_count: int | None = named("bitCount")
    """How many of the bits count, from the left."""
    byte_count: int | None = named("byteCount")
    data: str | None = named("data")
    """In hexadecimal."""


# Configuration and report


@dataclass
class CallButtonConfiguration(ServiceType):
    """What the call button does during a call."""

    call_button_key_trigger: str | None = named("callButtonKeyTrigger")
    """The button, which is ``C`` in this service."""
    suppression_timeout: int | None = named("suppressionTimeout")
    """Seconds before the button can end the call."""
    suppression_mode: str | None = named("suppressionMode")


@dataclass
class Configuration(ServiceType):
    """All settings of the service. Gains are in decibels."""

    version: str | None = named("Version")
    call_triggers_enabled: bool | None = named("CallTriggersEnabled")
    call_by_numbers_enabled: bool | None = named("CallByNumbersEnabled")
    """Whether a number that is not in the phone book can be called."""
    default_contact_sorting: str | None = named("DefaultContactSorting")
    default_name_format: str | None = named("DefaultNameFormat")
    audioclip_volume: int | None = named("AudioclipVolume")
    """Replaced by the gains, and only written; it changes all of them."""
    beeper_volume: int | None = named("BeeperVolume")
    """Replaced by ``beeper_gain``, and only written."""
    feedback_enabled: bool | None = named("FeedbackEnabled")
    feedback_gain: int | None = named("FeedbackGain")
    """The sound of keys and cards, -20 to 10."""
    outgoing_ringtone_enabled: bool | None = named("OutgoingRingtoneEnabled")
    outgoing_ringtone_gain: int | None = named("OutgoingRingtoneGain")
    """-20 to 10."""
    outgoing_ringtone: str | None = named("OutgoingRingtone")
    """The path of an audio clip on the device."""
    incoming_ringtone_enabled: bool | None = named("IncomingRingtoneEnabled")
    incoming_ringtone_gain: int | None = named("IncomingRingtoneGain")
    """-20 to 10."""
    incoming_ringtone: str | None = named("IncomingRingtone")
    """The path of an audio clip on the device."""
    beeper_enabled: bool | None = named("BeeperEnabled")
    beeper_gain: int | None = named("BeeperGain")
    """The sound that Wiegand and OSDP control, -20 to 0."""
    presence_timeout: int | None = named("PresenceTimeout")
    """Seconds without a sign of a visitor before nobody is there, 2 to 86400."""
    card_reader_configuration: CardReaderConfiguration | None = named(
        "CardReaderConfiguration"
    )
    call_button_configurations: list[CallButtonConfiguration] | None = named(
        "CallButtonConfigurations"
    )
    call_button_idle_behavior: str | None = named("CallButtonIdleBehavior")


@dataclass
class CallButtonInformation(ServiceType):
    """Who the call button calls."""

    vms_call_enabled: bool | None = named("VMSCallEnabled")
    """Whether it makes a call that a video management system can answer."""
    number_of_recipients: int | None = named("NumberOfRecipients")


@dataclass
class ContactsInformation(ServiceType):
    """How large the phone book is."""

    number_of_contacts: int | None = named("NumberOfContacts")
    number_of_organizations: int | None = named("NumberOfOrganizations")


@dataclass
class ServerReport(ServiceType):
    """The configuration without what is secret, and a summary of the call button."""

    configuration: Configuration | None = named("Configuration")
    discarded_fields: list[str] | None = named("DiscardedFields")
    """The fields that the device left out, as they are secret."""
    call_button_information: CallButtonInformation | None = named(
        "CallButtonInformation"
    )
    contacts_information: ContactsInformation | None = named("ContactsInformation")


# Capabilities


@dataclass
class IntegerValidator(ServiceType):
    """The lowest and highest value of a number in the configuration."""

    name: str | None = named("Name")
    min: int | None = named("Min")
    max: int | None = named("Max")


@dataclass
class UiLed(ServiceType):
    """A light that the device has, and what it can show."""

    led_id: str | None = named("ledId")
    led_type: str | None = named("ledType")


@dataclass
class ServiceCapabilities(ServiceType):
    """What the device has, and which values its configuration can take."""

    version: str | None = named("Version")
    call: bool | None = named("Call")
    dtmf_event: bool | None = named("DTMFEvent")
    call_button: bool | None = named("CallButton")
    call_keypad: bool | None = named("CallKeypad")
    """Whether a number can be called from the keypad."""
    pin_keypad: bool | None = named("PinKeypad")
    """Whether a PIN can be entered on the keypad."""
    reader: bool | None = named("Reader")
    ui_leds: list[UiLed] | None = named("uiLeds")
    access_control_integration_protocols: list[str] | None = named(
        "AccesscontrolIntegrationProtocols"
    )
    supported_cards: list[CardType] | None = named("SupportedCards")
    supported_io_pins: list[str] | None = named("SupportedIOPins")
    supported_color_names: list[str] | None = named("SupportedColorNames")
    integer_validators: list[IntegerValidator] | None = named("IntegerValidators")
    compatibility_configs: list[AttributeInfo] | None = named("CompatibilityConfigs")
    supported_keypress_output_format_wiegand: list[str] | None = named(
        "SupportedKeypressOutputFormatWiegand"
    )
    supported_card_output_format: list[str] | None = named("SupportedCardOutputFormat")
    supported_facility_code_override_mode: list[str] | None = named(
        "SupportedFacilityCodeOverrideMode"
    )
    supported_parity_type: list[str] | None = named("SupportedParityType")
    supported_call_button_idle_behavior: list[str] | None = named(
        "SupportedCallButtonIdleBehavior"
    )
    supported_default_contact_sorting: list[str] | None = named(
        "SupportedDefaultContactSorting"
    )
    supported_default_name_format: list[str] | None = named(
        "SupportedDefaultNameFormat"
    )


# Door controller


@dataclass
class IPAccessOption(ServiceType):
    """A door of a controller that the intercom can belong to."""

    name: str | None = named("Name")
    id: str | None = named("Id")
    ip_protocol: str | None = named("IPProtocol")


@dataclass
class IPAccessProbe(ServiceType):
    """What the intercom found when it connected to a door controller."""

    status: str | None = named("Status")
    """See ``ProbeIPAccessStatus``."""
    status_text: str | None = named("StatusText")
    ip_access_options: list[IPAccessOption] | None = named("IPAccessOptions")
    suggested_id: str | None = named("SuggestedId")
    """The option that is used now, if it was found."""
    current_name: str | None = named("CurrentName")


# Keys


@dataclass
class KeySequence(ServiceType):
    """Keys that were pressed. ``C`` is the call button, and # ends a PIN."""

    key_sequence: str | None = named("KeySequence")
    source: str | None = named("Source")
    timestamp: str | None = named("timestamp")


# Lights, sounds and pictures


@dataclass
class UiLedFeedback(ServiceType):
    """Blink a light, or keep it on."""

    led: str | None = named("led")
    run_style: str | None = named("runStyle")
    duration_on_millisec: int | None = named("durationOnMillisec")
    duration_off_millisec: int | None = named("durationOffMillisec")
    value_on: str | None = named("valueOn")
    """A color name or #RRGGBB, where the last byte is the level of a light without color."""
    value_off: str | None = named("valueOff")
    loops: int | None = named("loops")
    handled: bool | None = named("handled")
    """Set by the device when the feedback has been shown."""


@dataclass
class UiAudioFeedback(ServiceType):
    """Beep, or play an audio file."""

    duration_on_millisec: int | None = named("durationOnMillisec")
    duration_off_millisec: int | None = named("durationOffMillisec")
    loops: int | None = named("loops")
    handled: bool | None = named("handled")
    """Set by the device when the feedback has been played."""
    file: str | None = named("file")


@dataclass
class UiGraphicFeedback(ServiceType):
    """Show a picture for a while."""

    image: str | None = named("image")
    """A path on the device, or a data URL with the picture in base64."""
    duration_millisec: int | None = named("durationMillisec")


# WebSocket

NOTIFY = "axev:notify"
"""The method of a message with events, which a subscription asks for."""
CALL_PREFIX = "axdsapi:"
"""Stands before the service's methods in a subscription and its messages."""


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
        raise ResponseError(INVALID_RESPONSE) from err
    if not isinstance(message, dict):
        raise ResponseError(INVALID_RESPONSE)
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
