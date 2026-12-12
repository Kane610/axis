"""Verify bounded public metadata reads, exact model matching, and offline behavior."""

import asyncio
from dataclasses import replace
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, patch

from aiohttp import ClientConnectionError, web
import pytest

from axis.application import firmware_online as online


def repository():
    """Provide representative indexes, including links that must never be followed."""

    async def fetch(url):
        if url == online.ROOTS[0]:
            return '<p>Models</p><a href="../">Parent</a><a href="F9111/">F</a><a href="F9111_Mk_II/">F II</a><a href="https://other.invalid/A9161/">Bad</a><a>No href</a>'
        if url == online.ROOTS[1]:
            return '<a href="A9161/">A</a><a href="A9188/">B</a>'
        return "1.84.4\n"

    return AsyncMock(side_effect=fetch)


async def test_exact_resolution_and_shared_model_checks():
    """Use one version read per model and retain revision distinctions."""
    fetch = repository()
    service = online.OnlineFirmware(fetch)
    first, second = await asyncio.gather(
        service.check("AXIS A9161"), service.check("A9161")
    )
    assert first == second
    assert first.version == "1.84.4"
    assert first.url == online.ROOTS[1] + "A9161/"
    assert fetch.await_count == 3
    newer = await service.check("F9111 Mk II")
    assert newer.url == online.ROOTS[0] + "F9111_Mk_II/"
    assert fetch.await_count == 4
    assert first.public()["checked_at"] is not None


@pytest.mark.parametrize(
    ("model", "listing", "detail"),
    [
        ("", None, "unknown"),
        ("A9999", None, "not found"),
        ("A9161", "", "listing is empty"),
        ("A9161", '<a href="A9161/">A</a>', "ambiguous"),
    ],
)
async def test_unresolved_models_are_explicit(model, listing, detail):
    """Do not guess a folder or report a failed search as up to date."""
    fetch = repository() if listing is None else AsyncMock(return_value=listing)
    result = await online.OnlineFirmware(fetch).check(model)
    assert detail in result.error
    assert result.checked_at is None
    assert result.version == ""


@pytest.mark.parametrize(
    "failure", ["not-a-version", "1" * 65, ClientConnectionError(), TimeoutError()]
)
async def test_failed_recheck_preserves_last_success(failure):
    """Keep the last available version and successful timestamp during outages."""
    fetch = repository()
    service = online.OnlineFirmware(fetch)
    first = await service.check("A9161")
    service.results["a9161"] = replace(first, attempted_at=0)
    fetch.reset_mock(side_effect=True)
    if isinstance(failure, str):
        fetch.return_value = failure
    else:
        fetch.side_effect = failure
    failed = await service.check("A9161")
    assert failed.error
    assert failed.version == first.version
    assert failed.checked_at == first.checked_at
    fetch.assert_awaited_once_with(first.url + "latest/ver.txt")


async def test_model_index_expires():
    """Refresh model indexes once their daily cache expires."""
    fetch = repository()
    service = online.OnlineFirmware(fetch)
    await service.check("A9161")
    with patch.object(online, "datetime") as clock:
        clock.now.return_value = datetime.now(UTC) + timedelta(days=2)
        await service.check("A9188")
    assert fetch.await_count == 6


@pytest.mark.parametrize(
    ("status", "body", "error"),
    [
        (200, b"1.84.4", None),
        (302, b"", ValueError),
        (404, b"", online.aiohttp.ClientResponseError),
        (200, b"x" * (online.MAX_INDEX_SIZE + 1), ValueError),
        (200, b"\xff", UnicodeError),
    ],
)
async def test_public_fetch_is_bounded_and_does_not_follow_redirects(
    aiohttp_client, status, body, error
):
    """Read metadata through an unauthenticated session and reject unsafe responses."""

    async def handle(request):
        assert "Authorization" not in request.headers
        return web.Response(
            status=status, body=body, headers={"Location": "https://other.invalid/"}
        )

    app = web.Application()
    app.router.add_get("/", handle)
    client = await aiohttp_client(app)
    url = str(client.make_url("/"))
    if error is not None:
        with pytest.raises(error):
            await online.fetch_text(url)
    else:
        assert await online.fetch_text(url) == "1.84.4"
