"""Models for the VAPIX Intercom service: call button, keypad, and card reader.

The states here are in the events of an intercom, ``EventTopic.INTERCOM_MAIN_STATE``
and ``EventTopic.INTERCOM_KEYPAD_STATE``.

https://developer.axis.com/vapix/intercom/intercom-service/
"""

import enum
import logging

LOGGER = logging.getLogger(__name__)


class KeypadState(enum.StrEnum):
    """What an intercom's keypad waits for."""

    IDLE = "KSM_IDLE"
    """No key has been pressed."""
    MIXED_MODE = "KSM_MIXED_MODE"
    """A key sequence that ends with # for a PIN, or with the call button for a call."""
    PIN_MODE = "KSM_PIN_MODE"
    """A PIN with the configured number of digits."""
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> KeypadState:
        """Treat a state that Axis has added later as unknown."""
        LOGGER.debug("Unsupported keypad state %s", value)
        return cls.UNKNOWN


class MainState(enum.StrEnum):
    """What an intercom is doing."""

    CONVERSATION = "MSM_CONVERSATION"
    IDLE = "MSM_IDLE"
    KEYING = "MSM_KEYING"
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> MainState:
        """Treat a state that Axis has added later as unknown."""
        LOGGER.debug("Unsupported main state %s", value)
        return cls.UNKNOWN
