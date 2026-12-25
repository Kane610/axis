"""Replies of the Call service, with every field that Axis documents.

The names, types and structure follow the documentation. The values are made up,
as no replies from a real device have been collected yet.
"""

from typing import Any

CAPABILITIES: dict[str, Any] = {
    "SIP": True,
    "DTMF": True,
    "AudioCodec": True,
    "MediaEncryption": True,
    "Certificate": True,
    "Attribute": True,
}

CALL: dict[str, Any] = {
    "CallId": "Out-0-1401964712.117694-gIRuBDTzh7BDKXw-5mDFKF",
    "Source": "DoorStation",
    "CallState": "Active",
    "CallStateReason": "AcceptedByRemote",
    "StartTime": "2026-12-24T11:30:08Z",
    "Direction": "Outgoing",
    "DeviceURI": "sip:6001@example.com",
    "RemoteURI": "sip:6002@example.com",
    "CallType": "SIP",
    "SIPAccountId": "sip_account_0",
}

ENDED_CALL: dict[str, Any] = {
    **CALL,
    "CallId": "In-1-1401964713",
    "CallState": "Terminated",
    "CallStateReason": "Terminated",
    "Direction": "Incoming",
    "StopTime": "2026-12-24T11:31:08Z",
    "AudioCodec": "opus",
    "VideoCodec": "H.264",
}

SIP_ATTRIBUTES: list[dict[str, Any]] = [
    {"Name": "MaxIncomingCalls", "Type": "int", "Default": "1"}
]

SIP_CONFIGURATION: dict[str, Any] = {
    "SIPEnabled": True,
    "SIPPort": 5060,
    "SIPTLSPort": 5061,
    "STUNEnabled": True,
    "STUNServers": [{"Server": "stun.example.com"}],
    "TURNEnabled": True,
    "TURNServers": [
        {
            "Server": "turn.example.com",
            "Username": "door",
            "Password": "turn-secret",
        }
    ],
    "ICEEnabled": False,
    "AllowIncomingCalls": True,
    "ApplyUserAuthentication": False,
    "AllowedUsers": [{"Name": "future"}],
    "ApplyAllowedURIs": False,
    "AllowedURIs": ["sip:old@example.com"],
    "Attribute": [{"Name": "MaxIncomingCalls", "Value": "2"}],
    "RTPStartPort": 4000,
    "CallingTimeout": 60,
    "ApplyAccessList": True,
    "AccessList": ["sip:6002@example.com"],
    "AccessListPolicy": "Allow",
}

MEDIA_ENCRYPTION: list[str] = ["None", "SRTPBestEffort", "SRTPMandatory"]

SIP_ACCOUNT_ATTRIBUTES: list[dict[str, Any]] = [
    {"Name": "DisableTCPSwitch", "Type": "bool", "Default": "false"},
    {"Name": "MaxCallDuration", "Type": "int", "Default": "0"},
    {"Name": "RegistrationInterval", "Type": "int"},
]

SIP_ACCOUNT: dict[str, Any] = {
    "UserId": "6001",
    "Password": "account-secret",
    "Registrar": "192.0.2.1",
    "PublicDomain": "example.com",
    "SIPProxies": [
        {
            "Server": "proxy.example.com",
            "Username": "door",
            "Password": "proxy-secret",
        }
    ],
    "Attribute": [{"Name": "MaxCallDuration", "Value": "120"}],
    "Id": "sip_account_0",
    "Enabled": True,
    "Name": "Front door",
    "CallerId": "Front door",
    "AuthenticationId": "door-6001",
    "SecondaryRegistrar": "192.0.2.2",
    "SecondaryPublicDomain": "backup.example.com",
    "IsDefault": True,
    "SIPSEnabled": True,
    "Transport": "tls",
    "PrioritizeIPv6": False,
    "StreamParameters": "resolution=640x480&fps=25",
    "AllowMWI": False,
    "DTMFConfigurationId": "dtmf_configuration_0",
    "MediaEncryption": "SRTPBestEffort",
    "Certificate": "Axis default (802.1AR) ECC-P256",
    "EncryptionProtocols": "TLSv12,TLSv13",
    "VerifyServerCertificate": True,
}

PEER_TO_PEER: dict[str, Any] = {
    "UserId": "peer-to-peer",
    "Id": "sip_account_1",
    "Transport": "udp",
}

SIP_ACCOUNT_STATUSES: list[dict[str, Any]] = [
    {
        "SIPAccountId": "sip_account_0",
        "SIPURI": "sip:6001@example.com",
        "IsDefault": True,
        "RegURI": "192.0.2.1",
        "Status": 200,
        "StatusText": "OK",
    },
    {
        "SIPAccountId": "sip_account_1",
        "SIPURI": "sip:192.0.2.90",
        "IsDefault": False,
        "RegURI": "",
        "Status": 0,
        "StatusText": "Does not register",
    },
]

DTMF_EVENT: dict[str, Any] = {"Name": "Open the door", "Id": "dtmf_event_0"}

DTMF_TRIGGER: dict[str, Any] = {
    "Id": "dtmf_trigger_0",
    "DTMFSequence": "#1234#",
    "DTMFEventId": "dtmf_event_0",
}

DTMF_CONFIGURATION: dict[str, Any] = {
    "Name": "Guards",
    "DTMFTriggerId": ["dtmf_trigger_0"],
    "Id": "dtmf_configuration_0",
    "RFC2833": True,
    "RFC2976": False,
}

VMS_CALL_CONFIGURATION: dict[str, Any] = {
    "Enabled": True,
    "AudioFromDeviceToNetworkStreams": 0,
    "AudioFromNetworkToDeviceStreams": 1,
    "VideoFromDeviceToNetworkStreams": 0,
    "Timeout": 30,
}

AUDIO_CODECS: list[dict[str, Any]] = [
    {"Name": "opus", "Options": "useinbandfec=1", "SampleRate": 48000},
    {"Name": "PCMU", "SampleRate": 8000},
]

SUPPORTED_AUDIO_CODECS: list[dict[str, Any]] = [
    *AUDIO_CODECS,
    {"Name": "PCMA", "SampleRate": 8000},
]

REPLIES: dict[str, Any] = {
    "GetServiceCapabilities": {"Capabilities": CAPABILITIES},
    "GetCallStatuses": {"CallStatus": [CALL, ENDED_CALL]},
    "GetSIPConfiguration": {"SIPConfiguration": SIP_CONFIGURATION},
    "GetSupportedSIPConfigurationAttributes": {"AttributeInfo": SIP_ATTRIBUTES},
    "GetSIPAccounts": {"SIPAccount": [SIP_ACCOUNT, PEER_TO_PEER]},
    "GetSIPAccountStatuses": {"SIPAccountStatus": SIP_ACCOUNT_STATUSES},
    "GetSupportedSIPAccountAttributes": {"AttributeInfo": SIP_ACCOUNT_ATTRIBUTES},
    "GetSupportedMediaEncryptionModes": {"MediaEncryption": MEDIA_ENCRYPTION},
    "GetDTMFEvents": {"DTMFEvent": [DTMF_EVENT]},
    "GetDTMFTriggers": {"DTMFTrigger": [DTMF_TRIGGER]},
    "GetDTMFConfigurations": {"DTMFConfiguration": [DTMF_CONFIGURATION]},
    "GetVMSCallConfiguration": {"VMSCallConfiguration": VMS_CALL_CONFIGURATION},
    "GetAudioCodecs": {"AudioCodec": AUDIO_CODECS},
    "GetDefaultAudioCodecs": {"AudioCodec": AUDIO_CODECS},
    "GetSupportedAudioCodecs": {"AudioCodec": SUPPORTED_AUDIO_CODECS},
}
"""What a view of the service reads, by the method."""
