#!/bin/sh
# Prepare a fresh Claude Code cloud session: install the Python environment and
# frontend dependencies so checks can run straight away. Local sessions are
# left alone.
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

if [ ! -x .venv/bin/python ]; then
    ./script/setup.sh >&2 || echo "script/setup.sh failed; run it manually." >&2
fi

if command -v pnpm >/dev/null 2>&1 && [ ! -d app/frontend/node_modules ]; then
    (cd app/frontend && pnpm install --frozen-lockfile) >&2 || echo "pnpm install failed in app/frontend/." >&2
fi
exit 0
