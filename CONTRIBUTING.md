# Contributing

Thank you for considering a contribution. This document covers how to set up the development environment, run checks, write tests, and submit changes.

## Environment setup

Python 3.14 and [`uv`](https://docs.astral.sh/uv/) are required.

The easiest path is the bootstrap script, which installs `uv` if not present and provisions Python 3.14 automatically:

```bash
./script/setup.sh
```

Or provision manually:

```bash
uv python install 3.14
uv sync --python 3.14 --all-extras
```

Dependencies are locked via `uv.lock`. The pre-commit hook automatically runs
`uv lock` when `pyproject.toml` or `uv.lock` is included in a commit, preserving
existing dependency versions where possible. No separate lockfile command is needed.
If the hook updates the lockfile, stage it along with the dependency changes and
retry the commit. The bootstrap script installs the hooks automatically.

CI checks lockfile consistency before installing dependencies and uses `--locked`
for dependency installation and checks. A stale or missing committed lockfile
therefore fails CI even when local hooks are not installed or are bypassed.

Dependabot uses the `uv` ecosystem so dependency update PRs refresh both
`pyproject.toml` and `uv.lock`. The `pip` ecosystem does not maintain `uv.lock`.
For an existing PR that only changes `pyproject.toml`, run `uv lock` on its
branch and include the updated lockfile before rerunning CI.

## Running checks

To run the required Python, frontend, and packaging checks together after
setting up both toolchains and installing Chromium, run:

```bash
sh script/check.sh
```

This rebuilds the packaged frontend bundle; include any intended bundle
changes in your PR. CI additionally compares the rebuilt bundle to the
committed version and runs ty as an advisory check.

Always run the full suite before opening a pull request:

```bash
uv run ruff check .
uv run ruff format --check .
uv run mypy axis frontend/app script
uv run ty check axis frontend/app
uv run pytest
```

Mypy remains the required type checker. Ty runs alongside it in a non-blocking
**Typing (ty, advisory)** CI check; review its diagnostics without suppressing
them just to make CI pass. Both tools check the library (`axis`) and the app
(`frontend/app`), and ty does not honor mypy's
`type: ignore` comments. Ty also runs as an advisory pre-commit hook.

For faster iteration, target only the files you changed:

```bash
uv run pytest tests/test_<area>.py
uv run ruff check axis/<file>.py
```

Run broader checks only when your change affects shared behavior (for example, base classes, event parsing, or configuration).

The app in `frontend/` and its dependencies are installed by `uv sync`, through the
root project's `dev` dependency group.
For quick CLI iteration use `uv run pytest tests/app/cli --no-cov`; this is not a
coverage acceptance check. The configured full-suite threshold is 100%.
Zsh must be installed for the real completion tests.

Before changing packaging or the `axis` command, also run:

```bash
uv run python script/check_cli_install.py
```

This builds the library and the app, checks that the library wheel and source
archive contain no app code, frontend files, or app dependencies, and installs
the library alone and then with the app into temporary environments outside the
checkout. It verifies package origin, that the library installs no executable,
the app's single `axis` executable, help for every command path, non-terminal
behavior, and isolated Zsh startup/completion. It downloads runtime
dependencies and needs network access. It does not change personal shell or
device configuration. CI runs the same check independently.

For frontend work, use Node.js 24 and the pnpm version pinned in
`frontend/web/package.json`. Run the [frontend checks](README.md#local-web-interface)
before opening a pull request. Commit `frontend/web/pnpm-lock.yaml` and the regenerated
`frontend/app/web/static/app.js` when they change. Do not edit the generated bundle
directly. ESLint, Prettier, TypeScript, Vitest, and Playwright run in the
independent **Frontend** CI job.

Use Vitest controller tests for read ordering, cancellation, cached data, and
error/retry state combinations. Keep Playwright tests focused on browser
integration: rendering, navigation, focus, dialogs, and user actions. Preserve
representative race and retry checks in the browser, without repeating the
full shared-state matrix for every view.

pnpm waits at least three days after a dependency version is published and
rejects downgrades in package trust evidence. Keep these policies enabled when
updating the lockfile. Only esbuild is allowed to run a dependency install script.

If you change a WebSocket command or response, update the shared
[wire examples](frontend/web/tests/fixtures/websocket.json). Python compares them with
actual server replies, and TypeScript checks them against the client result types.

Async fixtures use function-scoped event loops, configured explicitly in
`pyproject.toml`. Keep warnings treated as errors rather than suppressing
pytest-asyncio configuration warnings.

## Branch and scope policy

- Never commit directly on `master`; always use a feature branch and open a pull request.
- Keep migrations that change typing syntax or lint policy behavior-neutral.
- Split large migrations into reviewable commits with one clear objective per commit.
- For syntax-only migrations, require full lint/type/test validation before merge.

The full test suite enforces 100% statement coverage (`fail_under = 100` in `pyproject.toml`), so all new code needs complete test coverage. `TYPE_CHECKING` blocks are automatically excluded.

## Pre-commit hooks

The repository ships local hooks that refresh dependency lock data when needed
and run `ruff check --fix`, `ruff format`, `mypy`, and advisory `ty check axis frontend/app`.
The ty hook always displays diagnostics but does not block commits on type
findings. Setup or execution errors still fail the hook. The bootstrap script
installs the hooks automatically; for manual environment setup, install them with:

```bash
uv run prek install
```

If a hook modifies files, stage the changes and re-run the commit:

```bash
git add -u && git commit
```

The hooks require an active `.venv` — run `./script/setup.sh` or `uv sync --all-extras` first if they report a missing environment.

## Architecture overview

The library is split into three layers. Keep changes inside the appropriate boundary:

| Layer | Path | Responsibility |
|-------|------|----------------|
| Models | `axis/models/` | Request/response dataclasses, enums, XML/event parsing |
| Interfaces | `axis/interfaces/` | API handlers, transport-facing logic, VAPIX calls |
| Orchestration | `axis/device.py`, `axis/interfaces/vapix.py` | Device lifecycle, handler registry, phase-based initialization |

### Shared applications and separation of concerns

The repository holds two projects in one uv workspace: the device library in
`axis/`, published to PyPI as `axis`, and the app in `frontend/`, which is never
published. The app holds the shared application code (`frontend/app/application/`),
the CLI (`frontend/app/cli/`), the web server (`frontend/app/web/`), and the web client's TypeScript
sources (`frontend/web/`). Its tests are in `tests/app/`; the library's tests are
the rest of `tests/`. Do not make the device library depend on the app.
Home Assistant and other integrations must retain direct access to the device
library without local registrations, terminal dependencies, or application
confirmation policies.

The dependency direction is:

```text
CLI / web presentation adapter
              |
    app.application services
              |
       existing device library
```

Applications may also use the local persistence adapter. Core library consumers
can bypass application services and own their existing sessions and event loops.
The library does not import `app` or terminal packages; application services do
not import `app.cli`, `app.web`, Click, or prompt_toolkit. Architecture tests
enforce these import boundaries, and the packaging check verifies that the
published library contains nothing from the app.

| Responsibility | Placement |
|----------------|-----------|
| VAPIX request, response, enum, or parser | Existing `axis/models/` feature |
| Endpoint support, device control, transport, or event handling | Existing library interfaces/transport |
| Device and handler lifecycle | Existing device/VAPIX orchestration |
| Reusable application read or mutation workflow | The feature's module in `frontend/app/application/operations/`, for example `ports.py`; shared connection and redaction helpers are in `connection.py` |
| Count the device HTTP requests a piece of work sends, for diagnostics | `frontend/app/application/diagnostics.py` |
| Keep device connections open between a long-running application's reads | `frontend/app/application/sessions.py` |
| Do the same work for many devices, a few at a time | `frontend/app/application/concurrency.py` |
| Run a batch of software updates of any kind and keep its progress; each kind is an `UpdateJob` | `frontend/app/application/update_queue.py` |
| Describe a firmware update, and check the device after it | `frontend/app/application/firmware_updates.py` |
| Review application updates on several devices, carry them out, and check what the device then has | `frontend/app/application/application_updates.py` |
| Compare the applications on several devices with the package folder, without contacting a device | `frontend/app/application/application_overview.py` |
| Public firmware repository lookup, version discovery, and release listings | `frontend/app/application/firmware_online.py` |
| Download, inspect, and publish pinned firmware images without installing them | `frontend/app/application/firmware_download.py` |
| Validate and describe account changes without device access or passwords | `frontend/app/application/accounts.py` |
| Saved device settings and displayable details without login credentials | `frontend/app/application/records.py` |
| Save devices in TOML, coordinate writers, and replace completed files | `frontend/app/application/storage.py` |
| Reuse what was read from a file until the file changes | `frontend/app/application/file_memory.py` |
| Network discovery without prompts or registration | `frontend/app/application/discovery.py` |
| CLI arguments, completion, secret input, confirmation, rendering | `frontend/app/cli/` |
| Local web server, WebSocket API, packaged frontend | `frontend/app/web/` |
| Web command: its handler, and its text for a timeout or an unreachable device | One entry in a command table; see `frontend/app/web/server/commands.py` |
| Carry out one kind of update from the web server's queue, with no other change running on the device | An `_Updater` in `frontend/app/web/server/update_jobs.py` |
| Read and save a device view on the web server's own initiative, for one device or all | `_refresh_view` in `frontend/app/web/server/device_commands.py`, with `for_each` for several |
| Web connection lifecycle, top-level navigation, and feature composition | `frontend/web/src/app.ts` |
| Per-device view data, read lifecycle, cache hydration, and status | `frontend/web/src/controllers/` |
| Web feature workflows, drafts, actions, and feature-specific presentation | `frontend/web/src/features/` |
| Typed web commands, responses, and WebSocket lifecycle | `frontend/web/src/data/` |
| Reusable Lit presentation and Web Awesome-based Axis controls | `frontend/web/src/components/` |
| Semantic theme tokens and shared presentation styles | `frontend/web/src/resources/` |

For frontend ownership and preserved interaction rules, see
[Web interface behavior and ownership](frontend/web/FRONTEND_DESIGN.md). Feature
controllers own their state and actions; presentation consumes that state
and typed actions. Keep shared controls independent of device and settings
workflows, and use narrow callbacks rather than giving features the entire
application shell.

Do not put every dataclass in `axis/models/`. Device protocol models remain
separate from saved device registrations, proposed account changes, and screen
state. Keep API-specific enums and parsing close to their feature. The current
separation does not reorganize VAPIX or remove existing device-library imports.
Event models and handlers are grouped in event subpackages, with their previous
imports retained. A future device-capability layer or further feature regrouping
needs a separate proposal.

### Supported Python APIs and import paths

Only the device library is a Python API for others. Home Assistant and other
integrations depend on it, so its imports and behavior stay compatible:
`axis.device`, `axis.errors`, `axis.interfaces`, `axis.models`, `axis.rtsp`,
`axis.stream_manager`, `axis.stream_transport`, and `axis.websocket`.

`app.application`, `app.cli`, and `app.web` are used by people, through the
`axis` command and the web client. Treat their code as internal: move, rename, or
remove it when that makes it simpler, without keeping old imports. What must keep
working is what a person sees: documented commands, their output formats, saved
device registrations, and the web client.

#### Device library: integrations manage their own connections

Home Assistant and other integrations can continue using the existing device
library directly:

```python
from axis import AxisDevice
from axis.models.configuration import Configuration
```

`axis.device.AxisDevice` is also an existing supported import. The device's
`vapix` handlers expose controls and cached device data; `event.subscribe`
registers event callbacks; `stream` manages event streaming. The integration
supplies the HTTP session in `Configuration` and manages its own event loop and
device lifecycle.

Existing documented feature handlers in `axis.interfaces`, request/response
types and enums in `axis.models`, and event/stream APIs remain available at their
current import paths. Device exceptions remain available from `axis.errors` and
the existing `axis` exports. Add a new error class under the existing
hierarchy (README, "Errors"); never move a class under `RequestError` or out
of `AxisException`, because Home Assistant decides between retrying and
asking for new credentials by those bases. `tests/test_home_assistant_imports.py`
guards that classification. Integrations do not need to adopt application
records, a local registry, or CLI dependencies.

Event implementations are defined in `axis.models.events.event`,
`axis.models.events.event_instance`, `axis.interfaces.events.event_manager`, and
`axis.interfaces.events.event_instances`. The corresponding paths without
`.events` remain available and expose the same objects. Previously serialized
objects referencing those paths can still be read; newly serialized objects
reference the new defining modules and may not be readable by older releases.

#### Shared application functions: operations manage their own connections

The CLI and web client share these entry points. Use the defining modules when
adding a feature to either of them:

| Purpose | Import from | Entry points |
|---------|-------------|------------------------|
| Find devices on the local network | `app.application.discovery` | `discover_axis_devices` |
| Describe connections and read results | `app.application.records` | `ConnectionSettings`, `DeviceRecord`, `DeviceSummary`, `DiscoverySnapshot`, `HealthSnapshot` |
| Save and select local registrations | `app.application.storage` | `DeviceRegistry`, `default_config_path` |
| Identify a device or read its information | `app.application.operations` | `identify`, `read_health`, `list_apis`, `list_interfaces`, `read_interface`, `parameters`, `list_events`, `list_accounts` |
| Read the applications on several devices, and compare them with a folder of packages | `app.application.operations`, `app.application.application_overview` | `read_applications`, `compare_applications`, `newest_packages` |
| Receive live events | `app.application.operations` | `listen` |
| Validate and review account changes | `app.application.accounts` | `validate_account_username`, `prepare_account_change`, `AccountChange`, `AccountChangeResult` |
| Execute an approved account change | `app.application.operations` | `apply_account_change` |
| Start and stop sirens, lights and profiles | `app.application.operations` | `start_siren_and_light`, `stop_siren_and_light` |
| Start, stop and configure sirens and lights (Siren and light configuration API) | `app.application.operations` | `start_siren_light_pattern`, `start_siren_light_profile`, `stop_siren_light_tasks`, `change_siren_light_task`, `set_siren_light_default_beam_shape`, `check_siren_light_health`, `set_siren_light_maintenance_mode`, `add_siren_light_profile`, `remove_siren_light_profile`, `add_siren_light_profile_function`, `remove_siren_light_profile_function`, `change_siren_light_profile_function` |
| Describe, call and follow the methods of an interface, such as the intercom's | `app.application.operations` | `interface_methods`, `call_interface_method`, `follow_interface_method` |
| Convert data for safe display/export | `app.application.operations` | `normalize_payload` |
| Handle application failures | `app.application.errors` | `ErrorKind`, `OperationError`, `StorageError`, `next_step` |

`discover_axis_devices` only returns network observations. Applications that
choose to trust local announcements can explicitly pass those results and the
scan's timezone-aware start time to `DeviceRegistry.refresh_discovery`.
It atomically refreshes matching registrations without logging in or creating
new registrations. It preserves aliases, credentials, connection policy,
missing metadata, and newer observations; link-local-only results retain an
existing non-link-local primary and save a fallback without retrying it.
`DeviceRecord.discovery` and `DeviceSummary.discovery` expose the immutable,
credential-free `DiscoverySnapshot`. Discovery-only changes do not invalidate
an account-change review; changing the connection host does.

For example:

```python
from app.application.operations import read_health
from app.application.records import DeviceRecord, HealthSnapshot
from app.application.storage import DeviceRegistry
```

Import these names from the modules above, not from `app.application` itself. A
saved registry is optional: callers can construct a `DeviceRecord` from
connection settings instead. These operations open and close their own
connections; they do not borrow an integration's existing `AxisDevice` session.

Handle feature availability and failures. Use exception types for library errors,
and `OperationError.kind`/`outcome_unknown` for application recovery decisions,
rather than matching human-readable error messages.

`list_apis` preserves advertised API fields and adds an optional `interface_name`
when the library has a handler for that API ID. It discovers this binding locally,
without initializing or probing that handler. Consumers must allow optional
fields; APIs without a corresponding handler omit the binding.

`read_interface` returns a handler's items. When a handler's useful data is not
its items, such as MQTT settings or the Siren and light API's capabilities and
running operations, give it one composed read in `read_interface` that returns
a dictionary of named parts from a single connection. The CLI's `api read`, the
CLI commands built on it, and the web client's interface dialog then show the
same data.

Use `prepare_account_change` and `apply_account_change` for review, authorization,
and device identity checks when changing accounts. Lower-level device-library
account controls remain available to integrations that manage their own policies.

Scripts should use documented `axis` commands and output formats rather than
importing Python code from the CLI.

Changes to the device library's imports, signatures, result fields, connection
ownership, or error meanings require explicit compatibility review and relevant
release/migration documentation.

### Contracts and ownership

The functions above follow these state and connection ownership rules.
`DeviceRecord.summary()` returns an immutable
`DeviceSummary` with no login username/password. `OperationError.kind` uses
`ErrorKind`; `outcome_unknown` means a write may have completed without a clear
response from the device. An HTTP error status without its own kind (anything
but 401, 403, 404 and 405, `ServerError` included) is `ErrorKind.RESPONSE`,
and the message ends with "The device answered HTTP <status>."
`OperationError.http_status` keeps that status.

A handler's `update()` returns False alike for a refused login and for an API
the device does not have. When an operation cannot go on without the data, raise
`await _unavailable(device, message)` from `operations/connection.py`: it asks
the device once more, and names the login when that is what failed.

`next_step(error, request_log=...)` gives the one thing to try after a failure,
by kind (and by status for 5xx replies), or None for invalid input, conflicts
and unknown outcomes. Each frontend shows it after the error: the CLI prints
`Next step: …` under `Error: …`, and the web server appends it to the message
with `device_error_text`, for commands and uploads alike, unless the command
replaced the message with its own advice, or the failure is a connection or
timeout, whose web messages already say what to check. An event stream keeps
its own words for those as well, so it uses `with_next_step`.
`request_log` names that frontend's request log in its own words. Write an
operation's message to say what failed, and leave the advice to `next_step`;
when a new kind needs advice, add it there, not to individual messages.

Device requests are recorded in the application layer, never in the device
library: `app.application.diagnostics` traces the app's own aiohttp sessions,
redacts secrets before anything is kept, and stores the latest requests per
device address, with the request body and the reply's body once it is read,
while `record_device_requests(log)` is active. `redact_body` in
`app.application.redaction` hides the secrets of requests and replies alike.
A body may be cut short, so it finds them without parsing. When a new shape can
carry credentials, add it there with a case in `test_redaction.py`. An ID whose
name only looks like a secret, such as `CredentialId`, is named in `_IDENTIFIERS`
there, and then shows everywhere. The CLI's
`--trace` and the web server's Device requests panel both read such a log.

Application functions can be awaited directly: they do not prompt, print, exit,
start an event loop, or choose a selected device. The CLI owns its runner; other
consumers own their loop. Finite application operations own and close their
HTTP sessions. A listener owns its subscription and stream until cancellation or
failure, and releases them before returning. Cancellation is not a successful
empty result. Cancelling a dispatched write cannot undo it and may leave its
remote outcome uncertain; read the account state before deciding whether to retry. Finite HTTP
requests retain existing session timeout defaults; consumers can set an outer
`asyncio.timeout` budget. Stream startup has a 30-second limit. There is no
implicit persistent connection, polling, or retry.

| State | Owner and contract |
|-------|--------------------|
| Saved registrations | Local registry; reads are snapshots, not live health |
| Credentials | Connection records; never expose them as presentation state |
| Observed health | Read-only result with the requested target, reported identity, and read time |
| Connections/subscriptions | Operation/listener that created them |
| Selected device, pending edits, displayed data | Presentation adapter |
| Proposed account change | Read-only description of the reviewed device and action; no passwords |

Resolve aliases before starting work. A later selection change must not retarget
an operation or relabel its result. Do not merge stored connection settings with
runtime configuration: runtime configuration includes a live HTTP session.
Do not create a second mutable cache of handler state without defining refresh,
invalidation, and ownership first.

Registry writes lock and read the latest file before atomic replacement.
Credentials-only and alias-only updates preserve unrelated changes. Full-record
upserts are intentionally last-writer-wins; reads and old records are not
transactions. File locks do not serialize remote changes by another administrator.
Registry mutations currently require POSIX locking. Credentials remain plaintext
at rest, protected by owner-only files rather than encryption.

### Safety, errors, and compatibility

Share validation, descriptions of proposed changes, and device execution, not prompts or
screens. Preview must not contact a device, read a password, or write. Application
apply requires explicit authorization, and deletion requires confirmation.
Each proposed change records its reviewed serial, address, and connection settings;
friendly alias/model changes do not invalidate it. Apply also verifies live
device identity before writing, so address reuse cannot silently target another
device. Resolving a changed alias is not authorization to operate on another
device. Password collection and terminal
confirmation belong to the adapter. Lower-level library controls remain available
without imposing interactive policy on integrations.

Application errors expose safe categories and messages, never credential-bearing
transport causes. Consumers can distinguish unsupported features, permissions,
authentication, connection/certificate failure, timeout, invalid input, malformed
responses, and unknown operation failure. A failed write may still have changed
the device: report that uncertainty, read the current state, and never automatically retry.
Redaction belongs at application display/export boundaries, not in the underlying
device models. Preserve useful library data for integration consumers.

Before adding or moving functionality:

1. Identify its responsibility, consumers, and state/lifecycle owner.
2. Search for existing behavior and choose the lowest appropriate layer.
3. Verify dependency direction and, for the device library, public import paths.
4. Preserve CLI output shapes, exit statuses, and device-library contracts.
5. Add focused tests for the changed behavior and update this guide if needed.

Use existing mocks for failures, device identity checks, cancellation, cleanup, and
concurrent persistence. Test library/application imports without UI dependencies.
Coverage is not evidence of hardware compatibility, usability, or accessibility;
record real-device and human validation separately and state untested limitations.

`read_health` captures its initiating target before awaiting and returns UTC
`observed_at` with separately observed serial/model/product/firmware. A differing
observed serial is not proof that the registered device is healthy: consumers
must display that identity discrepancy, not relabel the result as another
selection. It does not silently update local registration or maintain a cache.
Reads/streams snapshot connection settings, including the redaction password,
so later edits cannot alter transport or leak previously received credentials.
Stream callbacks run synchronously on the operation's loop: adapters should
enqueue bounded work rather than block them or perform UI updates from arbitrary
threads. Cancelling the listener releases its stream and subscription.

### Handler initialization phases

Handlers declare the phases they participate in via `handler_groups` on the `ApiHandler` subclass. The three phases are:

- `API_DISCOVERY` — initialized after API discovery completes.
- `PARAM_CGI_FALLBACK` — initialized from parameter CGI support when not listed in API discovery.
- `APPLICATION` — initialized after application loading.

Override `should_initialize_in_group()` to customize eligibility within a phase. See [`axis/interfaces/light_control.py`](axis/interfaces/light_control.py) for a concrete fallback example.

A handler that nothing reads at startup waits for its first use. Make it a
`cached_property` of `Vapix` that imports its module, as `Vapix.intercom` does, and do
not create it in `Vapix.__init__`. Home Assistant loads the library when it starts, and
Python generates code for every dataclass that is loaded, about 0.3 ms for each. A test
fails for a new handler that is created at once without a reason, and for a module that
is loaded before somebody uses it.

When the device's properties tell whether it has the API, `listed_in_parameters` looks
that up in `vapix.params` when somebody asks, as `IntercomHandler` does. Do not add a
field to `PropertyParam` for it, since that is read for every device at startup.

### Adding a Device Configuration API

Device Configuration has its own discovery catalog and is not loaded during
device initialization. When adding an API:

1. Compare the published API documentation with the device-provided
   documentation, model, and OpenAPI specification when available. Inventory
   the properties and operations, their request and response shapes, and
   permissions. Record omissions, conflicting documentation, and unresolved
   schema questions rather than inferring defaults or claiming full support.
   Treat device-provided data as untrusted and review it before sharing.
2. Put request and response models in `axis/models/device_configuration/` and
   the handler in `axis/interfaces/device_configuration/`. Extend
   `DeviceConfigurationHandler`, declare the configuration API ID and major
   version, and register the handler on `DeviceConfiguration` as an
   `_handler` attribute. Preserve the existing
   `device_configuration.<name>` interface naming. Use the configuration
   catalog and its released-version, endpoint, and freshness checks rather
   than CGI API discovery; do not add automatic initialization.
3. Validate advertised paths using the existing helpers. Surface authentication,
   permission, unsupported, and malformed-response errors. Invalidate cached
   settings when discovery is refreshed or a write is attempted; a failed write
   may have changed the device. Send writes and side-effecting actions once,
   report uncertain outcomes, and read current state before deciding on a retry.
4. Document supported API and firmware versions and the evidence for them.
   Do not assume that older firmware uses the same methods or payloads. State
   what was not verified on a physical device.
5. Check that advertised versions appear in the web APIs list and that the
   registered interface is discoverable. Decide explicitly which implemented
   operations need CLI or web controls; discovery alone does not provide
   controls. Follow [Web interface behavior and ownership](frontend/web/FRONTEND_DESIGN.md)
   for source labels, freshness, and interactions.
6. Add focused tests for catalog support and registration, versions and paths,
   request and response shapes, invalid input and failure responses, and cache
   freshness. Test writes and actions for single-attempt behavior and uncertain
   outcomes, and cover any new CLI or web interactions. Use existing fixtures;
   distinguish mocked results from real-device validation.

### Offering the methods of an interface

An interface with many methods, such as the Intercom service, needs no commands and
no view of its own. `app.application.operations.interface_methods` describes the
methods from the library's types and docstrings, and both frontends call them with
the library's names: `axis api call`, and the interface's dialog in the web client.
Write commands and a view for an interface only when the work with it needs more
than one call at a time, or a layout that shows what a list of values cannot.

- Name the module and its handler in `INTERFACES` there. They are only loaded when
  somebody asks for the methods. Reading the interface then hides only passwords, since
  its other fields are there to be read and changed.
- The name of a method says what it does. `get_` only reads the device, `subscribe_`
  follows it, and any other one changes it or makes it do something. The handler sends
  through a `_read` and a `_change` of its own, as `IntercomHandler` does, so that a
  change is sent once. A test compares the names with which of them a method uses.
- A method that starts with `set_` or `update_` belongs to the `get_` method with the
  rest of its name: it reads the current values. When that one needs an ID, the one in
  plural that returns all of them by their ID is used, and `id` says which one.
- What is left out of an object keeps its value. An `update_` method sends only what
  is given, as the device does the rest. For a `set_` method the object is read first,
  and what is given is put on top of it, unless Axis documents that the device keeps
  what is left out. Then name it in `_KEEP_THE_REST` in that module. A password that
  is sent along in this way is only kept for the same login: `_LOGIN` there names the
  fields that say where it goes, and for whom.
- Explain a method, an object and a field where they are declared in the library. That
  is the help that both frontends show.

### Terminal UX guidelines

- Resolve the device before other inputs; keep its identity visible.
- Prefer recognition over recall: show valid, numbered choices for catalogs.
  Sort names naturally and keep choice numbers stable while filtering.
- Explain each input's purpose, format, and example; show finite allowed values,
  defaults, and how to skip optional fields. Never ask for an unexplained internal name.
- Label live network checks separately from offline or previously discovered data.
- Separate names from descriptions visually; do not rely on color alone.
- Make Back and Ctrl-C cancellation explicit. Cancellation must not submit
  unfinished commands or reuse an unconfirmed target.
- Preserve preview defaults and hidden secret input; confirm remote writes
  with the target and consequences. Do not add network reads to offline previews.

### Writing descriptions readers can use

These rules apply to contributors and coding agents across the repository:
module, class, function, test, fixture, CLI help, and documentation descriptions.

- Start with the purpose: what the code lets a caller or user do, and which
  device feature or data it handles. Do not just repeat its filename or class name.
- Use plain language first. Keep precise API and protocol names where needed,
  but explain their practical meaning instead of relying on architecture jargon.
- Describe what the implementation actually does. Distinguish cached data from
  a fresh network read, saved settings from device state, and reviewing a change
  from applying it when that distinction matters.
- Mention important limits or responsibilities when useful: who opens and closes
  connections, whether passwords are included, or whether a call changes a device.
  Do not imply encryption, rollback, automatic recovery, or hardware support that
  the implementation does not provide.
- Test and fixture descriptions should explain the scenario or setup and why it
  matters, not say only "test function" or "mock response."
- Read the implementation before editing its description. Fix copied feature
  names and incorrect return or side-effect claims. Keep already clear wording
  and relevant official VAPIX references; avoid decorative rewrites.
- Keep the first sentence brief. Add detail only where it helps a reader use the
  code correctly. Documentation changes should not change behavior or package
  structure.

For example, describe application operations as:

> Read device information, manage accounts, and receive events for Axis
> applications. Each async operation opens and closes its HTTP connection; these
> functions do not display terminal prompts.

This explains the purpose and connection lifetime instead of relying on
"presentation-free, session-owned operations."

## Adding a new API handler

The module of an interface converts what the device sends, whether it is a raw
string, XML, JSON or JSON-RPC. Those who use the library only meet its own objects,
names and errors. A shared module converts for several interfaces only when they
have the same source, as `param_cgi` does for the parameter groups. Name an API as
Axis does, and use the handlers, items and errors that the library has before
adding another kind: a refusal that the device explains is an `ApiError`, whatever
it looks like when it is sent.

Start from real responses. For a VAPIX JSON API, read them from a registered
device with `axis api probe PATH METHOD`, or with Probe an API… in the web
client's APIs view, and base the models and test fixtures on them instead of
only on the documentation's examples.

1. Add a model in `axis/models/<name>.py` — dataclass(es), enums with `_missing_` fallbacks, and any parsing helpers.
2. Add a handler in `axis/interfaces/<name>.py` — extend `ApiHandler`, declare `api_id`, `handler_groups`, and implement `_api_request()`.
3. Register the handler on `Vapix` in [`axis/interfaces/vapix.py`](axis/interfaces/vapix.py): in `__init__` if it is read at startup, and otherwise as a property that waits for its first use; see [Handler initialization phases](#handler-initialization-phases).
4. Add tests in `tests/test_<name>.py` using the async fixtures and HTTP mocking layers from [`tests/conftest.py`](tests/conftest.py).

### JSON that is read, changed and sent back

Some APIs have many objects inside each other and take them back when a setting is
changed, such as the Intercom service and the Call service. Declare them as
`JsonObject`s from `axis/models/json_object.py`, which read and write themselves:

```python
@dataclass(frozen=True)
class PinConfiguration(JsonObject):
    """How a PIN is entered, which has to match the access control system."""

    pin_length: int | None = json_field("pinLength")
    """Digits, at most 32. With 0 there is no PIN."""
```

- `json_field` has the device's name for a field, and the type says how it is
  converted. Every field can be `None`: the device did not send it, or it is left out
  of a call. Anything that the library does not know is kept in `other`.
- A text with documented values has their enumeration beside `str`, as in
  `CardTypeName | str | None`, since Axis can add values and a device can have others.
- One that has an ID is an `ApiItem` as well.
- Say below a field what its name does not. Give the arguments of the handler's
  methods the same types.
- Test each method against its documented call and reply, and keep a sample that has
  every documented field, so that a field that is missed fails a test.

## Coding conventions

### Enums

Always provide a `_missing_` fallback that returns a safe sentinel (`.UNKNOWN`) and logs a debug-level warning for unrecognized values. Do not raise:

```python
@classmethod
def _missing_(cls, value: object) -> MyEnum:
    """Set default enum member if an unknown value is provided."""
    LOGGER.debug("Unsupported value %s", value)
    return MyEnum.UNKNOWN
```

### Input normalization

Normalize and coerce enum fields at the constructor boundary, typically in `__post_init__`:

```python
def __post_init__(self) -> None:
    self.web_proto = WebProtocol(self.web_proto)
    self.auth_scheme = AuthScheme(self.auth_scheme)
```

### XML and event parsing

- Use `xmltodict.parse()` with `process_namespaces=True` and the relevant `namespaces` mapping.
- Always normalize the parsed root to a `dict` before traversing — never assume a fixed shape.
- Use the `traverse()` helper in [`axis/models/events/event.py`](axis/models/events/event.py) for nested key access.

To support a new event topic, add it to `EventTopic` in the same file, and to the
tables below it when they apply. RTSP, WebSocket, MQTT and the events made from a
device's declarations all read them, so a topic means the same everywhere:

- `TOPIC_TO_SOURCE_ITEM` and `TOPIC_TO_STATE_ITEM`, when its events have several
  source or data items. Name the one that identifies the event and the one that is
  its state. Never rely on the order in which a device sends them.
- `KNOWN_FALSE_STATES`, when it has a word of its own for that nothing goes on,
  and `TOPIC_TO_INACTIVE_STATE`, so that an event made from a declaration starts
  there.

Use what a device really sends as test data: `axis events listen --all --json` for
events, and `axis events list --json` for declarations. Leave out serial numbers
and IDs that belong to the device.

### Type annotations

All code must pass strict `mypy` (see `[tool.mypy]` in `pyproject.toml`). Key requirements:

- `disallow_untyped_defs = true` — annotate every function/method.
- `disallow_any_generics = true` — avoid bare `list`, `dict`, `tuple`; use parameterized forms.
- Guard imports only needed for type checking with `if TYPE_CHECKING:`.

This project uses PEP 695 syntax for new or updated typing code:

- Use class type parameters instead of `Generic[...]` base classes.
- Use `type` statements for aliases instead of assignment-style aliases.
- Do not introduce new module-level `TypeVar(...)` declarations when class or function type parameters are sufficient.

### Request and response contracts

Request classes are part of the public typing boundary and must keep static and runtime decode contracts aligned.

- Use `ApiRequest[ConcreteResponse]` for decoded/read requests.
- Set `response_type = ConcreteResponse` on every decoded/read request class.
- Use `ApiRequest[ApiResponse[bytes]]` for write/raw-byte requests.
- Set `response_type = BytesResponse` on every write/raw-byte request class.
- Do not rely on implicit `response_type` defaults.

If an interface method intentionally preserves a legacy `bytes` return type, unwrap `.data` at the handler boundary rather than changing `Vapix.api_request()` semantics.

## Tests

Use the nearest relevant test file for any behavior change:

| Code | Tests |
|------|-------|
| Device library | `tests/test_<area>.py`, for example `tests/test_mqtt.py` |
| Device applications such as VMD4 | `tests/applications/` |
| Device parameters | `tests/parameters/` |
| `frontend/app/application/` | `tests/app/application/` |
| `frontend/app/cli/` | `tests/app/cli/` |
| `frontend/app/web/` | `tests/app/web/` |

Device operations (`frontend/app/application/operations/`) have one module per
feature, and their tests mirror them in `tests/app/application/operations/`, for
example `ports.py` and `test_ports.py`. Callers use the package,
`operations.set_port_state`; a test that replaces something an operation uses
patches the module where it is used, such as `operations.connection.AxisDevice`.
The tests' `conftest.py` provides a saved device (`record`) and a fake device
(`device`).

When a second test file needs the same fixture, move it to the nearest shared
`conftest.py`. Put shared functions in that folder's `helpers.py` instead of
importing them from another test file; a test checks that test files do not import
each other.

Keep an example device response in the test file that uses it. When a second file
needs it, move it to `tests/response_fixtures.py`. Event XML is in
`tests/event_fixtures.py` and RTP packets are in `tests/packet_fixtures.py`.

### Fixtures

Reuse the async device fixtures from [`tests/conftest.py`](tests/conftest.py):

- `axis_device` for single-device tests.
- `axis_companion_device` for companion/multi-device tests.

### HTTP mocking layers

Choose the fixture layer based on test scope and assertion needs:

- Prefer `mock_api_request` for tests backed by an `ApiRequest` model class.
- Prefer `aiohttp_mock_server` for most new direct endpoint tests.
- Prefer `http_route_mock` for single-device route-registration tests.
- Use `http_route_mock_factory` only when you need explicit multi-device binding.

| Fixture | Use when | Avoid when |
|---|---|---|
| `mock_api_request` | Model-backed request/response tests where method/path come from an `ApiRequest` class | Transport-side effects, multi-route flows, or tests not centered on a single request class |
| `aiohttp_mock_server` | Direct endpoint/static payload tests, custom handler tests, payload/body capture tests | Complex route-sequence tests that benefit from fluent route registration |
| `http_route_mock` | Common single-device route-registration tests with call-history assertions | Multi-device tests |
| `http_route_mock_factory` | Multi-device or explicit device-binding route-registration tests | Single-device tests where `http_route_mock` is simpler |

Use `mock_api_request` as the default for model-backed tests:

```python
from axis.models.api_discovery import ListApisRequest
from tests.conftest import MockApiResponseSpec


async def test_api_list(mock_api_request, axis_device):
    mock_api_request(
        ListApisRequest,
        response=MockApiResponseSpec(json={"data": {"apiList": []}}),
    )

    await axis_device.vapix.api_discovery.get_api_list()
```

Use `MockApiResponseSpec` when the response should not be inferred from the
request content type, or when the request model uses an explicit-only content
type such as SOAP:

```python
mock_api_request(
    SomeSoapRequest,
    response=MockApiResponseSpec(content=b"<xml />"),
)
```

Use `MockApiRequestAssertions` to verify request params, headers, or encoded body
without leaving the request-class abstraction:

```python
from tests.conftest import MockApiRequestAssertions, MockApiResponseSpec


mock_api_request(
    SomeRequest,
    response=MockApiResponseSpec(text="ok"),
    assertions=MockApiRequestAssertions(
        params={"camera": "1"},
        headers={"X-Test": "true"},
    ),
)
```

Use `aiohttp_mock_server` for most new direct endpoint tests:

```python
async def test_something(aiohttp_mock_server, axis_device):
    server, requests = await aiohttp_mock_server(
        "/axis-cgi/example.cgi",
        response={"data": []},
        device=axis_device,
    )
    assert server.port == axis_device.config.port
    assert requests is not None
```

Use `http_route_mock` for route-registration tests:

```python
async def test_handler(http_route_mock):
    http_route_mock.post("/axis-cgi/example.cgi").respond(
        json={"apiVersion": "1.0", "data": []}
    )
```

Use `http_route_mock_factory` for multi-device tests:

```python
async def test_multi_device(
    http_route_mock_factory,
    axis_device,
    axis_companion_device,
):
    mock = await http_route_mock_factory(
        axis_device,
        axis_companion_device,
    )
    mock.post("/axis-cgi/example.cgi").respond(json={"data": []})
```

When registering a route with `data=...`, body matching is strict. A request body
that does not match the registered payload will not hit the route (it will return
404 from the mock server). Use `data=` only when you intend to assert request-body
shape; otherwise omit it to match only method/path.

When using `Route.respond()`, map response type to the correct keyword:

| Content-Type | `respond()` kwarg |
|---|---|
| `application/json` | `json=` |
| `text/plain` | `text=` |
| `text/xml` | `text=` |

```python
http_route_mock.post("/axis-cgi/...").respond(json={"data": ...})
```

For advanced options like `capture_payload`, `capture_body`, and route-spec dictionaries, use [`tests/conftest.py`](tests/conftest.py) as the source of truth.

If you override shared fixtures in a test module (for example `http_route_mock`),
document the reason in the fixture docstring so the scope difference is explicit to
future contributors.

### Async tests

`asyncio_mode = "auto"` is configured — write `async def test_*` without any extra decorator.

Do not expect an order between things that run at the same time, such as two tasks
that each read a file in a thread. They usually finish in the same order, but not on
a busy machine. Compare them with `sorted()`, unless the code promises the order.

### Future extraction policy

The current recommended architecture is the hybrid pattern already in this repository:

- Shared route/dispatch behavior in support modules (for example [`tests/http_route_mock.py`](tests/http_route_mock.py)).
- Fixture exposure and loading in [`tests/conftest.py`](tests/conftest.py).

Do not extract test support to a standalone pytest plugin yet. Revisit extraction only when all gates are met:

1. Shared fixtures are adopted in roughly 30-40% of eligible tests.
2. Fixture API remains stable for at least two weeks (no semantic/parameter changes).
3. A clear maintenance owner is identified.
4. There is concrete reuse demand outside this repository, or a proven local scaling issue that cannot be addressed by reorganizing `tests/conftest.py`.

If extraction is justified later, extract locally first while keeping `tests/conftest.py` as the loading surface. Separate packaging/release workflows are out of scope until local extraction proves stable.

## Pull request workflow

- All changes go through a feature branch and pull request. **Never commit directly to `master`.**
- Create a branch from the latest `master`:

  ```bash
  git checkout master && git pull
  git checkout -b feat/<short-description>
  ```

- Keep each PR focused. Don't mix unrelated fixes or refactors.
- When a change adds or changes a pattern, component, API, or convention, update the documents that state its rules in the same PR, so the next extension follows a clear rule. "Documentation Kept In Step" in `.github/copilot-instructions.md` lists where each kind of rule lives.
- If pre-existing tests, typing, or linting fail for reasons unrelated to your change, note that clearly in the PR description rather than fixing unrelated code.
- Ensure all required checks pass (Ruff, mypy, pytest with 100% coverage) before requesting review.
