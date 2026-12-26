"""Models for the VAPIX Call service, which makes, ends and follows calls.

An intercom makes a call when somebody presses its button, to a SIP address or as
a VMS call, which a video management system or an integration can answer. Devices
without a button can have the service too. It also has the SIP settings and accounts
of the device, what it does when it hears DTMF tones, when a VMS call is active, and
which audio codecs it offers.

Every field that Axis documents has its own type and can be None, which means
that the device did not send it, or that it is left out of a call. Texts are as the
device writes them. The enumerations name the values that Axis documents, for
comparing and for writing, and Axis says that more can be added.

The states and reasons are also in the events of a call, such as
``EventTopic.CALL_STATE``.

https://developer.axis.com/vapix/intercom/call-service-api/
"""

from dataclasses import dataclass, field
import enum
import logging
from typing import Any

import orjson

from .api import ApiItem, ApiRequest
from .json_object import JsonObject, JsonResponse, json_field, to_json

LOGGER = logging.getLogger(__name__)

VMS_CALL = "VMS_CALL"
"""The receiver of a call that no SIP address gets, but which has the same events."""


class AccessListPolicy(enum.StrEnum):
    """What the access list says about the addresses in it."""

    ALLOW = "Allow"
    """Only they may call."""
    BLOCK = "Block"
    """They may not call."""


class AttributeType(enum.StrEnum):
    """What the value of an attribute is. It is always written as text."""

    BOOL = "bool"
    INT = "int"
    STRING = "string"


class CallDirection(enum.StrEnum):
    """Who made a call. ``EventTopic.INTERCOM_CALL_SESSION`` has ``Out`` instead."""

    INCOMING = "Incoming"
    OUTGOING = "Outgoing"


class CallState(enum.StrEnum):
    """State of a call. It is calling until somebody answers."""

    ACTIVE = "Active"
    CALLING = "Calling"
    IDLE = "Idle"
    RINGING = "Ringing"
    TERMINATED = "Terminated"
    TERMINATING = "Terminating"
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> CallState:
        """Treat a state that Axis has added later as unknown."""
        LOGGER.debug("Unsupported call state %s", value)
        return cls.UNKNOWN


class CallStateChangeReason(enum.StrEnum):
    """Why the state of a call changed. Axis says that more can be added."""

    ACCEPTED_BY_DEVICE = "AcceptedByDevice"
    ACCEPTED_BY_REMOTE = "AcceptedByRemote"
    BUSY = "Busy"
    DENIED = "Denied"
    EARLY_MEDIA = "EarlyMedia"
    FAILED = "Failed"
    IGNORED_BY_DEVICE = "IgnoredByDevice"
    INITIATED = "Initiated"
    NO_ANSWER = "NoAnswer"
    TERMINATED = "Terminated"
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> CallStateChangeReason:
        """Treat a reason that Axis has added later as unknown."""
        LOGGER.debug("Unsupported call state change reason %s", value)
        return cls.UNKNOWN


class CallType(enum.StrEnum):
    """How a call is made."""

    SIP = "SIP"
    VMS = "VMS"
    """Simulated with events, for a video management system."""


class EncryptionProtocol(enum.StrEnum):
    """What encrypted accounts may use, in a text with commas between them."""

    TLS_1 = "TLSv1"
    """Automatic."""
    TLS_1_2 = "TLSv12"
    TLS_1_3 = "TLSv13"


class MediaEncryption(enum.StrEnum):
    """Whether sound and video are encrypted, which needs ``SIPTransport.TLS``."""

    NONE = "None"
    SRTP_BEST_EFFORT = "SRTPBestEffort"
    """Encrypted if the receiver can."""
    SRTP_MANDATORY = "SRTPMandatory"
    """No call without it."""


class SIPTransport(enum.StrEnum):
    """What the calls of an account are set up with."""

    TCP = "tcp"
    TLS = "tls"
    UDP = "udp"


@dataclass
class CallRequest(ApiRequest[JsonResponse]):
    """Call a method of the service, which is the only field of a JSON object."""

    method = "post"
    path = "/vapix/call"
    content_type = "application/json"
    response_type = JsonResponse
    # The service reads arguments from the address too, and refuses unknown ones.
    supports_companion_param = False

    call: str
    arguments: dict[str, Any] = field(default_factory=dict)

    @property
    def content(self) -> bytes:
        """Return the call, without the arguments that are None."""
        return orjson.dumps({f"axcall:{self.call}": to_json(self.arguments)})


@dataclass(frozen=True)
class Attribute(JsonObject):
    """A name and a value, for settings that have no field of their own."""

    name: str | None = json_field("Name")
    value: str | None = json_field("Value")


@dataclass(frozen=True)
class ServiceCapabilities(JsonObject):
    """Which parts of the service the device has."""

    sip: bool | None = json_field("SIP")
    dtmf: bool | None = json_field("DTMF")
    audio_codec: bool | None = json_field("AudioCodec")
    """The list of codecs, since version 1.4 of the service."""
    media_encryption: bool | None = json_field("MediaEncryption")
    """This and the next two came with version 1.7."""
    certificate: bool | None = json_field("Certificate")
    attribute: bool | None = json_field("Attribute")


@dataclass(frozen=True)
class CallStatus(JsonObject, ApiItem):
    """A call that goes on, or that ended recently."""

    id: str = json_field("CallId", "")
    source: str | None = json_field("Source")
    """What the call comes from, such as a video channel."""
    call_state: CallState | str | None = json_field("CallState")
    call_state_reason: CallStateChangeReason | str | None = json_field(
        "CallStateReason"
    )
    start_time: str | None = json_field("StartTime")
    direction: CallDirection | str | None = json_field("Direction")
    device_uri: str | None = json_field("DeviceURI")
    remote_uri: str | None = json_field("RemoteURI")
    call_type: CallType | str | None = json_field("CallType")
    stop_time: str | None = json_field("StopTime")
    """Only for a call that has ended."""
    audio_codec: str | None = json_field("AudioCodec")
    video_codec: str | None = json_field("VideoCodec")
    sip_account_id: str | None = json_field("SIPAccountId")


@dataclass(frozen=True)
class AttributeInfo(JsonObject):
    """An attribute that SIP or an account can have, for more settings than the fields."""

    name: str | None = json_field("Name")
    type: AttributeType | str | None = json_field("Type")
    default: str | None = json_field("Default")


@dataclass(frozen=True)
class STUNServer(JsonObject):
    """A server that tells which address the device has outside its network."""

    server: str | None = json_field("Server")


@dataclass(frozen=True)
class TURNServer(JsonObject):
    """A server that relays calls out of the device's network."""

    server: str | None = json_field("Server")
    username: str | None = json_field("Username")
    password: str | None = json_field("Password")


@dataclass(frozen=True)
class SIPConfiguration(JsonObject):
    """The SIP settings that all accounts share."""

    sip_enabled: bool | None = json_field("SIPEnabled")
    """Off from the factory. VMS calls work without it."""
    sip_port: int | None = json_field("SIPPort")
    """For calls that are not encrypted."""
    sip_tls_port: int | None = json_field("SIPTLSPort")
    stun_enabled: bool | None = json_field("STUNEnabled")
    stun_servers: list[STUNServer] | None = json_field("STUNServers")
    turn_enabled: bool | None = json_field("TURNEnabled")
    turn_servers: list[TURNServer] | None = json_field("TURNServers")
    ice_enabled: bool | None = json_field("ICEEnabled")
    allow_incoming_calls: bool | None = json_field("AllowIncomingCalls")
    apply_user_authentication: bool | None = json_field("ApplyUserAuthentication")
    """For future use, as is the next one."""
    allowed_users: list[dict[str, Any]] | None = json_field("AllowedUsers")
    """Axis does not document what a user has."""
    apply_allowed_uris: bool | None = json_field("ApplyAllowedURIs")
    """Replaced by ``apply_access_list``, as the next one is by ``access_list``."""
    allowed_uris: list[str] | None = json_field("AllowedURIs")
    attributes: list[Attribute] | None = json_field("Attribute")
    """See ``CallServiceHandler.get_supported_sip_configuration_attributes``."""
    rtp_start_port: int | None = json_field("RTPStartPort")
    """The first port for sound and video, since version 1.6."""
    calling_timeout: int | None = json_field("CallingTimeout")
    """Seconds before a call that nobody answers ends, at most 600, since 1.7."""
    apply_access_list: bool | None = json_field("ApplyAccessList")
    access_list: list[str] | None = json_field("AccessList")
    access_list_policy: AccessListPolicy | str | None = json_field("AccessListPolicy")


@dataclass(frozen=True)
class SIPProxy(JsonObject):
    """A server that the calls of an account go through, in the order of the list."""

    server: str | None = json_field("Server")
    username: str | None = json_field("Username")
    password: str | None = json_field("Password")


@dataclass(frozen=True)
class SIPAccount(JsonObject, ApiItem):
    """An address that the device calls from and is called at.

    With a registrar or a public domain, the device registers the account at a SIP
    server. Without them it calls other devices directly.
    """

    user_id: str | None = json_field("UserId")
    password: str | None = json_field("Password")
    registrar: str | None = json_field("Registrar")
    public_domain: str | None = json_field("PublicDomain")
    sip_proxies: list[SIPProxy] | None = json_field("SIPProxies")
    attributes: list[Attribute] | None = json_field("Attribute")
    """See ``CallServiceHandler.get_supported_sip_account_attributes``."""
    id: str = json_field("Id", "")
    """Made by the device when it is left out of a new account."""
    enabled: bool | None = json_field("Enabled")
    name: str | None = json_field("Name")
    caller_id: str | None = json_field("CallerId")
    authentication_id: str | None = json_field("AuthenticationId")
    """The user name for signing in, if it is not ``user_id``."""
    secondary_registrar: str | None = json_field("SecondaryRegistrar")
    """In reserve, as is ``secondary_public_domain``, since version 1.9."""
    secondary_public_domain: str | None = json_field("SecondaryPublicDomain")
    is_default: bool | None = json_field("IsDefault")
    sips_enabled: bool | None = json_field("SIPSEnabled")
    transport: SIPTransport | str | None = json_field("Transport")
    prioritize_ipv6: bool | None = json_field("PrioritizeIPv6")
    stream_parameters: str | None = json_field("StreamParameters")
    """The video, such as ``resolution=640x480&fps=25``."""
    allow_mwi: bool | None = json_field("AllowMWI")
    dtmf_configuration_id: str | None = json_field("DTMFConfigurationId")
    media_encryption: MediaEncryption | str | None = json_field("MediaEncryption")
    """It came with version 1.7, as the next three did."""
    certificate: str | None = json_field("Certificate")
    """The device uses the same one for all encrypted accounts, as the next two."""
    encryption_protocols: str | None = json_field("EncryptionProtocols")
    """See ``EncryptionProtocol``, with commas between them."""
    verify_server_certificate: bool | None = json_field("VerifyServerCertificate")


@dataclass(frozen=True)
class SIPAccountStatus(JsonObject, ApiItem):
    """Whether an account can be used now."""

    id: str = json_field("SIPAccountId", "")
    sip_uri: str | None = json_field("SIPURI")
    """The address of the device with this account."""
    is_default: bool | None = json_field("IsDefault")
    reg_uri: str | None = json_field("RegURI")
    """The server where it is registered."""
    status: int | None = json_field("Status")
    """The server's SIP code, such as 200, or 0 when it does not register."""
    status_text: str | None = json_field("StatusText")


@dataclass(frozen=True)
class DTMFEvent(JsonObject, ApiItem):
    """An event of the device, ``EventTopic.CALL_DTMF``, for tones in a call."""

    name: str | None = json_field("Name")
    id: str = json_field("Id", "")
    """Made by the device when it is left out of a new one."""


@dataclass(frozen=True)
class DTMFTrigger(JsonObject, ApiItem):
    """The tones that send an event. The same tones cannot send two."""

    id: str = json_field("Id", "")
    dtmf_sequence: str | None = json_field("DTMFSequence")
    """Of 0 to 9, A to D, * and #, at most 64."""
    dtmf_event_id: str | None = json_field("DTMFEventId")


@dataclass(frozen=True)
class DTMFConfiguration(JsonObject, ApiItem):
    """The triggers that work in the calls of an account."""

    name: str | None = json_field("Name")
    dtmf_trigger_ids: list[str] | None = json_field("DTMFTriggerId")
    id: str = json_field("Id", "")
    rfc2833: bool | None = json_field("RFC2833")
    """Listen for tones in the sound (RTP)."""
    rfc2976: bool | None = json_field("RFC2976")
    """Listen for tones in SIP INFO."""


@dataclass(frozen=True)
class VMSCallConfiguration(JsonObject):
    """When a VMS call is active: the least number of streams of each kind.

    Each kind is counted by itself, and two that are reached make two calls. A kind
    with 0 is not counted.
    """

    enabled: bool | None = json_field("Enabled")
    audio_from_device_to_network_streams: int | None = json_field(
        "AudioFromDeviceToNetworkStreams"
    )
    audio_from_network_to_device_streams: int | None = json_field(
        "AudioFromNetworkToDeviceStreams"
    )
    video_from_device_to_network_streams: int | None = json_field(
        "VideoFromDeviceToNetworkStreams"
    )
    timeout: int | None = json_field("Timeout")
    """Seconds before a call that nobody answers ends, since version 1.5."""


@dataclass(frozen=True)
class AudioCodec(JsonObject):
    """A way to send sound."""

    name: str | None = json_field("Name")
    options: str | None = json_field("Options")
    sample_rate: int | None = json_field("SampleRate")
    """Only told by the device, and not needed in ``set_audio_codecs``."""
