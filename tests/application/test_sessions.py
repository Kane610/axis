"""Test sharing device connections between reads."""

from dataclasses import replace
from typing import TYPE_CHECKING

from aiohttp import web
import pytest

from axis.application import operations
from axis.application.diagnostics import count_device_requests
from axis.application.errors import OperationError
from axis.application.records import ConnectionSettings, DeviceRecord
from axis.application.sessions import DeviceSessions, shared_session

if TYPE_CHECKING:
    from collections.abc import AsyncGenerator


class FakeDevice:
    """Answer API discovery, recording which connection carried each request."""

    def __init__(self) -> None:
        """Start by answering every request."""
        self.connections: list[object] = []
        self.drop: set[int] = set()

    async def answer(self, request: web.Request) -> web.Response:
        """Answer, or drop the connection for request numbers in ``drop``."""
        self.connections.append(request.transport)
        if len(self.connections) in self.drop:
            assert request.transport is not None
            request.transport.close()
        return web.json_response(
            {
                "apiVersion": "1.0",
                "context": "",
                "method": "getApiList",
                "data": {"apiList": []},
            },
            headers={"Set-Cookie": "session=1"},
        )


@pytest.fixture
def fake() -> FakeDevice:
    """Provide the device's recorded state."""
    return FakeDevice()


@pytest.fixture
async def record(aiohttp_server, fake: FakeDevice) -> DeviceRecord:
    """Serve the fake device on a local port."""
    app = web.Application()
    app.router.add_post("/axis-cgi/apidiscovery.cgi", fake.answer)
    server = await aiohttp_server(app)
    return DeviceRecord(
        serial="SERIAL",
        config=ConnectionSettings(
            host=server.host, port=server.port, username="root", password="secret"
        ),
    )


@pytest.fixture
async def sessions() -> AsyncGenerator[DeviceSessions]:
    """Provide shared sessions and close them after the test."""
    shared = DeviceSessions()
    yield shared
    await shared.close()


async def test_consecutive_reads_share_a_connection(
    record: DeviceRecord, fake: FakeDevice, sessions: DeviceSessions
) -> None:
    """Reads reuse one connection, and each counter sees only its own requests."""
    for _ in range(2):
        with count_device_requests() as count:
            assert await sessions.read(lambda: operations.list_apis(record)) == []
        assert count.requests == 1
    assert len(set(fake.connections)) == 1


async def test_operations_outside_a_read_use_their_own_connection(
    record: DeviceRecord, fake: FakeDevice, sessions: DeviceSessions
) -> None:
    """Writes and CLI operations never run on a shared connection."""
    await sessions.read(lambda: operations.list_apis(record))
    assert shared_session(False) is None
    await operations.list_apis(record)
    assert len(set(fake.connections)) == 2


async def test_certificate_settings_do_not_share_a_session(
    sessions: DeviceSessions,
) -> None:
    """A connection opened without certificate checks never serves a checked read."""
    assert sessions.session(True) is not sessions.session(False)
    assert sessions.session(True) is sessions.session(True)


async def test_shared_sessions_store_no_cookies(
    record: DeviceRecord, sessions: DeviceSessions
) -> None:
    """Cookies from one device login are not kept for later reads."""
    await sessions.read(lambda: operations.list_apis(record))
    assert len(sessions.session(False).cookie_jar) == 0


async def test_dropped_reused_connection_is_read_again(
    record: DeviceRecord, fake: FakeDevice, sessions: DeviceSessions
) -> None:
    """A read that loses a reused connection runs again on a new one."""
    await sessions.read(lambda: operations.list_apis(record))
    fake.drop = {2}
    assert await sessions.read(lambda: operations.list_apis(record)) == []
    assert len(fake.connections) == 3
    assert fake.connections[2] is not fake.connections[0]


async def test_read_that_hides_a_dropped_connection_runs_again(
    record: DeviceRecord, fake: FakeDevice, sessions: DeviceSessions
) -> None:
    """A result built after a dropped connection is replaced by a complete one."""

    async def tolerant() -> str:
        try:
            await operations.list_apis(record)
        except OperationError:
            return "partial"
        return "complete"

    await sessions.read(tolerant)
    fake.drop = {2}
    assert await sessions.read(tolerant) == "complete"


async def test_dropped_new_connection_is_not_retried(
    record: DeviceRecord, fake: FakeDevice, sessions: DeviceSessions
) -> None:
    """Losing a connection that was not reused is reported at once."""
    fake.drop = {1}
    with pytest.raises(OperationError):
        await sessions.read(lambda: operations.list_apis(record))
    assert len(fake.connections) == 1


async def test_unreachable_device_is_not_retried(
    record: DeviceRecord, sessions: DeviceSessions, unused_tcp_port: int
) -> None:
    """A device that refuses connections is tried once."""
    record.config = replace(record.config, port=unused_tcp_port)
    with count_device_requests() as count, pytest.raises(OperationError):
        await sessions.read(lambda: operations.list_apis(record))
    assert count.requests == 1


async def test_close_closes_every_session() -> None:
    """Closing leaves no open session behind."""
    sessions = DeviceSessions()
    opened = [sessions.session(True), sessions.session(False)]
    await sessions.close()
    assert all(session.closed for session in opened)
