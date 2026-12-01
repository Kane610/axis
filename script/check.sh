#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
if [ -d .uv-python ] && [ ! -L .uv-python ]; then
    export UV_PYTHON_INSTALL_DIR="$PWD/.uv-python"
fi
exec uv run --no-project --no-python-downloads --python 3.14 python script/_check.py
