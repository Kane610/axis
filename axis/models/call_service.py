"""Models for the VAPIX Call service, which makes, ends and follows calls.

An intercom makes a call when somebody presses its button, to a SIP address or as
a VMS call, which a video management system or an integration can answer. Devices
without a button can have the service too. It also has the SIP settings and accounts
of the device, what it does when it hears DTMF tones, when a VMS call is active, and
which audio codecs it offers.

Every field that Axis documents has its own type and can be None, which means
that the device did not send it, or that it is left out of a call. Fields hold the
text that the device sends. The enumerations name the values that Axis documents,
for comparing and for writing, and Axis says that more can be added.

The states and reasons are also in the events of a call, such as
``EventTopic.CALL_STATE``.

https://developer.axis.com/vapix/intercom/call-service-api/
"""

from dataclasses import dataclass
import enum
import logging
from typing import Any

from .device_service import Attribute, ServiceType, named, named_list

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
class ServiceCapabilities(ServiceType):
    """Which parts of the service the device has."""

    sip: bool | None = named("SIP", bool)
    dtmf: bool | None = named("DTMF", bool)
    audio_codec: bool | None = named("AudioCodec", bool)
    """The list of codecs, since version 1.4 of the service."""
    media_encryption: bool | None = named("MediaEncryption", bool)
    """This and the next two came with version 1.7."""
    certificate: bool | None = named("Certificate", bool)
    attribute: bool | None = named("Attribute", bool)


@dataclass
class CallStatus(ServiceType):
    """A call that goes on, or that ended recently."""

    call_id: str | None = named("CallId", str)
    source: str | None = named("Source", str)
    """What the call comes from, such as a video channel."""
    call_state: str | None = named("CallState", str)
    """See ``CallState``."""
    call_state_reason: str | None = named("CallStateReason", str)
    """See ``CallStateChangeReason``."""
    start_time: str | None = named("StartTime", str)
    direction: str | None = named("Direction", str)
    """See ``CallDirection``."""
    device_uri: str | None = named("DeviceURI", str)
    remote_uri: str | None = named("RemoteURI", str)
    call_type: str | None = named("CallType", str)
    """See ``CallType``."""
    stop_time: str | None = named("StopTime", str)
    """Only for a call that has ended."""
    audio_codec: str | None = named("AudioCodec", str)
    video_codec: str | None = named("VideoCodec", str)
    sip_account_id: str | None = named("SIPAccountId", str)


@dataclass
class AttributeInfo(ServiceType):
    """An attribute that SIP or an account can have, for more settings than the fields."""

    name: str | None = named("Name", str)
    type: str | None = named("Type", str)
    """See ``AttributeType``."""
    default: str | None = named("Default", str)


@dataclass
class STUNServer(ServiceType):
    """A server that tells which address the device has outside its network."""

    server: str | None = named("Server", str)


@dataclass
class TURNServer(ServiceType):
    """A server that relays calls out of the device's network."""

    server: str | None = named("Server", str)
    username: str | None = named("Username", str)
    password: str | None = named("Password", str)


@dataclass
class SIPConfiguration(ServiceType):
    """The SIP settings that all accounts share."""

    sip_enabled: bool | None = named("SIPEnabled", bool)
    """Off from the factory. VMS calls work without it."""
    sip_port: int | None = named("SIPPort", int)
    """For calls that are not encrypted."""
    sip_tls_port: int | None = named("SIPTLSPort", int)
    stun_enabled: bool | None = named("STUNEnabled", bool)
    stun_servers: list[STUNServer] | None = named_list("STUNServers", STUNServer)
    turn_enabled: bool | None = named("TURNEnabled", bool)
    turn_servers: list[TURNServer] | None = named_list("TURNServers", TURNServer)
    ice_enabled: bool | None = named("ICEEnabled", bool)
    allow_incoming_calls: bool | None = named("AllowIncomingCalls", bool)
    apply_user_authentication: bool | None = named("ApplyUserAuthentication", bool)
    """For future use, as is the next one."""
    allowed_users: list[dict[str, Any]] | None = named_list("AllowedUsers", dict)
    """Axis does not document what a user has."""
    apply_allowed_uris: bool | None = named("ApplyAllowedURIs", bool)
    """Replaced by ``apply_access_list``, as the next one is by ``access_list``."""
    allowed_uris: list[str] | None = named_list("AllowedURIs", str)
    attributes: list[Attribute] | None = named_list("Attribute", Attribute)
    """See ``CallServiceHandler.get_supported_sip_configuration_attributes``."""
    rtp_start_port: int | None = named("RTPStartPort", int)
    """The first port for sound and video, since version 1.6."""
    calling_timeout: int | None = named("CallingTimeout", int)
    """Seconds before a call that nobody answers ends, at most 600, since 1.7."""
    apply_access_list: bool | None = named("ApplyAccessList", bool)
    access_list: list[str] | None = named_list("AccessList", str)
    access_list_policy: str | None = named("AccessListPolicy", str)
    """See ``AccessListPolicy``."""


@dataclass
class SIPProxy(ServiceType):
    """A server that the calls of an account go through, in the order of the list."""

    server: str | None = named("Server", str)
    username: str | None = named("Username", str)
    password: str | None = named("Password", str)


@dataclass
class SIPAccount(ServiceType):
    """An address that the device calls from and is called at.

    With a registrar or a public domain, the device registers the account at a SIP
    server. Without them it calls other devices directly.
    """

    user_id: str | None = named("UserId", str)
    password: str | None = named("Password", str)
    registrar: str | None = named("Registrar", str)
    public_domain: str | None = named("PublicDomain", str)
    sip_proxies: list[SIPProxy] | None = named_list("SIPProxies", SIPProxy)
    attributes: list[Attribute] | None = named_list("Attribute", Attribute)
    """See ``CallServiceHandler.get_supported_sip_account_attributes``."""
    id: str | None = named("Id", str)
    """Made by the device when it is left out of a new account."""
    enabled: bool | None = named("Enabled", bool)
    name: str | None = named("Name", str)
    caller_id: str | None = named("CallerId", str)
    authentication_id: str | None = named("AuthenticationId", str)
    """The user name for signing in, if it is not ``user_id``."""
    secondary_registrar: str | None = named("SecondaryRegistrar", str)
    """In reserve, as is ``secondary_public_domain``, since version 1.9."""
    secondary_public_domain: str | None = named("SecondaryPublicDomain", str)
    is_default: bool | None = named("IsDefault", bool)
    sips_enabled: bool | None = named("SIPSEnabled", bool)
    transport: str | None = named("Transport", str)
    """See ``SIPTransport``."""
    prioritize_ipv6: bool | None = named("PrioritizeIPv6", bool)
    stream_parameters: str | None = named("StreamParameters", str)
    """The video, such as ``resolution=640x480&fps=25``."""
    allow_mwi: bool | None = named("AllowMWI", bool)
    dtmf_configuration_id: str | None = named("DTMFConfigurationId", str)
    media_encryption: str | None = named("MediaEncryption", str)
    """See ``MediaEncryption``. It came with version 1.7, as the next three did."""
    certificate: str | None = named("Certificate", str)
    """The device uses the same one for all encrypted accounts, as the next two."""
    encryption_protocols: str | None = named("EncryptionProtocols", str)
    """See ``EncryptionProtocol``, with commas between them."""
    verify_server_certificate: bool | None = named("VerifyServerCertificate", bool)


@dataclass
class SIPAccountStatus(ServiceType):
    """Whether an account can be used now."""

    sip_account_id: str | None = named("SIPAccountId", str)
    sip_uri: str | None = named("SIPURI", str)
    """The address of the device with this account."""
    is_default: bool | None = named("IsDefault", bool)
    reg_uri: str | None = named("RegURI", str)
    """The server where it is registered."""
    status: int | None = named("Status", int)
    """The server's SIP code, such as 200, or 0 when it does not register."""
    status_text: str | None = named("StatusText", str)


@dataclass
class DTMFEvent(ServiceType):
    """An event of the device, ``EventTopic.CALL_DTMF``, for tones in a call."""

    name: str | None = named("Name", str)
    id: str | None = named("Id", str)
    """Made by the device when it is left out of a new one."""


@dataclass
class DTMFTrigger(ServiceType):
    """The tones that send an event. The same tones cannot send two."""

    id: str | None = named("Id", str)
    dtmf_sequence: str | None = named("DTMFSequence", str)
    """Of 0 to 9, A to D, * and #, at most 64."""
    dtmf_event_id: str | None = named("DTMFEventId", str)


@dataclass
class DTMFConfiguration(ServiceType):
    """The triggers that work in the calls of an account."""

    name: str | None = named("Name", str)
    dtmf_trigger_ids: list[str] | None = named_list("DTMFTriggerId", str)
    id: str | None = named("Id", str)
    rfc2833: bool | None = named("RFC2833", bool)
    """Listen for tones in the sound (RTP)."""
    rfc2976: bool | None = named("RFC2976", bool)
    """Listen for tones in SIP INFO."""


@dataclass
class VMSCallConfiguration(ServiceType):
    """When a VMS call is active: the least number of streams of each kind.

    Each kind is counted by itself, and two that are reached make two calls. A kind
    with 0 is not counted.
    """

    enabled: bool | None = named("Enabled", bool)
    audio_from_device_to_network_streams: int | None = named(
        "AudioFromDeviceToNetworkStreams", int
    )
    audio_from_network_to_device_streams: int | None = named(
        "AudioFromNetworkToDeviceStreams", int
    )
    video_from_device_to_network_streams: int | None = named(
        "VideoFromDeviceToNetworkStreams", int
    )
    timeout: int | None = named("Timeout", int)
    """Seconds before a call that nobody answers ends, since version 1.5."""


@dataclass
class AudioCodec(ServiceType):
    """A way to send sound."""

    name: str | None = named("Name", str)
    options: str | None = named("Options", str)
    sample_rate: int | None = named("SampleRate", int)
    """Only told by the device, and not needed in ``set_audio_codecs``."""
