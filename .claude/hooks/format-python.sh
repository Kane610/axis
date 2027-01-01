#!/bin/sh
# Format a Python file after Claude edits it, so the pre-commit Ruff hook does
# not rewrite it at commit time. Does nothing without the project environment.
input="$(cat)"
file="$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')"

case "$file" in
    *.py | *.pyi) ;;
    *) exit 0 ;;
esac

python="${CLAUDE_PROJECT_DIR:-.}/.venv/bin/python"
[ -x "$python" ] && [ -f "$file" ] || exit 0
"$python" -m ruff format --quiet "$file" >/dev/null 2>&1
exit 0
