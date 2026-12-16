"""Configure the device's MQTT connection and choose which events it publishes."""

from typing import Any

from ..models.api_discovery import ApiId
from ..models.mqtt import (
    API_VERSION,
    ActivateClientRequest,
    ClientConfig,
    ClientConfigStatus,
    ConfigureClientRequest,
    ConfigureEventPublicationRequest,
    DeactivateClientRequest,
    EventFilter,
    EventPublicationConfig,
    GetClientStatusRequest,
    GetEventPublicationConfigRequest,
)
from .api_handler import ApiHandler, HandlerGroup

DEFAULT_TOPICS = ["//."]


class MqttClientHandler(ApiHandler[Any]):
    """Read and configure the Axis device's MQTT client through VAPIX."""

    api_id = ApiId.MQTT_CLIENT
    default_api_version = API_VERSION
    handler_groups = (HandlerGroup.API_DISCOVERY,)

    @property
    def _event_api_version(self) -> str:
        """Return the event bridge API's own version, which differs from the client's."""
        bridge = self.vapix.api_discovery.get(ApiId.EVENT_MQTT_BRIDGE)
        version = getattr(bridge, "version", None)
        return version if isinstance(version, str) else API_VERSION

    async def configure_client(self, client_config: ClientConfig) -> None:
        """Configure MQTT Client."""
        await self.vapix.api_request(
            ConfigureClientRequest(
                api_version=self.api_version, client_config=client_config
            )
        )

    async def activate(self) -> None:
        """Activate MQTT Client."""
        await self.vapix.api_request(
            ActivateClientRequest(api_version=self.api_version)
        )

    async def deactivate(self) -> None:
        """Deactivate MQTT Client."""
        await self.vapix.api_request(
            DeactivateClientRequest(api_version=self.api_version)
        )

    async def get_client_status(self) -> ClientConfigStatus:
        """Get MQTT Client status."""
        response = await self.vapix.api_request(
            GetClientStatusRequest(api_version=self.api_version)
        )
        return response.data

    async def get_event_publication_config(self) -> EventPublicationConfig:
        """Get MQTT Client event publication config."""
        response = await self.vapix.api_request(
            GetEventPublicationConfigRequest(api_version=self._event_api_version)
        )
        return response.data

    async def configure_event_publication(
        self, topics: list[str] = DEFAULT_TOPICS
    ) -> None:
        """Choose event topics for the device to publish through MQTT; default to all topics."""
        event_filters = EventFilter.from_list(
            [{"topicFilter": topic} for topic in topics]
        )
        config = EventPublicationConfig(event_filter_list=event_filters)
        await self.vapix.api_request(
            ConfigureEventPublicationRequest(
                api_version=self._event_api_version, config=config
            )
        )
