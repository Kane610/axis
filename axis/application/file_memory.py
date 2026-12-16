"""Remember what was read from a file until the file changes.

A long-running application can then use a file as its source of truth without
parsing it for every use, and still notice changes made by other programs.
"""

import time
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    import os

SETTLE_NANOSECONDS = 1_000_000_000


class FileMemory[T]:
    """Hold the contents last read from one file.

    Callers pass the file's status from before they read it, so that a change
    made during the read is noticed the next time.
    """

    def __init__(self) -> None:
        """Start without any remembered contents."""
        self._kept: tuple[tuple[int, ...], T] | None = None

    def recall(self, info: os.stat_result) -> T | None:
        """Return the remembered contents if the file is still the same."""
        kept = self._kept
        return kept[1] if kept is not None and kept[0] == _identity(info) else None

    def keep(
        self, info: os.stat_result, contents: T, *, just_written: bool = False
    ) -> None:
        """Remember contents, unless the file changed too recently to be sure.

        Two changes in quick succession can leave the same timestamp. Pass
        ``just_written`` only for contents this program wrote itself, with the
        file's status taken before it let other writers in.
        """
        if just_written or time.time_ns() - info.st_ctime_ns >= SETTLE_NANOSECONDS:
            self._kept = (_identity(info), contents)


def _identity(info: os.stat_result) -> tuple[int, ...]:
    """Combine what changes when a file is edited, replaced, or given new permissions."""
    return (
        info.st_dev,
        info.st_ino,
        info.st_size,
        info.st_mtime_ns,
        info.st_ctime_ns,
    )
