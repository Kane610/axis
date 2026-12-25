"""Define Axis device commands used by both direct calls and interactive menus."""

from __future__ import annotations

import asyncio
from copy import copy
from dataclasses import asdict, dataclass, field, replace
from datetime import UTC, datetime
import errno
import importlib.metadata
import json
import logging
from pathlib import Path
import shutil
import sys
from typing import TYPE_CHECKING, Any

import aiohttp
import click
from click.shell_completion import CompletionItem, ZshComplete, add_completion_class

from app.application import operations
from app.application.acap_catalog import (
    Package,
    PackageError,
    same_version,
    scan_folder,
)
from app.application.application_overview import (
    InstalledApplication,
    PackageChoice,
    compare_applications,
)
from app.application.application_updates import (
    ApplicationUpdate,
    carry_out_update,
    review_updates,
)
from app.application.diagnostics import RequestLog, record_device_requests
from app.application.discovery import discover_axis_devices
from app.application.errors import ErrorKind, OperationError
from app.application.firmware_download import download_firmware
from app.application.firmware_online import OnlineFirmware
from app.application.operations.interface_methods import INTERFACES
from app.application.storage import (
    ConnectionSettings,
    DeviceRecord,
    DeviceRegistry,
    StorageError,
    default_config_path,
)
from app.application.update_queue import UpdateQueue
from app.cli import interactive

if TYPE_CHECKING:
    from collections.abc import Callable, Coroutine

    from app.application.operations.interface_methods import (
        InterfaceMethod,
        MethodValue,
    )
    from app.application.records import DeviceRecord, DeviceSummary


class _CliFormatter(logging.Formatter):
    """Explain unavailable discovery interfaces without hiding unexpected tracebacks."""

    def format(self, record: logging.LogRecord) -> str:
        """Keep interface-down warnings visible and leave other diagnostics unchanged."""
        if (
            (record.name == "zeroconf" or record.name.startswith("zeroconf."))
            and record.exc_info
            and isinstance(record.exc_info[1], OSError)
            and record.exc_info[1].errno == errno.ENETDOWN
        ):
            record = copy(record)
            record.msg = (
                "Warning: a network interface is down; discovery results may be "
                "incomplete. Check inactive network connections or VPNs."
            )
            record.args = ()
            record.exc_info = None
            record.exc_text = None
        return super().format(record)


@add_completion_class
class AxisZshComplete(ZshComplete):
    """Preserve argument boundaries when Zsh passes paths or aliases with spaces."""

    source_template = ZshComplete.source_template.replace(
        'COMP_WORDS="${words[*]}"', 'COMP_WORDS="${(j: :)${(@q)words}}"'
    ).replace(
        'completions_with_descriptions+=("$key":"$descr")',
        r'completions_with_descriptions+=("${key//:/\\:}":"$descr")',
    )


async def _recorded[T](coroutine: Coroutine[Any, Any, T], log: RequestLog) -> T:
    """Await ``coroutine`` with its device requests recorded in ``log``."""
    with record_device_requests(log):
        return await coroutine


def _print_requests(log: RequestLog) -> None:
    """Write the recorded device requests to stderr, grouped by device, oldest first.

    A device chooses what it answers, so nothing it sent reaches the terminal as
    a control sequence.
    """
    show = interactive.display_lines
    for address in log.addresses():
        click.echo(f"Requests sent to {address}:", err=True)
        for entry in log.read(address):
            outcome = entry.error if entry.status is None else str(entry.status)
            click.echo(
                f"  {entry.method} {show(entry.path)} -> {outcome} "
                f"({entry.duration_ms} ms)",
                err=True,
            )
            if entry.body:
                click.echo(f"    sent: {show(entry.body)}", err=True)
            if entry.response:
                click.echo(f"    received: {show(entry.response)}", err=True)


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
    columns = list(dict.fromkeys(key for row in payload for key in row))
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


def secret(runtime: Runtime, password_file: Path | None) -> str:
    """Read a secret from an explicit file or a hidden interactive prompt."""
    if password_file is not None:
        try:
            password = password_file.read_text().rstrip("\r\n")
        except (OSError, UnicodeError) as exc:
            msg = "Unable to read the password file."
            raise click.ClickException(msg) from exc
    elif runtime.interactive:
        password = click.prompt("Password", hide_input=True, confirmation_prompt=True)
    else:
        msg = "Provide --password-file PATH. Password arguments are not supported."
        raise click.UsageError(msg)
    if not 1 <= len(password) <= 64 or "\n" in password or "\r" in password:
        msg = "Password must be 1-64 characters on one line."
        raise click.BadParameter(msg)
    return password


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


@click.group(invoke_without_command=True, no_args_is_help=False)
@click.option(
    "--config",
    type=click.Path(path_type=Path, dir_okay=False),
    help="Device registry path (default: ~/.axis/config.toml).",
)
@click.option(
    "--debug",
    is_flag=True,
    help=(
        "Enable safe CLI lifecycle diagnostics, and log how long each web "
        "command took and how many device requests it sent."
    ),
)
@click.option(
    "--trace",
    is_flag=True,
    help=(
        "Print each request sent to a device, with its status and time, to "
        "stderr when the command ends. Passwords and tokens are redacted."
    ),
)
@click.version_option(package_name="axis")
@click.pass_context
def cli(ctx: click.Context, config: Path | None, debug: bool, trace: bool) -> None:
    """Explore and manage Axis devices.

    Run without arguments for guided navigation. Direct commands never prompt.
    Examples: axis devices list; axis events listen --device front-door.
    """
    runtime = ctx.ensure_object(Runtime)
    if config is not None:
        runtime.config_path = config
    if trace:
        log = runtime.request_log = RequestLog()
        ctx.call_on_close(lambda: _print_requests(log))
    level = logging.DEBUG if debug else logging.WARNING
    logging.getLogger("app.cli").setLevel(level)
    logging.getLogger("app.web.timing").setLevel(level)
    logging.getLogger("app.cli").debug("Canonical CLI argument validation completed.")
    if ctx.invoked_subcommand is None:
        if not sys.stdin.isatty() or not sys.stdout.isatty():
            msg = (
                "Interactive navigation requires a terminal. "
                "Use 'axis --help' or a direct command."
            )
            raise click.UsageError(msg)
        runtime.interactive = True
        interactive.launch(runtime, cli)


@cli.command("web")
@click.option(
    "--port",
    type=click.IntRange(1, 65535),
    default=8765,
    show_default=True,
    help="Local web server port.",
)
@click.option(
    "--bind",
    default="127.0.0.1",
    show_default=True,
    help=(
        "Address to listen on. The default serves only this computer; use this "
        "computer's network address, or 0.0.0.0 with --allow-host, to serve "
        "browsers on other computers."
    ),
)
@click.option(
    "--allow-host",
    "allow_hosts",
    multiple=True,
    metavar="NAME",
    help=(
        "Host name or address other browsers use to reach this server, such as "
        "axis-server.local. Repeat for each name. Requests under any other name "
        "are refused."
    ),
)
@click.option(
    "--certfile",
    type=click.Path(exists=True, dir_okay=False, path_type=Path),
    help="Serve over HTTPS with this certificate (PEM). Off by default.",
)
@click.option(
    "--keyfile",
    type=click.Path(exists=True, dir_okay=False, path_type=Path),
    help="Private key for --certfile, if the certificate file does not include it.",
)
@click.pass_obj
def web_interface(
    runtime: Runtime,
    port: int,
    bind: str,
    allow_hosts: tuple[str, ...],
    certfile: Path | None,
    keyfile: Path | None,
) -> None:
    """Open the local web interface in your browser; Ctrl-C stops the server.

    By default only this computer can open it. --bind and --allow-host let
    browsers on your home network open it too; they still need the private URL.
    """
    import ssl  # noqa: PLC0415

    from app.web.server import run_server  # noqa: PLC0415 - load web presentation only when requested
    from app.web.server.access import AccessError, WebAccess  # noqa: PLC0415

    if keyfile is not None and certfile is None:
        msg = "--keyfile needs --certfile."
        raise click.UsageError(msg)
    try:
        access = WebAccess.choose(port, bind, allow_hosts, secure=certfile is not None)
    except AccessError as exc:
        raise click.UsageError(str(exc)) from exc
    try:
        run_server(runtime.config_path, port, access, certfile, keyfile)
    except StorageError as exc:
        raise click.ClickException(str(exc)) from exc
    except ssl.SSLError as exc:
        msg = "Cannot load the certificate or key. Check --certfile and --keyfile."
        raise click.ClickException(msg) from exc
    except OSError as exc:
        msg = "Cannot start the local web server. Check the port or choose another with --port."
        raise click.ClickException(msg) from exc


@cli.group()
def devices() -> None:
    """Manage locally registered devices; discovery is an explicit network action."""


@devices.command("list")
@json_option
@click.pass_obj
def devices_list(runtime: Runtime, as_json: bool) -> None:
    """List registered identifiers without contacting devices."""
    render(
        [
            {
                "serial": record.serial,
                "alias": record.alias,
                "model": record.model,
                "host": record.host,
                "name": record.discovery.name if record.discovery else "",
                "link_local_host": (
                    record.discovery.link_local_host if record.discovery else ""
                ),
            }
            for record in (
                entry.summary() for entry in runtime.registry.load().values()
            )
        ],
        as_json,
    )


@devices.command()
@click.option(
    "--seconds",
    type=click.FloatRange(0.1, 60),
    default=5.0,
    show_default=True,
    help="Discovery duration in seconds (0.1-60).",
)
@json_option
@click.pass_obj
def discover(runtime: Runtime, seconds: float, as_json: bool) -> None:
    """Discover devices and refresh matching registrations without logging in.

    Local announcements are trusted for address updates. User aliases,
    credentials, and connection security settings remain unchanged.
    """
    started = datetime.now(UTC)
    results = runtime.run(discover_axis_devices(scan_seconds=seconds))
    updated = runtime.registry.refresh_discovery(results, started)
    runtime.discovered_devices = [dict(row) for row in results]
    render(
        results
        if as_json
        else [{"number": index, **row} for index, row in enumerate(results, 1)],
        as_json,
    )
    if updated:
        click.echo(
            f"Refreshed {len(updated)} saved device(s); aliases and credentials preserved.",
            err=True,
        )


@devices.command()
@click.option(
    "--host",
    required=True,
    help="Hostname or IP, without scheme or path (example: 192.0.2.10).",
)
@click.option("--username", required=True, help="Device login name (example: root).")
@click.option("--password-file", type=click.Path(path_type=Path, dir_okay=False))
@click.option("--alias", default=None, help="Unique local friendly name.")
@click.option(
    "--port",
    type=click.IntRange(0, 65535),
    default=0,
    show_default=True,
    help="HTTP port (0 uses the protocol default; example: 8443).",
)
@click.option(
    "--proto",
    type=click.Choice(["http", "https"]),
    default="http",
    help="Connection protocol.",
)
@click.option(
    "--verify-ssl/--no-verify-ssl",
    default=True,
    show_default=True,
    help="Verify HTTPS certificates; disable explicitly for trusted self-signed devices.",
)
@click.option(
    "--auth",
    type=click.Choice(["auto", "basic", "digest"]),
    default="auto",
    help="Login authentication method (auto negotiates with the device).",
)
@click.option("--companion", is_flag=True, help="Register a companion device.")
@json_option
@click.pass_obj
def add(
    runtime: Runtime,
    host: str,
    username: str,
    password_file: Path | None,
    alias: str | None,
    port: int,
    proto: str,
    verify_ssl: bool,
    auth: str,
    companion: bool,
    as_json: bool,
) -> None:
    """Authenticate, identify, and register a device locally.

    Example: axis devices add --host 192.0.2.10 --username root
    --password-file /private/path --alias front-door
    """
    settings = ConnectionSettings(
        host=host,
        username=username,
        password=secret(runtime, password_file),
        port=port,
        web_proto=proto,
        verify_ssl=verify_ssl,
        auth_scheme=auth,
        is_companion=companion,
    )
    record = runtime.run(operations.identify(settings))
    record.alias = alias if alias is not None else ""
    runtime.registry.upsert(record, preserve_alias=alias is None)
    render(
        {"status": "registered", "serial": record.serial, "alias": record.alias},
        as_json,
    )


@devices.command()
@click.argument("name")
@device_option
@json_option
@click.pass_obj
def alias(runtime: Runtime, name: str, device: str | None, as_json: bool) -> None:
    """Set a unique friendly name offline. An empty name clears the alias."""
    record = runtime.device(device)
    updated = runtime.registry.update_alias(record.serial, name)
    render(
        {"status": "alias-updated", "serial": record.serial, "alias": updated.alias},
        as_json,
    )


@devices.command()
@device_option
@click.option("--yes", is_flag=True, help="Confirm removal from the local registry.")
@json_option
@click.pass_obj
def remove(runtime: Runtime, device: str | None, yes: bool, as_json: bool) -> None:
    """Remove a local registration, not the remote device or its accounts."""
    record = runtime.device(device)
    confirm(runtime, yes, f"Remove registration {record.serial}?")
    runtime.registry.remove(record.serial)
    if runtime.selected == record.serial:
        runtime.selected = None
    render({"status": "removed", "serial": record.serial}, as_json)


@devices.command()
@device_option
@click.option(
    "--username", required=True, help="Replacement device login name (example: root)."
)
@click.option("--password-file", type=click.Path(path_type=Path, dir_okay=False))
@json_option
@click.pass_obj
def credentials(
    runtime: Runtime,
    device: str | None,
    username: str,
    password_file: Path | None,
    as_json: bool,
) -> None:
    """Replace stored login credentials without changing the remote account."""
    record = runtime.device(device)
    runtime.registry.update_credentials(
        record.serial, username, secret(runtime, password_file)
    )
    render({"status": "credentials-updated", "serial": record.serial}, as_json)


@cli.group("device")
def device_group() -> None:
    """Inspect a registered device."""


@device_group.command()
@device_option
@json_option
@click.pass_obj
def health(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """Check device connectivity and identity over the configured transport."""
    render(runtime.run(operations.health(runtime.device(device))), as_json)


@cli.group()
def api() -> None:
    """Find supported device APIs, read their data, and call their methods."""


@api.command("list")
@device_option
@json_option
@click.pass_obj
def api_list(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List supported APIs. Example: axis api list --device front-door --json."""
    render(
        sorted(
            runtime.run(operations.list_apis(runtime.device(device))),
            key=lambda row: interactive.natural_key(str(row.get("name") or row["id"])),
        ),
        as_json,
    )


@api.command()
@device_option
@json_option
@click.pass_obj
def interfaces(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """Check which library handlers the device advertises or responds to."""
    render(
        sorted(
            runtime.run(operations.list_interfaces(runtime.device(device))),
            key=lambda row: interactive.natural_key(str(row["name"])),
        ),
        as_json,
    )


@api.command()
@click.argument("interface")
@click.option(
    "--path", help="Nested value to read (example: 0.name; Enter reads all data)."
)
@device_option
@json_option
@click.pass_obj
def read(
    runtime: Runtime,
    interface: str,
    path: str | None,
    device: str | None,
    as_json: bool,
) -> None:
    """Read an interface, optionally selecting a nested value with --path."""
    render(
        runtime.run(operations.read_interface(runtime.device(device), interface, path)),
        as_json,
    )


@api.command()
@click.argument("path")
@click.argument("method")
@click.option(
    "--api-version",
    default="1.0",
    show_default=True,
    help="API version to ask for; the method getSupportedVersions lists them.",
)
@click.option(
    "--params", "params_json", help="Parameters as a JSON object: '{\"id\": 1}'."
)
@device_option
@json_option
@click.pass_obj
def probe(
    runtime: Runtime,
    path: str,
    method: str,
    api_version: str,
    params_json: str | None,
    device: str | None,
    as_json: bool,
) -> None:
    """Send one read to a JSON API the library does not support yet.

    PATH is the device's CGI, such as /axis-cgi/siren_and_light.cgi, and METHOD
    a read such as getCapabilities. Only get… methods are sent, so a probe never
    changes the device. The reply is printed as the device sent it.
    """
    params = None
    if params_json is not None:
        try:
            params = json.loads(params_json)
        except ValueError:
            msg = "Parameters must be valid JSON."
            raise click.BadParameter(msg, param_hint="--params") from None
    render(
        runtime.run(
            operations.probe_json_api(
                runtime.device(device), path, method, api_version, params
            )
        ),
        as_json,
    )


def _interface_method(interface: str, name: str) -> InterfaceMethod:
    known = operations.interface_methods(interface)
    if name not in known:
        msg = f"{interface} has no method {name}. See 'axis api methods {interface}'."
        raise click.UsageError(msg)
    return known[name]


def _short_names(method: InterfaceMethod) -> dict[str, str]:
    """Shorten the name of each value to the last parts that only it has."""
    names = [*method.objects, *(value.name for value in method.values)]

    def shorten(name: str) -> str:
        short = ""
        for part in reversed(name.split(".")):
            short = f"{part}.{short}".rstrip(".")
            if sum(f".{other}".endswith(f".{short}") for other in names) == 1:
                break
        return short

    return {value.name: shorten(value.name) for value in method.values}


def _about(value: MethodValue, required: bool) -> str:
    """Say what a value is for, and which values the library knows."""
    parts = [value.description]
    if value.choices and value.kind != "flag":
        parts.append(f"Such as {', '.join(value.choices)}.")
    if required:
        parts.append("[required]")
    return " ".join(parts).strip()


def complete_methods(
    ctx: click.Context, param: click.Parameter, incomplete: str
) -> list[CompletionItem]:
    """Suggest the methods of the interface that was typed before."""
    methods = operations.interface_methods(ctx.params.get("interface") or "")
    return [
        CompletionItem(method.name, help=method.description.partition("\n")[0])
        for method in methods.values()
        if method.name.startswith(incomplete)
    ]


def complete_values(
    ctx: click.Context, param: click.Parameter, incomplete: str
) -> list[CompletionItem]:
    """Suggest the values of the method that was typed before."""
    methods = operations.interface_methods(ctx.params.get("interface") or "")
    method = methods.get(ctx.params.get("method") or "")
    if method is None:
        return []
    names = _short_names(method)
    return [
        CompletionItem(f"{names[value.name]}=", help=value.description)
        for value in method.values
        if names[value.name].startswith(incomplete)
    ]


interface_argument = click.argument("interface", type=click.Choice(sorted(INTERFACES)))
VALUE_KINDS = {
    "flag": "true|false",
    "json": "JSON",
    "number": "NUMBER",
    "password": "TEXT",
    "text": "TEXT",
    "texts": "TEXT,TEXT...",
}


@api.command("methods")
@interface_argument
@click.argument("method", required=False, shell_complete=complete_methods)
@json_option
@click.pass_context
def api_methods(
    ctx: click.Context, interface: str, method: str | None, as_json: bool
) -> None:
    """List the methods of an interface, or describe one and what it takes.

    They are described by the device library, so no device is contacted. Call one
    with 'axis api call'.
    """
    if method is None:
        render(
            [
                {
                    "name": known.name,
                    "kind": known.kind,
                    "description": known.description.partition("\n")[0],
                }
                for known in operations.interface_methods(interface).values()
            ],
            as_json,
        )
        return
    described = _interface_method(interface, method)
    if as_json:
        render(asdict(described), as_json=True)
        return
    names = _short_names(described)
    formatter = ctx.make_formatter()
    for paragraph in described.description.split("\n\n"):
        formatter.write_paragraph()
        formatter.write_text(paragraph)
    for place in ("", *described.objects):
        rows = [
            (
                f"{names[value.name]}={VALUE_KINDS[value.kind]}",
                _about(value, value.name in described.required),
            )
            for value in described.values
            if value.name.rpartition(".")[0] == place
        ]
        if rows:
            formatter.write_paragraph()
            if place:
                required = " [required]" if place in described.required else ""
                formatter.write_text(f"{place}: {described.objects[place]}{required}")
            with formatter.indentation():
                formatter.write_dl(rows)
    if described.current:
        formatter.write_paragraph()
        formatter.write_text(
            f"A value that is left out keeps what {described.current} reads."
        )
    click.echo(formatter.getvalue(), nl=False)


def _named_value(text: str) -> tuple[str, str]:
    """Read NAME=VALUE, where @FILE takes the value from a file."""
    name, given, value = text.partition("=")
    if not given or not name:
        msg = f"{text!r} is not NAME=VALUE."
        raise click.BadParameter(msg)
    if value.startswith("@"):
        try:
            value = Path(value[1:]).read_text().rstrip("\r\n")
        except (OSError, UnicodeError) as exc:
            msg = f"Unable to read {value[1:]}."
            raise click.BadParameter(msg) from exc
    elif "password" in name.lower() and value:
        click.echo(
            f"The shell can keep this password in its history. Use {name}=@FILE.",
            err=True,
        )
    return name, value


@api.command("call")
@interface_argument
@click.argument("method", shell_complete=complete_methods)
@click.argument(
    "values", nargs=-1, metavar="[NAME=VALUE]...", shell_complete=complete_values
)
@click.option("--yes", is_flag=True, help="Change the device without asking.")
@device_option
@json_option
@click.pass_obj
def api_call(
    runtime: Runtime,
    interface: str,
    method: str,
    values: tuple[str, ...],
    yes: bool,
    device: str | None,
    as_json: bool,
) -> None:
    """Call a method of an interface. 'axis api methods' lists and describes them.

    Values have the library's names, and the last part of a name is enough when only
    one has it. NAME=@FILE takes a value from a file, which keeps a password out of
    the shell's history. Example: axis api call intercom update_configuration
    presence_timeout=20 pin_length=6 --device front-door.

    A method that changes the device asks first, and is sent once. One that follows
    the device prints until Ctrl-C.
    """
    record = runtime.device(device)
    described = _interface_method(interface, method)
    given = dict(_named_value(value) for value in values)
    changes = described.kind == "change"
    work: Coroutine[Any, Any, object]
    if described.kind == "follow":
        click.echo(f"Following {record.serial}; Ctrl-C stops.", err=True)
        work = operations.follow_interface_method(
            record, interface, method, given, lambda item: render(item, as_json)
        )
    else:
        if changes:
            question = f"Call {method} on {record.serial} ({record.config.host})?"
            confirm(runtime, yes, question)
        work = operations.call_interface_method(
            record, interface, method, given, confirmed=changes
        )
    try:
        result = runtime.run(work)
    except (KeyboardInterrupt, click.Abort) as exc:
        if not changes:
            raise
        msg = (
            f"{method} on {record.serial} was interrupted; its outcome may be unknown. "
            "Read the device before trying again."
        )
        raise interactive.CommandInterrupted(msg) from exc
    render({"status": "done"} if result is None else result, as_json)


@api.command("documentation")
@click.argument("api_id")
@click.argument("major_version")
@device_option
@json_option
@click.pass_obj
def api_documentation(
    runtime: Runtime,
    api_id: str,
    major_version: str,
    device: str | None,
    as_json: bool,
) -> None:
    """Fetch a configuration API version's device-provided documentation."""
    render(
        runtime.run(
            operations.read_configuration_documentation(
                runtime.device(device), api_id, major_version
            )
        ),
        as_json,
    )


@api.command()
@device_option
@click.pass_obj
def browse(runtime: Runtime, device: str | None) -> None:
    """Browse interfaces interactively; requires a terminal. Scripts use interfaces/read."""
    if not sys.stdin.isatty() or not sys.stdout.isatty():
        msg = "API browsing requires a terminal; use api interfaces/read."
        raise click.UsageError(msg)
    interactive.browse_api(runtime, runtime.device(device), cli)


@cli.group()
def params() -> None:
    """Read device configuration parameters."""


@params.command()
@device_option
@json_option
@click.pass_obj
def show(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """Read device parameters with sensitive values redacted."""
    render(runtime.run(operations.parameters(runtime.device(device))), as_json)


@cli.group()
def events() -> None:
    """Find available event types and receive live device events."""


@events.command("list")
@device_option
@json_option
@click.pass_obj
def events_list(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List the event sources and types advertised by the device."""
    render(runtime.run(operations.list_events(runtime.device(device))), as_json)


@events.command()
@device_option
@click.option(
    "--topic",
    help="Only this full topic (example: tns1:Device/tnsaxis:IO/Port). "
    "A topic the library does not support needs --all.",
)
@click.option(
    "--all",
    "all_events",
    is_flag=True,
    help="Include topics that the library does not support or leaves out.",
)
@click.option(
    "--stream-mode",
    type=click.Choice(["auto", "rtsp", "event"]),
    default="auto",
    help="Event transport (auto chooses a supported transport).",
)
@json_option
@click.pass_obj
def listen(
    runtime: Runtime,
    device: str | None,
    topic: str | None,
    all_events: bool,
    stream_mode: str,
    as_json: bool,
) -> None:
    """Listen until Ctrl-C. --json emits one event per line, without status chatter.

    With --all, each event also says how the library reads it and when it came,
    as in the file that the web interface downloads.
    """
    record = runtime.device(device)
    click.echo(f"Listening on {record.serial}; Ctrl-C stops the stream.", err=True)
    runtime.run(
        operations.listen(
            record,
            lambda event: render(event, as_json),
            topic,
            stream_mode,
            all_events=all_events,
        )
    )


@cli.group()
def accounts() -> None:
    """Manage remote accounts. Writes require --apply; previews never contact devices."""


@accounts.command("list")
@device_option
@json_option
@click.pass_obj
def accounts_list(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List account names and privileges, without credentials."""
    render(runtime.run(operations.list_accounts(runtime.device(device))), as_json)


def account_change(
    runtime: Runtime,
    action: str,
    username: str,
    device: str | None,
    password_file: Path | None,
    privilege: str,
    apply: bool,
    yes: bool,
    as_json: bool,
) -> None:
    """Validate and preview account changes before allowing explicit remote writes."""
    try:
        operations.validate_account_username(username)
    except operations.OperationError as exc:
        raise click.BadParameter(str(exc)) from None
    record = runtime.device(device)
    intent = operations.prepare_account_change(
        record, action, username, privilege, password_change=password_file is not None
    )
    try:
        if runtime.guided:
            change_password = action == "create" or (
                action == "update"
                and click.confirm("Change the password too?", default=False)
            )
            intent = replace(intent, password_change=change_password)
            click.echo(
                f"Review {action} on {interactive.display_text(record.serial)} "
                f"({interactive.display_text(record.config.host)}). No change submitted."
            )
            render(intent.preview(), as_json)
            if not click.confirm(
                f"{action.capitalize()} account {username} on {record.serial} now?",
                default=False,
            ):
                click.echo("Preview only; nothing was submitted.")
                return
            password = secret(runtime, password_file) if change_password else None
        elif not apply:
            render(intent.preview(), as_json)
            return
        else:
            if action == "delete":
                confirm(runtime, yes, f"Delete account {username} on {record.serial}?")
            change_password = action == "create" or (
                action == "update"
                and (
                    password_file is not None
                    or (
                        runtime.interactive
                        and click.confirm("Change the password too?", default=False)
                    )
                )
            )
            password = secret(runtime, password_file) if change_password else None
            intent = replace(intent, password_change=change_password)
    except (KeyboardInterrupt, click.Abort) as exc:
        msg = "Cancelled before the account write; nothing was submitted."
        raise interactive.CommandInterrupted(msg) from exc
    try:
        result = runtime.run(
            operations.apply_account_change(
                record,
                intent,
                password,
                authorized=True,
                confirmed=action == "delete",
            )
        )
    except (KeyboardInterrupt, click.Abort) as exc:
        msg = (
            f"Account change on {record.serial} interrupted; its outcome may be unknown. "
            "Read accounts before retrying. No write will be retried automatically."
        )
        raise interactive.CommandInterrupted(msg) from exc
    render(result.payload(), as_json)


def register_account_write(action: str) -> None:
    """Define create, update, and delete commands with the same review and apply rules."""

    @accounts.command(
        action,
        help=f"{action.capitalize()} a remote account. Without --apply, only preview.",
    )
    @click.argument("username")
    @device_option
    @click.option("--apply", is_flag=True, help="Perform the remote write.")
    @json_option
    @click.pass_obj
    def command(
        runtime: Runtime,
        username: str,
        device: str | None,
        apply: bool,
        as_json: bool,
        yes: bool = False,
        password_file: Path | None = None,
        privilege: str = "viewer",
    ) -> None:
        account_change(
            runtime,
            action,
            username,
            device,
            password_file,
            privilege,
            apply,
            yes,
            as_json,
        )

    if action == "delete":
        command.params.append(
            click.Option(
                ["--yes"], is_flag=True, help="Confirm destructive writes in scripts."
            )
        )
    else:
        privilege_option = click.Option(
            ["--privilege"],
            type=click.Choice(
                [
                    "viewer",
                    "viewer_ptz",
                    "operator",
                    "operator_ptz",
                    "admin",
                    "admin_ptz",
                ]
            ),
            required=action == "update",
            show_default=True,
            help="Account privilege; updates require an explicit choice.",
        )
        if action == "create":
            privilege_option.default = "viewer"
        command.params.extend(
            [
                click.Option(
                    ["--password-file"],
                    type=click.Path(path_type=Path, dir_okay=False),
                    help="Read the new password from a private file.",
                ),
                privilege_option,
            ]
        )


for _action in ("create", "update", "delete"):
    register_account_write(_action)


@cli.group()
def siren() -> None:
    """Read, start and stop a device's sirens and lights (Siren and light API)."""


def siren_data(runtime: Runtime, record: DeviceRecord) -> dict[str, Any]:
    """Read capabilities, profiles and running operations in one live read."""
    data = runtime.run(operations.read_interface(record, "siren_and_light"))
    return data if isinstance(data, dict) else {}


def _choices(value: object) -> str:
    """Show a list of allowed values compactly, such as 1, 2, 3."""
    return ", ".join(str(item) for item in value) if isinstance(value, list) else ""


def siren_pattern_rows(data: dict[str, Any]) -> list[dict[str, object]]:
    """List every pattern with the intensities the device's power allows."""
    capabilities = data.get("capabilities") or {}
    poe_class = str(capabilities.get("poe_class", ""))
    rows: list[dict[str, object]] = []
    for function, patterns in (capabilities.get("patterns") or {}).items():
        for pattern in patterns:
            levels = (pattern.get("intensity") or {}).get(poe_class) or {}
            priority = pattern.get("priority") or {}
            rows.append(
                {
                    "function": function,
                    "pattern": pattern.get("name", ""),
                    "intensities": _choices(levels.get("possible")),
                    "default_intensity": levels.get("default", ""),
                    "priorities": _choices(priority.get("possible")),
                }
            )
    return rows


def siren_profile_rows(data: dict[str, Any]) -> list[dict[str, object]]:
    """List the stored profiles with the functions each one uses."""
    return [
        {
            "name": name,
            "functions": ", ".join(profile.get("signals") or {}),
            "description": profile.get("description", ""),
        }
        for name, profile in (data.get("profiles") or {}).items()
    ]


def siren_status_rows(data: dict[str, Any]) -> list[dict[str, object]]:
    """List the running or waiting operations; empty when nothing runs."""
    rows: list[dict[str, object]] = []
    for operation in data.get("status") or []:
        signal = operation.get("signal") or {}
        left = operation.get("duration_left")
        rows.append(
            {
                "function": operation.get("function", ""),
                "id": operation.get("id", ""),
                "pattern": signal.get("pattern", ""),
                "intensity": ""
                if signal.get("intensity") is None
                else signal["intensity"],
                "priority": ""
                if signal.get("priority") is None
                else signal["priority"],
                "seconds_left": "" if left is None else left,
                "profile": operation.get("profile") or "",
            }
        )
    return rows


@siren.command("status")
@device_option
@json_option
@click.pass_obj
def siren_status(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List what the sirens and lights are doing now; an empty list means idle."""
    rows = siren_status_rows(siren_data(runtime, runtime.device(device)))
    if not rows and not as_json:
        click.echo("Nothing is running.")
        return
    render(rows, as_json)


@siren.command("patterns")
@device_option
@json_option
@click.pass_obj
def siren_patterns(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List the patterns the device can play, with allowed intensities and priorities."""
    render(siren_pattern_rows(siren_data(runtime, runtime.device(device))), as_json)


@siren.command("profiles")
@device_option
@json_option
@click.pass_obj
def siren_profiles(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List the profiles stored on the device."""
    render(siren_profile_rows(siren_data(runtime, runtime.device(device))), as_json)


def siren_write(
    runtime: Runtime, record: DeviceRecord, action: str, work: Coroutine[Any, Any, Any]
) -> object:
    """Send one start or stop, reporting an interruption as an unknown outcome."""
    try:
        return runtime.run(work)
    except (KeyboardInterrupt, click.Abort) as exc:
        msg = (
            f"The {action} on {record.serial} was interrupted; its outcome may be "
            "unknown. Run 'axis siren status' before retrying."
        )
        raise interactive.CommandInterrupted(msg) from exc


siren_yes_option = click.option(
    "--yes", is_flag=True, help="Start without asking, for scripts."
)


@siren.command("start")
@click.argument("pattern")
@click.option(
    "--intensity",
    type=click.IntRange(min=0),
    help="Loudness level; see 'siren patterns'.",
)
@click.option(
    "--duration",
    type=click.IntRange(min=0),
    help="Seconds to sound; 0 or Enter sounds until stopped.",
)
@click.option(
    "--priority",
    type=click.IntRange(min=1),
    help="Priority; a start replaces a running one with the same priority.",
)
@device_option
@siren_yes_option
@json_option
@click.pass_obj
def siren_start(
    runtime: Runtime,
    pattern: str,
    intensity: int | None,
    duration: int | None,
    priority: int | None,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Sound the siren with PATTERN, such as 'Siren: Evac'; prints the operation ID."""
    record = runtime.device(device)
    length = f"for {duration} seconds" if duration else "until it is stopped"
    confirm(
        runtime,
        yes,
        f"Sound {pattern!r} on {record.serial} ({record.config.host}) {length}?",
    )
    render(
        siren_write(
            runtime,
            record,
            "start",
            operations.start_siren_and_light(
                record,
                pattern=pattern,
                intensity=intensity,
                duration=duration,
                priority=priority,
            ),
        ),
        as_json,
    )


@siren.command("start-profile")
@click.argument("profile")
@device_option
@siren_yes_option
@json_option
@click.pass_obj
def siren_start_profile(
    runtime: Runtime, profile: str, device: str | None, yes: bool, as_json: bool
) -> None:
    """Start the stored PROFILE; prints the started operations' IDs."""
    record = runtime.device(device)
    confirm(
        runtime,
        yes,
        f"Start profile {profile!r} on {record.serial} ({record.config.host})?",
    )
    render(
        siren_write(
            runtime,
            record,
            "start",
            operations.start_siren_and_light(record, profile=profile),
        ),
        as_json,
    )


def _operation_id(value: str | None) -> int | str | None:
    """Send a numeric ID as a number, as the device reported it."""
    return int(value) if value is not None and value.isdecimal() else value


@siren.command("stop")
@click.option("--siren-id", help="Stop one siren operation; see 'siren status'.")
@click.option("--light-id", help="Stop one light operation; see 'siren status'.")
@click.option("--profile", help="Stop what a stored profile started.")
@click.option("--all", "stop_all", is_flag=True, help="Stop every siren and light.")
@device_option
@json_option
@click.pass_obj
def siren_stop(
    runtime: Runtime,
    siren_id: str | None,
    light_id: str | None,
    profile: str | None,
    stop_all: bool,
    device: str | None,
    as_json: bool,
) -> None:
    """Stop one operation, a profile, or everything (--all)."""
    if (
        sum(value is not None for value in (siren_id, light_id, profile))
        + int(stop_all)
        != 1
    ):
        msg = "Give exactly one of --siren-id, --light-id, --profile or --all."
        raise click.UsageError(msg)
    record = runtime.device(device)
    siren_write(
        runtime,
        record,
        "stop",
        operations.stop_siren_and_light(
            record,
            siren_id=_operation_id(siren_id),
            light_id=_operation_id(light_id),
            profile=profile,
            stop_all=stop_all,
        ),
    )
    render({"status": "stopped", "serial": record.serial}, as_json)


@cli.group("siren-config")
def siren_config() -> None:
    """Start, stop and configure sirens and lights (Siren and light configuration API)."""


def siren_config_data(runtime: Runtime, record: DeviceRecord) -> dict[str, Any]:
    """Read the functions, their tasks, the profiles and maintenance mode live."""
    data = runtime.run(
        operations.read_interface(record, "device_configuration.siren_and_light")
    )
    item = data.get("0") if isinstance(data, dict) else None
    return item if isinstance(item, dict) else {}


def _optional(value: object) -> object:
    """Show a missing value as an empty cell."""
    return "" if value is None else value


def siren_config_pattern_rows(data: dict[str, Any]) -> list[dict[str, object]]:
    """List every function's patterns with the values the device allows now.

    Intensities follow the function's power mode: a limited power supply
    allows fewer levels.
    """
    rows: list[dict[str, object]] = []
    for name, function in (data.get("functions") or {}).items():
        limited = function.get("power_mode") not in (None, "FULL")
        for pattern in (function.get("patterns") or {}).values():
            levels = (
                pattern.get("intensities_limited")
                if limited and pattern.get("intensities_limited") is not None
                else pattern.get("intensities")
            )
            rows.append(
                {
                    "function": name,
                    "class": function.get("function_class", ""),
                    "pattern": pattern.get("name", ""),
                    "intensities": _choices(levels),
                    "priorities": _choices(pattern.get("priorities")),
                    "speeds": _choices(pattern.get("speeds")),
                    "colors": _choices(pattern.get("colors")),
                }
            )
    return rows


def siren_config_profile_rows(data: dict[str, Any]) -> list[dict[str, object]]:
    """List the stored profiles with the pattern each function starts."""
    return [
        {
            "name": name,
            "functions": ", ".join(
                f"{function}: {entry.get('pattern', '')}"
                for function, entry in (profile.get("functions") or {}).items()
            ),
            "resume_on_startup": profile.get("resume_on_startup", False),
            "description": _optional(profile.get("description")),
        }
        for name, profile in (data.get("profiles") or {}).items()
    ]


def siren_config_status_rows(data: dict[str, Any]) -> list[dict[str, object]]:
    """List the running tasks of every function; empty when nothing runs."""
    return [
        {
            "function": name,
            "task_id": task.get("id", ""),
            "pattern": task.get("pattern", ""),
            "intensity": _optional(task.get("intensity")),
            "priority": _optional(task.get("priority")),
            "left": _optional(task.get("duration_left")),
            "profile": _optional(task.get("profile")),
        }
        for name, function in (data.get("functions") or {}).items()
        for task in (function.get("tasks") or {}).values()
    ]


@siren_config.command("status")
@device_option
@json_option
@click.pass_obj
def siren_config_status(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List the running tasks; an empty list means nothing runs."""
    data = siren_config_data(runtime, runtime.device(device))
    rows = siren_config_status_rows(data)
    maintenance = (data.get("maintenance_mode") or {}).get("running")
    if as_json:
        render({"maintenance_mode": maintenance, "tasks": rows}, as_json)
        return
    if maintenance:
        click.echo("Maintenance mode is on.")
    if not rows:
        click.echo("Nothing is running.")
        return
    render(rows)


@siren_config.command("patterns")
@device_option
@json_option
@click.pass_obj
def siren_config_patterns(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List each function's patterns with allowed intensities, priorities and colors."""
    render(
        siren_config_pattern_rows(siren_config_data(runtime, runtime.device(device))),
        as_json,
    )


@siren_config.command("profiles")
@device_option
@json_option
@click.pass_obj
def siren_config_profiles(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List the profiles stored on the device."""
    render(
        siren_config_profile_rows(siren_config_data(runtime, runtime.device(device))),
        as_json,
    )


def siren_config_write(
    runtime: Runtime, record: DeviceRecord, action: str, work: Coroutine[Any, Any, Any]
) -> object:
    """Send one change, reporting an interruption as an unknown outcome."""
    try:
        return runtime.run(work)
    except (KeyboardInterrupt, click.Abort) as exc:
        msg = (
            f"The {action} on {record.serial} was interrupted; its outcome may be "
            "unknown. Run 'axis siren-config status' before retrying."
        )
        raise interactive.CommandInterrupted(msg) from exc


def pattern_settings_options(
    max_priority: int,
) -> Callable[[Callable[..., Any]], Callable[..., Any]]:
    """Add the options that override a pattern's defaults."""

    def decorate(command: Callable[..., Any]) -> Callable[..., Any]:
        for option in reversed(
            [
                click.option(
                    "--intensity",
                    type=click.IntRange(0, 5),
                    help="Intensity; see 'siren-config patterns'.",
                ),
                click.option(
                    "--priority",
                    type=click.IntRange(1, max_priority),
                    help="Priority; see 'siren-config patterns'.",
                ),
                click.option(
                    "--speed", type=click.IntRange(1, 5), help="Pattern speed."
                ),
                click.option(
                    "--threshold",
                    type=click.IntRange(0, 100),
                    help="Audio visualizer threshold.",
                ),
                click.option(
                    "--color",
                    "colors",
                    multiple=True,
                    help="A light color; repeat for patterns with several.",
                ),
                click.option(
                    "--beam-shape", help="Beam shape instead of the light's default."
                ),
                click.option(
                    "--seconds", type=click.IntRange(min=1), help="Run for seconds."
                ),
                click.option(
                    "--repetitions",
                    type=click.IntRange(min=1),
                    help="Run the pattern this many times.",
                ),
                click.option(
                    "--until-stopped", is_flag=True, help="Run until it is stopped."
                ),
            ]
        ):
            command = option(command)
        return command

    return decorate


def _pattern_settings(options: dict[str, Any]) -> dict[str, object] | None:
    """Collect the given pattern settings by their operation names."""
    durations = [
        {"unit": unit, "value": options[name]}
        for name, unit in (("seconds", "SECONDS"), ("repetitions", "REPETITIONS"))
        if options[name] is not None
    ]
    if options["until_stopped"]:
        durations.append({"unit": "CONTINUOUS"})
    if len(durations) > 1:
        msg = "Give at most one of --seconds, --repetitions or --until-stopped."
        raise click.UsageError(msg)
    settings: dict[str, object] = {
        key: options[key]
        for key in ("intensity", "priority", "speed", "threshold")
        if options[key] is not None
    }
    if options["colors"]:
        settings["colors"] = list(options["colors"])
    if options["beam_shape"] is not None:
        settings["beam_shape_override"] = options["beam_shape"]
    if durations:
        settings["duration"] = durations[0]
    return settings or None


start_at_option = click.option(
    "--start-at",
    help="Start at an ISO 8601 time with a time zone, on functions that support it.",
)


@siren_config.command("start")
@click.argument("function")
@click.argument("pattern")
@pattern_settings_options(10)
@start_at_option
@device_option
@siren_yes_option
@json_option
@click.pass_obj
def siren_config_start(
    runtime: Runtime,
    function: str,
    pattern: str,
    start_at: str | None,
    device: str | None,
    yes: bool,
    as_json: bool,
    **options: Any,
) -> None:
    """Start PATTERN on FUNCTION, such as Siren 'Evac'; prints the task ID."""
    settings = _pattern_settings(options)
    record = runtime.device(device)
    when = f" at {start_at}" if start_at else ""
    confirm(
        runtime,
        yes,
        f"Start {pattern!r} on {function!r}{when} on {record.serial} "
        f"({record.config.host})?",
    )
    render(
        siren_config_write(
            runtime,
            record,
            "start",
            operations.start_siren_light_pattern(
                record,
                function=function,
                pattern=pattern,
                settings=settings,
                start_at=start_at,
            ),
        ),
        as_json,
    )


@siren_config.command("start-profile")
@click.argument("profile")
@start_at_option
@device_option
@siren_yes_option
@json_option
@click.pass_obj
def siren_config_start_profile(
    runtime: Runtime,
    profile: str,
    start_at: str | None,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Start the stored PROFILE; prints the task started on each function."""
    record = runtime.device(device)
    when = f" at {start_at}" if start_at else ""
    confirm(
        runtime,
        yes,
        f"Start profile {profile!r}{when} on {record.serial} ({record.config.host})?",
    )
    render(
        siren_config_write(
            runtime,
            record,
            "start",
            operations.start_siren_light_profile(
                record, profile=profile, start_at=start_at
            ),
        ),
        as_json,
    )


@siren_config.command("stop")
@click.option("--function", help="Stop a function's tasks, or with --task one task.")
@click.option("--task", "task_id", help="Stop one task; see 'siren-config status'.")
@click.option("--profile", help="Stop the tasks a stored profile started.")
@click.option("--all", "stop_all", is_flag=True, help="Stop every task.")
@device_option
@json_option
@click.pass_obj
def siren_config_stop(
    runtime: Runtime,
    function: str | None,
    task_id: str | None,
    profile: str | None,
    stop_all: bool,
    device: str | None,
    as_json: bool,
) -> None:
    """Stop one task, a function, a profile, or everything (--all)."""
    if sum((function is not None, profile is not None, stop_all)) != 1 or (
        task_id is not None and function is None
    ):
        msg = (
            "Give exactly one of --function (with optional --task), --profile or --all."
        )
        raise click.UsageError(msg)
    record = runtime.device(device)
    siren_config_write(
        runtime,
        record,
        "stop",
        operations.stop_siren_light_tasks(
            record,
            function=function,
            task_id=task_id,
            profile=profile,
            stop_all=stop_all,
        ),
    )
    render({"status": "stopped", "serial": record.serial}, as_json)


def _one_setting(settings: dict[str, object]) -> tuple[str, object]:
    """Return the single setting given, or refuse none or several."""
    given = [(key, value) for key, value in settings.items() if value is not None]
    if len(given) != 1:
        msg = "Give exactly one of " + ", ".join(
            f"--{key.replace('_', '-')}" for key in settings
        )
        raise click.UsageError(msg + ".")
    return given[0]


@siren_config.command("task")
@click.argument("function")
@click.argument("task_id")
@click.option("--intensity", type=click.IntRange(0, 5), help="New intensity.")
@click.option("--beam-shape", help="New beam shape.")
@click.option("--threshold", type=click.IntRange(0, 100), help="New threshold.")
@device_option
@json_option
@click.pass_obj
def siren_config_task(
    runtime: Runtime,
    function: str,
    task_id: str,
    intensity: int | None,
    beam_shape: str | None,
    threshold: int | None,
    device: str | None,
    as_json: bool,
) -> None:
    """Change one setting of the running task TASK_ID on FUNCTION."""
    setting, value = _one_setting(
        {"intensity": intensity, "beam_shape": beam_shape, "threshold": threshold}
    )
    record = runtime.device(device)
    siren_config_write(
        runtime,
        record,
        "change",
        operations.change_siren_light_task(
            record, function=function, task_id=task_id, setting=setting, value=value
        ),
    )
    render({"status": "changed", "serial": record.serial}, as_json)


@siren_config.command("beam-shape")
@click.argument("function")
@click.argument("beam_shape")
@device_option
@json_option
@click.pass_obj
def siren_config_beam_shape(
    runtime: Runtime, function: str, beam_shape: str, device: str | None, as_json: bool
) -> None:
    """Set the BEAM_SHAPE that light FUNCTION uses when a start chooses none."""
    record = runtime.device(device)
    siren_config_write(
        runtime,
        record,
        "change",
        operations.set_siren_light_default_beam_shape(
            record, function=function, beam_shape=beam_shape
        ),
    )
    render({"status": "changed", "serial": record.serial}, as_json)


@siren_config.command("health-check")
@click.argument("function")
@device_option
@siren_yes_option
@json_option
@click.pass_obj
def siren_config_health_check(
    runtime: Runtime, function: str, device: str | None, yes: bool, as_json: bool
) -> None:
    """Run FUNCTION's health check; it may sound or light up."""
    record = runtime.device(device)
    confirm(
        runtime,
        yes,
        f"Run the health check of {function!r} on {record.serial} "
        f"({record.config.host})? It may sound or light up.",
    )
    render(
        siren_config_write(
            runtime,
            record,
            "health check",
            operations.check_siren_light_health(record, function=function),
        ),
        as_json,
    )


@siren_config.command("maintenance")
@click.option(
    "--seconds",
    type=click.IntRange(min=1),
    help="Stay in maintenance mode this long; leave out to stay until stopped.",
)
@click.option("--stop", is_flag=True, help="Stop maintenance mode.")
@device_option
@json_option
@click.pass_obj
def siren_config_maintenance(
    runtime: Runtime,
    seconds: int | None,
    stop: bool,
    device: str | None,
    as_json: bool,
) -> None:
    """Start maintenance mode, for servicing the device, or --stop it."""
    if stop and seconds is not None:
        msg = "--seconds only applies when starting maintenance mode."
        raise click.UsageError(msg)
    record = runtime.device(device)
    siren_config_write(
        runtime,
        record,
        "maintenance mode change",
        operations.set_siren_light_maintenance_mode(
            record, running=not stop, seconds=seconds
        ),
    )
    render(
        {"maintenance_mode": not stop, "serial": record.serial},
        as_json,
    )


@siren_config.group("profile")
def siren_config_profile() -> None:
    """Add, remove and change the profiles stored on the device."""


@siren_config_profile.command("add")
@click.argument("profile")
@click.option("--description", help="What the profile is for.")
@click.option(
    "--resume-on-startup/--no-resume-on-startup",
    default=None,
    help="Restart the profile when the device starts.",
)
@device_option
@json_option
@click.pass_obj
def siren_config_profile_add(
    runtime: Runtime,
    profile: str,
    description: str | None,
    resume_on_startup: bool | None,
    device: str | None,
    as_json: bool,
) -> None:
    """Add the empty PROFILE; add functions with 'profile function-add'."""
    record = runtime.device(device)
    siren_config_write(
        runtime,
        record,
        "change",
        operations.add_siren_light_profile(
            record,
            profile=profile,
            description=description,
            resume_on_startup=resume_on_startup,
        ),
    )
    render({"status": "added", "profile": profile}, as_json)


@siren_config_profile.command("remove")
@click.argument("profile")
@device_option
@click.option("--yes", is_flag=True, help="Remove without asking, for scripts.")
@json_option
@click.pass_obj
def siren_config_profile_remove(
    runtime: Runtime, profile: str, device: str | None, yes: bool, as_json: bool
) -> None:
    """Remove the stored PROFILE."""
    record = runtime.device(device)
    confirm(
        runtime,
        yes,
        f"Remove profile {profile!r} from {record.serial} ({record.config.host})?",
    )
    siren_config_write(
        runtime,
        record,
        "change",
        operations.remove_siren_light_profile(record, profile=profile),
    )
    render({"status": "removed", "profile": profile}, as_json)


@siren_config_profile.command("function-add")
@click.argument("profile")
@click.argument("function")
@click.argument("pattern")
@pattern_settings_options(13)
@device_option
@json_option
@click.pass_obj
def siren_config_profile_function_add(
    runtime: Runtime,
    profile: str,
    function: str,
    pattern: str,
    device: str | None,
    as_json: bool,
    **options: Any,
) -> None:
    """Make PROFILE start PATTERN on FUNCTION."""
    settings = _pattern_settings(options)
    record = runtime.device(device)
    siren_config_write(
        runtime,
        record,
        "change",
        operations.add_siren_light_profile_function(
            record,
            profile=profile,
            function=function,
            pattern=pattern,
            settings=settings,
        ),
    )
    render({"status": "added", "profile": profile, "function": function}, as_json)


@siren_config_profile.command("function-remove")
@click.argument("profile")
@click.argument("function")
@device_option
@json_option
@click.pass_obj
def siren_config_profile_function_remove(
    runtime: Runtime, profile: str, function: str, device: str | None, as_json: bool
) -> None:
    """Stop PROFILE from using FUNCTION."""
    record = runtime.device(device)
    siren_config_write(
        runtime,
        record,
        "change",
        operations.remove_siren_light_profile_function(
            record, profile=profile, function=function
        ),
    )
    render({"status": "removed", "profile": profile, "function": function}, as_json)


@siren_config_profile.command("function-set")
@click.argument("profile")
@click.argument("function")
@click.option("--intensity", type=click.IntRange(0, 5), help="New intensity.")
@click.option("--beam-shape", help="New beam shape.")
@click.option("--threshold", type=click.IntRange(0, 100), help="New threshold.")
@click.option(
    "--clear-beam-shape", is_flag=True, help="Use the light's default beam shape."
)
@device_option
@json_option
@click.pass_obj
def siren_config_profile_function_set(
    runtime: Runtime,
    profile: str,
    function: str,
    intensity: int | None,
    beam_shape: str | None,
    threshold: int | None,
    clear_beam_shape: bool,
    device: str | None,
    as_json: bool,
) -> None:
    """Change one setting PROFILE uses for FUNCTION."""
    setting, value = _one_setting(
        {
            "intensity": intensity,
            "beam_shape": beam_shape,
            "threshold": threshold,
            "clear_beam_shape": clear_beam_shape or None,
        }
    )
    if setting in {"beam_shape", "clear_beam_shape"}:
        setting, value = "beam_shape_override", beam_shape
    record = runtime.device(device)
    siren_config_write(
        runtime,
        record,
        "change",
        operations.change_siren_light_profile_function(
            record, profile=profile, function=function, setting=setting, value=value
        ),
    )
    render({"status": "changed", "profile": profile, "function": function}, as_json)


@cli.group()
def applications() -> None:
    """See and update the applications (ACAPs) on your devices."""


NO_ACAP_FOLDER = (
    "No ACAP folder is configured. Choose one in the web interface's Server settings."
)


def folder_packages(folder: str) -> list[Package]:
    """Inspect the packages in the ACAP folder, and name on stderr those it skips."""
    catalog = scan_folder(folder)
    for error in catalog["errors"]:
        click.echo(f"Skipped {error['filename']}: {error['message']}", err=True)
    return [Package(**entry) for entry in catalog["packages"]]


@dataclass(frozen=True)
class FoundApplications:
    """What the devices of one command have, and the devices that failed."""

    records: dict[str, DeviceRecord]
    rows: list[InstalledApplication]
    failed: dict[str, OperationError]

    def name(self, serial: str) -> str:
        """Name a device as the user did, or by its serial."""
        return self.records[serial].alias or serial

    @property
    def errors(self) -> dict[str, OperationError]:
        """The failures, without the devices that have no support for applications."""
        return {
            serial: error
            for serial, error in self.failed.items()
            if error.kind != ErrorKind.UNSUPPORTED
        }

    @property
    def summary(self) -> str:
        """Count the devices that failed."""
        return f"Could not read {len(self.errors)} of {len(self.records)} devices."

    def report(self, failed: dict[str, OperationError]) -> None:
        """Name each device that failed on stderr, with the reason."""
        for serial, error in failed.items():
            if error.kind == ErrorKind.UNSUPPORTED:
                click.echo(f"{self.name(serial)}: {error}", err=True)
            else:
                interactive.report_error(error, self.name(serial))


def find_applications(
    runtime: Runtime, device: str | None, packages: list[Package]
) -> FoundApplications:
    """Read all saved devices, or one, and compare them with the packages."""
    chosen = device or (runtime.selected if runtime.interactive else None)
    records = (
        [runtime.device(chosen)] if chosen else list(runtime.registry.load().values())
    )
    found, failed = runtime.run(operations.read_applications(records))
    if chosen and failed:
        raise failed[records[0].serial]
    return FoundApplications(
        {record.serial: record for record in records},
        compare_applications(found, packages),
        failed,
    )


@applications.command("list")
@device_option
@json_option
@click.pass_obj
def applications_list(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List installed applications on all saved devices, or on one with --device.

    The update column names the newest version in the ACAP folder that suits the
    device. The folder is the one set in the web interface's Server settings.
    Nothing is installed.
    """
    folder = runtime.registry.web_acap_folder()
    packages: list[Package] = []
    if not folder:
        click.echo(f"{NO_ACAP_FOLDER} Newer versions are not shown.", err=True)
    else:
        try:
            packages = folder_packages(folder)
        except PackageError as exc:
            click.echo(f"Newer versions are not shown: {exc}", err=True)
    found = find_applications(runtime, device, packages)
    if len(found.failed) < len(found.records) or not found.errors:
        render(
            [
                {**row.public(), "alias": found.records[row.device].alias}
                for row in found.rows
            ]
            if as_json
            else [
                {
                    "application": row.nice_name or row.name,
                    "version": row.version,
                    "update": row.update,
                    "device": found.name(row.device),
                    "status": row.status,
                    "note": row.reason,
                }
                for row in found.rows
            ],
            as_json,
        )
    found.report(found.failed)
    if found.errors:
        raise click.ClickException(found.summary)


@applications.command("update")
@click.argument("names", nargs=-1, metavar="[NAME]...")
@click.option(
    "--version",
    help=(
        "Install this version of the application NAME instead of the newest, also "
        "if it is from another vendor."
    ),
)
@click.option(
    "--replace",
    is_flag=True,
    help=(
        "If a device refuses a package because the vendor differs, remove its "
        "application first. This deletes the application's data and settings."
    ),
)
@device_option
@click.option("--yes", is_flag=True, help="Update without asking, for scripts.")
@json_option
@click.pass_obj
def applications_update(
    runtime: Runtime,
    names: tuple[str, ...],
    version: str | None,
    replace: bool,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Update applications to the newest package that suits each device.

    Updates every application that "axis applications list" shows an update for,
    or only those with a NAME given, on all saved devices or on one with
    --device. What will change is shown first. The devices are updated one at a
    time, and each is read again to see whether it has the new version.
    """
    if version is not None and (not version or len(names) != 1):
        msg = "Give --version a version, and name the one application that it is for."
        raise click.UsageError(msg)
    folder = runtime.registry.web_acap_folder()
    if not folder:
        raise click.ClickException(NO_ACAP_FOLDER)
    try:
        packages = folder_packages(folder)
    except PackageError as exc:
        raise click.ClickException(str(exc)) from exc
    found = find_applications(runtime, device, packages)
    found.report(found.errors)
    for name in names:
        if not any(named(row, (name,)) for row in found.rows):
            msg = f"No device that was read has an application called {name!r}."
            raise click.ClickException(msg)
    rows = [row for row in found.rows if not names or named(row, names)]
    chosen, left_out = choose_packages(rows, version)
    review = runtime.run(
        review_updates(found.records, chosen, packages, replace=replace)
    )
    updates = review.updates
    found.report(review.failed)
    for row, reason in left_out + review.left_out:
        line = f"Left out {row.nice_name or row.name} on {found.name(row.device)}"
        click.echo(interactive.display_text(f"{line}: {reason}"), err=True)
    if updates:
        carry_out_updates(runtime, found, updates, folder, yes=yes)
    if updates or as_json:
        render(update_results(found, updates, as_json=as_json), as_json)
    wanted = len(chosen) + len(left_out)
    if not wanted:
        click.echo(
            f"Every device already has version {version}."
            if version
            else "There is nothing to update. 'axis applications list' says why.",
            err=True,
        )
    updated = sum(update.stage == "updated" for update in updates)
    problems = [found.summary] if found.errors else []
    if updated < wanted:
        problems.append(f"{updated} of {wanted} applications were updated.")
    if problems:
        raise click.ClickException(" ".join(problems))


def choose_packages(
    rows: list[InstalledApplication], version: str | None
) -> tuple[
    list[tuple[InstalledApplication, PackageChoice]],
    list[tuple[InstalledApplication, str]],
]:
    """Choose a package for each row, and say why one cannot have this version.

    Without a version, each row gets the package that is taken by default, if
    there is one. A row that already has the version needs nothing.
    """
    chosen = []
    left_out = []
    for row in rows:
        choice = next(
            (
                choice
                for choice in row.choices
                if (
                    same_version(choice.version, version)
                    if version
                    else not choice.caution
                )
            ),
            None,
        )
        if choice is not None:
            chosen.append((row, choice))
        elif version and not same_version(row.version, version):
            reason = f"Version {version} is not an update for it. {row.reason}"
            left_out.append((row, reason.strip()))
    return chosen, left_out


def named(row: InstalledApplication, names: tuple[str, ...]) -> bool:
    """Tell whether a row's package name or shown name is among the names given."""
    wanted = {name.casefold() for name in names}
    # A device may send no shown name, which must not match an empty argument.
    known = {name.casefold() for name in (row.name, row.nice_name) if name}
    return bool(wanted & known)


def carry_out_updates(
    runtime: Runtime,
    found: FoundApplications,
    updates: list[ApplicationUpdate],
    folder: str,
    *,
    yes: bool,
) -> None:
    """Show what will change, ask, and update one device at a time."""

    def title(update: ApplicationUpdate) -> str:
        application = update.package.friendly_name or update.package.name
        return interactive.display_text(
            f"{application} on {found.name(update.record.serial)}"
        )

    warnings: dict[str, list[str]] = {}
    for update in updates:
        versions = f"{update.version or 'unknown version'} -> {update.package.version}"
        click.echo(f"{title(update)}: {interactive.display_text(versions)}", err=True)
        # Installing it as a new application may take more care than updating.
        more = update.install_warnings if update.replace else ()
        for warning in dict.fromkeys((*update.warnings, *more)):
            warnings.setdefault(warning, []).append(title(update))
    for warning, titles in warnings.items():
        which = "all of them" if len(titles) == len(updates) else ", ".join(titles)
        about = f" for {which}" if len(updates) > 1 else ""
        click.echo(f"Note{about}: {warning}", err=True)
    count = "1 application" if len(updates) == 1 else f"{len(updates)} applications"
    question = (
        f"Update {count}? An interrupted or failed update can remove both versions."
    )
    if any(update.replace for update in updates):
        question += (
            " If a device refuses a package because the vendor differs, its application "
            "is removed first, with its data and settings."
        )
    confirm(runtime, yes, question)

    async def execute(update: ApplicationUpdate) -> None:
        click.echo(f"Updating {title(update)}...", err=True)
        await carry_out_update(update, folder)

    waiting = list(updates)

    def report() -> None:
        """Say what there is to know about an update as soon as it is over."""
        while waiting and waiting[0].finished_at is not None:
            update = waiting.pop(0)
            if update.stage != "updated" or update.removed:
                reason = interactive.display_text(update_message(update))
                click.echo(f"  {update.stage.capitalize()}: {reason}", err=True)

    async def run() -> None:
        queue = UpdateQueue(execute, on_change=report)
        queue.start(updates, 1)
        await queue.wait()

    try:
        runtime.run(run())
    except (KeyboardInterrupt, click.Abort) as exc:
        started = [update for update in updates if update.started_at is not None]
        msg = (
            f"The update of {title((started or updates[:1])[-1])} was interrupted; its "
            "outcome may be unknown. Run 'axis applications list' before trying again."
        )
        raise interactive.CommandInterrupted(msg) from exc


def update_message(update: ApplicationUpdate) -> str:
    """Say what the device answered, and what it has after that."""
    if update.stage == "updated" and not update.removed:
        return update.message
    return " ".join(filter(None, (update.upload_message, update.message)))


def update_results(
    found: FoundApplications, updates: list[ApplicationUpdate], *, as_json: bool
) -> list[dict[str, str]]:
    """Say how each update ended, with the list's names for the same things."""
    return [
        {
            "device": update.record.serial,
            "name": update.package.name,
            "nice_name": update.package.friendly_name,
            "version": update.version,
            "update": update.package.version,
            "result": update.stage,
            "message": update_message(update),
            "alias": update.record.alias,
        }
        if as_json
        else {
            "application": update.package.friendly_name or update.package.name,
            "version": update.version,
            "update": update.package.version,
            "device": found.name(update.record.serial),
            "result": update.stage,
        }
        for update in updates
    ]


@cli.group()
def firmware() -> None:
    """List published AXIS OS releases and download one to the firmware folder."""


def firmware_model(runtime: Runtime, device: str | None) -> str:
    """Return the saved model of a device, which names its repository folder."""
    record = runtime.device(device)
    model = record.model or (record.discovery.model if record.discovery else "")
    if not model:
        msg = "The device model is not known yet. Run 'axis device health' to read it."
        raise click.ClickException(msg)
    return model


def firmware_repository[T](runtime: Runtime, read: Coroutine[Any, Any, T]) -> T:
    """Run a public repository read, explaining failures without a traceback."""
    try:
        return runtime.run(read)
    except ValueError as exc:
        raise click.ClickException(str(exc)) from exc
    except (aiohttp.ClientError, TimeoutError, UnicodeError) as exc:
        msg = "The firmware repository could not be read. Try again later."
        raise click.ClickException(msg) from exc


@firmware.command("releases")
@device_option
@json_option
@click.pass_obj
def firmware_releases(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List the device model's published releases, newest first, without contacting the device."""
    model = firmware_model(runtime, device)
    service = OnlineFirmware()
    releases = firmware_repository(runtime, service.releases(model))
    if not as_json:
        click.echo(f"Release folder: {runtime.run(service.folder(model))}", err=True)
    render([release.public() for release in releases], as_json)


@firmware.command("download")
@click.argument("version")
@device_option
@json_option
@click.pass_obj
def firmware_download(
    runtime: Runtime, version: str, device: str | None, as_json: bool
) -> None:
    """Download a published release's image into the configured firmware folder.

    The folder is the one set in the web interface's Server settings; an
    existing file is never replaced.
    """
    model = firmware_model(runtime, device)
    folder = runtime.registry.web_firmware_folder()
    if not folder:
        msg = (
            "No firmware folder is configured. Choose one in the web interface's "
            "Server settings."
        )
        raise click.ClickException(msg)
    release = firmware_repository(runtime, OnlineFirmware().release(model, version))

    def validate() -> None:
        if runtime.registry.web_firmware_folder() != folder:
            msg = "The firmware folder setting changed during the download."
            raise ValueError(msg)

    click.echo(f"Downloading {model} {version} to {folder}...", err=True)
    try:
        image = runtime.run(
            download_firmware(release, folder, "", lambda *_: None, validate)
        )
    except FileExistsError as exc:
        msg = "A firmware file with this name already exists; it was not replaced."
        raise click.ClickException(msg) from exc
    except ValueError as exc:
        raise click.ClickException(str(exc)) from exc
    except (aiohttp.ClientError, TimeoutError, OSError) as exc:
        msg = "Firmware download failed. Check the repository and firmware folder."
        raise click.ClickException(msg) from exc
    render(
        {
            "status": "downloaded",
            "version": version,
            "filename": image.filename,
            "folder": folder,
        },
        as_json,
    )


@cli.command()
@click.option(
    "--check",
    "selected_check",
    type=click.Choice(["all", "installation", "path", "config", "completion"]),
    default="all",
    show_default=True,
    help="Select one offline diagnostic.",
)
@json_option
@click.pass_obj
def doctor(runtime: Runtime, selected_check: str, as_json: bool) -> None:
    """Check installation and local configuration offline; never modify shell files."""
    actual = shutil.which("axis")
    expected = Path(sys.executable).parent / (
        "axis.exe" if sys.platform == "win32" else "axis"
    )
    shadowed = actual is not None and Path(actual).resolve() != expected.resolve()
    source = Path.home() / ".axis" / "completion.zsh"
    checks: list[dict[str, object]] = [
        {
            "check": "installation",
            "status": "ok",
            "message": f"axis {importlib.metadata.version('axis')}; Python {sys.version.split()[0]}",
        },
        {
            "check": "path",
            "status": "warning" if shadowed or actual is None else "ok",
            "message": (
                f"PATH resolves to {actual}; this environment expects {expected}."
                if shadowed
                else actual or "axis is not on PATH"
            ),
        },
        {
            "check": "completion",
            "status": "info",
            "message": (
                f"Completion script {'exists' if source.is_file() else 'not found'} at {source}. "
                "Source it after compinit; current-shell activation cannot be checked from a child process."
            ),
        },
    ]
    try:
        count = len(runtime.registry.load())
        checks.append(
            {
                "check": "config",
                "status": "ok",
                "message": f"{count} registered devices in {runtime.config_path}",
            }
        )
        if runtime.config_path.exists() and runtime.config_path.stat().st_mode & 0o077:
            checks.append(
                {
                    "check": "permissions",
                    "status": "warning",
                    "message": "Credential file is accessible to other users; restrict permissions.",
                }
            )
    except StorageError, OSError:
        checks.append(
            {
                "check": "config",
                "status": "error",
                "message": "Invalid or unreadable registry.",
            }
        )
    if selected_check != "all":
        checks = [
            check
            for check in checks
            if check["check"] == selected_check
            or (selected_check == "config" and check["check"] == "permissions")
        ]
    render(checks, as_json)
    if any(check["status"] == "error" for check in checks):
        raise click.exceptions.Exit(1)


@cli.group()
def completion() -> None:
    """Generate offline shell completion; setup never changes your shell files."""


@completion.command()
def zsh() -> None:
    """Print Zsh completion. Source the saved script after running compinit."""
    click.echo(AxisZshComplete(cli, {}, "axis", "_AXIS_COMPLETE").source())


def main() -> None:
    """Run the Axis command parser, report failures, and close the async runner."""
    runtime = Runtime()
    handler = logging.StreamHandler()
    handler.setFormatter(_CliFormatter("%(message)s"))
    logging.basicConfig(level=logging.CRITICAL, handlers=[handler])
    try:
        with runtime.runner:
            result = cli.main(prog_name="axis", obj=runtime, standalone_mode=False)
            if isinstance(result, int) and result:
                raise SystemExit(result)
    except (operations.OperationError, StorageError) as exc:
        interactive.report_error(exc)
        raise SystemExit(1) from exc
    except click.ClickException as exc:
        exc.show()
        raise SystemExit(exc.exit_code) from exc
    except (KeyboardInterrupt, click.Abort) as exc:
        click.echo("Interrupted. No operation will be retried automatically.", err=True)
        raise SystemExit(130) from exc
    except BrokenPipeError as exc:
        raise SystemExit(0) from exc
