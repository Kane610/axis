"""Read and write the saved device-view cache for WebSocket commands."""

import asyncio
from datetime import UTC, datetime
import logging
from typing import TYPE_CHECKING

from axis.application.errors import StorageError
from axis.web.server.coordination import _WebResult

if TYPE_CHECKING:
    from axis.application.records import DeviceRecord
    from axis.web.cache import DeviceViewCache

LOGGER = logging.getLogger(__name__)


async def _read_device_cache(
    cache: DeviceViewCache,
    record: DeviceRecord,
) -> _WebResult | dict[str, object]:
    try:
        views = (await asyncio.to_thread(cache.read))["devices"].get(record.serial, {})
    except StorageError as err:
        return _WebResult({"views": {}}, f"Saved view data is unavailable: {err}")
    return {"views": views}


def _cache_view(command: object) -> str | None:
    return (
        {
            "device/health": "health",
            "device/apis": "apis",
            "device/interfaces": "interfaces",
            "device/applications": "applications",
            "device/application-policy": "policy",
            "device/acap-updates": "updates",
        }.get(command)
        if isinstance(command, str)
        else None
    )


def _cache_view_data(view: str, result: object) -> object:
    if view != "updates":
        return result
    error_message = "Application update results have an invalid format."
    if not isinstance(result, list):
        raise StorageError(error_message)
    updates = []
    for update in result:
        if not isinstance(update, dict) or not isinstance(
            update.get("candidates"), list
        ):
            raise StorageError(error_message)
        candidate_versions = []
        for candidate in update["candidates"]:
            if (
                not isinstance(candidate, dict)
                or not isinstance(candidate.get("package"), dict)
                or not isinstance(candidate["package"].get("version"), str)
            ):
                raise StorageError(error_message)
            candidate_versions.append(candidate["package"]["version"])
        updates.append(
            {
                "name": update.get("name"),
                "version": update.get("version"),
                "status": update.get("status"),
                "candidate_versions": candidate_versions,
            }
        )
    return updates


async def _save_view_cache(
    cache: DeviceViewCache, serial: str, view: str, result: object
) -> object:
    try:
        await asyncio.to_thread(
            cache.write_view,
            serial,
            view,
            _cache_view_data(view, result),
            _now_milliseconds(),
        )
    except StorageError as err:
        LOGGER.warning("Could not save refreshed %s view for device %s.", view, serial)
        return _WebResult(
            result,
            f"This {view} refresh may not survive a server restart: {err}",
        )
    return result


def _now_milliseconds() -> int:
    return int(datetime.now(UTC).timestamp() * 1000)
