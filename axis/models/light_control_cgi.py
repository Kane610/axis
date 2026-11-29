"""Request the legacy VAPIX endpoint that sets a light's intensity."""

from dataclasses import dataclass

from .api import ApiRequest, ApiResponse, BytesResponse


@dataclass
class LightIntensityRequest(ApiRequest[ApiResponse[bytes]]):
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
        return {"action": f"L{int(self.light_id) + 1}:{self.intensity}"}
