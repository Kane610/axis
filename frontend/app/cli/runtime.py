"""Share what every command needs: the chosen device, output, and confirmations."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
import json
from pathlib import Path
from typing import TYPE_CHECKING, Any

import click
from click.shell_completion import CompletionItem

from app.application.diagnostics import RequestLog, record_device_requests
from app.application.storage import (
    DeviceRegistry,
    StorageError,
    default_config_path,
)
from app.cli import interactive

if TYPE_CHECKING:
    from collections.abc import Coroutine

    from app.application.records import DeviceRecord, DeviceSummary


async def _recorded[T](coroutine: Coroutine[Any, Any, T], log: RequestLog) -> T:
    """Await ``coroutine`` with its device requests recorded in ``log``."""
    with record_device_requests(log):
        return await coroutine


@dataclass
class Runtime:
    """Keep settings, the selected device, and an async runner for one CLI invocation."""

    config_path: Path = field(default_factory=default_config_path)
    interactive: bool = False
    selected: str | None = None
    runner: asyncio.Runner = field(default_factory=asyncio.Runner)
    discovered_devices: list[dict[str, str]] = field(default_factory=list)
    guided: bool = False
    interface_target: DeviceSummary | None = None
    interface_choices: list[dict[str, object]] = field(default_factory=list)
    request_log: RequestLog | None = None

    @property
    def registry(self) -> DeviceRegistry:
        """Open the saved device registry without creating a configuration file."""
        return DeviceRegistry(self.config_path)

    def run[T](self, coroutine: Coroutine[Any, Any, T]) -> T:
        """Run an async device operation, recording its requests with ``--trace``."""
        if self.request_log is None:
            return self.runner.run(coroutine)
        return self.runner.run(_recorded(coroutine, self.request_log))

    def device(self, identifier: str | None) -> DeviceRecord:
        """Find the requested serial or alias, using menu selection only in interactive mode."""
        target = identifier or (self.selected if self.interactive else None)
        if target is None:
            msg = (
                "Select a device with --device SERIAL_OR_ALIAS. "
                "Use 'axis devices list' to see registered devices."
            )
            raise click.UsageError(msg)
        return self.registry.resolve(target)


def complete_devices(
    ctx: click.Context, param: click.Parameter, incomplete: str
) -> list[CompletionItem]:
    """Suggest saved device serials and aliases without contacting devices."""
    root = ctx.find_root()
    path = root.params.get("config") or default_config_path()
    try:
        records = DeviceRegistry(Path(path)).load()
    except StorageError, OSError:
        click.echo("Device completion unavailable: check 'axis doctor'.", err=True)
        return []
    return [
        CompletionItem(
            value,
            help=f"{' '.join(record.model.split()) or 'Axis device'} ({record.serial})",
        )
        for record in records.values()
        for value in (record.serial, record.alias)
        if value and value.startswith(incomplete)
    ]


device_option = click.option(
    "-d",
    "--device",
    shell_complete=complete_devices,
    help="Registered serial or alias.",
)
json_option = click.option("--json", "as_json", is_flag=True, help="Output JSON.")


def _ordered_payload(payload: object) -> object:
    """Sort human-readable dictionary keys without changing list-index meanings."""
    if isinstance(payload, dict):
        return {
            key: _ordered_payload(payload[key])
            for key in sorted(
                payload, key=lambda key: interactive.natural_key(str(key))
            )
        }
    if isinstance(payload, list):
        return [_ordered_payload(value) for value in payload]
    return payload


def render(payload: object, as_json: bool = False) -> None:
    """Render structured results without mixing diagnostics into stdout."""
    if as_json or not isinstance(payload, list) or not payload:
        click.echo(
            json.dumps(
                payload if as_json else _ordered_payload(payload),
                indent=None if as_json else 2,
                ensure_ascii=True,
            )
        )
        return
    if not all(isinstance(row, dict) for row in payload):
        click.echo(json.dumps(_ordered_payload(payload), indent=2))
        return
    columns = list(payload[0])
    rows = [
        [
            interactive.display_text(value)
            for key in columns
            for value in [str(row.get(key, ""))]
        ]
        for row in payload
    ]
    widths = [
        max(len(str(key)), *(len(row[index]) for row in rows))
        for index, key in enumerate(columns)
    ]
    click.echo(
        "  ".join(
            str(key).ljust(width) for key, width in zip(columns, widths, strict=True)
        )
    )
    for row in rows:
        click.echo(
            "  ".join(
                value.ljust(width) for value, width in zip(row, widths, strict=True)
            )
        )


def confirm(runtime: Runtime, yes: bool, message: str) -> None:
    """Require explicit noninteractive intent or an interactive confirmation."""
    if yes:
        return
    if not runtime.interactive:
        msg = f"{message} Requires --yes in scripts."
        raise click.UsageError(msg)
    if not click.confirm(message, default=False):
        msg = "Operation cancelled; nothing was changed."
        raise click.ClickException(msg)
