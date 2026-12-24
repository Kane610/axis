"""Call a device service that takes JSON objects: the base of Intercom and Call.

A service is not read when the device is initialized. Each method contacts the
device when it is called, and nothing is kept between the calls.
"""

from typing import TYPE_CHECKING, Any

from ..errors import HttpError
from ..models.device_service import ServiceRequest, read_fault
from .api_handler import ApiHandler

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from ..models.device_service import ServiceResponse


class DeviceServiceHandler(ApiHandler[Any]):
    """Send the calls of one service, and raise DeviceFault when one is refused."""

    service_path: str
    prefix = ""

    async def _read(self, method: str, **arguments: Any) -> dict[str, Any]:
        """Call a method that only reads the device."""
        return await self._call(self.vapix.api_request, method, arguments)

    async def _send(self, method: str, **arguments: Any) -> dict[str, Any]:
        """Call a method that changes the device or makes it do something, once."""
        return await self._call(self.vapix.api_request_once, method, arguments)

    async def _call(
        self,
        send: Callable[[ServiceRequest], Awaitable[ServiceResponse]],
        method: str,
        arguments: dict[str, Any],
    ) -> dict[str, Any]:
        """Send a call, leaving out the arguments that are None."""
        request = ServiceRequest(self.service_path, f"{self.prefix}{method}", arguments)
        try:
            response = await send(request)
        except HttpError as err:
            if (fault := read_fault(err)) is None:
                raise
            raise fault from err
        return response.data
