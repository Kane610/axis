"""Request io/lightcontrol.cgi, which sets and reads a light's intensity."""

from dataclasses import dataclass
from typing import Self

from ..errors import ResponseError
from .api import ApiRequest, ApiResponse, BytesResponse


def _action_light_id(light_id: str) -> str:
    """Lights are numbered from 1 in requests, so parameter light "L0" is "1"."""
    return str(int(light_id) + 1)


@dataclass
class SetIoLightIntensityRequest(ApiRequest[ApiResponse[bytes]]):
    """Set a light's intensity through io/lightcontrol.cgi.

    Lights are numbered from 1 in the action, so parameter light "L0" is "L1".
    Intensity is a percentage, where 0 turns the light off.
    A "-" before the intensity makes the device fade, so it is not used.
    The device answers 200 with an empty body even for unknown lights.
    """

    method = "get"
    path = "/axis-cgi/io/lightcontrol.cgi"
    content_type = "text/plain"
    response_type = BytesResponse

    light_id: str
    intensity: int

    @property
    def params(self) -> dict[str, str]:
        """Request query parameters."""
        return {"action": f"L{_action_light_id(self.light_id)}:{self.intensity}"}


@dataclass
class GetIoLightIntensityResponse(ApiResponse[float]):
    """Current intensity in percent, from a body like "light1=39.528471"."""

    data: float

    @classmethod
    def decode(cls, bytes_data: bytes) -> Self:
        """Parse the intensity value."""
        _, separator, value = bytes_data.decode().strip().partition("=")
        try:
            if not separator:
                raise ValueError
            return cls(data=float(value))
        except ValueError:
            msg = f"Unexpected light intensity response: {bytes_data[:100]!r}"
            raise ResponseError(msg) from None


@dataclass
class GetIoLightIntensityRequest(ApiRequest[GetIoLightIntensityResponse]):
    """Read a light's current intensity through io/lightcontrol.cgi."""

    method = "get"
    path = "/axis-cgi/io/lightcontrol.cgi"
    content_type = "text/plain"
    response_type = GetIoLightIntensityResponse

    light_id: str

    @property
    def params(self) -> dict[str, str]:
        """Request query parameters."""
        return {"check": _action_light_id(self.light_id)}
