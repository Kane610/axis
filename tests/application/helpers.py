"""Build small application packages and firmware images for catalog tests."""

from io import BufferedRandom, BytesIO
import json
import tarfile
from typing import TYPE_CHECKING, Literal

from axis.application.acap_catalog import SIGNATURE_MAGIC

if TYPE_CHECKING:
    from pathlib import Path


def create_package(
    path: Path,
    setup: dict[str, object] | None = None,
    *,
    signed: bool = False,
    compressed: bool = True,
    entries: list[tuple[str, bytes]] | None = None,
) -> None:
    """Build a small archive with the observed ACAP package layout."""
    if entries is None:
        manifest = {
            "schemaVersion": "2.1.0",
            "acapPackageConf": {
                "setup": setup
                or {
                    "appName": "example",
                    "friendlyName": "Example",
                    "version": "2.0.0",
                    "architecture": "armv7hf",
                    "vendor": "Vendor",
                    "vendorId": "0123456789",
                    "compatibleOsVersions": [{"min": "12.10", "max": "13"}],
                }
            },
        }
        entries = [("manifest.json", json.dumps(manifest).encode())]
    with tarfile.open(path, "w:gz" if compressed else "w") as archive:
        for name, data in entries:
            info = tarfile.TarInfo(name)
            info.size = len(data)
            archive.addfile(info, BytesIO(data))
    if signed:
        signature = (
            b"-----BEGIN PGP SIGNATURE-----\nexample\n-----END PGP SIGNATURE-----\n"
        )
        with path.open("ab") as package:
            package.write(signature)
            package.write(len(signature).to_bytes(4, "big"))
            package.write((1).to_bytes(4, "big"))
            package.write(SIGNATURE_MAGIC)


def create_archive(path: Path, mode: Literal["w:gz", "w:zst"], info: object) -> None:
    """Create an image with synthetic metadata."""
    data = json.dumps(info).encode()
    with tarfile.open(path, mode) as archive:
        member = tarfile.TarInfo("info.json")
        member.size = len(data)
        archive.addfile(member, BytesIO(data))


class WrittenFile(BufferedRandom):
    """A file that was written first, as Python 3.15 describes a temporary copy."""

    mode = "wb+"
