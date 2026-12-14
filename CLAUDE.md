# Claude Code instructions

The shared project rules for coding agents live in
`.github/copilot-instructions.md` and are imported here, so Copilot and Claude
follow the same rules. Update that file, not this one, when a rule applies to
every agent. `CONTRIBUTING.md` is the authoritative guide for architecture,
public APIs, tests, and descriptions; read the relevant section before adding or
moving functionality.

@.github/copilot-instructions.md

## Commands

- Bootstrap: `./script/setup.sh` (installs uv, Python 3.14, all extras, and the
  pre-commit hooks).
- Everything CI checks, including the frontend bundle: `sh script/check.sh`.
- Fast iteration on one area: `uv run pytest tests/test_<area>.py --no-cov`,
  `uv run ruff check <paths>`, `uv run mypy axis`.
- CLI tests: `uv run pytest tests/cli --no-cov`.
- The full `uv run pytest` enforces 100% statement coverage
  (`fail_under = 100`) and treats warnings as errors. Running a subset without
  `--no-cov` fails on coverage even when every test passes.
- Frontend work has its own instructions in `web/CLAUDE.md`.

## Device library performance comes first

Home Assistant and other integrations use the device library directly, so every
cost on the event path is paid by all of them.

- Do not add work, fields, or formatting to `Event`, `EventManager`, or the
  stream transports unless the library itself needs it. Put web or CLI needs in
  `axis/application/` or `axis/web/` instead.
- Keep library changes backward compatible. When a change touches the library's
  public API or per-event work, say so explicitly and explain the cost.

## Working style

- Work on a feature branch and open a pull request; never commit or push to
  `master`. A hook in `.claude/settings.json` blocks commits and pushes on
  `master`.
- Run the pre-commit hooks before every push: `uv run prek run --all-files`.
  Fix failures, commit any files the hooks changed, and run them again until
  they pass. If `.git/hooks/pre-commit` is missing, run `uv run prek install`
  so commits are checked too. A hook in `.claude/settings.json` runs the same
  check and blocks the push when it fails.
- Do not merge pull requests unless asked to.
- Fill in `.github/pull_request_template.md` when opening a pull request.
- Review agents: `axis-review` (read-only review) and `axis-review-verify`
  (review backed by targeted checks) in `.claude/agents/`.
- Workflow skills: `add-vapix-handler` and `add-device-configuration-api` in
  `.claude/skills/`.
- Commands: `/check` runs the checks for what the branch changed (`/check full`
  runs everything CI runs), and `/pr` opens a pull request from the template.
  Run `/code-review` before `/pr`; the `Claude review` workflow also reviews
  each pull request once its secret is configured.
- Working notes and investigation write-ups go in `docs/notes/`, not the
  repository root.

## Device credentials

`~/.axis/config.toml` stores device hosts, usernames, and passwords in plain
text. Do not read, print, or copy it, including through shell commands; ask the
user for the specific non-secret value you need. Use the test fixtures, not
real credentials, in tests and examples.
