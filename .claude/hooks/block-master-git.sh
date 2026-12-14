#!/bin/sh
# Stop Claude from committing on master or pushing to it. All changes go
# through a feature branch and pull request (see CONTRIBUTING.md).
#
# Only commands that start a shell segment are checked (start of a line, or
# after ;, &, | or a parenthesis), so text that merely mentions git push or
# git commit, such as a PR description, is not blocked.
input="$(cat)"
command="$(printf '%s' "$input" | jq -r '.tool_input.command // empty')"

start='(^|[;&|(])[[:space:]]*'
git_cmd="${start}git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+"

if printf '%s\n' "$command" | grep -Eq "${git_cmd}push\\b[^;&|]*\\bmaster\\b"; then
    echo "Blocked: pushing to master. Push the feature branch and open a pull request instead." >&2
    exit 2
fi

printf '%s\n' "$command" | grep -Eq "${git_cmd}(commit|push)\\b" || exit 0

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
if [ "$(git rev-parse --abbrev-ref HEAD 2>/dev/null)" = "master" ]; then
    echo "Blocked: the current branch is master. Create a feature branch first; changes reach master only through a pull request." >&2
    exit 2
fi
exit 0
