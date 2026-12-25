"""Intercom service.

Read and change the settings of an intercom and its card reader, read and
simulate cards and key presses, connect it to a door controller, and control the
lights, sounds and pictures that a visitor gets.

Listed in API discovery as ``intercom-api``, and as ``intercom-reader`` on
devices with a card reader. Nothing is read when the device is initialized: each
method contacts the device when it is called. The events of an intercom come in
the device's ordinary event stream, see ``EventTopic``.

https://developer.axis.com/vapix/intercom/intercom-service/
"""

import asyncio
from contextlib import asynccontextmanager
from typing import TYPE_CHECKING, Any

import aiohttp

from ..errors import RequestError
from ..models.api_discovery import ApiId
from ..models.device_service import read_list, read_value
from ..models.intercom import (
    CALL_PREFIX,
    NOTIFY,
    CardData,
    CardReaderConfiguration,
    CardType,
    Configuration,
    IPAccessConfiguration,
    IPAccessProbe,
    KeySequence,
    ReaderIdWithMask,
    ServerReport,
    ServiceCapabilities,
    TagPresentedInfo,
    decode_message,
    decode_notifications,
    encode_message,
)
from .device_service import DeviceServiceHandler

if TYPE_CHECKING:
    from collections.abc import AsyncGenerator, AsyncIterator, Sequence

    from ..models.device_service import Attribute
    from ..models.intercom import (
        CardDataConfig,
        IntercomNotification,
        UiAudioFeedback,
        UiGraphicFeedback,
        UiLedFeedback,
    )


REPLY_TIMEOUT = 15


def _plain_topic(topic: str) -> str:
    """Return a topic without namespaces, as the service's WebSocket takes it."""
    return "/".join(part.rpartition(":")[2] for part in topic.split("/"))


class IntercomHandler(DeviceServiceHandler):
    """Settings, card reader, keypad and feedback of an intercom.

    A call that the device refuses raises ``DeviceFault`` with its reason. A
    method that changes the device, or makes it do something, is sent once.
    """

    api_id = ApiId.INTERCOM
    service_path = "/vapix/intercom"
    websocket_path = "/vapix/intercomws"

    @property
    def listed_in_api_discovery(self) -> bool:
        """Return whether discovery lists the service, by itself or for its card reader."""
        return (
            super().listed_in_api_discovery
            or ApiId.INTERCOM_READER in self.vapix.api_discovery
        )

    @property
    def listed_in_parameters(self) -> bool:
        """Return whether the device's properties say that it has the service."""
        properties = self.vapix.params.property_handler.get("0")
        return properties is not None and properties.api_intercom

    # Settings

    async def get_service_capabilities(self) -> ServiceCapabilities:
        """Read what the device has, and which values its settings can take."""
        reply = await self._read("GetServiceCapabilities")
        return read_value(reply, "Capabilities", ServiceCapabilities)

    async def get_server_report(self) -> ServerReport:
        """Read the settings that are not secret, and a summary of the call button."""
        return ServerReport.decode(await self._read("GetServerReport"))

    async def get_configuration(
        self, *, include_image_file: bool | None = None
    ) -> Configuration:
        """Read all settings, with the image files if they are asked for."""
        reply = await self._read(
            "GetConfiguration", includeImageFile=include_image_file
        )
        return read_value(reply, "Configuration", Configuration)

    async def update_configuration(self, configuration: Configuration) -> None:
        """Change the settings that are set, and leave the others as they are."""
        await self._send("UpdateConfiguration", Configuration=configuration)

    async def set_configuration(self, configuration: Configuration) -> None:
        """Set the general configuration.

        Axis documents that optional fields that are left out keep their value,
        as with ``update_configuration``.
        """
        await self._send("SetConfiguration", Configuration=configuration)

    # Card reader

    async def get_card_reader_configuration(self) -> CardReaderConfiguration:
        """Read only the settings of the card reader."""
        reply = await self._read("GetCardReaderConfiguration")
        return read_value(reply, "CardReaderConfiguration", CardReaderConfiguration)

    async def get_supported_tag_types(self) -> list[CardType]:
        """Read which types of cards the reader can read."""
        return read_list(
            await self._read("GetSupportedTagTypes"), "CardTypes", CardType
        )

    async def get_default_tag_types(self) -> list[str]:
        """Read the names of the card types that are on from the factory."""
        return read_list(await self._read("GetDefaultTagTypes"), "CardTypes", str)

    async def get_current_readers(self) -> list[ReaderIdWithMask]:
        """Read which readers there are now, and which of them are masked."""
        return read_list(
            await self._read("GetCurrentReaders"), "Readers", ReaderIdWithMask
        )

    async def register_reader(
        self,
        reader_id: str,
        *,
        disable_internal_reader: bool | None = None,
        masked_reader_ids: Sequence[str] | None = None,
        unmask_if_lost: bool | None = None,
    ) -> int:
        """Register an application as a reader, and return the seconds it lasts.

        Cards from a masked reader are not sent to the access control system, so
        the application can check them first and send its own with ``inject_tag``.
        Call ``keep_alive_reader`` before the time is out. ``unmask_if_lost``
        makes the masked readers work again if it is not.
        """
        reply = await self._send(
            "RegisterReader",
            ReaderId=reader_id,
            DisableInternalReader=disable_internal_reader,
            MaskedReaderIds=masked_reader_ids,
            UnmaskIfLost=unmask_if_lost,
        )
        return read_value(reply, "Timeout", int)

    async def keep_alive_reader(self, reader_id: str) -> int:
        """Extend a registration, and return the seconds it lasts from now."""
        reply = await self._send("KeepAliveReader", ReaderId=reader_id)
        return read_value(reply, "Timeout", int)

    async def unregister_reader(self, reader_id: str) -> None:
        """End a registration."""
        await self._send("UnregisterReader", ReaderId=reader_id)

    # Door controller

    async def probe_ip_access_configuration(
        self, configuration: IPAccessConfiguration | None = None
    ) -> IPAccessProbe:
        """Connect to a door controller, and return the doors that it has.

        Without a configuration, the device uses the one that it has. Choose a
        door with ``update_ip_access_configuration``.
        """
        reply = await self._send(
            "ProbeIPAccessConfiguration", IPAccessConfiguration=configuration
        )
        return IPAccessProbe.decode(reply)

    async def update_ip_access_configuration(
        self, option_id: str
    ) -> IPAccessConfiguration | None:
        """Use a door that the last probe found, and return the new settings."""
        reply = await self._send("UpdateIPAccessConfiguration", Id=option_id)
        if reply.get("IPAccessConfiguration") is None:
            return None
        return read_value(reply, "IPAccessConfiguration", IPAccessConfiguration)

    # Cards and keys

    async def get_last_tag(self, reader_id: str | None = None) -> TagPresentedInfo:
        """Read the last card, from any reader or from one of them."""
        reply = await self._read("GetLastTag", ReaderId=reader_id)
        return read_value(reply, "Tag", TagPresentedInfo)

    async def get_tag(
        self, reader_id: str | None = None, timestamp: str | None = None
    ) -> TagPresentedInfo:
        """Read the last card, or the one of an event with this timestamp."""
        reply = await self._read("GetTag", ReaderId=reader_id, timestamp=timestamp)
        return read_value(reply, "Tag", TagPresentedInfo)

    async def get_card_data(
        self,
        *,
        names: Sequence[str] | None = None,
        configurations: Sequence[CardDataConfig] | None = None,
    ) -> list[CardData]:
        """Read data that is stored on a card.

        ``names`` are those of ``CardReaderConfiguration.card_data_configs``. Give
        ``configurations`` to read in other ways without storing them, and their
        keys, on the device.
        """
        reply = await self._read(
            "GetCardData", DataConfigNames=names, CardDataConfigs=configurations
        )
        return read_list(reply, "CardData", CardData)

    async def inject_tag(
        self, tag: TagPresentedInfo, card_data: Sequence[CardData] | None = None
    ) -> None:
        """Act as if a card was shown. It can open a door."""
        await self._send("InjectTag", Tag=tag, CardData=card_data)

    async def get_last_key_sequence(
        self, source: str | None = None, timestamp: str | None = None
    ) -> KeySequence:
        """Read the last keys, or those of an event with this exact timestamp."""
        return KeySequence.decode(
            await self._read("GetLastKeySequence", Source=source, timestamp=timestamp)
        )

    async def inject_key_sequence(
        self, key_sequence: str, source: str | None = None
    ) -> None:
        """Act as if keys were pressed. It can open a door or make a call.

        End with # for a PIN and with ``C``, the call button, for a call. While
        the keypad waits for a PIN, ``KeypadState.PIN_MODE``, no end is needed.
        """
        await self._send("InjectKeySequence", KeySequence=key_sequence, Source=source)

    # Lights, sounds and pictures

    async def set_ui_feedback(
        self,
        *,
        highlevel_feedbacks: Sequence[str] | None = None,
        led_feedbacks: Sequence[UiLedFeedback] | None = None,
        audio_feedback: UiAudioFeedback | None = None,
        source: str | None = None,
        text: str | None = None,
        attributes: Sequence[Attribute] | None = None,
        graphic_feedback: UiGraphicFeedback | None = None,
    ) -> bool:
        """Tell a visitor something, and return whether the device did it.

        ``highlevel_feedbacks`` say what it is about, see ``UIHighLevelFeedback``,
        and the device chooses lights and sounds. The others control them.
        """
        reply = await self._send(
            "SetUiFeedback",
            highlevelFeedbacks=highlevel_feedbacks,
            ledFeedbacks=led_feedbacks,
            audioFeedback=audio_feedback,
            source=source,
            text=text,
            attributes=attributes,
            graphicFeedback=graphic_feedback,
        )
        return read_value(reply, "Result", bool)

    # WebSocket

    async def get_supported_events(self) -> dict[str, Any]:
        """Read which events the service's WebSocket can send.

        Axis does not document the answer, so it is returned as it is.
        """
        socket = await self.vapix.open_websocket(self.websocket_path)
        try:
            await socket.send_str(encode_message("axev:getSupported", {}))
            async with asyncio.timeout(REPLY_TIMEOUT):
                async for message in self._messages(socket):
                    if "method" not in message:
                        break
        except TimeoutError as err:
            msg = "Timeout"
            raise RequestError(msg) from err
        finally:
            await socket.close()
        result = message.get("data")
        return result if isinstance(result, dict) else {"data": result}

    @asynccontextmanager
    async def subscribe_websocket(
        self, *, topics: Sequence[str] = (), functions: Sequence[str] = ()
    ) -> AsyncGenerator[AsyncIterator[IntercomNotification]]:
        """Follow events, and the calls that others make to the service.

        ``topics`` are those of ``EventTopic``, and ``functions`` are methods of
        the service, such as ``SetUiFeedback``. The calls are only told here, not
        in the ordinary event stream. Iterate over the result while the context is
        open. A lost connection raises ``RequestError``, and a subscription that
        the device refuses ``ApiError``.
        """
        socket = await self.vapix.open_websocket(self.websocket_path)
        try:
            await socket.send_str(
                encode_message(
                    "axev:subscribe",
                    {
                        "style": "ttMessage",
                        "functions": [NOTIFY, *(CALL_PREFIX + f for f in functions)],
                        "topics": [_plain_topic(topic) for topic in topics],
                    },
                )
            )
            yield self._notifications(socket)
        finally:
            await socket.close()

    async def _notifications(
        self, socket: aiohttp.ClientWebSocketResponse
    ) -> AsyncIterator[IntercomNotification]:
        """Yield what the messages of a subscription tell."""
        async for message in self._messages(socket):
            for notification in decode_notifications(message):
                yield notification

    async def _messages(
        self, socket: aiohttp.ClientWebSocketResponse
    ) -> AsyncIterator[dict[str, Any]]:
        """Yield the messages until the connection is lost, which is an error."""
        async for message in socket:
            if message.type is aiohttp.WSMsgType.TEXT:
                yield decode_message(message.data)
        msg = "The device closed the connection."
        raise RequestError(msg)
