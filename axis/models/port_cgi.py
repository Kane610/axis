"""Models for the legacy VAPIX port.cgi output-control endpoint.

This model sets the active or inactive state of one physical output port.
Newer port and virtual-input APIs have separate models.
"""

from dataclasses import dataclass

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
