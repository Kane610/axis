"""Verify bounded public metadata reads, exact model matching, and offline behavior."""

import asyncio
from dataclasses import replace
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, patch

from aiohttp import ClientConnectionError, web
import pytest

from app.application import firmware_online as online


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


MODEL_INDEX = """<html><body><h1>Index of /pub/axis/software/MPQT/M3085-V/</h1><hr><pre><a href="../">../</a>
<a href="10_12_236/">10_12_236/</a>                                         29-May-2024 06:08                   -
<a href="13_0_123/">13_0_123/</a>                                          14-Dec-2026 15:17                   -
<a href="12_11_187/">12_11_187/</a>                                         10-Sep-2026 08:00                   -
<a href="latest/">latest/</a>                                            14-Dec-2026 15:17                   -
<a href="notes/">notes/</a>                                             01-Jan-2026 00:00                   -
</pre><hr></body></html>"""

RELEASE_INDEX = """<html><body><h1>Index of /pub/axis/software/MPQT/M3085-V/13_0_123/</h1><hr><pre><a href="../">../</a>
<a href="M3085-V_13_0_123.bin">M3085-V_13_0_123.bin</a>                               14-Dec-2026 14:00           150211252
<a href="M3085-V_13_0_123_sbom.cdx.json">M3085-V_13_0_123_sbom.cdx.json</a>                     14-Dec-2026 15:17             2196525
<a href="M3085-V_12_11_187.bin">M3085-V_12_11_187.bin</a>                              10-Sep-2026 08:00           150000000
<a href="https://other.invalid/x.bin">x.bin</a>                                              10-Sep-2026 08:00                   1
<a href="M3085-V_notes.txt">M3085-V_notes.txt</a>
</pre><hr></body></html>"""


def release_repository():
    """Serve a model folder and one release folder in the public listing format."""
    folder = online.ROOTS[0] + "M3085-V/"

    async def fetch(url):
        if url == online.ROOTS[0]:
            return '<a href="M3085-V/">M3085-V/</a>'
        if url == online.ROOTS[1]:
            return '<a href="A9161/">A9161/</a>'
        if url == folder:
            return MODEL_INDEX
        if url == folder + "13_0_123/":
            return RELEASE_INDEX
        return "13.0.123\n"

    return AsyncMock(side_effect=fetch)


async def test_releases_are_listed_newest_first_and_cached():
    """List only release folders, by version and not listing order, and reuse them."""
    fetch = release_repository()
    service = online.OnlineFirmware(fetch)
    releases = await service.releases("AXIS M3085-V")
    assert [release.public() for release in releases] == [
        {"version": "13.0.123", "published": "14-Dec-2026 15:17"},
        {"version": "12.11.187", "published": "10-Sep-2026 08:00"},
        {"version": "10.12.236", "published": "29-May-2024 06:08"},
    ]
    count = fetch.await_count
    assert await service.releases("M3085-V") == releases
    assert fetch.await_count == count
    with patch.object(online, "RELEASES_TTL", 0):
        await service.releases("M3085-V")
    assert fetch.await_count == count + 1


async def test_releases_use_the_checked_folder():
    """Reuse the folder a version check already found instead of searching again."""
    fetch = release_repository()
    service = online.OnlineFirmware(fetch)
    await service.check("M3085-V")
    count = fetch.await_count
    await service.releases("M3085-V")
    assert fetch.await_count == count + 1


async def test_release_files_mark_only_the_model_image():
    """List a release's files with sizes, and mark the image for this model and version."""
    service = online.OnlineFirmware(release_repository())
    files = await service.release_files("M3085-V", "13.0.123")
    assert [file.public() for file in files] == [
        {
            "name": "M3085-V_12_11_187.bin",
            "published": "10-Sep-2026 08:00",
            "size": 150000000,
            "image": False,
        },
        {
            "name": "M3085-V_13_0_123.bin",
            "published": "14-Dec-2026 14:00",
            "size": 150211252,
            "image": True,
        },
        {
            "name": "M3085-V_13_0_123_sbom.cdx.json",
            "published": "14-Dec-2026 15:17",
            "size": 2196525,
            "image": False,
        },
        {"name": "M3085-V_notes.txt", "published": "", "size": None, "image": False},
    ]


@pytest.mark.parametrize(
    ("model", "version", "detail"),
    [
        ("", "13.0.123", "unknown"),
        ("M9999", "13.0.123", "not found"),
        ("M3085-V", "9.0.1", "not published"),
    ],
)
async def test_release_reads_reject_unknown_models_and_versions(model, version, detail):
    """Never build a folder address from a model or version the listing lacks."""
    with pytest.raises(ValueError, match=detail):
        await online.OnlineFirmware(release_repository()).release_files(model, version)


def test_image_matching_is_exact():
    """Match the model and every version part, ignoring other files."""
    assert online.image_matches("M3085-V_13_0_123.bin", "AXIS M3085-V", "13.0.123")
    assert not online.image_matches("M3085-V_13_0_12.bin", "M3085-V", "13.0.123")
    assert not online.image_matches("M3085-VE_13_0_123.bin", "M3085-V", "13.0.123")
    assert not online.image_matches(
        "M3085-V_13_0_123_sbom.cdx.json", "M3085-V", "13.0.123"
    )
