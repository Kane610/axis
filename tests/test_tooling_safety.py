"""Exercise setup and maintenance safeguards without changing the checkout."""

import importlib.util
import os
from pathlib import Path
import shutil
import subprocess
import sys

from packaging.requirements import Requirement
import pytest

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location(
    "axis_maintenance", ROOT / "script/_maintenance.py"
)
assert SPEC
assert SPEC.loader
maintenance = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(maintenance)


def git(root: Path, *args: str) -> str:
    """Run Git in a disposable repository."""
    return subprocess.run(  # noqa: S603
        ["git", *args],  # noqa: S607
        cwd=root,
        text=True,
        capture_output=True,
        check=True,
    ).stdout.strip()


@pytest.fixture
def repository(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    """Create a repository with one maintenance file."""
    git(tmp_path, "init", "-q")
    git(tmp_path, "config", "user.email", "test@example.invalid")
    git(tmp_path, "config", "user.name", "Test")
    (tmp_path / "pyproject.toml").write_text("original\n")
    git(tmp_path, "add", "pyproject.toml")
    git(tmp_path, "commit", "-qm", "initial")
    monkeypatch.setattr(maintenance, "ROOT", tmp_path)
    return tmp_path


def test_partial_staging_rejected(repository: Path) -> None:
    """Do not publish an index containing only part of a maintenance edit."""
    path = repository / "pyproject.toml"
    path.write_text("staged\n")
    git(repository, "add", path.name)
    staged = maintenance.require_staging()
    path.write_text("new update\n")
    with pytest.raises(SystemExit, match="partially staged"):
        maintenance.require_staging()
    assert maintenance.require_staging(staged) == staged
    git(repository, "add", path.name)
    path.write_text("another edit\n")
    with pytest.raises(SystemExit, match="partially staged"):
        maintenance.require_staging(staged)


@pytest.mark.parametrize(
    ("current", "selected"),
    [("example>=3", "2.9"), ("example==3", "2"), ("example>=3", "4rc1")],
)
def test_reject_unsafe_dependency_versions(current: str, selected: str) -> None:
    """Reject downgrades and prereleases before updating manifests."""
    with pytest.raises(ValueError, match=r"downgrade|Prerelease"):
        maintenance.updated_requirement(Requirement(current), selected)


def test_preserve_unchanged_dependency_constraint() -> None:
    """An unchanged release must not widen or rewrite an existing bound."""
    assert (
        maintenance.updated_requirement(Requirement("example>=3,<4"), "3")
        == "example<4,>=3"
    )


@pytest.mark.parametrize("selected", ["^2.9.9", "^4.0.0-rc.1"])
def test_reject_unsafe_frontend_versions(selected: str) -> None:
    """Frontend updates must not downgrade or introduce prereleases."""
    with pytest.raises(ValueError, match=r"downgrade|Prerelease"):
        maintenance.check_frontend_updates(
            {"dependencies": {"example": "^3.0.0"}},
            {"dependencies": {"example": selected}},
        )


def test_allow_unchanged_existing_frontend_prerelease() -> None:
    """Keep an already pinned prerelease until an eligible stable update exists."""
    package = {"dependencies": {"example": "3.0.0-ha.2"}}
    assert maintenance.check_frontend_updates(package, package) is None
    stable = {"dependencies": {"example": "3.0.0"}}
    assert maintenance.check_frontend_updates(package, stable) is None


def test_commit_hook_cannot_change_validated_content(
    repository: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A hook that stages its own edits must not cause an unvalidated push."""
    git(repository, "switch", "-c", "feature")
    (repository / "pyproject.toml").write_text("validated\n")
    hook = repository / ".git/hooks/pre-commit"
    hook.write_text(
        "#!/bin/sh\nprintf 'hook edit\\n' > pyproject.toml\ngit add pyproject.toml\n"
    )
    hook.chmod(0o755)
    real_run = subprocess.run

    def run(args: list[str], **kwargs: object) -> subprocess.CompletedProcess:
        if args == ["/bin/sh", "script/check.sh"]:
            return subprocess.CompletedProcess(args, 0)
        return real_run(args, **kwargs)

    monkeypatch.setattr(maintenance.subprocess, "run", run)
    with pytest.raises(SystemExit, match="Commit hooks changed validated"):
        maintenance.publish_pr("example/repo", "main", "feature", "", None, ["pnpm"])
    assert git(repository, "status", "--porcelain") == ""
    assert git(repository, "show", "HEAD:pyproject.toml") == "hook edit"


@pytest.fixture
def setup_checkout(tmp_path: Path) -> tuple[Path, dict[str, str], Path]:
    """Provide a fake uv and a checkout without accessing the network."""
    (tmp_path / "script").mkdir()
    shutil.copy2(ROOT / "script/setup.sh", tmp_path / "script/setup.sh")
    (tmp_path / "pyproject.toml").write_text('requires-python = ">=3.14.0"\n')
    bin_dir = tmp_path / "bin"
    bin_dir.mkdir()
    uv = bin_dir / "uv"
    uv.write_text(
        '#!/bin/sh\nprintf "%s\\n" "$*" >> "$UV_LOG"\n'
        'if [ "$1 $2" = "python find" ]; then printf "%s\\n" "$TEST_PYTHON"; fi\n'
    )
    uv.chmod(0o755)
    log = tmp_path / "uv.log"
    env = {
        **os.environ,
        "PATH": f"{bin_dir}{os.pathsep}{os.environ['PATH']}",
        "UV_LOG": str(log),
        "TEST_PYTHON": sys.executable,
    }
    return tmp_path, env, log


@pytest.mark.parametrize("kind", ["symlink", "malformed", "python-symlink"])
def test_setup_refuses_unsafe_environment(
    setup_checkout: tuple[Path, dict[str, str], Path], kind: str
) -> None:
    """Do not let uv replace malformed or symlinked directories."""
    root, env, log = setup_checkout
    if kind == "malformed":
        (root / ".venv").mkdir()
    else:
        (root / (".uv-python" if kind == "python-symlink" else ".venv")).symlink_to(
            root / "missing"
        )
    result = subprocess.run(
        ["/bin/bash", "script/setup.sh"],
        cwd=root,
        env=env,
        text=True,
        capture_output=True,
        check=False,
    )
    assert result.returncode != 0
    assert "move it aside" in result.stderr
    assert not log.exists()


def test_setup_uses_locked_inexact_local_python(
    setup_checkout: tuple[Path, dict[str, str], Path],
) -> None:
    """Setup selects a checkout-managed interpreter and preserves extras."""
    root, env, log = setup_checkout
    subprocess.run(["/bin/bash", "script/setup.sh"], cwd=root, env=env, check=True)
    commands = log.read_text()
    assert "python install --upgrade --no-bin 3.14" in commands
    assert "sync --locked --inexact" in commands
    assert "prek install" in commands


def test_setup_rejects_different_base(
    setup_checkout: tuple[Path, dict[str, str], Path],
) -> None:
    """An existing virtual environment must use the selected managed interpreter."""
    root, env, _ = setup_checkout
    subprocess.run(  # noqa: S603
        [sys.executable, "-m", "venv", "--without-pip", str(root / ".venv")], check=True
    )
    result = subprocess.run(
        ["/bin/bash", "script/setup.sh"],
        cwd=root,
        env=env,
        text=True,
        capture_output=True,
        check=False,
    )
    assert result.returncode != 0
    assert "different interpreter" in result.stderr
    assert (root / ".venv/pyvenv.cfg").is_file()
    assert not (root / "uv.log").exists()


def test_setup_rejects_malformed_venv_config(
    setup_checkout: tuple[Path, dict[str, str], Path],
) -> None:
    """A Python executable and config file alone do not prove a valid environment."""
    root, env, log = setup_checkout
    (root / ".venv/bin").mkdir(parents=True)
    (root / ".venv/bin/python").symlink_to(sys.executable)
    (root / ".venv/pyvenv.cfg").write_text("not a virtual environment\n")
    result = subprocess.run(
        ["/bin/bash", "script/setup.sh"],
        cwd=root,
        env=env,
        text=True,
        capture_output=True,
        check=False,
    )
    assert result.returncode != 0
    assert "malformed" in result.stderr
    assert not log.exists()
