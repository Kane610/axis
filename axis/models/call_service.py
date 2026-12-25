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

from .vapix_service import Attribute, ServiceType, named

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

    sip: bool | None = named("SIP")
    dtmf: bool | None = named("DTMF")
    audio_codec: bool | None = named("AudioCodec")
    """The list of codecs, since version 1.4 of the service."""
    media_encryption: bool | None = named("MediaEncryption")
    """This and the next two came with version 1.7."""
    certificate: bool | None = named("Certificate")
    attribute: bool | None = named("Attribute")


@dataclass
class CallStatus(ServiceType):
    """A call that goes on, or that ended recently."""

    call_id: str | None = named("CallId")
    source: str | None = named("Source")
    """What the call comes from, such as a video channel."""
    call_state: str | None = named("CallState")
    """See ``CallState``."""
    call_state_reason: str | None = named("CallStateReason")
    """See ``CallStateChangeReason``."""
    start_time: str | None = named("StartTime")
    direction: str | None = named("Direction")
    """See ``CallDirection``."""
    device_uri: str | None = named("DeviceURI")
    remote_uri: str | None = named("RemoteURI")
    call_type: str | None = named("CallType")
    """See ``CallType``."""
    stop_time: str | None = named("StopTime")
    """Only for a call that has ended."""
    audio_codec: str | None = named("AudioCodec")
    video_codec: str | None = named("VideoCodec")
    sip_account_id: str | None = named("SIPAccountId")


@dataclass
class AttributeInfo(ServiceType):
    """An attribute that SIP or an account can have, for more settings than the fields."""

    name: str | None = named("Name")
    type: str | None = named("Type")
    """See ``AttributeType``."""
    default: str | None = named("Default")


@dataclass
class STUNServer(ServiceType):
    """A server that tells which address the device has outside its network."""

    server: str | None = named("Server")


@dataclass
class TURNServer(ServiceType):
    """A server that relays calls out of the device's network."""

    server: str | None = named("Server")
    username: str | None = named("Username")
    password: str | None = named("Password")


@dataclass
class SIPConfiguration(ServiceType):
    """The SIP settings that all accounts share."""

    sip_enabled: bool | None = named("SIPEnabled")
    """Off from the factory. VMS calls work without it."""
    sip_port: int | None = named("SIPPort")
    """For calls that are not encrypted."""
    sip_tls_port: int | None = named("SIPTLSPort")
    stun_enabled: bool | None = named("STUNEnabled")
    stun_servers: list[STUNServer] | None = named("STUNServers")
    turn_enabled: bool | None = named("TURNEnabled")
    turn_servers: list[TURNServer] | None = named("TURNServers")
    ice_enabled: bool | None = named("ICEEnabled")
    allow_incoming_calls: bool | None = named("AllowIncomingCalls")
    apply_user_authentication: bool | None = named("ApplyUserAuthentication")
    """For future use, as is the next one."""
    allowed_users: list[dict[str, Any]] | None = named("AllowedUsers")
    """Axis does not document what a user has."""
    apply_allowed_uris: bool | None = named("ApplyAllowedURIs")
    """Replaced by ``apply_access_list``, as the next one is by ``access_list``."""
    allowed_uris: list[str] | None = named("AllowedURIs")
    attributes: list[Attribute] | None = named("Attribute")
    """See ``CallServiceHandler.get_supported_sip_configuration_attributes``."""
    rtp_start_port: int | None = named("RTPStartPort")
    """The first port for sound and video, since version 1.6."""
    calling_timeout: int | None = named("CallingTimeout")
    """Seconds before a call that nobody answers ends, at most 600, since 1.7."""
    apply_access_list: bool | None = named("ApplyAccessList")
    access_list: list[str] | None = named("AccessList")
    access_list_policy: str | None = named("AccessListPolicy")
    """See ``AccessListPolicy``."""


@dataclass
class SIPProxy(ServiceType):
    """A server that the calls of an account go through, in the order of the list."""

    server: str | None = named("Server")
    username: str | None = named("Username")
    password: str | None = named("Password")


@dataclass
class SIPAccount(ServiceType):
    """An address that the device calls from and is called at.

    With a registrar or a public domain, the device registers the account at a SIP
    server. Without them it calls other devices directly.
    """

    user_id: str | None = named("UserId")
    password: str | None = named("Password")
    registrar: str | None = named("Registrar")
    public_domain: str | None = named("PublicDomain")
    sip_proxies: list[SIPProxy] | None = named("SIPProxies")
    attributes: list[Attribute] | None = named("Attribute")
    """See ``CallServiceHandler.get_supported_sip_account_attributes``."""
    id: str | None = named("Id")
    """Made by the device when it is left out of a new account."""
    enabled: bool | None = named("Enabled")
    name: str | None = named("Name")
    caller_id: str | None = named("CallerId")
    authentication_id: str | None = named("AuthenticationId")
    """The user name for signing in, if it is not ``user_id``."""
    secondary_registrar: str | None = named("SecondaryRegistrar")
    """In reserve, as is ``secondary_public_domain``, since version 1.9."""
    secondary_public_domain: str | None = named("SecondaryPublicDomain")
    is_default: bool | None = named("IsDefault")
    sips_enabled: bool | None = named("SIPSEnabled")
    transport: str | None = named("Transport")
    """See ``SIPTransport``."""
    prioritize_ipv6: bool | None = named("PrioritizeIPv6")
    stream_parameters: str | None = named("StreamParameters")
    """The video, such as ``resolution=640x480&fps=25``."""
    allow_mwi: bool | None = named("AllowMWI")
    dtmf_configuration_id: str | None = named("DTMFConfigurationId")
    media_encryption: str | None = named("MediaEncryption")
    """See ``MediaEncryption``. It came with version 1.7, as the next three did."""
    certificate: str | None = named("Certificate")
    """The device uses the same one for all encrypted accounts, as the next two."""
    encryption_protocols: str | None = named("EncryptionProtocols")
    """See ``EncryptionProtocol``, with commas between them."""
    verify_server_certificate: bool | None = named("VerifyServerCertificate")


@dataclass
class SIPAccountStatus(ServiceType):
    """Whether an account can be used now."""

    sip_account_id: str | None = named("SIPAccountId")
    sip_uri: str | None = named("SIPURI")
    """The address of the device with this account."""
    is_default: bool | None = named("IsDefault")
    reg_uri: str | None = named("RegURI")
    """The server where it is registered."""
    status: int | None = named("Status")
    """The server's SIP code, such as 200, or 0 when it does not register."""
    status_text: str | None = named("StatusText")


@dataclass
class DTMFEvent(ServiceType):
    """An event of the device, ``EventTopic.CALL_DTMF``, for tones in a call."""

    name: str | None = named("Name")
    id: str | None = named("Id")
    """Made by the device when it is left out of a new one."""


@dataclass
class DTMFTrigger(ServiceType):
    """The tones that send an event. The same tones cannot send two."""

    id: str | None = named("Id")
    dtmf_sequence: str | None = named("DTMFSequence")
    """Of 0 to 9, A to D, * and #, at most 64."""
    dtmf_event_id: str | None = named("DTMFEventId")


@dataclass
class DTMFConfiguration(ServiceType):
    """The triggers that work in the calls of an account."""

    name: str | None = named("Name")
    dtmf_trigger_ids: list[str] | None = named("DTMFTriggerId")
    id: str | None = named("Id")
    rfc2833: bool | None = named("RFC2833")
    """Listen for tones in the sound (RTP)."""
    rfc2976: bool | None = named("RFC2976")
    """Listen for tones in SIP INFO."""


@dataclass
class VMSCallConfiguration(ServiceType):
    """When a VMS call is active: the least number of streams of each kind.

    Each kind is counted by itself, and two that are reached make two calls. A kind
    with 0 is not counted.
    """

    enabled: bool | None = named("Enabled")
    audio_from_device_to_network_streams: int | None = named(
        "AudioFromDeviceToNetworkStreams"
    )
    audio_from_network_to_device_streams: int | None = named(
        "AudioFromNetworkToDeviceStreams"
    )
    video_from_device_to_network_streams: int | None = named(
        "VideoFromDeviceToNetworkStreams"
    )
    timeout: int | None = named("Timeout")
    """Seconds before a call that nobody answers ends, since version 1.5."""


@dataclass
class AudioCodec(ServiceType):
    """A way to send sound."""

    name: str | None = named("Name")
    options: str | None = named("Options")
    sample_rate: int | None = named("SampleRate")
    """Only told by the device, and not needed in ``set_audio_codecs``."""
