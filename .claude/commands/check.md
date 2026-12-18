---
description: Run the checks CI runs and summarize what failed
argument-hint: "[quick | full]"
---

Run the repository checks and report the results. Mode: `$ARGUMENTS`
(default `quick`).

**quick**: check only what the current branch changed compared with `master`
(`git diff --name-only master...HEAD` plus uncommitted changes):
- Python files changed: `uv run ruff check .`, `uv run ruff format --check .`,
  `uv run mypy axis frontend/app script`, and `uv run pytest <nearest test modules> --no-cov`.
- Files under `frontend/web/` changed: from `frontend/web/`, `pnpm lint`, `pnpm format:check`,
  `pnpm test`, and `pnpm build`, then `git diff --stat -- frontend/app/web/static/`
  to show whether the committed bundle is stale.
- Nothing relevant changed: say so and stop.

**full**: run `sh script/check.sh`. It covers everything CI runs, including
the 100% coverage gate and the rebuilt frontend bundle.

Report:
1. One line per command: passed or failed.
2. For each failure: the file and line, the error, and the likely cause.
   Separate failures the branch caused from ones that already happen on
   `master`.
3. The fix you suggest. Do not change files unless asked.
