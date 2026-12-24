"""Provide a registry and a running web server for the web tests."""

from datetime import UTC, datetime
from typing import TYPE_CHECKING

import pytest

from app.application.records import (
    ConnectionSettings,
    DeviceRecord,
    DiscoverySnapshot,
)
from app.application.storage import DeviceRegistry
from app.web import server

from tests.app.web.helpers import TOKEN

if TYPE_CHECKING:
    from collections.abc import Callable
    from pathlib import Path
    from typing import Any

    from aiohttp.test_utils import TestClient


@pytest.fixture
def registry(tmp_path: Path) -> DeviceRegistry:
    """Supply one registered device with a private login."""
    registry = DeviceRegistry(tmp_path / "devices.toml")
    registry.upsert(
        DeviceRecord(
            "SERIAL",
            ConnectionSettings("camera.local", "root", "private-password"),
            alias="Front",
            discovery=DiscoverySnapshot(
                host="192.0.2.1", last_seen=datetime(2026, 1, 1, tzinfo=UTC)
            ),
        )
    )
    return registry


@pytest.fixture
async def client(
    aiohttp_client: Callable[..., Any], registry: DeviceRegistry
) -> TestClient:
    """Start an app with a known authority and access token."""
    return await aiohttp_client(server.create_app(registry, TOKEN, 8765))
