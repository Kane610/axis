#!/bin/sh
# Stop Claude from committing on master or pushing to it. All changes go
# through a feature branch and pull request (see CONTRIBUTING.md).
input="$(cat)"
command="$(printf '%s' "$input" | jq -r '.tool_input.command // empty')"

case "$command" in
    *"git commit"* | *"git push"*) ;;
    *) exit 0 ;;
esac

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null)"

if [ "$branch" = "master" ]; then
    echo "Blocked: the current branch is master. Create a feature branch first; changes reach master only through a pull request." >&2
    exit 2
fi

case "$command" in
    *"git push"*master*)
        echo "Blocked: pushing to master. Push the feature branch and open a pull request instead." >&2
        exit 2
        ;;
esac
exit 0
