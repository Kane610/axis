#!/bin/sh
# Run the pre-commit hooks (prek) on the whole repository before Claude pushes,
# and block the push when any hook fails or changes files. Commits made without
# installed git hooks would otherwise reach CI unchecked.
input="$(cat)"
command="$(printf '%s' "$input" | jq -r '.tool_input.command // empty')"

# Only real push commands, not text that mentions one (see block-master-git.sh).
start='(^|[;&|(])[[:space:]]*'
printf '%s\n' "$command" \
    | grep -Eq "${start}git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+push\\b" \
    || exit 0

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
prek=.venv/bin/prek
if [ ! -x "$prek" ]; then
    echo "Blocked: prek is not installed, so the pre-commit hooks cannot run before this push. Run ./script/setup.sh first." >&2
    exit 2
fi

if ! output="$("$prek" run --all-files 2>&1)"; then
    printf '%s\n' "$output" | tail -n 60 >&2
    echo "Blocked: the pre-commit hooks failed or changed files. Fix the failures, commit any changes the hooks made, and push again." >&2
    exit 2
fi
exit 0
