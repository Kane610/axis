"""Test RTSP session setup, RTP delivery, and teardown behavior.

pytest --cov-report term-missing --cov=axis.rtsp tests/test_rtsp.py
"""

import asyncio
import logging
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, Mock, patch

import pytest

from axis.rtsp import RTP_HEADER_SIZE, RTSPClient, Signal, State

from .conftest import HOST, RTSP_PORT
from .packet_fixtures import (
    RTP_PACKET1_FULL,
    RTP_PACKET2_FRAGMENT1,
    RTP_PACKET2_FRAGMENT2,
)

if TYPE_CHECKING:
    from .conftest import TcpServerProtocol


@pytest.fixture
async def rtsp_client(axis_device, request: pytest.FixtureRequest) -> RTSPClient:
    """Start an RTSP client with a live local RTP endpoint for each test."""
    axis_device.enable_events()
    port = (
        request.getfixturevalue("rtsp_server").port
        if "rtsp_server" in request.fixturenames
        else RTSP_PORT
    )
    with patch("axis.rtsp.RTSP_PORT", port):
        axis_device.stream.start()
    client = axis_device.stream.stream
    rtp_protocol = client.rtp.client
    start_tasks = tuple(axis_device.stream.background_tasks)
    endpoint_started = asyncio.Event()
    connection_lost = asyncio.Event()
    original_connection_made = rtp_protocol.connection_made
    original_connection_lost = rtp_protocol.connection_lost

    def _on_connection_made(transport) -> None:
        original_connection_made(transport)
        endpoint_started.set()

    def _on_connection_lost(error: Exception | None) -> None:
        original_connection_lost(error)
        connection_lost.set()

    rtp_protocol.connection_made = _on_connection_made
    rtp_protocol.connection_lost = _on_connection_lost
    await endpoint_started.wait()
    rtp_transport = rtp_protocol.transport
    yield client
    axis_device.stream.stop()
    if rtp_transport is not None:
        rtp_transport.close()
    if start_tasks:
        await asyncio.gather(*start_tasks, return_exceptions=True)
    if rtp_transport is not None:
        await connection_lost.wait()


EVENT_URL = "rtsp://127.0.0.1/axis-media/media.amp?video=0&audio=0&event=on"
CONTROL_URL = "rtsp://127.0.0.1/axis-media/media.amp/stream=0?video=0&audio=0&event=on"
NONCE = "0000eb57Y1462133062b37999f0cd530f02755fa37b8df1"
DATE = "Sat, 12 Dec 2020 10:44:25 GMT"
SESSION_ID = "ghLlkf_I9pCBP24t"
RTP_INFO = f"url={CONTROL_URL};seq=13114;rtptime=3803548519"
SERVER_METHODS = [
    "OPTIONS",
    "DESCRIBE",
    "ANNOUNCE",
    "GET_PARAMETER",
    "PAUSE",
    "PLAY",
    "RECORD",
    "SETUP",
    "SET_PARAMETER",
    "TEARDOWN",
]
SDP = [
    "v=0",
    "o=- 18302136002250915122 1 IN IP4 host",
    "s=Session streamed with GStreamer",
    "i=rtsp-server",
    "t=0 0",
    "a=tool:GStreamer",
    "a=type:broadcast",
    "a=range:npt=now-",
    f"a=control:{EVENT_URL}",
    "m=application 0 RTP/AVP 98",
    "c=IN IP4 0.0.0.0",
    "a=rtpmap:98 vnd.onvif.metadata/90000",
    "a=ts-refclk:local",
    "a=mediaclk:sender",
    f"a=control:{CONTROL_URL}",
]

OPTIONS_RESPONSE = (
    "RTSP/1.0 200 OK\r\n"
    "CSeq: 0\r\n"
    f"Public: {', '.join(SERVER_METHODS)}\r\n"
    "Server: GStreamer RTSP server\r\n"
    f"Date: {DATE}\r\n\r\n"
)
DESCRIBE_DENIED_RESPONSE = (
    "RTSP/1.0 401 Unauthorized\r\n"
    "CSeq: 1\r\n"
    f'WWW-Authenticate: Digest realm="AXIS_ACCC8E012345", nonce="{NONCE}", stale=FALSE\r\n'
    "Server: GStreamer RTSP server\r\n "
    f"Date: {DATE}\r\n\r\n"
)
DESCRIBE_RESPONSE = (
    "RTSP/1.0 200 OK\r\n"
    "CSeq: 1\r\n"
    "Content-Type: application/sdp\r\n"
    "Content-Base: rtsp://127.0.0.1/axis-media/media.amp/\r\n"
    "Server: GStreamer RTSP server\r\n"
    f"Date: {DATE}\r\n"
    "Content-Length: 435\r\n\r\n" + "".join(f"{line}\r\n" for line in SDP)
)
PLAY_RESPONSE = (
    "RTSP/1.0 200 OK\r\n"
    "CSeq: 3\r\n"
    f"RTP-Info: {RTP_INFO}\r\n"
    "Range: npt=now-\r\n"
    "Server: GStreamer RTSP server\r\n"
    f"Session: {SESSION_ID};timeout=60\r\n"
    f"Date: {DATE}\r\n\r\n"
)

# What the client knows about the session after each response from the device.
# Each step lists only what that response changed.
NEW_SESSION = {
    "sequence": 0,
    "_basic_auth": None,
    "rtsp_version": None,
    "status_code": None,
    "status_text": None,
    "sequence_ack": None,
    "date": None,
    "methods_ack": None,
    "basic": False,
    "digest": False,
    "realm": None,
    "nonce": None,
    "stale": None,
    "content_type": None,
    "content_base": None,
    "content_length": None,
    "session_id": None,
    "session_timeout": 0,
    "transport_ack": None,
    "range": None,
    "rtp_info": None,
    "sdp": None,
    "control_url": None,
}
AFTER_OPTIONS = NEW_SESSION | {
    "sequence": 1,
    "rtsp_version": 1.0,
    "status_code": 200,
    "status_text": "OK",
    "sequence_ack": 0,
    "date": DATE,
    "methods_ack": SERVER_METHODS,
}
AFTER_DENIED = AFTER_OPTIONS | {
    "status_code": 401,
    "status_text": "Unauthorized",
    "sequence_ack": 1,
    "digest": True,
    "realm": "AXIS_ACCC8E012345",
    "nonce": NONCE,
    "stale": False,
}
AFTER_DESCRIBE = AFTER_DENIED | {
    "sequence": 2,
    "status_code": 200,
    "status_text": "OK",
    "content_type": "application/sdp",
    "content_base": "rtsp://127.0.0.1/axis-media/media.amp/",
    "content_length": 435,
    "sdp": SDP,
    "control_url": CONTROL_URL,
}


def _transport(client: RTSPClient) -> str:
    """Return the transport a device confirms for the client's receiving ports."""
    return (
        f"RTP/AVP;unicast;client_port={client.rtp.port}-{client.rtp.rtcp_port};"
        'server_port=50000-50001;ssrc=315460DA;mode="PLAY"'
    )


def _setup_response(client: RTSPClient) -> str:
    return (
        "RTSP/1.0 200 OK\r\n"
        "CSeq: 2\r\n"
        f"Transport: {_transport(client)}\r\n"
        "Server: GStreamer RTSP server\r\n"
        f"Session: {SESSION_ID};timeout=60\r\n"
        f"Date: {DATE}\r\n\r\n"
    )


def _after_setup(client: RTSPClient) -> dict[str, object]:
    return AFTER_DESCRIBE | {
        "sequence": 3,
        "sequence_ack": 2,
        "session_id": SESSION_ID,
        "session_timeout": 60,
        "transport_ack": _transport(client),
    }


def _session_state(client: RTSPClient) -> dict[str, object]:
    return {name: getattr(client.session, name) for name in NEW_SESSION}


def _digest(url: str, response: str) -> str:
    """Return the sign-in header expected for one request."""
    return (
        'Authorization: Digest username="root", realm="AXIS_ACCC8E012345", '
        f'algorithm="MD5", nonce="{NONCE}", uri="{url}", response="{response}"\r\n'
    )


async def _next_request(server: TcpServerProtocol) -> str:
    """Wait for the client's next request and return it."""
    async with asyncio.timeout(5):
        await server.next_request_received.wait()
    return server.last_request


async def _exchange(server: TcpServerProtocol, *responses: str) -> str:
    """Answer the client's requests in turn and return the request that follows."""
    request = await _next_request(server)
    for response in responses:
        server.send_response(response)
        request = await _next_request(server)
    return request


async def _next_signal(signals: asyncio.Queue[Signal]) -> Signal:
    async with asyncio.timeout(5):
        return await signals.get()


@pytest.fixture
def signals(rtsp_client) -> asyncio.Queue[Signal]:
    """Collect the signals the client sends to its owner."""
    queue: asyncio.Queue[Signal] = asyncio.Queue()
    rtsp_client.callback = rtsp_client.rtp.client.callback = queue.put_nowait
    return queue


@pytest.fixture
async def playing_client(rtsp_server, rtsp_client, signals) -> RTSPClient:
    """Return a client that has completed the connection and is receiving events."""
    await _exchange(
        rtsp_server,
        OPTIONS_RESPONSE,
        DESCRIBE_DENIED_RESPONSE,
        DESCRIBE_RESPONSE,
        _setup_response(rtsp_client),
    )
    rtsp_server.send_response(PLAY_RESPONSE)
    assert await _next_signal(signals) == Signal.PLAYING
    return rtsp_client


async def test_connect_asks_for_supported_methods(rtsp_server, rtsp_client):
    """A new connection starts by asking which methods the device supports."""
    request = await _exchange(rtsp_server)

    assert request == (
        f"OPTIONS {EVENT_URL} RTSP/1.0\r\nCSeq: 0\r\nUser-Agent: HASS Axis\r\n\r\n"
    )
    assert rtsp_client.time_out_handle
    session = rtsp_client.session
    assert session.url == EVENT_URL
    assert session.host == HOST
    assert session.port == rtsp_server.port
    assert session.username == "root"
    assert session.password == "pass"
    assert session.user_agent == "HASS Axis"
    assert session.rtp_port == rtsp_client.rtp.port
    assert session.rtcp_port == rtsp_client.rtp.rtcp_port
    assert session.methods == [
        "OPTIONS",
        "DESCRIBE",
        "SETUP",
        "PLAY",
        "KEEP-ALIVE",
        "TEARDOWN",
    ]
    assert _session_state(rtsp_client) == NEW_SESSION


async def test_supported_methods_are_followed_by_describe(rtsp_server, rtsp_client):
    """Once the device lists its methods, ask what it can stream."""
    request = await _exchange(rtsp_server, OPTIONS_RESPONSE)

    assert request == (
        f"DESCRIBE {EVENT_URL} RTSP/1.0\r\n"
        "CSeq: 1\r\n"
        "User-Agent: HASS Axis\r\n"
        "Accept: application/sdp\r\n\r\n"
    )
    assert _session_state(rtsp_client) == AFTER_OPTIONS


async def test_denied_describe_is_repeated_with_sign_in(rtsp_server, rtsp_client):
    """When the device requires sign-in, repeat the same request with credentials."""
    request = await _exchange(rtsp_server, OPTIONS_RESPONSE, DESCRIBE_DENIED_RESPONSE)

    assert request == (
        f"DESCRIBE {EVENT_URL} RTSP/1.0\r\n"
        "CSeq: 1\r\n"
        f"{_digest(EVENT_URL, '909e6c215f6b0f350147a81ae3980018')}"
        "User-Agent: HASS Axis\r\n"
        "Accept: application/sdp\r\n\r\n"
    )
    assert _session_state(rtsp_client) == AFTER_DENIED


async def test_described_stream_is_set_up(rtsp_server, rtsp_client):
    """Set up the described stream with the ports the client receives data on."""
    request = await _exchange(
        rtsp_server, OPTIONS_RESPONSE, DESCRIBE_DENIED_RESPONSE, DESCRIBE_RESPONSE
    )

    rtp = rtsp_client.rtp
    assert request == (
        f"SETUP {CONTROL_URL} RTSP/1.0\r\n"
        "CSeq: 2\r\n"
        f"{_digest(CONTROL_URL, '845ea71a18840400eb40eb7bd1490747')}"
        "User-Agent: HASS Axis\r\n"
        f"Transport: RTP/AVP;unicast;client_port={rtp.port}-{rtp.rtcp_port}\r\n\r\n"
    )
    assert _session_state(rtsp_client) == AFTER_DESCRIBE


async def test_set_up_stream_is_started(rtsp_server, rtsp_client):
    """Start the stream with the session ID the device assigned."""
    request = await _exchange(
        rtsp_server,
        OPTIONS_RESPONSE,
        DESCRIBE_DENIED_RESPONSE,
        DESCRIBE_RESPONSE,
        _setup_response(rtsp_client),
    )

    assert request == (
        f"PLAY {EVENT_URL} RTSP/1.0\r\n"
        "CSeq: 3\r\n"
        f"{_digest(EVENT_URL, '1c882325f7733b0d48d177ee8a0e6b2a')}"
        "User-Agent: HASS Axis\r\n"
        f"Session: {SESSION_ID}\r\n\r\n"
    )
    assert _session_state(rtsp_client) == _after_setup(rtsp_client)


async def test_started_stream_schedules_keep_alive(playing_client):
    """A started stream stops waiting for a response and plans the next keep-alive."""
    assert playing_client.keep_alive_handle
    assert playing_client.time_out_handle.cancelled()
    assert _session_state(playing_client) == _after_setup(playing_client) | {
        "sequence": 4,
        "sequence_ack": 3,
        "range": "npt=now-",
        "rtp_info": RTP_INFO,
    }


async def test_playing_client_receives_rtp_data(playing_client, signals):
    """Event data sent to the client's UDP port is made available to its owner."""
    loop = asyncio.get_running_loop()
    transport, _ = await loop.create_datagram_endpoint(
        asyncio.DatagramProtocol, remote_addr=(HOST, playing_client.rtp.port)
    )
    try:
        transport.sendto(RTP_PACKET1_FULL)
        assert await _next_signal(signals) == Signal.DATA
    finally:
        transport.close()
    assert playing_client.data == RTP_PACKET1_FULL[RTP_HEADER_SIZE:]


async def test_keep_alive_updates_session_timeout(rtsp_server, playing_client, signals):
    """Keep-alive sends OPTIONS and uses the timeout from the device's answer."""
    playing_client.keep_alive()

    assert not playing_client.time_out_handle.cancelled()
    assert await _next_request(rtsp_server) == (
        f"OPTIONS {EVENT_URL} RTSP/1.0\r\n"
        "CSeq: 4\r\n"
        "User-Agent: HASS Axis\r\n"
        f"Session: {SESSION_ID}\r\n\r\n"
    )

    rtsp_server.send_response(
        "RTSP/1.0 200 OK\r\n"
        "CSeq: 4\r\n"
        f"Public: {', '.join(SERVER_METHODS)}\r\n"
        "Server: GStreamer RTSP server\r\n"
        f"Session: {SESSION_ID};timeout=30\r\n"
        f"Date: {DATE}\r\n\r\n"
    )
    assert await _next_signal(signals) == Signal.PLAYING
    assert playing_client.session.session_id == SESSION_ID
    assert playing_client.session.session_timeout == 30

    playing_client.keep_alive()
    assert await _next_request(rtsp_server) == (
        f"OPTIONS {EVENT_URL} RTSP/1.0\r\n"
        "CSeq: 5\r\n"
        "User-Agent: HASS Axis\r\n"
        f"Session: {SESSION_ID}\r\n\r\n"
    )


async def test_lost_session_reports_failure(rtsp_server, playing_client, signals):
    """When the device no longer knows the session, report one failure and stop."""
    playing_client.keep_alive()
    await _next_request(rtsp_server)
    rtsp_server.send_response(
        "RTSP/1.0 454 Session Not Found\r\n"
        "CSeq: 4\r\n"
        "Server: GStreamer RTSP server\r\n\r\n"
    )

    assert await _next_signal(signals) == Signal.FAILED
    assert signals.empty()
    assert playing_client.session.session_id == SESSION_ID
    assert playing_client.keep_alive_handle.cancelled()
    assert playing_client.time_out_handle.cancelled()


async def test_stop_ends_the_session_on_the_device(rtsp_server, playing_client):
    """Stopping cancels both timers and tells the device to end the session."""
    playing_client.stop()

    assert playing_client.keep_alive_handle.cancelled()
    assert playing_client.time_out_handle.cancelled()
    assert await _next_request(rtsp_server) == (
        f"TEARDOWN {EVENT_URL} RTSP/1.0\r\n"
        "CSeq: 4\r\n"
        f"{_digest(EVENT_URL, '2417a81b93d5ae64926d226e18a5ab99')}"
        "User-Agent: HASS Axis\r\n"
        f"Session: {SESSION_ID}\r\n\r\n"
    )


def test_rtsp_client_time_out(rtsp_client, caplog):
    """Verify RTSP client time out method."""
    with (
        patch.object(rtsp_client, "stop") as mock_rtsp_client_stop,
        patch.object(rtsp_client, "callback") as mock_rtsp_client_callback,
    ):
        rtsp_client.time_out()
        assert f"Response timed out {HOST}" in caplog.text
        mock_rtsp_client_stop.assert_called()
        mock_rtsp_client_callback.assert_called_with(Signal.FAILED)


def test_rtsp_client_stop_without_session_skips_teardown(rtsp_client):
    """Close the connection without sending TEARDOWN before SETUP succeeds."""
    rtsp_client.transport = Mock()

    rtsp_client.stop()

    rtsp_client.transport.write.assert_not_called()
    rtsp_client.transport.close.assert_called_once()


async def test_rtsp_client_start_cancellation_stops_rtp(rtsp_client):
    """Close the RTP endpoint when connection setup is cancelled."""
    with (
        patch.object(rtsp_client.rtp, "start", new_callable=AsyncMock),
        patch.object(
            rtsp_client.loop,
            "create_connection",
            new_callable=AsyncMock,
            side_effect=asyncio.CancelledError,
        ),
        patch.object(rtsp_client.rtp, "stop") as mock_rtp_stop,
        pytest.raises(asyncio.CancelledError),
    ):
        await rtsp_client.start()

    mock_rtp_stop.assert_called_once()


@pytest.mark.parametrize(
    "response",
    [
        "RTSP/1.0 403 Forbidden\r\nCSeq: 2\r\n\r\n",
        (
            "RTSP/1.0 401 Unauthorized\r\nCSeq: 2\r\n"
            'WWW-Authenticate: Digest realm="axis", nonce="nonce", stale=FALSE\r\n\r\n'
        ),
    ],
)
def test_rtsp_client_rejected_startup_response_fails(rtsp_client, response):
    """Stop startup after a rejected request instead of retrying it forever."""
    rtsp_client.session.sequence = 2
    rtsp_client.session.digest = True
    rtsp_client.time_out_handle = Mock()
    rtsp_client.transport = Mock()

    with (
        patch.object(rtsp_client, "stop") as mock_stop,
        patch.object(rtsp_client, "callback") as mock_callback,
    ):
        rtsp_client.data_received(response.encode())

    mock_stop.assert_called_once()
    mock_callback.assert_called_once_with(Signal.FAILED)
    rtsp_client.transport.write.assert_not_called()


@pytest.mark.parametrize("content_length", ["invalid", "-1"])
def test_rtsp_client_invalid_content_length_fails(rtsp_client, content_length):
    """Reject invalid RTSP body lengths instead of buffering indefinitely."""
    rtsp_client.time_out_handle = Mock()
    response = (f"RTSP/1.0 200 OK\r\nContent-Length: {content_length}\r\n\r\n").encode()

    with (
        patch.object(rtsp_client, "stop") as mock_stop,
        patch.object(rtsp_client, "callback") as mock_callback,
    ):
        rtsp_client.data_received(response)

    mock_stop.assert_called_once()
    mock_callback.assert_called_once_with(Signal.FAILED)


def test_rtsp_client_buffers_partial_sdp_response(rtsp_client):
    """Wait for the declared SDP body before advancing the RTSP sequence."""
    control_url = "rtsp://127.0.0.1/stream=0"
    body = f"v=0\r\nm=application 0 RTP/AVP 98\r\na=control:{control_url}\r\n"
    response = (
        "RTSP/1.0 200 OK\r\n"
        "CSeq: 1\r\n"
        "Content-Type: application/sdp\r\n"
        f"Content-Length: {len(body)}\r\n\r\n"
        f"{body}"
    ).encode()
    split_at = response.index(b"\r\n\r\n") + 8
    rtsp_client.session.sequence = 1
    rtsp_client.transport = Mock()
    rtsp_client.time_out_handle = Mock()

    rtsp_client.data_received(response[:split_at])

    rtsp_client.transport.write.assert_not_called()
    rtsp_client.time_out_handle.cancel.assert_not_called()

    rtsp_client.data_received(response[split_at:])

    assert rtsp_client.session.control_url == control_url
    assert rtsp_client.session.sequence == 2
    assert rtsp_client.transport.write.call_count == 1
    assert rtsp_client.transport.write.call_args.args[0].startswith(
        f"SETUP {control_url} RTSP/1.0".encode()
    )


def test_rtsp_client_connection_lost(rtsp_client, caplog):
    """Verify RTSP client connection lost method."""
    with caplog.at_level(logging.DEBUG):
        rtsp_client.connection_lost("exc")
    assert "RTSP session lost connection" in caplog.text


async def test_rtsp_client_server_sends_stop(rtsp_server, rtsp_client):
    """Verify behavior when session sequence is 5 and server sends unsupported response."""
    await rtsp_server.next_request_received.wait()
    rtsp_client.session.sequence = 5
    stop_called = asyncio.Event()
    original_stop = rtsp_client.stop

    def _stop_and_signal() -> None:
        original_stop()
        stop_called.set()

    rtsp_client.stop = _stop_and_signal
    rtsp_server.send_response("RTSP/1.0 200 OK\r\nCSeq: 0\r\n\r\n")
    await stop_called.wait()
    assert rtsp_client.keep_alive_handle is None
    assert rtsp_client.time_out_handle.cancelled()


def test_rtp_client(rtsp_client, caplog):
    """Verify RTP client."""
    rtp_client = rtsp_client.rtp

    mock_transport = Mock()
    rtp_client.client.connection_made(mock_transport)
    assert rtp_client.client.transport == mock_transport

    with caplog.at_level(logging.DEBUG):
        rtp_client.client.connection_lost("exc")
    assert "Stream recepient offline" in caplog.text

    with patch.object(rtp_client.client, "callback") as mock_callback:
        rtp_client.client.datagram_received(
            bytes.fromhex("808000000000000000000000AABBCCDD"), "addr"
        )
        mock_callback.assert_called_with(Signal.DATA)
        assert rtp_client.data == bytes.fromhex("AABBCCDD")

    rtsp_client.stop()
    mock_transport.close.assert_called()


def test_rtsp_client_data_property(rtsp_client):
    """Verify RTSPClient.data delegates to RTP buffered payload."""
    payload = bytes.fromhex("DEADBEEF")
    rtsp_client.rtp.client.data.append(payload)

    assert rtsp_client.data == payload
    assert rtsp_client.data == b""


@pytest.mark.parametrize(
    ("packets"),
    [([RTP_PACKET1_FULL]), ([RTP_PACKET2_FRAGMENT1, RTP_PACKET2_FRAGMENT2])],
)
def test_rtp_fragment(rtsp_client, packets: list[bytes]):
    """Verify RTP fragment handling."""
    rtp_client = rtsp_client.rtp

    with patch.object(rtp_client.client, "callback") as mock_callback:
        payload = b""
        for packet in packets:
            rtp_client.client.datagram_received(packet, "addr")
            payload += packet[RTP_HEADER_SIZE:]
        mock_callback.assert_called_with(Signal.DATA)
        assert rtp_client.data == payload


@pytest.mark.parametrize(
    ("packet", "expected_payload"),
    [
        (
            bytes.fromhex("81800000000000000000000011223344DEADBEEF"),
            bytes.fromhex("DEADBEEF"),
        ),
        (
            bytes.fromhex("908000000000000000000000BEDE000101020304DEADBEEF"),
            bytes.fromhex("DEADBEEF"),
        ),
        (
            bytes.fromhex("A08000000000000000000000DEADBEEF030303"),
            bytes.fromhex("DEADBEEF"),
        ),
    ],
)
def test_rtp_optional_header_fields(rtsp_client, packet, expected_payload):
    """Exclude CSRC, extension, and padding bytes from RTP payloads."""
    with patch.object(rtsp_client.rtp.client, "callback") as mock_callback:
        rtsp_client.rtp.client.datagram_received(packet, "addr")

    mock_callback.assert_called_once_with(Signal.DATA)
    assert rtsp_client.data == expected_payload


@pytest.mark.parametrize(
    "packet",
    [
        b"\x80\x80",
        bytes.fromhex("008000000000000000000000DEADBEEF"),
        bytes.fromhex("83800000000000000000000011223344"),
        bytes.fromhex("908000000000000000000000"),
        bytes.fromhex("908000000000000000000000BEDE0002AABBCCDD"),
        bytes.fromhex("B08000000000000000000000DEADBEEF00"),
        bytes.fromhex("A08000000000000000000000DEADBEEF0A"),
    ],
)
def test_rtp_malformed_header_is_ignored(rtsp_client, packet):
    """Ignore truncated, unsupported-version, and invalid-padding packets."""
    with patch.object(rtsp_client.rtp.client, "callback") as mock_callback:
        rtsp_client.rtp.client.datagram_received(packet, "addr")

    mock_callback.assert_not_called()
    assert rtsp_client.data == b""


def test_methods(rtsp_client):
    """Verify method attributes."""
    method = rtsp_client.method
    rtp_port = rtsp_client.rtp.port
    rtcp_port = rtsp_client.rtp.rtcp_port

    assert method.sequence == "CSeq: 0\r\n"

    assert method.authentication == ""
    with (
        patch.object(method.session, "digest", True),
        patch.object(method.session, "generate_digest", return_value="digest"),
    ):
        assert method.authentication == "Authorization: digest\r\n"

    with (
        patch.object(method.session, "basic", True),
        patch.object(method.session, "generate_basic", return_value="basic"),
    ):
        assert method.authentication == "Authorization: basic\r\n"

    assert method.user_agent == "User-Agent: HASS Axis\r\n"

    assert method.session_id == ""
    with patch.object(method.session, "session_id", "1"):
        assert method.session_id == "Session: 1\r\n"

    assert (
        method.transport
        == f"Transport: RTP/AVP;unicast;client_port={rtp_port}-{rtcp_port}\r\n"
    )


def test_rtsp_debug_log_does_not_expose_authorization(rtsp_client, caplog):
    """Keep authorization data out of RTSP debug logs."""
    rtsp_client.session.basic = True

    with caplog.at_level(logging.DEBUG, logger="axis.rtsp"):
        message = rtsp_client.method.message

    assert "Authorization: Basic cm9vdDpwYXNz" in message
    assert "cm9vdDpwYXNz" not in caplog.text
    assert "Sending RTSP OPTIONS request" in caplog.text


def test_session_state_method(rtsp_client):
    """Verify state method."""
    session = rtsp_client.session

    assert session.sequence == 0
    assert session.method == "OPTIONS"
    assert session.state == State.STARTING

    with patch.object(session, "sequence", 1):
        assert session.method == "DESCRIBE"
        assert session.state == State.STARTING

    with patch.object(session, "sequence", 2):
        assert session.method == "SETUP"
        assert session.state == State.STARTING

    with patch.object(session, "sequence", 3):
        assert session.method == "PLAY"
        assert session.state == State.STARTING

    with patch.object(session, "sequence", 4):
        assert session.method == "KEEP-ALIVE"
        assert session.state == State.PLAYING

    with patch.object(session, "sequence", 5):
        assert session.method == "TEARDOWN"
        assert session.state == State.STOPPED

    with patch.object(session, "sequence", 6), pytest.raises(IndexError):
        _ = session.method

    with patch.object(session, "sequence", 6), pytest.raises(IndexError):
        _ = session.state


def test_session_update_status_codes(rtsp_client):
    """Vertify different status codes."""
    session = rtsp_client.session

    assert session.rtsp_version is None
    assert session.status_code is None
    assert session.status_text is None
    assert session.state == State.STARTING
    assert session.sequence == 0

    session.update("RTSP/1.0 200 OK\r\n")

    assert session.rtsp_version == 1
    assert session.status_code == 200
    assert session.status_text == "OK"
    assert session.state == State.STARTING
    assert session.sequence == 1

    session.update("RTSP/1.0 421 Unauthorized\r\n")

    assert session.rtsp_version == 1
    assert session.status_code == 421
    assert session.status_text == "Unauthorized"
    assert session.state == State.STARTING
    assert session.sequence == 1

    session.update("RTSP/1.0 454 Session Not Found\r\n")

    assert session.rtsp_version == 1
    assert session.status_code == 454
    assert session.status_text == "Session"  # "Session Not Found"
    assert session.state == State.STARTING
    assert session.sequence == 1


def test_session_generate_digest_auth(rtsp_client):
    """Verify generate digest auth method."""
    session = rtsp_client.session
    session.update(
        'WWW-Authenticate: Digest realm="AXIS_ACCC8E012345", nonce="0000eb57Y1462133062b37999f0cd530f02755fa37b8df1", stale=FALSE\r\n'
    )

    assert session.basic is False
    assert session.digest is True
    assert session.realm == "AXIS_ACCC8E012345"
    assert session.nonce == "0000eb57Y1462133062b37999f0cd530f02755fa37b8df1"
    assert session.stale is False

    digest_auth = session.generate_digest()
    assert (
        digest_auth == "Digest "
        'username="root", '
        'realm="AXIS_ACCC8E012345", '
        'algorithm="MD5", '
        'nonce="0000eb57Y1462133062b37999f0cd530f02755fa37b8df1", '
        'uri="rtsp://127.0.0.1/axis-media/media.amp?video=0&audio=0&event=on", '
        'response="359495f9e42106627750e3cd65145f6b"'
    )


def test_session_generate_basic_auth(rtsp_client):
    """Verify generate basic auth method."""
    session = rtsp_client.session
    session.update('WWW-Authenticate: Basic realm="AXIS_ACCC8E012345"\r\n')

    assert session.basic is True
    assert session.digest is False
    assert session.realm == "AXIS_ACCC8E012345"
    assert session.nonce is None
    assert session.stale is None

    basic_auth = session.generate_basic()

    assert basic_auth == "Basic cm9vdDpwYXNz"
    assert basic_auth == session._basic_auth

    with patch("base64.b64encode") as mock_b64encode:
        basic_auth = session.generate_basic()
        mock_b64encode.assert_not_called()
