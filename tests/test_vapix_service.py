"""Test the base that the Intercom service and the Call service share.

pytest --cov-report term-missing --cov=axis.models.vapix_service tests/test_vapix_service.py
"""

from dataclasses import dataclass
import json
from typing import TYPE_CHECKING, Any

import pytest

from axis.errors import (
    ApiError,
    Forbidden,
    HttpError,
    PathNotFound,
    ResponseError,
    ServerError,
    Unauthorized,
)
from axis.interfaces.vapix_service import VapixServiceHandler
from axis.models.vapix_service import (
    ServiceType,
    named,
    read_fault,
    read_list,
    read_value,
)

if TYPE_CHECKING:
    from axis.device import AxisDevice

FAULT = {
    "Fault": "env:Sender",
    "FaultCode": "ter:InvalidArgVal",
    "FaultSubCode": None,
    "FaultReason": "Invalid argument",
    "FaultMsg": "BeeperVolume should be <= 100",
}


@dataclass
class Part(ServiceType):
    """A type inside another type."""

    pin: str | None = named("Pin")


@dataclass
class Whole(ServiceType):
    """A type with every kind of field."""

    enabled: bool | None = named("Enabled")
    gain: int | None = named("Gain")
    names: list[str] | None = named("Names")
    part: Part | None = named("Part")
    parts: list[Part] | None = named("Parts")


class Service(VapixServiceHandler):
    """A service with a prefix, as the Call service has."""

    service_path = "/vapix/test"
    prefix = "axtest:"


@pytest.fixture
def service(axis_device: AxisDevice) -> Service:
    """Return a handler for a service that only exists here."""
    return Service(axis_device.vapix)


def test_type_reads_and_writes_the_devices_names() -> None:
    """Fields have the library's names in Python and the device's names in JSON."""
    data = {
        "Enabled": False,
        "Gain": 0,
        "Names": [],
        "Part": {"Pin": "I1"},
        "Parts": [{"Pin": "I2"}, {}],
    }
    whole = Whole.decode(data)
    assert whole == Whole(
        enabled=False, gain=0, names=[], part=Part(pin="I1"), parts=[Part("I2"), Part()]
    )
    assert whole.to_dict() == data
    assert Whole().to_dict() == {}


def test_type_keeps_what_it_does_not_know() -> None:
    """New fields, other types and null survive being read and written."""
    data: dict[str, Any] = {
        "Enabled": 1,
        "Gain": "5",
        "Names": ["a", 1],
        "Part": {"Pin": "I1", "New": {"deep": [1]}},
        "Parts": [{"Pin": "I2"}, "text"],
        "Added": None,
    }
    whole = Whole.decode(data)
    assert (whole.enabled, whole.gain, whole.names, whole.parts) == (None,) * 4
    assert whole.part == Part(pin="I1", other={"New": {"deep": [1]}})
    assert whole.to_dict() == data
    whole.gain = 6
    assert whole.to_dict() == {**data, "Gain": 6}
    assert Whole.decode({"Names": "a", "Part": []}).to_dict() == {
        "Names": "a",
        "Part": [],
    }


def test_field_that_is_declared_wrong() -> None:
    """A field that cannot be None would be converted as something else."""

    @dataclass
    class Wrong(ServiceType):
        """A type with a list that has to be there."""

        names: list[str] = named("Names")

    with pytest.raises(
        TypeError, match="names has to be declared as something or None"
    ):
        Wrong.decode({"Names": ["a"]})


async def test_call(http_route_mock, service: Service) -> None:
    """The method is the only field, and arguments that are None are left out."""
    route = http_route_mock.post("/vapix/test").respond(json={"Done": True})
    reply = await service._read("Do", Id="1", Part=Part(pin="I1"), Left=None)
    assert reply == {"Done": True}
    assert json.loads(route.calls.last.request.content) == {
        "axtest:Do": {"Id": "1", "Part": {"Pin": "I1"}}
    }
    assert route.calls.last.request.headers["Content-Type"] == "application/json"
    await service._send("Undo", Parts=(Part(pin="I2"),))
    assert json.loads(route.calls.last.request.content) == {
        "axtest:Undo": {"Parts": [{"Pin": "I2"}]}
    }


async def test_check_that_a_service_answers(http_route_mock, service: Service) -> None:
    """Updating the handler tells whether the device has the service, and keeps nothing."""
    route = http_route_mock.post("/vapix/test").respond(json={"Capabilities": {}})
    assert await service.update()
    assert len(service) == 0
    assert json.loads(route.calls.last.request.content) == {
        "axtest:GetServiceCapabilities": {}
    }
    service.initialized = False
    route.respond(status_code=404)
    assert not await service.update()


async def test_call_by_name(http_route_mock, service: Service) -> None:
    """Any method can be called with JSON data, also one the library does not know."""
    route = http_route_mock.post("/vapix/test").respond(json={"New": 1})
    assert await service.call("Added", {"Id": "1", "Left": None}) == {"New": 1}
    assert await service.call("Added", once=False) == {"New": 1}
    # A service can have methods with more than one prefix, as door control has.
    assert await service.call("axother:Added") == {"New": 1}
    assert [json.loads(call.request.content) for call in route.calls] == [
        {"axtest:Added": {"Id": "1"}},
        {"axtest:Added": {}},
        {"axother:Added": {}},
    ]


@pytest.mark.parametrize("content", [b"", b"OK", b"[]", b"null"])
async def test_reply_must_be_an_object(
    http_route_mock, service: Service, content: bytes
) -> None:
    """Anything but a JSON object is an invalid reply."""
    http_route_mock.post("/vapix/test").respond(content=content)
    with pytest.raises(ResponseError):
        await service._read("Do")


@pytest.mark.parametrize("status", [400, 404, 500])
async def test_fault(http_route_mock, service: Service, status: int) -> None:
    """A refused call says why, whatever HTTP status it has."""
    http_route_mock.post("/vapix/test").respond(json=FAULT, status_code=status)
    with pytest.raises(ApiError) as raised:
        await service._send("Do")
    fault, answer = raised.value, raised.value.__cause__
    assert (fault.code, fault.message) == (
        "ter:InvalidArgVal",
        "BeeperVolume should be <= 100",
    )
    assert isinstance(answer, HttpError)
    assert (answer.status, json.loads(answer.body)) == (status, FAULT)


@pytest.mark.parametrize(("status", "error"), [(401, Unauthorized), (403, Forbidden)])
async def test_refused_login_is_not_a_fault(
    http_route_mock, service: Service, status: int, error: type[HttpError]
) -> None:
    """Callers that ask for other credentials still can."""
    http_route_mock.post("/vapix/test").respond(json=FAULT, status_code=status)
    with pytest.raises(error):
        await service._read("Do")


@pytest.mark.parametrize(
    ("status", "body", "error"),
    [
        (404, b"<html>Not found</html>", PathNotFound),
        (500, b"", ServerError),
        (400, b'"text"', HttpError),
        (400, b'{"error": 1}', HttpError),
    ],
)
async def test_other_errors_stay_what_they_are(
    http_route_mock,
    service: Service,
    status: int,
    body: bytes,
    error: type[HttpError],
) -> None:
    """Without a fault in the answer, the status decides, and the body is kept."""
    http_route_mock.post("/vapix/test").respond(content=body, status_code=status)
    with pytest.raises(HttpError) as raised:
        await service._read("Do")
    assert type(raised.value) is error
    assert (raised.value.status, raised.value.body) == (status, body)


@pytest.mark.parametrize(
    ("body", "code", "message"),
    [
        (
            {
                "Fault": "env:Sender",
                "FaultCode": "ter:Action",
                "FaultSubCode": "ter:No",
            },
            "ter:No",
            "",
        ),
        ({"Fault": "env:Receiver", "FaultCode": 1}, "env:Receiver", ""),
        ({**FAULT, "FaultMsg": ""}, "ter:InvalidArgVal", "Invalid argument"),
        ({"Fault": "", "FaultMsg": "Too loud"}, 400, "Too loud"),
        ({"Fault": None}, 400, ""),
    ],
)
def test_fault_without_details(body: object, code: str | int, message: str) -> None:
    """The most exact code and text are used, and the HTTP status without a code."""
    error = HttpError(400)
    error.body = json.dumps(body).encode()
    fault = read_fault(error)
    assert fault is not None
    assert (fault.code, fault.message) == (code, message)


def test_required_parts_of_a_reply() -> None:
    """A reply that lacks what it is about is invalid."""
    reply = {"Whole": {"Gain": 1}, "Names": ["a"], "Parts": [{"Pin": "I1"}]}
    assert read_value(reply, "Whole", Whole) == Whole(gain=1)
    assert read_value({"Done": False}, "Done", bool) is False
    assert read_list(reply, "Names", str) == ["a"]
    assert read_list(reply, "Parts", Part) == [Part("I1")]
    with pytest.raises(ResponseError):
        read_value(reply, "Names", Whole)
    with pytest.raises(ResponseError):
        read_list(reply, "Whole", str)
