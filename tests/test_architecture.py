"""Test that library, service, and CLI imports stay separate."""

import ast
from importlib.util import resolve_name
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PRESENTATION = (
    "axis.cli",
    "axis.gui",
    "axis.web",
    "axis.__main__",
    "click",
    "prompt_toolkit",
)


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


def test_library_and_application_dependency_direction() -> None:
    """Keep the library independent of CLI imports and services independent of UI code."""
    violations: dict[str, set[str]] = {}
    for path in (ROOT / "axis").rglob("*.py"):
        relative = path.relative_to(ROOT)
        if relative.parts[1] in {"cli", "web"} or relative == Path("axis/__main__.py"):
            continue
        application = relative.parts[1] == "application"
        prefixes = PRESENTATION if application else (*PRESENTATION, "axis.application")
        package = ".".join(relative.parts[:-1])
        forbidden = _forbidden(path.read_text(), package, prefixes)
        if forbidden:
            violations[str(relative)] = forbidden
    assert not violations, violations


def test_boundaries_detect_relative_and_nested_imports() -> None:
    """Moving an import into a function or type-checking block cannot bypass policy."""
    source = """
from .. import cli
from axis import application
if TYPE_CHECKING:
    from click import Context
def helper():
    import prompt_toolkit.completion
"""
    forbidden = _forbidden(source, "axis.models", (*PRESENTATION, "axis.application"))
    assert {
        "axis.cli",
        "axis.application",
        "click",
        "prompt_toolkit.completion",
    } <= forbidden
    assert not _forbidden(
        "from axis.models.configuration import Configuration",
        "axis.application",
        PRESENTATION,
    )


def test_web_does_not_depend_on_cli() -> None:
    """Web presentation uses shared services rather than terminal code."""
    for path in (ROOT / "axis" / "web").rglob("*.py"):
        package = ".".join(path.relative_to(ROOT).parts[:-1])
        assert not _forbidden(
            path.read_text(), package, ("axis.cli", "click", "prompt_toolkit")
        )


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
