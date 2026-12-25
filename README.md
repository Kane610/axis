# axis

Python library for reading information, controlling features, and receiving
events from Axis Communications devices, with a command line and web client
developed in the same repository.

## Library and application boundaries

The repository holds two projects:

| Path | What it is | Published |
|------|------------|-----------|
| `axis/` | The device library, used by Home Assistant and other integrations | Yes, as `axis` on PyPI |
| `frontend/` | The `axis` command line and web client, built on the library | No |

`pip install axis` installs only the library. The app is developed and run from
this repository; see [Command-line interface](#command-line-interface).
Home Assistant and other integrations can continue using `AxisDevice`,
configuration, handlers, models, events, and transport directly. Their public
imports and handler initialization phases are unchanged.

`app.application` provides functions shared by the CLI and web application:
find devices, save their connection settings, read device information, and manage
accounts. It is internal to this repository and can change between releases; other
projects should use the device library.
The shared functions do not display menus or manage screen selection, and work
without Click, prompt_toolkit, or a terminal.

The CLI supplies terminal commands, prompts, and output around these functions.
The web application calls the same async functions while managing its own
screens and event loop; it does not execute CLI commands or reuse terminal
prompts. The device library does not import application or UI code.
Shared application functions do not import CLI or graphical UI code.

The authoritative [contributor and agent architecture contract](CONTRIBUTING.md#shared-applications-and-separation-of-concerns)
describes placement, public APIs, state ownership, dependencies, compatibility,
and safety. Device protocol models remain separate from application records and
screen state. This separation does not regroup models/interfaces/VAPIX
or introduce a new device-capability layer.

See [supported Python APIs and import paths](CONTRIBUTING.md#supported-python-apis-and-import-paths)
for what stays compatible. Existing device library imports remain supported.
The Python code behind the CLI and web client (`app.application`, `app.cli`, and
`app.web`) may be moved or removed without notice.

Within this repository, code that uses saved devices looks like this:

```python
from app.application.operations import read_health
from app.application.records import HealthSnapshot
from app.application.storage import DeviceRegistry, default_config_path


async def inspect_registered_device(identifier: str) -> HealthSnapshot:
    record = DeviceRegistry(default_config_path()).resolve(identifier)
    return await read_health(record)
```

The caller runs the event loop; the operation opens and closes its HTTP session.
`HealthSnapshot` records which saved device was requested, what identity the device
actually reported, and when the information was read in UTC.
`DeviceRecord.summary()` omits login credentials. Saved device details do not prove
that a device is online. If the reported serial differs from the saved one, show
that mismatch rather than treating the connection as healthy. These functions
do not keep a cache or refresh data automatically.

Use `prepare_account_change` to describe a proposed account change without
contacting a device or storing its password, then display its `preview()`.
Only after explicit authorization should an application
await `apply_account_change(..., authorized=True)`; deletion additionally needs
`confirmed=True`. Supply a password only if the reviewed change includes a password
change. Apply rejects changed device or connection settings and checks the device's
serial over the network before writing. `AccountChangeResult.payload()` returns
the reviewed change with its status set to applied. `change_account`, which it calls to
make the change, does not enforce these review steps.

`OperationError.kind` identifies the type of failure without exposing login details.
`outcome_unknown` means a write may have reached the device but its response was
lost or unclear. Do not retry that change automatically:
read the account state before deciding what to do next. Cancelling a dispatched
write also cannot undo it and may leave an uncertain outcome. No raw transport causes
or credential-bearing traces are exposed by application boundaries.
Discovery closes its network resources even if starting or stopping the search
fails. Saving device settings uses a local file and blocks until the update is
complete. Writes use POSIX file locks; credentials are stored as plaintext in
owner-only files, not encrypted. GUI-specific and cross-platform storage choices
remain future work.

### Output port events on older devices

Some older devices, such as the AXIS Q7401, let you control outputs but send no
events for them. Turn on output port events before starting the stream to follow
those outputs too:

```python
device.event.subscribe(on_output, topic_filter=EventTopic.PORT_OUTPUT)
device.enable_events()
device.enable_output_port_events()
device.stream.start()
```

Each output is reported once with its current state, and then every time it changes.
The event's `id` is the port's ID in `device.vapix.ports`, and `is_tripped` is true
while the output is active. Load the ports first with `device.vapix.initialize()`.

This keeps one extra connection open to the device. Nothing happens on devices
that have no outputs, use the I/O Port Management API, or list relay events. If
the connection is lost, the library connects again after 15 seconds and reports
outputs that changed. A pulse that starts and ends while disconnected is not seen.
The feature follows the
[VAPIX I/O port API](https://developer.axis.com/vapix/network-video/input-and-outputs/)
documentation and has not been tested on a real device yet.

### Events of intercoms

An intercom sends events about its calls, keypad, card reader, door, and entry list.
`event.state` is the value that says what happened, and `event.values` has all of
them, such as the other party of a call:

| `EventTopic` | `event.state` |
| --- | --- |
| `CALL_STATE` | A `CallState`: idle, calling, ringing, or active |
| `CALL_STATE_CHANGE` | A `CallStateChangeReason`, such as no answer |
| `CALL_DTMF` | The call in which a code was entered; `event.id` is the DTMF event |
| `CALL_NETWORK_QUALITY` | The device's `WarningLevel` for a call |
| `CALL_INCOMING_VIDEO`, `INTERCOM_INCOMING_VIDEO` | The device's `VideoRelay` for a call |
| `INTERCOM_CALL_STATE`, `INTERCOM_CALL_SESSION` | A `CallState`, with the contact and the reason in `event.values`. The first also has `TriggerSource`, which is `Button` for the call button |
| `INTERCOM_MAIN_STATE` | A `MainState`: idle, keying, or in conversation, which starts when a call is made, with `Presence` in `event.values` |
| `INTERCOM_KEYPAD_STATE` | A `KeypadState`: what the keypad waits for |
| `INTERCOM_KEY_PIN` | The code that was entered |
| `INTERCOM_RFID`, `INTERCOM_RFID_LONG` | The ID of a card, and of a card that is held longer, with its number and type in `event.values` |
| `INTERCOM_ENTRY_LIST_GRANTED`, `_DENIED`, `_CUSTOM` | The ID of the credential in the entry list |
| `INTERCOM_DOOR_STATE` | `0` or `1` |
| `INTERCOM_RFID_UART` | The device's `UARTbusy`, `0` when it is not |
| `INTERCOM_CONFIGURATION_CHANGED` | None; the event itself is the message |

The device leaves codes, card IDs and card numbers empty in its events, unless
`SensitivePINEventEnabled` and `SensitiveRFIDEventEnabled` are on in its intercom
configuration. The event still tells that something was entered or shown.

`CallState` and `CallStateChangeReason` are in `axis.models.call_service`, and
`MainState` and `KeypadState` in `axis.models.intercom`. Axis can add values, and
`event.state` then has the device's own text.

Pressing the call button makes a call, so an integration can use it as a doorbell.
`is_tripped` is true from the first ring until the call has ended. Look for the
calling state, so that it does not ring again when somebody answers:

```python
from axis.models.call_service import CallState
from axis.models.event import EventTopic


def on_call(event):
    if event.state == CallState.CALLING:
        print("Somebody is at the door")


device.event.subscribe(on_call, topic_filter=EventTopic.CALL_STATE)
```

No call comes if the button is turned off or has nobody to call. The topics and
their values come from the event declarations of a real intercom and from the
[Call service](https://developer.axis.com/vapix/intercom/call-service-api/) and
[Intercom service](https://developer.axis.com/vapix/intercom/intercom-service/)
documentation. A call from the button of a real intercom gave the states calling,
active and idle in `INTERCOM_CALL_STATE` and `INTERCOM_CALL_SESSION`. The other
events of a call have not been followed on a real device yet.

### Intercom service

`device.vapix.intercom` has every method of the
[Intercom service](https://developer.axis.com/vapix/intercom/intercom-service/):
the settings of an intercom and its card reader, the cards and keys that were
used last, registered readers, a door controller, and the lights, sounds and
pictures that a visitor gets.

```python
from axis.models.intercom import (
    CardReaderConfiguration,
    Configuration,
    PinConfiguration,
    UIHighLevelFeedback,
)

intercom = device.vapix.intercom
configuration = await intercom.get_configuration()

# Change two settings and leave the others as they are.
await intercom.update_configuration(
    Configuration(
        presence_timeout=20,
        card_reader_configuration=CardReaderConfiguration(
            pin_configuration=PinConfiguration(pin_length=6)
        ),
    )
)
await intercom.set_ui_feedback(highlevel_feedbacks=[UIHighLevelFeedback.ACCESS_GRANTED])
```

- Nothing is read when the device is initialized. Each method contacts the device,
  and `intercom.supported` tells whether the device lists the service.
- A field that is `None` was not sent by the device, or is left out of a call. A
  field that the library does not know is in `other`, and is sent back. A real
  intercom has some that Axis does not document, such as `EntryListConfiguration`.
- Fields hold the device's own text. The enumerations in `axis.models.intercom`
  name the values that Axis documents, and `get_service_capabilities()` tells
  which of them the device supports.
- A refused call raises `ApiError` with the device's code, such as
  `ter:InvalidArgVal`, and its reason.
- `call("GetConfiguration")` takes and returns JSON data by the service's own names,
  also for a method that the library does not know.
- `inject_tag()` and `inject_key_sequence()` act as a card and as key presses, so
  they can open a door or make a call. They are sent once, as is every method that
  changes something.

The service has a WebSocket of its own. It sends the same events as the ordinary
event stream, with the time that `get_tag()` and `get_last_key_sequence()` take,
and it also tells when somebody calls the service:

```python
async with intercom.subscribe_websocket(
    topics=[EventTopic.INTERCOM_RFID], functions=["SetUiFeedback"]
) as notifications:
    async for notification in notifications:
        print(notification)
```

Reading the settings and following events have been tried on a real intercom. The
other methods follow the documentation only. It does not say how the WebSocket is
signed in to: the library uses the same login as for the device's other addresses,
which that intercom accepted.

### Call service

`device.vapix.call_service` has every method of the
[Call service](https://developer.axis.com/vapix/intercom/call-service-api/): it
makes, ends and follows calls, and sets up SIP and its accounts, what DTMF tones
do, calls to a video management system, and the audio codecs.

```python
from axis.models.call_service import VMS_CALL, SIPAccount, SIPConfiguration

calls = device.vapix.call_service
call_id = await calls.make_call("sip:6002@example.com")  # or VMS_CALL
print((await calls.get_call_status(call_id)).call_state)  # such as "Calling"
await calls.terminate_call(call_id)

await calls.set_sip_configuration(SIPConfiguration(sip_enabled=True))
account_id = await calls.set_sip_account(
    SIPAccount(user_id="6001", password="secret", registrar="192.0.2.1")
)
```

- It works as the Intercom service does: nothing is read at startup, a field that
  is `None` is left out, `other` has what the library does not know, a refused call
  raises `ApiError`, and a method that changes something is sent once.
- `make_call()` is the service's method `Call`, as `call()` calls any method by the
  service's own names.
- A method for several things, such as `get_sip_accounts()`, reads all of them when
  it gets no IDs. Those that write return the IDs that the device gave.
- Read an account before you change it, and write all of it. Axis does not document
  what happens with a field that is left out, nor for the settings of VMS calls.
  `set_sip_configuration()` keeps what is left out.
- What is read can have the passwords of accounts, proxies and TURN servers.
- Subscribe to `EventTopic.CALL_STATE` to follow calls; see
  [Events of intercoms](#events-of-intercoms).

The implementation follows the documentation and has not been tested on a real
device yet.

### Firmware management

The device library exposes `device.vapix.firmware_management` for status,
supported API versions, upgrade, commit, rollback, purge, stopping automatic
rollback, factory default, and reboot. Upgrade accepts an open binary stream
and optional reset and automatic commit/rollback settings. Firmware management
requires administrator access; mutations are sent without automatic Basic
authentication fallback, so authenticate the connection with a read first when
using automatic authentication. A successful request does not verify that a
subsequent reboot or upgrade completed. See the
[VAPIX firmware management API](https://developer.axis.com/vapix/network-video/firmware-management-api/)
for device-side consequences and supported options.

For older devices, `upgrade_legacy()` sends one binary stream to
`firmwareupgrade.cgi`, preserving settings unless `factory_default=True`.
It returns the unstructured response bytes, not a confirmed firmware version.
See the [VAPIX legacy upgrade API](https://developer.axis.com/vapix/network-video/system-settings/#axis-os-upgrade).

### Sirens and lights

On devices whose API discovery lists `siren-and-light`, such as strobe sirens,
`device.vapix.siren_and_light` reads the stored profiles during initialization
(its items, by name). It also reads what the sirens and lights can do
(`get_capabilities()`) and what is running now (`get_status()`), and starts and
stops them:

```python
from axis.models.siren_and_light import Signal, SirenAndLightFunction

sirens = device.vapix.siren_and_light
capabilities = await sirens.get_capabilities()
pattern = capabilities.siren_patterns[1].name  # such as "Siren: Evac"

started = await sirens.start(siren=Signal(pattern=pattern))
await sirens.stop(siren_id=started.siren_id)
await sirens.start_profile("Alarm")  # a name from sirens.keys()
await sirens.stop_all([SirenAndLightFunction.SIREN])
```

Pattern names, intensity levels and profile names differ between devices, so
read them from the device instead of writing them by hand: patterns from
`get_capabilities()` and profiles from the handler's items. Once the profiles
are loaded, `start_profile()` raises `ValueError` for a name that is not among
them, without contacting the device. Colors are text; `LightColor` lists the
known ones, and a color missing from it can still be sent. A device can have
functions besides `siren` and `light`, such as `AudioLED` in profiles, which are
kept by name in `Profile.signals`. Starts and stops are sent once, without
retries, and raise `ApiError` with the device's code and message when it refuses
them, for example for an unknown pattern. Reads outside initialization raise it
too. The API requires an operator or administrator account. Reads are tested on
a real device; starts, stops and running status follow the
[VAPIX Siren and light API](https://developer.axis.com/vapix/network-video/siren-and-light/)
documentation and have not been tested on a real device yet.

### Basic Device Info configuration

The Device Configuration framework can manage anonymous access to the existing
Basic Device Information CGI API. Discovery is separate from CGI API discovery
and is not loaded during device initialization:

```python
config = device.vapix.device_configuration
await config.refresh_discovery()
info = config.basic_device_info_handler
if info.supported and await info.update():
    print(info["0"].allow_anonymous)  # Cached value
```

`refresh_discovery()` raises on discovery failures. `discovery_fresh` distinguishes
a current catalog from one that has not been loaded or could not be refreshed.
Only released Basic Device Info v2 APIs are used. `info.get_allow_anonymous()`
reads the property from the device without updating the cache.
`await info.set_allow_anonymous(False)` changes the device setting; `True` allows
anonymous access, while `False` may affect existing anonymous clients. Writes
require administrator privileges and do not retry automatically with Basic
authentication, so authenticate with a read first when using automatic
authentication. `info.data_fresh` becomes false when discovery is refreshed or
a write is attempted; call `info.update()` to refresh the cached value. If a
write result is uncertain, read the setting before deciding whether to retry.

The write uses the payload shown in the
[Basic Device Info API documentation](https://developer.axis.com/vapix/device-configuration/basic-device-info-api/).
Its property payload differs from the general Device Configuration API example;
device-side behavior and older-firmware PUT compatibility have not been verified.

Device Configuration discovery can also fetch a selected API version's
advertised Markdown documentation, model, and OpenAPI specification:

```python
docs = await device.vapix.device_configuration.documentation("mdnssd", "v2")
print(docs.version, docs.doc, docs.model, docs.rest_openapi)
```

This performs read-only requests without loading configuration values. All three
links must be advertised as paths under `/config/discover/apis/`; redirects,
unsafe paths, missing documents, and invalid UTF-8 raise errors. Treat device
documentation as untrusted and review it before sharing.

### mDNS-SD configuration

The mDNS-SD Device Configuration API exposes its enabled state and friendly
name, and can ask the device to discover services on its local network:

```python
config = device.vapix.device_configuration
await config.refresh_discovery()
mdns = config.mdnssd_handler
if mdns.supported and await mdns.update():
    print(mdns["0"].enabled, mdns["0"].friendly_name)
    devices = await mdns.discover(["_axis-video._tcp"], scan_seconds=2)
    for found in devices:
        print(found.friendly_name, found.ipv4_address)
```

`get_enabled()` and `get_friendly_name()` read live values without changing
the cache. `set_enabled()` and `set_friendly_name()` change device settings;
disabling mDNS-SD may prevent network discovery of the device. These operations
and discovery require administrator access. The discovery scan duration must
be 1–15 seconds. Writes and discovery are sent once, without automatic Basic
authentication retry; authenticate with a read first when using automatic
authentication. A write invalidates `mdns.data_fresh` even if its outcome is
uncertain. Refresh before deciding whether to retry.

The Python API supports writes and discovery. The web interface can also edit
the enabled state and friendly name; the CLI exposes the settings read-only.
See the [mDNS-SD API documentation](https://developer.axis.com/vapix/device-configuration/mdns-sd-api/).

### Siren and light configuration

The Siren and light configuration API (`siren-and-light` v2) is the Device
Configuration successor of the Siren and light API above. Like the other
Device Configuration APIs it is found through configuration discovery and is
not loaded during device initialization:

```python
from axis.models.device_configuration.siren_and_light import (
    Duration,
    DurationUnit,
    PatternSettings,
)

config = device.vapix.device_configuration
await config.refresh_discovery()
sirens = config.siren_and_light_handler
if sirens.supported and await sirens.update():
    configuration = sirens["0"]
    for name, function in configuration.functions.items():
        print(name, function.function_class, list(function.patterns), function.tasks)
    task_id = await sirens.start_pattern(
        "Siren", "Evac", PatternSettings(duration=Duration(DurationUnit.SECONDS, 10))
    )
    await sirens.stop_task("Siren", task_id)
    started = await sirens.start_profile("Alarm")  # a name from configuration.profiles
    await sirens.stop()
```

One read returns every function (such as a siren and a light) with its
patterns, running tasks, beam shape, power mode and health-check support, the
stored profiles, and maintenance mode. A function on limited power allows the
intensities in `Pattern.intensities_limited`. Besides starting and stopping
patterns, tasks, functions and profiles, the handler changes a running task's
intensity, beam shape or threshold, sets a light's default beam shape, runs a
function's health check (which may sound or light it up), starts and stops
maintenance mode, and adds, changes and removes profiles and their functions.
`start_at` schedules a start on functions that report
`scheduled_start_supported`.

Names, task IDs, ranges and settings are checked before anything is sent and
raise `ValueError` without contacting the device; read the allowed values from
the configuration instead of writing them by hand. Every change is sent once,
without retries, and marks the cached configuration stale (`data_fresh`), so
read it again with `update()`. A refusal the device reports in its reply raises
`ApiError` with the device's code and message; an unreadable reply raises
`ResponseError`, and the outcome is then unknown. All operations require an
operator or administrator account.

The models follow the device-provided documentation, model and OpenAPI
specification of version 2.0.0 (state released), which match the
[Siren and light configuration documentation](https://developer.axis.com/vapix/device-configuration/siren-and-light-configuration/).
Only the catalog entry and that documentation were read from a real device;
reading the configuration and every change are tested against mocked replies
and have not been tested on a real device yet. A refusal sent with an HTTP
error status is reported by that status, without the device's error code.

## Local web interface

The planned web interface behavior and shared interaction patterns are
documented in [the frontend design](frontend/web/FRONTEND_DESIGN.md).

The local web interface discovers and saves devices, reads device information, and
browses device APIs and interfaces. Run it with Python 3.14 or newer from this
repository: use `uv run axis web` after development setup, or choose
**Open web interface** from the `uv run axis` home menu. Both automatically open
the browser. The CLI's `--config` option selects the device registry:
`uv run axis --config PATH web --port 8766`. Ctrl-C stops the server and
returns to the menu when launched there.

To see which commands are slow, start it with `uv run axis --debug web`. The
terminal then shows one line per browser command: its name, how long it took,
how many HTTP requests it sent to the device, and whether it succeeded. The line
contains no device names, addresses, or arguments. When two browsers ask for the
same read at once, the device is read once and the second browser's line counts
0 requests.

The server prints a private URL and waits up to 10 seconds for an existing
authorized tab to reconnect before opening your default browser. A suspended
or delayed tab may reconnect later, after another tab has opened. Stop the server with
Ctrl-C. The link contains an access token; do not share it. The token persists
in an owner-only file next to the selected registry so an existing tab can
reconnect after restart. Removing that file while the server is stopped revokes
the old link; the next start creates a new token. Opening a new private link in
an existing tab reconnects it without requiring a reload. By default the server
listens on IPv4 loopback only, so only this computer can open it. Use
`axis web --port 8766` to choose another port.

To open the interface from another computer on your home network, start it with
the address to listen on and the names other browsers will use:

```bash
axis web --bind 0.0.0.0 --allow-host axis-server.local --allow-host 192.168.1.20
```

`--bind` with a specific address, such as `--bind 192.168.1.20`, accepts that
address without `--allow-host`. The server refuses requests under any name it
was not given, and the private URL's token is still required. It prints one URL
per name and does not open a browser. The connection is plain HTTP unless you
add `--certfile cert.pem` (and `--keyfile key.pem` if the key is separate),
which serves HTTPS; browsers warn about a self-signed certificate. Without
HTTPS, anyone on the network who can watch the traffic can read the token and
your device data, so use plain HTTP only on a network you trust, and do not
expose the port to the internet. The **Open web interface** menu entry always
serves this computer only.
The local registry stores device credentials as plaintext in owner-only files.

The web application uses an authenticated local WebSocket. Device details
shown in the saved list are not a live health check. At server startup, the
server attempts a device-information read for every registered device using
its saved credentials; open a saved device to refresh it again. The last known
verified identity and firmware are retained when a device is offline or other
views are invalidated. Partial reads retain previously known fields, so some
details may be older than the last check. Saved and discovered devices appear in a single vertical list,
with an address and MAC address when available. Discovered rows also show the
advertised model when available. Saved rows use an alias, discovered name, or
model as their label, falling back to the serial number, but never append a
separate model field. A reported serial mismatch is displayed as a warning.
Saved device rows show only `IP/host - MAC/serial - current version`
as metadata, omitting the version when none is known; Updates rows show
`IP/host - MAC/serial` and the installed version beside the image choice. The version is the last
known value, not a live health check; firmware suggestions remain in Updates
and the upgrade dialog rather than adding advisory lines to the device list.

The **Events** view streams decoded device events while it is open, including
unknown and normally filtered topics. It prefers the advertised WebSocket event
API and falls back to RTSP if that connection fails; otherwise it uses RTSP.
The view keeps the latest 1,000 events in memory, not in the saved device cache.
Select **View all events** or a topic button to inspect that history. Topic
buttons remain available while the view is open even if their events age out of
the history. Unrecognized topic bases are listed by their full topic.
**Download events**, above the log and in each topic, saves what the view holds
as a JSON file with one event on each line, for example to attach to an issue
about a topic that the library does not support. For more than the view keeps,
use `axis events listen --all --json`.
The status line shows whether events arrive over WebSocket or RTSP, including
when the view fell back to RTSP. Events missed during a disconnection cannot be
recovered. If events arrive faster than the browser receives them, the oldest
pending events are dropped and the view shows how many; the stream continues.
The stream stops when you leave the view. After a connection failure, select
**Retry** to start it again.
Event values may contain device data; login details and sensitive fields are
redacted before they are sent to the browser. ONVIF reference tokens that
identify a source or profile, such as `VideoSourceConfigurationToken`, are shown,
and so is the `CredentialId` of an intercom's entry list.

Interface inspection errors identify the failing model decoder and source line
when available, without including device parameter values.
PTZ parameter groups without a default camera produce no camera entries and log
a warning rather than preventing inspection of the other interfaces.

**Check online** in Updates or a device's firmware view looks up its model in
the public Axis MPQT and PACS repositories over HTTPS, then reads only
`latest/ver.txt`. Results distinguish **Latest published** from locally available
images; a newer online release alone never enables an upgrade. Release tracks,
upgrade paths, hardware compatibility, and signatures are not verified by this
check.

**Published releases** on each Updates model card and in a device's firmware view
opens the model's releases in their own dialog, grouped by release track
(major.minor) with the newest first. Each track shows its latest release and
expands to its older ones. The installed version is marked green when it is the
latest release and orange when a newer one is published. Each release has a
**Download** button that saves its image for this model into the firmware
folder, with progress on the same row. **Release folder** at the top of the
dialog opens the matching repository directory. Release listings are read on request and reused for ten minutes; a version
must appear in the listing before its folder is read.

Checks run on the local server and continue after closing a browser. Devices
sharing a model share the lookup. Successful versions, timestamps, and model
folders are cached beside saved device views; failed attempts retain the last
successful result as stale. Exact folder matching preserves product generations;
missing or ambiguous models and network failures are reported explicitly.
No device credentials, addresses, or serial numbers are sent to the repository.

In Server settings, **Online firmware checks** can enable **Check automatically
once daily** (off by default). The server checks for due models once a minute.
Manual attempts for the same model are coalesced within one minute; model
listings are cached for a day. Clearing saved device-view data also clears online
results. These checks do not download firmware images or install updates.

For a newer online release, **Download <version>** saves the pinned version to the
configured **Firmware images** folder; **Download** beside a listed release's image
does the same for any published release, older ones included. Downloads continue when the pane or browser
closes; progress and failures appear in Updates and the device firmware view.
Each release downloads as its own job, so several can be queued at once. The server
downloads two at a time and queues the rest, shares a request for a release already
downloading, bounds images to 1 GiB, and uses the existing catalog inspection and matching rules
before publishing a complete file. Embedded version and device metadata are checked
when available; older, unrecognized formats retain explicitly unverified filename
hints. It never replaces an existing file. This is not signature verification or an
upgrade-path recommendation.
After downloading, select the local image and review the normal upgrade action;
nothing is installed automatically. Clearing saved views or stopping the server
cancels unfinished downloads and removes temporary files; completed files remain.
Download progress is kept for the server lifetime, not across server restarts.

In a saved device's **Interfaces** view, **Restart device** requires explicit
confirmation and administrator credentials. The server verifies the saved
serial and uses firmware management when advertised, otherwise `restart.cgi`.
“Restart requested” does not confirm the reboot completed. If the outcome is
unknown, check the device before trying again.

On devices advertising firmware management, open **firmware_management** from
**Interfaces** or **APIs** to read firmware status and manage upgrades,
commit, rollback, purge, automatic rollback, and factory defaults. These
operations require administrator credentials and explicit confirmation.
Choose a local `.bin` image (up to 1 GiB) for upgrades, or configure a
server-side firmware folder under **Server settings → Firmware images**.
The folder is scanned automatically and can be rescanned there. The
Updates view and upgrade dialog show suggestions based on image metadata or
filenames and saved device model and hardware information; this information may
be stale. Images equal to the last known installed version are omitted, and
images whose versions cannot be compared are labeled separately. Older images
appear only in the upgrade dialog, marked as a downgrade. Keeping settings is
not supported when downgrading, so choosing an older image selects a hard
factory default by default and the button reads **Downgrade to <version>**.
The other reset choices stay available and show a warning. Clearing saved view data also removes the last-known
identity. Older images may use an undocumented header as a hint. These matches
and image signatures are **not verified** and do not establish compatibility.
The device must validate the firmware. Server files are copied into a private
temporary snapshot and checked against the reviewed digest before upgrading;
the device identity and available hardware information are checked again.
The firmware view shows the running version and its commit state first, then
only the facts the device reported, with the raw status under **Details**. Its
actions are grouped: **Commit** (only while the firmware is uncommitted),
**Upgrade**, **Roll back** to the previous version, and a **Danger zone** for
purge and factory default; each names the API method it calls. The upgrade
dialog walks through choosing an image, what will happen, and the options,
which stay folded behind a summary until opened.
Starting an upgrade
purges the previous firmware even if the upgrade fails. Rollback restores the
previous configuration but not application data. Factory defaults and upgrades
with reset options may remove or reset applications; a hard reset also resets
network settings. The device may reboot or become unreachable. If an outcome
is unknown, check the device before retrying.

Devices without modern firmware management use the legacy upgrade endpoint,
selected before any write. Their installed version comes from verified device
identity; modern status fields, commit/rollback actions, and automatic
commit/rollback options are unavailable. Legacy upgrades support preserving
settings or a hard factory reset, not a soft reset. A legacy upload response
does not confirm success: individual uploads report an unconfirmed outcome,
while Updates verifies the saved serial and target version by read-back.
Failed or uncertain modern writes never fall back to a legacy write.

Open **Updates** beside **Server settings** for the software on all registered
devices. It has two parts, **Firmware** and **Applications**. Both can be
searched, for a device or for a model or an application. **Update selected (N)**,
**Select all eligible** and **Clear selection** then only concern what is shown.

**Applications** lists each application (ACAP), the devices that have it, and
their versions. A device whose version is older than a package in the ACAP
folder shows the newer version, and a newer package that does not suit a device
says why, such as another architecture. **Needs attention** shows applications
with a newer package, and **All applications** everything that is installed. All
devices are read when the part is first opened, and again with **Check
devices**; a device that cannot be read says why and keeps what was read before.
**Open** opens the application on that device, where it can be started, licensed
or removed, and closing the device leads back to the list.

Applications with a newer package are selected from the start, with the newest
version that suits the device. Another version can be chosen on the row, or for
all devices in the heading of the application. **Update selected (N)** updates
them on all their devices, and **Update** on a row only that one. Each device is
read again first. The confirmation lists every update with what is known about
its package, such as a missing signature, and names the devices that are left
out because they did not answer. The device makes the last checks itself, and an
interrupted or failed update can remove both versions. An update counts as done
when the device reports the new version.

A package from another vendor has a warning triangle. It is never chosen by
itself, but it can be chosen like any other. A device refuses such an update
when the vendor ID differs. **Remove the old application first if the vendor
differs** in the confirmation then removes the application, with its data and
settings, and installs the package. The new application may have to be started
afterwards.

Installing an application that a device does not have and downgrading are done on
the device. `axis applications list` and `axis applications update` do the same
as this part from the command line.

**Firmware** groups devices by model: each model card shows the latest
published version, whether it is in the firmware folder, its releases, and the
model's download, and lists its devices below. **Needs attention** shows known
newer matches; **All devices** also shows devices with unknown comparisons or
no matching images. A device with an image to choose has a firmware selector and
an individual **Update** action, and one without says why. The highest known
newer release is selected initially; unknown comparisons require explicit
selection. Uncheck a device to exclude it from **Update selected (N)**, or use
**Select all eligible** and **Clear selection**.

**Park** hides a device from **Needs attention** until firmware newer than the
newest version known for it at the time is published or added to the folder.
The server saves parked devices in the `[web]` settings of `config.toml`.
**All devices** shows a parked device with **Unpark**, and a parked device is
never selected for **Update selected (N)** by default.

The confirmation lists every selected device and image and warns about
simultaneous outages. A device that does not answer, or has uncommitted
firmware, is left out with the reason. Batch upgrades use no factory reset and the
device's automatic commit/rollback defaults, and never downgrade. Use the
per-device upgrade dialog for a downgrade or for custom reset or
commit/rollback options.

In both parts, devices are updated one at a time by default. Choose **In
parallel** and a maximum number of simultaneous updates, or **All at once**, to
update several. One batch runs at a time: while firmware is updated,
applications wait, and the other way around.

The server owns each batch, so closing the dialog or reconnecting a browser
does not stop it. Once started, Updates shows only the batch's devices, version
transitions, state graphics, and active elapsed timers (queue waiting time is
excluded). An update that failed says why. Finished timers disappear; Details
retains durations, filenames, and diagnostic messages. A bottom summary reports
result counts and batch duration.
**Back to available updates** returns to selection and acknowledges the result.
The Updates button shows running, successful, failed, mixed/unverified, skipped,
or unavailable status even while the dialog is closed. Queued devices can be
excluded individually;
**Stop remaining queue** skips all unstarted jobs without cancelling started
upgrades. A successful upload alone does not mean success: the server waits up
to ten minutes for the saved serial and target firmware, and reports
**Awaiting commit** when commitment is not confirmed. For an application it
reads the device's list, for up to two minutes. Uncertain writes are
never automatically retried. Keep the local server running: job history is
memory-only, and server restart neither restores nor resumes a batch. A batch
can include up to 1,000 updates.

After a firmware upload, read-only HTTP probes run about every two seconds with a
two-second timeout. Any HTTP response establishes reachability, not identity or
upgrade success. The server immediately publishes device-response and
verification stages to authenticated browsers, then verifies the saved serial
and target version with separately bounded reads. Successful verification
refreshes saved identity without a redundant device read.
**Check unresolved devices** repeats verification for unconfirmed or
awaiting-commit results; it never uploads anything again.

Select **Applications** in the device navigation (or **applications** in
Interfaces) for an overview of installed apps, their status, version, signature,
and confidently assessed updates. Select an app to see its vendor, license,
bundled status, resources, compatible OS versions, and controls when reported.
When available and the app is running, its
configuration page opens on the device in a separate tab and may require a separate
login. Starting and stopping run directly when selected; restarting or
uninstalling requires confirmation. All actions require administrator credentials. Uninstalling
also removes the app's data. If an action's outcome is unknown, refresh and check
the app before trying again.

Select **Manage licenses**, choose the application, and select or drag and
drop a license file (up to 1 MiB); confirm before uploading. Installed valid or
invalid license keys can also be removed after confirmation. The
upload uses the `fileData` form field observed on AXIS OS 12.11; older firmware
may use a different format. License contents are not sent over the WebSocket.
If a license change has an unknown outcome, check the app before retrying.

To install an application, open **Install application**, choose or drag and drop
an `.eap` package (up to 1 GiB), or select an applicable package
from the configured server catalog, and confirm. Suggested applications use
compact list rows showing vendor, version, signature information, and any need
for review. Select an application row to see its versions, then select a
version row to open package details and choose it. Installation and updates share
the same package details, with technical metadata available on expansion.
Application lists are alphabetical; each application's versions remain newest
first. Version rows distinguish **Newest**, declared incompatibility,
incomplete verification, and downgrades without recommending a package.
Installation's **Device requirements** section contains architecture, SDK,
unsigned-policy, and RAM guidance; selected-package warnings stay visible.
A separate **Selected application** summary identifies the selected catalog
package or uploaded file and offers **Change selection**. Uploaded files are
not inspected locally for compatibility. Catalog installation lists only apps not already installed, and
rechecks that before upload. The device's reported
hardware architecture and supported SDKs are shown to help select a compatible package; other
application requirements still apply.
The **Allow unsigned applications (AllowUnsigned)** toggle reflects the actual
device policy when supported. Changing the toggle opens a confirmation step;
the policy changes only after confirmation.
Allowing unsigned applications weakens security. If a
policy change has an unknown outcome, refresh the policy before retrying.
A matching package may upgrade or downgrade an existing app; a
failed or interrupted upgrade can remove both versions. Newly installed apps
are not started automatically. After a catalog installation or update, the web
interface checks that the device reports the selected version and shows its
running state. A stopped application has an explicit **Start** action.
For uploaded files, it reports observed device changes without claiming the
uninspected file's identity was verified. Failed readback or a missing/different
version leaves an explicit unverified-outcome message; uploads are not retried.
Installation requires administrator credentials
and temporarily uses local disk space for the package. If the result is unknown,
check the device's applications before retrying. Devices that require digest
`auth-int` without `auth` cannot be used for streamed installation.
Signed-package verification may temporarily require approximately twice the
package size in available device RAM.
Upload error 2 means the package signature is missing or invalid; obtain a
correctly signed package from the application vendor.
Upload error 27 means the package and installed application have different
vendor IDs; obtain an upgrade from the original application vendor. Check the
installed application before retrying. In a catalog upgrade, the versions
dialog checks whether the application is still present. If it is, **Remove
and install** offers an explicitly confirmed replacement; removal deletes the
application's data and settings, and installation can still fail. If the
failed upgrade already removed it, the dialog offers installation instead.
The server checks the reviewed device, application, package snapshot, and
installation warnings before removal, then verifies absence and rechecks
compatibility before upload. If removal or the verification has an uncertain
outcome, installation stops and the application state must be checked.

In **Server settings**, browse for a folder or enter its absolute path on the
computer running the web server to catalog local `.eap` files. Browsing shows
directories accessible to the server, not folders on a remote browser's computer.
Select the folder and save the settings. The server scans the
folder at startup, every five minutes, and on request; it does not scan
subdirectories. The settings view shows available package metadata and scan
errors. Inspection is limited to 1 GiB per file and 256 MiB of expanded archive
data; packages exceeding these limits are reported rather than installed.
Application update checks run when the Applications list is loaded or
refreshed, not on a timer.

The Applications view reuses its last application list when revisited during the
same session. After a browser or server restart, it shows saved summaries and
refreshes them when first opened. Select the active Applications button to
refresh explicitly; reconnecting refreshes the active view. Refreshes keep
available content visible.
Writes recheck the reviewed device state before proceeding;
failed refreshes leave the cached list marked as out of date.
The Applications view checks the catalog for versions of installed apps.
The overview marks updates only when the assessment reports no warnings, and
labels them as candidates when verification is incomplete. This does not verify
signatures or guarantee compatibility. Open an app and use
**View versions** to review all its candidates in a dialog.
Version lists use the same compact rows for installation and updates;
choose a version to see its findings and available action.
For field definitions and schema differences, see the
[Axis manifest schema documentation](https://developer.axis.com/acap/reference/manifest-schemas/general-info/).
Packages with a different application name or known architecture mismatch are
hidden. Versions are ordered newest first using semantic version order, with
unrecognized versions last; warnings do not change version order. The web
interface also sorts received versions before caching and displaying them in
installation and update lists. The first
five are shown initially. Assessments distinguish declared incompatibilities,
unknown information, items for review, and checks not performed. Schema v2
declares compatible AXIS OS ranges and a vendor ID; older or unknown schemas
cannot establish OS compatibility from those fields. AXIS OS 12.10 and later
are expected to reject installations outside declared ranges. You can explicitly
confirm a package despite findings or choose a downgrade, but confirmation
cannot override the device's checks. Version comparisons use semantic versions;
an unrecognized version may be a downgrade.
An observed appended signature is reported as present but **not verified**;
other signature formats may be unknown. A matching vendor name does not verify
vendor identity, and the installed application's vendor ID is not available for
comparison. SDK metadata is displayed but not compared automatically. The device makes the final signature, vendor ID, and
compatibility checks. Updates are never installed automatically:
review and confirm each update. The server rechecks the saved device, installed
version, warnings and package contents before sending a private snapshot. New
catalog installations also recheck that the application is not already installed
and that its warnings remain unchanged. If
the warnings change, refresh and review them again. As with other
upgrades, a failure can remove both versions; check the device before retrying
an unknown outcome.

The line under **Axis devices** indicates the web app's connection to the local
server. It is green when connected, pulses orange while connecting or retrying,
and turns red when the app needs a valid access link. Hover over the heading for
the status text. With reduced motion enabled, the orange line stays steady.

The backend starts looking for Axis devices advertising over mDNS on its IPv4
network as it starts. The web app loads the saved list and uses the initial
scan if it is still running or recently finished; otherwise it starts a new scan.
Use **Server settings** to select the network interfaces used for web discovery,
or leave it on automatic to use all interfaces. Settings are saved alongside the
device registry and apply on the next web scan, including after server restart.
Selected interfaces that are down, missing, or have no IPv4 address are skipped
with a warning; if none can be used, discovery fails instead of silently scanning
other interfaces. Interface names are resolved to their current IPv4 addresses for
each scan. This setting does not affect terminal discovery, the address the web
server listens on, or how the operating system routes connections to saved devices.
Choose **Discover devices** below
the list in the **Devices** card to scan again.
The button shows the scan progress and result. Its dashed outline stays still
when reduced motion is enabled. Devices appear as their announcements resolve.
During a rescan, previous results stay visible. You can open a discovered
device and enter its credentials during the scan. **Test connection** and
**Save device** stay disabled until the final results confirm the device.
If the backend disconnects, the last discovered results remain visible but
disabled. A new scan reconciles them after reconnection.
New devices appear alongside saved devices with a different outline and a
**Discovered** label. Results that match a saved serial number or MAC address
do not get a second tile. Discovery announcements are unverified. A scan does
not log in, register devices, or update saved records.
An empty scan does not mean there are no devices on the network.

**Search devices** above the list finds saved and discovered devices by name,
model, firmware, address, serial number or MAC address.

Select a discovered device to open a form with the same **General**,
**Connection**, and **Advanced** sections as saved-device Settings. Enter its
credentials and an optional alias, then click **Save device**. The discovered
address is read-only, but you can change the protocol or port. HTTPS is selected
by default. Both forms show the port number (443 for HTTPS or 80 for HTTP by
default) and remember the last port for each protocol while the form is open.
Use **Test connection** in either form to check the current connection
settings without saving. For a saved device, the test also checks that the
reported serial matches the registration. The result stands under the buttons;
a failure is red and says what went wrong. A successful
test is required to register a device or save changed connection settings.
Editing a connection field clears the result; changing only the alias does not
require a test.
The saved-device modal opens on **Device information**, showing identity,
model, firmware, and read time rather than operational health checks. It also
shows all Basic Device Info properties, including architecture, brand, build
date, hardware ID, product details, SoC identifiers, and web URL. Empty
properties are shown as **Not reported**; older devices retain their
parameter-based identity summary when Basic Device Info is unavailable.
Use **Applications**, **APIs**, or
**Interfaces** below the device name to switch views; individual interface
buttons are inside **Interfaces**. Type in **Search APIs** or **Search
interfaces** to narrow a list by name or ID. The `basic_device_info` interface opens
**Device information**, sharing its data and refresh state rather than reading a
separate interface result. In **APIs**, an implemented API opens its existing
tab or interface modal. Basic Device Information opens **Device
information**, Application opens **Applications**, and other implemented APIs
share the same results, errors, and refresh state as their interface buttons.
The PIR sensor configuration modal also lets you edit a configurable sensor's
sensitivity from 0 to 1; after saving, it refreshes the device's reported value.
**Enter** in a field saves in this and the other editors.
The Siren and light modal shows what is running, with a Stop button for each
operation and Stop all; a form that sounds the siren with a pattern, intensity,
priority and duration chosen from what the device reports; and the stored
profiles with Start and Stop. Every start or stop reads the status again.
The Siren and light configuration modal shows the running tasks of every
function with Stop buttons, a running task's intensity and beam shape, and
Stop all; a form that starts a pattern on a chosen function with an intensity,
priority and duration from what that function reports; each function with
Stop, its default beam shape and, when supported, a health check; maintenance
mode; and the stored profiles with Start and Stop, their functions'
intensity and beam shape, and forms that add a profile or a function to one.
Removing a profile or one of its functions asks first. Every change reads the
configuration again.
The Intercom modal has what the [Intercom service](#intercom-service) offers, in
groups: calls and sounds, card types and card data, the connection to access
control, a door controller, and readers. Save sends only what you changed. You
can also read the last card and keys, act as if a card was shown or keys were
pressed, show a visitor something, and see **Activity**: the intercom's events, and
the calls that others make to the service, while it is open. What can open a door
or make a call asks first. **JSON and methods** has all settings as JSON, and calls any
method with the names that Axis documents. A password is never shown, and the
device keeps the one it has unless you type another.
The `call_service` modal has the [Call service](#call-service) in the same way: make
and end calls and follow what becomes of them, add, change and remove SIP accounts
and what tones in a call do, and change the SIP settings, VMS calls and audio codecs.
The legacy I/O port modal lets you edit the reported port configuration,
including input and output settings. Direction and usage can be changed only
when the port reports that it is configurable. Saving verifies the device and
previously displayed settings, then refreshes the port data.
Output ports also have an active-state switch. It shows the last device read,
checks the output and its state again before changing it, and refreshes after
the action; use Refresh to check for changes made elsewhere.
I/O Port Management also supports editing name, usage, direction, and normal
circuit state and switching outputs. Read-only ports cannot be changed; fixed
ports retain their direction. Changing direction or normal state cancels a
running sequence; an output's normal state can also change the circuit. The
displayed state is the last read, not live; writes are checked against the
reviewed port and followed by a refresh.
The API list stays behind a result modal, and closing it returns focus to the
API button. APIs without an implementation link to the device-provided HTTP or
HTTPS documentation URL in a new tab; those without a usable link remain visible
but disabled. While the modal is open, switching back to
a view or interface reuses its last successful result. Select **Refresh**, or the
active button again, to read it anew. API and interface inspection results are also kept in
browser memory when the modal is closed, and reused after a fresh identity read
confirms the saved serial and unchanged AXIS OS version. Application support
is checked using API Discovery, with legacy device properties as a fallback;
installed apps load only when Applications is opened, and installation
compatibility details load when the installation dialog is opened. Interface inspection
includes a snapshot of probe results and item counts; refresh it to check for
changes made elsewhere. Application and license changes, a device restart,
connection-setting changes, or a server disconnection discard these capability
snapshots. Installed applications and individual interface data are not retained
across modal sessions. A moving dashed outline marks the button while it loads
without moving the existing content. The modal starts at the top of the
**Devices** box and scrolls independently. Use **Close** or click outside the
modal to return to the list. **Esc** cancels an open question or returns from
Settings to the current view, and closes the modal otherwise.

Use **Settings** next to **Close** to edit a saved device's local alias,
address, port, credentials, protocol, or certificate verification. Clearing
the alias previews the default name in gray. An empty password field keeps the
current password. Re-enter it when changing the address, port, or protocol,
or turning off certificate verification. Axis verifies that changed
connection settings reach the saved serial number before replacing them.
These settings do not change the device itself.

When saving a device, the server connects using the selected protocol and port,
reads the device's serial number, and adds a local registration without replacing
an existing one. Prefer HTTPS because HTTP is not encrypted.
**Verify HTTPS certificates** is off by default to allow self-signed factory
certificates. Enable it if the device has a trusted certificate. If leaving
it off, check the address and continue only on a trusted network. Use the CLI
to register devices at manual addresses or with other connection settings.

Live reads can take up to 60 seconds. If a device cannot be reached, check its
saved address and port and network access from the computer running the server,
then select **Retry device information**, or **Refresh** in any view.

The frontend follows Home Assistant's TypeScript/Lit web-component approach,
using its Web Awesome fork for Axis controls, semantic CSS tokens, and automatic
light/dark styling based on your system preference. Typed WebSocket/data modules
are separate from presentation components. The app remains independent of Home
Assistant; no Home Assistant instance is needed.

The frontend is prebuilt for installation. Node.js and pnpm are development-only
tools, not requirements for running `axis web`. For frontend development, install
Node.js 24 and the pnpm version pinned in [frontend/web/package.json](frontend/web/package.json),
then run:

```bash
pnpm --dir frontend/web install --frozen-lockfile
pnpm --dir frontend/web exec playwright install --only-shell chromium
pnpm --dir frontend/web lint
pnpm --dir frontend/web format:check
pnpm --dir frontend/web test
pnpm --dir frontend/web test:e2e
```

`test` runs Vitest unit tests. `test:e2e` rebuilds and type-checks the frontend,
then tests the packaged application in a headless browser with mocked device
responses; no real device is required. Browser tests run independently across two
workers locally. CI splits the full suite across three runners with two workers
each; the **Frontend** check requires every shard to pass. Use `--workers=1` when
debugging a serial run, and install full Chromium without `--only-shell` for
headed browser debugging.
To only rebuild, use `pnpm --dir frontend/web build`.
Commit the updated assets and `frontend/web/pnpm-lock.yaml` alongside frontend changes.
The **Frontend** CI check installs locked dependencies, runs ESLint and Prettier,
builds and tests the frontend, and rejects stale packaged assets.
CI uses the Ubuntu runner's existing browser libraries rather than upgrading
system packages. On Linux hosts missing browser libraries, install them with
`pnpm --dir frontend/web exec playwright install-deps chromium`.
The compiled browser assets are committed in `frontend/app/web/static/`; the
frontend sources and tooling stay in `frontend/web/`. Neither is part of the
published `axis` package. To run both Python and frontend checks from a checkout, see
[Running checks](CONTRIBUTING.md#running-checks).

## Development setup

`uv` is required for development setup:

```bash
uv sync --locked --inexact --python 3.14 --all-extras
```

Or run the bootstrap script, which installs `uv` if needed and provisions the latest
uv-managed Python 3.14 patch in `.uv-python`:

```bash
./script/setup.sh
```

Setup preserves extra packages and refuses to replace a symlinked, malformed, or
incompatible `.venv`. Preserve or move the existing environment aside manually
before retrying. It also refuses a symlinked or invalid `.uv-python`.
Dependencies are locked via `uv.lock`. The prek hook installed by `./script/setup.sh`
automatically refreshes it when `pyproject.toml` or `uv.lock` is included in a commit.
If the hook modifies it, include the updated lockfile when retrying the commit.
CI rejects stale or missing lockfiles, even when local hooks are bypassed, and
runs checks with `--locked` to prevent implicit lockfile updates.

All repository maintenance and validation scripts live in `script/`.

To update Python and frontend dependencies, including major versions, run:

```bash
./script/bump_dependencies.sh
```

This updates runtime, CLI, build, test, and development requirements to stable
releases compatible with the current Python minimum, refreshes both lockfiles,
installs the updated dependencies, and rebuilds the frontend bundle. Exact Python
pins stay exact; minimum bounds advance, and existing major-version caps advance
to the next major. The Python requirement and pinned pnpm version are unchanged.
Node.js and either the pinned pnpm version or npm are required. If pnpm is not
on PATH, npm downloads and runs the pinned version without a global installation.
The shell script runs its Python helper in an isolated uv environment.
Frontend release-age, trust, and build
policies remain enabled; an upgrade may be held back or rejected by those policies.
Failures stop the script and may leave partial changes for review. Without
`--pr`, it does not commit or push. Review the diff and run `sh script/check.sh`
before committing.

To validate and publish dependency updates as a pull request:

```bash
./script/bump_dependencies.sh --pr
```

This requires Git and an authenticated GitHub CLI (`gh`). From the repository's
default branch at the same commit as `origin`, it creates a new dependency branch
and PR. From a feature branch with one open PR targeting the default branch in
the same repository, it reuses that branch and updates the existing PR. The
local branch must include the latest default branch and its own `origin` commits; existing feature commits
and any unpushed local commits are retained and pushed, not discarded.

It accepts a clean worktree or pending changes limited to `pyproject.toml`,
`uv.lock`, `frontend/web/package.json`, `frontend/web/pnpm-lock.yaml`, and `frontend/app/web/static/app.js`, including
staged changes, but not partially staged files. Review these edits before publishing; unrelated staged,
unstaged, or untracked files stop the script. It upgrades dependencies
and runs `sh script/check.sh`, including
Python, frontend, and installed-package checks. Only dependency manifests,
lockfiles, and the rebuilt frontend bundle are included in the new commit. New
PRs use the repository template and include passing validation results. Existing
PRs retain their title and description and receive a comment with the validated
commit and passing check results; no duplicate PR is created.
Index-only edits outside the validated working files must be resolved before a
new commit; no-op runs leave them untouched. Already committed local changes on
an existing PR branch are validated and pushed even when no further dependency
updates are available, without creating an empty commit.
You can run this after an initial local `./script/bump_dependencies.sh` run.
It reruns the updater to refresh the existing changes or complete an interrupted
update before validating and publishing them.
No generated file changes and no unpushed commits means no commit, push, new PR,
or validation comment.
A failed upgrade, check, or commit leaves changes on the feature branch for
review; the script does not stash, reset, retry, or bypass failures. If pushing
or PR creation fails, the
validated commit remains available for manual publication.
No-op runs also leave the new local feature branch in place. Full validation
requires the frontend test prerequisites, including Playwright Chromium and Zsh
for terminal tests.

To update dependencies, increment the library's integer release version, and open
a pull request:

```bash
./script/bump_version.sh
```

For example, version `75` becomes `76`. Version bumps still require a clean,
up-to-date default-branch checkout so retrying does not accidentally increment
an already edited release version again. They use the same full validation as
dependency PRs. The script always runs
the Python and frontend dependency updater described above, including major
versions while respecting compatibility and frontend safety policies. It bumps
the library version, refreshes both lockfiles, and rebuilds the frontend, then
commits all these changes together on a `release/bump-<version>` branch and opens
one PR using the repository template. The private frontend package version and
pinned pnpm version remain unchanged.
Pass a higher integer to select a release explicitly, for example
`./script/bump_version.sh 80`. Python dependency downgrades and prerelease
resolutions, and downgraded or newly prerelease direct frontend requirements,
are rejected. Existing unchanged frontend prerelease pins are retained.
Failures leave local changes for review rather than publishing an unvalidated PR.
The script does not merge the PR, create a GitHub release, or upload to PyPI;
the existing release-publishing workflow still runs when a release is published.
Publishing explicitly requests PyPI attestations. Before adding a protected GitHub
environment named `pypi` to the publish job, create and protect that environment
in repository settings and update the PyPI trusted publisher for this repository
and workflow to use the same environment name. Enabling the environment first
without updating PyPI's publisher can prevent releases; these settings are not
configured by this checkout.

`sh script/check.sh` validates a temporary copy with a separate locked Python
environment and frontend installation, and verifies that the frontend build
matches the packaged bundle. It does not replace the checkout's environments.

Run checks with `uv`:

```bash
uv run ruff check .
uv run ruff format --check .
uv run mypy axis frontend/app script
uv run ty check axis frontend/app
uv run pytest
```

Pull requests expose independent **Lint**, **Formatting**, **Typing**, and
**Tests** checks in GitHub, with the tests run on Python 3.14 and 3.15. A failed check does not prevent the
others from running. Ruff lint findings also appear as file-and-line annotations.
An additional **Typing (ty, advisory)** check runs alongside mypy without blocking
CI on ty failures. Its diagnostics appear as file-and-line annotations, and
failures produce an explicit warning. Mypy remains required.
Each test job uploads JUnit XML and XML/HTML coverage reports as an artifact named
after its Python version, such as `test-reports-python-3.14`, including when tests
fail.
The workflow run summary shows the test outcome, counts, duration, line coverage,
and configured coverage threshold. Missing reports are flagged explicitly.

Both type checkers are installed and pinned through the development setup above.
Ty checks the same `axis` package as mypy and ignores mypy's `type: ignore`
comments so its diagnostics remain independent. Pre-commit runs ty as an advisory
check with diagnostics always shown, without blocking commits on type findings.
Mypy remains required; ty setup or execution errors still block commits.

## Command-line interface

### Installation

The command line is part of the app in this repository and is not published to
PyPI. Run it from a checkout after `./script/setup.sh`:

```bash
uv run axis --help
uv run axis doctor
```

To install the `axis` command for everyday use outside the checkout, with
Python 3.14:

```bash
uv tool install --python 3.14 --reinstall --from ./frontend axis-app
```

To use Zsh completion against the development environment, activate `.venv` in
the current terminal with `source .venv/bin/activate`. This does not modify
shell startup. The library alone does not install the `axis` command, and
`python -m axis` only says where to find it.

### Discover commands

```text
axis
axis devices list|add|discover|alias|remove|credentials
axis device health
axis api list|interfaces|read|probe|documentation|browse
axis params show
axis events list|listen
axis accounts list|create|update|delete
axis siren status|patterns|profiles|start|start-profile|stop
axis siren-config status|patterns|profiles|start|start-profile|stop|task|beam-shape|health-check|maintenance|profile
axis intercom capabilities|status|config|reader|access|tag|keys|feedback|listen
axis applications list|update
axis firmware releases|download
axis doctor
axis web
axis completion zsh
```

Bare `axis` opens guided navigation on a terminal:

- **Use a device** lists saved devices before showing Health, APIs, Parameters,
  Events, Accounts, Sirens, Siren config, Intercom, Applications, and Firmware.
  Selection is offline; `s` changes the device inside these menus.
- **Manage saved devices** lists, discovers, registers, renames, updates
  credentials, or removes local registrations. Alias, remove, and credentials
  always ask for a device first, before other inputs, even if another device
  was previously selected.
- **Setup & diagnostics** provides Doctor and shell completion.
- **Open web interface** starts the local web server and opens
  the default browser. Ctrl-C stops it and returns to navigation.

Choose a menu item by number, or open the suggested command prompt with `c`.
Menu names and descriptions are separated by a visible ` | `, without relying
on color. Interface choices use the same separator before their live status.
Enter or `b` returns to the parent menu; Enter stays at home rather than exiting.
`e` explicitly exits. The command prompt accepts commands with or without the
`axis` prefix; `/back`, Ctrl-C, or Ctrl-D returns to navigation.
Tab displays suggestions as you type. History is disabled to avoid retaining
accidentally entered secrets. Menu shortcuts do not apply inside text fields.

Both paths use the same Click command definitions, validation, and async
operations. The guided path collects inputs and submits a canonical command;
it does not maintain a second parser or silently execute a selected mutation.
Device-targeted commands resolve their device before collecting any other
input; commands inside **Use a device** reuse that menu's visible selection.
Cancelling device selection never collects further inputs or runs the command.
Ctrl-C cancels prompted commands and operations, closes device resources, and
returns to the current menu. At a menu prompt it goes back; at the home menu
prompt it exits. Bare groups show help. `api browse` is terminal-only; scripts use
`api interfaces` and `api read`.
API and interface lists use case-insensitive alphabetical order, with embedded
numbers sorted numerically. Human-readable reads sort dictionary keys the same
way, including API Discovery results; list order and `--path` indices stay intact.
Guided **read** and **browse** share numbered handler choices from the previous
check for the same target in this session, labelled as previously checked.
Use `r` for an explicit live check or refresh, or `m` to enter a known handler
without discovery. Failed or empty checks still allow manual entry and retry.
Switching devices or changing the connection target clears the choices; no
interface checks run automatically before a read.
Choose a number or name, use `/text` to filter without renumbering (`/` clears),
or `m` to enter a handler name manually. Enter or `b` cancels selection.
Other guided inputs show allowed values or explain their purpose with examples;
optional fields explicitly say how to skip them. An empty alias clears it.
Doctor runs all checks, discovery scans for the default five seconds, and event
listening uses automatic transport without asking users to reconfirm those
defaults. The launcher prints the option and command path for customization
through its command prompt. Event listening still offers an optional topic.
Registration collects host, login name, and optional alias, then offers one
default-No advanced-settings step for port, protocol, certificate verification,
authentication, and companion mode. Skipping it preserves the canonical defaults,
including HTTPS certificate verification; disabling verification remains explicit.

### Devices and direct commands

Registrations remain in `~/.axis/config.toml`. Set `--config PATH` **before**
the command to use a different registry. Direct commands never prompt or guess
a target: use `--device` (or `-d`) with an exact serial or unique alias.
Only commands inside the launcher can inherit its visible selected device.

```bash
axis devices list
axis devices alias front-door --device B8A44F123456
axis api list --device front-door --json
axis api interfaces --device front-door
axis api read basic_device_info --device front-door --json
axis api read device_configuration.basic_device_info --device front-door --json
axis api read device_configuration.mdnssd --device front-door --json
axis api documentation mdnssd v2 --device front-door --json
axis api probe /axis-cgi/siren_and_light.cgi getCapabilities --device front-door
axis events listen --device front-door --stream-mode auto --json
axis --config /private/devices.toml devices list
```

`events listen` receives the topics that the library supports, as an integration
does. `--all` adds the others, and says how the library reads each event and when
it came. To record what a device sends, let it run while things happen on the
device:

```bash
axis events listen --device front-door --all --json > events.txt
```

`api documentation` fetches the selected Device Configuration API's advertised
Markdown, model, and OpenAPI specification as text in a JSON object; it does not
read settings, write files, or trigger actions. It fails rather than returning
altered documents if they contain credentials detected by the CLI's redaction
checks. Review the output before sharing it.

`api probe PATH METHOD` sends one read to a VAPIX JSON API that the library does
not support yet and prints the device's reply as it is, including an error the
device reports. Use it to collect real responses before writing a handler. It
posts `apiVersion` (`--api-version`, default `1.0`), `method` and optional
`--params` (a JSON object) to the device's own `/axis-cgi/…cgi` path, using the
saved login. Only `get…` methods are sent, the naming VAPIX uses for reads, so
a probe never changes the device; anything else is refused before a request is
made. The login password is redacted from the reply; review it before sharing.

The configuration interface reads the Device Configuration API's
`allow_anonymous` setting; `basic_device_info` reads the separate CGI identity
API. The web Interfaces view also shows Basic Device Info configuration read-only.

Use `axis` and choose **Manage saved devices**, then **add**, for hidden password
entry. After **discover** in the same launcher session, **add** offers the
scan's numbered devices and fills in the chosen host; `m` allows manual host
entry, and Enter or `b` cancels before any login prompts. Numbers match the
human-readable discovery table. These are unauthenticated announcements from
the last successful scan, not a new reachability check. A new successful scan
replaces the session choices; closing the launcher discards them. Login details
and transport settings are still requested explicitly. Discovery JSON is unchanged.
For scripts,
`devices add`, `devices credentials`, and account writes accept
`--password-file PATH`; keep that file private. Password arguments are
intentionally unsupported.

Device discovery is an explicit network action and never automatically
registers devices. It prefers non-link-local IPv4 addresses advertised by each
device and lists devices with only link-local addresses (`169.254.x.x`) last.
Those addresses require a suitable local network interface; discovery does not
prove that an address is reachable. If an interface reports "network is down",
the CLI warns that results may be incomplete; other interfaces continue scanning.

Running `devices discover` also refreshes **existing registrations** matched by
serial or MAC, never by their address or name. It saves the advertised name,
model, firmware, vendor/module information, addresses, and the successful scan's
start time as `last_seen`. Missing fields and devices absent from a scan are
retained; older scans cannot overwrite newer discovery observations.

Fresh non-link-local addresses update the saved connection host. If only a
link-local address is advertised, the saved non-link-local host (including a DNS
name) stays primary and the fresh address is saved as `link_local_host`.
Fallbacks are stored, not automatically retried. User aliases, credentials,
ports, protocols, and security settings remain unchanged. **Address refresh
trusts unauthenticated local discovery announcements**, so use it only on a
trusted network; matching an advertised serial/MAC is not proof of identity.
Discovery does not use saved credentials or log in to validate these updates.

`devices list` includes the saved discovered name and link-local fallback;
unaliased devices use their discovered name in the picker. Its JSON output adds
`name` and `link_local_host`; discovery JSON may also include `link_local_host`
when both address types are advertised. Refresh notices go to stderr.

`devices alias`, `list`, `credentials`, and `remove` are
local operations; removal does not delete a device or remote account.
Registration authenticates and discovers a real serial number. Re-registering
without `--alias` preserves an existing friendly name.
New HTTPS registrations verify certificates by default; use `--no-verify-ssl`
only for a trusted device with a self-signed certificate. Existing stored
transport and verification settings remain in effect for device operations.

Registry updates preserve unrecognized configuration keys and use locked,
atomic writes with owner-only credential-file permissions. Credentials are
still stored in plaintext at rest: protect the registry, password files, and
their containing storage. The CLI does not display those secrets.

### Safe account changes and output

Direct remote account writes require `--apply`. Without it, commands validate and
preview the intended change without contacting the device or reading a
password. Updates require an explicit `--privilege` so a password change cannot
silently downgrade an administrator. Account deletion additionally requires
interactive confirmation or `--yes` in scripts.
Applied account changes now also verify that the connected serial matches the
registered target before writing. A mismatch fails rather than changing another
device at a reused address.

Guided account changes collect the account, privilege, and password-change intent
before showing a credential-free preview with the device serial and host.
Only a final, default-No confirmation authorizes the write; deletion explicitly
names the account and target. Declining leaves the preview without submitting
anything or reading a password. Hidden password entry, when needed, follows
approval; cancelling it still submits nothing. Direct commands and the command
prompt retain their explicit `--apply` contract.
Interrupting approval or password entry reports that no account write was
submitted. Once execution has been handed to the application, interruption
conservatively reports that the outcome may be unknown and advises reading
accounts before retrying. It does not claim rollback, and never retries a write
automatically. Both interruption cases retain exit status 130 in direct use.

```bash
axis accounts create viewer --device front-door
axis accounts create viewer --device front-door --apply --password-file /private/password
axis accounts update viewer --device front-door --privilege viewer --apply --password-file /private/password
axis accounts update viewer --device front-door --privilege operator --apply
axis accounts delete viewer --device front-door --apply --yes
```

Password changes are required for creation and optional for updates. Omitting
`--password-file` on a direct update changes privileges only; guided updates
explicitly offer an optional hidden password change.

Finite results support `--json`: device/API/event listings are arrays, health
and mutation results are objects, account listings are keyed by username, and
interface/parameter reads return their structured values. Live events use
JSON Lines, one complete JSON value per line. Human results go to stdout;
diagnostics go to stderr. Failures do not emit empty success results.

Exit statuses are 0 (success), 1 (operation failure), 2 (usage error), and 130
(interrupted). Sensitive values are redacted from reads. `--debug` enables
safe CLI lifecycle diagnostics, not raw credential-bearing HTTP logging.

To see exactly what a command asked the device, add `--trace`
(`uv run axis --trace device health --device front-door`). When the command
ends, also when it fails, stderr lists each request sent to each device, oldest
first: method, path with query, status (or the error name when no answer
came), time in milliseconds, and under it the body sent and the body received.
A reply shows only when it was read whole, which is how device API replies are
read; streamed downloads are left out. Values whose name looks secret
(passwords, tokens, keys, usernames), in query strings, JSON, form fields,
`name=value` lines and XML, and Basic or Bearer tokens are replaced with
`[redacted]`, and files in an uploaded form with `[file]`. Bodies are cut at
2 KiB, and binary bodies show only their size. `--json` output on stdout is
unchanged.

When a command fails, a `Next step:` line under the error suggests one thing to
try, such as checking the password or running the command again with
`--trace`.

### Sirens and lights

`axis siren` works with devices that have the Siren and light API, such as
strobe sirens. Each read is live: `status` lists what is running now (an empty
list means idle), `patterns` lists the patterns the device can play with the
intensities its current power allows, and `profiles` lists the stored profiles.

`start PATTERN` sounds the siren, with optional `--intensity`, `--priority` and
`--duration` in seconds (left out, it sounds until stopped); `start-profile
NAME` starts a stored profile. Both print the started operations' IDs, and both
ask for confirmation, naming the device, or need `--yes` in scripts. `stop`
takes exactly one of `--siren-id`, `--light-id`, `--profile` or `--all`, and
needs no confirmation. Writes check that the connected device is the saved one,
are sent once, and are never retried; an interrupted or unclear write says its
outcome is unknown, so run `axis siren status` before trying again. Guided
starts list the device's patterns and profiles by number.

```bash
axis siren patterns --device strobe
axis siren start "Siren: Evac" --duration 10 --device strobe --yes
axis siren status --device strobe
axis siren stop --siren-id 1 --device strobe
axis siren start-profile Alarm --device strobe --yes
axis siren stop --all --device strobe
```

### Siren and light configuration

`axis siren-config` works with devices that have the Siren and light
configuration API. `status` lists the running tasks of every function and says
when maintenance mode is on, `patterns` lists each function's patterns with the
intensities its current power allows, and `profiles` lists the stored profiles
with the pattern each function starts. Each read is live.

`start FUNCTION PATTERN` starts a pattern, with optional `--intensity`,
`--priority`, `--speed`, `--threshold`, `--color` (repeat it for several),
`--beam-shape`, one of `--seconds`, `--repetitions` or `--until-stopped`, and
`--start-at` with an ISO 8601 time and time zone; settings left out use the
pattern's defaults. `start-profile NAME` starts a stored profile. Both, and
`health-check FUNCTION`, which may sound or light up the function, ask for
confirmation or need `--yes` in scripts. `stop` takes exactly one of
`--function` (with an optional `--task`), `--profile` or `--all`. `task`
changes one setting of a running task, `beam-shape` sets a light's default beam
shape, and `maintenance` starts maintenance mode, optionally for `--seconds`,
or stops it with `--stop`. `profile add|remove|function-add|function-remove|function-set`
manages the stored profiles; removing one asks first. Writes check that the
connected device is the saved one, are sent once and never retried; an
interrupted or unclear write says its outcome is unknown, so run
`axis siren-config status` before trying again. Guided commands list the
device's functions, the chosen function's patterns, and the profiles by
number.

```bash
axis siren-config patterns --device strobe
axis siren-config start Siren Evac --seconds 10 --device strobe --yes
axis siren-config status --device strobe
axis siren-config stop --function Siren --task 7 --device strobe
axis siren-config profile add Night --description "Night alarm" --device strobe
axis siren-config profile function-add Night Light Pulse --priority 12 --device strobe
axis siren-config start-profile Night --device strobe --yes
axis siren-config stop --all --device strobe
```

### Intercoms

`axis intercom` has every method of the
[Intercom service](https://developer.axis.com/vapix/intercom/intercom-service/),
with the names and values that Axis documents:

| Command | Does |
| --- | --- |
| `capabilities`, `status` | Shows what the intercom has, who its button calls, and how many contacts there are |
| `config show\|update\|set` | Reads and changes the settings |
| `reader config\|types\|list\|register\|keep-alive\|unregister` | Card types, and applications that act as readers |
| `access probe\|use` | Connects to a door controller and chooses a door |
| `tag show\|data\|inject`, `keys show\|inject` | Reads the last card and keys, and acts as if a card was shown or keys were pressed |
| `feedback` | Lights, sounds and pictures for a visitor |
| `listen` | Follows events, and calls that others make to the service |

```bash
axis intercom config update PresenceTimeout=20 --device front-door
axis intercom config update \
  CardReaderConfiguration.PinConfiguration.pinLength=6 \
  'CardReaderConfiguration.CardTypes=["MIFARE_Classic"]' --device front-door
axis intercom config show --json --device front-door > settings.json
axis intercom config set --file settings.json --device front-door
axis intercom access probe Address=controller.local Username=intercom \
  Password=@password.txt --device front-door
axis intercom feedback AccessGranted --text Welcome --device front-door
axis intercom keys inject '1234#' --device front-door
```

- A setting is `FIELD=VALUE`, and a dot goes into a group. Completion suggests the
  fields. A list is written as JSON and replaces the whole list. `FIELD=@FILE`
  takes the value from a file, so a password does not end up in the shell's history.
- Only passwords are hidden in what is shown, as `[redacted]`. When it is sent back
  the device keeps its password, so the output of `config show --json` can be
  edited and written with `config set`. It has to be written again when the address
  or the user of the login is changed, or the check of its certificate turned off.
- Everything that changes the device or makes it do something is confirmed, or needs
  `--yes` in scripts, and is sent once. If its answer is lost, the outcome is
  reported as unknown: read the device before trying again.
- `tag inject` and `keys inject` can open a door or make a call.
- The device decides what it accepts, and its reason for refusing is shown.

### Calls

`axis call` has every method of the
[Call service](https://developer.axis.com/vapix/intercom/call-service-api/),
with the names and values that Axis documents:

| Command | Does |
| --- | --- |
| `start`, `stop`, `status` | Makes a call to a SIP address or `VMS_CALL`, ends it, and shows calls |
| `listen` | Shows the calls each time that one changes |
| `sip show\|set\|attributes` | The SIP settings that all accounts share |
| `account list\|show\|set\|remove\|status\|options` | The accounts to call from, and whether they are registered |
| `dtmf event\|trigger\|config list\|show\|set\|remove` | What tones that somebody enters in a call do |
| `vms show\|set` | When a call to a video management system is active |
| `codecs show\|set` | The audio codecs of calls, the preferred one first |
| `capabilities` | Which of these the device has |

```bash
axis call start sip:6002@example.com --device front-door
axis call status --device front-door
axis call sip set SIPEnabled=true AllowIncomingCalls=true --device front-door
axis call account set UserId=6001 Registrar=192.0.2.1 Password=@password.txt \
  --device front-door
axis call account set --id sip_account_0 CallerId="Front door" --device front-door
axis call codecs set opus PCMU --device front-door
```

- Settings are written, passwords hidden, and changes confirmed and sent once as for
  [intercoms](#intercoms).
- `set` for an account or for DTMF adds a new one, and prints the ID that it got.
  With `--id` it changes one: the rest is read from the device and written back,
  since Axis does not document what happens with settings that are left out.
- The output of `list --json` can be edited and written with `set --file`.
- An event for tones needs three things: `dtmf event set Name="Open the door"`, a
  trigger with its tones, and a configuration that has the trigger. An account
  uses the configuration in `DTMFConfigurationId`.

### Applications on your devices

`axis applications list` reads the installed applications (ACAPs) on all saved
devices, a few at a time, or on one with `--device`. Each row gives the
application, its version and status, and the device. **update** names the newest
version in the ACAP folder that suits the device, and **note** says why a newer
one is not named, such as a package that is built for another architecture or
comes from another vendor. The folder is the one chosen in the web interface's
**Server settings → ACAP packages**. Nothing is installed.

```bash
axis applications list
axis applications list --device front --json
```

A device that cannot be read is named on stderr with the reason, the others are
still listed, and the command exits with 1. A device without support for
applications is only mentioned.

`axis applications update` installs the versions in the **update** column, on
all saved devices or on one with `--device`. Give one or more names, as they are
listed or as the package calls them, to update only those applications.

```bash
axis applications update
axis applications update --yes
axis applications update "People Counter" --device front --yes
axis applications update counter --version 2.1.0 --replace --yes
```

`--version` installs another newer version of one application than the one in the
**update** column, also from another vendor. A device that cannot have it is left
out with the reason, which counts as a failure. A device refuses a package whose
vendor ID differs. With `--replace`, its application is then removed first, with
its data and settings.

It reads each device again and prints on stderr what will change, with what is
known about each package. It then asks, or needs `--yes` when it is not run from
the guided menus, so without `--yes` it shows what an update would do. An
interrupted or failed update can remove both versions of an application. The
devices are updated one at a time, and each is read afterwards. The table, or
`--json`, gives the **result**: `updated` when the device reports the new
version, `failed`, or `unknown` when that could not be found out. Why an update
did not succeed is printed on stderr, and is the `message` in the JSON. A device
that does not answer is left out, and the command exits with 1 unless every
application was updated.

### Published firmware releases

`axis firmware` reads the public Axis repository for a saved device's model,
without contacting the device. `releases` lists the published releases newest
first and names the release folder, and `download VERSION` saves that
release's image into the firmware folder chosen in the web interface's **Server settings → Firmware
images**, the same folder the web client downloads to. Download refuses when no
folder is configured, checks the image like the web client does, and never
replaces an existing file; nothing is installed. The model comes from the saved
device, so run `axis device health` first if it is not known yet.

```bash
axis firmware releases --device front
axis firmware download 11.11.73 --device front
```

### Zsh completion and offline diagnostics

Completion reads command metadata and local serials/aliases only. It never
discovers devices, authenticates, or makes service requests. Suggestions
include descriptions, option choices, and paths; quoting preserves spaces.

Generate a script explicitly:

```bash
mkdir -p ~/.axis
axis completion zsh > ~/.axis/completion.zsh
```

For the **current terminal**, run:

```zsh
autoload -Uz compinit
compinit
source ~/.axis/completion.zsh
```

For **fresh terminals**, manually add the source line to your Zsh startup
after your existing `compinit` initialization, then open a new terminal.
The `axis` executable must be on PATH in that terminal. Regenerate the script
after upgrading. The CLI does not automatically edit shell files, activate
the parent shell, or claim that startup is configured merely because a script
exists.

`axis doctor` checks local installation, PATH shadowing, registry readability,
permissions, and completion-script availability without network access.
Use `axis doctor --check config --json` to select a diagnostic. Remote
connectivity is checked separately with `axis device health --device SERIAL`.

### Breaking upgrade and architecture

Reinstall to replace old executable metadata. `axis-cli` is removed; there
are no legacy executable aliases or flag-only compatibility routes.

| Previous use | Canonical replacement |
| --- | --- |
| `axis-cli` menus | `axis` |
| Flat host/username/password invocation | Register once, then use `--device` |
| `--events` | `axis events listen --device SERIAL` |
| `--params` | `axis params show --device SERIAL` |
| API drill-down | `axis api browse --device SERIAL` or `api interfaces/read` |
| Event transport options | `events listen --stream-mode auto\|rtsp\|event` |

Existing registrations remain readable, with aliases added offline. Update
scripts and service definitions; passwords should no longer be positional
arguments. Internal Python helpers are not executable aliases.

Presentation, prompts, command definitions, and navigation stay in `frontend/app/cli/`.
`axis/interfaces/` and `axis/models/` remain presentation-agnostic. Shared CLI
operations return typed data or explicit errors, and the CLI maps them to
human/JSON output. Interactive navigation derives from the Click tree. The earlier
menu and its modules are removed.

## Initialization architecture

Vapix initialization is phase-based and driven by handler metadata:

- `API_DISCOVERY`: handlers initialized after API discovery.
- `PARAM_CGI_FALLBACK`: handlers that may initialize from parameter support when not listed in discovery.
- `APPLICATION`: handlers initialized after applications are loaded.

Handlers declare phase membership through `handler_groups` and may customize phase eligibility through `should_initialize_in_group`.
The applications handler recognizes the `application` API Discovery entry or,
for older devices, the `Properties.EmbeddedDevelopment.Version` parameter.

## Request and response typing

`Vapix.api_request()` is the single typed request entrypoint.

- Request models declare their decode contract with `ApiRequest[ResponseT]`.
- Every `ApiRequest` subclass must set `response_type` explicitly.
- Decoded/read requests use their concrete response model as `response_type`.
- Write-style requests use `BytesResponse` as `response_type`.

Examples:

```python
@dataclass
class ListApisRequest(ApiRequest[GetAllApisResponse]):
    response_type = GetAllApisResponse


@dataclass
class SetPortsRequest(ApiRequest[ApiResponse[bytes]]):
    response_type = BytesResponse
```

Handler methods may unwrap `.data` when they intentionally preserve a bytes-returning boundary.

Example fallback policy:

- `LightHandler` participates in both `API_DISCOVERY` and `PARAM_CGI_FALLBACK`.
- In `PARAM_CGI_FALLBACK`, it initializes only when not listed in API discovery and listed in parameters.

## Errors

Every library error is an `AxisException`, available from `axis.errors` and
the top-level `axis` package. Catch the class that matches what you will do
next, never the message text:

```
AxisException
├── RequestError              the request did not complete (connection, timeout)
├── ResponseError             the reply is invalid or unexpected
│   └── ApiError              the JSON reply reports an error (.code, .message)
├── LoginRequired             the device requires a login
└── HttpError                 an HTTP error status (.status, also the only argument)
    ├── Unauthorized          401
    ├── Forbidden             403
    ├── PathNotFound          404
    ├── MethodNotAllowed      405
    └── ServerError           any 5xx: the device is busy, starting or failing
```

An HTTP status never raises `RequestError`, so code that treats `RequestError`
as "cannot connect" keeps doing so. A `ServerError` is often temporary: retry
later rather than asking for new credentials. A status without its own class
raises `HttpError`; read `.status` for the code. `.status` is None when the
library raises one of these classes with a message instead of a status. `.body`
is what the device wrote in its answer.

An `ApiError` has the device's own code, which is a number for most APIs. The
Intercom service and the Call service refuse a call with HTTP 400 and text codes,
from the kind of fault to exactly what was wrong. That is an `ApiError` as well,
with the most exact code, such as `ter:InvalidArgVal`, and the `HttpError` with
the whole answer is its `__cause__`. A refused login stays `Unauthorized` or
`Forbidden`.

## Event Instance Model Notes

`EventInstance` keeps `name` as the raw device-provided `NiceName` value.

`EventInstance.source` and `EventInstance.data` are typed containers (`EventInstanceSource` and `EventInstanceData`) built from `SimpleItemInstance` payloads.

Each item lists the values that an event can have. A device can give a value a name, such as "Call button" for input port 0: `values` then has `"0"`, and `value_names` has `{"0": "Call button"}`.

`event_instances.get_expected_events_per_topic()` makes one event for each declared source, with the ID that its real events have. They are all inactive, as a declaration says what can be sent and not what the state is.

For compatibility with integrations that still need the historical raw payload shape, `EventInstance` also exposes:

- `raw_source`: returns `{}` or a dict or a list of dicts.
- `raw_data`: returns `{}` or a dict or a list of dicts.
