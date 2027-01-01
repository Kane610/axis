# Project Guidelines

## Build And Test

- Use the project environment managed by `uv` (see `README.md`).
- Preferred bootstrap: `./script/setup.sh`.
- Python requirement is `>=3.14.0` (see `pyproject.toml`).
- Standard full checks:
	- `uv run ruff check .`
	- `uv run ruff format --check .`
	- `uv run mypy axis frontend/app script`
	- `uv run pytest`
- After code changes, run targeted tests for touched files first; run broader validation when shared behavior is affected.

## Architecture

- Read the authoritative separation-of-concerns and ownership contract in
  `CONTRIBUTING.md` before adding or moving functionality. Keep this instruction
  concise; update that guide instead of duplicating its architecture rules here.
- Follow that guide's "Supported Python APIs and import paths" section: only
  the device library is a stable API. Preserve its existing imports and require
  compatibility review for changes to it. `frontend/app/application/`, `frontend/app/cli/`, and
  `frontend/app/web/` are internal; move or remove their code without keeping old imports,
  but keep the `axis` command and the web client working.
- The repository holds the device library in `axis/`, the only project
  published to PyPI, and the unpublished app in `frontend/` (CLI, web client, and
  their shared application code). The device library must remain directly
  usable by Home Assistant and other integrations, and must never import the
  app.
- Shared workflows, records, persistence, and discovery belong in
  `frontend/app/application/`; terminal parsing, prompts, completion, and rendering stay
  in `frontend/app/cli/`. Core code must not import applications/presentation, and
  application code must not import CLI/GUI dependencies.
- "Frontend" means both the CLI and the web client. A feature added to the
  frontend gets one shared operation in `frontend/app/application/`, a CLI
  command, and a web view in the same pull request, unless the maintainer
  asks for only one of them.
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

## Device Library Performance Comes First

Home Assistant and other integrations use the device library directly, so every
cost on the event path is paid by all of them.

- Do not add work, fields, or formatting to `Event`, `EventManager`, or the
  stream transports unless the library itself needs it. Put web or CLI needs in
  `frontend/app/application/` or `frontend/app/web/` instead.
- Keep library changes backward compatible. When a change touches the library's
  public API or per-event work, say so explicitly and explain the cost.

## Documentation Kept In Step

The written rules are how the next person or agent learns how to extend the
project, so an extension is not finished until they describe it.

- When a change adds or changes a pattern, component, token, mechanism, public
  API, workflow, or convention, update every document that states rules for
  it, in the same pull request. State the result as a clear rule for the next
  extension, not as an exception or a history of the change.
- Where rules live:
	- `CONTRIBUTING.md`: architecture, ownership, public APIs, conventions,
	  tests, and how to write descriptions.
	- `README.md`: library usage and handler initialization phases.
	- `frontend/web/FRONTEND_DESIGN.md`: web client behavior, ownership,
	  re-rendering, and visual design (theme tokens, components, layout).
	- `frontend/web/CLAUDE.md`: web client commands and working rules; read it
	  before web client work.
	- This file, `CLAUDE.md`, the skills in `.claude/skills/`, and the review
	  agents in `.claude/agents/` and `.github/agents/`: rules for agents.
	- `docs/notes/`: investigations and measurements, not rules.
- If a rule turns out to be wrong or the code has moved on, fix the document
  rather than working around it, and say so in the pull request.
- If a check can enforce a new rule cheaply, such as a test, add it.
- Some documents are also read by code: `script/_maintenance.py` fills in
  `.github/pull_request_template.md`. Before changing a shared document,
  search `script/` and `tests/` for code that reads it, and update both.
- List the documents you updated, or why none needed it, under Notes for
  Reviewers.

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

- Never commit or push to `master`. Before any commit or push, check the
  current branch; if it is `master`, create or switch to a feature branch. If
  asked to commit or push from `master`, explain that the change must go
  through a feature branch and pull request.
- For any requested git operation, verify branch state first and summarize
  what will happen before committing or pushing.

## Feature Workflow

Every new feature or fix follows these steps, so the maintainer can follow the
work on GitHub as it happens:

1. **Start a branch.** Fetch the latest `master` and create a branch from it,
   named `feat/<short-description>` or `fix/<short-description>`.
2. **Publish the plan as a draft pull request before writing code.** Make an
   empty commit (`git commit --allow-empty -m "Start <feature>"`; GitHub needs
   one commit to open a pull request, and squash merging drops it), push, and
   open a **draft** pull request against `master`. Put the plan in the
   description under a `## Plan` heading: the goal, the approach, the files
   and layers it touches, the planned commits as a checklist, the tests, and
   open questions. Fill in the rest of `.github/pull_request_template.md` as
   far as it applies. Share the link. For larger features or when the approach
   is uncertain, wait for the maintainer's go-ahead before implementing.
3. **Commit in small steps**, following the plan's checklist. Each commit is
   one reviewable change with its tests, and leaves the branch passing. Don't
   batch unrelated changes.
4. **Push after every commit.** Run the pre-commit hooks first:
   `uv run prek run --all-files`. Fix failures, commit any files the hooks
   changed, and run them again until they pass. If `.git/hooks/pre-commit` is
   missing, run `uv run prek install` so commits are checked too.
5. **Update the pull request description after every push.** Add what the
   increment changed, keep the checklist truthful (tick only checks that ran
   and passed), tick finished items in the plan, and update the plan when it
   changes, saying why. Record decisions, open questions, and anything not yet
   done. The description describes the whole branch as it is now, not a log of
   pushes.
6. **Finish.** When the work is complete, review the full diff for
   regressions and address the findings, then mark the pull request ready for
   review and tell the maintainer. Never merge unless asked.

## Request Templates And Troubleshooting

Request and review templates, common failure modes with examples, and
troubleshooting steps for people working with Copilot are in
`COPILOT_QUICK_START.md`.
