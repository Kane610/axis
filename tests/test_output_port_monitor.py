"""Test reporting output changes from devices that send no events for their outputs.

pytest --cov-report term-missing --cov=axis.interfaces.events.output_port_monitor tests/test_output_port_monitor.py
"""

import asyncio
from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock, patch

from aiohttp import web
import pytest

from axis.models.api_discovery import ApiId
from axis.models.events.event import Event, EventOperation, EventTopic
from axis.models.parameters.param_cgi import params_to_dict

from tests.mock_device_binding import bind_device_port

if TYPE_CHECKING:
    from axis.device import AxisDevice

# Settings reported by an AXIS Q7401 with AXIS OS 5.51.7.6 in issue 569.
Q7401_PORTS = """root.IOPort.I0.Configurable=yes
root.IOPort.I0.Direction=input
root.IOPort.I0.Input.Name=Inv Door
root.IOPort.I0.Input.Trig=closed
root.IOPort.I0.Output.Name=Output 1
root.IOPort.I0.Output.Active=closed
root.IOPort.I0.Output.Button=none
root.IOPort.I0.Output.PulseTime=0
root.IOPort.I0.Output.Mode=bistable
root.IOPort.I0.Output.DelayTime=0
root.IOPort.I1.Configurable=yes
root.IOPort.I1.Direction=output
root.IOPort.I1.Input.Name=Fan Status
root.IOPort.I1.Input.Trig=closed
root.IOPort.I1.Output.Name=CabFan Relay
root.IOPort.I1.Output.Active=closed
root.IOPort.I1.Output.Button=actinact
root.IOPort.I1.Output.PulseTime=0
root.IOPort.I1.Output.Mode=bistable
root.IOPort.I1.Output.DelayTime=0
root.IOPort.I2.Configurable=yes
root.IOPort.I2.Direction=input
root.IOPort.I2.Input.Name=HeaterStatus
root.IOPort.I2.Input.Trig=closed
root.IOPort.I2.Output.Name=Output 3
root.IOPort.I2.Output.Active=closed
root.IOPort.I2.Output.Button=none
root.IOPort.I2.Output.PulseTime=0
root.IOPort.I2.Output.Mode=bistable
root.IOPort.I2.Output.DelayTime=0
root.IOPort.I3.Configurable=yes
root.IOPort.I3.Direction=output
root.IOPort.I3.Input.Name=Input 4
root.IOPort.I3.Input.Trig=closed
root.IOPort.I3.Output.Name=Mini Siren
root.IOPort.I3.Output.Active=closed
root.IOPort.I3.Output.Button=actinact
root.IOPort.I3.Output.PulseTime=0
root.IOPort.I3.Output.Mode=bistable
root.IOPort.I3.Output.DelayTime=0
"""

INITIALIZED = EventOperation.INITIALIZED
CHANGED = EventOperation.CHANGED


def part(report: str) -> bytes:
    """Return one multipart section as shown in the VAPIX documentation."""
    return f"--ioboundary\r\nContent-Type: text/plain\r\n\r\n{report}\r\n\r\n".encode()


class PortServer:
    """Act as a device's port.cgi: answer state requests and stream changes."""

    def __init__(self) -> None:
        """Start with both outputs inactive and no connections."""
        self.active = {"2": False, "4": False}
        self.status = 200
        self.require_digest = False
        self.monitor_requests: list[dict[str, str]] = []
        self.stream: asyncio.Queue[bytes | None] = asyncio.Queue()

    async def handle(self, request: web.Request) -> web.StreamResponse:
        """Answer a checkactive request or keep a monitor connection open."""
        if self.require_digest and not request.headers.get(
            "Authorization", ""
        ).startswith("Digest "):
            return web.Response(
                status=401,
                headers={
                    "WWW-Authenticate": 'Digest realm="AXIS", nonce="abc", stale=FALSE'
                },
            )
        if ports := request.query.get("checkactive"):
            return web.Response(
                text="".join(
                    f"port{port}={'active' if self.active[port] else 'inactive'}\r\n"
                    for port in ports.split(",")
                )
            )
        self.monitor_requests.append(dict(request.query))
        response = web.StreamResponse(
            status=self.status,
            headers={"Content-Type": "multipart/x-mixed-replace; boundary=ioboundary"},
        )
        await response.prepare(request)
        while self.status == 200 and (data := await self.stream.get()) is not None:
            await response.write(data)
        return response


class Events:
    """Collect the events a subscriber receives and wait for the next one."""

    def __init__(self, device: AxisDevice) -> None:
        """Subscribe to output port events."""
        self._queue: asyncio.Queue[Event] = asyncio.Queue()
        device.event.subscribe(
            self._queue.put_nowait, topic_filter=EventTopic.PORT_OUTPUT
        )

    async def next(self) -> tuple[str, bool, EventOperation]:
        """Return the next event's port, state, and operation."""
        async with asyncio.timeout(5):
            event = await self._queue.get()
        return event.id, event.is_tripped, event.operation

    def empty(self) -> bool:
        """Return whether all events have been read."""
        return self._queue.empty()


@pytest.fixture
async def port_server(aiohttp_server, axis_device) -> PortServer:
    """Connect the device to a local server that acts as port.cgi."""
    ports = PortServer()
    app = web.Application()
    app.router.add_get("/axis-cgi/io/port.cgi", ports.handle)
    server = await aiohttp_server(app)
    bind_device_port(axis_device, server.port)
    yield ports
    axis_device.stream.output_port_monitor.stop()
    ports.stream.put_nowait(None)


@pytest.fixture
def q7401(axis_device) -> AxisDevice:
    """Return a device with the ports of an AXIS Q7401 and no output events."""
    vapix = axis_device.vapix
    vapix.params.update_items(params_to_dict(Q7401_PORTS)["root"])
    vapix.params.signal_subscribers("IOPort")
    vapix.port_cgi.load_ports()
    vapix.event_instances.initialized = True
    return axis_device


@pytest.fixture
def events(q7401) -> Events:
    """Return the output port events received from the device."""
    return Events(q7401)


async def run_monitor(device: AxisDevice) -> None:
    """Start the monitor and wait until it decides not to continue."""
    monitor = device.stream.output_port_monitor
    monitor.start()
    async with asyncio.timeout(5):
        await monitor._task


async def test_reports_state_and_changes(port_server, q7401, events) -> None:
    """Report every output's state first, and then each change as it happens."""
    port_server.active["4"] = True
    q7401.stream.output_port_monitor.start()

    assert await events.next() == ("1", False, INITIALIZED)
    assert await events.next() == ("3", True, INITIALIZED)
    assert port_server.monitor_requests == [{"monitor": "2,4"}]

    port_server.stream.put_nowait(part("2O:/"))
    assert await events.next() == ("1", True, CHANGED)
    port_server.stream.put_nowait(part("2O:\\"))
    assert await events.next() == ("1", False, CHANGED)


async def test_short_pulse_in_one_message_is_two_events(
    port_server, q7401, events
) -> None:
    """Keep a pulse that is over before the library reads the message."""
    q7401.stream.output_port_monitor.start()
    await events.next()
    await events.next()

    port_server.stream.put_nowait(part("4O:/") + part("4O:\\"))
    assert await events.next() == ("3", True, CHANGED)
    assert await events.next() == ("3", False, CHANGED)


async def test_ignores_what_is_not_a_change(port_server, q7401, events) -> None:
    """Skip keep-alives, unchanged states, inputs, and unknown outputs."""
    q7401.stream.output_port_monitor.start()
    await events.next()
    await events.next()

    for data in (
        b"--ioboundary\r\n\r\n",
        part("2O:L"),
        part("2O:\\"),
        part("2I:/"),
        part("9O:/"),
        part("4O:H"),
    ):
        port_server.stream.put_nowait(data)
    assert await events.next() == ("3", True, CHANGED)
    assert events.empty()


async def test_report_split_between_messages(q7401, events) -> None:
    """Put together a report that arrives in two pieces."""

    async def chunks():
        yield b"--ioboundary\r\n\r\n4"
        yield b"O:"
        yield b"/\r\n"

    response = MagicMock(status=200)
    response.content.iter_any = chunks
    request = MagicMock()
    request.__aenter__.return_value = response
    q7401.vapix.port_cgi.get_active = AsyncMock(return_value={"1": False, "3": False})
    with patch.object(q7401.vapix, "stream_request", return_value=request):
        await q7401.stream.output_port_monitor._listen(["1", "3"])

    assert await events.next() == ("1", False, INITIALIZED)
    assert await events.next() == ("3", False, INITIALIZED)
    assert await events.next() == ("3", True, CHANGED)


@patch("axis.interfaces.events.output_port_monitor.RETRY_TIMER", 0)
async def test_reconnects_and_reports_missed_changes(
    port_server, q7401, events
) -> None:
    """After a lost connection, report only the outputs that changed meanwhile."""
    q7401.stream.output_port_monitor.start()
    await events.next()
    await events.next()

    port_server.active["4"] = True
    port_server.stream.put_nowait(None)

    assert await events.next() == ("3", True, CHANGED)
    assert events.empty()
    assert len(port_server.monitor_requests) == 2


@patch("axis.interfaces.events.output_port_monitor.RETRY_TIMER", 0)
@pytest.mark.parametrize("error", [OSError("No route"), KeyError("bug")])
async def test_continues_after_errors(port_server, q7401, events, error) -> None:
    """Try again after a connection failure or an unexpected error."""
    q7401.vapix.event_instances.initialized = False
    q7401.vapix.event_instances._api_request = AsyncMock(side_effect=[error, {}])

    q7401.stream.output_port_monitor.start()

    assert await events.next() == ("1", False, INITIALIZED)


@pytest.mark.parametrize("status", [401, 403, 404, 405])
async def test_stops_when_the_device_refuses(
    port_server, q7401, events, caplog, status
) -> None:
    """Do not keep asking a device that refuses access or lacks the endpoint."""
    port_server.status = status

    await run_monitor(q7401)

    assert "Cannot monitor output ports" in caplog.text
    assert events.empty()


async def test_skips_devices_that_report_outputs_themselves(port_server, q7401) -> None:
    """Avoid reporting an output twice when the device has its own events for it."""
    events = q7401.vapix.event_instances
    events._items[EventTopic.RELAY.value] = MagicMock()
    await run_monitor(q7401)
    assert port_server.monitor_requests == []


async def test_skips_io_port_management_devices(port_server, q7401) -> None:
    """Leave devices with the newer port API to their own events."""
    q7401.vapix.api_discovery._items[ApiId.IO_PORT_MANAGEMENT] = MagicMock()
    await run_monitor(q7401)
    assert port_server.monitor_requests == []


async def test_skips_devices_without_outputs(port_server, axis_device) -> None:
    """Make no request to a device that has no outputs."""
    await run_monitor(axis_device)
    assert port_server.monitor_requests == []


async def test_skips_when_event_list_is_unavailable(port_server, q7401, caplog) -> None:
    """Say why outputs are not followed when the event list cannot be read."""
    q7401.vapix.event_instances.initialized = False
    with patch.object(type(q7401.vapix.event_instances), "_update", return_value=[]):
        await run_monitor(q7401)
    assert "its list of events is not available" in caplog.text
    assert port_server.monitor_requests == []


async def test_signs_in_with_digest(port_server, q7401, events) -> None:
    """Answer the device's sign-in request before following its outputs."""
    port_server.require_digest = True
    q7401.stream.output_port_monitor.start()
    await events.next()
    await events.next()
    port_server.stream.put_nowait(part("2O:/"))
    assert await events.next() == ("1", True, CHANGED)


async def test_companion_parameter(port_server, q7401, events) -> None:
    """Include the parameter that Companion devices require."""
    q7401.config.is_companion = True
    q7401.stream.output_port_monitor.start()
    await events.next()
    assert port_server.monitor_requests == [{"monitor": "2,4", "Axis-Orig-Sw": "true"}]


@patch("axis.stream_manager.RTSPClient")
async def test_follows_the_event_stream(
    rtsp_client, port_server, q7401, events
) -> None:
    """Start only when turned on, keep one connection, and stop with the stream."""
    rtsp_client.return_value.start = AsyncMock()
    monitor = q7401.stream.output_port_monitor

    q7401.stream.start()
    assert monitor._task is None

    q7401.enable_output_port_events()
    q7401.stream.start()
    task = monitor._task
    await events.next()
    await events.next()
    q7401.stream.start()
    assert monitor._task is task

    q7401.stream.stop()
    await asyncio.wait([task])
    assert task.cancelled()

    q7401.stream.start()
    assert await events.next() == ("1", False, INITIALIZED)
    q7401.stream.stop()
