## What does this PR do?

[One-sentence summary that leads with the purpose, e.g., "Adds new PTZ handler with PARAM_CGI_FALLBACK support"]

## Architecture Layer(s)

Device library (`axis/`):

- [ ] Models (`axis/models/`)
- [ ] Interfaces (`axis/interfaces/`)
- [ ] Orchestration (`axis/device.py`, `axis/interfaces/vapix.py`)

App (`frontend/`):

- [ ] Shared application code (`frontend/app/application/`)
- [ ] CLI (`frontend/app/cli/`)
- [ ] Web server (`frontend/app/web/`)
- [ ] Web client (`frontend/web/`)

Other:

- [ ] Tests
- [ ] Repository tooling and guidance (`script/`, `.github/`, `.claude/`)

## Type of Change

- [ ] New feature
- [ ] Bug fix (minimal, targeted)
- [ ] Refactor (no behavior change)
- [ ] Documentation

## Related Issues

Closes #[issue number] (if applicable)

## Verification Checklist

- [ ] `uv run ruff check .` passes
- [ ] `uv run ruff format --check .` passes
- [ ] `uv run mypy axis frontend/app script` passes
- [ ] `uv run pytest` passes (100% coverage)
- [ ] New tests added for new code (100% coverage for new code)
- [ ] Commit hooks modified files? If so, re-staged and re-ran checks
- [ ] No unrelated code/formatting changes
- [ ] Documentation updated where the change adds or changes a rule, pattern, or API (see "Documentation Kept In Step" in `.github/copilot-instructions.md`)
- [ ] Library changes follow its conventions: enum `_missing_` fallback, input normalization, XML parsing guards

Web client changes (`frontend/web/`), run from `frontend/web/`:

- [ ] `pnpm lint` and `pnpm format:check` pass
- [ ] `pnpm test` (Vitest) passes
- [ ] `pnpm build` passes and the rebuilt bundle is committed
- [ ] `pnpm test:e2e` (Playwright) passes

Leave a box unticked when its check did not run or does not apply, and say why.

## Notes for Reviewers

[Context for reviewers: what to focus on, known limitations, decisions made, or why this approach was chosen. Note any change to the library's public API or per-event work and its cost, and list the documents updated]
