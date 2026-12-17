"""Models for the legacy VAPIX port.cgi output-control endpoint.

These models read and set the active or inactive state of physical ports.
Newer port and virtual-input APIs have separate models.
"""

from dataclasses import dataclass

from ..errors import ResponseError
from .api import ApiRequest, ApiResponse, BytesResponse
from .parameters.io_port import PORT_CONFIGURATION_PARAMETERS


@dataclass
class PortActiveRequest(ApiRequest[ApiResponse[bytes]]):
    """Request active/inactive states for zero-based physical port IDs."""

    method = "get"
    path = "/axis-cgi/io/port.cgi"
    content_type = "text/plain"
    response_type = BytesResponse

    ports: list[str]

    @property
    def params(self) -> dict[str, str]:
        """Return the one-based port IDs for the checkactive request."""
        return {"checkactive": ",".join(str(int(port) + 1) for port in self.ports)}


def decode_active_ports(body: bytes, ports: list[str]) -> dict[str, bool]:
    """Return whether each requested zero-based port is active.

    The device answers with one line per one-based port, such as "port2=active".
    Raise ResponseError if a requested port is missing or a line is not understood.
    """
    requested = {f"port{int(port) + 1}": port for port in ports}
    states: dict[str, bool] = {}
    try:
        lines = body.decode("ascii").splitlines()
    except UnicodeDecodeError as exc:
        msg = "Invalid I/O port state response."
        raise ResponseError(msg) from exc
    for line in lines:
        name, _, value = line.partition("=")
        port = requested.get(name)
        if port is None or port in states or value not in {"active", "inactive"}:
            msg = "Invalid I/O port state response."
            raise ResponseError(msg)
        states[port] = value == "active"
    if len(states) != len(requested):
        msg = "Incomplete I/O port state response."
        raise ResponseError(msg)
    return {port: states[port] for port in ports}


@dataclass
class PortMonitorRequest(ApiRequest[ApiResponse[bytes]]):
    """Keep a connection open on which the device reports changes of these outputs.

    The response does not end, so send this with ``Vapix.stream_request``.
    """

    method = "get"
    path = "/axis-cgi/io/port.cgi"
    content_type = "text/plain"
    response_type = BytesResponse

    ports: list[str]

    @property
    def params(self) -> dict[str, str]:
        """Return the one-based port IDs for the monitor request."""
        return {"monitor": ",".join(str(int(port) + 1) for port in self.ports)}


@dataclass
class PortConfigurationRequest(ApiRequest[ApiResponse[bytes]]):
    """Update reported I/O port parameters using param.cgi."""

    method = "get"
    path = "/axis-cgi/param.cgi"
    content_type = "text/plain"
    response_type = BytesResponse

    port: str
    settings: dict[str, str]

    @property
    def params(self) -> dict[str, str]:
        """Return the update action and fully qualified parameter names."""
        return {
            "action": "update",
            **{
                f"IOPort.I{self.port}.{PORT_CONFIGURATION_PARAMETERS[key]}": value
                for key, value in self.settings.items()
            },
        }


@dataclass
class PortActionRequest(ApiRequest[ApiResponse[bytes]]):
    r"""Activate or deactivate a physical output through port.cgi.

    The supplied port number is zero-based; the endpoint's port ID is one-based.
    The action is "/" for active or "\" for inactive. The HTTP client encodes the
    colon and action character when it builds the query string.
    """

    method = "get"
    path = "/axis-cgi/io/port.cgi"
    content_type = "text/plain"
    response_type = BytesResponse

    port: str
    action: str

    @property
    def params(self) -> dict[str, str]:
        """Return the one-based port ID and action in port.cgi's query value."""
        return {"action": f"{int(self.port) + 1}:{self.action}"}
