"""Find published AXIS OS versions and pinned images without contacting devices."""

import asyncio
from dataclasses import asdict, dataclass
from datetime import UTC, datetime
from html.parser import HTMLParser
import re
from typing import TYPE_CHECKING
from urllib.parse import quote, unquote

import aiohttp

from axis.application.firmware_catalog import FILENAME, compare_version

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

ROOTS = (
    "https://ftp.axis.com/pub/axis/software/MPQT/",
    "https://ftp.axis.com/pub/axis/software/PACS/",
)
DAY = 86400
MAX_INDEX_SIZE = 1024 * 1024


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
    matches = []
    for filename in sorted(listing.images):
        match = FILENAME.fullmatch(filename)
        if (
            match
            and model_key(match[1]) == model_key(release.model)
            and compare_version(match[2].replace("_", "."), release.version)
            == "not_newer"
            and compare_version(release.version, match[2].replace("_", "."))
            == "not_newer"
        ):
            matches.append(filename)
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
