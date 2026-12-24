"""Call service.

Make, end and follow calls, and set up how the device makes them: SIP and its
accounts, what DTMF tones do, calls to a video management system, and the audio
codecs.

Listed in API discovery as ``sip``. Nothing is read when the device is initialized:
each method contacts the device when it is called. The state of a call also comes in
the device's ordinary event stream, see ``EventTopic.CALL_STATE``.

https://developer.axis.com/vapix/intercom/call-service-api/
"""

from typing import TYPE_CHECKING

from ..models.api_discovery import ApiId
from ..models.call_service import (
    AttributeInfo,
    AudioCodec,
    CallStatus,
    DTMFConfiguration,
    DTMFEvent,
    DTMFTrigger,
    ServiceCapabilities,
    SIPAccount,
    SIPAccountStatus,
    SIPConfiguration,
    VMSCallConfiguration,
)
from ..models.device_service import read_list, read_value
from .device_service import DeviceServiceHandler

if TYPE_CHECKING:
    from collections.abc import Sequence


class CallServiceHandler(DeviceServiceHandler):
    """Calls, SIP accounts, DTMF and audio codecs of a device.

    A call that the device refuses raises ``DeviceFault`` with its reason. A
    method that changes the device, or makes it do something, is sent once.

    A method that reads several things reads all of them when it gets no IDs, and
    leaves out those that the device does not have. One that writes something adds
    it, or changes what has the same ``id``, and returns the ID.
    """

    api_id = ApiId.SIP
    service_path = "/vapix/call"
    prefix = "axcall:"

    @property
    def listed_in_parameters(self) -> bool:
        """Return whether the device's properties say that it has the service."""
        properties = self.vapix.params.property_handler.get("0")
        return properties is not None and properties.api_sip

    async def get_service_capabilities(self) -> ServiceCapabilities:
        """Read which parts of the service the device has."""
        reply = await self._read("GetServiceCapabilities")
        return read_value(reply, "Capabilities", ServiceCapabilities)

    # Calls

    async def make_call(self, to: str, sip_account_id: str | None = None) -> str:
        """Call an address, and return the ID of the call.

        ``to`` is a SIP address, or ``VMS_CALL``. The default account calls unless
        another is given. This is the method ``Call`` of the service.
        """
        reply = await self._send("Call", SIPAccountId=sip_account_id, To=to)
        return read_value(reply, "CallId", str)

    async def terminate_call(self, call_id: str) -> None:
        """End a call."""
        await self._send("TerminateCall", CallId=call_id)

    async def get_call_status(self, call_id: str) -> CallStatus:
        """Read the state of a call that goes on, or that ended recently."""
        reply = await self._read("GetCallStatus", CallId=call_id)
        return read_value(reply, "CallStatus", CallStatus)

    async def get_call_statuses(
        self, call_ids: Sequence[str] | None = None
    ) -> list[CallStatus]:
        """Read the state of several calls."""
        reply = await self._read("GetCallStatuses", CallId=call_ids)
        return read_list(reply, "CallStatus", CallStatus)

    # SIP

    async def get_supported_sip_configuration_attributes(self) -> list[AttributeInfo]:
        """Read which attributes the SIP settings can have."""
        reply = await self._read("GetSupportedSIPConfigurationAttributes")
        return read_list(reply, "AttributeInfo", AttributeInfo)

    async def get_sip_configuration(self) -> SIPConfiguration:
        """Read the SIP settings, which all accounts share."""
        reply = await self._read("GetSIPConfiguration")
        return read_value(reply, "SIPConfiguration", SIPConfiguration)

    async def set_sip_configuration(
        self, configuration: SIPConfiguration, *, keep_current: bool | None = None
    ) -> None:
        """Change the SIP settings that are set, and leave the others as they are.

        With ``keep_current`` as False, the others get their default values.
        """
        await self._send(
            "SetSIPConfiguration",
            SIPConfiguration=configuration,
            KeepCurrent=keep_current,
        )

    async def get_supported_media_encryption_modes(self) -> list[str]:
        """Read how the device can encrypt sound and video, see ``MediaEncryption``."""
        reply = await self._read("GetSupportedMediaEncryptionModes")
        return read_list(reply, "MediaEncryption", str)

    async def get_supported_sip_account_attributes(self) -> list[AttributeInfo]:
        """Read which attributes an account can have."""
        reply = await self._read("GetSupportedSIPAccountAttributes")
        return read_list(reply, "AttributeInfo", AttributeInfo)

    async def get_sip_account(self, account_id: str) -> SIPAccount:
        """Read the settings of an account."""
        reply = await self._read("GetSIPAccount", SIPAccountId=account_id)
        return read_value(reply, "SIPAccount", SIPAccount)

    async def get_sip_accounts(
        self, account_ids: Sequence[str] | None = None
    ) -> list[SIPAccount]:
        """Read the settings of several accounts."""
        reply = await self._read("GetSIPAccounts", SIPAccountId=account_ids)
        return read_list(reply, "SIPAccount", SIPAccount)

    async def set_sip_account(self, account: SIPAccount) -> str:
        """Add or change an account, and return its ID.

        Change an account that has been read, as Axis does not say what happens
        with fields that are left out.
        """
        reply = await self._send("SetSIPAccount", SIPAccount=account)
        return read_value(reply, "SIPAccountId", str)

    async def set_sip_accounts(self, accounts: Sequence[SIPAccount]) -> list[str]:
        """Add or change several accounts, and return their IDs."""
        reply = await self._send("SetSIPAccounts", SIPAccount=accounts)
        return read_list(reply, "SIPAccountId", str)

    async def remove_sip_account(self, account_id: str) -> None:
        """Remove an account. The device adds one for direct calls after the last."""
        await self._send("RemoveSIPAccount", SIPAccountId=account_id)

    async def remove_sip_accounts(self, account_ids: Sequence[str]) -> None:
        """Remove several accounts."""
        await self._send("RemoveSIPAccounts", SIPAccountId=account_ids)

    async def get_sip_account_status(self, account_id: str) -> SIPAccountStatus:
        """Read whether an account is registered at its server."""
        reply = await self._read("GetSIPAccountStatus", SIPAccountId=account_id)
        return read_value(reply, "SIPAccountStatus", SIPAccountStatus)

    async def get_sip_account_statuses(
        self, account_ids: Sequence[str] | None = None
    ) -> list[SIPAccountStatus]:
        """Read whether several accounts are registered."""
        reply = await self._read("GetSIPAccountStatuses", SIPAccountId=account_ids)
        return read_list(reply, "SIPAccountStatus", SIPAccountStatus)

    # DTMF: a trigger sends an event for some tones, and a configuration has the
    # triggers that work in the calls of an account.

    async def get_dtmf_configuration(self, configuration_id: str) -> DTMFConfiguration:
        """Read which triggers a configuration has."""
        reply = await self._read(
            "GetDTMFConfiguration", DTMFConfigurationId=configuration_id
        )
        return read_value(reply, "DTMFConfiguration", DTMFConfiguration)

    async def get_dtmf_configurations(
        self, configuration_ids: Sequence[str] | None = None
    ) -> list[DTMFConfiguration]:
        """Read several configurations."""
        reply = await self._read(
            "GetDTMFConfigurations", DTMFConfigurationId=configuration_ids
        )
        return read_list(reply, "DTMFConfiguration", DTMFConfiguration)

    async def set_dtmf_configuration(self, configuration: DTMFConfiguration) -> str:
        """Add or change a configuration. An account uses it by its ID."""
        reply = await self._send(
            "SetDTMFConfiguration", DTMFConfiguration=configuration
        )
        return read_value(reply, "DTMFConfigurationId", str)

    async def set_dtmf_configurations(
        self, configurations: Sequence[DTMFConfiguration]
    ) -> list[str]:
        """Add or change several configurations."""
        reply = await self._send(
            "SetDTMFConfigurations", DTMFConfiguration=configurations
        )
        return read_list(reply, "DTMFConfigurationId", str)

    async def remove_dtmf_configuration(self, configuration_id: str) -> None:
        """Remove a configuration."""
        await self._send(
            "RemoveDTMFConfiguration", DTMFConfigurationId=configuration_id
        )

    async def remove_dtmf_configurations(
        self, configuration_ids: Sequence[str]
    ) -> None:
        """Remove several configurations."""
        await self._send(
            "RemoveDTMFConfigurations", DTMFConfigurationId=configuration_ids
        )

    async def get_dtmf_event(self, event_id: str) -> DTMFEvent:
        """Read the name of an event that tones can send."""
        reply = await self._read("GetDTMFEvent", DTMFEventId=event_id)
        return read_value(reply, "DTMFEvent", DTMFEvent)

    async def get_dtmf_events(
        self, event_ids: Sequence[str] | None = None
    ) -> list[DTMFEvent]:
        """Read several events that tones can send."""
        reply = await self._read("GetDTMFEvents", DTMFEventId=event_ids)
        return read_list(reply, "DTMFEvent", DTMFEvent)

    async def set_dtmf_event(self, event: DTMFEvent) -> str:
        """Add or change an event. A trigger sends it by its ID."""
        reply = await self._send("SetDTMFEvent", DTMFEvent=event)
        return read_value(reply, "DTMFEventId", str)

    async def set_dtmf_events(self, events: Sequence[DTMFEvent]) -> list[str]:
        """Add or change several events."""
        reply = await self._send("SetDTMFEvents", DTMFEvent=events)
        return read_list(reply, "DTMFEventId", str)

    async def remove_dtmf_event(self, event_id: str) -> None:
        """Remove an event."""
        await self._send("RemoveDTMFEvent", DTMFEventId=event_id)

    async def remove_dtmf_events(self, event_ids: Sequence[str]) -> None:
        """Remove several events."""
        await self._send("RemoveDTMFEvents", DTMFEventId=event_ids)

    async def get_dtmf_trigger(self, trigger_id: str) -> DTMFTrigger:
        """Read which tones send which event."""
        reply = await self._read("GetDTMFTrigger", DTMFTriggerId=trigger_id)
        return read_value(reply, "DTMFTrigger", DTMFTrigger)

    async def get_dtmf_triggers(
        self, trigger_ids: Sequence[str] | None = None
    ) -> list[DTMFTrigger]:
        """Read several triggers."""
        reply = await self._read("GetDTMFTriggers", DTMFTriggerId=trigger_ids)
        return read_list(reply, "DTMFTrigger", DTMFTrigger)

    async def set_dtmf_trigger(self, trigger: DTMFTrigger) -> str:
        """Add or change a trigger. The device refuses tones that another one has."""
        reply = await self._send("SetDTMFTrigger", DTMFTrigger=trigger)
        return read_value(reply, "DTMFTriggerId", str)

    async def set_dtmf_triggers(self, triggers: Sequence[DTMFTrigger]) -> list[str]:
        """Add or change several triggers."""
        reply = await self._send("SetDTMFTriggers", DTMFTrigger=triggers)
        return read_list(reply, "DTMFTriggerId", str)

    async def remove_dtmf_trigger(self, trigger_id: str) -> None:
        """Remove a trigger."""
        await self._send("RemoveDTMFTrigger", DTMFTriggerId=trigger_id)

    async def remove_dtmf_triggers(self, trigger_ids: Sequence[str]) -> None:
        """Remove several triggers."""
        await self._send("RemoveDTMFTriggers", DTMFTriggerId=trigger_ids)

    # Calls to a video management system

    async def get_vms_call_configuration(self) -> VMSCallConfiguration:
        """Read when a VMS call is active, and whether there are any."""
        reply = await self._read("GetVMSCallConfiguration")
        return read_value(reply, "VMSCallConfiguration", VMSCallConfiguration)

    async def set_vms_call_configuration(
        self, configuration: VMSCallConfiguration
    ) -> None:
        """Set when a VMS call is active.

        Change what has been read, as Axis does not say what happens with fields
        that are left out.
        """
        await self._send("SetVMSCallConfiguration", VMSCallConfiguration=configuration)

    # Audio codecs, the one that the device prefers first

    async def get_default_audio_codecs(self) -> list[AudioCodec]:
        """Read the codecs that the device offers from the factory."""
        reply = await self._read("GetDefaultAudioCodecs")
        return read_list(reply, "AudioCodec", AudioCodec)

    async def get_supported_audio_codecs(self) -> list[AudioCodec]:
        """Read all codecs that the device has."""
        reply = await self._read("GetSupportedAudioCodecs")
        return read_list(reply, "AudioCodec", AudioCodec)

    async def get_audio_codecs(self) -> list[AudioCodec]:
        """Read the codecs that the device offers in a call."""
        reply = await self._read("GetAudioCodecs")
        return read_list(reply, "AudioCodec", AudioCodec)

    async def set_audio_codecs(self, codecs: Sequence[AudioCodec]) -> None:
        """Set which codecs the device offers in a call, and in which order."""
        await self._send("SetAudioCodecs", AudioCodec=codecs)
