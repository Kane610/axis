"""Find published AXIS OS releases and pinned images without contacting devices.

The public Axis repositories hold one folder per model, with one folder per
release (such as ``13_0_123/``) holding the image, its SBOM and licenses.
"""

import asyncio
from dataclasses import asdict, dataclass
from datetime import UTC, datetime
from html.parser import HTMLParser
import re
from typing import TYPE_CHECKING
from urllib.parse import quote, unquote

import aiohttp

from app.application.firmware_catalog import FILENAME, compare_version

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

ROOTS = (
    "https://ftp.axis.com/pub/axis/software/MPQT/",
    "https://ftp.axis.com/pub/axis/software/PACS/",
)
DAY = 86400
RELEASES_TTL = 600
MAX_INDEX_SIZE = 1024 * 1024
RELEASE_FOLDER = re.compile(r"\d+(?:_\d+)+")
FILE_NAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]*")
# An index line after a link: "14-Dec-2026 14:00   150211252" ("-" for folders).
INDEX_DETAILS = re.compile(r"\s*(\d{2}-[A-Za-z]{3}-\d{4} \d{2}:\d{2})\s+(\d+|-)")


def model_key(model: str) -> str:
    """Compare folder spelling without conflating different product generations."""
    return " ".join(model.removeprefix("AXIS ").replace("_", " ").casefold().split())


def valid_folder_url(url: str) -> bool:
    """Allow only model folders directly inside the two fixed repositories."""
    return any(
        url.startswith(root)
        and url.endswith("/")
        and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9 _.-]*", unquote(url[len(root) : -1]))
        is not None
        for root in ROOTS
    )


class _Folders(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.names: set[str] = set()
        self.images: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag != "a":
            return
        href = dict(attrs).get("href") or ""
        name = unquote(href.removesuffix("/"))
        if href.endswith("/") and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9 _.-]*", name):
            self.names.add(name)
        elif re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]*\.bin", unquote(href), re.I):
            self.images.add(unquote(href))


class _Index(HTMLParser):
    """Read a folder index: each link with the date and size printed after it."""

    def __init__(self) -> None:
        super().__init__()
        self.entries: list[tuple[str, str, int | None]] = []
        self._href: str | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag == "a":
            self._href = dict(attrs).get("href") or ""

    def handle_endtag(self, tag: str) -> None:
        if tag == "a" and self._href is not None:
            self.entries.append((unquote(self._href), "", None))
            self._href = None

    def handle_data(self, data: str) -> None:
        details = INDEX_DETAILS.match(data)
        if self._href is None and self.entries and details:
            name = self.entries[-1][0]
            size = None if details[2] == "-" else int(details[2])
            self.entries[-1] = (name, details[1], size)


def _version_key(version: str) -> tuple[int, ...]:
    return tuple(int(part) for part in version.split("."))


def image_matches(filename: str, model: str, version: str) -> bool:
    """Tell whether a file is the image of ``model`` at exactly ``version``."""
    match = FILENAME.fullmatch(filename)
    return bool(
        match
        and model_key(match[1]) == model_key(model)
        and compare_version(match[2].replace("_", "."), version) == "not_newer"
        and compare_version(version, match[2].replace("_", ".")) == "not_newer"
    )


@dataclass(frozen=True)
class PublishedRelease:
    """One release folder of a model: its version and when it was published."""

    version: str
    published: str

    def public(self) -> dict[str, object]:
        """Return the release for presentation."""
        return asdict(self)


@dataclass(frozen=True)
class ReleaseFile:
    """One file in a release folder; ``image`` marks the model's own image."""

    name: str
    published: str
    size: int | None
    image: bool

    def public(self) -> dict[str, object]:
        """Return the file for presentation."""
        return asdict(self)


@dataclass(frozen=True)
class PublishedFirmware:
    """Last successful online version plus the outcome of the latest attempt."""

    model: str
    version: str = ""
    url: str = ""
    checked_at: float | None = None
    attempted_at: float | None = None
    error: str = ""

    def public(self) -> dict[str, object]:
        """Return credential-free data suitable for a local cache or presentation."""
        return asdict(self)


async def fetch_text(url: str) -> str:
    """Read bounded public metadata using a separate session without device credentials."""
    async with (
        aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as session,
        session.get(url, allow_redirects=False) as response,
    ):
        response.raise_for_status()
        if response.status != 200:
            msg = "Unexpected firmware repository response."
            raise ValueError(msg)
        content = bytearray()
        async for chunk in response.content.iter_chunked(65536):
            content.extend(chunk)
            if len(content) > MAX_INDEX_SIZE:
                msg = "Firmware repository metadata exceeds the size limit."
                raise ValueError(msg)
        return content.decode("utf-8")


async def resolve_image(release: PublishedFirmware) -> tuple[str, str]:
    """Choose one exact model/version image from an immutable release directory."""
    if (
        not valid_folder_url(release.url)
        or len(release.version) > 64
        or not re.fullmatch(r"\d+(?:\.\d+)+", release.version)
        or model_key(unquote(release.url.rstrip("/").rsplit("/", 1)[-1]))
        != model_key(release.model)
    ):
        msg = "Published firmware location or version is invalid."
        raise ValueError(msg)
    folder = release.url + release.version.replace(".", "_") + "/"
    listing = _Folders()
    listing.feed(await fetch_text(folder))
    matches = [
        filename
        for filename in sorted(listing.images)
        if image_matches(filename, release.model, release.version)
    ]
    if len(matches) != 1:
        msg = "Published firmware image not found or ambiguous."
        raise ValueError(msg)
    return folder + quote(matches[0]), matches[0]


class OnlineFirmware:
    """Resolve exact model folders, coalesce reads, and preserve successful results."""

    def __init__(self, fetch: Callable[[str], Awaitable[str]] = fetch_text) -> None:
        """Use fixed HTTPS repositories and a bounded number of concurrent checks."""
        self.fetch = fetch
        self.results: dict[str, PublishedFirmware] = {}
        self._indexes: dict[str, tuple[float, set[str]]] = {}
        self._releases: dict[str, tuple[float, list[PublishedRelease]]] = {}
        self._lock = asyncio.Lock()

    async def _resolve(self, key: str, now: float) -> str:
        matches: list[str] = []
        for root in ROOTS:
            cached = self._indexes.get(root)
            if cached is None or now - cached[0] >= DAY:
                parser = _Folders()
                parser.feed(await self.fetch(root))
                if not parser.names:
                    msg = "Firmware repository model listing is empty."
                    raise ValueError(msg)
                cached = (now, parser.names)
                self._indexes[root] = cached
            matches.extend(
                root + quote(name) + "/" for name in cached[1] if model_key(name) == key
            )
        if len(matches) != 1:
            msg = "Model not found." if not matches else "Model match is ambiguous."
            raise ValueError(msg)
        return matches[0]

    async def check(self, model: str) -> PublishedFirmware:
        """Check one model, sharing concurrent attempts and backing off after failures."""
        key = model_key(model)
        async with self._lock:
            previous = self.results.get(key, PublishedFirmware(model))
            now = datetime.now(UTC).timestamp()
            if previous.attempted_at is not None and now - previous.attempted_at < 60:
                return previous
            try:
                if not key:
                    msg = "Device model is unknown."
                    raise ValueError(msg)
                url = previous.url or await self._resolve(key, now)
                version = (await self.fetch(url + "latest/ver.txt")).strip()
                if len(version) > 64 or not re.fullmatch(r"\d+(?:\.\d+)+", version):
                    msg = "Firmware repository returned an invalid version."
                    raise ValueError(msg)
                result = PublishedFirmware(model, version, url, now, now)
            except (aiohttp.ClientError, TimeoutError, UnicodeError, ValueError) as exc:
                error = (
                    str(exc)
                    if isinstance(exc, ValueError)
                    else "Firmware repository check failed."
                )
                result = PublishedFirmware(
                    model,
                    previous.version,
                    previous.url,
                    previous.checked_at,
                    now,
                    error,
                )
            self.results[key] = result
            return result

    async def folder(self, model: str) -> str:
        """Return the model's repository folder, using the day-long listing cache."""
        key = model_key(model)
        if not key:
            msg = "Device model is unknown."
            raise ValueError(msg)
        async with self._lock:
            known = self.results.get(key)
            if known is not None and known.url:
                return known.url
            return await self._resolve(key, datetime.now(UTC).timestamp())

    async def releases(self, model: str) -> list[PublishedRelease]:
        """List a model's published releases, newest first.

        The listing is read again after ``RELEASES_TTL`` seconds.
        """
        folder = await self.folder(model)
        now = datetime.now(UTC).timestamp()
        cached = self._releases.get(folder)
        if cached is not None and now - cached[0] < RELEASES_TTL:
            return cached[1]
        index = _Index()
        index.feed(await self.fetch(folder))
        releases = sorted(
            (
                PublishedRelease(name[:-1].replace("_", "."), published)
                for name, published, _ in index.entries
                if name.endswith("/") and RELEASE_FOLDER.fullmatch(name[:-1])
            ),
            key=lambda release: _version_key(release.version),
            reverse=True,
        )
        self._releases[folder] = (now, releases)
        return releases

    async def release(self, model: str, version: str) -> PublishedFirmware:
        """Return one listed release, ready for its image to be resolved.

        Raise ``ValueError`` with a readable message when the version is not
        listed or the repository cannot be read.
        """
        try:
            listed = {release.version for release in await self.releases(model)}
            folder = await self.folder(model)
        except (aiohttp.ClientError, TimeoutError, UnicodeError) as exc:
            msg = "The firmware repository could not be read. Try again later."
            raise ValueError(msg) from exc
        if version not in listed:
            msg = "The release is not published for this model."
            raise ValueError(msg)
        return PublishedFirmware(model, version, folder)

    async def release_files(self, model: str, version: str) -> list[ReleaseFile]:
        """List the files of one listed release, marking the model's image."""
        release = await self.release(model, version)
        folder = release.url + version.replace(".", "_") + "/"
        index = _Index()
        index.feed(await self.fetch(folder))
        return [
            ReleaseFile(name, published, size, image_matches(name, model, version))
            for name, published, size in sorted(index.entries)
            if FILE_NAME.fullmatch(name)
        ]
