"""Test that the library, shared application code, and presentation stay separate."""

import ast
from importlib.util import resolve_name
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "frontend" / "app"
TERMINAL = ("click", "prompt_toolkit")
PRESENTATION = ("app.cli", "app.web", *TERMINAL)


def _dependencies(source: str, package: str) -> set[str]:
    dependencies: set[str] = set()
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            dependencies.update(alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom):
            module = node.module or ""
            if node.level:
                module = resolve_name("." * node.level + module, package)
            dependencies.add(module)
            dependencies.update(f"{module}.{alias.name}" for alias in node.names)
    return dependencies


def _forbidden(source: str, package: str, prefixes: tuple[str, ...]) -> set[str]:
    return {
        dependency
        for dependency in _dependencies(source, package)
        if any(
            dependency == prefix or dependency.startswith(prefix + ".")
            for prefix in prefixes
        )
    }


def _package(path: Path, root: Path) -> str:
    return ".".join(path.relative_to(root).parts[:-1])


def _violations(
    paths: list[Path], root: Path, prefixes: tuple[str, ...]
) -> dict[str, set[str]]:
    violations: dict[str, set[str]] = {}
    for path in paths:
        forbidden = _forbidden(path.read_text(), _package(path, root), prefixes)
        if forbidden:
            violations[str(path.relative_to(ROOT))] = forbidden
    return violations


def test_library_does_not_depend_on_the_app() -> None:
    """Home Assistant installs the library without the app or terminal packages."""
    paths = sorted((ROOT / "axis").rglob("*.py"))
    assert paths
    assert not _violations(paths, ROOT, ("app", *TERMINAL))


def test_shared_application_code_does_not_depend_on_presentation() -> None:
    """The CLI and web client share application code that has no UI of its own."""
    paths = sorted((APP / "application").rglob("*.py"))
    assert paths
    assert not _violations(paths, APP.parent, PRESENTATION)


def test_web_does_not_depend_on_cli() -> None:
    """Web presentation uses shared application code rather than terminal code."""
    paths = sorted((APP / "web").rglob("*.py"))
    assert paths
    assert not _violations(paths, APP.parent, ("app.cli", *TERMINAL))


def test_boundaries_detect_relative_and_nested_imports() -> None:
    """Moving an import into a function or type-checking block cannot bypass policy."""
    source = """
from .. import cli
from app import web
if TYPE_CHECKING:
    from click import Context
def helper():
    import prompt_toolkit.completion
"""
    forbidden = _forbidden(source, "app.application", PRESENTATION)
    assert {
        "app.cli",
        "app.web",
        "click",
        "prompt_toolkit.completion",
    } <= forbidden
    assert not _forbidden(
        "from axis.models.configuration import Configuration",
        "app.application",
        PRESENTATION,
    )
    assert _forbidden("import app.application", "axis.models", ("app",)) == {
        "app.application"
    }


def test_test_files_do_not_import_each_other() -> None:
    """Shared test data lives outside test files, so each one can change alone."""
    tests = ROOT / "tests"
    offenders = [
        f"{path.relative_to(ROOT)}: {name}"
        for path in tests.rglob("*.py")
        for name in _dependencies(
            path.read_text(), ".".join(path.relative_to(ROOT).parent.parts)
        )
        if name.startswith("tests.") and ".test_" in name
    ]
    assert offenders == []
