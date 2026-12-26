"""Test canonical CLI commands, local completion, and authorization for device changes."""

from __future__ import annotations

import asyncio
import errno
import json
import logging
from pathlib import Path
import signal
import ssl
import subprocess
import sys
from types import SimpleNamespace
from typing import IO, TYPE_CHECKING
from unittest.mock import AsyncMock, patch

import aiohttp
from aiohttp import web
import click
from click.testing import CliRunner, Result
import pytest

from app.application import operations
from app.application.application_overview import (
    DeviceApplications,
    compare_applications,
)
from app.application.diagnostics import (
    DeviceRequest,
    RequestLog,
    request_trace_configs,
)
from app.application.errors import StorageError
from app.application.firmware_online import ROOTS, OnlineFirmware
from app.application.records import ConnectionSettings, DeviceRecord
from app.application.storage import DeviceRegistry
from app.cli import commands
from app.cli.commands import Runtime, cli
from app.web import server as web_server
from app.web.server.access import WebAccess

from tests.app.application.helpers import create_package

if TYPE_CHECKING:
    from collections.abc import Callable, Iterator
    from typing import Any

    from app.application.acap_catalog import Package


@pytest.mark.parametrize(
    ("logger", "error", "friendly"),
    [
        ("zeroconf", OSError(errno.ENETDOWN, "Network is down"), True),
        ("zeroconf.listener", OSError(errno.ENETDOWN, "Network is down"), True),
        ("zeroconf", OSError(errno.EINVAL, "Unexpected socket failure"), False),
        ("app.cli", OSError(errno.ENETDOWN, "Other operation failed"), False),
        ("zeroconf", None, False),
    ],
)
def test_cli_discovery_warning_formatting(
    logger: str, error: OSError | None, friendly: bool
) -> None:
    """Only known Zeroconf interface-down warnings lose their traceback, without mutating records."""
    record = logging.LogRecord(
        logger,
        logging.WARNING,
        __file__,
        1,
        "Socket warning: %s",
        ("details",),
        (type(error), error, None) if error else None,
    )
    original = logging.Formatter("%(message)s").format(record)
    original_exception_text = record.exc_text
    output = commands._CliFormatter("%(message)s").format(record)
    if friendly:
        assert output.startswith("Warning: a network interface is down")
        assert "discovery results may be incomplete" in output
        assert "OSError" not in output
    else:
        assert output == original
    assert record.msg == "Socket warning: %s"
    assert record.args == ("details",)
    assert record.exc_text == original_exception_text
    if error is None:
        assert record.exc_info is None
    else:
        assert record.exc_info is not None
        assert record.exc_info[1] is error


@pytest.fixture
def runtime(tmp_path: Path) -> Iterator[Runtime]:
    """Provide a private registry and explicitly owned CLI loop."""
    value = Runtime(config_path=tmp_path / "devices.toml")
    value.registry.upsert(
        DeviceRecord(
            "SERIAL",
            ConnectionSettings("camera.local", "root", "top-secret-test-password"),
            "front door",
            "M123",
        )
    )
    with value.runner:
        yield value


def invoke(runtime: Runtime, args: list[str]) -> Result:
    """Invoke canonical parsing against a private runtime."""
    return CliRunner().invoke(cli, args, obj=runtime)


@pytest.mark.parametrize(
    "path",
    [
        [],
        ["devices"],
        ["device"],
        ["api"],
        ["params"],
        ["events"],
        ["accounts"],
        ["completion"],
        ["devices", "list"],
        ["devices", "add"],
        ["devices", "discover"],
        ["devices", "remove"],
        ["devices", "credentials"],
        ["devices", "alias"],
        ["device", "health"],
        ["api", "list"],
        ["api", "interfaces"],
        ["api", "read"],
        ["api", "probe"],
        ["api", "methods"],
        ["api", "call"],
        ["api", "documentation"],
        ["api", "browse"],
        ["params", "show"],
        ["events", "list"],
        ["events", "listen"],
        ["accounts", "list"],
        ["accounts", "create"],
        ["accounts", "update"],
        ["accounts", "delete"],
        ["siren"],
        ["siren", "status"],
        ["siren", "patterns"],
        ["siren", "profiles"],
        ["siren", "start"],
        ["siren", "start-profile"],
        ["siren", "stop"],
        ["siren-config"],
        ["siren-config", "status"],
        ["siren-config", "patterns"],
        ["siren-config", "profiles"],
        ["siren-config", "start"],
        ["siren-config", "start-profile"],
        ["siren-config", "stop"],
        ["siren-config", "task"],
        ["siren-config", "beam-shape"],
        ["siren-config", "health-check"],
        ["siren-config", "maintenance"],
        ["siren-config", "profile"],
        ["siren-config", "profile", "add"],
        ["siren-config", "profile", "remove"],
        ["siren-config", "profile", "function-add"],
        ["siren-config", "profile", "function-remove"],
        ["siren-config", "profile", "function-set"],
        ["applications"],
        ["applications", "list"],
        ["applications", "update"],
        ["firmware"],
        ["firmware", "releases"],
        ["firmware", "download"],
        ["doctor"],
        ["web"],
        ["completion", "zsh"],
    ],
)
def test_help_contract(runtime: Runtime, path: list[str]) -> None:
    """Every published command path has help without device requests."""
    result = invoke(runtime, [*path, "--help"])
    assert result.exit_code == 0, result.output
    assert "Usage:" in result.output


def test_bare_invocation_and_groups(runtime: Runtime) -> None:
    """Non-TTY launcher refuses to prompt, while bare groups show help."""
    result = invoke(runtime, [])
    assert result.exit_code == 2
    assert "terminal" in result.output
    result = invoke(runtime, ["api"])
    assert "Commands:" in result.output


@pytest.mark.parametrize("port", [None, "8766"])
def test_web_uses_shared_launcher(runtime: Runtime, port: str | None) -> None:
    """CLI web launch uses the chosen registry and port."""
    config = runtime.config_path.parent / "other.toml"
    args = ["--config", str(config), "web"]
    if port is not None:
        args.extend(["--port", port])
    with patch.object(web_server, "run_server") as launch:
        result = invoke(runtime, args)
    assert result.exit_code == 0, result.output
    chosen = int(port) if port else 8765
    launch.assert_called_once_with(config, chosen, WebAccess(chosen), None, None)


ALL_INTERFACES = "0.0.0.0"  # noqa: S104 - tests the opt-in home-network listener


def test_web_serves_the_home_network_when_asked(
    runtime: Runtime, tmp_path: Path
) -> None:
    """--bind, --allow-host, and --certfile reach the launcher as access rules."""
    cert = tmp_path / "cert.pem"
    key = tmp_path / "key.pem"
    cert.write_text("cert")
    key.write_text("key")
    args = ["web", "--bind", ALL_INTERFACES, "--allow-host", "Axis.local"]
    args += ["--certfile", str(cert), "--keyfile", str(key)]
    with patch.object(web_server, "run_server") as launch:
        result = invoke(runtime, args)
    assert result.exit_code == 0, result.output
    access = launch.call_args.args[2]
    assert access == WebAccess(8765, ALL_INTERFACES, ("axis.local", "127.0.0.1"), True)
    assert launch.call_args.args[3:] == (cert, key)


@pytest.mark.parametrize(
    ("args", "message"),
    [
        (["--bind", ALL_INTERFACES], "--allow-host"),
        (["--allow-host", "http://axis.local"], "leave out the scheme"),
        (["--keyfile", "KEY"], "--keyfile needs --certfile"),
    ],
)
def test_web_rejects_unusable_access(
    runtime: Runtime, tmp_path: Path, args: list[str], message: str
) -> None:
    """Options that cannot be served report what to change and start nothing."""
    key = tmp_path / "key.pem"
    key.write_text("key")
    args = [str(key) if arg == "KEY" else arg for arg in args]
    with patch.object(web_server, "run_server") as launch:
        result = invoke(runtime, ["web", *args])
    assert result.exit_code == 2
    assert message in result.output
    launch.assert_not_called()


def test_web_reports_an_unusable_certificate(runtime: Runtime, tmp_path: Path) -> None:
    """A certificate that cannot be loaded names the options to check."""
    cert = tmp_path / "cert.pem"
    cert.write_text("not a certificate")
    with patch.object(web_server, "run_server", side_effect=ssl.SSLError):
        result = invoke(runtime, ["web", "--certfile", str(cert)])
    assert result.exit_code == 1
    assert "Check --certfile and --keyfile" in result.output


def test_web_invalid_port_and_startup_failure(runtime: Runtime) -> None:
    """Invalid or busy ports report actionable errors rather than crashing."""
    with patch.object(web_server, "run_server") as launch:
        result = invoke(runtime, ["web", "--port", "0"])
    assert result.exit_code == 2
    launch.assert_not_called()
    with patch.object(web_server, "run_server", side_effect=OSError):
        result = invoke(runtime, ["web"])
    assert result.exit_code == 1
    assert "Cannot start the local web server" in result.output
    assert "--port" in result.output
    with patch.object(
        web_server, "run_server", side_effect=StorageError("Invalid web access token.")
    ):
        result = invoke(runtime, ["web"])
    assert result.exit_code == 1
    assert "Invalid web access token." in result.output


def test_launcher_and_debug(runtime: Runtime, monkeypatch: pytest.MonkeyPatch) -> None:
    """TTY invocation launches guided navigation instead of legacy routing."""
    monkeypatch.setattr(sys.stdin, "isatty", lambda: True)
    with (
        patch("app.cli.commands.sys.stdout") as stdout,
        patch("app.cli.interactive.launch") as launch,
    ):
        stdout.isatty.return_value = True
        cli.main(args=["--debug"], obj=runtime, standalone_mode=False)
    assert runtime.interactive
    launch.assert_called_once_with(runtime, cli)


@pytest.mark.parametrize(("debug", "level"), [(True, "DEBUG"), (False, "WARNING")])
def test_debug_enables_web_command_timing(
    runtime: Runtime, debug: bool, level: str
) -> None:
    """--debug also turns on the web server's command timing log."""
    timing = logging.getLogger("app.web.timing")
    try:
        with patch("app.web.server.run_server"):
            result = invoke(runtime, [*(["--debug"] if debug else []), "web"])
        assert result.exit_code == 0
        assert logging.getLevelName(timing.level) == level
    finally:
        timing.setLevel(logging.NOTSET)


def test_local_list_json_and_config_override(runtime: Runtime, tmp_path: Path) -> None:
    """Local listing is redacted and respects explicit root configuration."""
    result = invoke(runtime, ["devices", "list", "--json"])
    assert result.exit_code == 0
    assert json.loads(result.stdout)[0]["alias"] == "front door"
    assert "private" not in result.output
    result = invoke(runtime, ["--config", str(tmp_path / "missing"), "devices", "list"])
    assert result.exit_code == 0
    assert json.loads(result.stdout) == []


@pytest.mark.parametrize(
    ("args", "operation", "payload"),
    [
        (["device", "health"], "health", {"healthy": True}),
        (["api", "list"], "list_apis", [{"id": "api"}]),
        (["api", "interfaces"], "list_interfaces", [{"name": "api"}]),
        (["api", "read", "api", "--path", "0.name"], "read_interface", {"name": "api"}),
        (["params", "show"], "parameters", {"value": "read"}),
        (["events", "list"], "list_events", [{"topic": "topic"}]),
        (["accounts", "list"], "list_accounts", [{"username": "root"}]),
    ],
)
def test_shared_reads(
    runtime: Runtime, args: list[str], operation: str, payload: object
) -> None:
    """Direct reads dispatch structured results to shared operations."""
    with patch.object(
        operations, operation, new=AsyncMock(return_value=payload)
    ) as read:
        result = invoke(runtime, [*args, "--device", "front door", "--json"])
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == payload
    assert read.await_args.args[0].serial == "SERIAL"


@pytest.mark.parametrize(
    "name", ["device_configuration.basic_device_info", "device_configuration.mdnssd"]
)
def test_read_configuration_interface(runtime: Runtime, name: str) -> None:
    """Pass the nested configuration name to the shared read operation."""
    with patch.object(
        operations,
        "read_interface",
        new=AsyncMock(return_value={"0": {"allow_anonymous": True}}),
    ) as read:
        result = invoke(
            runtime, ["api", "read", name, "--device", "front door", "--json"]
        )
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == {"0": {"allow_anonymous": True}}
    assert read.await_args.args[1] == name


def test_probe_json_api(runtime: Runtime) -> None:
    """Pass the probe to the shared operation and print the device's reply."""
    reply = {"apiVersion": "1.0", "data": {"apiVersions": ["1.0"]}}
    with patch.object(
        operations, "probe_json_api", new=AsyncMock(return_value=reply)
    ) as probe:
        result = invoke(
            runtime,
            [
                "api",
                "probe",
                "/axis-cgi/siren_and_light.cgi",
                "getStatus",
                "--api-version",
                "1.1",
                "--params",
                '{"id": 1}',
                "--device",
                "front door",
            ],
        )
        assert result.exit_code == 0, result.output
        assert json.loads(result.stdout) == reply
        assert probe.await_args.args[1:] == (
            "/axis-cgi/siren_and_light.cgi",
            "getStatus",
            "1.1",
            {"id": 1},
        )
        result = invoke(
            runtime,
            [
                "api",
                "probe",
                "/axis-cgi/x.cgi",
                "getSupportedVersions",
                "--device",
                "front door",
                "--json",
            ],
        )
        assert result.stdout == json.dumps(reply) + "\n"
        assert probe.await_args.args[3:] == ("1.0", None)


def test_probe_json_api_rejects_invalid_parameters(runtime: Runtime) -> None:
    """Parameters that are not JSON stop the probe before the device is asked."""
    with patch.object(operations, "probe_json_api", new=AsyncMock()) as probe:
        result = invoke(
            runtime, ["api", "probe", "/axis-cgi/x.cgi", "getStatus", "--params", "{"]
        )
    assert result.exit_code == 2
    assert "Parameters must be valid JSON" in result.output
    probe.assert_not_awaited()


def test_a_command_only_loads_what_it_uses() -> None:
    """The library's modules with callable methods wait until one is asked for."""
    code = """
import sys
import app.cli.commands
from app.application.operations.interface_methods import INTERFACES

print([name for name in INTERFACES if f"axis.interfaces.{name}" in sys.modules])
"""
    result = subprocess.run(  # noqa: S603
        [sys.executable, "-c", code], capture_output=True, text=True, check=True
    )
    assert result.stdout == "[]\n"


def test_methods_are_listed_and_described(runtime: Runtime) -> None:
    """The library says what its methods take, so no device is needed."""
    result = invoke(runtime, ["api", "methods", "intercom"])
    assert result.exit_code == 0, result.output
    assert "register_reader                 change  Register an application" in (
        result.stdout
    )
    rows = json.loads(invoke(runtime, ["api", "methods", "intercom", "--json"]).stdout)
    assert {row["kind"] for row in rows} == {"change", "follow", "read"}

    result = invoke(runtime, ["api", "methods", "intercom", "inject_tag"])
    assert result.exit_code == 0, result.output
    lines = result.stdout.splitlines()
    assert lines[0] == "Act as if a card was shown. It can open a door."
    assert (
        "tag: A card that was shown to a reader, or that is simulated. [required]"
        in (lines)
    )
    assert "  tag_uid=TEXT        At most 32 bytes in hexadecimal." in lines
    assert "  reader_id=TEXT      Such as Internal." in lines
    assert "  masked=true|false" in lines
    result = invoke(runtime, ["api", "methods", "intercom", "keep_alive_reader"])
    assert "  reader_id=TEXT  [required]\n" in result.stdout
    result = invoke(runtime, ["api", "methods", "intercom", "get_tag", "--json"])
    assert json.loads(result.stdout)["values"][0] == {
        "name": "reader_id",
        "kind": "text",
        "choices": ["Internal"],
        "description": "",
    }
    # The shortest name that only one value has.
    result = invoke(runtime, ["api", "methods", "intercom", "update_configuration"])
    assert "  pin_length=NUMBER " in result.stdout
    assert "  ip_access_configuration.address=TEXT" in result.stdout

    result = invoke(runtime, ["api", "methods", "intercom", "vanish"])
    assert result.exit_code == 2
    assert "intercom has no method vanish. See 'axis api methods intercom'." in (
        result.output
    )


CALL = ["api", "call", "intercom"]
HERE = ["--device", "front door"]


@pytest.mark.parametrize(
    ("reply", "shown"),
    [({"tag_uid": "AB"}, {"tag_uid": "AB"}), (None, {"status": "done"})],
)
def test_call_prints_what_a_method_returns(
    runtime: Runtime, tmp_path: Path, reply: object, shown: object
) -> None:
    """Values go to the shared operation as they were typed, or from a file."""
    password = tmp_path / "password.txt"
    password.write_text("a=b\n")
    with patch.object(
        operations, "call_interface_method", new=AsyncMock(return_value=reply)
    ) as call:
        values = ["reader_id=Internal", f"timestamp=@{password}"]
        result = invoke(runtime, [*CALL, "get_tag", *values, *HERE, "--json"])
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == shown
    assert call.await_args.args[1:] == (
        "intercom",
        "get_tag",
        {"reader_id": "Internal", "timestamp": "a=b"},
    )
    assert call.await_args.kwargs == {"confirmed": False}


def test_a_password_in_the_command_gives_a_warning(
    runtime: Runtime, tmp_path: Path
) -> None:
    """It is sent, but the shell can keep it. A file or an empty one is quiet."""
    secret = tmp_path / "password.txt"
    secret.write_text("secret")
    call = [*CALL, "probe_ip_access_configuration", *HERE, "--yes", "--json"]
    with patch.object(
        operations, "call_interface_method", new=AsyncMock(return_value=None)
    ) as sent:
        result = invoke(runtime, [*call, "password=secret"])
        assert result.stderr == (
            "The shell can keep this password in its history. Use password=@FILE.\n"
        )
        assert sent.await_args.args[3] == {"password": "secret"}
        assert invoke(runtime, [*call, f"password=@{secret}"]).stderr == ""
        assert sent.await_args.args[3] == {"password": "secret"}
        assert invoke(runtime, [*call, "password="]).stderr == ""


def test_call_shows_every_column_of_a_list(runtime: Runtime) -> None:
    """What is not set is left out of a result, so the rows can differ."""
    with patch.object(
        operations,
        "call_interface_method",
        new=AsyncMock(return_value=[{"name": "a"}, {"name": "b", "data": "FF"}]),
    ):
        result = invoke(runtime, [*CALL, "get_card_data", *HERE])
    assert [line.split() for line in result.stdout.splitlines()] == [
        ["name", "data"],
        ["a"],
        ["b", "FF"],
    ]


def test_call_asks_before_a_change(runtime: Runtime) -> None:
    """Scripts say --yes, and an answer that did not come is not a success."""
    change = [*CALL, "unregister_reader", "reader_id=app", *HERE]
    with patch.object(
        operations, "call_interface_method", new=AsyncMock(return_value=None)
    ) as call:
        result = invoke(runtime, change)
        assert result.exit_code == 2
        assert (
            "Call unregister_reader on SERIAL (camera.local)? Requires --yes"
            in result.output
        )
        call.assert_not_awaited()
        assert invoke(runtime, [*change, "--yes"]).exit_code == 0
        assert call.await_args.kwargs == {"confirmed": True}
        call.side_effect = KeyboardInterrupt
        result = invoke(runtime, [*change, "--yes"])
        assert result.exit_code == 130
        assert "its outcome may be unknown" in result.output
        # A read that is interrupted has changed nothing.
        result = invoke(runtime, [*CALL, "get_last_tag", *HERE])
        assert "outcome" not in result.output


def test_call_follows_until_it_is_stopped(runtime: Runtime) -> None:
    """Each item is one line of JSON, without other text in between."""

    async def follow(*args: object) -> None:
        assert args[1:4] == ("intercom", "subscribe_websocket", {})
        emit = args[4]
        assert callable(emit)
        emit({"method": "SetUiFeedback"})
        raise KeyboardInterrupt

    with patch.object(operations, "follow_interface_method", new=follow):
        result = invoke(runtime, [*CALL, "subscribe_websocket", *HERE, "--json"])
    assert isinstance(result.exception, SystemExit)
    assert result.stdout == '{"method": "SetUiFeedback"}\n'
    assert "Following SERIAL; Ctrl-C stops." in result.stderr


@pytest.mark.parametrize(
    ("args", "message"),
    [
        (["vanish"], "intercom has no method vanish"),
        (["get_tag", "reader_id"], "'reader_id' is not NAME=VALUE."),
        (["get_tag", "=Internal"], "'=Internal' is not NAME=VALUE."),
        (["get_tag", "timestamp=@missing.txt"], "Unable to read missing.txt."),
    ],
)
def test_call_explains_what_is_wrong(
    runtime: Runtime, args: list[str], message: str
) -> None:
    """Nothing is sent when a command cannot be right."""
    with patch.object(operations, "call_interface_method", new=AsyncMock()) as call:
        result = invoke(runtime, [*CALL, *args, *HERE])
    assert result.exit_code == 2
    assert message in result.output
    call.assert_not_awaited()


def test_read_configuration_documentation(runtime: Runtime) -> None:
    """Pass the selected configuration API and version to the shared operation."""
    payload = {"api_id": "mdnssd", "model": '{"id":"mdnssd"}', "doc": "# mDNS-SD"}
    with patch.object(
        operations,
        "read_configuration_documentation",
        new=AsyncMock(return_value=payload),
    ) as read:
        result = invoke(
            runtime,
            [
                "api",
                "documentation",
                "mdnssd",
                "v2",
                "--device",
                "front door",
                "--json",
            ],
        )
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == payload
    assert read.await_args.args[0].serial == "SERIAL"
    assert read.await_args.args[1:] == ("mdnssd", "v2")


def test_device_target_never_guessed(runtime: Runtime) -> None:
    """Only interactive mode can inherit selection; explicit identifiers win."""
    runtime.selected = "SERIAL"
    with pytest.raises(click.UsageError):
        runtime.device(None)
    runtime.interactive = True
    assert runtime.device(None).serial == "SERIAL"
    assert runtime.device("front door").serial == "SERIAL"
    with pytest.raises(StorageError):
        runtime.device("missing")


def test_discovery_is_explicit(runtime: Runtime) -> None:
    """Discovery runs only when requested, with validated bounded duration."""
    with patch.object(
        commands,
        "discover_axis_devices",
        new=AsyncMock(return_value=[{"host": "camera"}]),
    ) as discover:
        result = invoke(runtime, ["devices", "discover", "--seconds", "1", "--json"])
    assert result.exit_code == 0
    discover.assert_awaited_once_with(scan_seconds=1.0)
    assert invoke(runtime, ["devices", "discover", "--seconds", "0"]).exit_code == 2


def test_discovery_replaces_session_choices_and_keeps_json_shape(
    runtime: Runtime,
) -> None:
    """Each successful scan replaces the session list, including an empty scan."""
    first = [{"host": "192.0.2.1", "name": "First"}]
    second = [{"host": "192.0.2.2", "name": "Second"}]
    with patch.object(
        commands,
        "discover_axis_devices",
        new=AsyncMock(side_effect=[first, second, []]),
    ):
        result = invoke(runtime, ["devices", "discover"])
        assert result.exit_code == 0
        assert "number" in result.stdout
        assert runtime.discovered_devices == first
        result = invoke(runtime, ["devices", "discover", "--json"])
        assert json.loads(result.stdout) == second
        assert runtime.discovered_devices == second
        assert invoke(runtime, ["devices", "discover"]).exit_code == 0
        assert runtime.discovered_devices == []


def test_discovery_refresh_is_saved_and_visible_offline(runtime: Runtime) -> None:
    """Scanning updates known devices and exposes fresh names/addresses without changing aliases."""
    row = {
        "serial": "SERIAL",
        "host": "192.0.2.42",
        "name": "Fresh name",
        "macaddress": "00:40:8c:11:22:33*",
        "model": "Fresh model",
    }
    with patch.object(
        commands, "discover_axis_devices", new=AsyncMock(return_value=[row])
    ):
        result = invoke(runtime, ["devices", "discover", "--json"])
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == [row]
    assert "Refreshed 1 saved device" in result.stderr
    listed = json.loads(invoke(runtime, ["devices", "list", "--json"]).stdout)[0]
    assert listed["host"] == "192.0.2.42"
    assert listed["name"] == "Fresh name"
    assert listed["model"] == "Fresh model"
    assert listed["alias"] == "front door"
    fallback = {
        "host": "169.254.2.42",
        "name": "Newer name",
        "macaddress": "00408C112233",
    }
    with patch.object(
        commands, "discover_axis_devices", new=AsyncMock(return_value=[fallback])
    ):
        assert invoke(runtime, ["devices", "discover"]).exit_code == 0
    listed = json.loads(invoke(runtime, ["devices", "list", "--json"]).stdout)[0]
    assert listed["host"] == "192.0.2.42"
    assert listed["link_local_host"] == "169.254.2.42"
    assert listed["name"] == "Newer name"
    assert (
        runtime.registry.resolve("SERIAL").config.password == "top-secret-test-password"
    )


def test_registration_and_credentials(runtime: Runtime, tmp_path: Path) -> None:
    """Registration retains transport settings and credentials never reach output."""
    password = tmp_path / "password"
    password.write_text("new-private\n")
    record = DeviceRecord("NEW", ConnectionSettings("new.local", "root", "new-private"))
    with patch.object(
        operations, "identify", new=AsyncMock(return_value=record)
    ) as identify:
        result = invoke(
            runtime,
            [
                "devices",
                "add",
                "--host",
                "new.local",
                "--username",
                "root",
                "--password-file",
                str(password),
                "--alias",
                "new",
                "--port",
                "443",
                "--proto",
                "https",
                "--verify-ssl",
                "--auth",
                "digest",
                "--companion",
                "--json",
            ],
        )
    assert result.exit_code == 0, result.output
    settings = identify.await_args.args[0]
    assert (
        settings.port,
        settings.web_proto,
        settings.verify_ssl,
        settings.auth_scheme,
        settings.is_companion,
    ) == (443, "https", True, "digest", True)
    assert runtime.registry.resolve("new").serial == "NEW"
    result = invoke(
        runtime,
        [
            "devices",
            "credentials",
            "--device",
            "new",
            "--username",
            "viewer",
            "--password-file",
            str(password),
            "--json",
        ],
    )
    assert result.exit_code == 0, result.output
    assert runtime.registry.resolve("new").config.username == "viewer"
    assert "new-private" not in result.output


def test_secret_input_contract(runtime: Runtime, tmp_path: Path) -> None:
    """Missing, malformed, and unreadable secrets fail explicitly without leaking."""
    with pytest.raises(click.UsageError):
        commands.secret(runtime, None)
    with pytest.raises(click.ClickException):
        commands.secret(runtime, tmp_path / "missing")
    password = tmp_path / "password"
    for value in ("", "x" * 65, "first\nsecond"):
        password.write_text(value)
        with pytest.raises(click.BadParameter):
            commands.secret(runtime, password)
    password.write_bytes(b"\xff")
    with pytest.raises(click.ClickException):
        commands.secret(runtime, password)
    runtime.interactive = True
    with patch.object(click, "prompt", return_value="hidden") as prompt:
        assert commands.secret(runtime, None) == "hidden"
    assert prompt.call_args.kwargs["hide_input"] is True


def test_removal_confirmation_and_selection(runtime: Runtime) -> None:
    """Local removal needs intent and clears deleted interactive selection."""
    assert invoke(runtime, ["devices", "remove", "--device", "SERIAL"]).exit_code == 2
    runtime.interactive = True
    runtime.selected = "SERIAL"
    with patch.object(click, "confirm", return_value=False):
        assert invoke(runtime, ["devices", "remove"]).exit_code == 1
    with patch.object(click, "confirm", return_value=True):
        result = invoke(runtime, ["devices", "remove", "--json"])
    assert result.exit_code == 0
    assert runtime.selected is None
    assert runtime.registry.load() == {}


@pytest.mark.parametrize("action", ["create", "update", "delete"])
def test_account_previews_never_connect(runtime: Runtime, action: str) -> None:
    """Preview does not need a password or invoke any network operation."""
    with patch.object(operations.accounts, "change_account", new=AsyncMock()) as change:
        arguments = ["accounts", action, "viewer", "--device", "SERIAL", "--json"]
        if action == "update":
            arguments.extend(["--privilege", "viewer"])
        result = invoke(runtime, arguments)
    assert result.exit_code == 0
    assert json.loads(result.stdout)["status"] == "preview"
    change.assert_not_awaited()


def test_account_apply_and_username_validation(
    runtime: Runtime, tmp_path: Path
) -> None:
    """Applied writes use the same validator and explicit destructive intent."""
    assert (
        invoke(
            runtime, ["accounts", "create", "bad-user", "--device", "SERIAL"]
        ).exit_code
        == 2
    )
    assert (
        invoke(
            runtime, ["accounts", "delete", "viewer", "--device", "SERIAL", "--apply"]
        ).exit_code
        == 2
    )
    password = tmp_path / "password"
    password.write_text("private-password")
    with patch.object(operations.accounts, "change_account", new=AsyncMock()) as change:
        result = invoke(
            runtime,
            [
                "accounts",
                "create",
                "viewer",
                "--device",
                "SERIAL",
                "--apply",
                "--password-file",
                str(password),
                "--privilege",
                "operator",
                "--json",
            ],
        )
        assert result.exit_code == 0, result.output
        assert change.await_args.args[1:] == (
            "create",
            "viewer",
            "private-password",
            "operator",
        )
        result = invoke(
            runtime,
            ["accounts", "delete", "viewer", "--device", "SERIAL", "--apply", "--yes"],
        )
        assert result.exit_code == 0
        assert change.await_args.args[3] is None
    assert "private-password" not in result.output


def test_account_options_are_action_specific(runtime: Runtime) -> None:
    """Updates never silently change privilege; irrelevant flags are rejected."""
    assert (
        invoke(runtime, ["accounts", "update", "root", "--device", "SERIAL"]).exit_code
        == 2
    )
    assert (
        invoke(
            runtime, ["accounts", "create", "root", "--device", "SERIAL", "--yes"]
        ).exit_code
        == 2
    )
    assert (
        invoke(
            runtime,
            [
                "accounts",
                "delete",
                "root",
                "--device",
                "SERIAL",
                "--privilege",
                "admin",
            ],
        ).exit_code
        == 2
    )


@pytest.mark.parametrize("stage", ["password", "write"])
def test_direct_account_interruption_keeps_status_130(
    runtime: Runtime, stage: str
) -> None:
    """Direct commands distinguish cancelled preparation from unknown write completion."""
    runtime.interactive = True
    with (
        patch.object(
            commands,
            "secret",
            side_effect=KeyboardInterrupt if stage == "password" else None,
            return_value="hidden",
        ),
        patch.object(
            operations,
            "apply_account_change",
            new=AsyncMock(side_effect=KeyboardInterrupt),
        ) as apply,
    ):
        result = invoke(
            runtime, ["accounts", "create", "viewer", "--device", "SERIAL", "--apply"]
        )
    assert result.exit_code == 130
    if stage == "password":
        apply.assert_not_awaited()
        assert "nothing was submitted" in result.stderr
    else:
        apply.assert_awaited_once()
        assert "outcome may be unknown" in result.stderr
        assert "Read accounts before retrying" in result.stderr
    assert "hidden" not in result.output


def test_account_privilege_only_update(runtime: Runtime) -> None:
    """Changing privileges does not demand or overwrite an existing password."""
    with patch.object(
        operations.accounts, "change_account", new=AsyncMock()
    ) as operation:
        result = invoke(
            runtime,
            [
                "accounts",
                "update",
                "root",
                "--device",
                "SERIAL",
                "--apply",
                "--privilege",
                "operator",
                "--json",
            ],
        )
    assert result.exit_code == 0, result.output
    assert operation.await_args.args[3] is None
    assert json.loads(result.stdout)["password_change"] is False
    runtime.interactive = True
    with (
        patch.object(click, "confirm", return_value=False),
        patch.object(commands, "secret") as secret,
        patch.object(operations.accounts, "change_account", new=AsyncMock()),
    ):
        result = invoke(
            runtime,
            [
                "accounts",
                "update",
                "root",
                "--device",
                "SERIAL",
                "--apply",
                "--privilege",
                "operator",
            ],
        )
    assert result.exit_code == 0
    secret.assert_not_called()
    with (
        patch.object(click, "confirm", return_value=True),
        patch.object(commands, "secret", return_value="new-hidden") as secret,
        patch.object(
            operations.accounts, "change_account", new=AsyncMock()
        ) as operation,
    ):
        result = invoke(
            runtime,
            [
                "accounts",
                "update",
                "root",
                "--device",
                "SERIAL",
                "--apply",
                "--privilege",
                "operator",
            ],
        )
    assert result.exit_code == 0
    assert operation.await_args.args[3] == "new-hidden"


def test_alias_update_is_offline(runtime: Runtime) -> None:
    """Existing registrations can get nice names without device authentication."""
    result = invoke(
        runtime, ["devices", "alias", "front camera", "--device", "SERIAL", "--json"]
    )
    assert result.exit_code == 0, result.output
    assert runtime.registry.resolve("front camera").serial == "SERIAL"


def test_registration_preserves_existing_alias(
    runtime: Runtime, tmp_path: Path
) -> None:
    """Re-registering without an alias does not erase the friendly identifier."""
    password = tmp_path / "password"
    password.write_text("new-secret")
    with patch.object(
        operations,
        "identify",
        new=AsyncMock(
            return_value=DeviceRecord(
                "SERIAL", ConnectionSettings("camera.local", "root", "new-secret")
            )
        ),
    ):
        result = invoke(
            runtime,
            [
                "devices",
                "add",
                "--host",
                "camera.local",
                "--username",
                "root",
                "--password-file",
                str(password),
            ],
        )
    assert result.exit_code == 0
    assert runtime.registry.resolve("front door").serial == "SERIAL"


def test_registration_preserves_concurrent_alias(
    runtime: Runtime, tmp_path: Path
) -> None:
    """An alias changed during registration is preserved at the write boundary."""
    password = tmp_path / "password"
    password.write_text("new-secret")
    original_upsert = DeviceRegistry.upsert

    def concurrent_alias_change(
        registry: DeviceRegistry, record: DeviceRecord, *, preserve_alias: bool = False
    ) -> None:
        registry.update_alias("SERIAL", "newest-alias")
        original_upsert(registry, record, preserve_alias=preserve_alias)

    with (
        patch.object(
            operations,
            "identify",
            new=AsyncMock(
                return_value=DeviceRecord(
                    "SERIAL", ConnectionSettings("camera.local", "root", "new-secret")
                )
            ),
        ),
        patch.object(DeviceRegistry, "upsert", new=concurrent_alias_change),
    ):
        result = invoke(
            runtime,
            [
                "devices",
                "add",
                "--host",
                "camera.local",
                "--username",
                "root",
                "--password-file",
                str(password),
                "--json",
            ],
        )
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout)["alias"] == "newest-alias"
    assert runtime.registry.resolve("newest-alias").serial == "SERIAL"


def test_new_https_registration_verification(runtime: Runtime, tmp_path: Path) -> None:
    """New HTTPS verifies TLS unless explicitly disabled, preserving old settings."""
    password = tmp_path / "password"
    password.write_text("hidden")

    async def identify(settings: ConnectionSettings) -> DeviceRecord:
        return DeviceRecord("NEW", settings)

    for flags, expected in [([], True), (["--no-verify-ssl"], False)]:
        with patch.object(operations, "identify", side_effect=identify):
            result = invoke(
                runtime,
                [
                    "devices",
                    "add",
                    "--host",
                    "camera.local",
                    "--username",
                    "root",
                    "--proto",
                    "https",
                    "--password-file",
                    str(password),
                    *flags,
                ],
            )
        assert result.exit_code == 0, result.output
        assert runtime.registry.resolve("NEW").config.verify_ssl is expected
    assert runtime.registry.resolve("SERIAL").config.verify_ssl is False


def test_doctor_selected_diagnostic_and_shadowing(runtime: Runtime) -> None:
    """Doctor distinguishes selected checks and wrong executable origin."""
    with patch.object(commands.shutil, "which", return_value="/other/axis"):
        result = invoke(runtime, ["doctor", "--check", "path", "--json"])
    checks = json.loads(result.stdout)
    assert len(checks) == 1
    assert checks[0]["status"] == "warning"
    assert "expects" in checks[0]["message"]


def test_human_tables_escape_terminal_controls(
    capsys: pytest.CaptureFixture[str],
) -> None:
    """External device strings cannot inject control sequences into human tables."""
    commands.render([{"name": "\x1b[31mdevice\n"}])
    output = capsys.readouterr().out
    assert "\x1b" not in output
    assert "\\u001b" in output


@pytest.mark.parametrize("options", [[], ["--all"]])
def test_live_output_is_json_lines(runtime: Runtime, options: list[str]) -> None:
    """Streaming results are independent JSON records and chatter stays on stderr."""

    async def listen(
        record: DeviceRecord,
        emit: Callable[[object], None],
        topic: str | None,
        mode: str,
        *,
        all_events: bool,
    ) -> None:
        emit({"topic": topic, "state": "on", "all": all_events})
        emit({"topic": topic, "state": "off", "mode": mode})

    with patch.object(operations, "listen", side_effect=listen):
        result = invoke(
            runtime,
            [
                "events",
                "listen",
                "--device",
                "SERIAL",
                "--topic",
                "topic",
                "--stream-mode",
                "event",
                "--json",
                *options,
            ],
        )
    assert result.exit_code == 0, result.output
    assert [json.loads(line) for line in result.stdout.splitlines()] == [
        {"topic": "topic", "state": "on", "all": bool(options)},
        {"topic": "topic", "state": "off", "mode": "event"},
    ]
    assert "Listening" in result.stderr


def test_browse_tty_contract(runtime: Runtime) -> None:
    """Interactive API browsing fails clearly when invoked from a pipe."""
    assert invoke(runtime, ["api", "browse", "--device", "SERIAL"]).exit_code == 2
    with (
        patch.object(sys.stdin, "isatty", return_value=True),
        patch.object(sys.stdout, "isatty", return_value=True),
        patch("app.cli.interactive.browse_api") as browse,
    ):
        cli.main(
            args=["api", "browse", "--device", "SERIAL"],
            obj=runtime,
            standalone_mode=False,
        )
    browse.assert_called_once()


def test_completion_reads_only_local_store(runtime: Runtime, tmp_path: Path) -> None:
    """Completion uses explicit configuration, descriptions, and safe failure."""
    context = click.Context(cli)
    context.params["config"] = runtime.config_path
    parameter = click.Option(["--device"])
    items = commands.complete_devices(context, parameter, "front")
    assert [item.value for item in items] == ["front door"]
    assert "SERIAL" in items[0].help
    context.params["config"] = tmp_path / "broken"
    context.params["config"].write_text("[")
    assert commands.complete_devices(context, parameter, "") == []
    context.params.clear()
    with patch.object(
        commands, "default_config_path", return_value=tmp_path / "absent"
    ):
        assert commands.complete_devices(context, parameter, "") == []


def test_completion_source(runtime: Runtime) -> None:
    """Generated Zsh source uses the installed canonical executable."""
    result = invoke(runtime, ["completion", "zsh"])
    assert result.exit_code == 0
    assert "_AXIS_COMPLETE=zsh_complete" in result.output
    assert "compdef" in result.output


def test_doctor_offline_results(runtime: Runtime, tmp_path: Path) -> None:
    """Doctor reports configuration faults and permissions without exposing secrets."""
    result = invoke(runtime, ["doctor", "--json"])
    assert result.exit_code == 0
    assert "top-secret-test-password" not in result.stdout
    runtime.config_path.chmod(0o644)
    with patch.object(commands.shutil, "which", return_value=None):
        result = invoke(runtime, ["doctor", "--json"])
    checks = json.loads(result.stdout)
    assert any(check["check"] == "permissions" for check in checks)
    assert any(
        check["check"] == "path" and check["status"] == "warning" for check in checks
    )
    runtime.config_path = tmp_path / "broken"
    runtime.config_path.write_text("[")
    result = invoke(runtime, ["doctor", "--json"])
    assert result.exit_code == 1
    assert json.loads(result.stdout)[-1]["status"] == "error"


@pytest.mark.parametrize("payload", [[], ["one"], {"value": 1}, [{"a": 1}, {"a": 2}]])
def test_render_shapes(payload: object, capsys: pytest.CaptureFixture[str]) -> None:
    """Human output supports structured scalar, list, and table results."""
    commands.render(payload)
    assert capsys.readouterr().out


@pytest.mark.parametrize(
    ("command", "operation"), [("list", "list_apis"), ("interfaces", "list_interfaces")]
)
def test_api_lists_use_natural_name_order(
    runtime: Runtime, command: str, operation: str
) -> None:
    """API lists sort names alphabetically and embedded numbers numerically."""
    with patch.object(
        operations,
        operation,
        new=AsyncMock(
            return_value=[{"name": "Zoo"}, {"name": "API10"}, {"name": "api2"}]
        ),
    ):
        result = invoke(runtime, ["api", command, "--device", "SERIAL", "--json"])
    assert result.exit_code == 0
    assert [row["name"] for row in json.loads(result.stdout)] == [
        "api2",
        "API10",
        "Zoo",
    ]


def test_api_read_orders_nested_keys_without_reordering_lists(runtime: Runtime) -> None:
    """Human API reads sort discovery maps without changing list-index traversal."""
    payload = {"zoo": {}, "api10": {}, "api2": {"10": {}, "2": [10, 2]}}
    with patch.object(
        operations, "read_interface", new=AsyncMock(return_value=payload)
    ):
        result = invoke(runtime, ["api", "read", "api_discovery", "--device", "SERIAL"])
    assert result.exit_code == 0
    rendered = json.loads(result.stdout)
    assert list(rendered) == ["api2", "api10", "zoo"]
    assert list(rendered["api2"]) == ["2", "10"]
    assert rendered["api2"]["2"] == [10, 2]


@pytest.mark.parametrize(
    ("error", "code"),
    [
        (operations.OperationError("Device operation failed."), 1),
        (StorageError("Registry failed."), 1),
        (click.UsageError("Invalid command."), 2),
        (
            commands.interactive.CommandInterrupted("Account outcome may be unknown."),
            130,
        ),
        (KeyboardInterrupt(), 130),
        (click.Abort(), 130),
        (BrokenPipeError(), 0),
    ],
)
def test_main_error_contract(error: BaseException, code: int) -> None:
    """Process entrypoint maps expected failures and interruption consistently."""
    with (
        patch.object(cli, "main", side_effect=error),
        pytest.raises(SystemExit) as caught,
    ):
        commands.main()
    assert caught.value.code == code


@pytest.mark.parametrize(
    ("error", "hint"),
    [
        (
            operations.OperationError("Refused.", kind="authentication"),
            "Next step: Check the username and password for this device.\n",
        ),
        (
            operations.OperationError("Refused.", kind="response", http_status=400),
            (
                "Next step: To see what was sent and what the device answered, "
                "run the command again with axis --trace.\n"
            ),
        ),
        (operations.OperationError("Bad input.", kind="validation"), ""),
        (StorageError("Registry failed."), ""),
    ],
)
def test_main_prints_a_next_step(
    error: Exception, hint: str, capsys: pytest.CaptureFixture[str]
) -> None:
    """A failure is followed by one thing to try, when one fits."""
    with patch.object(cli, "main", side_effect=error), pytest.raises(SystemExit):
        commands.main()
    assert capsys.readouterr().err == f"Error: {error}\n{hint}"


def test_main_success_and_explicit_failure() -> None:
    """Explicit diagnostic failure remains nonzero outside Click's standalone mode."""
    with patch.object(cli, "main", return_value=None):
        commands.main()
    with patch.object(cli, "main", return_value=1), pytest.raises(SystemExit) as caught:
        commands.main()
    assert caught.value.code == 1


SIREN_DATA = {
    "capabilities": {
        "health_check_support": False,
        "maintenance_mode_support": False,
        "patterns": {
            "siren": [
                {
                    "name": "Siren: Evac",
                    "colors": None,
                    "intensity": {
                        "3": {"default": 1, "possible": [1, 2]},
                        "4": {"default": 2, "possible": [1, 2, 3]},
                    },
                    "priority": {"default": 3, "possible": [1, 2, 3]},
                    "speed": None,
                },
                {
                    "name": "Off",
                    "colors": None,
                    "intensity": {},
                    "priority": None,
                    "speed": None,
                },
            ]
        },
        "poe_class": "4",
    },
    "profiles": {
        "Alarm": {
            "id": "Alarm",
            "description": "Loud alarm",
            "signals": {"siren": {}, "light": {}},
        }
    },
    "status": [
        {
            "duration_left": 12,
            "function": "siren",
            "id": 1,
            "profile": None,
            "signal": {"pattern": "Siren: Evac", "intensity": 3, "priority": None},
        },
        {
            "duration_left": None,
            "function": "light",
            "id": "a",
            "profile": "Alarm",
            "signal": {"pattern": "Rotate", "intensity": None, "priority": 2},
        },
    ],
}


def test_siren_reads(runtime: Runtime) -> None:
    """List patterns, profiles and running operations from one shared read each."""
    with patch.object(
        operations, "read_interface", new=AsyncMock(return_value=SIREN_DATA)
    ) as read:
        patterns = invoke(runtime, ["siren", "patterns", "-d", "front door", "--json"])
        profiles = invoke(runtime, ["siren", "profiles", "-d", "front door", "--json"])
        status = invoke(runtime, ["siren", "status", "-d", "front door", "--json"])
        table = invoke(runtime, ["siren", "status", "-d", "front door"])
    assert read.await_args.args[1] == "siren_and_light"
    assert json.loads(patterns.stdout) == [
        {
            "function": "siren",
            "pattern": "Siren: Evac",
            "intensities": "1, 2, 3",
            "default_intensity": 2,
            "priorities": "1, 2, 3",
        },
        {
            "function": "siren",
            "pattern": "Off",
            "intensities": "",
            "default_intensity": "",
            "priorities": "",
        },
    ]
    assert json.loads(profiles.stdout) == [
        {"name": "Alarm", "functions": "siren, light", "description": "Loud alarm"}
    ]
    assert json.loads(status.stdout) == [
        {
            "function": "siren",
            "id": 1,
            "pattern": "Siren: Evac",
            "intensity": 3,
            "priority": "",
            "seconds_left": 12,
            "profile": "",
        },
        {
            "function": "light",
            "id": "a",
            "pattern": "Rotate",
            "intensity": "",
            "priority": 2,
            "seconds_left": "",
            "profile": "Alarm",
        },
    ]
    assert table.stdout.splitlines()[0].split() == [
        "function",
        "id",
        "pattern",
        "intensity",
        "priority",
        "seconds_left",
        "profile",
    ]


@pytest.mark.parametrize("data", [{}, ["unexpected"]])
def test_siren_idle(runtime: Runtime, data: object) -> None:
    """Say plainly when nothing runs, and keep an empty JSON list for scripts."""
    with patch.object(operations, "read_interface", new=AsyncMock(return_value=data)):
        text = invoke(runtime, ["siren", "status", "-d", "front door"])
        as_json = invoke(runtime, ["siren", "status", "-d", "front door", "--json"])
    assert text.stdout == "Nothing is running.\n"
    assert json.loads(as_json.stdout) == []


def test_siren_start_requires_confirmation(runtime: Runtime) -> None:
    """A script must pass --yes before the siren sounds."""
    with patch.object(operations, "start_siren_and_light", new=AsyncMock()) as start:
        result = invoke(runtime, ["siren", "start", "Siren: Evac", "-d", "front door"])
    assert result.exit_code == 2
    assert "Requires --yes" in result.output
    start.assert_not_awaited()


def test_siren_start(runtime: Runtime) -> None:
    """Start a pattern with its settings and print the operation IDs."""
    reply = {"light_id": None, "siren_id": 1}
    with patch.object(
        operations, "start_siren_and_light", new=AsyncMock(return_value=reply)
    ) as start:
        result = invoke(
            runtime,
            [
                "siren",
                "start",
                "Siren: Evac",
                "--intensity",
                "3",
                "--duration",
                "10",
                "--priority",
                "2",
                "-d",
                "front door",
                "--yes",
                "--json",
            ],
        )
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == reply
    assert start.await_args.kwargs == {
        "pattern": "Siren: Evac",
        "intensity": 3,
        "duration": 10,
        "priority": 2,
    }


def test_siren_start_profile_confirmed_interactively(runtime: Runtime) -> None:
    """Ask before starting a profile in a terminal, and start it once confirmed."""
    runtime.interactive = True
    with patch.object(
        operations,
        "start_siren_and_light",
        new=AsyncMock(return_value={"light_id": 2, "siren_id": None}),
    ) as start:
        result = CliRunner().invoke(
            cli,
            ["siren", "start-profile", "Alarm", "-d", "front door"],
            obj=runtime,
            input="y\n",
        )
    assert result.exit_code == 0, result.output
    assert "Start profile 'Alarm' on SERIAL (camera.local)?" in result.output
    assert start.await_args.kwargs == {"profile": "Alarm"}


@pytest.mark.parametrize(
    ("args", "kwargs"),
    [
        (["--siren-id", "1"], {"siren_id": 1}),
        (["--light-id", "a"], {"light_id": "a"}),
        (["--profile", "Alarm"], {"profile": "Alarm"}),
        (["--all"], {"stop_all": True}),
    ],
)
def test_siren_stop(runtime: Runtime, args: list[str], kwargs: dict) -> None:
    """Stop exactly one target without asking first."""
    expected = {"siren_id": None, "light_id": None, "profile": None, "stop_all": False}
    with patch.object(operations, "stop_siren_and_light", new=AsyncMock()) as stop:
        result = invoke(runtime, ["siren", "stop", *args, "-d", "front door", "--json"])
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == {"status": "stopped", "serial": "SERIAL"}
    assert stop.await_args.kwargs == expected | kwargs


@pytest.mark.parametrize("args", [[], ["--all", "--siren-id", "1"]])
def test_siren_stop_needs_one_target(runtime: Runtime, args: list[str]) -> None:
    """Refuse a stop without exactly one target before contacting the device."""
    with patch.object(operations, "stop_siren_and_light", new=AsyncMock()) as stop:
        result = invoke(runtime, ["siren", "stop", *args, "-d", "front door"])
    assert result.exit_code == 2
    assert "exactly one of" in result.output
    stop.assert_not_awaited()


def test_siren_write_interrupted(runtime: Runtime) -> None:
    """An interrupted write tells the user to read the status, never retrying."""
    with patch.object(
        operations, "stop_siren_and_light", new=AsyncMock(side_effect=KeyboardInterrupt)
    ):
        result = invoke(runtime, ["siren", "stop", "--all", "-d", "front door"])
    assert result.exit_code == 130
    assert "outcome may be unknown" in result.output
    assert "axis siren status" in result.output


SIREN_CONFIG_DATA = {
    "0": {
        "id": "0",
        "functions": {
            "Light": {
                "name": "Light",
                "function_class": "LIGHT",
                "power_mode": "LIMITED",
                "patterns": {
                    "Pulse": {
                        "name": "Pulse",
                        "colors": ["Red", "Blue"],
                        "intensities": [1, 2, 3, 4, 5],
                        "intensities_limited": [1, 2],
                        "priorities": [1, 2],
                        "speeds": [1, 2, 3],
                    }
                },
                "tasks": {
                    "3": {
                        "id": "3",
                        "pattern": "Pulse",
                        "intensity": 2,
                        "priority": None,
                        "duration_left": 20,
                        "profile": "Alarm",
                    }
                },
            },
            "Siren": {
                "name": "Siren",
                "function_class": "SIREN",
                "power_mode": "FULL",
                "patterns": {
                    "Evac": {
                        "name": "Evac",
                        "colors": None,
                        "intensities": [1, 2, 3],
                        "intensities_limited": [1],
                        "priorities": [1],
                        "speeds": None,
                    }
                },
                "tasks": {},
            },
        },
        "maintenance_mode": {"running": True, "supported": True},
        "profiles": {
            "Alarm": {
                "name": "Alarm",
                "description": None,
                "functions": {"Light": {"pattern": "Pulse"}},
                "resume_on_startup": True,
            }
        },
    }
}


def test_siren_config_reads(runtime: Runtime) -> None:
    """List patterns, profiles and tasks from the configuration API's read."""
    with patch.object(
        operations, "read_interface", new=AsyncMock(return_value=SIREN_CONFIG_DATA)
    ) as read:
        patterns = invoke(
            runtime, ["siren-config", "patterns", "-d", "front door", "--json"]
        )
        profiles = invoke(
            runtime, ["siren-config", "profiles", "-d", "front door", "--json"]
        )
        status = invoke(
            runtime, ["siren-config", "status", "-d", "front door", "--json"]
        )
        table = invoke(runtime, ["siren-config", "status", "-d", "front door"])
    assert read.await_args.args[1] == "device_configuration.siren_and_light"
    assert json.loads(patterns.stdout) == [
        {
            "function": "Light",
            "class": "LIGHT",
            "pattern": "Pulse",
            "intensities": "1, 2",
            "priorities": "1, 2",
            "speeds": "1, 2, 3",
            "colors": "Red, Blue",
        },
        {
            "function": "Siren",
            "class": "SIREN",
            "pattern": "Evac",
            "intensities": "1, 2, 3",
            "priorities": "1",
            "speeds": "",
            "colors": "",
        },
    ]
    assert json.loads(profiles.stdout) == [
        {
            "name": "Alarm",
            "functions": "Light: Pulse",
            "resume_on_startup": True,
            "description": "",
        }
    ]
    assert json.loads(status.stdout) == {
        "maintenance_mode": True,
        "tasks": [
            {
                "function": "Light",
                "task_id": "3",
                "pattern": "Pulse",
                "intensity": 2,
                "priority": "",
                "left": 20,
                "profile": "Alarm",
            }
        ],
    }
    lines = table.stdout.splitlines()
    assert lines[0] == "Maintenance mode is on."
    assert lines[1].split()[:3] == ["function", "task_id", "pattern"]


@pytest.mark.parametrize("data", [{}, ["unexpected"], {"0": None}])
def test_siren_config_idle(runtime: Runtime, data: object) -> None:
    """Say plainly when nothing runs, and keep an empty task list for scripts."""
    with patch.object(operations, "read_interface", new=AsyncMock(return_value=data)):
        text = invoke(runtime, ["siren-config", "status", "-d", "front door"])
        as_json = invoke(
            runtime, ["siren-config", "status", "-d", "front door", "--json"]
        )
    assert text.stdout == "Nothing is running.\n"
    assert json.loads(as_json.stdout) == {"maintenance_mode": None, "tasks": []}


@pytest.mark.parametrize(
    "args",
    [
        ["start", "Siren", "Evac"],
        ["start-profile", "Alarm"],
        ["health-check", "Siren"],
        ["profile", "remove", "Alarm"],
    ],
)
def test_siren_config_requires_confirmation(runtime: Runtime, args: list[str]) -> None:
    """Scripts must pass --yes before anything sounds or a profile is removed."""
    with patch.object(operations, "read_interface", new=AsyncMock()) as read:
        result = invoke(runtime, ["siren-config", *args, "-d", "front door"])
    assert result.exit_code == 2
    assert "Requires --yes" in result.output
    read.assert_not_awaited()


def test_siren_config_start(runtime: Runtime) -> None:
    """Start a pattern with its settings and print the task ID."""
    with patch.object(
        operations,
        "start_siren_light_pattern",
        new=AsyncMock(return_value={"task_id": "7"}),
    ) as start:
        result = invoke(
            runtime,
            [
                "siren-config",
                "start",
                "Light",
                "Pulse",
                "--intensity",
                "2",
                "--color",
                "Red",
                "--color",
                "Blue",
                "--beam-shape",
                "Wide",
                "--repetitions",
                "3",
                "--start-at",
                "2026-12-20T10:00:00+00:00",
                "-d",
                "front door",
                "--yes",
                "--json",
            ],
        )
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == {"task_id": "7"}
    assert start.await_args.kwargs == {
        "function": "Light",
        "pattern": "Pulse",
        "settings": {
            "intensity": 2,
            "colors": ["Red", "Blue"],
            "beam_shape_override": "Wide",
            "duration": {"unit": "REPETITIONS", "value": 3},
        },
        "start_at": "2026-12-20T10:00:00+00:00",
    }


def test_siren_config_start_defaults_and_durations(runtime: Runtime) -> None:
    """Without options the pattern's defaults apply; two durations are refused."""
    with patch.object(
        operations,
        "start_siren_light_pattern",
        new=AsyncMock(return_value={"task_id": "1"}),
    ) as start:
        plain = invoke(
            runtime,
            ["siren-config", "start", "Siren", "Evac", "-d", "front door", "--yes"],
        )
        forever = invoke(
            runtime,
            [
                "siren-config",
                "start",
                "Siren",
                "Evac",
                "--until-stopped",
                "-d",
                "front door",
                "--yes",
            ],
        )
        both = invoke(
            runtime,
            [
                "siren-config",
                "start",
                "Siren",
                "Evac",
                "--seconds",
                "5",
                "--until-stopped",
                "-d",
                "front door",
                "--yes",
            ],
        )
    assert plain.exit_code == forever.exit_code == 0
    assert start.await_args_list[0].kwargs["settings"] is None
    assert start.await_args_list[1].kwargs["settings"] == {
        "duration": {"unit": "CONTINUOUS"}
    }
    assert both.exit_code == 2
    assert "at most one of --seconds" in both.output
    assert start.await_count == 2


def test_siren_config_start_profile_confirmed_interactively(runtime: Runtime) -> None:
    """Ask before starting a profile in a terminal, naming the scheduled time."""
    runtime.interactive = True
    reply = {"tasks": [{"function": "Light", "task_id": "1"}]}
    with patch.object(
        operations, "start_siren_light_profile", new=AsyncMock(return_value=reply)
    ) as start:
        result = CliRunner().invoke(
            cli,
            [
                "siren-config",
                "start-profile",
                "Alarm",
                "--start-at",
                "2026-12-20T10:00:00+00:00",
                "-d",
                "front door",
            ],
            obj=runtime,
            input="y\n",
        )
    assert result.exit_code == 0, result.output
    assert (
        "Start profile 'Alarm' at 2026-12-20T10:00:00+00:00 on SERIAL (camera.local)?"
        in result.output
    )
    assert start.await_args.kwargs == {
        "profile": "Alarm",
        "start_at": "2026-12-20T10:00:00+00:00",
    }


@pytest.mark.parametrize(
    ("args", "kwargs"),
    [
        (["--all"], {"stop_all": True}),
        (["--profile", "Alarm"], {"profile": "Alarm"}),
        (["--function", "Light"], {"function": "Light"}),
        (["--function", "Light", "--task", "3"], {"function": "Light", "task_id": "3"}),
    ],
)
def test_siren_config_stop(runtime: Runtime, args: list[str], kwargs: dict) -> None:
    """Stop exactly one target without asking first."""
    expected = {"function": None, "task_id": None, "profile": None, "stop_all": False}
    with patch.object(operations, "stop_siren_light_tasks", new=AsyncMock()) as stop:
        result = invoke(
            runtime, ["siren-config", "stop", *args, "-d", "front door", "--json"]
        )
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == {"status": "stopped", "serial": "SERIAL"}
    assert stop.await_args.kwargs == expected | kwargs


@pytest.mark.parametrize("args", [[], ["--all", "--profile", "A"], ["--task", "3"]])
def test_siren_config_stop_needs_one_target(runtime: Runtime, args: list[str]) -> None:
    """Refuse a stop without exactly one target before contacting the device."""
    with patch.object(operations, "stop_siren_light_tasks", new=AsyncMock()) as stop:
        result = invoke(runtime, ["siren-config", "stop", *args, "-d", "front door"])
    assert result.exit_code == 2
    assert "exactly one of" in result.output
    stop.assert_not_awaited()


@pytest.mark.parametrize(
    ("args", "operation", "kwargs", "reply"),
    [
        (
            ["task", "Light", "3", "--intensity", "4"],
            "change_siren_light_task",
            {"function": "Light", "task_id": "3", "setting": "intensity", "value": 4},
            {"status": "changed", "serial": "SERIAL"},
        ),
        (
            ["beam-shape", "Light", "Narrow"],
            "set_siren_light_default_beam_shape",
            {"function": "Light", "beam_shape": "Narrow"},
            {"status": "changed", "serial": "SERIAL"},
        ),
        (
            ["maintenance", "--seconds", "60"],
            "set_siren_light_maintenance_mode",
            {"running": True, "seconds": 60},
            {"maintenance_mode": True, "serial": "SERIAL"},
        ),
        (
            ["maintenance", "--stop"],
            "set_siren_light_maintenance_mode",
            {"running": False, "seconds": None},
            {"maintenance_mode": False, "serial": "SERIAL"},
        ),
        (
            [
                "profile",
                "add",
                "Alarm",
                "--description",
                "Night",
                "--resume-on-startup",
            ],
            "add_siren_light_profile",
            {"profile": "Alarm", "description": "Night", "resume_on_startup": True},
            {"status": "added", "profile": "Alarm"},
        ),
        (
            ["profile", "remove", "Alarm", "--yes"],
            "remove_siren_light_profile",
            {"profile": "Alarm"},
            {"status": "removed", "profile": "Alarm"},
        ),
        (
            ["profile", "function-add", "Alarm", "Siren", "Evac", "--priority", "12"],
            "add_siren_light_profile_function",
            {
                "profile": "Alarm",
                "function": "Siren",
                "pattern": "Evac",
                "settings": {"priority": 12},
            },
            {"status": "added", "profile": "Alarm", "function": "Siren"},
        ),
        (
            ["profile", "function-remove", "Alarm", "Siren"],
            "remove_siren_light_profile_function",
            {"profile": "Alarm", "function": "Siren"},
            {"status": "removed", "profile": "Alarm", "function": "Siren"},
        ),
        (
            ["profile", "function-set", "Alarm", "Light", "--beam-shape", "Wide"],
            "change_siren_light_profile_function",
            {
                "profile": "Alarm",
                "function": "Light",
                "setting": "beam_shape_override",
                "value": "Wide",
            },
            {"status": "changed", "profile": "Alarm", "function": "Light"},
        ),
        (
            ["profile", "function-set", "Alarm", "Light", "--clear-beam-shape"],
            "change_siren_light_profile_function",
            {
                "profile": "Alarm",
                "function": "Light",
                "setting": "beam_shape_override",
                "value": None,
            },
            {"status": "changed", "profile": "Alarm", "function": "Light"},
        ),
        (
            ["profile", "function-set", "Alarm", "Siren", "--threshold", "40"],
            "change_siren_light_profile_function",
            {
                "profile": "Alarm",
                "function": "Siren",
                "setting": "threshold",
                "value": 40,
            },
            {"status": "changed", "profile": "Alarm", "function": "Siren"},
        ),
    ],
)
def test_siren_config_changes(
    runtime: Runtime,
    args: list[str],
    operation: str,
    kwargs: dict[str, object],
    reply: dict[str, object],
) -> None:
    """Each change reaches its shared operation once and reports what it did."""
    with patch.object(operations, operation, new=AsyncMock()) as change:
        result = invoke(runtime, ["siren-config", *args, "-d", "front door", "--json"])
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == reply
    assert change.await_args.kwargs == kwargs


def test_siren_config_health_check(runtime: Runtime) -> None:
    """A confirmed health check prints whether the function is healthy."""
    with patch.object(
        operations,
        "check_siren_light_health",
        new=AsyncMock(return_value={"healthy": False}),
    ) as check:
        result = invoke(
            runtime,
            [
                "siren-config",
                "health-check",
                "Siren",
                "-d",
                "front door",
                "--yes",
                "--json",
            ],
        )
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == {"healthy": False}
    assert check.await_args.kwargs == {"function": "Siren"}


@pytest.mark.parametrize(
    ("args", "message"),
    [
        (["task", "Light", "3"], "exactly one of --intensity"),
        (["task", "Light", "3", "--intensity", "1", "--threshold", "2"], "exactly one"),
        (["profile", "function-set", "A", "Light"], "--clear-beam-shape"),
        (["maintenance", "--stop", "--seconds", "5"], "only applies when starting"),
    ],
)
def test_siren_config_change_usage(
    runtime: Runtime, args: list[str], message: str
) -> None:
    """Refuse an unclear change before contacting the device."""
    with patch.object(operations, "read_interface", new=AsyncMock()) as read:
        result = invoke(runtime, ["siren-config", *args, "-d", "front door"])
    assert result.exit_code == 2
    assert message in result.output
    read.assert_not_awaited()


def test_siren_config_write_interrupted(runtime: Runtime) -> None:
    """An interrupted write tells the user to read the status, never retrying."""
    with patch.object(
        operations,
        "stop_siren_light_tasks",
        new=AsyncMock(side_effect=KeyboardInterrupt),
    ):
        result = invoke(runtime, ["siren-config", "stop", "--all", "-d", "front door"])
    assert result.exit_code == 130
    assert "outcome may be unknown" in result.output
    assert "axis siren-config status" in result.output


FIRMWARE_FOLDER = ROOTS[0] + "M123/"


def counter(serial: str, version: str) -> DeviceApplications:
    """Describe a device that suits the packages of ``create_package``."""
    app = {
        "name": "example",
        "nice_name": "Example",
        "version": version,
        "status": "Running",
        "vendor": "Vendor",
    }
    return DeviceApplications(serial, "armv7hf", "12.10", [app])


@pytest.fixture
def two_devices(runtime: Runtime, tmp_path: Path) -> Runtime:
    """Save a second device, and put one package in the ACAP folder."""
    runtime.registry.upsert(
        DeviceRecord("SECOND", ConnectionSettings("second.local", "root", "secret"))
    )
    folder = tmp_path / "packages"
    folder.mkdir()
    create_package(folder / "example.eap", signed=True)
    (folder / "broken.eap").write_bytes(b"not a package")
    runtime.registry.update_web_settings(None, str(folder))
    return runtime


def test_applications_of_all_devices(two_devices: Runtime) -> None:
    """Compare every saved device with the folder, without asking which device."""
    read = AsyncMock(
        return_value=([counter("SERIAL", "1.0.0"), counter("SECOND", "2.0.0")], {})
    )
    with patch.object(operations, "read_applications", read):
        table = invoke(two_devices, ["applications", "list"])
        listed = invoke(two_devices, ["applications", "list", "--json"])
    assert [record.serial for record in read.await_args.args[0]] == ["SERIAL", "SECOND"]
    assert table.exit_code == listed.exit_code == 0
    assert [line.split() for line in table.stdout.splitlines()] == [
        ["application", "version", "update", "device", "status", "note"],
        ["Example", "1.0.0", "2.0.0", "front", "door", "Running"],
        ["Example", "2.0.0", "SECOND", "Running"],
    ]
    assert table.stderr.startswith("Skipped broken.eap: ")
    assert json.loads(listed.stdout)[0] == {
        "device": "SERIAL",
        "name": "example",
        "nice_name": "Example",
        "version": "1.0.0",
        "status": "Running",
        "update": "2.0.0",
        "reason": "",
        "choices": [
            {
                "filename": "example.eap",
                "version": "2.0.0",
                "vendor": "Vendor",
                "caution": "",
            }
        ],
        "alias": "front door",
    }


def test_applications_of_one_device(two_devices: Runtime) -> None:
    """Read only the device that is named, or selected in the guided menus."""
    read = AsyncMock(return_value=([counter("SECOND", "1.0.0")], {}))
    with patch.object(operations, "read_applications", read):
        invoke(two_devices, ["applications", "list", "--device", "SECOND"])
        two_devices.interactive, two_devices.selected = True, "SERIAL"
        invoke(two_devices, ["applications", "list"])
    assert [
        [record.serial for record in call.args[0]] for call in read.await_args_list
    ] == [["SECOND"], ["SERIAL"]]


def test_applications_when_some_devices_fail(two_devices: Runtime) -> None:
    """Print what was read, name each device that failed, and exit with 1."""
    refused = operations.OperationError("Refused.", kind="authentication")
    unsupported = operations.OperationError("No applications.", kind="unsupported")
    args = ["applications", "list", "--json"]
    with patch.object(operations, "read_applications", AsyncMock()) as read:
        read.return_value = ([counter("SECOND", "2.0.0")], {"SERIAL": refused})
        some = invoke(two_devices, args)
        read.return_value = ([], {"SERIAL": refused, "SECOND": unsupported})
        every = invoke(two_devices, args)
        read.return_value = ([], {"SERIAL": unsupported, "SECOND": unsupported})
        none = invoke(two_devices, args)
        read.return_value = ([], {"SERIAL": refused})
        one = invoke(two_devices, [*args, "--device", "SERIAL"])
    assert some.exit_code == every.exit_code == 1
    assert [row["device"] for row in json.loads(some.stdout)] == ["SECOND"]
    assert (
        "Error: front door: Refused.\n"
        "Next step: Check the username and password for this device.\n"
        "Error: Could not read 1 of 2 devices.\n"
    ) in some.stderr
    # A device without applications is no failure, but a failure prints no list.
    assert every.stdout == ""
    assert "SECOND: No applications.\n" in every.stderr
    assert none.exit_code == 0
    assert json.loads(none.stdout) == []
    assert one.exception is refused


def test_applications_without_packages_to_compare(
    runtime: Runtime, tmp_path: Path
) -> None:
    """Still list the applications when the folder is missing or not chosen."""
    read = AsyncMock(return_value=([counter("SERIAL", "1.0.0")], {}))
    with patch.object(operations, "read_applications", read):
        unset = invoke(runtime, ["applications", "list"])
        runtime.registry.update_web_settings(None, str(tmp_path / "missing"))
        missing = invoke(runtime, ["applications", "list"])
    assert unset.exit_code == missing.exit_code == 0
    assert "Example" in unset.stdout
    assert "No ACAP folder is configured" in unset.stderr
    assert "Newer versions are not shown: Cannot read ACAP folder" in missing.stderr


class UpdatedDevices:
    """Let devices have the package's application, and replace it when asked."""

    def __init__(self) -> None:
        """Start with an older version on both devices."""
        self.versions = {"SERIAL": "1.0.0", "SECOND": "1.0.0"}
        self.warnings: dict[str, tuple[str, ...]] = {}
        self.refusals: dict[str, str] = {}
        self.failing: dict[str, operations.OperationError] = {}
        self.refused: dict[str, operations.OperationError] = {}
        self.interrupted = ""
        self.sent: list[str] = []
        self.packages: list[str] = []
        self.replaced: list[str] = []

    async def read(self, records: list[DeviceRecord]) -> tuple[list[Any], dict]:
        """List the application on each device that answers."""
        return (
            [
                counter(record.serial, self.versions[record.serial])
                for record in records
                if record.serial not in self.failing
            ],
            {
                record.serial: self.failing[record.serial]
                for record in records
                if record.serial in self.failing
            },
        )

    async def review(
        self, record: DeviceRecord, packages: list[Package]
    ) -> list[dict[str, Any]]:
        """Offer what the list offers, unless the test has a reason not to."""
        installed = counter(record.serial, self.versions[record.serial])
        [row] = compare_applications([installed], packages)
        reason = self.refusals.get(record.serial, "")
        warnings = self.warnings.get(record.serial, ())
        return [
            {
                **row.public(),
                "vendor": "Vendor",
                "reason": reason,
                "choices": [] if reason else row.public()["choices"],
                "candidates": [
                    {
                        "package": package.public(),
                        "warnings": warnings,
                        "replacement": {"warnings": ("Package vendor is unknown.",)},
                    }
                    for package in packages
                ],
            }
        ]

    async def update(
        self,
        record: DeviceRecord,
        _stream: IO[bytes],
        package: Package,
        *_args: Any,
        **_kwargs: Any,
    ) -> None:
        """Install the package, or answer as the test asks."""
        self.sent.append(record.serial)
        self.packages.append(package.filename)
        if record.serial == self.interrupted:
            signal.raise_signal(signal.SIGINT)
            await asyncio.Event().wait()
        if record.serial in self.refused:
            raise self.refused[record.serial]
        self.versions[record.serial] = package.version

    async def replace(
        self,
        record: DeviceRecord,
        _stream: IO[bytes],
        package: Package,
        *_args: Any,
        report: Callable[[str], None],
        **_kwargs: Any,
    ) -> None:
        """Remove the application and install the package."""
        report("removed")
        self.replaced.append(record.serial)
        self.versions[record.serial] = package.version


@pytest.fixture
def updated(monkeypatch: pytest.MonkeyPatch) -> UpdatedDevices:
    """Answer for two devices without contacting them."""
    devices = UpdatedDevices()
    monkeypatch.setattr(operations, "read_applications", devices.read)
    monkeypatch.setattr(operations, "application_updates", devices.review)
    monkeypatch.setattr(operations, "update_application", devices.update)
    monkeypatch.setattr(operations, "replace_catalog_application", devices.replace)
    return devices


UPDATE = ["applications", "update"]


def test_an_update_is_shown_before_it_is_confirmed(
    two_devices: Runtime, updated: UpdatedDevices
) -> None:
    """Without --yes a script learns what would change, and nothing is sent."""
    unknown = "AXIS OS compatibility is unknown."
    updated.warnings = {"SERIAL": (unknown,), "SECOND": (unknown, "Vendor differs.")}
    result = invoke(two_devices, UPDATE)
    assert result.exit_code == 2
    assert result.stdout == ""
    assert (
        "Example on front door: 1.0.0 -> 2.0.0\n"
        "Example on SECOND: 1.0.0 -> 2.0.0\n"
        "Note for all of them: AXIS OS compatibility is unknown.\n"
        "Note for Example on SECOND: Vendor differs.\n"
    ) in result.stderr
    assert "Update 2 applications?" in result.stderr
    one = invoke(two_devices, [*UPDATE, "--device", "SERIAL"])
    assert "Note: AXIS OS compatibility is unknown.\n" in one.stderr
    assert "Update 1 application?" in one.stderr
    assert "Requires --yes in scripts." in result.stderr
    assert not updated.sent


def test_updates_applications_one_device_at_a_time(
    two_devices: Runtime, updated: UpdatedDevices
) -> None:
    """Report the version that each device has after its update."""
    updated.versions["SECOND"] = ""
    table = invoke(two_devices, [*UPDATE, "--yes"])
    assert table.exit_code == 0
    assert updated.sent == ["SERIAL"]
    assert [line.split() for line in table.stdout.splitlines()] == [
        ["application", "version", "update", "device", "result"],
        ["Example", "1.0.0", "2.0.0", "front", "door", "updated"],
    ]
    assert "Updating Example on front door...\n" in table.stderr

    updated.versions["SECOND"] = "1.0.0"
    listed = invoke(two_devices, [*UPDATE, "Example", "--yes", "--json"])
    assert listed.exit_code == 0
    assert json.loads(listed.stdout) == [
        {
            "device": "SECOND",
            "name": "example",
            "nice_name": "Example",
            "version": "1.0.0",
            "update": "2.0.0",
            "result": "updated",
            "message": "The device reports the new version.",
            "alias": "",
        }
    ]
    done = invoke(two_devices, [*UPDATE, "--yes", "--json"])
    assert (done.exit_code, json.loads(done.stdout)) == (0, [])
    assert "There is nothing to update." in done.stderr


def test_updates_only_the_named_device_and_application(
    two_devices: Runtime, updated: UpdatedDevices
) -> None:
    """A name that no device has is a mistake, not an update of nothing."""
    unknown = invoke(two_devices, [*UPDATE, "example", "missing", "--yes"])
    assert unknown.exit_code == 1
    assert "has an application called 'missing'" in unknown.stderr
    assert not updated.sent
    one = invoke(two_devices, [*UPDATE, "EXAMPLE", "--device", "SECOND", "--yes"])
    assert one.exit_code == 0
    assert updated.sent == ["SECOND"]


def test_an_empty_name_is_not_an_application_without_a_shown_name(
    two_devices: Runtime, updated: UpdatedDevices, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A script whose variable is empty must not update anything."""
    nameless = counter("SERIAL", "1.0.0")
    nameless.applications[0]["nice_name"] = ""
    read = AsyncMock(return_value=([nameless], {}))
    monkeypatch.setattr(operations, "read_applications", read)
    result = invoke(two_devices, [*UPDATE, "", "--yes"])
    assert result.exit_code == 1
    assert "has an application called ''" in result.stderr
    assert not updated.sent


def test_an_application_that_changed_is_left_out(
    two_devices: Runtime, updated: UpdatedDevices
) -> None:
    """Say why, update the others, and exit with 1."""
    updated.refusals["SERIAL"] = "Version 2.0.0 is built for armv7hf, not aarch64."
    result = invoke(two_devices, [*UPDATE, "--yes"])
    assert result.exit_code == 1
    assert updated.sent == ["SECOND"]
    assert (
        "Left out Example on front door: Version 2.0.0 is no longer an update for it. "
        "Version 2.0.0 is built for armv7hf, not aarch64.\n"
    ) in result.stderr
    assert result.stderr.endswith("Error: 1 of 2 applications were updated.\n")


@pytest.fixture
def other_vendor(two_devices: Runtime) -> None:
    """Add a newer package from another vendor to the ACAP folder."""
    setup = {
        "appName": "example",
        "friendlyName": "Example",
        "version": "3.0.0",
        "architecture": "armv7hf",
        "vendor": "Other",
        "vendorId": "9876543210",
        "compatibleOsVersions": [{"min": "12.10", "max": "13"}],
    }
    folder = Path(two_devices.registry.web_acap_folder() or "")
    create_package(folder / "other.eap", setup, signed=True)


@pytest.mark.usefixtures("other_vendor")
def test_another_vendor_takes_a_version_to_choose_it(
    two_devices: Runtime, updated: UpdatedDevices
) -> None:
    """Take the vendor's own package by default, and the named version when asked."""
    listed = invoke(two_devices, ["applications", "list"])
    assert "Version 3.0.0 is from another vendor, Other." in listed.stdout
    own = invoke(two_devices, [*UPDATE, "--device", "SECOND", "--yes"])
    assert own.exit_code == 0
    named = invoke(two_devices, [*UPDATE, "example", "--version", "3.0.0", "--yes"])
    assert named.exit_code == 0
    assert updated.packages == ["example.eap", "other.eap", "other.eap"]
    assert updated.versions == {"SERIAL": "3.0.0", "SECOND": "3.0.0"}

    done = invoke(two_devices, [*UPDATE, "example", "--version", "3.0.0", "--yes"])
    assert done.exit_code == 0
    assert "Every device already has version 3.0.0." in done.stderr
    for args in (["--version", "3.0.0"], ["example", "--version", ""]):
        incomplete = invoke(two_devices, [*UPDATE, *args, "--yes"])
        assert incomplete.exit_code == 2
        assert "Give --version a version, and name the one app" in incomplete.stderr


def test_a_version_that_a_device_cannot_have_is_a_failure(
    two_devices: Runtime, updated: UpdatedDevices
) -> None:
    """Name each device that is left out, and update the others."""
    args = [*UPDATE, "example", "--yes", "--version"]
    none = invoke(two_devices, [*args, "2.5.0"])
    assert none.exit_code == 1
    assert none.stderr.count("Version 2.5.0 is not an update for it.") == 2
    assert none.stderr.endswith("Error: 0 of 2 applications were updated.\n")
    updated.versions["SERIAL"] = "2.1.0"
    some = invoke(two_devices, [*args, "2.0.0"])
    assert some.exit_code == 1
    assert "Left out Example on front door: Version 2.0.0 is not" in some.stderr
    assert updated.sent == ["SECOND"]


@pytest.mark.usefixtures("other_vendor")
def test_an_application_is_removed_first_with_replace(
    two_devices: Runtime, updated: UpdatedDevices
) -> None:
    """Say so in the question, and afterwards."""
    updated.refused["SERIAL"] = operations.OperationError(
        "The vendor differs.", outcome_unknown=True, device_code=27
    )
    args = [*UPDATE, "example", "--version", "3.0.0", "--device", "SERIAL"]
    refused = invoke(two_devices, [*args, "--yes"])
    assert refused.exit_code == 1
    assert "allow the application to be removed first" in refused.stderr
    assert not updated.replaced

    assert "Package vendor is unknown." not in refused.stderr

    asked = invoke(two_devices, [*args, "--replace"])
    assert asked.exit_code == 2
    assert "Note: Package vendor is unknown.\n" in asked.stderr
    assert "is removed first, with its data and settings." in asked.stderr
    replaced = invoke(two_devices, [*args, "--replace", "--yes"])
    assert replaced.exit_code == 0
    assert updated.replaced == ["SERIAL"]
    assert (
        "  Updated: The application was removed first, because the vendor differs. "
        "The device reports the new version.\n"
    ) in replaced.stderr


def test_an_update_that_fails_does_not_stop_the_others(
    two_devices: Runtime, updated: UpdatedDevices
) -> None:
    """Say what each device answered, and exit with 1."""
    updated.refused["SERIAL"] = operations.OperationError(
        "The package is incompatible.", outcome_unknown=True, device_code=5
    )
    refused = invoke(two_devices, [*UPDATE, "--yes"])
    assert refused.exit_code == 1
    assert updated.sent == ["SERIAL", "SECOND"]
    assert [line.split()[-1] for line in refused.stdout.splitlines()] == [
        "result",
        "failed",
        "updated",
    ]
    assert refused.stderr.endswith(
        "Updating Example on front door...\n"
        "  Failed: The package is incompatible. The device has version 1.0.0, not "
        "2.0.0.\n"
        "Updating Example on SECOND...\n"
        "Error: 1 of 2 applications were updated.\n"
    )

    # One device is away, and the other cannot be asked before its update.
    away = operations.OperationError("Away.", kind="connection")
    updated.failing["SECOND"] = away
    with patch.object(operations, "application_updates", AsyncMock(side_effect=away)):
        neither = invoke(two_devices, [*UPDATE, "--yes"])
    assert neither.exit_code == 1
    assert neither.stdout == ""
    assert neither.stderr.count("Away.") == 2
    assert neither.stderr.endswith(
        "Error: Could not read 1 of 2 devices. 0 of 1 applications were updated.\n"
    )


def test_an_interrupted_update_names_the_application(
    two_devices: Runtime, updated: UpdatedDevices
) -> None:
    """Point at the application whose state is not known."""
    updated.interrupted = "SECOND"
    result = invoke(two_devices, [*UPDATE, "--yes"])
    assert result.exit_code == 130
    assert result.stderr.endswith(
        "Updating Example on SECOND...\n"
        "  Unknown: Interrupted. Check the device before trying again.\n"
        "Error: The update of Example on SECOND was interrupted; its outcome may be "
        "unknown. Run 'axis applications list' before trying again.\n"
    )


def test_an_update_needs_a_folder_with_packages(
    runtime: Runtime, tmp_path: Path
) -> None:
    """Say where packages come from before any device is contacted."""
    unset = invoke(runtime, [*UPDATE, "--yes"])
    runtime.registry.update_web_settings(None, str(tmp_path / "missing"))
    missing = invoke(runtime, [*UPDATE, "--yes"])
    assert unset.exit_code == missing.exit_code == 1
    assert "No ACAP folder is configured." in unset.stderr
    assert "Cannot read ACAP folder" in missing.stderr


def firmware_repository(failure: Exception | None = None) -> AsyncMock:
    """Serve the public listings for the fixture's model, M123."""

    async def fetch(url: str) -> str:
        if url == ROOTS[0]:
            return '<a href="M123/">M123/</a>'
        if url == ROOTS[1]:
            return '<a href="A9161/">A9161/</a>'
        if failure is not None:
            raise failure
        return (
            '<a href="11_0_1/">11_0_1/</a> 01-Jan-2025 00:00 -\n'
            '<a href="12_0_1/">12_0_1/</a> 01-Jan-2026 00:00 -\n'
        )

    return AsyncMock(side_effect=fetch)


def test_firmware_releases(runtime: Runtime, tmp_path: Path) -> None:
    """List releases newest first and refuse to download an unlisted one."""
    fetch = firmware_repository()
    with patch.object(commands, "OnlineFirmware", lambda: OnlineFirmware(fetch)):
        listed = invoke(runtime, ["firmware", "releases", "--device", "SERIAL"])
        assert listed.exit_code == 0, listed.output
        assert listed.output.index("12.0.1") < listed.output.index("11.0.1")
        assert f"Release folder: {FIRMWARE_FOLDER}" in listed.stderr
        as_json = invoke(
            runtime, ["firmware", "releases", "--device", "SERIAL", "--json"]
        )
        assert json.loads(as_json.stdout)[0] == {
            "version": "12.0.1",
            "published": "01-Jan-2026 00:00",
        }
        runtime.registry.update_web_settings(
            None, None, firmware_folder=str(tmp_path), update_firmware_folder=True
        )
        unlisted = invoke(
            runtime, ["firmware", "download", "9.0", "--device", "SERIAL"]
        )
        assert unlisted.exit_code == 1
        assert "not published" in unlisted.output


def test_firmware_reads_explain_failures(runtime: Runtime) -> None:
    """Explain unreadable listings and an unknown device model."""
    fetch = firmware_repository(TimeoutError())
    with patch.object(commands, "OnlineFirmware", lambda: OnlineFirmware(fetch)):
        failed = invoke(runtime, ["firmware", "releases", "--device", "SERIAL"])
    assert failed.exit_code == 1
    assert "could not be read" in failed.output
    record = runtime.registry.resolve("SERIAL")
    record.model = ""
    runtime.registry.upsert(record)
    unknown = invoke(runtime, ["firmware", "releases", "--device", "SERIAL"])
    assert unknown.exit_code == 1
    assert "axis device health" in unknown.output


def test_firmware_download_uses_the_configured_folder(
    runtime: Runtime, tmp_path: Path
) -> None:
    """Download only into the configured folder and explain every refusal."""
    fetch = firmware_repository()
    args = ["firmware", "download", "11.0.1", "--device", "SERIAL"]
    with patch.object(commands, "OnlineFirmware", lambda: OnlineFirmware(fetch)):
        missing = invoke(runtime, args)
        assert missing.exit_code == 1
        assert "No firmware folder" in missing.output
        runtime.registry.update_web_settings(
            None, None, firmware_folder=str(tmp_path), update_firmware_folder=True
        )
        calls = []

        async def download(release, folder, hardware_id, progress, validate):
            calls.append((release, folder))
            progress(1, 2)
            validate()
            return SimpleNamespace(filename="M123_11_0_1.bin")

        with patch.object(commands, "download_firmware", download):
            done = invoke(runtime, [*args, "--json"])
        assert done.exit_code == 0, done.output
        assert json.loads(done.stdout) == {
            "status": "downloaded",
            "version": "11.0.1",
            "filename": "M123_11_0_1.bin",
            "folder": str(tmp_path),
        }
        assert calls[0][0].url == FIRMWARE_FOLDER
        assert calls[0][1] == str(tmp_path)
        for error, detail in [
            (FileExistsError(), "already exists"),
            (ValueError("Downloaded firmware does not match"), "does not match"),
            (OSError(), "download failed"),
        ]:
            with patch.object(
                commands, "download_firmware", AsyncMock(side_effect=error)
            ):
                failed = invoke(runtime, args)
            assert failed.exit_code == 1
            assert detail in failed.output

        async def moved(release, folder, hardware_id, progress, validate):
            runtime.registry.update_web_settings(
                None, None, firmware_folder=None, update_firmware_folder=True
            )
            validate()

        with patch.object(commands, "download_firmware", moved):
            changed = invoke(runtime, args)
        assert "setting changed" in changed.output


def _device_server_request(port: int, *, fail: bool = False) -> AsyncMock:
    """Fake an operation that sends one request to a local device server."""

    async def health(*_args: object, **_kwargs: object) -> dict[str, bool]:
        async def reply(request: web.Request) -> web.Response:
            return web.json_response({"ok": True}, status=503 if fail else 200)

        app = web.Application()
        app.router.add_post("/axis-cgi/basicdeviceinfo.cgi", reply)
        runner = web.AppRunner(app)
        await runner.setup()
        await web.TCPSite(runner, "127.0.0.1", port).start()
        try:
            async with aiohttp.ClientSession(
                trace_configs=request_trace_configs()
            ) as session:
                response = await session.post(
                    f"http://127.0.0.1:{port}/axis-cgi/basicdeviceinfo.cgi?pwd=hunter2",
                    json={"method": "getAllProperties"},
                )
                await response.read()
        finally:
            await runner.cleanup()
        if fail:
            msg = "The device is busy."
            raise operations.OperationError(msg)
        return {"healthy": True}

    return AsyncMock(side_effect=health)


@pytest.mark.parametrize("fail", [False, True])
def test_trace_prints_device_requests(
    runtime: Runtime, unused_tcp_port: int, fail: bool
) -> None:
    """--trace prints redacted requests to stderr, also when the command fails."""
    with patch.object(
        operations, "health", new=_device_server_request(unused_tcp_port, fail=fail)
    ):
        result = invoke(
            runtime, ["--trace", "device", "health", "--device", "front door", "--json"]
        )
    assert result.exit_code == (1 if fail else 0), result.output
    if not fail:
        assert json.loads(result.stdout) == {"healthy": True}
    assert result.stderr.startswith(
        f"Requests sent to 127.0.0.1:{unused_tcp_port}:\n"
        "  POST /axis-cgi/basicdeviceinfo.cgi?pwd=[redacted] -> "
        f"{503 if fail else 200} ("
    )
    assert '    sent: {"method":"getAllProperties"}\n' in result.stderr
    assert '    received: {"ok":true}\n' in result.stderr
    assert "hunter2" not in result.output


def test_trace_prints_failed_requests() -> None:
    """A request that got no answer shows the error name in place of a status."""
    log = RequestLog()
    log.add(
        "camera.local:443",
        DeviceRequest(0.0, "GET", "/axis-cgi/x.cgi", "", None, "TimeoutError", 5, None),
    )
    runner = CliRunner()
    with runner.isolation() as (_out, err, _both):
        commands._print_requests(log)
    assert err.getvalue().decode() == (
        "Requests sent to camera.local:443:\n"
        "  GET /axis-cgi/x.cgi -> TimeoutError (5 ms)\n"
    )


def test_trace_never_sends_control_sequences_to_the_terminal() -> None:
    """A reply keeps its lines, but cannot clear the screen or rewrite them."""
    log = RequestLog()
    log.add(
        "camera.local:443",
        DeviceRequest(
            0.0, "GET", "/x\x1b[2J", "a\rb", 200, "", 5, 9, "one\r\ntwo\x1b]0;t\x07"
        ),
    )
    runner = CliRunner()
    with runner.isolation() as (_out, err, _both):
        commands._print_requests(log)
    assert err.getvalue().decode() == (
        "Requests sent to camera.local:443:\n"
        "  GET /x\\x1b[2J -> 200 (5 ms)\n"
        "    sent: a\\rb\n"
        "    received: one\ntwo\\x1b]0;t\\x07\n"
    )


def test_without_trace_nothing_is_recorded(
    runtime: Runtime, unused_tcp_port: int
) -> None:
    """Without --trace, commands record nothing and stderr stays empty."""
    with patch.object(
        operations, "health", new=_device_server_request(unused_tcp_port)
    ):
        result = invoke(runtime, ["device", "health", "--device", "front door"])
    assert result.exit_code == 0, result.output
    assert result.stderr == ""
    assert runtime.request_log is None
