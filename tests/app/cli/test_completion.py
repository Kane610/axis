"""Test Zsh tab completion against isolated homes and local device registries."""

from __future__ import annotations

import os
from pathlib import Path
import shutil
import subprocess

from click.testing import CliRunner
import pytest

from app.application.records import ConnectionSettings, DeviceRecord
from app.application.storage import DeviceRegistry
from app.cli.commands import cli


def test_zsh_protocol_and_registered_function(tmp_path: Path) -> None:
    """Real Zsh completes aliases with descriptions and plain choices offline.

    Each completion starts the installed executable, so other cases are checked
    in-process by `test_completion_protocol`.
    """
    zsh = shutil.which("zsh")
    if zsh is None:
        pytest.skip("Zsh is not installed; CI runs this in the installed CLI job.")
    executable = Path(__file__).resolve().parents[3] / ".venv" / "bin" / "axis"
    # Use the repository environment's installed entrypoint, not module invocation.
    executable = Path(shutil.which("axis") or executable)
    config = tmp_path / "config with spaces.toml"
    DeviceRegistry(config).upsert(
        DeviceRecord(
            "SERIAL",
            ConnectionSettings("camera", "root", "secret"),
            "front door",
            "Model",
        )
    )
    source = tmp_path / "completion.zsh"
    source.write_text(CliRunner().invoke(cli, ["completion", "zsh"]).stdout)
    home = tmp_path / "home"
    home.mkdir()
    environment = {
        **os.environ,
        "HOME": str(home),
        "ZDOTDIR": str(home),
        "PATH": f"{executable.parent}{os.pathsep}{os.environ['PATH']}",
        "PYTHONPATH": "",
    }
    script = """
autoload -Uz compinit
compinit -D
source "$1"
_describe() { local arrayname=$3; print -rl -- "${(@P)arrayname}"; }
compadd() { local arrayname=${@[-1]}; print -rl -- "${(@P)arrayname}"; }
words=(axis --config "$2" api list --device front)
CURRENT=7
_axis_completion
words=(axis events listen --stream-mode e)
CURRENT=5
_axis_completion
"""
    result = subprocess.run(  # noqa: S603
        [zsh, "-f", "-c", script, "axis-test", str(source), str(config)],
        env=environment,
        text=True,
        capture_output=True,
        timeout=15,
        check=False,
    )
    assert result.returncode == 0, result.stderr
    assert "front door:" in result.stdout
    assert "event" in result.stdout.splitlines()
    assert "secret" not in result.stdout + result.stderr
    assert not list(home.iterdir())


@pytest.mark.parametrize(
    ("words", "index", "expected"),
    [
        ("axis api li", "2", "list"),
        ("axis events listen --stream-mode e", "4", "event"),
        ("axis api list --d", "3", "--device"),
        ("axis api methods int", "3", "intercom"),
        ("axis api methods intercom reg", "4", "register_reader"),
        ("axis api call intercom update_configuration pres", "5", "presence_timeout="),
        ("axis api call intercom vanish pres", "5", ""),
    ],
)
def test_completion_protocol(words: str, index: str, expected: str) -> None:
    """Click's Zsh protocol completes commands, choices, and options."""
    result = CliRunner().invoke(
        cli,
        prog_name="axis",
        env={
            "_AXIS_COMPLETE": "zsh_complete",
            "COMP_WORDS": words,
            "COMP_CWORD": index,
        },
    )
    assert result.exit_code == 0, result.output
    assert expected in result.stdout.splitlines()
