"""Read and save server settings, and browse server folders."""

import os
from pathlib import Path
from typing import TYPE_CHECKING, Any

from axis.application.errors import ErrorKind, OperationError
from axis.web.network import NetworkInterface, network_interfaces

if TYPE_CHECKING:
    from axis.application.storage import DeviceRegistry


MAX_FOLDER_ENTRIES = 10000


def _server_settings(
    selected: list[str] | None,
    interfaces: list[NetworkInterface],
    acap_folder: str | None,
    firmware_folder: str | None,
    firmware_daily: bool = False,
) -> dict[str, object]:
    known = {item.name for item in interfaces}
    return {
        "selected": selected,
        "acap_folder": acap_folder,
        "firmware_folder": firmware_folder,
        "firmware_daily": firmware_daily,
        "interfaces": [
            {
                "name": item.name,
                "label": item.label,
                "addresses": item.addresses,
                "up": item.up,
            }
            for item in interfaces
        ]
        + [
            {"name": name, "label": name, "addresses": [], "up": None}
            for name in selected or []
            if name not in known
        ],
    }


def _browse_folders(path: str | None) -> dict[str, object]:
    """List directories on the server without reading their contents."""
    if path is not None and (
        not isinstance(path, str) or not path or not Path(path).is_absolute()
    ):
        raise ValueError
    try:
        folder = (Path(path) if path is not None else Path.home()).resolve(strict=True)
        directories = []
        with os.scandir(folder) as entries:
            for count, entry in enumerate(entries, start=1):
                if count > MAX_FOLDER_ENTRIES:
                    msg = "This folder contains too many entries to browse."
                    raise OperationError(msg, kind=ErrorKind.VALIDATION)
                if entry.is_dir():
                    directories.append(
                        {"name": entry.name, "path": str(folder / entry.name)}
                    )
    except (OSError, RuntimeError) as exc:
        msg = "Cannot browse this folder; check its path and permissions."
        raise OperationError(msg, kind=ErrorKind.VALIDATION) from exc
    directories.sort(key=lambda entry: entry["name"].casefold())
    return {
        "path": str(folder),
        "parent": str(folder.parent) if folder.parent != folder else None,
        "directories": directories,
    }


def _configure_server(registry: DeviceRegistry, message: dict[str, Any]) -> object:
    if message["type"] == "server/settings":
        return _server_settings(
            registry.web_discovery_interfaces(),
            network_interfaces(),
            registry.web_acap_folder(),
            registry.web_firmware_folder(),
            registry.web_firmware_daily(),
        )
    selected = message.get("interfaces")
    folder = message.get("acap_folder")
    firmware_folder = message.get("firmware_folder")
    update_interfaces = "interfaces" in message
    update_folder = "acap_folder" in message
    update_firmware_folder = "firmware_folder" in message
    update_daily = "firmware_daily" in message
    if update_daily and type(message["firmware_daily"]) is not bool:
        raise ValueError
    if not (
        update_interfaces or update_folder or update_firmware_folder or update_daily
    ) or (
        selected is not None
        and (
            not isinstance(selected, list)
            or not selected
            or any(not isinstance(name, str) or not name.strip() for name in selected)
            or len(set(selected)) != len(selected)
        )
    ):
        raise ValueError
    interfaces = network_interfaces()
    available = {item.name for item in interfaces}
    available.update(registry.web_discovery_interfaces() or [])
    if selected is not None and not set(selected) <= available:
        raise ValueError
    for update, path, label in (
        (update_folder, folder, "ACAP"),
        (update_firmware_folder, firmware_folder, "Firmware"),
    ):
        if not update or path is None:
            continue
        if (
            not isinstance(path, str)
            or not path.strip()
            or not Path(path).is_absolute()
        ):
            raise ValueError
        try:
            if not Path(path).is_dir():
                msg = f"{label} folder does not exist or is not a directory."
                raise OperationError(msg, kind=ErrorKind.VALIDATION)
            with os.scandir(path):
                pass
        except OSError as exc:
            msg = f"Cannot read {label} folder; check its path and permissions."
            raise OperationError(
                msg,
                kind=ErrorKind.VALIDATION,
            ) from exc
    registry.update_web_settings(
        selected,
        folder,
        update_interfaces=update_interfaces,
        update_acap_folder=update_folder,
        firmware_folder=firmware_folder,
        update_firmware_folder=update_firmware_folder,
        firmware_daily=message.get("firmware_daily"),
    )
    return _server_settings(
        registry.web_discovery_interfaces(),
        interfaces,
        registry.web_acap_folder(),
        registry.web_firmware_folder(),
        registry.web_firmware_daily(),
    )
