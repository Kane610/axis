"""List the event types and sources an Axis device supports through its event service."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from ...models.events.event_instance import (
    EventInstance,
    ListEventInstancesRequest,
)
from ...models.events.topic_normalizer import to_canonical, to_topic_filter
from ..api_handler import ApiHandler
from .event_manager import BLACK_LISTED_TOPICS

if TYPE_CHECKING:
    from ...models.events.event import Event
    from ...models.events.subscription_contracts import DesiredEventSubscription


class EventInstanceHandler(ApiHandler[EventInstance]):
    """Read event definitions and derive the events expected when a stream starts."""

    async def _api_request(self) -> dict[str, EventInstance]:
        """Read device event definitions for this handler's cached data."""
        return await self.get_event_instances()

    async def get_event_instances(self) -> dict[str, EventInstance]:
        """List all event instances."""
        response = await self.vapix.api_request(ListEventInstancesRequest())
        return response.data

    def get_expected_events_per_topic(
        self,
        include_internal_topics: bool = False,
    ) -> dict[str, list[Event]]:
        """Return expected startup events grouped by topic.

        Build these events from the device's event definitions, not from live
        stream updates. They describe expected sources and initial states
        (operation=Initialized), regardless of the streaming transport.
        """
        grouped: dict[str, list[Event]] = {}
        for item in self.values():
            if not include_internal_topics and item.topic in BLACK_LISTED_TOPICS:
                continue
            grouped[item.topic] = item.to_events()
        return grouped

    def get_supported_topics(
        self, include_internal_topics: bool = False
    ) -> tuple[str, ...]:
        """Return canonical supported event topics from event instances."""
        expected = self.get_expected_events_per_topic(
            include_internal_topics=include_internal_topics
        )
        return tuple(sorted(to_canonical(topic) for topic in expected))

    def get_supported_event_descriptors(
        self, include_internal_topics: bool = False
    ) -> dict[str, dict[str, Any]]:
        """Return normalized supported-event descriptors for extension consumers."""
        descriptors: dict[str, dict[str, Any]] = {}
        for topic, events in self.get_expected_events_per_topic(
            include_internal_topics=include_internal_topics
        ).items():
            canonical_topic = to_canonical(topic)
            descriptors[canonical_topic] = {
                "topic": canonical_topic,
                "topic_filter": to_topic_filter(canonical_topic),
                "count": len(events),
                "sources": tuple(
                    sorted({event.source for event in events if event.source})
                ),
            }
        return descriptors

    def build_transport_filter_payloads(
        self,
        subscriptions: list[DesiredEventSubscription] | None = None,
        include_internal_topics: bool = False,
    ) -> dict[str, list[str]]:
        """Build no-op extension payloads for MQTT and WebSocket topic filters."""
        if subscriptions:
            topics = sorted(
                {to_canonical(subscription.topic) for subscription in subscriptions}
            )
        else:
            topics = list(self.get_supported_topics(include_internal_topics))

        topic_filters = [to_topic_filter(topic) for topic in topics]
        return {
            "canonical_topics": topics,
            "mqtt_topics": topic_filters,
            "websocket_topic_filters": topic_filters,
        }
