"""Download a pinned AXIS OS image into a local catalog without installing it."""

import asyncio
from contextlib import suppress
from functools import partial
import os
from pathlib import Path
from typing import TYPE_CHECKING
from uuid import uuid4

import aiohttp

from axis.application.firmware_catalog import (
    MAX_IMAGE_SIZE,
    FirmwareImage,
    inspect_image,
    match_image,
)
from axis.application.firmware_online import PublishedFirmware, resolve_image

if TYPE_CHECKING:
    from collections.abc import Callable


async def _file_io[T](operation: Callable[[], T]) -> T:
    """Finish pending file access before cancellation closes or removes the file."""
    task = asyncio.create_task(asyncio.to_thread(operation))
    try:
        return await asyncio.shield(task)
    except asyncio.CancelledError:
        while not task.done():
            try:
                await asyncio.shield(task)
            except asyncio.CancelledError:
                continue
        task.result()
        raise


async def download_firmware(
    release: PublishedFirmware,
    folder: str,
    hardware_id: str,
    progress: Callable[[int, int | None], None],
    validate: Callable[[], None],
) -> FirmwareImage:
    """Stream, inspect, and atomically publish one image without replacing files."""
    url, filename = await resolve_image(release)
    directory = await asyncio.to_thread(Path(folder).resolve, strict=True)
    directory_fd = os.open(directory, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    temporary = f".firmware-{uuid4().hex}.pending"
    try:
        file_fd = os.open(
            temporary,
            os.O_RDWR | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW,
            0o600,
            dir_fd=directory_fd,
        )
        try:
            with os.fdopen(file_fd, "w+b") as stream:
                async with (
                    aiohttp.ClientSession(
                        timeout=aiohttp.ClientTimeout(
                            total=1800, sock_connect=10, sock_read=60
                        ),
                        auto_decompress=False,
                        headers={"Accept-Encoding": "identity"},
                    ) as session,
                    session.get(url, allow_redirects=False) as response,
                ):
                    response.raise_for_status()
                    if response.status != 200 or response.content_type.startswith(
                        "text/"
                    ):
                        msg = "Unexpected firmware image response."
                        raise ValueError(msg)
                    total = response.content_length
                    if total is not None and not 0 < total <= MAX_IMAGE_SIZE:
                        msg = "Firmware image exceeds the size limit or is empty."
                        raise ValueError(msg)
                    received = 0
                    progress(received, total)
                    async for chunk in response.content.iter_chunked(65536):
                        received += len(chunk)
                        if received > MAX_IMAGE_SIZE:
                            msg = "Firmware image exceeds the size limit."
                            raise ValueError(msg)
                        await _file_io(partial(stream.write, chunk))
                        progress(received, total)
                await _file_io(stream.flush)
                await _file_io(lambda: os.fsync(stream.fileno()))
                image = await _file_io(lambda: inspect_image(stream, filename))
                if (
                    image.version != release.version
                    or match_image(image, release.model, hardware_id) is None
                ):
                    msg = "Downloaded firmware does not match the selected release or device."
                    raise ValueError(msg)
                validate()
                current = os.stat(folder)
                original = os.fstat(directory_fd)
                if (current.st_dev, current.st_ino) != (
                    original.st_dev,
                    original.st_ino,
                ):
                    msg = "Firmware folder changed during the download."
                    raise ValueError(msg)
                os.link(
                    temporary,
                    filename,
                    src_dir_fd=directory_fd,
                    dst_dir_fd=directory_fd,
                    follow_symlinks=False,
                )
                return image
        finally:
            with suppress(FileNotFoundError):
                os.unlink(temporary, dir_fd=directory_fd)
    finally:
        os.close(directory_fd)
