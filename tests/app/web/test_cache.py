"""Verify the reviewed device-view cache schema and private file handling."""

from __future__ import annotations

from dataclasses import fields
import json
import os
import stat
import time
from typing import TYPE_CHECKING
from unittest.mock import patch

import pytest

from app.application.errors import StorageError
from app.application.firmware_online import PublishedFirmware
import app.web.cache as cache_module
from app.web.cache import SCHEMA_VERSION, DeviceViewCache
from axis.models.basic_device_info import DeviceInformation

if TYPE_CHECKING:
    from pathlib import Path


@pytest.fixture
def cache(tmp_path: Path) -> DeviceViewCache:
    """Use a separate cache next to a hypothetical registry."""
    return DeviceViewCache(tmp_path / "devices.toml")


def _other_server(cache: DeviceViewCache) -> DeviceViewCache:
    """Open the same file without knowing anything about its contents."""
    return DeviceViewCache(cache.path.with_name("devices.toml"))


def _health(serial: str = "SERIAL") -> dict[str, str]:
    return {
        "serial": serial,
        "product": "Camera",
        "model": "Model",
        "firmware_version": "1.0",
        "observed_at": "2026-01-01T00:00:00Z",
    }


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("url", "https://other.invalid/A9161/"),
        ("url", "https://ftp.axis.com/pub/axis/software/PACS/../"),
        ("url", "https://ftp.axis.com/pub/axis/software/PACS/A9161/extra/"),
        ("checked_at", True),
        ("attempted_at", -1),
        ("checked_at", float("inf")),
    ],
)
def test_online_cache_rejects_unreviewed_urls_and_times(cache, field, value):
    """A cached result cannot redirect public checks or smuggle invalid timestamps."""
    data = PublishedFirmware("A9161").public() | {field: value}
    with pytest.raises(StorageError):
        cache.write_view("SERIAL", "firmware_online", data, 100)


def test_cache_retains_reported_health_identity(cache: DeviceViewCache) -> None:
    """Keep a mismatching reported serial so the UI can show its warning."""
    cache.write_view("SERIAL", "health", _health("OTHER"), 1000)
    assert cache.read()["devices"]["SERIAL"]["health"]["data"]["serial"] == "OTHER"


def test_cache_retains_api_interface_bindings(cache: DeviceViewCache) -> None:
    """Keep local API destinations without persisting unrelated interface data."""
    api = {
        "id": "mqtt-client",
        "name": "MQTT Client",
        "version": "1.0",
        "status": "official",
        "doc_link": "",
        "interface_name": "mqtt",
    }
    cache.write_view("SERIAL", "apis", [api | {"raw_response": "discard"}], 1000)
    assert cache.read()["devices"]["SERIAL"]["apis"]["data"] == [api]
    with pytest.raises(StorageError, match="invalid text"):
        cache.write_view(
            "SERIAL", "apis", [api | {"interface_name": {"invalid": True}}], 2000
        )
    assert cache.read()["devices"]["SERIAL"]["apis"]["data"] == [api]


@pytest.mark.parametrize("legacy", [False, True])
def test_cache_retains_all_basic_device_information(
    cache: DeviceViewCache, legacy: bool
) -> None:
    """Persist every reviewed identity field, excluding unrelated nested data."""
    information = (
        None
        if legacy
        else {
            item.name: item.name
            for item in fields(DeviceInformation)
            if item.name != "id"
        }
    )
    expected = _health() | {"device_information": information}
    cache.write_view(
        "SERIAL",
        "health",
        expected
        | {
            "device_information": (
                information | {"password": "discard"}
                if information is not None
                else None
            )
        },
        1000,
    )
    assert cache.read()["devices"]["SERIAL"]["health"]["data"] == expected
    assert "discard" not in cache.path.read_text()


@pytest.mark.parametrize("information", ["invalid", {}, {"architecture": None}])
def test_cache_rejects_malformed_basic_device_information(
    cache: DeviceViewCache, information: object
) -> None:
    """Malformed identity details cannot replace a readable prior snapshot."""
    cache.write_view("SERIAL", "health", _health(), 1000)
    with pytest.raises(StorageError, match="unsupported record"):
        cache.write_view(
            "SERIAL", "health", _health() | {"device_information": information}, 2000
        )
    assert cache.read()["devices"]["SERIAL"]["health"]["data"] == _health()


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("serial", "OTHER"),
        ("product", "Other camera"),
        ("model", "Other model"),
        ("firmware_version", "2.0"),
    ],
)
def test_health_identity_or_firmware_change_invalidates_other_views(
    cache: DeviceViewCache, field: str, value: str
) -> None:
    """Keep the new health result while dropping summaries from another identity."""
    cache.write_view("SERIAL", "health", _health(), 1000)
    cache.write_view("SERIAL", "apis", [], 1000)
    cache.write_view("SERIAL", "interfaces", [], 1000)
    updated = _health()
    updated[field] = value

    cache.write_view("SERIAL", "health", updated, 2000)

    device_views = cache.read()["devices"]["SERIAL"]
    assert set(device_views) == {"health", "identity"}
    assert device_views["health"]["data"] == updated
    assert device_views["identity"]["data"] == (
        _health() if field == "serial" else updated
    )


def _write_snapshot(cache: DeviceViewCache, snapshot: object) -> bytes:
    contents = json.dumps(snapshot).encode()
    cache.path.write_bytes(contents)
    cache.path.chmod(0o600)
    return contents


def test_identity_retains_known_fields_and_rejects_mismatched_serial(
    cache: DeviceViewCache,
) -> None:
    """Partial and mismatched reads must not replace verified identity details."""
    information = {
        item.name: item.name for item in fields(DeviceInformation) if item.name != "id"
    }
    original = _health() | {"device_information": information}
    cache.write_view("SERIAL", "health", original, 1)
    partial = _health() | {
        "product": "unknown",
        "firmware_version": "",
        "device_information": information | {"hardware_id": "", "soc": "new soc"},
    }
    cache.write_view("SERIAL", "health", partial, 2)
    saved = cache.read()["devices"]["SERIAL"]["identity"]
    assert saved["data"]["product"] == "Camera"
    assert saved["data"]["firmware_version"] == "1.0"
    assert saved["data"]["device_information"]["hardware_id"] == "hardware_id"
    assert saved["data"]["device_information"]["soc"] == "new soc"
    cache.write_view("SERIAL", "health", _health() | {"device_information": None}, 2)
    saved = cache.read()["devices"]["SERIAL"]["identity"]
    assert saved["data"]["device_information"]["hardware_id"] == "hardware_id"
    cache.write_view("SERIAL", "health", _health("OTHER"), 3)
    assert cache.read()["devices"]["SERIAL"]["identity"] == saved
    cache.invalidate_device("SERIAL")
    assert cache.read()["devices"]["SERIAL"] == {"identity": saved}
    cache.clear()
    assert cache.read()["devices"] == {}


def test_invalid_identity_updates_are_rejected(cache: DeviceViewCache) -> None:
    """A cached identity cannot be assigned to another device or empty serial."""
    with pytest.raises(StorageError, match="does not match"):
        cache.write_view("SERIAL", "identity", _health("OTHER"), 1)
    with pytest.raises(StorageError, match="Invalid device view cache identity"):
        cache.invalidate_device("")


@pytest.mark.parametrize("serial", ["SERIAL", "OTHER"])
def test_invalidate_migrates_only_matching_legacy_health(
    cache: DeviceViewCache, serial: str
) -> None:
    """Existing caches without identity retain only health for the saved serial."""
    health = {"refreshed_at": 1, "data": _health(serial)}
    _write_snapshot(
        cache,
        {"schema_version": SCHEMA_VERSION, "devices": {"SERIAL": {"health": health}}},
    )
    cache.invalidate_device("SERIAL")
    assert cache.read()["devices"] == (
        {"SERIAL": {"identity": health}} if serial == "SERIAL" else {}
    )


def test_missing_cache_is_empty_and_writes_private_allowlisted_views(
    cache: DeviceViewCache,
) -> None:
    """Create the owner-only file and exclude fields not approved for persistence."""
    assert cache.read() == {"schema_version": SCHEMA_VERSION, "devices": {}}
    cache.write_view("SERIAL", "health", _health(), 1000)
    cache.write_view(
        "SERIAL",
        "apis",
        [
            {
                "id": "api",
                "name": "API",
                "version": "1",
                "status": "active",
                "doc_link": "https://docs.example/api",
                "password": "discard",
            },
            {
                "id": "empty-doc",
                "name": "No docs",
                "version": "",
                "status": "",
                "doc_link": "",
            },
        ],
        2000,
    )
    cache.write_view(
        "SERIAL",
        "applications",
        [
            {
                "name": "app",
                "nice_name": "App",
                "status": "Running",
                "version": "1",
                "signature_status": None,
            }
        ],
        2000,
    )
    saved = cache.read()
    assert saved["devices"]["SERIAL"]["health"] == {
        "refreshed_at": 1000,
        "data": _health(),
    }
    assert saved["devices"]["SERIAL"]["apis"]["data"][0] == {
        "id": "api",
        "name": "API",
        "version": "1",
        "status": "active",
        "doc_link": "https://docs.example/api",
    }
    assert saved["devices"]["SERIAL"]["apis"]["data"][1]["doc_link"] == ""
    assert (
        saved["devices"]["SERIAL"]["applications"]["data"][0]["signature_status"]
        is None
    )
    assert stat.S_IMODE(cache.path.stat().st_mode) == 0o600


def test_cache_size_boundary_preserves_previous_snapshot(
    cache: DeviceViewCache, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Measure serialized bytes, preserving prior data after an oversized update."""
    data = [{"id": "a", "name": "é", "version": "", "status": "", "doc_link": ""}]
    cache.write_view("SERIAL", "apis", data, 1)
    original = cache.path.read_bytes()
    monkeypatch.setattr(cache_module, "MAX_CACHE_SIZE", len(original))
    cache.write_view("SERIAL", "apis", data, 1)
    assert cache.path.read_bytes() == original
    with pytest.raises(StorageError, match="exceeds the supported size"):
        cache.write_view("SERIAL", "apis", [data[0] | {"name": "éé"}], 1)
    assert cache.path.read_bytes() == original
    assert cache.read()["devices"]["SERIAL"]["apis"]["data"] == data
    cache.write_view("SERIAL", "apis", [data[0] | {"name": "a"}], 1)
    assert cache.read()["devices"]["SERIAL"]["apis"]["data"][0]["name"] == "a"


def test_cache_rejects_real_oversized_snapshot(cache: DeviceViewCache) -> None:
    """Reject an otherwise valid large API list instead of writing unreadable data."""
    cache.write_view("SERIAL", "apis", [], 1)
    original = cache.path.read_bytes()
    entry = {"id": "a", "name": "x" * 2048, "version": "", "status": "", "doc_link": ""}
    with pytest.raises(StorageError, match="exceeds the supported size"):
        cache.write_view("SERIAL", "apis", [entry] * 5000, 1)
    assert cache.path.read_bytes() == original
    assert cache.read()["devices"]["SERIAL"]["apis"]["data"] == []


def test_cache_sanitizes_supported_view_sections(cache: DeviceViewCache) -> None:
    """Allow only the documented fields and primitive values for each view."""
    cache.write_view(
        "SERIAL",
        "interfaces",
        [
            {
                "name": "Light",
                "supported": True,
                "api_id": "light",
                "api_version": "1",
                "initialized": True,
                "items": 2,
                "listed": True,
                "probe_attempted": True,
                "probe_succeeded": True,
                "raw_response": {"secret": "excluded"},
            }
        ],
        1000,
    )
    cache.write_view(
        "SERIAL",
        "applications",
        [
            {
                "name": "app",
                "nice_name": "App",
                "status": "Running",
                "version": "1",
                "signature_status": "signed",
                "vendor": "Vendor",
                "resources": ["excluded"],
            }
        ],
        1000,
    )
    cache.write_view("SERIAL", "policy", False, 1000)
    cache.write_view(
        "SERIAL",
        "updates",
        [
            {
                "name": "app",
                "version": "1",
                "status": "Running",
                "candidate_versions": ["2"],
                "filename": "excluded.eap",
            }
        ],
        1000,
    )
    assert set(cache.read()["devices"]["SERIAL"]) == {
        "interfaces",
        "applications",
        "policy",
        "updates",
    }
    assert cache.read()["devices"]["SERIAL"]["applications"]["data"][0] == {
        "name": "app",
        "nice_name": "App",
        "status": "Running",
        "version": "1",
        "signature_status": "signed",
        "vendor": "Vendor",
    }
    assert cache.read()["devices"]["SERIAL"]["updates"]["data"][0] == {
        "name": "app",
        "version": "1",
        "status": "Running",
        "candidate_versions": ["2"],
    }


@pytest.mark.parametrize(
    ("view", "data"),
    [
        ("health", _health() | {"product": None}),
        (
            "apis",
            [
                {
                    "id": "a",
                    "name": "A",
                    "version": "1",
                    "status": "",
                    "doc_link": "javascript:alert(1)",
                }
            ],
        ),
        ("interfaces", [{"name": "A"}]),
        ("applications", [{"name": "A"}]),
        ("policy", 1),
        ("updates", [{"name": "A"}]),
        ("interface-results", [{"arbitrary": "response"}]),
    ],
)
def test_invalid_or_unreviewed_data_is_not_saved(
    cache: DeviceViewCache, view: str, data: object
) -> None:
    """Reject malformed records, unsafe links, and non-allowlisted views."""
    with pytest.raises(StorageError):
        cache.write_view("SERIAL", view, data, 1000)
    assert not cache.path.exists()


@pytest.mark.parametrize("version", [0, 2])
def test_unsupported_schema_is_not_overwritten(
    cache: DeviceViewCache, version: int
) -> None:
    """Leave a newer or older format untouched rather than replacing it."""
    cache.path.write_text(
        json.dumps({"schema_version": version, "devices": {}}), encoding="utf-8"
    )
    cache.path.chmod(0o600)
    original = cache.path.read_bytes()
    with pytest.raises(StorageError, match="unsupported format version"):
        cache.read()
    with pytest.raises(StorageError, match="unsupported format version"):
        cache.write_view("SERIAL", "health", _health(), 1000)
    assert cache.path.read_bytes() == original


@pytest.mark.parametrize(
    "contents",
    [
        b"{",
        b'{"schema_version":1,"devices":{"SERIAL":{"health":{"refreshed_at":-1,"data":{}}}}}',
        b'{"schema_version":1,"devices":{"SERIAL":{"unknown":{}}}}',
    ],
)
def test_corrupt_cache_is_not_silently_replaced(
    cache: DeviceViewCache, contents: bytes
) -> None:
    """Reject malformed JSON and entries rather than treating them as empty."""
    cache.path.write_bytes(contents)
    cache.path.chmod(0o600)
    with pytest.raises(StorageError):
        cache.read()
    with pytest.raises(StorageError):
        cache.write_view("SERIAL", "health", _health(), 1000)
    assert cache.path.read_bytes() == contents


def test_cache_requires_owner_only_regular_files(cache: DeviceViewCache) -> None:
    """Reject permissive modes and symlinks before reading cache data."""
    cache.path.write_text(
        json.dumps({"schema_version": SCHEMA_VERSION, "devices": {}}),
        encoding="utf-8",
    )
    cache.path.chmod(0o644)
    with pytest.raises(StorageError, match="owner-only"):
        cache.read()
    cache.path.unlink()
    target = cache.path.with_suffix(".target")
    target.write_text(
        json.dumps({"schema_version": SCHEMA_VERSION, "devices": {}}),
        encoding="utf-8",
    )
    cache.path.symlink_to(target)
    with pytest.raises(StorageError):
        cache.read()


def test_remove_device_and_clear_preserve_registry(cache: DeviceViewCache) -> None:
    """Remove selected cached records without touching the configured registry."""
    registry = cache.path.with_name("devices.toml")
    registry.write_text("[devices]\n", encoding="utf-8")
    cache.write_view("SERIAL", "health", _health(), 1000)
    cache.write_view("OTHER", "health", _health("OTHER"), 1000)
    cache.remove_device("SERIAL")
    assert "SERIAL" not in cache.read()["devices"]
    assert "OTHER" in cache.read()["devices"]
    cache.clear()
    assert cache.read()["devices"] == {}
    assert registry.read_text(encoding="utf-8") == "[devices]\n"


def test_retain_devices_removes_unregistered_cache_entries(
    cache: DeviceViewCache,
) -> None:
    """Keep cache data only for devices still present in the registry."""
    cache.write_view("SERIAL", "health", _health(), 1000)
    cache.write_view("OTHER", "health", _health("OTHER"), 1000)

    cache.retain_devices({"OTHER"})

    assert set(cache.read()["devices"]) == {"OTHER"}


def test_retain_devices_rejects_invalid_identities(cache: DeviceViewCache) -> None:
    """Do not accept empty serials when pruning cached device records."""
    with pytest.raises(StorageError, match="Invalid device view cache identities"):
        cache.retain_devices({""})


def test_cache_rejects_nonfinite_refresh_timestamps(cache: DeviceViewCache) -> None:
    """Never serialize invalid time values into the persistent cache."""
    with pytest.raises(StorageError):
        cache.write_view("SERIAL", "health", _health(), float("nan"))


def test_cache_file_size_limit_is_enforced(cache: DeviceViewCache) -> None:
    """Refuse an oversized cache before parsing or rewriting it."""
    cache.path.write_bytes(b" " * (8 * 1024 * 1024 + 1))
    cache.path.chmod(0o600)
    with pytest.raises(StorageError, match="exceeds the supported size"):
        cache.read()


def test_cache_read_reports_file_descriptor_errors(
    cache: DeviceViewCache, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Report low-level cache read failures without treating them as empty data."""
    cache.write_view("SERIAL", "health", _health(), 1000)

    def fail_open(_descriptor: int, _mode: str):
        os.close(_descriptor)
        message = "read failed"
        raise OSError(message)

    monkeypatch.setattr(cache_module.os, "fdopen", fail_open)
    with pytest.raises(StorageError, match="Cannot read device view cache"):
        _other_server(cache).read()


def test_cache_sanitizer_rejects_an_unknown_internal_view() -> None:
    """Keep the internal sanitizer defensive even when called outside its API."""
    with pytest.raises(StorageError, match="Unsupported device view cache section"):
        cache_module._sanitize_view("unknown", None, "SERIAL")


@pytest.mark.parametrize(
    ("view", "data"),
    [
        ("health", _health() | {"product": None}),
        ("apis", None),
        (
            "apis",
            [
                {
                    "id": "a",
                    "name": "A",
                    "version": "1",
                    "status": "",
                    "doc_link": "https://user:pass@example.com/docs",
                }
            ],
        ),
        (
            "apis",
            [
                {
                    "id": "a",
                    "name": "A",
                    "version": "1",
                    "status": "",
                    "doc_link": "https://[",
                }
            ],
        ),
        (
            "interfaces",
            [
                {
                    "name": "Light",
                    "supported": 1,
                    "api_id": "",
                    "api_version": "",
                    "initialized": True,
                    "items": 0,
                    "listed": True,
                    "probe_attempted": True,
                    "probe_succeeded": True,
                }
            ],
        ),
        (
            "interfaces",
            [
                {
                    "name": "Light",
                    "supported": True,
                    "api_id": "",
                    "api_version": "",
                    "initialized": True,
                    "items": -1,
                    "listed": True,
                    "probe_attempted": True,
                    "probe_succeeded": True,
                }
            ],
        ),
        (
            "applications",
            [
                {
                    "name": "app",
                    "nice_name": "App",
                    "status": "Running",
                    "version": "1",
                    "signature_status": 1,
                }
            ],
        ),
        (
            "updates",
            [
                {
                    "name": "app",
                    "version": "1",
                    "status": "Running",
                    "candidate_versions": "2",
                }
            ],
        ),
    ],
)
def test_cache_rejects_invalid_allowlisted_values(
    cache: DeviceViewCache, view: str, data: object
) -> None:
    """Validate field values as well as the cache section and record shape."""
    with pytest.raises(StorageError):
        cache.write_view("SERIAL", view, data, 1000)


@pytest.mark.parametrize(
    "snapshot",
    [
        [],
        {"schema_version": True, "devices": {}},
        {"schema_version": 1, "devices": []},
        {"schema_version": 1, "devices": {"SERIAL": None}},
        {"schema_version": 1, "devices": {"SERIAL": {"health": {}}}},
        {
            "schema_version": 1,
            "devices": {
                "SERIAL": {
                    "health": {
                        "refreshed_at": True,
                        "data": _health(),
                    }
                }
            },
        },
        {
            "schema_version": 1,
            "devices": {
                "SERIAL": {
                    "health": {
                        "refreshed_at": 1000,
                        "data": _health() | {"target": "not allowlisted"},
                    }
                }
            },
        },
    ],
)
def test_cache_rejects_invalid_persisted_shapes(
    cache: DeviceViewCache, snapshot: object
) -> None:
    """Report malformed cache structures instead of repairing or replacing them."""
    contents = _write_snapshot(cache, snapshot)
    with pytest.raises(StorageError):
        cache.read()
    assert cache.path.read_bytes() == contents


def test_cache_file_rejects_untrusted_owner_and_hard_links(
    cache: DeviceViewCache, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Require the current user to own a single-link regular file."""
    cache.write_view("SERIAL", "health", _health(), 1000)
    cache = _other_server(cache)
    monkeypatch.setattr(cache_module.os, "getuid", lambda: -1)
    with pytest.raises(StorageError, match="owner-only"):
        cache.read()
    monkeypatch.undo()
    linked = cache.path.with_suffix(".link")
    linked.hardlink_to(cache.path)
    with pytest.raises(StorageError, match="owner-only"):
        cache.read()


def test_cache_read_accepts_file_replaced_by_concurrent_write(
    cache: DeviceViewCache, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A write that replaces the file mid-read leaves the earlier snapshot readable."""
    cache.write_view("SERIAL", "health", _health(), 1000)
    cache = _other_server(cache)
    real_fstat = os.fstat

    def replaced_fstat(descriptor: int) -> os.stat_result:
        monkeypatch.setattr(cache_module.os, "fstat", real_fstat)
        cache.write_view("OTHER", "health", _health("OTHER"), 2000)
        info = real_fstat(descriptor)
        assert info.st_nlink == 0
        return info

    monkeypatch.setattr(cache_module.os, "fstat", replaced_fstat)
    assert set(cache.read()["devices"]) == {"SERIAL"}
    assert set(cache.read()["devices"]) == {"SERIAL", "OTHER"}


def test_cache_clear_reports_invalid_paths_and_missing_cache_is_a_noop(
    cache: DeviceViewCache,
) -> None:
    """Clear handles absent data normally and refuses to follow a symlink."""
    cache.clear()
    target = cache.path.with_suffix(".target")
    target.write_text("not the cache", encoding="utf-8")
    cache.path.symlink_to(target)
    with pytest.raises(StorageError):
        cache.clear()
    assert target.read_text(encoding="utf-8") == "not the cache"


def test_cache_write_requires_supported_platform_and_private_lock(
    cache: DeviceViewCache, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Fail explicitly when advisory locking is unavailable or unsafe."""
    monkeypatch.setattr(cache_module, "fcntl", None)
    with pytest.raises(StorageError, match="POSIX advisory locking"):
        cache.write_view("SERIAL", "health", _health(), 1000)
    monkeypatch.undo()
    lock = cache.path.with_name(cache.path.name + ".lock")
    lock.parent.mkdir(parents=True, exist_ok=True)
    lock.symlink_to(cache.path.with_suffix(".target"))
    with pytest.raises(StorageError, match="Cannot lock"):
        cache.write_view("SERIAL", "health", _health(), 1000)


@pytest.mark.parametrize("failure", ["replace", "serialize"])
def test_cache_write_failure_is_reported_and_device_removal_is_idempotent(
    cache: DeviceViewCache, monkeypatch: pytest.MonkeyPatch, failure: str
) -> None:
    """Keep prior data after serialization or replacement fails."""
    cache.remove_device("SERIAL")
    cache.write_view("SERIAL", "health", _health(), 1000)
    cache.remove_device("MISSING")
    if failure == "replace":
        monkeypatch.setattr(
            cache_module.os,
            "replace",
            lambda *_args: (_ for _ in ()).throw(OSError("disk full")),
        )
    else:
        monkeypatch.setattr(
            cache_module.json,
            "dumps",
            lambda *_args, **_kwargs: (_ for _ in ()).throw(TypeError("invalid")),
        )
    with pytest.raises(StorageError, match="Cannot save"):
        cache.write_view("SERIAL", "health", _health(), 2000)
    assert cache.read()["devices"]["SERIAL"]["health"]["refreshed_at"] == 1000


def test_cache_rejects_invalid_device_and_refresh_arguments(
    cache: DeviceViewCache,
) -> None:
    """Reject invalid device identities and timestamps at the write boundary."""
    with pytest.raises(StorageError, match="Invalid device view cache update"):
        cache.write_view("", "health", _health(""), 1000)
    with pytest.raises(StorageError, match="Invalid device view cache update"):
        cache.write_view("SERIAL", "health", _health(), True)
    with pytest.raises(StorageError, match="Invalid device view cache identity"):
        cache.remove_device("")


def test_unchanged_cache_is_read_once(cache: DeviceViewCache) -> None:
    """Saving and reading views reuses what this server already knows."""
    cache.write_view("SERIAL", "health", _health(), 1000)
    with patch.object(cache, "_read", side_effect=cache._read) as read:
        cache.write_view("SERIAL", "policy", True, 2000)
        cache.write_view("OTHER", "policy", False, 3000)
        cache.retain_devices({"SERIAL"})
        assert set(cache.read()["devices"]["SERIAL"]) == {
            "health",
            "identity",
            "policy",
        }
    read.assert_not_called()
    assert _other_server(cache).read() == cache.read()


def test_writes_do_not_change_snapshots_already_read(cache: DeviceViewCache) -> None:
    """A reader keeps a consistent snapshot while views change or a write fails."""
    cache.write_view("SERIAL", "health", _health(), 1000)
    cache.write_view("SERIAL", "policy", True, 1000)
    before = cache.read()
    original = json.dumps(before)
    with (
        patch.object(cache_module.os, "replace", side_effect=OSError),
        pytest.raises(StorageError, match="Cannot save"),
    ):
        cache.write_view("SERIAL", "policy", False, 2000)
    assert json.dumps(cache.read()) == original
    cache.write_view("SERIAL", "health", _health() | {"firmware_version": "2"}, 2000)
    cache.write_view("SERIAL", "policy", False, 2000)
    cache.invalidate_device("SERIAL")
    cache.remove_device("SERIAL")
    assert json.dumps(before) == original
    assert cache.read()["devices"] == {}


def test_changes_by_another_server_are_kept(cache: DeviceViewCache) -> None:
    """Two servers that share a cache file do not undo each other's views."""
    other = _other_server(cache)
    cache.write_view("A", "policy", True, 1000)
    other.write_view("B", "policy", True, 1000)
    cache.write_view("C", "policy", True, 1000)
    assert set(cache.read()["devices"]) == {"A", "B", "C"}
    other.clear()
    assert cache.read()["devices"] == {}


def test_remembered_cache_still_checks_permissions(cache: DeviceViewCache) -> None:
    """Refuse a cache that other users can read, even if its contents are known."""
    cache.write_view("SERIAL", "policy", True, 1000)
    cache.read()
    time.sleep(0.05)  # Let the file system's clock move on.
    cache.path.chmod(0o644)
    with pytest.raises(StorageError, match="owner-only"):
        cache.read()
