"""Share what the commands of a device service need: fields, files, reads and changes.

A command takes settings as ``FIELD=VALUE`` with the names that Axis documents,
where a dot goes into a group, as in ``PinConfiguration.pinLength=6``. The
library's types tell whether a value is text, a number, or something else.
"""

from __future__ import annotations

from dataclasses import fields
import json
from pathlib import Path
from typing import TYPE_CHECKING, Any

import click
from click.shell_completion import CompletionItem

from app.application import operations
from app.cli import interactive
from app.cli.runtime import Runtime, confirm
from axis.models.device_service import ServiceType

if TYPE_CHECKING:
    from collections.abc import Callable, Iterator, Sequence

yes_option = click.option("--yes", is_flag=True, help="Do it without asking.")
json_file = click.Path(path_type=Path, dir_okay=False, exists=True)

_KINDS = {bool: "true or false", int: "a whole number", str: "text"}


def fields_argument(
    kind: type[ServiceType],
) -> Callable[[Callable[..., Any]], Callable[..., Any]]:
    """Take settings of one type as ``FIELD=VALUE``, and suggest their names."""

    def complete(
        ctx: click.Context, param: click.Parameter, incomplete: str
    ) -> list[CompletionItem]:
        return [
            CompletionItem(f"{path}=")
            for path in _paths(kind)
            if path.lower().startswith(incomplete.lower())
        ]

    return click.argument(
        "settings", nargs=-1, metavar="[FIELD=VALUE]...", shell_complete=complete
    )


def _paths(kind: type[ServiceType]) -> Iterator[str]:
    """List the fields of a type, and of the groups in it, by their full names."""
    for name, part, many in _known(kind):
        if issubclass(part, ServiceType) and not many:
            yield from (f"{name}.{path}" for path in _paths(part))
        else:
            yield name


def _known(kind: type[ServiceType]) -> Iterator[tuple[str, type, bool]]:
    for item in fields(kind):
        if item.metadata:
            yield item.metadata["name"], item.metadata["kind"], item.metadata["many"]


def read_json(path: Path) -> Any:
    """Read JSON data from a file."""
    try:
        return json.loads(path.read_text())
    except (OSError, UnicodeError, ValueError) as exc:
        msg = f"{path} is not a file with JSON data."
        raise click.BadParameter(msg) from exc


def read_settings(
    kind: type[ServiceType], settings: Sequence[str], source: Path | None = None
) -> dict[str, Any]:
    """Build JSON data from a file, and from ``FIELD=VALUE`` on top of it."""
    data = {} if source is None else read_json(source)
    if not isinstance(data, dict):
        msg = f"{source} does not have a JSON object."
        raise click.BadParameter(msg)
    for setting in settings:
        path, found, text = setting.partition("=")
        if not found or not all(path.split(".")):
            msg = f"{setting!r} is not FIELD=VALUE."
            raise click.BadParameter(msg)
        _assign(data, kind, path, text)
    return data


def _assign(
    data: dict[str, Any], kind: type[ServiceType], path: str, text: str
) -> None:
    """Put one value in its place, with the type that the library knows for it."""
    *groups, last = path.split(".")
    known: type[ServiceType] | None = kind
    for group in groups:
        part = _part(known, group)
        known = part[0] if part and issubclass(part[0], ServiceType) else None
        if not isinstance(data.setdefault(group, {}), dict):
            msg = f"{group} is not a group of settings."
            raise click.BadParameter(msg)
        data = data[group]
    part = _part(known, last)
    if part is None:
        click.echo(f"The library does not know {path}; sending it as it is.", err=True)
    if text.startswith("@"):
        text = _file_text(Path(text[1:]))
    elif "password" in last.lower() and text:
        click.echo(
            f"The shell can keep this password in its history. Use {path}=@FILE.",
            err=True,
        )
    data[last] = _value(path, text, part)


def _part(kind: type[ServiceType] | None, name: str) -> tuple[type, bool] | None:
    """Return the type of a field, and whether it is a list, if it is known."""
    if kind is None:
        return None
    return next(((part, many) for key, part, many in _known(kind) if key == name), None)


def _file_text(path: Path) -> str:
    try:
        return path.read_text().rstrip("\r\n")
    except (OSError, UnicodeError) as exc:
        msg = f"Unable to read {path}."
        raise click.BadParameter(msg) from exc


def _value(path: str, text: str, part: tuple[type, bool] | None) -> Any:
    """Read a value as the type that the field has, or as JSON or text if unknown."""
    if part == (str, False):
        return text
    try:
        value = json.loads(text)
    except ValueError:
        value = None if part else text
    if part is None:
        return value
    kind, many = part
    expected = list if many else dict if issubclass(kind, ServiceType) else kind
    if type(value) is not expected:
        what = "a JSON list" if many else _KINDS.get(kind, "a JSON object")
        msg = f"{path} takes {what}."
        raise click.BadParameter(msg)
    return value


class ServiceCommands:
    """Call one device service from commands, by the service's own names."""

    def __init__(self, service: str) -> None:
        """Name the service, as its handler in the library is named."""
        self.service = service

    def read(
        self,
        runtime: Runtime,
        device: str | None,
        method: str,
        arguments: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """Call a method that only reads."""
        record = runtime.device(device)
        reply = runtime.run(
            operations.read_device_service(record, self.service, method, arguments)
        )
        return reply if isinstance(reply, dict) else {}

    def change(
        self,
        runtime: Runtime,
        device: str | None,
        yes: bool,
        question: str,
        method: str,
        arguments: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """Ask, and then call a method that changes the device, once.

        ``question`` says what it does, as in "Change PresenceTimeout".
        """
        record = runtime.device(device)
        confirm(runtime, yes, f"{question} on {record.serial} ({record.config.host})?")
        try:
            reply = runtime.run(
                operations.change_device_service(
                    record, self.service, method, arguments
                )
            )
        except (KeyboardInterrupt, click.Abort) as exc:
            msg = (
                f"{method} on {record.serial} was interrupted; its outcome may be "
                "unknown. Read the device before trying again."
            )
            raise interactive.CommandInterrupted(msg) from exc
        return reply if isinstance(reply, dict) else {}


def named_settings(settings: Sequence[str], source: Path | None) -> str:
    """Name what a change is about, for its question."""
    names = [setting.partition("=")[0] for setting in settings]
    if source is not None:
        names.insert(0, f"the settings in {source}")
    return " and ".join([", ".join(names[:-1]), names[-1]] if names[1:] else names)
