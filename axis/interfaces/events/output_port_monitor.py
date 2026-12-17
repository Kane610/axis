"""Report output port changes from devices that do not send events for their outputs.

Older devices can report port changes through the monitor argument of the VAPIX
I/O port API (io/port.cgi). The connection stays open and the device writes to it
each time a port changes:
https://developer.axis.com/vapix/network-video/input-and-outputs/
"""

import asyncio
import logging
import re
from typing import TYPE_CHECKING

import aiohttp

from ...errors import (
    AxisException,
    Forbidden,
    MethodNotAllowed,
    PathNotFound,
    Unauthorized,
    raise_error,
)
from ...models.events.event import (
    EVENT_OPERATION,
    EVENT_SOURCE,
    EVENT_SOURCE_IDX,
    EVENT_TOPIC,
    EVENT_TYPE,
    EVENT_VALUE,
    EVENT_VALUES,
    EventOperation,
    EventTopic,
)
from ...models.parameters.io_port import PortDirection
from ...models.port_cgi import PortMonitorRequest

if TYPE_CHECKING:
    from ...device import AxisDevice

_LOGGER = logging.getLogger(__name__)

CONNECT_TIMEOUT = 15
READ_TIMEOUT = 45  # The device writes at least every 15 seconds
RETRY_TIMER = 15

# One-based port, "O" for output, and its state: "4O:/" means output 4 is active.
# "/" and "\" are sent for changes, "H" and "L" when the state is the same.
PORT_REPORT = re.compile(rb"(\d+)O:([/\\HL])")
ACTIVE = (b"/", b"H")
LONGEST_REPORT = 16


class OutputPortMonitor:
    """Follow a device's outputs and report changes as PORT_OUTPUT events.

    Devices that report outputs in another way are left alone: those with the
    I/O Port Management API, and those that list relay events.
    """

    def __init__(self, device: AxisDevice) -> None:
        """Prepare the monitor without contacting the device."""
        self.device = device
        self._states: dict[str, bool] = {}
        self._task: asyncio.Task[None] | None = None

    def start(self) -> None:
        """Start following outputs in the background unless already started."""
        if self._task is None:
            self._task = asyncio.create_task(self._run())

    def stop(self) -> None:
        """Close the connection and forget the last known states."""
        if self._task is not None:
            self._task.cancel()
            self._task = None
        self._states = {}

    async def _run(self) -> None:
        """Stay connected until stopped, or until the device cannot be monitored."""
        host = self.device.config.host
        while True:
            try:
                if not (ports := await self._ports_to_monitor()):
                    return
                await self._listen(ports)
            except (Forbidden, MethodNotAllowed, PathNotFound, Unauthorized) as err:
                _LOGGER.warning("Cannot monitor output ports on %s: %r", host, err)
                return
            except (AxisException, aiohttp.ClientError, OSError) as err:
                _LOGGER.debug("Output port monitor for %s failed: %r", host, err)
            except Exception:
                _LOGGER.exception("Unexpected output port monitor error for %s", host)
            await asyncio.sleep(RETRY_TIMER)

    async def _ports_to_monitor(self) -> list[str]:
        """Return the outputs whose changes the device does not report in another way."""
        vapix = self.device.vapix
        if vapix.io_port_management.supported:
            return []
        outputs = [
            port.id
            for port in vapix.port_cgi.values()
            if port.direction == PortDirection.OUT and port.id.isdecimal()
        ]
        if not outputs:
            return []
        events = vapix.event_instances
        if not events.initialized and not await events.update():
            _LOGGER.warning(
                "Not monitoring output ports on %s: its list of events is not available",
                self.device.config.host,
            )
            return []
        return [] if EventTopic.RELAY in events else outputs

    async def _listen(self, ports: list[str]) -> None:
        """Report the current state of each output, then each change."""
        vapix = self.device.vapix
        timeout = aiohttp.ClientTimeout(
            total=None, sock_connect=CONNECT_TIMEOUT, sock_read=READ_TIMEOUT
        )
        async with vapix.stream_request(PortMonitorRequest(ports), timeout) as response:
            if response.status >= 400:
                raise_error(response.status)
            # Read the state after connecting, so no change is missed in between.
            for port, active in (await vapix.port_cgi.get_active(ports)).items():
                self._report(port, active)

            received = b""
            async for chunk in response.content.iter_any():
                received += chunk
                end = 0
                for match in PORT_REPORT.finditer(received):
                    end = match.end()
                    if (port := str(int(match[1]) - 1)) in ports:
                        self._report(port, match[2] in ACTIVE)
                # Keep the start of a report that continues in the next chunk.
                received = received[end:][-LONGEST_REPORT:]

    def _report(self, port: str, active: bool) -> None:
        """Send an event if the output is new or its state has changed."""
        previous = self._states.get(port)
        if previous is active:
            return
        self._states[port] = active
        value = "1" if active else "0"
        self.device.event.handler(
            {
                EVENT_OPERATION: EventOperation.INITIALIZED
                if previous is None
                else EventOperation.CHANGED,
                EVENT_TOPIC: EventTopic.PORT_OUTPUT.value,
                EVENT_SOURCE: "port",
                EVENT_SOURCE_IDX: port,
                EVENT_TYPE: "state",
                EVENT_VALUE: value,
                EVENT_VALUES: {"state": value},
            }
        )
