"""Test how JSON objects are converted to the library's types and back.

pytest --cov-report term-missing --cov=axis.models.json_object tests/test_json_object.py
"""

from dataclasses import dataclass, replace
from typing import TYPE_CHECKING, Any

import pytest

from axis.errors import ResponseError

# The modules that have types of this kind; they register below JsonObject.
import axis.models.call_service
import axis.models.intercom
from axis.models.intercom import CardTypeName
from axis.models.json_object import (
    JsonObject,
    JsonResponse,
    JsonType,
    json_field,
    json_fields,
    to_json,
)

if TYPE_CHECKING:
    from collections.abc import Iterator

assert axis.models.call_service
assert axis.models.intercom


@dataclass(frozen=True)
class Part(JsonObject):
    """An object inside another one."""

    pin: str | None = json_field("Pin")


@dataclass(frozen=True)
class Whole(JsonObject):
    """An object with every kind of field."""

    id: str = json_field("Id", "")
    card: CardTypeName | str | None = json_field("Card")
    enabled: bool | None = json_field("Enabled")
    gain: int | None = json_field("Gain")
    names: list[str] | None = json_field("Names")
    part: Part | None = json_field("Part")
    parts: list[Part] | None = json_field("Parts")


def test_the_devices_names_and_types_become_the_librarys() -> None:
    """What the device sent is written in the same way."""
    data = {
        "Id": "one",
        "Card": "MIFARE",
        "Enabled": False,
        "Gain": 0,
        "Names": [],
        "Part": {"Pin": "I1"},
        "Parts": [{"Pin": "I2"}, {}],
    }
    whole = Whole.decode(data)
    assert whole == Whole(
        id="one",
        card=CardTypeName.MIFARE,
        enabled=False,
        gain=0,
        names=[],
        part=Part("I1"),
        parts=[Part("I2"), Part()],
    )
    assert whole.to_dict() == data
    assert Whole().to_dict() == {}
    assert Whole.decode_to_list([data, "text"]) == [whole]


def test_nothing_that_the_device_sent_is_lost() -> None:
    """New fields, other types and null are kept, and sent back with a change."""
    data: dict[str, Any] = {
        "Enabled": 1,
        "Gain": "5",
        "Names": ["a", 1],
        "Part": {"Pin": "I1", "New": {"deep": [1]}},
        "Parts": "text",
        "Added": None,
    }
    whole = Whole.decode(data)
    assert (whole.enabled, whole.gain, whole.names, whole.parts) == (None,) * 4
    assert whole.part == Part("I1", other={"New": {"deep": [1]}})
    assert whole.to_dict() == data
    assert replace(whole, gain=6).to_dict() == {**data, "Gain": 6}


def test_arguments_of_a_call() -> None:
    """Arguments that are None are left out, and lists can be of any sort."""
    assert to_json({"Part": Part("I1"), "Parts": (Part(),), "Id": None, "No": 0}) == {
        "Part": {"Pin": "I1"},
        "Parts": [{}],
        "No": 0,
    }


def test_a_reply_has_to_have_what_it_is_about() -> None:
    """Anything but a JSON object, and one without its part, is an invalid reply."""
    reply = JsonResponse.decode(b'{"Parts": [1], "Done": false}')
    assert reply.part("Parts", list) == [1]
    # An empty list can be left out, but it cannot be something else.
    assert reply.part("Others", list) == []
    with pytest.raises(ResponseError, match="did not answer with Done"):
        reply.part("Done", list)
    assert reply.part("Done", bool) is False
    with pytest.raises(ResponseError, match="did not answer with Timeout"):
        reply.part("Timeout", int)
    with pytest.raises(ResponseError, match="did not answer with Done"):
        reply.part("Done", int)
    for content in (b"", b"OK", b"[]", b"null"):
        with pytest.raises(ResponseError, match="did not answer with a JSON object"):
            JsonResponse.decode(content)


@pytest.mark.parametrize(
    ("hint", "expected"),
    [
        (str, (str, False, False, None)),
        (bool | None, (bool, False, True, None)),
        (CardTypeName | str | None, (str, False, True, CardTypeName)),
        (list[CardTypeName | str] | None, (str, True, True, CardTypeName)),
        (list[Part], (Part, True, False, None)),
        (dict[str, Any], (dict, False, False, None)),
    ],
)
def test_types(hint: Any, expected: tuple[Any, ...]) -> None:
    """An annotation says what a value holds, and which values are documented."""
    assert JsonType.read(hint) == expected


def _types(parent: type[JsonObject]) -> Iterator[type[JsonObject]]:
    for child in parent.__subclasses__():
        yield child
        yield from _types(child)


def test_every_field_can_be_left_out() -> None:
    """A field that the device did not send has its default, so its type allows that."""
    wrong = [
        f"{kind.__name__}.{item.attribute}"
        for kind in _types(JsonObject)
        for item in json_fields(kind)
        if item.type.optional != (item.default is None)
    ]
    assert wrong == []


def test_fields_have_the_devices_names() -> None:
    """Only an ID, and a list with its name in singular, are called something else."""
    other = {
        f"{kind.__name__}.{item.attribute}": item.name
        for kind in _types(JsonObject)
        for item in json_fields(kind)
        if item.attribute.replace("_", "") != item.name.lower()
    }
    assert other == {
        "CallStatus.id": "CallId",
        "DTMFConfiguration.dtmf_trigger_ids": "DTMFTriggerId",
        "SIPAccount.attributes": "Attribute",
        "SIPAccountStatus.id": "SIPAccountId",
        "SIPConfiguration.attributes": "Attribute",
    }
