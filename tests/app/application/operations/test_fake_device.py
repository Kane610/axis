"""Test that the fake device rejects what a real device does not have."""

from unittest.mock import AsyncMock, MagicMock

import pytest

from axis.interfaces.firmware_management import FirmwareManagementHandler


@pytest.mark.parametrize(
    "path",
    [
        "vapix",
        "vapix.users",
        "vapix.firmware_management",
        "vapix.params.property_handler",
        "vapix.device_configuration",
        "stream",
    ],
)
def test_unknown_names_are_rejected(device: MagicMock, path: str) -> None:
    """A misspelled method can neither be called nor given a fake answer."""
    fake = device
    for name in path.split("."):
        fake = getattr(fake, name)
    with pytest.raises(AttributeError):
        fake.misspelled()
    with pytest.raises(AttributeError):
        fake.misspelled = AsyncMock()


def test_handlers_look_real(device: MagicMock) -> None:
    """A fake handler has the real handler's type, and its requests are awaited."""
    handler = device.vapix.firmware_management
    assert isinstance(handler, FirmwareManagementHandler)
    assert isinstance(handler.reboot, AsyncMock)
