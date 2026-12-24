"""Do the same work for many devices, a few at a time."""

import asyncio
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable, Iterable

DEVICES_AT_ONCE = 4


async def for_each[ItemT](
    items: Iterable[ItemT],
    work: Callable[[ItemT], Awaitable[None]],
    *,
    limit: int = DEVICES_AT_ONCE,
) -> None:
    """Run ``work`` for every item, with at most ``limit`` running at once.

    Items start in the order given. ``work`` should handle its own failures:
    one that raises stops the others.
    """
    waiting = iter(items)

    async def worker() -> None:
        for item in waiting:
            await work(item)

    async with asyncio.TaskGroup() as group:
        for _ in range(limit):
            group.create_task(worker())
