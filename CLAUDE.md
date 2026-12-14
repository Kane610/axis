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

Every new feature or fix follows these steps, so the user can follow the work
on GitHub as it happens:

1. **Start a branch.** Update `master` (`git fetch origin master`) and create a
   branch from it, named `feat/<short-description>` or `fix/<short-description>`.
   Never commit or push to `master`; a hook in `.claude/settings.json` blocks it.
2. **Publish the plan as a draft pull request before writing code.** Make an
   empty commit (`git commit --allow-empty -m "Start <feature>"`; GitHub needs
   one commit to open a pull request, and squash merging drops it), push, and
   open a **draft** pull request against `master` (`/pr plan`). Put the plan in
   the description under a `## Plan` heading: the goal, the approach, the files
   and layers it touches, the planned commits as a checklist, the tests, and
   open questions. Fill in the rest of `.github/pull_request_template.md` as
   far as it applies. Give the user the link. For larger features or when the
   approach is uncertain, wait for their go-ahead before implementing.
3. **Commit in small steps**, following the plan's checklist. Each commit is
   one reviewable change with its tests, and leaves the branch passing. Don't
   batch unrelated changes.
4. **Push after every commit.** Run the pre-commit hooks first:
   `uv run prek run --all-files`. Fix failures, commit any files the hooks
   changed, and run them again until they pass. If `.git/hooks/pre-commit` is
   missing, run `uv run prek install` so commits are checked too. A hook in
   `.claude/settings.json` runs the same check and blocks the push when it
   fails.
5. **Update the pull request description after every push.** Add what the
   increment changed, keep the checklist truthful (tick only checks that ran and
   passed), tick finished items in the plan, and update the plan when it
   changes, saying why. Record decisions, open questions, and anything not yet
   done. The description describes the whole branch as it is now, not a log of
   pushes.
6. **Finish.** When the work is complete, run `/code-review` and address the
   findings, then mark the pull request ready for review and tell the user.
   Never merge unless the user asks.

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
