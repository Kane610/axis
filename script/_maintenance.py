# /// script
# requires-python = ">=3.14"
# dependencies = ["packaging", "tomlkit"]
# ///
"""Implement dependency and release version updates for the shell entry points."""

import argparse
from datetime import UTC, datetime
import json
import os
from pathlib import Path
import re
import shlex
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from typing import Any

from packaging.requirements import Requirement
from packaging.specifiers import SpecifierSet
from packaging.utils import canonicalize_name
from packaging.version import Version
import tomlkit

ROOT = Path(__file__).resolve().parent.parent
APP_MANIFEST = Path("frontend/pyproject.toml")
PR_FILES = (
    "pyproject.toml",
    "frontend/pyproject.toml",
    "uv.lock",
    "frontend/web/package.json",
    "frontend/web/pnpm-lock.yaml",
    "frontend/app/web/static/app.js",
)
SUMMARY_PLACEHOLDER = '[One-sentence summary that leads with the purpose, e.g., "Adds new PTZ handler with PARAM_CGI_FALLBACK support"]'
NOTES_PLACEHOLDER = "[Context for reviewers: what to focus on, known limitations, decisions made, or why this approach was chosen. Note any change to the library's public API or per-event work and its cost, and list the documents updated]"


def command_output(*args: str) -> str:
    """Read command output while leaving failures and stderr visible."""
    return subprocess.run(  # noqa: S603
        list(args),
        cwd=ROOT,
        text=True,
        stdout=subprocess.PIPE,
        check=True,
    ).stdout.strip()


def require_open_pr(repository: str, base: str, branch: str, number: int) -> None:
    """Only update an open PR for this repository, branch, and target."""
    pr = json.loads(
        command_output(
            "gh",
            "pr",
            "view",
            str(number),
            "--repo",
            repository,
            "--json",
            "state,baseRefName,headRefName,isCrossRepository",
        )
    )
    if (
        pr["state"] != "OPEN"
        or pr["baseRefName"] != base
        or pr["headRefName"] != branch
        or pr["isCrossRepository"]
    ):
        sys.exit(
            "The PR is closed or targets another branch/repository; refusing to update it."
        )


def require_staging(expected: dict[str, str] | None = None) -> dict[str, str]:
    """Reject partial staging, except for untouched index entries from before an update."""
    staged = set(command_output("git", "diff", "--cached", "--name-only").splitlines())
    unstaged = set(command_output("git", "diff", "--name-only").splitlines())
    entries = {
        path: command_output("git", "rev-parse", f":{path}")
        for path in staged & set(PR_FILES)
    }
    for path in staged & unstaged & set(PR_FILES):
        if expected is None or entries[path] != expected.get(path):
            sys.exit(f"Resolve partially staged changes in {path} before publishing.")
    return entries


def prepare_pr(*, version: str | None = None) -> tuple[str, str, str, str, int | None]:
    """Create a dependency branch or reuse the current branch's open PR."""
    operation = "bump_version.sh" if version else "--pr"
    if not shutil.which("git") or not shutil.which("gh"):
        sys.exit(f"{operation} requires git and the authenticated GitHub CLI (gh).")
    require_staging()
    if command_output("git", "status", "--porcelain"):
        if version:
            sys.exit(
                f"{operation} requires a clean worktree. Commit or set aside your changes first."
            )
        unexpected = changed_files() - set(PR_FILES)
        if unexpected:
            sys.exit(
                f"--pr found unrelated changes: {', '.join(sorted(unexpected))}. "
                "Commit or set aside those changes first."
            )
        sys.stdout.write(
            "Pending dependency changes will be refreshed, validated, and included in the PR.\n"
        )
    template_path = ROOT / ".github/pull_request_template.md"
    if not template_path.is_file():
        sys.exit("The repository PR template is missing; no changes were made.")
    template = template_path.read_text()
    if SUMMARY_PLACEHOLDER not in template or NOTES_PLACEHOLDER not in template:
        sys.exit("The PR template changed. Update this script before using --pr.")
    command_output("gh", "auth", "status")
    repository = json.loads(
        command_output(
            "gh",
            "repo",
            "view",
            command_output("git", "remote", "get-url", "origin"),
            "--json",
            "nameWithOwner,defaultBranchRef",
        )
    )
    base = repository["defaultBranchRef"]["name"]
    branch = command_output("git", "branch", "--show-current")
    if not branch:
        sys.exit(
            "Check out a branch before running --pr; detached HEAD is not supported."
        )
    if branch == "master" and branch != base:
        sys.exit("Refusing to publish from master when it is not the default branch.")
    command_output("git", "fetch", "origin", base)
    base_head = command_output("git", "rev-parse", f"origin/{base}")
    if branch != base:
        if version:
            sys.exit(f"Run {operation} from {base} to start a new release PR.")
        if command_output("git", "merge-base", base_head, "HEAD") != base_head:
            sys.exit(f"Your branch must include origin/{base} at its latest commit.")
        prs = json.loads(
            command_output(
                "gh",
                "pr",
                "list",
                "--repo",
                repository["nameWithOwner"],
                "--head",
                branch,
                "--base",
                base,
                "--state",
                "open",
                "--limit",
                "2",
                "--json",
                "number",
            )
        )
        if len(prs) != 1:
            sys.exit(
                f"Use a branch with one open PR targeting {base}, or run --pr on {base} to create a new dependency PR."
            )
        number = prs[0]["number"]
        require_open_pr(repository["nameWithOwner"], base, branch, number)
        command_output("git", "fetch", "origin", branch)
        remote_head = command_output("git", "rev-parse", f"origin/{branch}")
        if command_output("git", "merge-base", remote_head, "HEAD") != remote_head:
            sys.exit(
                f"Your branch must include origin/{branch} before updating its PR."
            )
        sys.stdout.write(
            f"Updating PR #{number} on {branch}; existing feature commits and local commits will be retained and pushed.\n"
        )
        return repository["nameWithOwner"], base, branch, template, number
    if command_output("git", "rev-parse", "HEAD") != base_head:
        sys.exit(f"Update your local {base} to origin/{base} before running --pr.")
    branch = (
        f"release/bump-{version}"
        if version
        else f"dependencies/bump-{datetime.now(UTC):%Y%m%d-%H%M%S}"
    )
    if command_output("git", "ls-remote", "--heads", "origin", f"refs/heads/{branch}"):
        sys.exit(f"Remote branch {branch} already exists; refusing to overwrite it.")
    sys.stdout.write(
        f"Creating {branch} from {base}; only validated changes will be published.\n"
    )
    command_output("git", "switch", "-c", branch)
    return repository["nameWithOwner"], base, branch, template, None


def changed_files(*, include_index_only: bool = True) -> set[str]:
    """List working-tree changes, optionally including index-only edits for safety checks."""
    files = set(
        command_output("git", "diff", "--name-only", "HEAD").splitlines()
    ) | set(
        command_output("git", "ls-files", "--others", "--exclude-standard").splitlines()
    )
    if include_index_only:
        files.update(
            command_output("git", "diff", "--cached", "--name-only").splitlines()
        )
    return files


def require_pr_branch(branch: str, base: str) -> None:
    """Refuse to commit or push if the active branch changed or is the default branch."""
    if (
        branch in {"master", base}
        or command_output("git", "branch", "--show-current") != branch
    ):
        sys.exit("The active branch changed; refusing to commit or push.")


def publish_pr(
    repository: str,
    base: str,
    branch: str,
    template: str,
    existing_pr: int | None,
    pnpm: list[str],
    *,
    version: str | None = None,
    staged: dict[str, str] | None = None,
) -> None:
    """Run all checks before committing, pushing, and creating or updating a PR."""
    allowed_files = PR_FILES
    required_files = PR_FILES[:4]
    title = (
        f"Bump version to {version} and update dependencies"
        if version
        else "Bump Python and frontend dependencies"
    )
    change = "Version and dependency" if version else "Dependency-only"
    pending_push = existing_pr is not None and command_output(
        "git", "rev-parse", "HEAD"
    ) != command_output("git", "rev-parse", f"origin/{branch}")
    files = changed_files()
    require_staging(staged)
    if files - set(allowed_files):
        sys.exit(
            f"Unexpected changes; review them before publishing: {', '.join(sorted(files - set(allowed_files)))}"
        )
    files = changed_files(include_index_only=False)
    if not files.intersection(required_files) and not pending_push:
        sys.stdout.write("No manifest changes; no commit, push, or PR created.\n")
        return
    with TemporaryDirectory(prefix="axis-dependency-pr-") as temporary:
        before = {
            path: (ROOT / path).read_bytes() if (ROOT / path).is_file() else None
            for path in allowed_files
        }
        head = command_output("git", "rev-parse", "HEAD")
        env = os.environ.copy()
        if pnpm[0] != "pnpm":
            wrapper = Path(temporary) / "pnpm"
            wrapper.write_text(f'#!/bin/sh\nexec {shlex.join(pnpm)} "$@"\n')
            wrapper.chmod(0o755)
            env["PATH"] = f"{temporary}{os.pathsep}{env.get('PATH', '')}"
        subprocess.run(
            ["/bin/sh", "script/check.sh"],
            cwd=ROOT,
            env=env,
            check=True,
        )
        files = changed_files()
        require_staging(staged)
        if command_output("git", "rev-parse", "HEAD") != head or any(
            ((ROOT / path).read_bytes() if (ROOT / path).is_file() else None) != content
            for path, content in before.items()
        ):
            sys.exit("Validated files or HEAD changed during checks; review and retry.")
        if files - set(allowed_files):
            sys.exit("Checks left unrelated changes. Review them before publishing.")
        files = changed_files(include_index_only=False)
        if not files.intersection(required_files) and not pending_push:
            sys.stdout.write(
                "No manifest changes remain after checks; no PR created.\n"
            )
            return
        require_pr_branch(branch, base)
        if existing_pr is not None:
            require_open_pr(repository, base, branch, existing_pr)
        if files and changed_files() - files:
            sys.exit(
                "Some staged edits are not represented in the validated working files. "
                "Resolve them before publishing."
            )
        if files:
            sys.stdout.write(
                f"Checks passed. Committing {', '.join(sorted(files))} before pushing {branch}.\n"
            )
            command_output("git", "add", "--", *sorted(files))
            subprocess.run(  # noqa: S603
                [  # noqa: S607
                    "git",
                    "commit",
                    "-m",
                    title,
                    "-m",
                    "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>",
                ],
                cwd=ROOT,
                check=True,
            )
            if command_output("git", "status", "--porcelain"):
                sys.exit(
                    "Commit hooks left changes. Review them before pushing or opening a PR."
                )
            committed = set(
                command_output(
                    "git", "diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD"
                ).splitlines()
            )
            if committed != files:
                sys.exit(
                    "Commit hooks changed the committed file list; refusing to push."
                )
            for path in files:
                content = before[path]
                actual = subprocess.run(  # noqa: S603
                    ["git", "show", f"HEAD:{path}"],  # noqa: S607
                    cwd=ROOT,
                    stdout=subprocess.PIPE,
                    check=True,
                ).stdout
                if actual != content:
                    sys.exit(
                        f"Commit hooks changed validated {path}; refusing to push."
                    )
        sys.stdout.write(
            f"Checks passed. Pushing {branch} and publishing the PR update.\n"
        )
        require_pr_branch(branch, base)
        if existing_pr is not None:
            require_open_pr(repository, base, branch, existing_pr)
        command_output("git", "fetch", "origin", base)
        base_head = command_output("git", "rev-parse", f"origin/{base}")
        if command_output("git", "merge-base", base_head, "HEAD") != base_head:
            sys.exit(f"Your branch must include the latest origin/{base}.")
        if existing_pr is not None:
            command_output("git", "fetch", "origin", branch)
            remote_head = command_output("git", "rev-parse", f"origin/{branch}")
            if command_output("git", "merge-base", remote_head, "HEAD") != remote_head:
                sys.exit(f"Your branch must include the latest origin/{branch}.")
        lease = (
            []
            if existing_pr is not None
            else [f"--force-with-lease=refs/heads/{branch}:"]
        )
        subprocess.run(  # noqa: S603
            ["git", "push", "--set-upstream", *lease, "origin", branch],  # noqa: S607
            cwd=ROOT,
            check=True,
        )
        checks = [
            line
            for line in (ROOT / "script/_run_checks.sh").read_text().splitlines()
            if line.startswith(("uv ", "pnpm "))
        ]
        evidence = "\n".join(f"- `{command}` - passed." for command in checks)
        body_path = Path(temporary) / "body.md"
        if existing_pr is not None:
            body_path.write_text(
                f"Dependency maintenance checks passed for `{command_output('git', 'rev-parse', 'HEAD')}`; PR branch updated.\n\n"
                f"`sh script/check.sh` - passed.\n\n{evidence}\n"
            )
            subprocess.run(  # noqa: S603
                [  # noqa: S607
                    "gh",
                    "pr",
                    "comment",
                    str(existing_pr),
                    "--repo",
                    repository,
                    "--body-file",
                    str(body_path),
                ],
                cwd=ROOT,
                check=True,
            )
            return
        body = template.replace(
            SUMMARY_PLACEHOLDER,
            (
                f"Bump the axis release version to {version} and update Python and frontend dependencies to the latest eligible stable releases."
                if version
                else "Bump Python and frontend dependencies to the latest eligible stable releases."
            ),
        )
        body = body.replace("Closes #[issue number] (if applicable)", "None.")
        notes = (
            "Version and dependency updates; review major-version compatibility and the generated frontend bundle. GitHub release creation and PyPI publication remain separate."
            if version
            else "Dependency-only update; review major-version compatibility and the generated frontend bundle."
        )
        body = body.replace(
            NOTES_PLACEHOLDER,
            f"{notes}\n\n`sh script/check.sh` - passed.\n\n{evidence}",
        )
        for item in (
            "`uv run ruff check .` passes",
            "`uv run ruff format --check .` passes",
            "`uv run mypy axis frontend/app script` passes",
            "`uv run pytest` passes (100% coverage)",
            "Commit hooks modified files? If so, re-staged and re-ran checks",
            "No unrelated code/formatting changes",
            "`pnpm lint` and `pnpm format:check` pass",
            "`pnpm test` (Vitest) passes",
            "`pnpm build` passes and the rebuilt bundle is committed",
            "`pnpm test:e2e` (Playwright) passes",
        ):
            body = body.replace(f"- [ ] {item}", f"- [x] {item}")
        body = body.replace(
            "- [ ] New tests added for new code (100% coverage for new code)",
            f"- [ ] New tests added for new code (100% coverage for new code) - not applicable; {change.lower()} changes.",
        )
        body_path.write_text(body)
        subprocess.run(  # noqa: S603
            [  # noqa: S607
                "gh",
                "pr",
                "create",
                "--repo",
                repository,
                "--base",
                base,
                "--head",
                branch,
                "--title",
                title,
                "--body-file",
                str(body_path),
            ],
            cwd=ROOT,
            check=True,
        )


def _arrays(document: tomlkit.TOMLDocument) -> list[Any]:
    """Return the requirement lists of one manifest that the bump updates."""
    project = document["project"]
    return [
        document["build-system"]["requires"],
        project["dependencies"],
        *project.get("optional-dependencies", {}).values(),
        *document.get("dependency-groups", {}).values(),
    ]


def _members(document: tomlkit.TOMLDocument) -> set[str]:
    """Return the workspace projects a manifest depends on, which have no PyPI version."""
    sources = document.get("tool", {}).get("uv", {}).get("sources", {})
    return {
        canonicalize_name(name)
        for name, source in sources.items()
        if isinstance(source, dict) and source.get("workspace")
    }


def updated_requirement(requirement: Requirement, version: str) -> str:
    """Keep exact pins and advance minimum bounds and existing major caps."""
    name = requirement.name
    if requirement.extras:
        name += f"[{','.join(sorted(requirement.extras))}]"
    operators = {specifier.operator for specifier in requirement.specifier}
    if not (
        operators == {"=="}
        or (operators <= {">", ">=", "<"} and operators & {">", ">="})
    ):
        msg = f"Unsupported version constraint: {requirement}. Update it manually."
        raise ValueError(msg)
    selected = Version(version)
    lower = [
        Version(specifier.version)
        for specifier in requirement.specifier
        if specifier.operator in {"==", ">", ">="}
    ]
    if selected.is_prerelease or selected.is_devrelease:
        msg = f"Prerelease dependency: {requirement.name} {version}"
        raise ValueError(msg)
    if not lower or selected < max(lower):
        msg = f"Dependency resolution would downgrade {requirement}"
        raise ValueError(msg)
    if selected == max(lower):
        if selected in requirement.specifier:
            return str(requirement)
        msg = f"Resolved version does not satisfy {requirement}"
        raise ValueError(msg)
    if operators == {"=="}:
        bounds = f"=={version}"
    elif operators <= {">", ">=", "<"}:
        bounds = f">={version}"
        if "<" in operators:
            bounds += f",<{Version(version).major + 1}"
    else:
        msg = f"Unsupported version constraint: {requirement}. Update it manually."
        raise ValueError(msg)
    marker = f"; {requirement.marker}" if requirement.marker else ""
    return f"{name}{bounds}{marker}"


def check_frontend_updates(before: dict[str, Any], after: dict[str, Any]) -> None:
    """Reject changed direct frontend requirements that downgrade or select prereleases."""
    for group in (
        "dependencies",
        "devDependencies",
        "optionalDependencies",
        "peerDependencies",
    ):
        old = before.get(group, {})
        new = after.get(group, {})
        if old.keys() != new.keys():
            msg = f"Frontend {group} changed its dependency inventory; review manually."
            raise ValueError(msg)
        for name, previous in old.items():
            selected = new[name]
            if selected == previous:
                continue
            pattern = r"^(?:\^|~|>=)?\s*(\d+)\.(\d+)\.(\d+)(-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$"
            old_match = re.fullmatch(pattern, previous)
            new_match = re.fullmatch(pattern, selected)
            if old_match is None or new_match is None:
                msg = f"Unsupported frontend version change for {name}: {previous} to {selected}."
                raise ValueError(msg)
            if new_match[4]:
                msg = f"Prerelease frontend dependency: {name} {selected}."
                raise ValueError(msg)
            if tuple(map(int, new_match.group(1, 2, 3))) < tuple(
                map(int, old_match.group(1, 2, 3))
            ):
                msg = f"Frontend dependency downgrade: {name} {previous} to {selected}."
                raise ValueError(msg)


def main(
    *,
    create_pr: bool = False,
    bump_version: bool = False,
    requested_version: int | None = None,
) -> None:
    """Update dependencies and optionally bump the integer release version in the same PR."""
    uv = shutil.which("uv")
    if not uv:
        sys.exit("uv is required. Run ./script/setup.sh first.")
    frontend = ROOT / "frontend" / "web"
    package = json.loads((frontend / "package.json").read_text())
    expected = package["packageManager"].removeprefix("pnpm@").split("+")[0]
    pnpm = (
        ["pnpm"]
        if shutil.which("pnpm")
        else [
            "npm",
            "exec",
            "--yes",
            f"--package=pnpm@{expected}",
            "--",
            "pnpm",
        ]
    )
    if not shutil.which(pnpm[0]):
        sys.exit(
            "Install Node.js with npm, or the pnpm version pinned in frontend/web/package.json."
        )
    if pnpm[0] == "npm":
        sys.stdout.write(
            f"pnpm is not on PATH; npm will run the pinned pnpm {expected}.\n"
        )
    actual = subprocess.run(  # noqa: S603
        [*pnpm, "--version"],
        cwd=frontend,
        text=True,
        stdout=subprocess.PIPE,
        check=True,
    ).stdout.strip()
    if actual != expected:
        sys.exit(f"Expected pnpm {expected}, found {actual}. Use the pinned version.")

    path = ROOT / "pyproject.toml"
    document = tomlkit.parse(path.read_text())
    project = document["project"]
    version: str | None = None
    if bump_version:
        current = project.get("version")
        if (
            not isinstance(current, str)
            or not current.isascii()
            or not current.isdecimal()
        ):
            sys.exit("Expected an integer release version; no changes were made.")
        target = int(current) + 1 if requested_version is None else requested_version
        if target <= int(current):
            sys.exit(f"Requested version must be greater than {current}.")
        version = str(target)
    floors = [
        specifier.version
        for specifier in SpecifierSet(project["requires-python"])
        if specifier.operator == ">="
    ]
    if len(floors) != 1:
        sys.exit("Expected one >= Python minimum in requires-python.")
    manifests = [(path, document)]
    if (app_path := ROOT / APP_MANIFEST).is_file():
        manifests.append((app_path, tomlkit.parse(app_path.read_text())))
    arrays = [array for _path, manifest in manifests for array in _arrays(manifest)]
    members = {member for _path, manifest in manifests for member in _members(manifest)}
    requirements = [
        requirement
        for array in arrays
        for value in array
        if isinstance(value, str)
        and canonicalize_name((requirement := Requirement(value)).name) not in members
    ]
    if any(requirement.url for requirement in requirements):
        sys.exit(
            "Source/URL dependencies need manual upgrades; no manifests were changed."
        )
    pr = prepare_pr(version=version) if create_pr or bump_version else None
    staged = require_staging() if pr else None
    names = sorted(
        {canonicalize_name(requirement.name) for requirement in requirements}
    )
    with TemporaryDirectory(prefix="axis-dependency-bump-") as temporary:
        source = Path(temporary) / "requirements.in"
        resolved = Path(temporary) / "requirements.txt"
        source.write_text("\n".join(names) + "\n")
        subprocess.run(  # noqa: S603
            [
                uv,
                "pip",
                "compile",
                str(source),
                "--upgrade",
                "--prerelease",
                "disallow",
                "--no-deps",
                "--python-version",
                floors[0],
                "--no-header",
                "--no-annotate",
                "--output-file",
                str(resolved),
            ],
            cwd=ROOT,
            check=True,
        )
        versions = {}
        for line in resolved.read_text().splitlines():
            if not line.strip() or line.startswith("#"):
                continue
            requirement = Requirement(line)
            (specifier,) = requirement.specifier
            if specifier.operator != "==" or Version(specifier.version).is_prerelease:
                msg = f"Expected a stable exact version, found {line}."
                raise ValueError(msg)
            versions[canonicalize_name(requirement.name)] = specifier.version
    replacements = {
        str(requirement): updated_requirement(
            requirement, versions[canonicalize_name(requirement.name)]
        )
        for requirement in requirements
    }
    for array in arrays:
        for index, value in enumerate(array):
            if isinstance(value, str):
                normalized = str(Requirement(value))
                replacement = replacements.get(normalized, normalized)
                if replacement != normalized:
                    array[index] = replacement
    for manifest_path, manifest in manifests:
        manifest_path.write_text(tomlkit.dumps(manifest))
    if version:
        subprocess.run(  # noqa: S603
            [uv, "version", version, "--frozen", "--project", str(ROOT)],
            cwd=ROOT,
            check=True,
        )
        if tomlkit.parse(path.read_text())["project"].get("version") != version:
            sys.exit("The requested version was not written; refusing to publish.")

    project_options = ["--project", str(ROOT)] if version else []
    subprocess.run(  # noqa: S603
        [uv, "lock", "--upgrade", *project_options], cwd=ROOT, check=True
    )
    subprocess.run(  # noqa: S603
        [uv, "sync", "--locked", "--inexact", "--all-extras", *project_options],
        cwd=ROOT,
        check=True,
    )
    frontend_names = sorted(
        {
            name
            for group in (
                "dependencies",
                "devDependencies",
                "optionalDependencies",
                "peerDependencies",
            )
            for name in package.get(group, {})
        }
    )
    subprocess.run(  # noqa: S603
        [*pnpm, "update", "--latest", "--lockfile-only", "--peer", *frontend_names],
        cwd=frontend,
        check=True,
    )
    check_frontend_updates(package, json.loads((frontend / "package.json").read_text()))
    subprocess.run([*pnpm, "install", "--frozen-lockfile"], cwd=frontend, check=True)  # noqa: S603
    subprocess.run([*pnpm, "build"], cwd=frontend, check=True)  # noqa: S603
    if pr:
        publish_pr(*pr, pnpm, version=version, staged=staged)
    else:
        sys.stdout.write(
            "Dependencies updated and frontend rebuilt. Review the diff and run sh script/check.sh before committing.\n"
        )


if __name__ == "__main__":
    version_mode = "--bump-version" in sys.argv[1:]
    parser = argparse.ArgumentParser(
        prog="bump_version.sh" if version_mode else "bump_dependencies.sh",
        description=(
            "Update dependencies, bump the integer release version, and open a validated GitHub PR."
            if version_mode
            else "Update Python and frontend dependencies to stable releases."
        ),
    )
    parser.add_argument(
        "--bump-version",
        action="store_true",
        help=argparse.SUPPRESS,
    )
    if version_mode:
        parser.add_argument(
            "version", nargs="?", type=int, help="Higher integer release version."
        )
    if not version_mode:
        parser.add_argument(
            "--pr",
            action="store_true",
            help="Validate and publish dependency updates in a new or existing GitHub PR.",
        )
    args = parser.parse_args()
    main(
        create_pr=not version_mode and args.pr,
        bump_version=args.bump_version,
        requested_version=args.version if version_mode else None,
    )
