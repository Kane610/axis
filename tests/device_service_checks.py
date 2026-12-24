"""Compare the types of a device service with a sample that has every field."""

from dataclasses import fields
from typing import Any

from axis.models.device_service import ServiceType


def as_json(answer: object) -> Any:
    """Return what a method answered as the JSON data that it was read from."""
    if isinstance(answer, list):
        return [as_json(item) for item in answer]
    return answer.encode() if isinstance(answer, ServiceType) else answer


def unread(value: object) -> list[str]:
    """Name the fields that ended up beside the known ones, at any depth."""
    if isinstance(value, list):
        return [name for item in value for name in unread(item)]
    if not isinstance(value, ServiceType):
        return []
    return [f"{type(value).__name__}.{name}" for name in value.other] + [
        name for item in fields(value) for name in unread(getattr(value, item.name))
    ]


def missing(value: object) -> list[str]:
    """Name the fields that the sample lacks, at any depth."""
    if isinstance(value, list):
        return [name for item in value for name in missing(item)]
    if not isinstance(value, ServiceType):
        return []
    return [
        name
        for item in fields(value)
        if item.metadata
        for name in (
            [f"{type(value).__name__}.{item.name}"]
            if getattr(value, item.name) is None
            else missing(getattr(value, item.name))
        )
    ]
