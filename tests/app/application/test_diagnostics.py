"""Test counting the HTTP requests application operations send to devices."""

import asyncio
from unittest.mock import patch

from aiohttp import web
import pytest

from app.application import operations
from app.application.diagnostics import count_device_requests, request_trace_configs
from app.application.records import ConnectionSettings, DeviceRecord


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
