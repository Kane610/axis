"""Provide fixtures shared by the application tests."""

import pytest

from axis.application import file_memory


@pytest.fixture
def settled(monkeypatch: pytest.MonkeyPatch) -> None:
    """Treat a file written a moment ago as one that was last changed long ago."""
    monkeypatch.setattr(file_memory, "SETTLE_NANOSECONDS", 0)
