"""Persist reviewed device-view summaries beside the local device registry."""

from __future__ import annotations

from contextlib import contextmanager
import json
import math
import os
import stat
from typing import TYPE_CHECKING, Any, NoReturn
from urllib.parse import urlsplit
from uuid import uuid4

from app.application.errors import StorageError
from app.application.file_memory import FileMemory
from app.application.firmware_online import valid_folder_url

if TYPE_CHECKING:
    from collections.abc import Generator
    from pathlib import Path
    from types import ModuleType

if os.name == "posix":
    import fcntl as _fcntl

    fcntl: ModuleType | None = _fcntl
else:
    fcntl = None  # pragma: no cover - non-POSIX cache writes are tested separately

SCHEMA_VERSION = 1
MAX_CACHE_SIZE = 8 * 1024 * 1024
MAX_ENTRIES = 5000
MAX_TEXT_LENGTH = 2048
_VIEWS = {
    "health",
    "identity",
    "apis",
    "interfaces",
    "applications",
    "policy",
    "updates",
    "firmware_online",
}
_DEVICE_INFORMATION_FIELDS = {
    "architecture",
    "brand",
    "build_date",
    "firmware_version",
    "hardware_id",
    "product_full_name",
    "product_number",
    "product_short_name",
    "product_type",
    "product_variant",
    "serial_number",
    "soc",
    "soc_serial_number",
    "web_url",
}


def _fail(message: str) -> NoReturn:
    raise StorageError(message)


def _text(value: object) -> str:
    if not isinstance(value, str) or len(value) > MAX_TEXT_LENGTH:
        _fail("Device view cache contains invalid text.")
    return value


def _nullable_text(value: object) -> str | None:
    if value is None:
        return None
    return _text(value)


def _record(
    value: object, keys: set[str], *, allow_extra: bool = False
) -> dict[str, object]:
    if (
        not isinstance(value, dict)
        or not keys <= set(value)
        or (not allow_extra and set(value) != keys)
    ):
        _fail("Device view cache contains an unsupported record.")
    return {str(key): item for key, item in value.items()}


def _items(value: object) -> list[object]:
    if not isinstance(value, list) or len(value) > MAX_ENTRIES:
        _fail("Device view cache contains an invalid list.")
    return value


def _check_private_file(info: os.stat_result) -> None:
    # Reject extra hard links. A link count of 0 means a concurrent write
    # atomically replaced the file after it was opened; the open descriptor
    # still holds a complete earlier snapshot.
    if (
        not stat.S_ISREG(info.st_mode)
        or info.st_uid != os.getuid()
        or info.st_mode & 0o077
        or info.st_nlink > 1
    ):
        _fail("Device view cache must be an owner-only regular file.")


def _documentation_link(value: object) -> str:
    link = _text(value)
    if not link:
        return ""
    try:
        parsed = urlsplit(link)
        hostname = parsed.hostname
    except ValueError:
        _fail("Device view cache contains an unreviewed documentation link.")
    if (
        parsed.scheme not in ("http", "https")
        or not hostname
        or parsed.username is not None
        or parsed.password is not None
    ):
        _fail("Device view cache contains an unreviewed documentation link.")
    return link


def _merge_identity(
    previous: dict[str, Any], current: dict[str, Any]
) -> dict[str, Any]:
    """Keep earlier useful values when a verified read omits identity details."""
    unknown = {"", "unknown", "<unknown>", "none", "n/a"}
    merged = dict(current)
    for key in ("product", "model", "firmware_version"):
        if current[key].strip().casefold() in unknown and previous.get(key):
            merged[key] = previous[key]
    old_information = previous.get("device_information")
    information = current.get("device_information")
    if isinstance(old_information, dict):
        if information is None:
            merged["device_information"] = old_information
        elif isinstance(information, dict):
            merged["device_information"] = {
                key: (
                    old_information.get(key, value)
                    if value.strip().casefold() in unknown
                    else value
                )
                for key, value in information.items()
            }
    return merged


def _sanitize_view(  # noqa: PLR0911 - each cached view has a distinct validated shape
    view: str, value: object, serial: str, *, allow_extra: bool = False
) -> object:
    if view == "firmware_online":
        entry = _record(
            value,
            {"model", "version", "url", "checked_at", "attempted_at", "error"},
            allow_extra=allow_extra,
        )
        online_result = {
            key: _text(entry[key]) for key in ("model", "version", "url", "error")
        }
        if online_result["url"] and not valid_folder_url(online_result["url"]):
            _fail("Invalid firmware repository URL.")
        times: dict[str, object] = {}
        for key in ("checked_at", "attempted_at"):
            stamp = entry[key]
            if stamp is not None and (
                not isinstance(stamp, (int, float))
                or isinstance(stamp, bool)
                or not math.isfinite(stamp)
                or stamp < 0
            ):
                _fail("Invalid firmware check timestamp.")
            times[key] = stamp
        return {**online_result, **times}
    if view in {"health", "identity"}:
        keys = {"serial", "product", "model", "firmware_version", "observed_at"}
        if isinstance(value, dict) and "device_information" in value:
            keys.add("device_information")
        entry = _record(
            value,
            keys,
            allow_extra=allow_extra,
        )
        result: dict[str, object] = {
            key: _text(entry[key])
            for key in ("serial", "product", "model", "firmware_version", "observed_at")
        }
        if "device_information" in entry:
            information = entry["device_information"]
            result["device_information"] = (
                {
                    key: _text(item)
                    for key, item in _record(
                        information,
                        _DEVICE_INFORMATION_FIELDS,
                        allow_extra=allow_extra,
                    ).items()
                    if key in _DEVICE_INFORMATION_FIELDS
                }
                if information is not None
                else None
            )
        if view == "identity" and result["serial"] != serial:
            _fail("Device identity cache does not match the saved serial.")
        return result
    if view == "apis":
        api_result: list[dict[str, object]] = []
        for item in _items(value):
            keys = {"id", "name", "version", "status", "doc_link"}
            if isinstance(item, dict) and "interface_name" in item:
                keys.add("interface_name")
            entry = _record(
                item,
                keys,
                allow_extra=allow_extra,
            )
            api_result.append(
                {
                    "id": _text(entry["id"]),
                    "name": _text(entry["name"]),
                    "version": _text(entry["version"]),
                    "status": _text(entry["status"]),
                    "doc_link": _documentation_link(entry["doc_link"]),
                }
            )
            if "interface_name" in entry:
                api_result[-1]["interface_name"] = _text(entry["interface_name"])
        return api_result
    if view == "interfaces":
        interface_result: list[dict[str, object]] = []
        keys = {
            "name",
            "supported",
            "api_id",
            "api_version",
            "initialized",
            "items",
            "listed",
            "probe_attempted",
            "probe_succeeded",
        }
        for item in _items(value):
            entry = _record(item, keys, allow_extra=allow_extra)
            if (
                any(
                    type(entry[key]) is not bool
                    for key in (
                        "supported",
                        "initialized",
                        "listed",
                        "probe_attempted",
                        "probe_succeeded",
                    )
                )
                or type(entry["items"]) is not int
                or entry["items"] < 0
            ):
                _fail("Device view cache contains invalid interface support data.")
            interface_result.append(
                {
                    **{
                        key: _text(entry[key])
                        for key in ("name", "api_id", "api_version")
                    },
                    **{
                        key: entry[key]
                        for key in (
                            "supported",
                            "initialized",
                            "items",
                            "listed",
                            "probe_attempted",
                            "probe_succeeded",
                        )
                    },
                }
            )
        return interface_result
    if view == "applications":
        application_result: list[dict[str, object]] = []
        for item in _items(value):
            keys = {"name", "nice_name", "status", "version", "signature_status"}
            if isinstance(item, dict) and "vendor" in item:
                keys.add("vendor")
            entry = _record(item, keys, allow_extra=allow_extra)
            application_result.append(
                {
                    "name": _text(entry["name"]),
                    "nice_name": _text(entry["nice_name"]),
                    "status": _text(entry["status"]),
                    "version": _text(entry["version"]),
                    "signature_status": _nullable_text(entry["signature_status"]),
                }
            )
            if "vendor" in entry:
                application_result[-1]["vendor"] = _text(entry["vendor"])
        return application_result
    if view == "policy":
        if type(value) is not bool:
            _fail("Device view cache contains invalid application policy data.")
        return value
    if view == "updates":
        update_result: list[dict[str, object]] = []
        for item in _items(value):
            entry = _record(
                item,
                {"name", "version", "status", "candidate_versions"},
                allow_extra=allow_extra,
            )
            update_result.append(
                {
                    "name": _text(entry["name"]),
                    "version": _text(entry["version"]),
                    "status": _text(entry["status"]),
                    "candidate_versions": [
                        _text(version)
                        for version in _items(entry["candidate_versions"])
                    ],
                }
            )
        return update_result
    _fail("Unsupported device view cache section.")


def _validate_snapshot(value: object) -> dict[str, Any]:
    if not isinstance(value, dict) or set(value) != {"schema_version", "devices"}:
        _fail("Device view cache has an unsupported format.")
    if (
        type(value["schema_version"]) is not int
        or value["schema_version"] != SCHEMA_VERSION
    ):
        _fail("Device view cache uses an unsupported format version.")
    devices = value["devices"]
    if not isinstance(devices, dict) or len(devices) > MAX_ENTRIES:
        _fail("Device view cache has an invalid device list.")
    validated: dict[str, Any] = {}
    for serial, views in devices.items():
        if (
            not isinstance(serial, str)
            or not serial
            or len(serial) > MAX_TEXT_LENGTH
            or not isinstance(views, dict)
        ):
            _fail("Device view cache has an invalid device entry.")
        validated[serial] = {}
        for view, cached in views.items():
            if view not in _VIEWS:
                _fail("Device view cache contains an unsupported view.")
            entry = _record(cached, {"refreshed_at", "data"})
            refreshed_at = entry["refreshed_at"]
            if (
                isinstance(refreshed_at, bool)
                or not isinstance(refreshed_at, (int, float))
                or not math.isfinite(refreshed_at)
                or refreshed_at < 0
            ):
                _fail("Device view cache contains an invalid refresh time.")
            validated[serial][view] = {
                "refreshed_at": refreshed_at,
                "data": _sanitize_view(view, entry["data"], serial),
            }
    return {"schema_version": SCHEMA_VERSION, "devices": validated}


class DeviceViewCache:
    """Keep an allowlisted, atomic cache separate from saved device credentials.

    The file is read and checked again only when it has changed. Snapshots are
    shared between readers and are never changed once read: writers build a new
    one with ``_editable``.
    """

    def __init__(self, registry_path: Path) -> None:
        """Derive a separate cache path without reading or creating files."""
        self.path = registry_path.with_name(registry_path.name + ".web-cache.json")
        self._memory = FileMemory[dict[str, Any]]()

    @staticmethod
    def _empty() -> dict[str, Any]:
        return {"schema_version": SCHEMA_VERSION, "devices": {}}

    def _read(self) -> dict[str, Any]:
        try:
            descriptor = os.open(self.path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
        except FileNotFoundError:
            return self._empty()
        except OSError:
            _fail("Cannot read device view cache; check its permissions.")
        try:
            with os.fdopen(descriptor, "rb") as handle:
                info = os.fstat(handle.fileno())
                _check_private_file(info)
                if info.st_size > MAX_CACHE_SIZE:
                    _fail("Device view cache exceeds the supported size.")
                try:
                    value = json.loads(handle.read(MAX_CACHE_SIZE + 1))
                except UnicodeError, ValueError:
                    _fail("Device view cache is unreadable or corrupt.")
        except OSError:
            _fail("Cannot read device view cache; check its permissions.")
        return _validate_snapshot(value)

    def read(self) -> dict[str, Any]:
        """Return validated cached views, or an empty snapshot when none exists.

        The result is shared with other readers and must not be changed.
        """
        try:
            info = self.path.lstat()
        except OSError:
            return self._read()
        snapshot = self._memory.recall(info)
        if snapshot is None:
            snapshot = self._read()
            self._memory.keep(info, snapshot)
        return snapshot

    def _editable(self) -> dict[str, Any]:
        """Return a snapshot whose devices and views can be added or removed.

        The data inside each view is still shared and must be replaced whole.
        """
        snapshot = self.read()
        return {
            **snapshot,
            "devices": {
                serial: dict(views) for serial, views in snapshot["devices"].items()
            },
        }

    def write_view(
        self, serial: str, view: str, value: object, refreshed_at: float
    ) -> None:
        """Atomically save only reviewed fields for one successful view refresh."""
        if (
            not isinstance(serial, str)
            or not serial
            or len(serial) > MAX_TEXT_LENGTH
            or view not in _VIEWS
            or isinstance(refreshed_at, bool)
            or not isinstance(refreshed_at, (int, float))
            or not math.isfinite(refreshed_at)
            or refreshed_at < 0
        ):
            _fail("Invalid device view cache update.")
        clean = _sanitize_view(view, value, serial, allow_extra=True)
        with self._locked():
            snapshot = self._editable()
            if view == "health" and isinstance(clean, dict):
                views = snapshot["devices"].setdefault(serial, {})
                previous = views.get("health")
                if previous is not None and any(
                    previous["data"][key] != clean[key]
                    for key in ("serial", "product", "model", "firmware_version")
                ):
                    snapshot["devices"][serial] = {
                        key: value
                        for key, value in views.items()
                        if key in {"identity", "firmware_online"}
                    }
                if clean["serial"] == serial:
                    prior = (
                        snapshot["devices"][serial].get("identity", {}).get("data", {})
                    )
                    identity = _merge_identity(prior, clean)
                    snapshot["devices"][serial]["identity"] = {
                        "refreshed_at": refreshed_at,
                        "data": identity,
                    }
            snapshot["devices"].setdefault(serial, {})[view] = {
                "refreshed_at": refreshed_at,
                "data": clean,
            }
            self._write(snapshot)

    def invalidate_device(self, serial: str) -> None:
        """Discard device views but retain last-known verified identity."""
        if not isinstance(serial, str) or not serial:
            _fail("Invalid device view cache identity.")
        with self._locked():
            snapshot = self._editable()
            views = snapshot["devices"].get(serial)
            if views is not None:
                identity = views.get("identity")
                if identity is None:
                    health = views.get("health")
                    if health and health["data"]["serial"] == serial:
                        identity = health
                retained = {
                    key: value
                    for key, value in views.items()
                    if key == "firmware_online"
                }
                if identity is not None:
                    retained["identity"] = identity
                if retained:
                    snapshot["devices"][serial] = retained
                else:
                    snapshot["devices"].pop(serial)
                self._write(snapshot)

    def remove_device(self, serial: str) -> None:
        """Remove one device's saved view data without changing other entries."""
        if not isinstance(serial, str) or not serial:
            _fail("Invalid device view cache identity.")
        with self._locked():
            snapshot = self._editable()
            if snapshot["devices"].pop(serial, None) is not None:
                self._write(snapshot)

    def retain_devices(self, serials: set[str]) -> None:
        """Remove cached records for devices no longer present in the registry."""
        if any(
            not isinstance(serial, str) or not serial or len(serial) > MAX_TEXT_LENGTH
            for serial in serials
        ):
            _fail("Invalid device view cache identities.")
        with self._locked():
            snapshot = self._editable()
            devices = snapshot["devices"]
            retained = {
                serial: views for serial, views in devices.items() if serial in serials
            }
            if len(retained) != len(devices):
                snapshot["devices"] = retained
                self._write(snapshot)

    def clear(self) -> None:
        """Remove all saved view data while leaving the registry untouched."""
        with self._locked():
            try:
                try:
                    descriptor = os.open(
                        self.path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK
                    )
                except FileNotFoundError:
                    return
                with os.fdopen(descriptor, "rb") as handle:
                    _check_private_file(os.fstat(handle.fileno()))
                self.path.unlink(missing_ok=True)
            except OSError:
                _fail("Cannot clear device view cache; check its permissions.")

    @contextmanager
    def _locked(self) -> Generator[None]:
        if fcntl is None:
            _fail("Device view cache writes require POSIX advisory locking.")
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            descriptor = os.open(
                self.path.with_name(self.path.name + ".lock"),
                os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW,
                0o600,
            )
            with os.fdopen(descriptor, "rb") as handle:
                _check_private_file(os.fstat(handle.fileno()))
                fcntl.flock(handle.fileno(), fcntl.LOCK_EX)
                try:
                    yield
                finally:
                    fcntl.flock(handle.fileno(), fcntl.LOCK_UN)
        except OSError:
            _fail("Cannot lock device view cache; check its permissions.")

    def _write(self, snapshot: dict[str, Any]) -> None:
        pending = self.path.with_name(f".{self.path.name}.{uuid4().hex}.pending")
        try:
            contents = json.dumps(
                snapshot, ensure_ascii=True, separators=(",", ":")
            ).encode()
        except TypeError, ValueError:
            _fail("Cannot save device view cache; check its permissions and retry.")
        if len(contents) > MAX_CACHE_SIZE:
            _fail("Device view cache exceeds the supported size.")
        try:
            descriptor = os.open(
                pending, os.O_CREAT | os.O_EXCL | os.O_WRONLY | os.O_NOFOLLOW, 0o600
            )
            try:
                with os.fdopen(descriptor, "wb") as handle:
                    os.fchmod(handle.fileno(), 0o600)
                    handle.write(contents)
                    handle.flush()
                    os.fsync(handle.fileno())
                os.replace(pending, self.path)
                # Other writers wait for the lock, so this is still our file.
                self._memory.keep(self.path.lstat(), snapshot, just_written=True)
            finally:
                pending.unlink(missing_ok=True)
        except OSError, TypeError, ValueError:
            _fail("Cannot save device view cache; check its permissions and retry.")
