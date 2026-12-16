"""Share identical in-flight device reads between WebSocket clients."""

import asyncio
from dataclasses import dataclass
from typing import TYPE_CHECKING

from axis.application.errors import ErrorKind, OperationError

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from axis.application.sessions import DeviceSessions


COMMAND_TIMEOUT = 60


@dataclass(frozen=True)
class _WebResult:
    """Keep cache persistence warnings beside, not instead of, a device result."""

    result: object
    cache_warning: str = ""


class _DeviceReadCoordinator:
    """Share overlapping reads while excluding results invalidated by a write."""

    def __init__(self, sessions: DeviceSessions | None = None) -> None:
        self._sessions = sessions
        self._inflight: dict[tuple[str, ...], asyncio.Task[object]] = {}
        self._waiters: dict[asyncio.Task[object], int] = {}
        self._versions: dict[str, int] = {}
        self._mutations: dict[str, int] = {}
        self._firmware_mutations: set[str] = set()
        self._clear_version = 0
        self._commit_lock = asyncio.Lock()

    async def run(
        self,
        serial: str,
        command: str,
        identity: tuple[str, ...],
        operation: Callable[[], Awaitable[object]],
        save: Callable[[object], Awaitable[object]] | None = None,
        *,
        clear_sensitive: bool = False,
    ) -> object:
        key = (serial, command, *identity)
        existing = self._inflight.get(key)
        if existing is not None and not existing.done():
            self._waiters[existing] = self._waiters.get(existing, 0) + 1
            return await self._wait(existing)
        version = self._versions.get(serial, 0)
        clear_version = self._clear_version

        async def execute() -> object:
            async with asyncio.timeout(COMMAND_TIMEOUT):
                observed_clear_version = clear_version
                while True:
                    result = await operation()
                    if save is None:
                        if not clear_sensitive:
                            return result
                        async with self._commit_lock:
                            if observed_clear_version == self._clear_version:
                                return result
                            observed_clear_version = self._clear_version
                        continue
                    async with self._commit_lock:
                        if (
                            version == self._versions.get(serial, 0)
                            and clear_version == self._clear_version
                            and not self._mutations.get(serial, 0)
                        ):
                            return await save(result)
                    return result

        task = asyncio.create_task(execute())
        self._inflight[key] = task
        self._waiters[task] = 1

        def forget(completed: asyncio.Task[object]) -> None:
            if self._inflight.get(key) is completed:
                self._inflight.pop(key)
            self._waiters.pop(completed, None)
            if not completed.cancelled():
                completed.exception()

        task.add_done_callback(forget)
        return await self._wait(task)

    async def read_device(self, operation: Callable[[], Awaitable[object]]) -> object:
        """Read from a device, keeping its connection open for the next read."""
        if self._sessions is None:
            return await operation()
        return await self._sessions.read(operation)

    async def _wait(self, task: asyncio.Task[object]) -> object:
        try:
            return await asyncio.shield(task)
        finally:
            remaining = self._waiters.get(task, 0) - 1
            if remaining > 0:
                self._waiters[task] = remaining
            else:
                self._waiters.pop(task, None)
                if not task.done():
                    task.cancel()

    async def mutate(
        self,
        serial: str,
        operation: Callable[[], Awaitable[object]],
        *,
        exclusive: bool = False,
    ) -> object:
        async with self._commit_lock:
            if serial in self._firmware_mutations or (
                exclusive and self._mutations.get(serial, 0)
            ):
                msg = "Another device operation is in progress."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            if exclusive:
                self._firmware_mutations.add(serial)
            self._invalidate_locked(serial)
            self._mutations[serial] = self._mutations.get(serial, 0) + 1
        try:
            return await operation()
        finally:
            async with self._commit_lock:
                if exclusive:
                    self._firmware_mutations.remove(serial)
                self._invalidate_locked(serial)
                remaining = self._mutations[serial] - 1
                if remaining:
                    self._mutations[serial] = remaining
                else:
                    self._mutations.pop(serial)

    async def invalidate(self, serial: str) -> None:
        async with self._commit_lock:
            self._invalidate_locked(serial)

    async def retain_devices(self, serials: set[str]) -> None:
        async with self._commit_lock:
            removed = (
                set(self._versions)
                | {key[0] for key in self._inflight}
                | set(self._mutations)
            ) - serials
            for serial in removed:
                self._invalidate_locked(serial)

    async def clear(self, operation: Callable[[], Awaitable[None]]) -> None:
        async with self._commit_lock:
            self._clear_version += 1
            self._inflight.clear()
            try:
                await operation()
            finally:
                self._clear_version += 1
                self._inflight.clear()

    def invalidate_locked(self, serial: str, except_key: tuple[str, ...]) -> None:
        """Invalidate other reads while their health refresh holds the commit lock."""
        self._invalidate_locked(serial, except_key)

    def _invalidate_locked(
        self, serial: str, except_key: tuple[str, ...] | None = None
    ) -> None:
        self._versions[serial] = self._versions.get(serial, 0) + 1
        for key in tuple(self._inflight):
            if key[0] == serial and key != except_key:
                self._inflight.pop(key)
