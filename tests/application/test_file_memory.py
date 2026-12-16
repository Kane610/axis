"""Check that remembered file contents are dropped as soon as the file changes."""

import os
import time
from typing import TYPE_CHECKING

import pytest

from axis.application import file_memory
from axis.application.file_memory import FileMemory

if TYPE_CHECKING:
    from pathlib import Path


@pytest.fixture
def file(tmp_path: Path) -> Path:
    """Provide a small file."""
    path = tmp_path / "file"
    path.write_text("one")
    return path


@pytest.fixture
def settled(monkeypatch: pytest.MonkeyPatch) -> None:
    """Treat a new file as one that was last changed long ago."""
    monkeypatch.setattr(file_memory, "SETTLE_NANOSECONDS", 0)


def test_recall_needs_contents(file: Path) -> None:
    """Nothing is known about a file before it was read."""
    assert FileMemory[str]().recall(file.stat()) is None


@pytest.mark.usefixtures("settled")
@pytest.mark.parametrize("change", ["edit", "replace", "permissions", "timestamp"])
def test_changes_are_noticed(file: Path, change: str) -> None:
    """Each way to change a file makes its remembered contents unusable."""
    memory = FileMemory[str]()
    memory.keep(file.stat(), "one")
    assert memory.recall(file.stat()) == "one"
    if change == "edit":
        file.write_text("other")
    elif change == "replace":
        other = file.with_name("other")
        other.write_text("two")
        other.replace(file)
    elif change == "permissions":
        time.sleep(0.05)  # Let the file system's clock move on.
        file.chmod(0o400)
    else:
        os.utime(file, ns=(0, 0))
    assert memory.recall(file.stat()) is None


def test_recent_changes_are_not_trusted(
    file: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Remember a file only once another change would leave a different timestamp."""
    memory = FileMemory[str]()
    info = file.stat()
    monkeypatch.setattr(file_memory.time, "time_ns", lambda: info.st_ctime_ns + 10)
    memory.keep(info, "one")
    assert memory.recall(info) is None
    memory.keep(info, "one", just_written=True)
    assert memory.recall(info) == "one"
