"""Decode incoming device events and deliver matching events to subscribers."""

from collections.abc import Callable
import logging
from typing import Any

from ...models.events.event import Event, EventOperation, EventTopic
from ...models.events.topic_normalizer import to_canonical

type SubscriptionCallback = Callable[[Event], None]
type SubscriptionType = tuple[
    SubscriptionCallback,
    tuple[EventTopic, ...] | None,
    tuple[EventOperation, ...] | None,
]
type UnsubscribeType = Callable[[], None]

ID_FILTER_ALL = "*"

BLACK_LISTED_TOPICS = [
    "tns1:RuleEngine/tnsaxis:VideoMotionDetection/timer",
    "tns1:RuleEngine/tnsaxis:VMD3/timer",
    "tnsaxis:CameraApplicationPlatform/VMD/xinternal_data",
    "tnsaxis:CameraApplicationPlatform/ObjectAnalytics/xinternal_data",
]
LOGGER = logging.getLogger("axis.interfaces.event_manager")


class EventManager:
    """Track known event sources and call subscribers whose filters match each event."""

    def __init__(self) -> None:
        """Start with no known event sources or subscribers."""
        self._known_topics: set[str] = set()
        self._unsupported_topics: set[str] = set()
        self._allowed_topics: set[str] | None = None
        self._subscribers: dict[str, list[SubscriptionType]] = {ID_FILTER_ALL: []}

    def set_allowed_topics(self, topics: list[str] | set[str] | None) -> None:
        """Set an optional canonical topic allow-list."""
        if topics is None:
            self._allowed_topics = None
            return
        self._allowed_topics = {to_canonical(topic) for topic in topics}

    def seed_known_events(self, events: list[Event]) -> None:
        """Seed known topics from expected startup events."""
        for event in events:
            self._known_topics.add(f"{to_canonical(event.topic)}_{event.id}")

    def handler(self, data: bytes | dict[str, Any]) -> None:
        """Decode an event, ignore unsupported topics, and notify matching subscribers."""
        event = Event.decode(data)
        if LOGGER.isEnabledFor(logging.DEBUG):
            LOGGER.debug(event)

        if event.topic_base == EventTopic.UNKNOWN:
            if event.topic not in self._unsupported_topics:
                LOGGER.warning("Ignoring unsupported event topic %s", event.topic)
                self._unsupported_topics.add(event.topic)
            return

        if event.topic in BLACK_LISTED_TOPICS:
            return

        if (
            self._allowed_topics is not None
            and to_canonical(event.topic) not in self._allowed_topics
        ):
            return

        known = (unique_topic := f"{event.topic}_{event.id}") not in self._known_topics
        self._known_topics.add(unique_topic)

        if event.operation == EventOperation.UNKNOWN:
            # MQTT events does not report operation
            event.operation = (
                EventOperation.INITIALIZED if known else EventOperation.CHANGED
            )

        subscribers: list[SubscriptionType] = (
            self._subscribers.get(event.id, []) + self._subscribers[ID_FILTER_ALL]
        )
        for callback, topic_filter, operation_filter in subscribers:
            if topic_filter is not None and event.topic_base not in topic_filter:
                continue
            if operation_filter is not None and event.operation not in operation_filter:
                continue
            callback(event)

    def subscribe(
        self,
        callback: SubscriptionCallback,
        id_filter: tuple[str] | str | None = None,
        topic_filter: tuple[EventTopic, ...] | EventTopic | None = None,
        operation_filter: tuple[EventOperation, ...] | EventOperation | None = None,
    ) -> UnsubscribeType:
        """Call a function for events matching optional source, topic, and operation filters.

        Return a function that removes this subscription.
        """
        if isinstance(topic_filter, EventTopic):
            topic_filter = (topic_filter,)
        if isinstance(operation_filter, EventOperation):
            operation_filter = (operation_filter,)
        subscription = (callback, topic_filter, operation_filter)

        _id_filter: tuple[str]
        if id_filter is None:
            _id_filter = (ID_FILTER_ALL,)
        elif isinstance(id_filter, str):
            _id_filter = (id_filter,)
        else:
            _id_filter = id_filter

        for obj_id in _id_filter:
            if obj_id not in self._subscribers:
                self._subscribers[obj_id] = []
            self._subscribers[obj_id].append(subscription)

        def unsubscribe() -> None:
            for obj_id in _id_filter:
                if obj_id not in self._subscribers:
                    continue
                if subscription not in self._subscribers[obj_id]:
                    continue
                self._subscribers[obj_id].remove(subscription)

        return unsubscribe

    def __len__(self) -> int:
        """Return the number of registered subscriptions across all source IDs."""
        return sum(len(s) for s in self._subscribers.values())
