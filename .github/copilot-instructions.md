# Project Guidelines

## Build And Test

- Use the project environment managed by `uv` (see `README.md`).
- Preferred bootstrap: `./script/setup.sh`.
- Python requirement is `>=3.14.0` (see `pyproject.toml`).
- Standard full checks:
	- `uv run ruff check .`
	- `uv run ruff format --check .`
	- `uv run mypy axis`
	- `uv run pytest`
- After code changes, run targeted tests for touched files first; run broader validation when shared behavior is affected.

## Architecture

- Read the authoritative separation-of-concerns and ownership contract in
  `CONTRIBUTING.md` before adding or moving functionality. Keep this instruction
  concise; update that guide instead of duplicating its architecture rules here.
- Follow that guide's "Supported Python APIs and import paths" section. Use
  supported defining modules for new consumers; do not treat CLI internals,
  incidental imports, or compatibility re-exports as new public APIs. Preserve
  existing core imports and require compatibility review for public-contract changes.
- Keep one repository/distribution with Python subpackages. The device library
  must remain directly usable by Home Assistant and other integrations without
  application registries or optional presentation dependencies.
- Shared workflows, records, persistence, and discovery belong in
  `axis/application/`; terminal parsing, prompts, completion, and rendering stay
  in `axis/cli/`. Core code must not import applications/presentation, and
  application code must not import CLI/GUI dependencies.
- Do not restructure `axis/models/`, `axis/interfaces/`, or `axis/vapix/` as part
  of application separation. A future capability layer or model regrouping
  requires a separate proposal.
- Keep boundaries clear:
	- `axis/interfaces/` contains API handlers and transport-facing logic.
	- `axis/models/` contains request/response models, enums, and parsing helpers.
	- `axis/device.py` and `axis/interfaces/vapix.py` orchestrate device and handler lifecycle.
- Follow the phase-based handler initialization model documented in `README.md` (`API_DISCOVERY`, `PARAM_CGI_FALLBACK`, `APPLICATION`).
  For Device Configuration APIs, follow the separate discovery and implementation
  checklist in `CONTRIBUTING.md`.
- Prefer boundary normalization for incoming values (for example, enum coercion and defaults in model constructors/post-init).

## Conventions
- Write purpose-first, human-readable descriptions throughout the repository.
  Follow `CONTRIBUTING.md`'s "Writing descriptions readers can use" section:
  explain the feature and actual behavior, not architecture jargon or copied
  names. Distinguish local/cached data, network reads, previews, and writes where
  relevant; do not promise behavior the code does not provide.
- For every new model or interface file, add a brief, informative module-level docstring at the top of the file. Summarize the file's purpose and, for VAPIX-related code, reference the relevant VAPIX API or feature. Use the official VAPIX library documentation as a source for the summary when possible.

- Prefer minimal, targeted changes that preserve existing behavior unless the task explicitly requires a behavior change.
- Do not modify unrelated code, formatting, or tests.
- Never revert user changes unless explicitly asked.
- Before changing patterns or APIs, inspect nearby code and follow existing local style.
- Prefer root-cause fixes over workarounds.
- In `axis/models/`, keep enum members and dataclass fields alphabetized to match local style when practical; for dataclasses, preserve Python's required-before-default field rule even when that prevents perfect alphabetical ordering.
- For enums and external inputs, preserve existing defensive normalization patterns (for example `_missing_` fallbacks and constructor normalization).
- For event/XML handling, preserve namespace-aware parsing and root-shape guards instead of assuming a fixed payload shape.
- For request models, keep the generic `ApiRequest[T]` contract aligned with runtime `response_type` metadata on every subclass.
- Use `BytesResponse` for write/raw-byte request classes instead of implicit defaults.

## Testing Conventions

- Add or update focused tests in the nearest relevant `tests/` module when behavior changes.
- Reuse existing async fixtures and HTTP mocking patterns from `tests/conftest.py`.
- If tests, typing, or linting fail for unrelated pre-existing reasons, report that clearly instead of fixing unrelated code.
- Expect commit hooks to run Ruff, Ruff format, and mypy; if hooks modify files, re-stage and re-run checks.

## Git Workflow

- Never create commits on the `master` branch.
- Never push commits directly to the `master` branch.
- Before any commit or push, check the current branch and confirm it is not `master`.
- If work is currently on `master`, create or switch to a feature branch before committing.
- If asked to commit or push from `master`, explain that the change must go through a feature branch and pull request.
- For any requested git operation, verify branch state first and summarize what will happen before committing or pushing.

## Request Templates And Troubleshooting

Request and review templates, common failure modes with examples, and
troubleshooting steps for people working with Copilot are in
`COPILOT_QUICK_START.md`.
