"""Test the built library and app packages, command help, and Zsh completion outside the checkout."""

# ruff: noqa: INP001

from __future__ import annotations

import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
from tempfile import TemporaryDirectory
from zipfile import ZipFile


def run(
    args: list[str], cwd: Path, env: dict[str, str]
) -> subprocess.CompletedProcess[str]:
    """Run a validation command and retain its output if it fails."""
    return subprocess.run(  # noqa: S603
        args, cwd=cwd, env=env, text=True, capture_output=True, check=True, timeout=180
    )


def require(condition: bool, message: str) -> None:
    """Fail validation explicitly, including when Python assertions are disabled."""
    if not condition:
        raise RuntimeError(message)


APP_DEPENDENCIES = ("click", "prompt-toolkit", "psutil", "tomli-w", "zeroconf")


def verify_library_artifacts(sdist: Path, wheel: Path) -> None:
    """Check that the published library contains no app code or frontend files."""
    with tarfile.open(sdist) as archive:
        sources = {entry.name.partition("/")[2] for entry in archive}
    with ZipFile(wheel) as archive:
        contents = set(archive.namelist())
    require(
        "axis/py.typed" in contents and "axis/device.py" in contents,
        "Library wheel is missing the library.",
    )
    for name, files in (("sdist", sources), ("wheel", contents)):
        leaked = sorted(
            path for path in files if path.startswith(("app/", "web/", "frontend/"))
        )
        require(not leaked, f"Library {name} includes app files: {leaked[:5]}")
    metadata = next(path for path in contents if path.endswith(".dist-info/METADATA"))
    with ZipFile(wheel) as archive:
        requirements = [
            line.removeprefix("Requires-Dist: ").lower()
            for line in archive.read(metadata).decode().splitlines()
            if line.startswith("Requires-Dist: ")
        ]
    leaked_dependencies = [
        requirement
        for requirement in requirements
        if requirement.startswith(APP_DEPENDENCIES) or 'extra == "cli"' in requirement
    ]
    require(
        not leaked_dependencies,
        f"Library depends on app packages: {leaked_dependencies}",
    )
    sys.stdout.write(
        "Library packaging passed: no app code, frontend, or app dependencies.\n"
    )


def verify_app_artifacts(wheel: Path) -> None:
    """Check that the app wheel ships the browser assets but not their sources."""
    assets = {"app/web/static/app.js", "app/web/static/index.html"}
    with ZipFile(wheel) as archive:
        contents = set(archive.namelist())
    require(
        assets <= contents,
        f"Missing web assets in app wheel: {sorted(assets - contents)}",
    )
    require(
        not any(path.startswith(("axis/", "web/", "frontend/")) for path in contents),
        "App wheel includes the library or frontend development files.",
    )
    sys.stdout.write("App packaging passed: browser assets in the app wheel.\n")


def verify() -> None:
    """Install the built library, then library and app, in temporary environments without personal config."""
    repository = Path(__file__).resolve().parents[1]
    with TemporaryDirectory(prefix="axis-cli-install-") as temporary:
        root = Path(temporary)
        home = root / "home"
        home.mkdir()
        env = {**os.environ, "HOME": str(home), "ZDOTDIR": str(home)}
        env.pop("PYTHONPATH", None)
        library_dist, app_dist = root / "dist" / "library", root / "dist" / "app"
        run(["uv", "build", "--out-dir", str(library_dist)], repository, env)
        run(
            [
                "uv",
                "build",
                "--package",
                "axis-app",
                "--wheel",
                "--out-dir",
                str(app_dist),
            ],
            repository,
            env,
        )
        wheel = next(library_dist.glob("*.whl"))
        app_wheel = next(app_dist.glob("*.whl"))
        verify_library_artifacts(next(library_dist.glob("*.tar.gz")), wheel)
        verify_app_artifacts(app_wheel)
        for profile in ("library", "app"):
            environment = root / profile
            run(["uv", "venv", "--python", sys.executable, str(environment)], root, env)
            python = environment / (
                "Scripts/python.exe" if os.name == "nt" else "bin/python"
            )
            packages = [str(wheel)] + ([str(app_wheel)] if profile == "app" else [])
            run(["uv", "pip", "install", "--python", str(python), *packages], root, env)
            probe = run(
                [
                    str(python),
                    "-c",
                    (
                        "import axis, importlib.metadata, importlib.util, json; "
                        "d=importlib.metadata.distribution('axis'); "
                        "print(json.dumps({'origin':axis.__file__,"
                        "'typed': __import__('pathlib').Path(axis.__file__).with_name('py.typed').is_file(),"
                        "'scripts':[e.name for e in d.entry_points if e.group=='console_scripts'],"
                        "'app':[n for n in ('app','click','prompt_toolkit','psutil','tomli_w','zeroconf') "
                        "if importlib.util.find_spec(n)]}))"
                    ),
                ],
                root,
                env,
            )
            metadata = json.loads(probe.stdout)
            require(
                Path(metadata["origin"]).is_relative_to(environment),
                f"Wrong package origin: {metadata}",
            )
            require(metadata["typed"], "Installed package is missing axis/py.typed.")
            require(
                metadata["scripts"] == [],
                f"The library installs executables: {metadata}",
            )
            executable = python.parent / ("axis.exe" if os.name == "nt" else "axis")
            if profile == "library":
                require(
                    metadata["app"] == [] and not executable.exists(),
                    f"The library installs the app or its packages: {metadata}",
                )
                module = subprocess.run(  # noqa: S603
                    [str(python), "-m", "axis"],
                    cwd=root,
                    env=env,
                    capture_output=True,
                    text=True,
                    check=False,
                    timeout=15,
                )
                require(
                    module.returncode == 1
                    and "uv run axis" in module.stderr
                    and "Traceback" not in module.stderr,
                    f"Invalid library module message: {module}",
                )
                sys.stdout.write(
                    "Library passed: no app, app packages, or executables installed.\n"
                )
                continue
            if profile == "app":
                application = run(
                    [
                        str(python),
                        "-c",
                        (
                            "import asyncio, importlib.util, json, sys\n"
                            "from dataclasses import asdict\n"
                            "from datetime import datetime\n"
                            "from pathlib import Path\n"
                            "from typing import get_type_hints\n"
                            "from aiohttp import ClientSession\n"
                            "from axis.device import AxisDevice\n"
                            "from axis.models.configuration import Configuration\n"
                            "from app.application import discovery, operations, storage\n"
                            "from app.application.records import ConnectionSettings, DeviceRecord, HealthSnapshot\n"
                            "async def probe():\n"
                            " async with ClientSession() as session:\n"
                            "  device = AxisDevice(Configuration(session=session, host='camera.local', username='root', password='test-secret'))\n"
                            "  if device.config.session is not session: raise RuntimeError('Library session ownership changed')\n"
                            " return session.closed\n"
                            "record = DeviceRecord('SERIAL', ConnectionSettings('camera.local', 'root', 'test-secret'))\n"
                            "registry = storage.DeviceRegistry(Path('not-created/config.toml'))\n"
                            "print(json.dumps({"
                            "'origin': operations.__file__,"
                            "'summary': asdict(record.summary()),"
                            "'records': len(registry.load()),"
                            "'closed': asyncio.run(probe()),"
                            "'typed': get_type_hints(HealthSnapshot)['observed_at'] is datetime,"
                            "'payload': operations.normalize_payload({'password':'test-secret','value':1}),"
                            "'presentation': [n for n in sys.modules if n.startswith('app.cli')]"
                            "}))\n"
                        ),
                    ],
                    root,
                    env,
                )
                report = json.loads(application.stdout)
                require(
                    Path(report["origin"]).is_relative_to(environment),
                    f"Wrong application origin: {report}",
                )
                require(
                    not report["presentation"],
                    f"Shared application code imports presentation: {report}",
                )
                require(
                    report["closed"]
                    and report["typed"]
                    and report["records"] == 0
                    and report["payload"] == {"value": 1}
                    and report["summary"]["serial"] == "SERIAL"
                    and "test-secret" not in application.stdout
                    and "username" not in report["summary"]
                    and not (root / "not-created").exists(),
                    f"Invalid library/application contract: {report}",
                )
                sys.stdout.write(
                    "Shared application code passed: no presentation imports, caller-owned session, safe summaries, offline registry.\n"
                )
            tree = run(
                [
                    str(python),
                    "-c",
                    (
                        "import click,json; from click.testing import CliRunner\n"
                        "from app.cli.commands import cli\n"
                        "def paths(c,p):\n"
                        " yield p\n"
                        " if isinstance(c,click.Group):\n"
                        "  for n,s in c.commands.items(): yield from paths(s,p+[n])\n"
                        "def shown(p):\n"
                        " r=CliRunner().invoke(cli,[*p,'--help'],prog_name='axis')\n"
                        " return r.exit_code==0 and 'Usage:' in r.stdout\n"
                        "print(json.dumps([[p,shown(p)] for p in paths(cli,[])]))"
                    ),
                ],
                root,
                env,
            )
            # Starting the executable for every command would take most of this
            # check's time, so one process of the installed package shows them all.
            paths = json.loads(tree.stdout)
            missing_help = [path for path, shown in paths if not shown]
            require(not missing_help, f"Missing help for {missing_help}")
            help_result = run([str(executable), "--help"], root, env)
            require("Usage:" in help_result.stdout, "Executable shows no help.")
            nonterminal = subprocess.run(  # noqa: S603
                [str(executable)],
                cwd=root,
                env=env,
                capture_output=True,
                text=True,
                check=False,
                timeout=15,
            )
            require(
                nonterminal.returncode == 2 and "terminal" in nonterminal.stderr,
                f"Invalid non-TTY behavior: {nonterminal}",
            )
            source = root / "axis.zsh"
            source.write_text(
                run([str(executable), "completion", "zsh"], root, env).stdout
            )
            zsh = shutil.which("zsh")
            if zsh is None:
                message = "Zsh is required for the installed CLI check."
                raise RuntimeError(message)
            shell_env = {**env, "PATH": f"{python.parent}{os.pathsep}{env['PATH']}"}
            home_before = set(home.rglob("*"))
            completion = run(
                [
                    zsh,
                    "-f",
                    "-c",
                    (
                        'autoload -Uz compinit; compinit -D; source "$1"; '
                        'test "$_comps[axis]" = _axis_completion; '
                        'COMP_WORDS="axis api li" COMP_CWORD=2 _AXIS_COMPLETE=zsh_complete axis'
                    ),
                    "axis-test",
                    str(source),
                ],
                root,
                shell_env,
            )
            require(
                "list" in completion.stdout.splitlines(),
                f"Invalid installed completion: {completion}",
            )
            require(
                set(home.rglob("*")) == home_before,
                "Shell validation changed the isolated home.",
            )
            sys.stdout.write(
                f"Installed CLI passed: {len(paths)} help paths, canonical entrypoint, Zsh completion.\n"
            )


if __name__ == "__main__":
    try:
        verify()
    except subprocess.CalledProcessError as error:
        sys.stderr.write(error.stdout or "")
        sys.stderr.write(error.stderr or "")
        raise
