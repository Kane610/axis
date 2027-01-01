"""Read and control sirens and lights through the Siren and light configuration API.

The handler caches the root entity: the functions with their patterns and
running tasks, the profiles, and maintenance mode. Starting, stopping and
changing settings are sent once and mark the cache stale; refresh it to see
the result.
"""

from typing import TYPE_CHECKING

from ...models.device_configuration.device_configuration import decode_response
from ...models.device_configuration.siren_and_light import (
    AddProfileFunctionRequest,
    AddProfileRequest,
    GetSirenAndLightRequest,
    PatternSettings,
    RemoveProfileFunctionRequest,
    RemoveProfileRequest,
    RunHealthCheckRequest,
    SetDefaultBeamShapeRequest,
    SetProfileFunctionRequest,
    SetTaskRequest,
    SirenAndLightConfiguration,
    StartedTask,
    StartMaintenanceModeRequest,
    StartPatternRequest,
    StartProfileRequest,
    StopMaintenanceModeRequest,
    StopRequest,
    decode_health,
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

    async def set_task_beam_shape(
        self, function: str, task_id: str, beam_shape: str
    ) -> None:
        """Change the beam shape of a running task."""
        await self._send(
            SetTaskRequest(self.api_path(), function, task_id, "beamShape", beam_shape)
        )

    async def set_task_intensity(
        self, function: str, task_id: str, intensity: int
    ) -> None:
        """Change the intensity, 0 to 5, of a running task."""
        await self._send(
            SetTaskRequest(self.api_path(), function, task_id, "intensity", intensity)
        )

    async def set_task_threshold(
        self, function: str, task_id: str, threshold: int | None
    ) -> None:
        """Change the audio visualizer threshold, 0 to 100, of a running task."""
        await self._send(
            SetTaskRequest(self.api_path(), function, task_id, "threshold", threshold)
        )

    async def set_default_beam_shape(self, function: str, beam_shape: str) -> None:
        """Change the beam shape a light uses when a start does not choose one."""
        await self._send(
            SetDefaultBeamShapeRequest(self.api_path(), function, beam_shape)
        )

    async def run_health_check(self, function: str) -> bool:
        """Ask a function to check itself and return whether it is healthy.

        The check can make the function sound or light up.
        """
        return decode_health(
            await self._send(RunHealthCheckRequest(self.api_path(), function))
        )

    async def start_maintenance_mode(self, seconds: int | None = None) -> None:
        """Start maintenance mode for a number of seconds, or until it is stopped."""
        await self._send(StartMaintenanceModeRequest(self.api_path(), seconds))

    async def stop_maintenance_mode(self) -> None:
        """Stop maintenance mode."""
        await self._send(StopMaintenanceModeRequest(self.api_path()))

    async def add_profile(
        self,
        profile: str,
        *,
        description: str | None = None,
        resume_on_startup: bool | None = None,
    ) -> None:
        """Add an empty profile; add its functions with add_profile_function."""
        await self._send(
            AddProfileRequest(
                self.api_path(),
                profile,
                description=description,
                resume_on_startup=resume_on_startup,
            )
        )

    async def remove_profile(self, profile: str) -> None:
        """Remove a profile."""
        await self._send(RemoveProfileRequest(self.api_path(), profile))

    async def add_profile_function(
        self,
        profile: str,
        function: str,
        pattern: str,
        settings: PatternSettings | None = None,
    ) -> None:
        """Add a function with a pattern and settings to a profile."""
        await self._send(
            AddProfileFunctionRequest(
                self.api_path(),
                profile,
                function,
                pattern,
                settings or PatternSettings(),
            )
        )

    async def remove_profile_function(self, profile: str, function: str) -> None:
        """Remove a function from a profile."""
        await self._send(
            RemoveProfileFunctionRequest(self.api_path(), profile, function)
        )

    async def set_profile_function_beam_shape(
        self, profile: str, function: str, beam_shape: str | None
    ) -> None:
        """Change or clear the beam shape a profile uses for a function."""
        await self._send(
            SetProfileFunctionRequest(
                self.api_path(), profile, function, "beamShapeOverride", beam_shape
            )
        )

    async def set_profile_function_intensity(
        self, profile: str, function: str, intensity: int
    ) -> None:
        """Change the intensity, 0 to 5, a profile uses for a function."""
        await self._send(
            SetProfileFunctionRequest(
                self.api_path(), profile, function, "intensity", intensity
            )
        )

    async def set_profile_function_threshold(
        self, profile: str, function: str, threshold: int | None
    ) -> None:
        """Change or clear the audio visualizer threshold a profile uses."""
        await self._send(
            SetProfileFunctionRequest(
                self.api_path(), profile, function, "threshold", threshold
            )
        )
