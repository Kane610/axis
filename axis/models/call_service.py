"""Models for the VAPIX Call service, which makes, ends, and follows calls.

An intercom makes a call when somebody presses its button, to a SIP address or as
a VMS call, which a video management system or an integration can answer. The
states and reasons here are also in the events of a call, such as
``EventTopic.CALL_STATE``.

https://developer.axis.com/vapix/intercom/call-service-api/
"""

import enum
import logging

LOGGER = logging.getLogger(__name__)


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
