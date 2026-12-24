"""Provide a saved device and files for the tests of the commands of its services."""

import json
from typing import TYPE_CHECKING

import pytest

from app.application.records import ConnectionSettings, DeviceRecord
from app.cli.runtime import Runtime

if TYPE_CHECKING:
    from collections.abc import Callable, Iterator
    from pathlib import Path


@pytest.fixture
def runtime(tmp_path: Path) -> Iterator[Runtime]:
    """Provide a private registry with one saved device."""
    value = Runtime(config_path=tmp_path / "devices.toml")
    value.registry.upsert(
        DeviceRecord("SERIAL", ConnectionSettings("camera.local", "root", "x"), "door")
    )
    with value.runner:
        yield value


@pytest.fixture
def files(tmp_path: Path) -> Callable[[str, object], str]:
    """Write a file, as JSON unless it is text, and return its path."""

    def write(name: str, content: object) -> str:
        path = tmp_path / name
        path.write_text(content if isinstance(content, str) else json.dumps(content))
        return str(path)

    return write
