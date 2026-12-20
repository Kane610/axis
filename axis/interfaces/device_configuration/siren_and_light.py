"""Read and control sirens and lights through the Siren and light configuration API.

The handler caches the root entity: the functions with their patterns and
running tasks, the profiles, and maintenance mode. Starting, stopping and
changing settings are sent once and mark the cache stale; refresh it to see
the result.
"""

from typing import TYPE_CHECKING

from ...models.device_configuration.device_configuration import decode_response
from ...models.device_configuration.siren_and_light import (
    GetSirenAndLightRequest,
    PatternSettings,
    SirenAndLightConfiguration,
    StartedTask,
    StartPatternRequest,
    StartProfileRequest,
    StopRequest,
    decode_started_tasks,
    decode_task_id,
)
from .device_configuration_handler import DeviceConfigurationHandler

if TYPE_CHECKING:
    from datetime import datetime

    from ...models.api import ApiRequest, BytesResponse


class SirenAndLightConfigurationHandler(
    DeviceConfigurationHandler[SirenAndLightConfiguration]
):
    """Read and control a device's sirens, lights and profiles."""

    configuration_api_id = "siren-and-light"
    major_version = "v2"

    async def _api_request(self) -> dict[str, SirenAndLightConfiguration]:
        """Read the root entity for this handler's cached data."""
        response = await self.vapix.api_request(
            GetSirenAndLightRequest(root=self.api_path())
        )
        return {"0": response.data}

    async def _send(self, request: ApiRequest[BytesResponse]) -> object:
        """Send a write or action once, mark the cache stale, and return its data."""
        self.data_fresh = False
        response = await self.vapix.api_request_once(request)
        return decode_response(response.data).get("data")

    async def start_pattern(
        self,
        function: str,
        pattern: str,
        settings: PatternSettings | None = None,
        *,
        start_at: datetime | None = None,
    ) -> str:
        """Start a pattern on a function and return the new task's ID.

        ``start_at`` schedules the start on functions that support it.
        """
        request = StartPatternRequest(
            root=self.api_path(),
            function=function,
            pattern=pattern,
            settings=settings or PatternSettings(),
            start_at=start_at,
        )
        return decode_task_id(await self._send(request))

    async def start_profile(
        self, profile: str, *, start_at: datetime | None = None
    ) -> list[StartedTask]:
        """Start a profile and return the tasks it started."""
        request = StartProfileRequest(
            root=self.api_path(), profile=profile, start_at=start_at
        )
        return decode_started_tasks(await self._send(request))

    async def stop(self) -> None:
        """Stop every task on every function."""
        await self._send(StopRequest(root=self.api_path()))

    async def stop_function(self, function: str) -> None:
        """Stop every task on one function."""
        await self._send(StopRequest(root=self.api_path(), function=function))

    async def stop_task(self, function: str, task_id: str) -> None:
        """Stop one task of a function."""
        await self._send(
            StopRequest(root=self.api_path(), function=function, task_id=task_id)
        )

    async def stop_profile(self, profile: str) -> None:
        """Stop the tasks a profile started."""
        await self._send(StopRequest(root=self.api_path(), profile=profile))
