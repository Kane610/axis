"""Pass cache-change notices from one browser to every other connected browser.

When one browser clears the saved device-view data, sees a device change
identity, or loses a device, the others must drop what they show for it. The
browser that noticed sends a ``cache/notify`` command; the server checks it and
forwards a ``cache/changed`` message to the other authenticated WebSockets, so
browsers on other computers hear about it too.
"""

import logging
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from collections.abc import Iterable

    from aiohttp import web

LOGGER = logging.getLogger(__name__)
MAX_SERIAL_LENGTH = 128


def _cache_change(value: object) -> dict[str, str] | None:
    """Return the notice with only its known fields, or None if it is invalid."""
    if not isinstance(value, dict):
        return None
    kind = value.get("type")
    if kind == "cache-cleared":
        return {"type": kind}
    serial = value.get("serial")
    if (
        kind in ("device-changed", "device-removed")
        and isinstance(serial, str)
        and 0 < len(serial) <= MAX_SERIAL_LENGTH
    ):
        return {"type": kind, "serial": serial}
    return None


async def _relay_cache_change(
    sockets: Iterable[web.WebSocketResponse],
    sender: web.WebSocketResponse,
    change: dict[str, str],
) -> None:
    """Send the notice to every socket except the one it came from."""
    for socket in tuple(sockets):
        if socket is sender or socket.closed:
            continue
        try:
            await socket.send_json({"type": "cache/changed", "result": change})
        except ConnectionError:
            LOGGER.debug("Web client disconnected before a cache notice.")
