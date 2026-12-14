"""Test server settings, cache clearing, and folder browsing."""

import asyncio
from pathlib import Path
from typing import TYPE_CHECKING
from unittest.mock import MagicMock

import pytest

from axis.application.errors import OperationError
from axis.application.storage import DeviceRegistry
from axis.web.cache import DeviceViewCache
from axis.web.network import NetworkInterface
from axis.web.server import (
    catalogs as server_catalogs,
    discovery as server_discovery,
    settings as server_settings,
)

from tests.application.test_acap_catalog import create_package
from tests.web.helpers import command, connect

if TYPE_CHECKING:
    from aiohttp.test_utils import TestClient


async def test_server_cache_clear_requires_confirmation_and_preserves_devices(
    client: TestClient, registry: DeviceRegistry
) -> None:
    """Clear only persisted view data after explicit confirmation."""
    cache = DeviceViewCache(registry.path)
    cache.write_view(
        "SERIAL",
        "health",
        {
            "serial": "SERIAL",
            "product": "Camera",
            "model": "M1",
            "firmware_version": "12",
            "observed_at": "2026-01-01T00:00:00Z",
        },
        1000,
    )
    socket = await connect(client)

    response = await command(socket, type="server/cache-clear")
    assert response["error"]["code"] == "invalid_request"
    for confirmation in (None, False, 1, "true"):
        response = await command(
            socket, type="server/cache-clear", confirmed=confirmation
        )
        assert response["error"]["code"] == "invalid_request"
    assert set(cache.read()["devices"]) == {"SERIAL"}

    assert await command(socket, type="server/cache-clear", confirmed=True) == {
        "id": 1,
        "result": None,
    }
    assert cache.read()["devices"] == {}
    assert registry.resolve("SERIAL").serial == "SERIAL"
    await socket.close()


async def test_acap_folder_settings_and_catalog(
    client: TestClient, registry: DeviceRegistry, tmp_path: Path
) -> None:
    """Persist and scan a server-side folder without changing discovery settings."""
    folder = tmp_path / "acaps"
    folder.mkdir()
    create_package(folder / "package.eap", signed=True)
    socket = await connect(client)
    response = await command(
        socket, type="server/configure", interfaces=None, acap_folder=str(folder)
    )
    assert response["result"]["acap_folder"] == str(folder)
    assert DeviceRegistry(registry.path).web_acap_folder() == str(folder)
    response = await command(socket, type="acap/scan")
    assert response["result"]["packages"][0]["signature"] == "present_unverified"
    assert response["result"]["packages"][0]["name"] == "example"
    response = await command(
        socket, type="server/configure", interfaces=None, acap_folder="relative"
    )
    assert response["error"]["code"] == "invalid_request"
    assert registry.web_acap_folder() == str(folder)
    response = await command(
        socket,
        type="server/configure",
        interfaces=None,
        acap_folder=str(tmp_path / "missing"),
    )
    assert response["error"]["message"] == (
        "ACAP folder does not exist or is not a directory."
    )
    assert registry.web_acap_folder() == str(folder)
    response = await command(
        socket, type="server/configure", interfaces=None, acap_folder=None
    )
    assert response["result"]["acap_folder"] is None
    await socket.close()


async def test_partial_server_settings_preserve_other_tabs(
    client: TestClient,
    registry: DeviceRegistry,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Save each group without overwriting newer settings from another tab."""
    monkeypatch.setattr(
        server_discovery,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "Ethernet", ("192.0.2.10",), True)],
    )
    monkeypatch.setattr(
        server_settings,
        "network_interfaces",
        lambda: [NetworkInterface("lan", "Ethernet", ("192.0.2.10",), True)],
    )
    tab_a = await connect(client)
    tab_b = await connect(client)
    assert (await command(tab_a, type="server/settings"))["result"]["selected"] is None
    await command(tab_b, type="server/configure", interfaces=["lan"])
    result = await command(tab_a, type="server/configure", acap_folder=str(tmp_path))
    assert result["result"]["selected"] == ["lan"]
    assert registry.web_discovery_interfaces() == ["lan"]
    result = await command(tab_b, type="server/configure", interfaces=None)
    assert result["result"]["acap_folder"] == str(tmp_path)
    assert registry.web_acap_folder() == str(tmp_path)
    for invalid in ({"interfaces": "lan"}, {"acap_folder": 1}, {"acap_folder": ""}):
        assert (await command(tab_a, type="server/configure", **invalid))["error"][
            "code"
        ] == "invalid_request"
    await command(tab_a, type="server/configure", acap_folder=None)
    assert registry.web_acap_folder() is None
    await tab_a.close()
    await tab_b.close()


async def test_browse_server_folders(client: TestClient, tmp_path: Path) -> None:
    """Browse directories without including files or changing saved settings."""
    (tmp_path / "Zebra").mkdir()
    (tmp_path / "alpha").mkdir()
    (tmp_path / "file.eap").write_bytes(b"package")
    (tmp_path / "link").symlink_to(tmp_path / "alpha", target_is_directory=True)
    resolved = await asyncio.to_thread(tmp_path.resolve)
    socket = await connect(client)
    result = await command(socket, type="server/browse-folders", path=str(tmp_path))
    assert result["result"] == {
        "path": str(resolved),
        "parent": str(resolved.parent),
        "directories": [
            {"name": name, "path": str(resolved / name)}
            for name in ("alpha", "link", "Zebra")
        ],
    }
    result = await command(
        socket, type="server/browse-folders", path=str(tmp_path / "alpha")
    )
    assert result["result"]["parent"] == str(resolved)
    assert result["result"]["directories"] == []
    result = await command(socket, type="server/browse-folders", path="relative")
    assert result["error"]["code"] == "invalid_request"
    result = await command(
        socket, type="server/browse-folders", path=str(tmp_path / "missing")
    )
    assert result["error"]["message"] == (
        "Cannot browse this folder; check its path and permissions."
    )
    result = await command(socket, type="server/browse-folders", path=None)
    assert result["result"]["path"] == str(Path.home().resolve())
    await socket.close()


def test_folder_browser_reports_limits_and_permission_errors(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Report oversized and inaccessible directories instead of hiding entries."""
    (tmp_path / "one").mkdir()
    (tmp_path / "two").mkdir()
    monkeypatch.setattr(server_settings, "MAX_FOLDER_ENTRIES", 1)
    with pytest.raises(OperationError, match="too many entries"):
        server_settings._browse_folders(str(tmp_path))
    monkeypatch.setattr(
        server_catalogs.os, "scandir", MagicMock(side_effect=PermissionError)
    )
    with pytest.raises(OperationError, match="check its path and permissions"):
        server_settings._browse_folders(str(tmp_path))
