"""Inspect local AXIS OS images and suggest device matches without verifying signatures."""

from compression.zstd import DecompressionParameter, ZstdError, ZstdFile
from dataclasses import asdict, dataclass
import gzip
import hashlib
import io
import json
import os
from pathlib import Path
import re
import stat
import tarfile
from typing import IO, Any, Literal, Protocol
import zlib

MAX_IMAGE_SIZE = 1024 * 1024 * 1024
MAX_IMAGES = 1000
MAX_METADATA_SIZE = 1024 * 1024
MAX_INSPECTION_SIZE = 4 * 1024 * 1024
MAX_MEMBERS = 1000
LEGACY_MAGIC = bytes.fromhex("f3eb30a9")
FILENAME = re.compile(r"^(.+?)_(\d+(?:_\d+)+)\.bin$", re.IGNORECASE)
VERSION = re.compile(r"^\d+(?:\.\d+)+$")
HARDWARE = re.compile(r"^[A-Za-z0-9]+(?:\.[A-Za-z0-9]+)?$")


class FirmwareCatalogError(ValueError):
    """Firmware inspection or access failed."""


@dataclass(frozen=True)
class FirmwareProduct:
    """A product and hardware ID declared by an image."""

    model: str
    hardware_id: str


@dataclass(frozen=True)
class FirmwareImage:
    """Unverified image metadata and content identity."""

    filename: str
    digest: str
    size: int
    version: str
    products: tuple[FirmwareProduct, ...]
    hardware_ids: tuple[str, ...]
    upgradeable_from: tuple[str, ...]
    source: Literal["archive", "legacy", "filename"]

    def public(self) -> dict[str, Any]:
        """Return JSON-compatible metadata."""
        return asdict(self)


class _Reader(Protocol):
    def read(self, size: int = -1) -> bytes: ...


class _LimitedReader(io.RawIOBase):
    def __init__(self, source: _Reader) -> None:
        super().__init__()
        self.source = source
        self.remaining = MAX_INSPECTION_SIZE

    def read(self, size: int = -1) -> bytes:
        if size < 0 or size > self.remaining:
            msg = "Firmware metadata exceeds the inspection limit."
            raise FirmwareCatalogError(msg)
        data = self.source.read(size)
        self.remaining -= len(data)
        return data


def _archive_info(
    image: IO[bytes], compressed: Literal["gzip", "zstd"]
) -> tuple[str, tuple[FirmwareProduct, ...], tuple[str, ...]]:
    image.seek(0)
    source = (
        gzip.GzipFile(fileobj=image, mode="rb")
        if compressed == "gzip"
        else ZstdFile(image, options={DecompressionParameter.window_log_max: 27})
    )
    with source:
        reader = _LimitedReader(source)
        with tarfile.open(fileobj=reader, mode="r|") as archive:
            for count, member in enumerate(archive, 1):
                if count > MAX_MEMBERS:
                    msg = "Firmware archive contains too many entries."
                    raise FirmwareCatalogError(msg)
                if member.name != "info.json":
                    continue
                if not member.isfile() or not 0 < member.size <= MAX_METADATA_SIZE:
                    msg = "Invalid firmware metadata entry."
                    raise FirmwareCatalogError(msg)
                entry = archive.extractfile(member)
                if entry is None:
                    msg = "Cannot read firmware metadata."
                    raise FirmwareCatalogError(msg)
                data = json.loads(entry.read(MAX_METADATA_SIZE + 1))
                return _decode_info(data)
    msg = "Firmware archive does not contain readable metadata."
    raise FirmwareCatalogError(msg)


def _decode_info(
    data: object,
) -> tuple[str, tuple[FirmwareProduct, ...], tuple[str, ...]]:
    if not isinstance(data, dict):
        msg = "Invalid firmware metadata."
        raise FirmwareCatalogError(msg)
    version, products = data.get("Release"), data.get("Products")
    upgradeable = data.get("UpgradeableFrom", [])
    if (
        not isinstance(version, str)
        or not VERSION.fullmatch(version)
        or not isinstance(products, list)
        or not 0 < len(products) <= 1000
        or not isinstance(upgradeable, list)
        or len(upgradeable) > 100
        or any(not isinstance(item, str) or len(item) > 128 for item in upgradeable)
    ):
        msg = "Invalid firmware version or products."
        raise FirmwareCatalogError(msg)
    result = []
    for product in products:
        if not isinstance(product, dict):
            msg = "Invalid firmware product metadata."
            raise FirmwareCatalogError(msg)
        model, hardware = product.get("ProdNbr"), product.get("HardwareID")
        if (
            not isinstance(model, str)
            or not model.strip()
            or len(model) > 256
            or not isinstance(hardware, str)
            or not HARDWARE.fullmatch(hardware)
        ):
            msg = "Invalid firmware product metadata."
            raise FirmwareCatalogError(msg)
        result.append(FirmwareProduct(model, hardware))
    return version, tuple(result), tuple(upgradeable)


def inspect_image(image: IO[bytes], filename: str) -> FirmwareImage:
    """Inspect one open regular image without trusting its metadata or filename."""
    before = os.fstat(image.fileno())
    if not stat.S_ISREG(before.st_mode) or not 0 < before.st_size <= MAX_IMAGE_SIZE:
        msg = "Firmware must be a non-empty regular file up to 1 GiB."
        raise FirmwareCatalogError(msg)
    try:
        image.seek(0)
        prefix = image.read(768)
        products: tuple[FirmwareProduct, ...] = ()
        hardware_ids: tuple[str, ...] = ()
        upgradeable: tuple[str, ...] = ()
        if prefix.startswith(b"\x1f\x8b"):
            version, products, upgradeable = _archive_info(image, "gzip")
            source: Literal["archive", "legacy", "filename"] = "archive"
        elif prefix.startswith(b"\x28\xb5\x2f\xfd"):
            version, products, upgradeable = _archive_info(image, "zstd")
            source = "archive"
        elif prefix[512:516] == LEGACY_MAGIC:
            hardware = prefix[548:588].decode("ascii").strip(" \x00")
            version = prefix[588:620].decode("ascii").strip(" \x00")
            hardware_ids = tuple(hardware.split(":"))
            if not VERSION.fullmatch(version) or not all(
                HARDWARE.fullmatch(value) for value in hardware_ids
            ):
                msg = "Invalid legacy firmware metadata."
                raise FirmwareCatalogError(msg)
            source = "legacy"
        else:
            match = FILENAME.fullmatch(filename)
            version = match.group(2).replace("_", ".") if match else ""
            source = "filename"
        image.seek(0)
        digest = hashlib.sha256()
        size = 0
        while chunk := image.read(262144):
            size += len(chunk)
            if size > MAX_IMAGE_SIZE:
                msg = "Firmware exceeds the 1 GiB size limit."
                raise FirmwareCatalogError(msg)
            digest.update(chunk)
        after = os.fstat(image.fileno())
        if size != before.st_size or (
            before.st_size,
            before.st_mtime_ns,
            before.st_ctime_ns,
        ) != (
            after.st_size,
            after.st_mtime_ns,
            after.st_ctime_ns,
        ):
            msg = "Firmware changed during inspection."
            raise FirmwareCatalogError(msg)
        return FirmwareImage(
            filename,
            digest.hexdigest(),
            before.st_size,
            version,
            products,
            hardware_ids,
            upgradeable,
            source,
        )
    except (
        OSError,
        EOFError,
        tarfile.TarError,
        UnicodeError,
        json.JSONDecodeError,
        ZstdError,
        zlib.error,
    ) as exc:
        msg = "Cannot read firmware metadata."
        raise FirmwareCatalogError(msg) from exc


def open_image(folder: str, filename: str) -> IO[bytes]:
    """Open a named image in the configured folder without following symlinks."""
    if (
        not filename
        or filename in {".", ".."}
        or Path(filename).name != filename
        or "\\" in filename
        or not filename.lower().endswith(".bin")
    ):
        msg = "Invalid firmware filename."
        raise FirmwareCatalogError(msg)
    try:
        descriptor = os.open(
            Path(folder) / filename, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK
        )
        return os.fdopen(descriptor, "rb")
    except OSError as exc:
        msg = "Cannot open firmware file; check folder permissions."
        raise FirmwareCatalogError(msg) from exc


def scan_folder(folder: str | None) -> dict[str, Any]:
    """Inspect images in a server folder and report individual failures."""
    if folder is None:
        return {"images": [], "errors": []}
    names = []
    try:
        with os.scandir(folder) as entries:
            for entry in entries:
                if entry.name.lower().endswith(".bin"):
                    names.append(entry.name)
                    if len(names) > MAX_IMAGES:
                        msg = "Firmware folder contains too many files."
                        raise FirmwareCatalogError(msg)
    except OSError as exc:
        msg = "Cannot read firmware folder; check its path and permissions."
        raise FirmwareCatalogError(msg) from exc
    images = []
    errors = []
    for name in sorted(names):
        try:
            with open_image(folder, name) as image:
                images.append(inspect_image(image, name).public())
        except FirmwareCatalogError as exc:
            errors.append({"filename": name, "message": str(exc)})
    return {"images": images, "errors": errors}


def same_hardware(declared: str, reported: str) -> bool:
    """Compare hardware IDs, allowing a revision suffix only one side gives.

    Images declare IDs such as ``92A.1`` while devices report ``92A``; two IDs
    that both carry a suffix must match exactly.
    """
    declared, reported = declared.strip().casefold(), reported.strip().casefold()
    if declared == reported:
        return True
    if "." in declared and "." in reported:
        return False
    return declared.split(".", 1)[0] == reported.split(".", 1)[0] != ""


def match_image(image: FirmwareImage, model: str, hardware_id: str) -> str | None:
    """Describe an unverified match, or return None for an unrelated image."""
    model = model.strip().casefold()
    hardware_id = hardware_id.strip().casefold()
    if image.source == "archive":
        matching = [
            item for item in image.products if item.model.casefold() == model and model
        ]
        if matching and (
            not hardware_id
            or any(same_hardware(item.hardware_id, hardware_id) for item in matching)
        ):
            return "metadata" if hardware_id else "model"
        return None
    if image.source == "legacy" and hardware_id:
        return (
            "hardware"
            if any(same_hardware(item, hardware_id) for item in image.hardware_ids)
            else None
        )
    match = FILENAME.fullmatch(image.filename)
    return (
        "filename" if model and match and match.group(1).casefold() == model else None
    )


def compare_version(
    candidate: str, installed: str
) -> Literal["newer", "not_newer", "unknown"]:
    """Compare numeric firmware versions without guessing about other formats."""
    candidate, installed = candidate.strip(), installed.strip()
    if not all(
        re.fullmatch(r"[0-9]+(?:\.[0-9]+)*", value) for value in (candidate, installed)
    ):
        return "unknown"
    left = tuple(int(part) for part in candidate.split("."))
    right = tuple(int(part) for part in installed.split("."))
    length = max(len(left), len(right))
    return (
        "newer"
        if left + (0,) * (length - len(left)) > right + (0,) * (length - len(right))
        else "not_newer"
    )
