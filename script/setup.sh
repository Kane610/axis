#!/usr/bin/env bash
# Setup the repository.

# Stop on errors
set -euo pipefail

cd "$(dirname "$0")/.."

REQUIRED_PYTHON="$(
    grep -E '^requires-python[[:space:]]*=' pyproject.toml | head -n1 | grep -Eo '[0-9]+\.[0-9]+' | head -n1
)"

if [ -z "$REQUIRED_PYTHON" ]; then
    echo "Could not derive requires-python from pyproject.toml"
    exit 1
fi

UV_BIN=""
if command -v uv >/dev/null 2>&1; then
    UV_BIN="$(command -v uv)"
elif [ -x "$PWD/.venv/bin/uv" ]; then
    UV_BIN="$PWD/.venv/bin/uv"
else
    echo "uv not found, installing..."
    if command -v curl >/dev/null 2>&1; then
        curl -LsSf https://astral.sh/uv/install.sh | sh
    elif command -v wget >/dev/null 2>&1; then
        wget -qO- https://astral.sh/uv/install.sh | sh
    else
        echo "Could not install uv automatically (curl/wget missing)."
        exit 1
    fi

    if [ -x "$HOME/.local/bin/uv" ]; then
        UV_BIN="$HOME/.local/bin/uv"
    else
        echo "uv installation completed, but uv executable was not found."
        exit 1
    fi
fi

export UV_PYTHON_INSTALL_DIR="$PWD/.uv-python"
export UV_PROJECT_ENVIRONMENT="$PWD/.venv"
if [ -L "$UV_PYTHON_INSTALL_DIR" ] || { [ -e "$UV_PYTHON_INSTALL_DIR" ] && [ ! -d "$UV_PYTHON_INSTALL_DIR" ]; }; then
    echo "Existing .uv-python is not a regular directory; move it aside manually before retrying." >&2
    exit 1
fi
if [ -L "$UV_PROJECT_ENVIRONMENT" ] || { [ -e "$UV_PROJECT_ENVIRONMENT" ] && { [ ! -d "$UV_PROJECT_ENVIRONMENT" ] || [ ! -f "$UV_PROJECT_ENVIRONMENT/pyvenv.cfg" ] || [ ! -x "$UV_PROJECT_ENVIRONMENT/bin/python" ]; }; }; then
    echo "Existing .venv is not a regular virtual environment; move it aside manually before retrying." >&2
    exit 1
fi
if [ -e "$UV_PROJECT_ENVIRONMENT" ]; then
    if ! grep -Eq '^home[[:space:]]*=[[:space:]]*[^[:space:]]' "$UV_PROJECT_ENVIRONMENT/pyvenv.cfg"; then
        echo "Existing .venv is malformed; move it aside manually before retrying." >&2
        exit 1
    fi
    if ! EXISTING_BASE="$("$UV_PROJECT_ENVIRONMENT/bin/python" -c 'import os, sys; sys.exit("Invalid virtual environment") if os.path.realpath(sys.prefix) != os.path.realpath(os.environ["UV_PROJECT_ENVIRONMENT"]) or sys.prefix == sys.base_prefix else print(os.path.realpath(sys._base_executable))')"; then
        echo "Existing .venv is malformed; move it aside manually before retrying." >&2
        exit 1
    fi
    case "$EXISTING_BASE" in
        "$UV_PYTHON_INSTALL_DIR"/*) ;;
        *) echo "Existing .venv uses a different interpreter; preserve or move it aside manually before retrying." >&2; exit 1 ;;
    esac
fi
"$UV_BIN" python install --upgrade --no-bin "$REQUIRED_PYTHON"
PYTHON_BIN="$("$UV_BIN" python find --no-project --system --managed-python "$REQUIRED_PYTHON")"
if [ -e "$UV_PROJECT_ENVIRONMENT" ]; then
    if ! EXISTING_BASE="$("$UV_PROJECT_ENVIRONMENT/bin/python" -c 'import os, sys; print(os.path.realpath(sys._base_executable))')"; then
        echo "Existing .venv is malformed; move it aside manually before retrying." >&2
        exit 1
    fi
    MANAGED_BASE="$("$PYTHON_BIN" -c 'import os, sys; print(os.path.realpath(sys.executable))')"
    if [ "$EXISTING_BASE" != "$MANAGED_BASE" ]; then
        echo "Existing .venv uses a different interpreter; preserve or move it aside manually before retrying." >&2
        exit 1
    fi
fi
"$UV_BIN" sync --locked --inexact --python "$PYTHON_BIN" --all-extras
"$UV_BIN" run --locked --no-sync pre-commit install
