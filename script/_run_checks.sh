#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

uv lock --check
uv sync --locked --all-extras
uv run --locked ruff check .
uv run --locked ruff format --check .
uv run --locked mypy axis app/app script
uv run --locked pytest tests --doctest-modules

pnpm --dir app/frontend install --frozen-lockfile
pnpm --dir app/frontend lint
pnpm --dir app/frontend format:check
pnpm --dir app/frontend test
pnpm --dir app/frontend test:e2e

uv run --locked python script/check_cli_install.py
