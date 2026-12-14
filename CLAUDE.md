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

## Feature workflow

Follow the Feature Workflow in `.github/copilot-instructions.md` (imported
above). In Claude Code:

- `/pr plan` publishes the plan as a draft pull request (step 2), and `/pr`
  updates the description after each push (step 5).
- At the finish (step 6), run `/code-review` for the regression review.
- Hooks in `.claude/settings.json` block commits and pushes on `master` and
  run the pre-commit hooks before every push (step 4).

## Working style

- Review agents: `axis-review` (read-only review) and `axis-review-verify`
  (review backed by targeted checks) in `.claude/agents/`.
- Workflow skills: `add-vapix-handler` and `add-device-configuration-api` in
  `.claude/skills/`.
- Commands: `/check` runs the checks for what the branch changed (`/check full`
  runs everything CI runs). `/pr plan` publishes the plan as a draft pull
  request; `/pr` opens the branch's pull request or, if one exists, updates its
  description. The `Claude review` workflow also
  reviews each pull request once its secret is configured.
- Working notes and investigation write-ups go in `docs/notes/`, not the
  repository root.

## Device credentials

`~/.axis/config.toml` stores device hosts, usernames, and passwords in plain
text. Do not read, print, or copy it, including through shell commands; ask the
user for the specific non-secret value you need. Use the test fixtures, not
real credentials, in tests and examples.
