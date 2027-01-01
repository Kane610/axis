"""Test counting and recording the HTTP requests operations send to devices."""

import asyncio
from dataclasses import replace
from unittest.mock import patch

from aiohttp import (
    ClientConnectionError,
    ClientSession,
    DigestAuthMiddleware,
    web,
)
import pytest

from app.application import operations
from app.application.diagnostics import (
    MAX_BODY,
    DeviceRequest,
    RequestLog,
    count_device_requests,
    device_address,
    device_request_trace,
    record_device_requests,
    request_trace_configs,
)
from app.application.records import ConnectionSettings, DeviceRecord
from app.application.sessions import DeviceSessions


@pytest.fixture
async def record(aiohttp_server) -> DeviceRecord:
    """Serve a device root that answers HEAD requests on a local port."""

    async def answer(_request: web.Request) -> web.Response:
        return web.Response()

    app = web.Application()
    app.router.add_route("HEAD", "/", answer)
    server = await aiohttp_server(app)
    return DeviceRecord(
        serial="SERIAL",
        config=ConnectionSettings(
            host=server.host, port=server.port, username="root", password="secret"
        ),
    )


async def test_counts_requests_of_operations_inside_the_block(
    record: DeviceRecord,
) -> None:
    """Each request a device session starts adds one, across operations and tasks."""
    with count_device_requests() as count:
        await operations.probe_device(record)
        await asyncio.create_task(operations.probe_device(record))
    assert count.requests == 2


async def test_sessions_are_untraced_without_a_counter(record: DeviceRecord) -> None:
    """Outside a counting block, sessions are created exactly as before."""
    assert request_trace_configs() == []
    with patch.object(
        operations.connection,
        "ClientSession",
        wraps=operations.connection.ClientSession,
    ) as session:
        await operations.probe_device(record)
    assert session.call_args.kwargs["trace_configs"] is None


async def test_counters_do_not_leak_between_tasks(record: DeviceRecord) -> None:
    """Concurrent counting blocks each see only their own requests."""

    async def counted(probes: int) -> int:
        with count_device_requests() as count:
            for _ in range(probes):
                await operations.probe_device(record)
        return count.requests

    assert await asyncio.gather(counted(1), counted(3)) == [1, 3]
    assert request_trace_configs() == []


@pytest.fixture
async def device(aiohttp_server):
    """Serve a device that answers any path and method."""

    async def answer(request: web.Request) -> web.Response:
        await request.read()
        status = 503 if request.path == "/busy" else 200
        return web.Response(text="ok", status=status)

    app = web.Application()
    app.router.add_route("*", "/{tail:.*}", answer)
    return await aiohttp_server(app)


async def send(server, method: str, path: str, **kwargs: object) -> None:
    """Send one request through a traced session."""
    async with (
        ClientSession(trace_configs=[device_request_trace()]) as session,
        session.request(method, server.make_url(path), **kwargs) as response,
    ):
        await response.read()


async def test_records_requests_with_credentials_hidden(device) -> None:
    """Keep method, path, body, status and timing, but never credentials."""
    log = RequestLog()
    with record_device_requests(log):
        await send(
            device, "GET", "/axis-cgi/pwdgrp.cgi?action=update&user=a&pwd=s3cret"
        )
        await send(device, "GET", "/link?to=http://b/%3Fpwd%3Ds3cret&x=1")
        await send(
            device,
            "POST",
            "/axis-cgi/apidiscovery.cgi",
            json={"method": "getApiList", "params": {"Password": "s3cret", "x": [1]}},
        )
        await send(device, "POST", "/form", data={"pwd": "s3cret", "user": "a"})
        await send(device, "POST", "/upload", data=b"\x00\x01binary")
        await send(
            device, "POST", "/text", data="Authorization: Basic cm9vdDpzM2NyZXQ="
        )
        await send(device, "POST", "/notjson", data="plain text")
        await send(device, "GET", "/busy")
    entries = log.read(device_address(device.host, device.port))
    assert "s3cret" not in str([entry.public() for entry in entries])
    query, link, body, form, binary, text, plain, busy = entries
    assert query.method == "GET"
    assert query.path == "/axis-cgi/pwdgrp.cgi?action=update&user=a&pwd=[redacted]"
    assert query.body == ""
    assert query.status == 200
    assert query.error == ""
    assert query.response_bytes == 2
    assert query.duration_ms >= 0
    assert query.started_at > 0
    assert link.path == "/link?to=http://b/?pwd=[redacted]&x=1"
    assert body.body == (
        '{"method":"getApiList","params":{"Password":"[redacted]","x":[1]}}'
    )
    assert form.body == "pwd=[redacted]&user=a"
    assert binary.body == "<8 bytes>"
    assert text.body == "Authorization: Basic [redacted]"
    assert plain.body == "plain text"
    assert busy.status == 503
    assert query.response == "ok"


PARAMS = "root.Brand.ProdNbr=M1075-L\nroot.Network.Eap.Password=s3cret\n"
XML = (
    '<?xml version="1.0"?><Users><User name="a" Password="s3cret">'
    "<tt:Token>s3cret</tt:Token><Role>admin</Role></User></Users>"
)


@pytest.fixture
async def replies(aiohttp_server):
    """Serve a device whose replies hold credentials in different shapes."""

    async def answer(request: web.Request) -> web.Response:
        if request.path == "/json":
            return web.json_response({"data": {"password": "s3cret", "id": 1}})
        if request.path == "/params":
            return web.Response(text=PARAMS)
        if request.path == "/long-params":
            return web.Response(text=PARAMS + "root.A.B=1\n" * 300)
        if request.path == "/chunked":
            response = web.StreamResponse()
            await response.prepare(request)
            await response.write(PARAMS.encode())
            await response.write_eof()
            return response
        if request.path == "/image":
            return web.Response(body=b"\xff\xd8\x00" * 10)
        return web.Response(text=XML, content_type="text/xml")

    app = web.Application()
    app.router.add_get("/{tail:.*}", answer)
    return await aiohttp_server(app)


async def test_records_responses_with_credentials_hidden(replies) -> None:
    """Keep the body an operation read, redacted like request bodies."""
    log = RequestLog()
    with record_device_requests(log):
        for path in ("/json", "/params", "/xml", "/chunked", "/image"):
            await send(replies, "GET", path)
        async with (
            ClientSession(trace_configs=[device_request_trace()]) as session,
            session.get(replies.make_url("/unread")),
        ):
            pass
        await send(replies, "GET", "/long-params")
    entries = log.read(device_address(replies.host, replies.port))
    assert "s3cret" not in str([entry.public() for entry in entries])
    reply, params, xml, chunked, image, unread, long_params = entries
    assert reply.response == '{"data":{"password":"[redacted]","id":1}}'
    assert params.response == (
        "root.Brand.ProdNbr=M1075-L\nroot.Network.Eap.Password=[redacted]\n"
    )
    assert xml.response == (
        '<?xml version="1.0"?><Users><User name="a" Password="[redacted]">'
        "<tt:Token>[redacted]</tt:Token><Role>admin</Role></User></Users>"
    )
    assert chunked.response == params.response
    assert chunked.response_bytes == len(PARAMS)
    assert image.response == "<30 bytes>"
    assert unread.response == ""
    # A cut reply is still redacted line by line.
    assert long_params.response.startswith(params.response)
    assert long_params.response.endswith(f"… ({300 * 11 + len(PARAMS)} bytes)")


async def test_records_only_the_attempt_that_was_answered(aiohttp_server) -> None:
    """Digest login sends the body twice; the log shows it once, and redacted."""

    async def answer(request: web.Request) -> web.Response:
        await request.read()
        if "Authorization" in request.headers:
            return web.json_response({})
        challenge = 'Digest realm="AXIS", nonce="abc", qop="auth"'
        return web.Response(status=401, headers={"WWW-Authenticate": challenge})

    app = web.Application()
    app.router.add_post("/", answer)
    server = await aiohttp_server(app)
    log = RequestLog()
    with record_device_requests(log):
        await send(
            server,
            "POST",
            "/",
            data=b'{"method": "set", "password": "s3cret"}',
            middlewares=(DigestAuthMiddleware("root", "s3cret"),),
        )
    (entry,) = log.read(device_address(server.host, server.port))
    assert entry.status == 200
    assert entry.body == '{"method":"set","password":"[redacted]"}'


async def test_a_redirect_keeps_the_body_that_was_sent(aiohttp_server) -> None:
    """A redirected POST goes on as a GET without a body; the log keeps its own."""

    async def move(request: web.Request) -> web.Response:
        await request.read()
        return web.Response(status=302, headers={"Location": "/new"})

    async def answer(_request: web.Request) -> web.Response:
        return web.Response()

    app = web.Application()
    app.router.add_post("/", move)
    app.router.add_get("/new", answer)
    server = await aiohttp_server(app)
    log = RequestLog()
    with record_device_requests(log):
        await send(server, "POST", "/", data=b'{"method":"get"}')
    (entry,) = log.read(device_address(server.host, server.port))
    assert (entry.method, entry.path, entry.status) == ("POST", "/", 200)
    assert entry.body == '{"method":"get"}'


async def test_long_bodies_hide_credentials_before_the_cut(device) -> None:
    """A cut JSON body cannot be parsed, but its secrets are hidden all the same."""
    log = RequestLog()
    body = '{"password": "s3cret", "list": [' + "1, " * MAX_BODY
    with record_device_requests(log):
        await send(device, "POST", "/", data=body.encode())
    (entry,) = log.read(device_address(device.host, device.port))
    assert entry.body.startswith('{"password": "[redacted]", "list": [1, 1, ')
    assert entry.body.endswith(f"… ({len(body)} bytes)")


async def test_long_bodies_are_cut_without_breaking_characters(device) -> None:
    """Show the start of a long text body and its size."""
    log = RequestLog()
    long_text = "å" * MAX_BODY
    with record_device_requests(log):
        await send(device, "POST", "/long", data=long_text.encode())
        await send(device, "POST", "/long-binary", data=b"\xff" * (MAX_BODY + 10))
    text, binary = log.read(device_address(device.host, device.port))
    size = len(long_text.encode())
    assert text.body.endswith(f"… ({size} bytes)")
    assert text.body.startswith("å" * 100)
    assert binary.body == f"<{MAX_BODY + 10} bytes>"


async def test_failed_requests_name_the_error(unused_tcp_port: int) -> None:
    """A request that gets no reply records the failure's type and no status."""
    log = RequestLog()
    with record_device_requests(log), pytest.raises(ClientConnectionError):
        async with (
            ClientSession(trace_configs=[device_request_trace()]) as session,
            session.get(f"http://127.0.0.1:{unused_tcp_port}/x"),
        ):
            pass
    (entry,) = log.read(device_address("127.0.0.1", unused_tcp_port))
    assert entry.status is None
    assert entry.error == "ClientConnectorError"


async def test_log_keeps_the_latest_requests_per_address() -> None:
    """Drop the oldest entries beyond the limit and clear one address at a time."""
    log = RequestLog(limit=2)
    entry = DeviceRequest(0, "GET", "/", "", 200, "", 1, None)
    for path in ("/1", "/2", "/3"):
        log.add("a:80", replace(entry, path=path))
    log.add("b:80", entry)
    assert [item.path for item in log.read("a:80")] == ["/2", "/3"]
    # Requests sent side by side finish in any order.
    log.add("c:80", replace(entry, path="/second", started_at=2))
    log.add("c:80", replace(entry, path="/first", started_at=1))
    assert [item.path for item in log.read("c:80")] == ["/first", "/second"]
    log.clear("a:80")
    log.clear("missing:1")
    assert log.read("a:80") == []
    assert log.read("b:80") == [entry]
    assert device_address("[FE80::1]", 443) == "fe80::1:443"
    assert device_address("Camera.local", None) == "camera.local:"


async def test_operations_record_in_own_and_shared_sessions(
    record: DeviceRecord,
) -> None:
    """Operations report requests while a log is active, also in shared reads."""
    log = RequestLog()
    address = device_address(record.config.host, record.config.port)
    assert request_trace_configs() == []
    with record_device_requests(log):
        assert len(request_trace_configs()) == 1
        await operations.probe_device(record)
        sessions = DeviceSessions()
        try:
            await sessions.read(lambda: operations.probe_device(record))
        finally:
            await sessions.close()
    assert [entry.method for entry in log.read(address)] == ["HEAD", "HEAD"]
    await operations.probe_device(record)
    assert len(log.read(address)) == 2


async def test_untraced_requests_are_ignored(device) -> None:
    """A traced session outside a recording block counts nothing and records nothing."""
    log = RequestLog()
    with count_device_requests() as count:
        await send(device, "POST", "/x", data="body")
    assert count.requests == 1
    assert log.read(device_address(device.host, device.port)) == []
