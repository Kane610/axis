"""Call service.

Make, end and follow calls, and set up how the device makes them: SIP and its
accounts, what DTMF tones do, calls to a video management system, and the audio
codecs.

Listed in API discovery as ``sip``. Nothing is read when the device is initialized:
each method contacts the device when it is called. The state of a call also comes in
the device's ordinary event stream, see ``EventTopic.CALL_STATE``.

https://developer.axis.com/vapix/intercom/call-service-api/
"""

from typing import TYPE_CHECKING, Any

from ..models.api_discovery import ApiId
from ..models.call_service import (
    AttributeInfo,
    AudioCodec,
    CallRequest,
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
from ..models.parameters.param_cgi import ParameterGroup
from .api_handler import ApiHandler

if TYPE_CHECKING:
    from collections.abc import Sequence

    from ..models.json_object import JsonResponse


class CallServiceHandler(ApiHandler[CallStatus]):
    """Calls, SIP accounts, DTMF and audio codecs of a device.

    A call that the device refuses raises ``ApiError`` with its reason. A
    method that changes the device, or makes it do something, is sent once.

    A method that reads several things reads all of them when it gets no IDs, and
    returns them by their ID. One that writes something adds it, or changes what has
    the same ``id``, and returns the ID.
    """

    api_id = ApiId.SIP

    @property
    def listed_in_parameters(self) -> bool:
        """Return whether the device's properties say that it has the service."""
        properties = self.vapix.params.get(ParameterGroup.PROPERTIES) or {}
        return properties.get("API", {}).get("SIP", {}).get("SIP") is True

    async def _api_request(self) -> dict[str, CallStatus]:
        """Read the calls that go on, and those that ended recently.

        Those that the device does not tell any more are forgotten here as well.
        """
        calls = await self.get_call_statuses()
        self._items.clear()
        return calls

    async def _read(self, method: str, **arguments: Any) -> JsonResponse:
        """Call a method that only reads. It and its arguments have Axis' names."""
        return await self.vapix.api_request(CallRequest(method, arguments))

    async def _change(self, method: str, **arguments: Any) -> JsonResponse:
        """Call a method that changes the device, or makes it do something, once."""
        return await self.vapix.api_request_once(CallRequest(method, arguments))

    async def get_service_capabilities(self) -> ServiceCapabilities:
        """Read which parts of the service the device has."""
        response = await self._read("GetServiceCapabilities")
        return ServiceCapabilities.decode(response.part("Capabilities", dict))

    # Calls

    async def make_call(self, to: str, sip_account_id: str | None = None) -> str:
        """Call an address, and return the ID of the call.

        ``to`` is a SIP address, or ``VMS_CALL``. The default account calls unless
        another is given. This is the method ``Call`` of the service.
        """
        response = await self._change("Call", SIPAccountId=sip_account_id, To=to)
        return response.part("CallId", str)

    async def terminate_call(self, call_id: str) -> None:
        """End a call."""
        await self._change("TerminateCall", CallId=call_id)

    async def get_call_status(self, call_id: str) -> CallStatus:
        """Read the state of a call that goes on, or that ended recently."""
        response = await self._read("GetCallStatus", CallId=call_id)
        return CallStatus.decode(response.part("CallStatus", dict))

    async def get_call_statuses(
        self, call_ids: Sequence[str] | None = None
    ) -> dict[str, CallStatus]:
        """Read the state of several calls."""
        response = await self._read("GetCallStatuses", CallId=call_ids)
        return CallStatus.decode_to_dict(response.part("CallStatus", list))

    # SIP

    async def get_supported_sip_configuration_attributes(self) -> list[AttributeInfo]:
        """Read which attributes the SIP settings can have."""
        response = await self._read("GetSupportedSIPConfigurationAttributes")
        return AttributeInfo.decode_to_list(response.part("AttributeInfo", list))

    async def get_sip_configuration(self) -> SIPConfiguration:
        """Read the SIP settings, which all accounts share."""
        response = await self._read("GetSIPConfiguration")
        return SIPConfiguration.decode(response.part("SIPConfiguration", dict))

    async def set_sip_configuration(
        self, configuration: SIPConfiguration, *, keep_current: bool | None = None
    ) -> None:
        """Change the SIP settings that are set, and leave the others as they are.

        With ``keep_current`` as False, the others get their default values.
        """
        await self._change(
            "SetSIPConfiguration",
            SIPConfiguration=configuration,
            KeepCurrent=keep_current,
        )

    async def get_supported_media_encryption_modes(self) -> list[str]:
        """Read how the device can encrypt sound and video, see ``MediaEncryption``."""
        response = await self._read("GetSupportedMediaEncryptionModes")
        return [str(item) for item in response.part("MediaEncryption", list)]

    async def get_supported_sip_account_attributes(self) -> list[AttributeInfo]:
        """Read which attributes an account can have."""
        response = await self._read("GetSupportedSIPAccountAttributes")
        return AttributeInfo.decode_to_list(response.part("AttributeInfo", list))

    async def get_sip_account(self, account_id: str) -> SIPAccount:
        """Read the settings of an account."""
        response = await self._read("GetSIPAccount", SIPAccountId=account_id)
        return SIPAccount.decode(response.part("SIPAccount", dict))

    async def get_sip_accounts(
        self, account_ids: Sequence[str] | None = None
    ) -> dict[str, SIPAccount]:
        """Read the settings of several accounts."""
        response = await self._read("GetSIPAccounts", SIPAccountId=account_ids)
        return SIPAccount.decode_to_dict(response.part("SIPAccount", list))

    async def set_sip_account(self, account: SIPAccount) -> str:
        """Add or change an account, and return its ID.

        Change an account that has been read, as Axis does not say what happens
        with fields that are left out.
        """
        response = await self._change("SetSIPAccount", SIPAccount=account)
        return response.part("SIPAccountId", str)

    async def set_sip_accounts(self, accounts: Sequence[SIPAccount]) -> list[str]:
        """Add or change several accounts, and return their IDs."""
        response = await self._change("SetSIPAccounts", SIPAccount=accounts)
        return [str(item) for item in response.part("SIPAccountId", list)]

    async def remove_sip_account(self, account_id: str) -> None:
        """Remove an account. The device adds one for direct calls after the last."""
        await self._change("RemoveSIPAccount", SIPAccountId=account_id)

    async def remove_sip_accounts(self, account_ids: Sequence[str]) -> None:
        """Remove several accounts."""
        await self._change("RemoveSIPAccounts", SIPAccountId=account_ids)

    async def get_sip_account_status(self, account_id: str) -> SIPAccountStatus:
        """Read whether an account is registered at its server."""
        response = await self._read("GetSIPAccountStatus", SIPAccountId=account_id)
        return SIPAccountStatus.decode(response.part("SIPAccountStatus", dict))

    async def get_sip_account_statuses(
        self, account_ids: Sequence[str] | None = None
    ) -> dict[str, SIPAccountStatus]:
        """Read whether several accounts are registered."""
        response = await self._read("GetSIPAccountStatuses", SIPAccountId=account_ids)
        return SIPAccountStatus.decode_to_dict(response.part("SIPAccountStatus", list))

    # DTMF: a trigger sends an event for some tones, and a configuration has the
    # triggers that work in the calls of an account.

    async def get_dtmf_configuration(self, configuration_id: str) -> DTMFConfiguration:
        """Read which triggers a configuration has."""
        response = await self._read(
            "GetDTMFConfiguration", DTMFConfigurationId=configuration_id
        )
        return DTMFConfiguration.decode(response.part("DTMFConfiguration", dict))

    async def get_dtmf_configurations(
        self, configuration_ids: Sequence[str] | None = None
    ) -> dict[str, DTMFConfiguration]:
        """Read several configurations."""
        response = await self._read(
            "GetDTMFConfigurations", DTMFConfigurationId=configuration_ids
        )
        return DTMFConfiguration.decode_to_dict(
            response.part("DTMFConfiguration", list)
        )

    async def set_dtmf_configuration(self, configuration: DTMFConfiguration) -> str:
        """Add or change a configuration. An account uses it by its ID."""
        response = await self._change(
            "SetDTMFConfiguration", DTMFConfiguration=configuration
        )
        return response.part("DTMFConfigurationId", str)

    async def set_dtmf_configurations(
        self, configurations: Sequence[DTMFConfiguration]
    ) -> list[str]:
        """Add or change several configurations."""
        response = await self._change(
            "SetDTMFConfigurations", DTMFConfiguration=configurations
        )
        return [str(item) for item in response.part("DTMFConfigurationId", list)]

    async def remove_dtmf_configuration(self, configuration_id: str) -> None:
        """Remove a configuration."""
        await self._change(
            "RemoveDTMFConfiguration", DTMFConfigurationId=configuration_id
        )

    async def remove_dtmf_configurations(
        self, configuration_ids: Sequence[str]
    ) -> None:
        """Remove several configurations."""
        await self._change(
            "RemoveDTMFConfigurations", DTMFConfigurationId=configuration_ids
        )

    async def get_dtmf_event(self, event_id: str) -> DTMFEvent:
        """Read the name of an event that tones can send."""
        response = await self._read("GetDTMFEvent", DTMFEventId=event_id)
        return DTMFEvent.decode(response.part("DTMFEvent", dict))

    async def get_dtmf_events(
        self, event_ids: Sequence[str] | None = None
    ) -> dict[str, DTMFEvent]:
        """Read several events that tones can send."""
        response = await self._read("GetDTMFEvents", DTMFEventId=event_ids)
        return DTMFEvent.decode_to_dict(response.part("DTMFEvent", list))

    async def set_dtmf_event(self, event: DTMFEvent) -> str:
        """Add or change an event. A trigger sends it by its ID."""
        response = await self._change("SetDTMFEvent", DTMFEvent=event)
        return response.part("DTMFEventId", str)

    async def set_dtmf_events(self, events: Sequence[DTMFEvent]) -> list[str]:
        """Add or change several events."""
        response = await self._change("SetDTMFEvents", DTMFEvent=events)
        return [str(item) for item in response.part("DTMFEventId", list)]

    async def remove_dtmf_event(self, event_id: str) -> None:
        """Remove an event."""
        await self._change("RemoveDTMFEvent", DTMFEventId=event_id)

    async def remove_dtmf_events(self, event_ids: Sequence[str]) -> None:
        """Remove several events."""
        await self._change("RemoveDTMFEvents", DTMFEventId=event_ids)

    async def get_dtmf_trigger(self, trigger_id: str) -> DTMFTrigger:
        """Read which tones send which event."""
        response = await self._read("GetDTMFTrigger", DTMFTriggerId=trigger_id)
        return DTMFTrigger.decode(response.part("DTMFTrigger", dict))

    async def get_dtmf_triggers(
        self, trigger_ids: Sequence[str] | None = None
    ) -> dict[str, DTMFTrigger]:
        """Read several triggers."""
        response = await self._read("GetDTMFTriggers", DTMFTriggerId=trigger_ids)
        return DTMFTrigger.decode_to_dict(response.part("DTMFTrigger", list))

    async def set_dtmf_trigger(self, trigger: DTMFTrigger) -> str:
        """Add or change a trigger. The device refuses tones that another one has."""
        response = await self._change("SetDTMFTrigger", DTMFTrigger=trigger)
        return response.part("DTMFTriggerId", str)

    async def set_dtmf_triggers(self, triggers: Sequence[DTMFTrigger]) -> list[str]:
        """Add or change several triggers."""
        response = await self._change("SetDTMFTriggers", DTMFTrigger=triggers)
        return [str(item) for item in response.part("DTMFTriggerId", list)]

    async def remove_dtmf_trigger(self, trigger_id: str) -> None:
        """Remove a trigger."""
        await self._change("RemoveDTMFTrigger", DTMFTriggerId=trigger_id)

    async def remove_dtmf_triggers(self, trigger_ids: Sequence[str]) -> None:
        """Remove several triggers."""
        await self._change("RemoveDTMFTriggers", DTMFTriggerId=trigger_ids)

    # Calls to a video management system

    async def get_vms_call_configuration(self) -> VMSCallConfiguration:
        """Read when a VMS call is active, and whether there are any."""
        response = await self._read("GetVMSCallConfiguration")
        return VMSCallConfiguration.decode(response.part("VMSCallConfiguration", dict))

    async def set_vms_call_configuration(
        self, configuration: VMSCallConfiguration
    ) -> None:
        """Set when a VMS call is active.

        Change what has been read, as Axis does not say what happens with fields
        that are left out.
        """
        await self._change(
            "SetVMSCallConfiguration", VMSCallConfiguration=configuration
        )

    # Audio codecs, the one that the device prefers first

    async def get_default_audio_codecs(self) -> list[AudioCodec]:
        """Read the codecs that the device offers from the factory."""
        response = await self._read("GetDefaultAudioCodecs")
        return AudioCodec.decode_to_list(response.part("AudioCodec", list))

    async def get_supported_audio_codecs(self) -> list[AudioCodec]:
        """Read all codecs that the device has."""
        response = await self._read("GetSupportedAudioCodecs")
        return AudioCodec.decode_to_list(response.part("AudioCodec", list))

    async def get_audio_codecs(self) -> list[AudioCodec]:
        """Read the codecs that the device offers in a call."""
        response = await self._read("GetAudioCodecs")
        return AudioCodec.decode_to_list(response.part("AudioCodec", list))

    async def set_audio_codecs(self, codecs: Sequence[AudioCodec]) -> None:
        """Set which codecs the device offers in a call, and in which order."""
        await self._change("SetAudioCodecs", AudioCodec=codecs)
