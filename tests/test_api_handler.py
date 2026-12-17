"""Test API handler version selection, initialization phases, and subscriptions."""

from unittest.mock import MagicMock, Mock

import pytest

from axis.interfaces.api_handler import ApiHandler, HandlerGroup, SubscriptionHandler
from axis.interfaces.light_control import LightHandler


@pytest.fixture
def subscriptions():
    """Create a subscription handler for the tests in this module."""

    class ClassForTest(SubscriptionHandler):
        """Minimal subscription handler with the default behavior."""

    return ClassForTest()


def test_no_subscribers(subscriptions) -> None:
    """Signals do not call a callback when no subscribers are registered."""
    assert len(subscriptions._subscribers) == 1

    callback = Mock()
    subscriptions.signal_subscribers("1")
    callback.assert_not_called()


def test_all_filter_subscribers(subscriptions) -> None:
    """A subscriber without an ID filter receives updates for every object."""
    assert len(subscriptions._subscribers) == 1
    unsub = subscriptions.subscribe(callback := Mock())
    assert len(subscriptions._subscribers) == 1

    subscriptions.signal_subscribers("1")
    callback.assert_called_once_with("1")

    subscriptions.signal_subscribers("2")
    callback.assert_called_with("2")

    unsub()


def test_id_1_filter_subscribers(subscriptions) -> None:
    """An ID-filtered subscriber receives only updates for its object."""
    assert len(subscriptions._subscribers) == 1
    subscriptions.subscribe(callback := Mock(), "1")
    assert len(subscriptions._subscribers) == 2

    subscriptions.signal_subscribers("1")
    callback.assert_called_once_with("1")

    subscriptions.signal_subscribers("2")
    callback.assert_called_once_with("1")


def test_tuple_id_filter_subscribers(subscriptions) -> None:
    """Validate tuple id_filter subscribes for each provided object id."""
    subscriptions.subscribe(callback := Mock(), ("1", "2"))

    subscriptions.signal_subscribers("1")
    subscriptions.signal_subscribers("2")
    subscriptions.signal_subscribers("3")

    assert callback.call_count == 2
    callback.assert_any_call("1")
    callback.assert_any_call("2")


def test_tuple_id_filter_unsubscribe(subscriptions) -> None:
    """Validate tuple id_filter unsubscribe removes all tuple subscriptions."""
    unsubscribe = subscriptions.subscribe(callback := Mock(), ("1", "2"))

    unsubscribe()
    subscriptions.signal_subscribers("1")
    subscriptions.signal_subscribers("2")

    callback.assert_not_called()


def test_multiple_subscribers(subscriptions) -> None:
    """All-subscriber and ID-filtered callbacks receive only their matching updates."""
    assert len(subscriptions._subscribers) == 1
    subscriptions.subscribe(callback := Mock(), "1")
    assert len(subscriptions._subscribers) == 2
    subscriptions.subscribe(callback2 := Mock())
    assert len(subscriptions._subscribers) == 2

    subscriptions.signal_subscribers("1")
    callback.assert_called_with("1")

    subscriptions.signal_subscribers("2")
    callback2.assert_called_with("2")


def test_unsub_missing_obj_id(subscriptions) -> None:
    """Validate nothing breaks on unsub with missing object id."""
    unsub = subscriptions.subscribe(Mock())
    subscriptions._subscribers.clear()
    unsub()
    assert subscriptions._subscribers == {}


def test_unsub_missing_subscription(subscriptions) -> None:
    """Validate nothing breaks on unsub with missing subscription."""
    unsub = subscriptions.subscribe(callback := Mock())
    subscriptions._subscribers["*"].clear()
    unsub()
    subscriptions.signal_subscribers("1")
    callback.assert_not_called()


def test_api_version_always_returns_string() -> None:
    """Verify api_version property always returns str, never None.

    This is a contract guarantee: even handlers without discovery
    or default_api_version must return a string.
    """
    # Create a minimal handler without discovery data
    handler = ApiHandler(vapix=MagicMock())
    handler.api_id = None  # No discovery for this handler
    handler.default_api_version = None  # No default set

    # Property must ALWAYS return a string, never None
    version = handler.api_version
    assert isinstance(version, str), "api_version must always be a string"
    assert version == "", "Handlers without api_id/default return empty string"


def test_api_version_with_default() -> None:
    """Verify api_version returns default_api_version when available."""
    handler = ApiHandler(vapix=MagicMock())
    handler.api_id = None
    handler.default_api_version = "1.0"

    version = handler.api_version
    assert version == "1.0", "Should return default_api_version when set"


def test_api_version_discovery_precedence() -> None:
    """Verify discovery version takes precedence over default."""
    # Mock discovery with a version
    vapix = MagicMock()
    vapix.api_discovery.get.return_value.version = "2.0"

    handler = ApiHandler(vapix=vapix)
    handler.api_id = "test_id"
    handler.default_api_version = "1.0"

    version = handler.api_version
    assert version == "2.0", "Discovery version should take precedence over default"


def test_api_version_discovery_empty_string_precedence() -> None:
    """Verify empty discovery version is still preferred over default."""
    vapix = MagicMock()
    vapix.api_discovery.get.return_value.version = ""

    handler = ApiHandler(vapix=vapix)
    handler.api_id = "test_id"
    handler.default_api_version = "1.0"

    version = handler.api_version
    assert version == "", "Discovery version should be used even when empty"


def test_should_initialize_in_group_default_true() -> None:
    """Verify default initialization policy allows all groups."""
    handler = ApiHandler(vapix=MagicMock())

    assert handler.should_initialize_in_group(HandlerGroup.API_DISCOVERY)
    assert handler.should_initialize_in_group(HandlerGroup.PARAM_CGI_FALLBACK)
    assert handler.should_initialize_in_group(HandlerGroup.APPLICATION)


def test_initialization_groups_returns_handler_groups() -> None:
    """Verify handlers expose no initialization groups by default."""
    handler = ApiHandler(vapix=MagicMock())

    assert handler.handler_groups == ()

    handler.handler_groups = (
        HandlerGroup.API_DISCOVERY,
        HandlerGroup.PARAM_CGI_FALLBACK,
    )
    assert handler.handler_groups == (
        HandlerGroup.API_DISCOVERY,
        HandlerGroup.PARAM_CGI_FALLBACK,
    )


def test_light_handler_param_fallback_policy() -> None:
    """Verify light handler fallback policy is owned by the handler."""
    vapix = MagicMock()
    handler = LightHandler(vapix=vapix)

    # Supported via params and not API discovery -> should initialize in fallback
    vapix.params.property_handler.get.return_value.light_control = True
    vapix.api_discovery.__contains__.return_value = False
    assert handler.should_initialize_in_group(HandlerGroup.PARAM_CGI_FALLBACK)

    # Supported via API discovery -> should not initialize in fallback
    vapix.api_discovery.__contains__.return_value = True
    assert not handler.should_initialize_in_group(HandlerGroup.PARAM_CGI_FALLBACK)
