"""Test firmware catalog inspection and unverified device matching."""

from io import FileIO
import os
import tarfile
from typing import TYPE_CHECKING, Literal
from unittest.mock import MagicMock

import pytest

from app.application import firmware_catalog as catalog

from tests.app.application.helpers import WrittenFile, create_archive

if TYPE_CHECKING:
    from pathlib import Path


@pytest.mark.parametrize(
    ("candidate", "installed", "expected"),
    [
        ("12.10", "12.9", "newer"),
        ("12.9", "12.10", "not_newer"),
        ("12.1.0", "12.1", "not_newer"),
        ("12.1.1", "12.1", "newer"),
        (" 12.2 ", "12.1", "newer"),
        ("12.2-beta", "12.1", "unknown"),
        ("", "12.1", "unknown"),
        ("12.2", "unknown", "unknown"),
    ],
)
def test_compare_version(candidate: str, installed: str, expected: str) -> None:
    """Compare numeric components, not strings or unrecognized releases."""
    assert catalog.compare_version(candidate, installed) == expected


@pytest.mark.parametrize("mode", ["w:gz", "w:zst"])
def test_archived_images_match_embedded_models_and_hardware(
    tmp_path: Path, mode: Literal["w:gz", "w:zst"]
) -> None:
    """Match archive products, but not unrelated hardware or filenames."""
    path = tmp_path / "other_12_11_1.bin"
    create_archive(
        path,
        mode,
        {
            "Release": "12.11.1",
            "Products": [
                {"ProdNbr": "P100", "HardwareID": "ABC.1"},
                {"ProdNbr": "P200", "HardwareID": "DEF"},
            ],
            "UpgradeableFrom": ["11.11", "12"],
        },
    )
    with path.open("rb") as file:
        image = catalog.inspect_image(file, path.name)
    assert image.version == "12.11.1"
    assert image.upgradeable_from == ("11.11", "12")
    assert image.source == "archive"
    assert catalog.match_image(image, "p100", "abc.1") == "metadata"
    assert catalog.match_image(image, "P200", "") == "model"
    assert catalog.match_image(image, "P100", "DEF") is None
    assert catalog.match_image(image, "P100", "ABC") == "metadata"
    assert catalog.match_image(image, "P100", "ABC.2") is None
    assert catalog.match_image(image, "P200", "DEF.1") == "metadata"
    assert catalog.match_image(image, "P100", "AB") is None
    assert catalog.match_image(image, "other", "") is None


@pytest.mark.parametrize(
    ("declared", "reported", "same"),
    [
        ("92A.1", "92a", True),
        ("92A", "92A.1", True),
        ("92A.1", "92A.1", True),
        ("92A.1", "92A.2", False),
        ("92A.1", "92B", False),
        (".1", "", False),
        ("", "", True),
    ],
)
def test_hardware_ids_allow_a_one_sided_revision(
    declared: str, reported: str, same: bool
) -> None:
    """Devices report a base hardware ID; images may add a revision suffix."""
    assert catalog.same_hardware(declared, reported) is same


def test_legacy_and_filename_matches(tmp_path: Path) -> None:
    """Use legacy hardware identifiers and fallback filenames as hints."""
    data = bytearray(768)
    data[512:516] = catalog.LEGACY_MAGIC
    data[548:588] = b"70E:782".ljust(40)
    data[588:620] = b"9.80.146".ljust(32)
    path = tmp_path / "M1065-LW_9_80_146.bin"
    path.write_bytes(data)
    with path.open("rb") as file:
        image = catalog.inspect_image(file, path.name)
    assert image.version == "9.80.146"
    assert catalog.match_image(image, "other", "782") == "hardware"
    assert catalog.match_image(image, "M1065-LW", "") == "filename"
    assert catalog.match_image(image, "M1065-LW", "999") is None
    path.write_bytes(b"unknown")
    with path.open("rb") as file:
        image = catalog.inspect_image(file, path.name)
    assert image.source == "filename"
    assert catalog.match_image(image, "M1065-LW", "") == "filename"


def test_scan_reports_bad_images_and_symlinks(tmp_path: Path) -> None:
    """Report malformed images and refuse links or path traversal."""
    path = tmp_path / "bad.bin"
    path.write_bytes(b"\x1f\x8binvalid")
    (tmp_path / "link.bin").symlink_to(path)
    result = catalog.scan_folder(str(tmp_path))
    assert result["images"] == []
    assert {item["filename"] for item in result["errors"]} == {"bad.bin", "link.bin"}
    with pytest.raises(catalog.FirmwareCatalogError):
        catalog.open_image(str(tmp_path), "../bad.bin")


@pytest.mark.parametrize(
    "info",
    [
        [],
        {},
        {"Release": "1.2", "Products": [None]},
        {"Release": "1.2", "Products": [{"ProdNbr": "P", "HardwareID": ""}]},
        {"Release": "1.2", "Products": [], "UpgradeableFrom": "1.0"},
    ],
)
def test_invalid_archive_metadata(tmp_path: Path, info: object) -> None:
    """Malformed metadata is reported, not used as a filename match."""
    path = tmp_path / "P_1_2.bin"
    create_archive(path, "w:gz", info)
    with path.open("rb") as file, pytest.raises(catalog.FirmwareCatalogError):
        catalog.inspect_image(file, path.name)


def test_archive_inspection_limits(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Large metadata and excessive archive traversal are rejected."""
    path = tmp_path / "P_1_2.bin"
    create_archive(path, "w:gz", {"Release": "1.2", "Products": []})
    monkeypatch.setattr(catalog, "MAX_METADATA_SIZE", 1)
    with (
        path.open("rb") as file,
        pytest.raises(catalog.FirmwareCatalogError, match="metadata entry"),
    ):
        catalog.inspect_image(file, path.name)
    monkeypatch.setattr(catalog, "MAX_MEMBERS", 0)
    with (
        path.open("rb") as file,
        pytest.raises(catalog.FirmwareCatalogError, match="too many entries"),
    ):
        catalog.inspect_image(file, path.name)
    monkeypatch.setattr(catalog, "MAX_INSPECTION_SIZE", 10)
    with (
        path.open("rb") as file,
        pytest.raises(catalog.FirmwareCatalogError, match="inspection limit"),
    ):
        catalog.inspect_image(file, path.name)


@pytest.mark.parametrize("mode", ["w:gz", "w:zst"])
def test_inspects_temporary_copy(
    tmp_path: Path, mode: Literal["w:gz", "w:zst"]
) -> None:
    """Read a copy that the application has just written, without changing it."""
    path = tmp_path / "image.bin"
    create_archive(
        path,
        mode,
        {"Release": "12.1", "Products": [{"ProdNbr": "P100", "HardwareID": "ABC"}]},
    )
    original = path.read_bytes()
    with WrittenFile(FileIO(path, "r+")) as copy:
        assert catalog.inspect_image(copy, path.name).version == "12.1"
    assert path.read_bytes() == original


def test_missing_metadata_and_invalid_legacy(tmp_path: Path) -> None:
    """Reject missing archive metadata and malformed legacy headers."""
    path = tmp_path / "P_1_2.bin"
    with tarfile.open(path, "w:gz") as archive:
        archive.addfile(tarfile.TarInfo("other"))
    with (
        path.open("rb") as file,
        pytest.raises(catalog.FirmwareCatalogError, match="does not contain"),
    ):
        catalog.inspect_image(file, path.name)
    data = bytearray(768)
    data[512:516] = catalog.LEGACY_MAGIC
    data[548:588] = b"bad id".ljust(40)
    data[588:620] = b"1.2".ljust(32)
    path.write_bytes(data)
    with (
        path.open("rb") as file,
        pytest.raises(catalog.FirmwareCatalogError, match="legacy"),
    ):
        catalog.inspect_image(file, path.name)


def test_file_and_folder_limits(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Limit file sizes and folder entries and expose inaccessible folders."""
    path = tmp_path / "P_1_2.bin"
    path.write_bytes(b"123")
    monkeypatch.setattr(catalog, "MAX_IMAGE_SIZE", 2)
    with path.open("rb") as file, pytest.raises(catalog.FirmwareCatalogError):
        catalog.inspect_image(file, path.name)
    monkeypatch.setattr(catalog, "MAX_IMAGES", 0)
    with pytest.raises(catalog.FirmwareCatalogError, match="too many"):
        catalog.scan_folder(str(tmp_path))
    with pytest.raises(catalog.FirmwareCatalogError, match="Cannot read"):
        catalog.scan_folder(str(tmp_path / "missing"))
    assert catalog.scan_folder(None) == {"images": [], "errors": []}


def test_detects_file_changes(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """Do not publish metadata and a digest from a changing image."""
    path = tmp_path / "P_1_2.bin"
    path.write_bytes(b"123")
    real_fstat = os.fstat
    calls = 0

    def changed_fstat(fd: int) -> os.stat_result:
        nonlocal calls
        calls += 1
        result = real_fstat(fd)
        if calls == 2:
            path.write_bytes(b"changed")
            return real_fstat(fd)
        return result

    monkeypatch.setattr(catalog.os, "fstat", changed_fstat)
    with (
        path.open("rb") as file,
        pytest.raises(catalog.FirmwareCatalogError, match="changed"),
    ):
        catalog.inspect_image(file, path.name)


def test_image_growing_past_size_limit(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Stop hashing if a file grows after its initial size check."""
    path = tmp_path / "P_1_2.bin"
    path.write_bytes(b"123")
    monkeypatch.setattr(catalog, "MAX_IMAGE_SIZE", 2)
    monkeypatch.setattr(
        catalog.os,
        "fstat",
        MagicMock(return_value=MagicMock(st_mode=0o100644, st_size=1)),
    )
    with (
        path.open("rb") as file,
        pytest.raises(catalog.FirmwareCatalogError, match="exceeds"),
    ):
        catalog.inspect_image(file, path.name)


def test_archive_entry_cannot_be_read(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Report a metadata member that cannot be opened."""
    path = tmp_path / "P_1_2.bin"
    create_archive(path, "w:gz", {"Release": "1.2", "Products": []})
    monkeypatch.setattr(tarfile.TarFile, "extractfile", MagicMock(return_value=None))
    with (
        path.open("rb") as file,
        pytest.raises(
            catalog.FirmwareCatalogError, match="Cannot read firmware metadata"
        ),
    ):
        catalog.inspect_image(file, path.name)
