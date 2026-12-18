# Using Copilot with Axis

This guide helps you get the most out of Copilot when contributing to the Axis library.

## Quick Links

- **Architecture:** [README.md](README.md) — Phase-based handler initialization
- **Conventions:** [CONTRIBUTING.md](CONTRIBUTING.md) — Coding patterns, tests, fixtures
- **Descriptions:** [Writing descriptions readers can use](CONTRIBUTING.md#writing-descriptions-readers-can-use) — Explain purpose and actual behavior in plain language
- **Project rules:** [.github/copilot-instructions.md](.github/copilot-instructions.md) — Build, test, git workflow
- **Request templates:** [How to ask Copilot](#how-to-ask-copilot-for-high-quality-work) — High-quality ask structure
- **Review agents:** [.github/agents/](.github/agents/) — Code review and validation
- **PR template:** [.github/pull_request_template.md](.github/pull_request_template.md)

## The Axes of Work

### 1. Adding a New Handler (Feature)

**What:** Implement a new Axis device API.

**Steps:**
1. Create a model in `axis/models/<name>.py` with dataclasses and enums (include `_missing_` fallback).
2. Create a handler in `axis/interfaces/<name>.py` extending `ApiHandler`.
3. Register it on `Vapix` in `axis/interfaces/vapix.py`.
4. Add tests in `tests/test_<name>.py` using fixtures from `tests/conftest.py`.

For request models:
- Use `ApiRequest[ConcreteResponse]` plus `response_type = ConcreteResponse` for decoded responses.
- Use `ApiRequest[ApiResponse[bytes]]` plus `response_type = BytesResponse` for write/raw-byte responses.

For model style in `axis/models/`:
- Keep enum members alphabetized when practical.
- Keep dataclass fields alphabetized when practical.
- Preserve Python's required-before-default dataclass field rule even when that prevents perfect alphabetical ordering.

**Copilot request:**
```
I need to add a new handler for [feature].

[CONTEXT]
The VAPIX API is at [endpoint]. The response looks like [example JSON].
This handler should participate in the [API_DISCOVERY / PARAM_CGI_FALLBACK / APPLICATION] phase.

[TASK]
1. Add model in axis/models/[name].py with request/response dataclasses
2. Add handler in axis/interfaces/[name].py extending ApiHandler
3. Register handler on Vapix in axis/interfaces/vapix.py
4. Add tests in tests/test_[name].py using aiohttp_mock_server or http_route_mock

[CONSTRAINTS]
- 100% test coverage for new code
- All enums have _missing_ fallback
- Input normalization in __post_init__
- Explicit request response_type on every ApiRequest subclass
- Preserve existing behavior

[VERIFICATION]
uv run ruff check .
uv run ruff format --check .
uv run mypy axis frontend/app script
uv run pytest tests/test_[name].py -v --cov=axis.[name] --cov-report=term-missing
```

**Then:**
```
@axis-review: Please use Axis Review to check the handler for regressions and test gaps.
```

### 2. Fixing a Bug

**What:** Fix a specific issue in an existing handler or parsing logic.

**Copilot request:**
```
I found a bug in [area]:

[PROBLEM]
[Describe the issue, error trace, or unexpected behavior]

[ROOT CAUSE (if known)]
[What's causing it]

[TASK]
Fix [area] to [desired behavior].

[CONSTRAINTS]
- Minimal, targeted fix (preserve existing behavior)
- Update tests if behavior changes
- No unrelated changes

[VERIFICATION]
uv run pytest tests/test_[area].py -v
```

### 3. Adding Tests

**What:** Improve test coverage for existing code.

**Copilot request:**
```
Add tests for [area] to improve coverage.

[CONTEXT]
Current coverage: [%]. Missing coverage: [specific function/branch].
Tests live in tests/test_[area].py.
Use fixtures: aiohttp_mock_server or http_route_mock (see CONTRIBUTING.md for examples).

[TASK]
Add tests for:
1. [Happy path]
2. [Error case]
3. [Edge case]

[CONSTRAINTS]
- 100% coverage for new/modified code
- Reuse existing fixtures
- Follow existing test patterns

[VERIFICATION]
uv run pytest tests/test_[area].py -v --cov=axis.[area] --cov-report=term-missing
```

### 4. Code Review

**What:** Have Copilot review your code for issues and regressions.

**Copilot request (use Axis Review agent):**
```
@axis-review: Please review my changes in [files]:

[FOCUS AREAS]
- Handler initialization phase behavior
- Enum handling and _missing_ fallback
- XML parsing safety
- Test coverage gaps

[PASS/FAIL CRITERIA]
- PASS: No regressions, behavior matches spec, tests cover changes
- FAIL: Breaks initialization order, missing enum fallback, or untested error paths
```

**Copilot request (use Axis Review Verify agent):**
```
@axis-review-verify: Please validate my PR:

[CHANGED FILES]
[list files]

[RUN]
- uv run pytest tests/test_<area>.py
- uv run ruff check axis/
- uv run mypy axis frontend/app script
```

## Common Pitfalls

| Pitfall | Fix |
|---|---|
| "Coverage is low" | Ensure new code has 100% coverage. Use `--cov=axis.<module> --cov-report=term-missing` to see gaps. |
| "Enum crashes on unknown value" | Add `_missing_` classmethod that returns `.UNKNOWN` and logs a debug warning. |
| "XML parsing assumes fixed structure" | Use `xmltodict.parse(..., process_namespaces=True)` and check root shape before accessing. |
| "Handler doesn't initialize" | Check `handler_groups` and `should_initialize_in_group()` match the initialization phase. |
| "Ruff/mypy/pytest fail" | Run locally before requesting review. Fix issues in your request context. |
| "Pre-commit hook modifies files" | Re-stage and re-commit: `git add -u && git commit`. |

## Useful Commands

```bash
# Setup
./script/setup.sh

# Full validation
uv run ruff check .
uv run ruff format --check .
uv run mypy axis frontend/app script
uv run pytest

# Targeted validation
uv run pytest tests/test_<area>.py -v
uv run ruff check axis/<file>.py
uv run mypy axis.<module>

# Coverage report
uv run pytest --cov=axis --cov-report=html
# Open htmlcov/index.html

# Pre-commit hooks
uv run prek install
```

## How to Ask Copilot for High-Quality Work

### Request Template

Use this template when asking Copilot to implement, fix, or refactor. Fill in each section to ensure clear scope and expectations:

```
[CONTEXT]
I'm working on [area: new handler / bug fix / test / refactor].
This touches [files/modules affected].
Related issue: [link or #number].

[CONSTRAINTS]
- Preserve existing behavior unless explicitly asked to change
- Follow the phase-based handler initialization model (see README.md)
- New code must have 100% test coverage
- Overall coverage must stay at 100% (`fail_under = 100`)
- Reuse fixtures from tests/conftest.py
- If enums are involved, include _missing_ fallback
- Every ApiRequest subclass must declare an explicit response_type consistent with its generic argument
- Keep changes minimal and targeted (no unrelated refactoring)

[TASK]
Please [implement / fix / refactor]:
1. [Specific step 1 with context]
2. [Specific step 2 with context]
3. [Specific step 3 with context]

[ACCEPTANCE CRITERIA]
- ✓ All checks pass: `uv run ruff check .`, `uv run ruff format --check .`, `uv run mypy axis frontend/app script`, `uv run pytest`
- ✓ Tests added in `tests/test_<area>.py` covering new code (100% coverage)
- ✓ No unrelated changes
- ✓ Follows architectural layer boundaries (models vs. interfaces)

[VERIFICATION COMMAND]
uv run ruff check .
uv run ruff format --check .
uv run mypy axis frontend/app script
uv run pytest tests/test_<area>.py -v --cov=axis.<area> --cov-report=term-missing
```

### Tips

- **For new handlers:** Mention the API endpoint and expected response shape.
- **For bug fixes:** Paste the error trace and describe expected behavior.
- **For tests:** Link to the code under test and describe missing scenarios.
- **For reviews:** Use the Axis Review or Axis Review Verify agents instead (see below).

---

## How to Request Copilot Code Review

### Code Review Template

Use this when asking Copilot to review code for correctness and regressions. Choose the agent that matches your need:

#### Code Review Only (Axis Review Agent)

```
@axis-review: Please review my changes for correctness and regressions.

[CHANGED FILES]
- axis/interfaces/my_handler.py (new handler logic)
- tests/test_my_handler.py (new tests)

[FOCUS AREAS]
- Handler initialization phase behavior
- Enum normalization and _missing_ fallback handling
- XML parsing safety (namespace-aware, root-shape guards)
- Test coverage (100% for new code)
- Boundary respect (models vs. interfaces)

[KNOWN CONCERNS]
- Refactored the query builder (may have subtle regressions)
- Added new enum value (verify _missing_ handling)

[PASS CRITERIA]
- No behavior regressions
- All enums have _missing_ fallback
- Input boundary normalization present
- Tests cover changed code and error paths
```

#### Full Validation (Axis Review Verify Agent)

```
@axis-review-verify: Please validate my PR and run checks.

[CHANGED FILES]
- axis/interfaces/my_handler.py
- tests/test_my_handler.py

[RUN THESE CHECKS]
- uv run pytest tests/test_my_handler.py -v
- uv run ruff check axis/interfaces/my_handler.py
- uv run mypy axis frontend/app script

[REPORT EXPECTED]
- Code review findings (severity-ranked)
- Check results (pass/fail per command)
- Coverage impact
- Residual risks or gaps
```

#### When to Use Each Agent

| Task | Agent | Use When |
|---|---|---|
| Code review + risk analysis | Axis Review | After code is ready, before running tests |
| Code review + full test/lint/type validation | Axis Review Verify | Want comprehensive feedback and passing CI confidence |
| Both | Use Axis Review first, then Axis Review Verify | For thorough feedback with validation |

---

## Common Failure Modes & Anti-Patterns

### Enum Crashes on Unknown Device Values

**Anti-pattern:** Assuming enum always exists.

```python
# WRONG: Will crash if value is unknown
status = Status(user_input)


# RIGHT: Use _missing_ fallback
class Status(Enum):
    OK = "ok"
    ERROR = "error"
    UNKNOWN = "unknown"

    @classmethod
    def _missing_(cls, value: object) -> Status:
        LOGGER.debug("Unknown status: %s", value)
        return cls.UNKNOWN
```

**Why it matters:** Devices return unexpected values; unguarded enums crash at runtime.

### XML/Event Parsing Crashes on Unexpected Structure

**Anti-pattern:** Assuming fixed XML structure.

```python
# WRONG: Assumes 'event' root always exists
event_data = xmltodict.parse(payload)["event"]


# RIGHT: Check root shape and use traverse helper
root = xmltodict.parse(payload, process_namespaces=True)
if root and "event" in root:
    event_data = root["event"]
else:
    LOGGER.warning("Unexpected XML structure")
    event_data = {}
```

**Why it matters:** Event streams vary by device firmware; fixed assumptions miss edge cases.

### Handler Initialization Phase Misuse

**Anti-pattern:** Handler initializes in wrong phase.

```python
# WRONG: Declares API_DISCOVERY but initializes in APPLICATION
class LightHandler(ApiHandler):
    handler_groups = {HandlerGroup.API_DISCOVERY}
    
    def should_initialize_in_group(self, group: HandlerGroup) -> bool:
        return group == HandlerGroup.APPLICATION  # Contradicts declaration
```

**Why it matters:** Phase-based ordering ensures dependencies are met; mismatches cause failures.

### Input Boundary Not Normalized

**Anti-pattern:** Not coercing enums at entry points.

```python
# WRONG: Device sends "http" but code expects HttpProtocol enum
class Config:
    def __init__(self, protocol: str):
        self.protocol = protocol


# RIGHT: Coerce at boundary
class Config:
    def __init__(self, protocol: str | HttpProtocol):
        self.protocol = HttpProtocol(protocol)
```

**Why it matters:** External inputs use strings; internal code expects enums. Normalizing at the boundary prevents type confusion.

### Incomplete Test Coverage

**Anti-pattern:** Testing only happy path.

```python
# WRONG: Only tests success
async def test_get_status():
    mock.respond(json={"status": "ok"})
    assert await handler.get_status() == "ok"


# RIGHT: Test success, error, and edge cases
async def test_get_status_success():
    mock.respond(json={"status": "ok"})
    assert await handler.get_status() == "ok"


async def test_get_status_unknown_value():
    mock.respond(json={"status": "unknown"})
    assert await handler.get_status() == StatusEnum.UNKNOWN


async def test_get_status_malformed():
    mock.respond(json={"data": []})  # Missing "status"
    with pytest.raises(KeyError):
        await handler.get_status()
```

**Why it matters:** Untested error paths ship bugs; coverage threshold catches them.

---

## Troubleshooting

### Coverage Dropped Below 100%

**Symptom:** CI fails with coverage check.

**Fix:**
1. Run `uv run pytest --cov=axis --cov-report=term-missing | grep axis/` to find gaps.
2. Add tests in `tests/test_<area>.py` for uncovered lines.
3. Ensure new code is 100% covered.
4. Rerun: `uv run pytest --cov=axis`.

---

### mypy Disallow Untyped Defs Error

**Symptom:** `error: Function is missing a return type annotation`.

**Fix:**
```python
# WRONG
async def get_status():
    return await self.device.api_call()


# RIGHT
async def get_status(self) -> str:
    return await self.device.api_call()
```

---

### Ruff Lint Errors

**Symptom:** `uv run ruff check .` reports errors.

**Fix:**
1. Run `uv run ruff check . --show-source` for details.
2. Use `uv run ruff check . --fix` to auto-fix simple issues.
3. For complex issues, read the rule documentation.

---

### Enum Crashes on Unknown Device Value

**Symptom:** `ValueError: 'unexpected_value' is not a valid <EnumName>`.

**Fix:** Implement `_missing_` (see Common Failure Modes above).

---

### XML Parsing KeyError

**Symptom:** `KeyError: 'event'` when parsing device response.

**Fix:** Check root shape before accessing (see Common Failure Modes above).

---

### Test Fixture Mismatch

**Symptom:** `TypeError: unsupported operand type` or fixture errors.

**Fix:**
1. Check [CONTRIBUTING.md](CONTRIBUTING.md) fixture table (aiohttp_mock_server vs. http_route_mock).
2. Ensure `async def test_*` (no decorator).
3. If overriding a fixture, document why in the fixture docstring.

---

### Pre-commit Hook Modifies Files

**Symptom:** After commit, files are modified by hooks.

**Fix:**
```bash
git add -u  # Stage the hook-modified files
git commit  # Re-commit
```

---

## Next Steps

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) for detailed conventions and architecture.
2. Explore [.github/copilot-instructions.md](.github/copilot-instructions.md) for project-wide rules.
3. Check [.github/agents/](.github/agents/) for review agent details.
4. Review the [request template](#request-template) before opening an issue.

## Questions?

If you run into issues, check:
1. [CONTRIBUTING.md](CONTRIBUTING.md) — conventions and patterns
2. [tests/conftest.py](tests/conftest.py) — fixture details
3. Existing test modules in `tests/` — see how similar work is tested
4. [Troubleshooting](#troubleshooting) — troubleshooting guide
