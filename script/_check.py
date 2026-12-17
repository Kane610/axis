"""Run repository checks on a temporary copy of the current checkout."""

# ruff: noqa: INP001

import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent.parent


def main() -> None:
    """Copy tracked and unignored files, then validate without touching the checkout."""
    paths = subprocess.run(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],  # noqa: S607
        cwd=ROOT,
        stdout=subprocess.PIPE,
        check=True,
    ).stdout.split(b"\0")
    with TemporaryDirectory(prefix="axis-check-") as directory:
        copy = Path(directory) / "checkout"
        copy.mkdir()
        for item in set(paths) - {b""}:
            relative = Path(os.fsdecode(item))
            source = ROOT / relative
            destination = copy / relative
            if source.is_symlink():
                destination.parent.mkdir(parents=True, exist_ok=True)
                destination.symlink_to(os.readlink(source))
            elif source.is_file():
                destination.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, destination)
        bundle = copy / "frontend/app/web/static/app.js"
        original = bundle.read_bytes()
        env = os.environ.copy()
        env["UV_PROJECT_ENVIRONMENT"] = str(copy / ".venv")
        env["UV_PYTHON"] = sys.executable
        env["UV_PYTHON_DOWNLOADS"] = "never"
        env["COVERAGE_FILE"] = str(copy / ".coverage")
        env.pop("VIRTUAL_ENV", None)
        env.pop("PYTHONPATH", None)
        subprocess.run(
            ["/bin/sh", "script/_run_checks.sh"], cwd=copy, env=env, check=True
        )
        if bundle.read_bytes() != original:
            msg = "The frontend build changed the packaged bundle; rebuild it before publishing."
            raise RuntimeError(msg)


if __name__ == "__main__":
    main()
