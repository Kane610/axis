"""Provide a saved device and a fake device for tests of device operations."""

from functools import cache
from inspect import getattr_static, iscoroutinefunction
from typing import Any
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.application import operations
from app.application.records import ConnectionSettings, DeviceRecord
from axis.device import AxisDevice
from axis.interfaces.api_handler import ApiHandler
from axis.interfaces.vapix import Vapix
from axis.models.configuration import Configuration
from axis.models.pwdgrp_cgi import User
from axis.stream_manager import StreamManager


class StrictMock(MagicMock):
    """Fake a device that only has the attributes and methods of the real one.

    A misspelled or removed method fails the test instead of being accepted.
    Handlers are faked when a test first uses them, so a test only pays for
    the handlers it needs.
    """

    def _get_child_mock(self, /, **kwargs: Any) -> Any:
        """Give the fake of a real handler the same limits as that handler."""
        real = self.__dict__.get("_real")
        child = getattr_static(real, kwargs.get("name") or "", None)
        if isinstance(child, (ApiHandler, StreamManager, Vapix)):
            return strict_mock(child, **kwargs)
        if iscoroutinefunction(child):
            return AsyncMock(**kwargs)
        return MagicMock(**kwargs)


@cache
def attribute_names(real: object) -> list[str]:
    """List what a real object has, once for all tests."""
    return dir(real)


def strict_mock(real: object, **kwargs: Any) -> StrictMock:
    """Fake a real object, including the handlers it owns.

    The mock gets a list of names because it would otherwise inspect the whole
    object again for every test.
    """
    # The fixture adds the connector of the operation's session to the device.
    limit = "spec" if isinstance(real, AxisDevice) else "spec_set"
    fake = StrictMock(**{limit: attribute_names(real)}, **kwargs)
    fake.__dict__["_spec_class"] = type(real)
    fake.__dict__["_real"] = real
    return fake


@pytest.fixture(scope="session")
def real_device() -> AxisDevice:
    """Provide the real device that fake devices are compared with.

    It is never used to send requests.
    """
    device = AxisDevice(
        Configuration(MagicMock(), "camera.local", username="root", password="unused")
    )
    device.vapix.interfaces()  # Creates the handlers that wait for their first use.
    return device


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
def device(monkeypatch: pytest.MonkeyPatch, real_device: AxisDevice) -> MagicMock:
    """Mock device transport, retaining real operation-owned aiohttp sessions."""
    instance = strict_mock(real_device)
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

    monkeypatch.setattr(operations.connection, "AxisDevice", construct)
    return instance
