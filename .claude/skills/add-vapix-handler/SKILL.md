---
name: add-vapix-handler
description: Add support for a new Axis VAPIX API to the device library (model, handler, registration on Vapix, and tests). Use when implementing a new VAPIX endpoint or API that is discovered during device initialization. For Device Configuration APIs, use add-device-configuration-api instead.
---

# Add a VAPIX API handler

Read these first:
- `CONTRIBUTING.md`: "Adding a new API handler", "Handler initialization
  phases", "Coding conventions", and "Tests".
- An existing handler of the same kind as a template; for parameter fallback
  see `axis/interfaces/light_control.py`.

Collect from the user, or from VAPIX documentation they provide: the endpoint,
the API ID and versions, example request and response payloads, and the
initialization phase (`API_DISCOVERY`, `PARAM_CGI_FALLBACK`, or `APPLICATION`).
Do not invent payload shapes; ask when they are missing. For a JSON API, ask
the user to run `axis api probe PATH METHOD --device <alias>` for the read
methods (or run it yourself when they name the device: the command reads the
saved login, so you never need `~/.axis/config.toml`), and base the models and
test fixtures on those replies.

## Steps

1. **Model** in `axis/models/<name>.py`
   - Module docstring that explains the feature and names the VAPIX API.
   - Request and response dataclasses; `ApiRequest[ConcreteResponse]` with a
     matching `response_type`, or `ApiRequest[ApiResponse[bytes]]` with
     `response_type = BytesResponse` for writes and raw bytes.
   - Enums with a `_missing_` fallback; normalize external input in
     constructors or `__post_init__`.
   - Keep enum members and dataclass fields alphabetized where Python allows.
2. **Handler** in `axis/interfaces/<name>.py`
   - Extend `ApiHandler`; declare `api_id` and `handler_groups`, and implement
     `_api_request()`. Override `should_initialize_in_group()` only when
     eligibility depends on more than the phase.
   - Namespace-aware XML parsing with root-shape guards where XML is involved.
3. **Register** the handler on `Vapix` in `axis/interfaces/vapix.py`: in
   `__init__` if a phase reads it at startup, and otherwise as a property that
   waits for its first use, as `Vapix.intercom`.
4. **Tests** in `tests/test_<name>.py`
   - Reuse fixtures and HTTP mocking from `tests/conftest.py`; follow the
     "HTTP mocking layers" section in `CONTRIBUTING.md`.
   - Cover success, unknown enum values, malformed payloads, and
     initialization eligibility. New code needs 100% coverage.
5. **Frontend, when asked.** "Frontend" means both the CLI and the web
   client. Add one operation in `frontend/app/application/operations/<name>.py`
   (writes verify the device, send once and report an unknown outcome), a CLI
   command group, web server commands, and a web view, in the same pull
   request. Follow `CONTRIBUTING.md` (composed reads in `read_interface`) and
   `frontend/web/FRONTEND_DESIGN.md`; the Siren and light API is an example.
   An interface with many methods gets none of this: add it to `INTERFACES`, as
   "Offering the methods of an interface" in `CONTRIBUTING.md` says.
6. **Verify**
   - `uv run pytest tests/test_<name>.py --no-cov`
   - `uv run ruff check . && uv run ruff format --check . && uv run mypy axis frontend/app script`
   - `uv run pytest` before opening the pull request.

Keep the change additive: do not restructure `axis/models/`,
`axis/interfaces/`, or `axis/vapix/`, and do not add per-event work to the
library for the sake of the web app or CLI.
