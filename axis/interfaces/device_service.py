"""Call a device service that takes JSON objects: the base of Intercom and Call.

A service is not read when the device is initialized. Each method contacts the
device when it is called, and nothing is kept between the calls.
"""

from typing import TYPE_CHECKING, Any

from ..errors import HttpError
from ..models.device_service import ServiceRequest, read_fault
from .api_handler import ApiHandler

if TYPE_CHECKING:
    from collections.abc import Mapping


class DeviceServiceHandler(ApiHandler[Any]):
    """Send the calls of one service, and raise DeviceFault when one is refused."""

    service_path: str
    prefix = ""

    async def call(
        self,
        method: str,
        arguments: Mapping[str, Any] | None = None,
        *,
        once: bool = True,
    ) -> dict[str, Any]:
        """Call a method by the service's own names, and return its reply as JSON data.

        The other methods of a service use this one, and it also reaches methods
        that the library does not know. Arguments that are None are left out. A
        call is sent ``once``, unless it only reads and may be repeated to sign in.
        """
        request = ServiceRequest(
            self.service_path, f"{self.prefix}{method}", dict(arguments or {})
        )
        send = self.vapix.api_request_once if once else self.vapix.api_request
        try:
            response = await send(request)
        except HttpError as err:
            if (fault := read_fault(err)) is None:
                raise
            raise fault from err
        return response.data

    async def _api_request(self) -> dict[str, Any]:
        """Check that the service answers. It has no items to keep."""
        await self.call("GetServiceCapabilities", once=False)
        return {}

    async def _read(self, method: str, **arguments: Any) -> dict[str, Any]:
        """Call a method that only reads the device."""
        return await self.call(method, arguments, once=False)

    async def _send(self, method: str, **arguments: Any) -> dict[str, Any]:
        """Call a method that changes the device or makes it do something, once."""
        return await self.call(method, arguments)
