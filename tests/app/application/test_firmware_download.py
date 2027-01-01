"""Verify pinned downloads, image checks, atomic publication, and cancellation."""

import asyncio
from dataclasses import replace
import threading
from unittest.mock import AsyncMock, patch

from aiohttp import web
import pytest

from app.application import firmware_download as download, firmware_online as online

from tests.app.application.helpers import create_archive


@pytest.fixture
def image(tmp_path):
    """Build a synthetic archive; never download actual device firmware in tests."""
    path = tmp_path / "source.bin"
    create_archive(
        path,
        "w:gz",
        {"Release": "1.84.4", "Products": [{"ProdNbr": "A9161", "HardwareID": "ABC"}]},
    )
    return path.read_bytes()


async def repository(
    aiohttp_client,
    monkeypatch,
    body,
    status=200,
    content_type=None,
    chunked=False,
    truncated=False,
):
    """Serve a fixed release directory and capture unauthenticated image requests."""
    requests = []

    async def listing(request):
        requests.append(request.path)
        return web.Response(text='<a href="A9161_1_84_4.bin">Image</a>')

    async def binary(request):
        requests.append(request.path)
        assert "Authorization" not in request.headers
        assert request.headers["Accept-Encoding"] == "identity"
        if chunked:
            response = web.StreamResponse()
            await response.prepare(request)
            await response.write(body)
            await response.write_eof()
            return response
        response = web.Response(
            body=body,
            status=status,
            content_type=content_type,
            headers={"Location": "/latest/A9161.bin"},
        )
        if truncated:
            response.headers["Content-Length"] = str(len(body) + 1)
            response.force_close()
        return response

    app = web.Application()
    app.router.add_get("/A9161/1_84_4/", listing)
    app.router.add_get("/A9161/1_84_4/A9161_1_84_4.bin", binary)
    client = await aiohttp_client(app)
    root = str(client.make_url("/"))
    monkeypatch.setattr(online, "ROOTS", (root,))
    return online.PublishedFirmware("A9161", "1.84.4", root + "A9161/"), requests


@pytest.mark.parametrize("chunked", [False, True])
async def test_pinned_image_is_inspected_and_published(
    aiohttp_client, monkeypatch, tmp_path, image, chunked
):
    """Publish private complete files and report byte progress, not latest aliases."""
    release, requests = await repository(
        aiohttp_client, monkeypatch, image, chunked=chunked
    )
    folder = tmp_path / "firmware"
    folder.mkdir()
    progress = []
    result = await download.download_firmware(
        release, str(folder), "ABC", lambda *args: progress.append(args), lambda: None
    )
    assert result.version == "1.84.4"
    assert result.source == "archive"
    assert (folder / result.filename).read_bytes() == image
    assert (folder / result.filename).stat().st_mode & 0o777 == 0o600
    assert list(folder.iterdir()) == [folder / result.filename]
    assert progress[-1] == (len(image), None if chunked else len(image))
    assert requests == ["/A9161/1_84_4/", "/A9161/1_84_4/A9161_1_84_4.bin"]


@pytest.mark.parametrize(
    ("listing", "found"),
    [
        ('<a href="A9161_1_84_4.bin">A</a>', True),
        ('<a href="a9161_1_84_4.bin">A</a><a href="A9161_1_84_4.bin">B</a>', False),
        (
            '<a href="A9161.bin">Latest</a><a href="A9161_1_84_3.bin">Older</a><a href="A9161_1_84_5.bin">Newer</a>',
            False,
        ),
        (
            '<a href="https://evil.invalid/A9161_1_84_4.bin">A</a><a href="../A9161_1_84_4.bin">B</a><a href="sub/A9161_1_84_4.bin">C</a><a href="A9161_1_84_4.bin?x">D</a>',
            False,
        ),
        (
            '<a href="F9111_1_84_4.bin">Other model</a><a href="unknown.bin">Unknown</a>',
            False,
        ),
    ],
)
async def test_release_selection_rejects_missing_ambiguous_and_unsafe_images(
    listing, found
):
    """Do not follow arbitrary URLs, mutable aliases, or another model/version."""
    release = online.PublishedFirmware(
        "AXIS A9161", "1.84.4", online.ROOTS[1] + "A9161/"
    )
    with patch.object(online, "fetch_text", AsyncMock(return_value=listing)) as fetch:
        if found:
            url, filename = await online.resolve_image(release)
            assert url == release.url + "1_84_4/" + filename
        else:
            with pytest.raises(ValueError, match="not found or ambiguous"):
                await online.resolve_image(release)
        fetch.assert_awaited_once_with(release.url + "1_84_4/")


@pytest.mark.parametrize(
    "changes",
    [
        {"url": "https://evil.invalid/A9161/"},
        {"version": ""},
        {"version": "1" * 65},
        {"version": "../1.84.4"},
        {"url": online.ROOTS[1] + "F9111/"},
    ],
)
async def test_invalid_release_is_rejected_before_network_access(changes):
    """Only accept reviewed versions in the model's fixed repository folder."""
    release = online.PublishedFirmware("A9161", "1.84.4", online.ROOTS[1] + "A9161/")
    with patch.object(online, "fetch_text", AsyncMock()) as fetch:
        with pytest.raises(ValueError, match="invalid"):
            await online.resolve_image(replace(release, **changes))
        fetch.assert_not_awaited()


@pytest.mark.parametrize(
    "failure",
    [
        "redirect",
        "http",
        "html",
        "empty",
        "size",
        "stream_size",
        "malformed",
        "truncated",
        "version",
        "model",
        "hardware",
    ],
)
async def test_failed_downloads_never_publish_partial_or_wrong_images(
    aiohttp_client, monkeypatch, tmp_path, image, failure
):
    """Reject unsafe responses and mismatched embedded metadata and clean temporary files."""
    body = image
    if failure == "empty":
        body = b""
    elif failure == "malformed":
        body = b"\x1f\x8bnot firmware"
    elif failure in ("version", "model"):
        path = tmp_path / "wrong.bin"
        create_archive(
            path,
            "w:gz",
            {
                "Release": "1.84.3" if failure == "version" else "1.84.4",
                "Products": [{"ProdNbr": "F9111" if failure == "model" else "A9161"}],
            },
        )
        body = path.read_bytes()
    if failure in ("size", "stream_size"):
        monkeypatch.setattr(download, "MAX_IMAGE_SIZE", 10)
    release, _ = await repository(
        aiohttp_client,
        monkeypatch,
        body,
        status=302 if failure == "redirect" else 404 if failure == "http" else 200,
        content_type="text/html" if failure == "html" else None,
        chunked=failure == "stream_size",
        truncated=failure == "truncated",
    )
    folder = tmp_path / "firmware"
    folder.mkdir()
    with pytest.raises((ValueError, download.aiohttp.ClientError)):
        await download.download_firmware(
            release,
            str(folder),
            "OTHER" if failure == "hardware" else "ABC",
            lambda *args: None,
            lambda: None,
        )
    assert not list(folder.iterdir())


@pytest.mark.parametrize("failure", ["exists", "settings", "directory", "cancel"])
async def test_publication_guards_and_cancellation_preserve_existing_files(
    aiohttp_client, monkeypatch, tmp_path, image, failure
):
    """Never overwrite files or publish after destination changes or cancellation."""
    release, _ = await repository(aiohttp_client, monkeypatch, image)
    folder = tmp_path / "firmware"
    folder.mkdir()
    target = folder / "A9161_1_84_4.bin"
    if failure == "exists":
        target.write_bytes(b"existing")

    def validate():
        if failure == "settings":
            msg = "Settings changed"
            raise ValueError(msg)
        if failure == "directory":
            folder.rename(tmp_path / "old")
            folder.mkdir()

    def progress(received, total):
        if failure == "cancel" and received:
            asyncio.current_task().cancel()

    task = asyncio.create_task(
        download.download_firmware(release, str(folder), "ABC", progress, validate)
    )
    with pytest.raises(
        asyncio.CancelledError
        if failure == "cancel"
        else FileExistsError
        if failure == "exists"
        else ValueError
    ):
        await task
    if failure == "exists":
        assert target.read_bytes() == b"existing"
        assert list(folder.iterdir()) == [target]
    else:
        assert not list(folder.iterdir())
    if failure == "directory":
        assert not list((tmp_path / "old").iterdir())


@pytest.mark.parametrize(
    ("hardware_id", "saved"), [("ABC", True), ("OTHER", False), ("", True)]
)
async def test_same_release_already_saved_is_not_downloaded_again(
    aiohttp_client, monkeypatch, tmp_path, image, hardware_id, saved
):
    """Reuse a saved image of this release; never replace one for other hardware."""
    release, requests = await repository(aiohttp_client, monkeypatch, image)
    folder = tmp_path / "firmware"
    folder.mkdir()
    target = folder / "A9161_1_84_4.bin"
    target.write_bytes(image)
    validated = []
    attempt = download.download_firmware(
        release,
        str(folder),
        hardware_id,
        lambda *args: None,
        lambda: validated.append(True),
    )
    if saved:
        result = await attempt
        assert (result.filename, result.version) == (target.name, "1.84.4")
        assert validated == [True]
    else:
        with pytest.raises(FileExistsError):
            await attempt
    assert requests == ["/A9161/1_84_4/"]
    assert target.read_bytes() == image
    assert list(folder.iterdir()) == [target]


@pytest.mark.parametrize("entry", ["link", "empty"])
async def test_unreadable_name_is_never_replaced(
    aiohttp_client, monkeypatch, tmp_path, image, entry
):
    """A link, an empty file or another unusable entry under the name counts as taken."""
    release, _ = await repository(aiohttp_client, monkeypatch, image)
    folder = tmp_path / "firmware"
    folder.mkdir()
    target = folder / "A9161_1_84_4.bin"
    if entry == "link":
        target.symlink_to(tmp_path / "elsewhere")
    else:
        target.write_bytes(b"")
    with pytest.raises(FileExistsError):
        await download.download_firmware(
            release, str(folder), "ABC", lambda *args: None, lambda: None
        )


async def test_cancellation_waits_for_file_worker():
    """Do not close a file while a cancelled write or inspection still uses it."""
    began, release = threading.Event(), threading.Event()

    def operation():
        began.set()
        release.wait()

    task = asyncio.create_task(download._file_io(operation))
    try:
        await asyncio.to_thread(began.wait)
        task.cancel()
        await asyncio.sleep(0)
        assert not task.done()
        task.cancel()
        await asyncio.sleep(0)
        assert not task.done()
    finally:
        release.set()
    with pytest.raises(asyncio.CancelledError):
        await task


async def test_filename_only_images_keep_existing_unverified_catalog_matching(
    aiohttp_client, monkeypatch, tmp_path
):
    """Older image formats retain filename hints without claiming embedded verification."""
    body = b"unrecognized binary format"
    release, _ = await repository(aiohttp_client, monkeypatch, body)
    result = await download.download_firmware(
        release, str(tmp_path), "", lambda *args: None, lambda: None
    )
    assert result.source == "filename"
    assert result.version == "1.84.4"
    assert (tmp_path / result.filename).read_bytes() == body
