"""Provide a saved device and a fake device for tests of device operations."""

from typing import TYPE_CHECKING
from unittest.mock import AsyncMock, MagicMock

import pytest

from axis.application import operations
from axis.application.records import ConnectionSettings, DeviceRecord
from axis.models.pwdgrp_cgi import User

if TYPE_CHECKING:
    from axis.models.configuration import Configuration


@pytest.fixture
def record() -> DeviceRecord:
    """Provide complete persisted connection settings."""
    return DeviceRecord(
        serial="SERIAL",
        config=ConnectionSettings(
            host="camera.local", username="root", password="very-secret-value"
        ),
        alias="Front",
        model="Cached model",
    )


@pytest.fixture
def device(monkeypatch: pytest.MonkeyPatch) -> MagicMock:
    """Mock device transport, retaining real operation-owned aiohttp sessions."""
    instance = MagicMock()
    vapix = instance.vapix
    vapix.serial_number = "CURRENT"
    vapix.product_number = "M1234"
    vapix.product_full_name = "AXIS M1234"
    vapix.firmware_version = "12.1"
    vapix.initialize = AsyncMock()
    for handler in (
        vapix.basic_device_info,
        vapix.api_discovery,
        vapix.params,
        vapix.params.property_handler,
        vapix.params.brand_handler,
        vapix.event_instances,
    ):
        handler.update = AsyncMock(return_value=True)
        handler.items.return_value = {}
        handler.values.return_value = []
    vapix.users.list = AsyncMock(
        return_value={
            "alice": User("alice", admin=False, operator=False, viewer=True, ptz=False)
        }
    )
    vapix.users.create = AsyncMock(return_value="Created account.")
    vapix.users.modify = AsyncMock(return_value="Modified account.")
    vapix.users.delete = AsyncMock(return_value="Removed account.")
    vapix.inspect_interfaces = AsyncMock(return_value={})
    instance.stream.connection_status_callback = []
    instance.stream.background_tasks = set()

    def construct(config: Configuration) -> MagicMock:
        instance.config = config
        instance.connector = config.session.connector
        return instance

    monkeypatch.setattr(operations, "AxisDevice", construct)
    return instance
