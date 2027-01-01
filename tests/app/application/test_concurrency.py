"""Test doing the same work for many devices, a few at a time."""

import asyncio

import pytest

from app.application.concurrency import for_each


async def test_runs_a_few_at_a_time_in_order() -> None:
    """Every item is done, and never more than the limit at once."""
    running = most = 0
    started = []

    async def work(item: int) -> None:
        nonlocal running, most
        started.append(item)
        running += 1
        most = max(most, running)
        await asyncio.sleep(0)
        running -= 1

    await for_each(range(7), work, limit=3)
    assert started == list(range(7))
    assert most == 3
    await for_each([], work)


async def test_a_failure_that_is_not_handled_stops_the_rest() -> None:
    """Work that raises is a mistake in the caller, so nothing more starts."""
    started = []

    async def work(item: int) -> None:
        started.append(item)
        raise RuntimeError

    with pytest.raises(ExceptionGroup):
        await for_each(range(5), work, limit=1)
    assert started == [0]
