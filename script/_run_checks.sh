#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

uv lock --check
uv sync --locked --all-extras
uv run --locked ruff check .
uv run --locked ruff format --check .
uv run --locked mypy axis frontend/app script
uv run --locked pytest tests --doctest-modules

pnpm --dir frontend/web install --frozen-lockfile
pnpm --dir frontend/web lint
pnpm --dir frontend/web format:check
pnpm --dir frontend/web test
pnpm --dir frontend/web test:e2e

uv run --locked python script/check_cli_install.py
