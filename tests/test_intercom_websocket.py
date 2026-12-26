"""Test the Intercom service's WebSocket: signing in, events, and calls by others.

pytest --cov-report term-missing --cov=axis.interfaces.intercom tests/test_intercom_websocket.py
"""

import asyncio
from hashlib import md5
import inspect
import json
import re
import sys
from typing import TYPE_CHECKING, Any
from unittest.mock import patch

from aiohttp import ClientConnectionResetError, ClientWebSocketResponse, web
import pytest

from axis.errors import (
    ApiError,
    Forbidden,
    PathNotFound,
    RequestError,
    ResponseError,
    Unauthorized,
)
from axis.models.configuration import AuthScheme
from axis.models.event import EventTopic
from axis.models.intercom import (
    CallNotification,
    EventNotification,
    KeypadState,
    decode_notifications,
)

from .conftest import PASS, USER
from .mock_device_binding import bind_device_port

if TYPE_CHECKING:
    from axis.device import AxisDevice
    from axis.interfaces.intercom import IntercomHandler

DIGEST = 'Digest realm="AXIS", nonce="{nonce}", algorithm=MD5, qop="auth"'

# As in Axis' documentation, with a second notification that lacks its lists.
NOTIFY: dict[str, Any] = {
    "apiVersion": "1.0",
    "method": "axev:notify",
    "params": {
        "notifications": [
            {
                "topic": "tns1:Device/tnsaxis:Intercom/RFID",
                "timestamp": "2020-10-04T11:30:08.885643Z",
                "data": {
                    "Source": {"SimpleItem": [{"Name": "Source", "Value": "Internal"}]},
                    "Data": {
                        "SimpleItem": [
                            {"Name": "UIDFormat", "Value": "Raw"},
                            {"Name": "BitCount", "Value": "32"},
                            {"Name": "UID", "Value": "C0DE1234"},
                        ]
                    },
                },
            },
            {
                "topic": "tns1:Device/tnsaxis:Intercom/KeypadState",
                "data": {
                    "Data": {"SimpleItem": {"Name": "State", "Value": "KSM_IDLE"}}
                },
            },
        ]
    },
}


def _hash(text: str) -> str:
    return md5(text.encode(), usedforsecurity=False).hexdigest()


class Server:
    """Act as the intercom: check the login, and send what the test wants."""

    def __init__(self) -> None:
        """Start without a login, and without anything to send."""
        self.challenge = ""
        self.logins: list[str] = []
        self.received: list[dict[str, Any]] = []
        self.asked = asyncio.Event()
        self.send: list[str] = []
        self.status = 101
        self.keep_open = False

    def accepts(self, request: web.Request) -> bool:
        """Compute the login as a device does, and compare."""
        login = request.headers.get("Authorization", "")
        self.logins.append(login)
        if not self.challenge.startswith("Digest"):
            return login == "" if not self.challenge else login.startswith("Basic ")
        fields = {
            name: value.strip('"')
            for name, value in re.findall(r'(\w+)=("[^"]*"|[^,\s]+)', login)
        }
        nonce = re.search('nonce="([^"]*)"', self.challenge)
        assert nonce is not None
        if fields.get("nonce") != nonce[1]:
            return False
        user = _hash(f"{USER}:AXIS:{PASS}")
        address = _hash(f"{request.method}:{request.path_qs}")
        parts = (user, nonce[1], fields["nc"], fields["cnonce"], "auth", address)
        return fields["response"] == _hash(":".join(parts))

    async def handle(self, request: web.Request) -> web.StreamResponse:
        """Open the WebSocket, take one call, and answer."""
        if not self.accepts(request):
            return web.Response(
                status=401, headers={"WWW-Authenticate": self.challenge or "None"}
            )
        if self.status != 101:
            return web.Response(status=self.status)
        socket = web.WebSocketResponse()
        await socket.prepare(request)
        self.received.append(await socket.receive_json())
        self.asked.set()
        for text in self.send:
            await socket.send_str(text)
        if self.keep_open:
            await socket.receive()
        await socket.close()
        return socket


@pytest.fixture
async def server(aiohttp_server, axis_device: AxisDevice) -> Server:
    """Connect the device to a local server that acts as the intercom."""
    intercom = Server()
    app = web.Application()
    app.router.add_get("/vapix/intercomws", intercom.handle)
    local = await aiohttp_server(app)
    bind_device_port(axis_device, local.port)
    return intercom


@pytest.fixture
def intercom(axis_device: AxisDevice, server: Server) -> IntercomHandler:
    """Return the intercom handler, connected to the server."""
    return axis_device.vapix.intercom


async def test_events_and_calls(server: Server, intercom: IntercomHandler) -> None:
    """A subscription gets events with their state, and the calls of others."""
    server.send = [
        '{"apiVersion": "1.0", "id": "axis", "data": {}}',
        json.dumps(NOTIFY),
        '{"method": "axdsapi:SetUiFeedback", "params": {"text": "Hi"}}',
    ]
    async with intercom.subscribe_websocket(
        topics=[EventTopic.INTERCOM_RFID, "Device/Intercom/KeyPin"],
        functions=["SetUiFeedback"],
    ) as notifications:
        received = [await anext(notifications) for _ in range(3)]
        with pytest.raises(RequestError, match="closed the connection"):
            await anext(notifications)

    assert server.received == [
        {
            "apiVersion": "1.0",
            "id": "axis",
            "method": "axev:subscribe",
            "params": {
                "style": "ttMessage",
                "functions": ["axev:notify", "axdsapi:SetUiFeedback"],
                "topics": ["Device/Intercom/RFID", "Device/Intercom/KeyPin"],
            },
        }
    ]
    card, keypad, call = received
    assert isinstance(card, EventNotification)
    assert card.timestamp == "2020-10-04T11:30:08.885643Z"
    assert card.event.topic_base is EventTopic.INTERCOM_RFID
    assert (card.event.source, card.event.id) == ("Source", "Internal")
    assert (card.event.state, card.event.is_tripped) == ("C0DE1234", True)
    assert card.event.values["BitCount"] == "32"
    assert isinstance(keypad, EventNotification)
    assert (keypad.event.state, keypad.timestamp) == (KeypadState.IDLE, "")
    assert not keypad.event.is_tripped
    assert call == CallNotification("SetUiFeedback", {"text": "Hi"})


async def test_leaving_closes_the_connection(
    server: Server, intercom: IntercomHandler
) -> None:
    """The device can forget a subscription that nobody listens to."""
    server.keep_open = True
    async with intercom.subscribe_websocket(topics=[], functions=[]):
        await server.asked.wait()
    params = server.received[0]["params"]
    assert (params["topics"], params["functions"]) == ([], ["axev:notify"])


async def test_everything_is_followed_unless_something_is_chosen(
    server: Server, intercom: IntercomHandler
) -> None:
    """That is all events of an intercom, and all calls that are not only reads."""
    async with intercom.subscribe_websocket():
        pass
    params = server.received[0]["params"]
    assert "Configuration/Intercom/Changed" in params["topics"]
    assert "Device/Intercom/RFID" in params["topics"]
    assert "Call/State" not in params["topics"]
    calls = {name.removeprefix("axdsapi:") for name in params["functions"][1:]}
    source = inspect.getsource(sys.modules[type(intercom).__module__])
    assert calls == {
        name
        for once, name in re.findall(
            r'api_request(_once)?\(\s*IntercomRequest\(\s*"(\w+)"', source
        )
        if once
    }


async def test_supported_events(server: Server, intercom: IntercomHandler) -> None:
    """The answer is not documented, so it comes as it is, after other messages."""
    server.send = [json.dumps(NOTIFY), '{"data": {"topics": ["a"]}, "id": "axis"}']
    assert await intercom.get_supported_events() == {"topics": ["a"]}
    assert server.received[0]["method"] == "axev:getSupported"
    server.send = ['{"data": ["a"]}']
    assert await intercom.get_supported_events() == {"data": ["a"]}
    server.send, server.keep_open = [], True
    with (
        patch("axis.interfaces.intercom.REPLY_TIMEOUT", 0.01),
        pytest.raises(RequestError, match="Timeout"),
    ):
        await intercom.get_supported_events()


@pytest.mark.parametrize(
    ("message", "error"),
    [
        (
            '{"error": {"code": -32700, "message": "Unknown topic"}}',
            ApiError(-32700, "Unknown topic"),
        ),
        ('{"error": {"code": "ter:NotSupported"}}', ApiError("ter:NotSupported", "")),
        ('{"error": {}}', ApiError(0, "")),
        ("text", ResponseError("Invalid message from the intercom")),
        ("[]", ResponseError("Invalid message from the intercom")),
    ],
)
async def test_refused_subscription(
    server: Server, intercom: IntercomHandler, message: str, error: Exception
) -> None:
    """A subscription that the device refuses says why."""
    server.send = [message]
    async with intercom.subscribe_websocket() as notifications:
        with pytest.raises(type(error)) as raised:
            await anext(notifications)
    assert repr(raised.value) == repr(error)


def test_messages_without_content() -> None:
    """Answers and messages without their content tell nothing."""
    assert decode_notifications({"data": {}}) == []
    assert decode_notifications({"method": "axev:notify", "params": []}) == []
    assert decode_notifications({"method": "axev:notify", "params": {}}) == []
    (empty, text, group) = decode_notifications(
        {
            "method": "axev:notify",
            "params": {
                "notifications": [
                    "text",
                    {},
                    {"data": "text"},
                    {"data": {"Source": [], "Data": "text"}},
                ]
            },
        }
    )
    assert isinstance(empty, EventNotification)
    assert empty.event.topic_base is EventTopic.UNKNOWN
    assert empty == text == group


@pytest.mark.parametrize("items", [None, "text", [None, "text", []], {"Value": "x"}])
async def test_odd_items_do_not_end_the_subscription(
    server: Server, intercom: IntercomHandler, items: object
) -> None:
    """An event without readable values is told as it is, and the next one comes."""
    odd = {
        "topic": "tns1:Device/tnsaxis:Intercom/RFID",
        "data": {"Source": {"SimpleItem": items}, "Data": {"SimpleItem": items}},
    }
    server.send = [
        json.dumps({"method": "axev:notify", "params": {"notifications": [odd]}}),
        json.dumps(NOTIFY),
    ]
    async with intercom.subscribe_websocket() as notifications:
        first, second = await anext(notifications), await anext(notifications)
    assert isinstance(first, EventNotification)
    assert first.event.topic_base is EventTopic.INTERCOM_RFID
    assert first.event.source == ""
    assert isinstance(second, EventNotification)
    assert second.event.state == "C0DE1234"


async def test_digest_login(
    server: Server, intercom: IntercomHandler, axis_device: AxisDevice
) -> None:
    """The login is computed as for the device's other addresses, and kept."""
    server.challenge = DIGEST.format(nonce="one")
    async with intercom.subscribe_websocket():
        pass
    assert [login[:6] for login in server.logins] == ["", "Digest"]
    async with intercom.subscribe_websocket():
        pass
    assert len(server.logins) == 3, "the known challenge is answered at once"
    server.challenge = DIGEST.format(nonce="two")
    async with intercom.subscribe_websocket():
        pass
    assert len(server.logins) == 5, "a new challenge is answered once"
    assert axis_device.vapix.auth is None


async def test_basic_login(
    server: Server, intercom: IntercomHandler, axis_device: AxisDevice
) -> None:
    """A device that only has basic login gets it, as for other requests."""
    server.challenge = 'Basic realm="AXIS"'
    async with intercom.subscribe_websocket():
        pass
    assert [login[:5] for login in server.logins] == ["", "Basic"]
    assert axis_device.vapix.auth is not None


async def test_refused_login(
    server: Server, intercom: IntercomHandler, axis_device: AxisDevice
) -> None:
    """A login is tried once, and never in another way than the user chose."""
    axis_device.config.password = "wrong"
    axis_device.vapix._aiohttp_digest_middleware = (
        axis_device.vapix._aiohttp_digest_middleware_obj()
    )
    server.challenge = DIGEST.format(nonce="one")
    with pytest.raises(Unauthorized):
        await intercom.get_supported_events()
    assert len(server.logins) == 2
    axis_device.config.auth_scheme = AuthScheme.DIGEST
    server.challenge = 'Basic realm="AXIS"'
    with pytest.raises(Unauthorized):
        await intercom.get_supported_events()
    assert axis_device.vapix.auth is None


@pytest.mark.parametrize(
    ("status", "error"),
    [(403, Forbidden), (404, PathNotFound), (200, ResponseError)],
)
async def test_no_websocket(
    server: Server, intercom: IntercomHandler, status: int, error: type[Exception]
) -> None:
    """A device without the WebSocket answers as for any other address."""
    server.status = status
    with pytest.raises(error):
        await intercom.get_supported_events()


async def test_connection_that_is_lost_at_once(
    server: Server, intercom: IntercomHandler
) -> None:
    """A device that restarts can close the WebSocket before it is asked anything."""
    with (
        patch.object(
            ClientWebSocketResponse,
            "send_str",
            side_effect=ClientConnectionResetError("Cannot write to closing transport"),
        ),
        patch.object(
            ClientWebSocketResponse,
            "close",
            autospec=True,
            side_effect=ClientWebSocketResponse.close,
        ) as close,
    ):
        with pytest.raises(RequestError, match="Connection error"):
            await intercom.get_supported_events()
        with pytest.raises(RequestError, match="Connection error"):
            async with intercom.subscribe_websocket():
                pass
    assert close.await_count == 2


async def test_no_connection(axis_device: AxisDevice, unused_tcp_port: int) -> None:
    """A device that is off is a failed request."""
    bind_device_port(axis_device, unused_tcp_port)
    with pytest.raises(RequestError):
        await axis_device.vapix.intercom.get_supported_events()
