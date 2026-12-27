"""Compare types that hold JSON objects with a sample that has every field."""

from dataclasses import fields
from typing import Any

from axis.models.json_object import JsonObject


def as_json(answer: object) -> Any:
    """Return what a method answered as the JSON data that it was read from.

    Things that are kept by their ID come from a list.
    """
    if isinstance(answer, dict):
        assert list(answer) == [item.id for item in answer.values()]
        answer = list(answer.values())
    if isinstance(answer, list):
        return [as_json(item) for item in answer]
    return answer.to_dict() if isinstance(answer, JsonObject) else answer


def content(reply: dict[str, Any]) -> Any:
    """Return what a reply is about: its only part, all of several, or nothing."""
    return next(iter(reply.values())) if len(reply) == 1 else reply or None


def unread(value: object) -> list[str]:
    """Name the fields that ended up beside the known ones, at any depth."""
    if isinstance(value, list):
        return [name for item in value for name in unread(item)]
    if not isinstance(value, JsonObject):
        return []
    return [f"{type(value).__name__}.{name}" for name in value.other] + [
        name for item in fields(value) for name in unread(getattr(value, item.name))
    ]


def missing(value: object) -> list[str]:
    """Name the fields that the sample lacks, at any depth."""
    if isinstance(value, list):
        return [name for item in value for name in missing(item)]
    if not isinstance(value, JsonObject):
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
