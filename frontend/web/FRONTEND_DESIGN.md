# Web interface behavior and ownership

This document records the implemented interaction contract and ownership of the
local web interface. Keep it aligned with the implementation and regression
tests when changing behavior.

The goal is to make the interface easier to extend by sharing presentation and
interaction patterns, without replacing the existing Lit components with a new
framework or creating a class hierarchy for its own sake. Use the existing
Applications experience as the reference; preserve workflow-specific behavior.

## Button-list ordering

Sort named button lists alphabetically by their visible name, using natural
numeric ordering (for example, Camera 2 before Camera 10). Apply the same ordering
to live and cached applications, APIs, interfaces, server settings, suggested
applications, and folders. List registered devices first, then discovered devices,
sorting each group alphabetically. Fall back
to the displayed ID or host when a name is missing. Sort copies rather than
mutating the source data. Keep device-view navigation in its established order
and version choices newest first; action controls retain their workflow order.

## Views, navigation, and refresh

- Device navigation has a button for each view: Device information, Applications, APIs,
  Interfaces, and Events. Selecting a view opens it. Refresh in the dialog's
  header reads the open view again, and so does selecting its button again. The
  header has no Refresh in Events, which streams, or in Settings, which reads
  nothing from the device. Interface dialogs have a Refresh of their own;
  reopening a dialog reuses its cached result.
- Show available cached content immediately. The content itself looks the same
  as freshly fetched content; the status line communicates its freshness.
- Fetch a view when it is first opened. After a browser or local server restart,
  show persisted data immediately and refresh the view when it is first opened.
  Switching back to a view already opened in the current session does not itself
  fetch data or change its status.
- Do not periodically refresh device views. After reconnecting, refresh the
  active view. After an action changes data, refresh the affected active view.
  A user can explicitly refresh other views.
- A refresh does not replace existing content with a loading screen. If it
  fails, keep available content and show the error in the affected view.
- Show the animated dashed border on a view or interface-result button while
  its reads are in progress, including background refreshes with cached data.
  Switching to already-loaded data without a read does not show the border.

### Live events

The Events view owns one transient stream for the selected device. Start it only
while the view is visible, stop it when leaving or changing devices, and resume
it after reconnecting. Keep at most the latest 1,000 decoded events in memory;
never write them to the device cache. Show connection and failure states, with
a Retry button after a failure. Device transport prefers an advertised WebSocket
and falls back to RTSP on failure; the status line names the transport and the
fallback. When the server falls behind it drops the oldest pending events and
keeps streaming; show the dropped total. A reconnect cannot recover events missed while
disconnected. Unknown and normally filtered topics are included without
changing the library's regular event subscriptions.
The Events button uses the shared status bar: neutral while the view is
closed, pulsating yellow while the stream connects or waits for its first
event, green after the active stream receives an event, and red when the
stream fails. Reset it on interruption or when leaving the view, even if
earlier events remain visible after reconnecting.
Show a full-history button first, followed by naturally sorted topic-base
buttons that appear as events arrive. Keep every observed topic button until
the view is closed, independently of the 1,000-event history limit. Unknown
bases use the full topic rather than combining unrelated events. Each topic
button shows its event count and last arrival time, and says when the library
does not support or filters the topic, judged from every source's latest event,
or when only some of its sources are delivered. Each button opens a live-updating
modal; closing it returns focus to that button.

The view is a library development tool, so it shows how the library reads each
event. The server adds `library` (whether the event manager delivers, drops as
unsupported, or filters the topic, and for delivered events the `is_tripped`
reading and whether it comes from a topic mapping or the value) and
`received_at` to each live event, outside the device library's event path.

The full-history modal lists events newest first as one-line rows (arrival
time, topic, source, state, operation, library reading) that expand to the
event's JSON. A topic modal shows one button per source (topic and source id)
with the library's reading, state, operation, last arrival time and count of
its latest event; the first source is selected by default. Below them it
explains the selected source's library support and full topic, then shows its
latest event as JSON, replaced in place, and its earlier retained events as
expandable rows. Source summaries, like topic buttons, outlive the event
history. The interface does not mention the history limit; the latest data is
what most use needs.

Download events stands first in both modals, once there is an event. The
browser makes the file from what the view holds, so nothing is asked of the
server or kept there. The file is a JSON list with one event on each line,
oldest first, as the server sent them: the log, and the latest event from each
source, which outlives it. A topic modal's file has only that topic.

### Device requests

The device dialog ends with a collapsed "Device requests" panel under every
device view except Settings, so a developer can act in any view and see the
VAPIX requests it made without switching. The server records the requests of
every command and of its own startup work, the latest 100 per device address,
in memory; the panel reads them with `device/requests`. Rows are newest first
and use the event log's row pattern: start time, method, path with query, the
HTTP status or the error name when no answer came, and the duration; a row with
a body expands to show what was sent and what was received. A failed or refused
request shows its outcome in the danger color, next to the text that says what
happened. Secrets are redacted on the server before they are recorded, and
uploaded files are left out. It reads the server's record, never the device, so
unlike device views it refreshes on its own. The panel reads only while it is
open and the server is connected, every two seconds and again after
reconnecting. It rests while Settings takes its place, and stops when it closes
or the device dialog closes. Clear requests asks the server to forget the
device's requests.

### API list

Sort APIs alphabetically by name, falling back to ID when the name is missing.
Read API Discovery first; when it advertises Device Configuration, also read its
discovery catalog. Show entries from both sources together, with their source,
name, ID, version, status, and destination. Source checkboxes only filter the
display; they do not initiate reads. Search finds an API by its name, its ID, and
the interface that implements it. Report catalog errors separately and keep
the last available results on failed refreshes. Select a Device Configuration
entry to see its discovery details and fetch advertised resources. Keep versions
and entries from different sources separate. Prefer the implemented interface named by the server's
optional `interface_name` field, derived from the library's existing API IDs
without probing or initializing handlers. Application-support discovery returns
the same bindings. Do not duplicate the library's API-to-interface map in the
frontend. Older API records can also use a supported interface snapshot matched
by API ID.

Implemented APIs reuse the interface controller: Basic Device Information opens
Device information, Application opens Applications, and API Discovery opens APIs.
Other implemented APIs open the shared result modal above the API list.
Keep the API view selected, restore focus to the API button when the modal closes,
and share the interface's data, pending read, refresh time, and errors. Reconnect
refreshes the open result rather than the API list. Show the same result status
line and busy outline as the interface entry. Shortcuts to dedicated views have
no independent result status.

Probe an API…, beside the source filters, opens a dialog that sends one read to
a VAPIX JSON API the library does not support yet, with `device/probe`, and
shows the device's reply as it is, including an error the device reports. It
takes a path, a method, an API version and optional JSON parameters, and keeps
them until the page reloads, so related methods can be tried in turn. The
server sends only `get…` methods to the device's own `/axis-cgi/…cgi` paths and
refuses the rest with a message the dialog shows. A probe is a read: closing
the dialog drops a reply still on its way, and the reply is not cached.

Only APIs without an implemented destination use documentation links. These open
HTTP or HTTPS URLs without embedded credentials in a new tab, without granting
access to the opener. If neither an implementation nor a usable URL is available,
keep the API visible as a disabled button labeled "Documentation unavailable".
Do not duplicate the list as raw JSON or separate documentation links.

### Interfaces

Show supported interfaces in an alphabetical, full-width button list. Keep
unsupported interfaces disabled in a collapsed section at the bottom, also
sorted alphabetically. Search narrows both, and the section says how many
unsupported ones match. Supported interfaces remain visible even if found only by
probing or prior initialization rather than advertised.

Every interface row uses the same two lines from the interface inspection
snapshot, built by `interfaceSummary` in [interfaces.ts](src/features/interfaces.ts):

- What the interface is: its description and source when it has them, the API
  ID and version (or "No API reported"), and the item count, joined with " · ".
- The library's view of it, in a fixed order: availability when it is unknown,
  then initialized, advertised, and probed. Each fact is a word with a symbol
  before it (✓ yes, – no, ✗ probe failed, ? unknown); the symbol is hidden from
  screen readers, so the words carry the meaning.

Support is not repeated on each row, because unsupported interfaces are already
grouped separately. A third line names the destination only when selecting the
row does something other than open read-only details, such as "Opens
Applications" or "Opens mDNS-SD settings". These lines describe that
inspection, not the freshness of a later interface-data read. The row's
accessible name is its visible text, starting with the interface name; only
the default "Opens read-only details" is given as a `title`. Interface names are shown as the
library reports them, except for the readable Device Configuration names below.
Device Configuration interfaces use their own discovery catalog. If
authentication or permission prevents discovery, show availability as unknown
and allow a read or retry; do not label it unsupported. Show readable names for
Device Configuration interfaces, with their source and version when known;
`configurationApiName` makes them from the API's ID, as in "Siren and Light".
Show Basic Device Info's CGI device-information action and Device Configuration
anonymous-access action as separate flat buttons, keeping their support, version,
destination, and errors independent. If their support differs, show each action
in its appropriate section. Internal interface identifiers remain unchanged.
Configuration results use the same details modal.
The Device Configuration catalog displays APIs as a searchable list; selecting an API
opens its cached discovery details in a separate modal. Offer raw data for the
catalog and each API without issuing additional reads. Keep unexpected catalog
entries accessible through raw data and return focus to the selected API after
closing its modal. Offer explicit reads of each advertised REST root and
documentation resource, displaying the selected response or error without
automatically reading device settings. REST results may omit sensitive fields.

Regular interface buttons open a details modal rather than inline JSON.
Keep the list visible behind it, preserve each interface's read status, and return
focus to its button when the modal closes. Show cached results during refresh;
show errors and explicit retry controls inside the modal. Closing a modal does
not cancel its read or reopen it when that read completes. Reopening cached
results does not fetch again; Refresh performs a fresh read. Reconnect
refreshes an open interface modal, or the Interfaces list when no modal is open.
Temperature control displays sensors, heaters, and fans in grouped lists, with
reported readings and actuator status; unexpected response shapes remain visible
as JSON.
mDNS-SD settings show editable controls populated from the last interface read.
Each setting is saved separately, with a warning before disabling discovery. Writes
verify device identity and both reviewed settings, then refresh after success
or failure. Preserve unrelated unsaved edits after refresh when their underlying
value has not changed; otherwise require the user to discard and review them.
Editing requires a fresh read; unexpected responses remain JSON.
Device-triggered discovery asks for service types and a 1–15 second duration,
requires explicit confirmation, verifies device identity, and sends the scan
once. Show returned addresses and services or an explicit error; an empty
service list is sent as-is. Closing the view does not start another scan.
I/O port management, legacy port.cgi, light control, and PIR sensor configuration
show their reported fields in lists. PIR sensors with configurable sensitivity and
a reported value can be edited between 0 and 1 using the action on the sensor
card. While editing, a controls card appears beside the reported values, or
below them on narrow screens. Reported and edited sensitivity values are rounded
to at most two decimal places. Editing offers a horizontal slider with 0.01
increments and a synchronized numeric field; neither writes
until Save is selected, and Cancel discards the draft. Saving verifies the device and
the full previously reviewed sensor value, then refreshes the sensor list to show the
device's potentially rounded value. Failed or uncertain writes also trigger a
refresh; stale data cannot be edited until a read succeeds. Legacy port.cgi shows
the reported input and output configuration. Its editor
offers the reported direction, usage, names, trigger and active conditions,
button, timing, and mode settings. Direction and usage are editable only when
the port reports that it is configurable; other reported settings remain
editable on fixed-direction ports. Save checks the device identity and the
complete reviewed configuration, sends only changed values, and refreshes
after success or failure. Stale data cannot be edited until a read succeeds.
Unexpected response shapes remain visible as JSON.
Output cards also offer an active-state switch next to the configuration
action, including when there are no editable settings. Read the actual active
state with port.cgi rather than deriving it from the configured circuit
condition. The switch shows the last read, not a live subscription, and is
disabled when that state is unavailable or stale. Before a change, verify the
device, output direction, and previously displayed state; send the action only
once and refresh the settings and state after success or failure.
I/O Port Management offers the same editor and switch using getPorts data.
Name, usage and normal state can be edited on fixed-direction ports, while
read-only ports cannot be changed. Active means that the reported circuit state
differs from normal; unknown states disable the switch. Changing an output's
normal state may change its circuit; changing direction or normal state cancels
a sequence. Writes verify the
reviewed port, are sent once, and refresh after success or failure; errors can
indicate a partially applied or unknown outcome.
Siren and light shows, from one interface read, what is running (with the
time left at that read, not a live countdown), the stored profiles, and a start
form. Each running operation has a Stop button, named after its function and
ID, and Stop all stops every siren and light. The start form's pattern list
comes from the device's capabilities; its intensity and priority lists offer
only the values the chosen pattern allows at the device's power class, with
the device default first, and an empty duration sounds until stopped. Choosing
another pattern clears intensity and priority. Start is sent only from its
button, never by Enter in a field. Each profile has Start and Stop. Every
start or stop needs a fresh read, is sent once, and reads the status again
after success or failure. Unexpected response shapes remain visible as JSON.
Siren and light configuration, the Device Configuration API successor, follows
the same rules from its one configuration read: the running tasks of every
function, each with a Stop button named after its function and task ID and,
when the device reports the values, an intensity and a beam shape to change,
and Stop all; a start form that chooses a function first and then offers only that
function's patterns, with the intensities its current power allows and the
pattern's default first (choosing another function clears the pattern, and
another pattern clears intensity and priority; an empty duration uses the
pattern's default); each function with its own Stop, its default beam shape
when it has beam shapes, and, when supported, a Health check that reports the
function's answer; maintenance mode, when
supported, with one button that starts or stops it; each profile with Start,
Stop, Add function and Remove, and each of its functions with its intensity,
its beam shape (or the light's default) and Remove; and an Add profile form
(name, optional description, and whether it starts again with the device),
which creates an empty profile, also by Enter in a field. Add function opens a form inside the profile
that offers only functions the profile does not use yet, then that function's
patterns, intensities and priorities, like the start form. Remove asks inside
its card. Every change goes
through the one `device/siren-config` command, needs a fresh read, is sent
once, and reads the configuration again after success or failure. A setting in
the lists is changed by choosing a value and pressing its Change button, which
is enabled only for a value other than the one last read; that read forgets the
choice and any open removal, and a form is cleared only when the device accepts
it.
The interfaces `intercom` and `call_service` are [device services](#device-services).
Users lists device accounts and their reported access-group memberships. User
groups shows the current account and its reported memberships, not all groups
on the device. Both are read-only and retain unexpected responses as JSON.
Event instances lists readable topic names as buttons, with the ONVIF path below
the Axis name when both are present and a friendly name when supplied. Search
filters names and topics. Selecting one opens its definition in a separate
modal with its facts, source and data items, the original topic, and
serialized JSON. A value that the device gives a name shows both, such as
"0 · Call button". These are event definitions, not live event updates.
Firmware management reads current status and API versions in its interface
dialog. Firmware writes require fresh reviewed status and explicit confirmation.
Put status first: a card with the running version and its commit state, then
only the facts the device reported, with the raw status (active part, committed,
rollback time, API versions) behind Details, then the online line: Latest
published with its comparison on one line, and below it Check online, Published
releases and, when a newer release exists, its download, side by side. Never fill rows with "Not reported" outside Details. Actions follow in
sections, each with its button, one line on what it does, and the API method it
calls (`firmware_management · <method>`, or the legacy CGI): Commit only while
the firmware is uncommitted, with Stop automatic rollback only while a timer
runs; Upgrade; Roll back to the previous version, only when one is reported;
and a Danger zone for Purge, only when committed with a previous version, and
Factory default. Hide actions that do not apply instead of disabling them,
except Upgrade, which says why it is unavailable. Show a confirmation under the
action it confirms.
Upgrade firmware… and Factory default… in Device actions open this dialog with
a forced status read, then open the upgrade dialog or the factory default
confirmation only if that read succeeds and allows it.
Upgrade opens a separate dialog titled after the device that reads top to
bottom in three steps. 1 · Choose an image: the model's server images as radio
choices, each with its version, filename and a badge (Newer, Older · downgrade,
or Version unknown), newest version first with unorderable versions last, and
a file upload, with drag-and-drop, as the last choice.
2 · What will happen, shown once an image is chosen: the version transition and
only the consequences that apply. 3 · Options: settings (keep, soft or hard
factory default), commit and automatic rollback, folded behind a summary line.
The footer names the API method and a confirm button that names the target
("Upgrade to 13.1", or "Downgrade to 11.0" for an older image). Keeping settings
is not supported when downgrading, so choosing an older image selects a hard
factory default by default, and leaving the downgrade goes back to keeping
settings. Hard is a default, not a requirement: the other modes stay available,
and choosing one adds a warning to What will happen. Validate one non-empty
`.bin` file up to 1 GiB before upload. Explain the loss of previous firmware, application
changes, reboot and possible network changes before confirmation. A rollback
time is the value at the last read, not a live countdown. After any write,
invalidate device views and refresh firmware status; if the device is
unreachable, keep the operation outcome visible and require a fresh read before
another write. Disable closing the upgrade dialog during the upload and return
focus to the upgrade action when it closes. A server firmware folder can be
configured and rescanned in Server settings. Show unverified suggestions based
on saved device identity and image metadata or filename in Updates and the
upgrade dialog. Exclude equal releases and label unorderable versions
separately. Offer known older images only in the upgrade dialog, as downgrades;
Updates batches never offer them. Keep saved-device row metadata to
`IP/host - MAC/serial - current version`, omitting an unknown version, and
Updates device rows to `IP/host - MAC/serial`, with the installed version beside
the image choice. Do not append model, hardware, timestamps, refresh
advisories, or suggestions to these metadata lines. Explain that neither compatibility nor signatures are verified
and that the device validates the image. Server-selected files are snapshotted
and their reviewed digest and live device identity are checked before writing.
Firmware files are never persisted in the view cache.

On legacy devices, firmware reads return the verified installed version with
`active_firmware_part: null`, all other modern-only status fields null, and no
supported modern API versions. Hide modern-only status and action controls.
Allow upgrades with preserved settings or a hard reset; disable soft reset and
hide automatic commit/rollback options. Keep unconfirmed individual upload
outcomes visible. Updates verifies the serial and target version without
requiring legacy devices to report a modern commit state.

The **Updates** button beside Server settings opens a dialog about the software
on all saved devices. Its header has two parts, Firmware and
[Applications](#applications-in-updates), and the chosen one stays chosen. A
part chooses what to update and asks before it starts; the bar that starts a
batch and the batch itself are the same for all parts, and one batch runs at a
time. It shows in the part that it belongs to, where the dialog also opens until
the reader leaves the result. The other part then says what is being updated and
cannot start anything until that is finished. The rest of this section is about
Firmware, up to where it describes the bar and the batch.

Group devices by model, compared the way the server compares models, with
devices of an unknown model last. Each model gets one card for what the model
shares: the latest published version and whether it is in the firmware folder,
then Published releases and the model's download with its meter, offered only
while a device is behind and the image is not in the folder. Under it, each
device is one row: include checkbox, name and address, installed → image
selector, and Update. The selector lists only images, newest first, and before
a choice it shows a placeholder that is not one of the options. A row without
images has no selector, and says why on its line for notes: No newer image in
folder when the folder only holds older ones, the hardware IDs a folder image
for the model was built for when they differ from the device's, otherwise No
image in folder. A _Needs attention | All devices_
toggle, built from pressed buttons, chooses between devices with known newer
online or local firmware and every registered device. A row with known newer
firmware offers Park, which saves that newest known version on the server;
the device leaves Needs attention until a newer version is known, and only then
returns, without being unparked. Needs attention says how many parked devices
it hides. In All devices a parked row says "Parked until newer than <version>"
and offers Unpark. Parked devices are never preselected or selected by Select
all eligible. Check online and Refresh
sit in the toolbar and act on every device. Preselect the highest known newer
version; unknown comparisons require explicit selection and are never
bulk-selected by default. Checkboxes opt devices out of **Update selected
(N)**. Each row also supports individual review and update, regardless of its
bulk checkbox.

A search field above the models finds devices by name, address, serial and
model. Applications also finds applications. Each part has its own, which is
empty when the reader comes back to the part.

A bar after the models holds the selection count, Select all eligible, Clear
selection, the run mode and Update selected. During a search, it counts,
selects and updates only the rows that are shown. It sticks to the bottom of the
dialog on wide screens and scrolls with the content on narrow ones, so it never
covers a phone screen. Default to one device at a time. Parallel mode accepts a
positive integer limit or all selected devices at once. Each part keeps its own
choice, because new firmware restarts the devices and applications do not.
Before the question is asked, every device is read, four at a time. Closing the
dialog or going to the other part cancels that, and only a command that is on its way to the server holds
it open. A device that does not answer, or cannot be updated now, is left out
and does not hold back the others: the question says which devices are left out
and why, with each reason once. If none is left, the reasons show above the list
instead. Confirmation lists immutable reviewed
device/image choices, uses live firmware status, and warns about simultaneous
outages. Batches use no factory reset and the device's default automatic
commit/rollback policy; custom options remain in the existing upgrade dialog.

Online discovery stays separate from local installation: Check online runs
server-owned metadata reads, and Latest published is never presented as a
verified recommendation. Show devices with newer online or local firmware;
online-only results cannot enable image selection or upgrade actions. Keep
per-model cached versions, successful check timestamps and stale/error state in
the Updates model cards and the individual firmware view. The release folder
link appears only in Published releases, as the source of the list.
Read cached server status while checks run even if Updates is closed; idle
status reads are bounded to once a minute and make no external requests.
Server settings exposes an opt-in daily check, off by default. Do not download
or install images automatically.

Offer **Download <version>** for a newer published release when a firmware
folder is configured, in the Updates model card and the firmware view's online
line. Send only the device and reviewed version, never a remote URL or
destination filename. Show server-owned byte progress, completion, and retryable
failures with the same download control that release rows use. The server
keeps one download job per model and release, runs two at a time and queues
the rest, so a Download button is never disabled because another release is
downloading, and a download request never waits for a poll in flight; it
supersedes it. Poll once a second while downloads are queued
or active, including when panes are closed. Validate a download with the same model and
hardware ID the catalog matches on; a revision suffix only one side gives
(`92A.1` in the image, `92A` on the device) still matches. A file already saved for the same release
counts as downloaded without fetching it again; any other file under the name is
never replaced. Refresh the local catalog on completion,
but leave installation and per-device selection to the existing reviewed flow.

Each Updates model card and the device firmware view offer **Published
releases**, which opens the model's releases in their own dialog, above the
view it came from, and returns focus to its button when closed. It is not part
of choosing an image: its only purpose is getting an image into the firmware
folder. The list is read only when opened and closed again on disconnect; it
needs only saved data, never a device read, and one list is open at a time. A
late answer for a closed list is dropped.

Group releases by track (major.minor), newest track first. Each track shows
its latest release, with a button that expands its older releases (named "Show
N older 11.11 releases"); a track whose older releases include an installed
version starts expanded. Each row shows the version, its date, Latest on the
newest release, and one Download button that sends the same device and version
request as the newer release's download. Never list a release's other files.
Mark every installed version with an Installed badge and a bar at the row's
start: green when it is the latest release, orange when a newer one is
published. Take the installed versions from the live firmware status in the
device view and from every device of the model in Updates. The row of each
release with a download job replaces its button with that job's state: a byte meter with received and total megabytes and the percentage while
downloading, Queued before it starts, Downloaded when done, and the error with
Retry after a failure. The Release folder link sits above the list as its
source and is the only link to the repository; do not link individual releases
or files.

Starting a batch replaces selection/review with a focused execution view.
Render only the batch's jobs, independently of registration or catalog
filtering. Keep device metadata compact, show the version transition, and put a
fixed-size state graphic before the status label and right-aligned elapsed
timer. Hide terminal timers without shifting the graphic or row layout; retain
durations, filenames, response times, and technical messages in expandable
details. An update that failed, could not be verified or replaced what was there
says so in its card, outside the details. Respect reduced motion and do not invent percentage
progress.

The server owns batch execution independently of browser requests. Keep
progress across modal closure and socket reconnects. Subscribe to authenticated,
revision-ordered progress notifications at application scope and use one-second
fallback polling while the pane is open, a batch is running, or status is
uncertain. Never retry a submission automatically after a lost response. Block
new submissions until server progress can be read again. Use server timestamps
to render per-device elapsed time and exclude queue waiting. Preserve checking,
uploading, removing, waiting, responding, verifying, updated, awaiting-commit,
failed, unverified, and skipped states. A device response is not proof of
installation.

The Updates button retains a fixed-width state graphic when the pane is closed:
animated for running/queued work, green for all attempted updates succeeding,
red for all attempts definitively failing, amber for mixed/awaiting/unverified
results, and neutral for all skipped. Disconnection or failed progress reads
show status unavailable, not a stale success/failure indicator. Keep accessible
status descriptions and tooltips; do not rely on color alone.

When all jobs finish, show a bottom summary with counts and batch wall-clock
duration, not summed parallel durations. Keep results visible until the user
chooses Back to available updates, which also acknowledges the button indicator.
Check unresolved devices repeats verification only, never uploads. Catalog
refreshes must not inject selection warnings into execution or result rows.

Only queued jobs can be excluded or stopped. Hold same-device write exclusion
through verification, revalidate registration/image/status before sending a
single upgrade, and verify serial plus target version before success.
Verification is bounded to ten minutes. Keep previously active jobs visible
even when catalog refresh removes their now-current image. The queue retains
only the latest batch, in server memory; server shutdown stops queued work and
never resumes interrupted writes. Explain this lifecycle in the modal.

An application update is sent once in the same way, after checking that the
application, its vendor and the findings about the package are the reviewed
ones. The package is only sent a second time to replace an application that the
reader agreed to remove. The update is done when the device lists the new
version. A package that the device refuses has failed, and its card says which
version is left or that the application is gone. After a lost answer the device
may still be installing, so its list is read for up to two minutes before the
outcome is unknown. Updates of the same device run one after the other, however
many devices run in parallel. The server saves the list it read and tells every
browser that the device changed.

The basic_device_info, applications, and api_discovery buttons open Device
information, Applications, and APIs respectively. Device information shows
all Basic Device Info properties alongside identity, firmware, and read time,
not operational health checks. Show empty properties as "Not reported", and
display the web URL as text rather than an unreviewed navigation link. Preserve the
existing `Health` internal view key, `device/health` command, persisted `health`
section, and Python APIs, including the older-device identity fallback.

### Device services

A device service, such as the Intercom service or the Call service, has more
settings and methods than fit in one view. Its interface dialog shows what the
device tells about itself, then a list of groups that each open a child dialog, then
the raw data. Keep the groups fewer than ten, so the list needs no search field.

- A group with settings shows what the device has. A setting that the device leaves
  out says "Not reported", in its field or after the label of a box, instead of
  looking empty or turned off. A form for something new does not say it.
- Save sends only what was changed, except that a list is sent whole, since the
  service replaces it. Then the dialog goes back to the list of groups, which says
  that the settings are saved, and reads them again. When the device refuses, or
  its answer is lost, the group stays open with what was typed, and the settings
  are read again as well.
- A group can also call methods, each in a form of its own, and shows what the
  device answered under it. Enter sends a form that only reads. One that changes
  the device or makes it do something is sent only with its button.
- A value that cannot be right is not sent. The dialog says what is wrong with it,
  instead of the browser, so its forms have `novalidate`.
- Ask before a call that can do more than it seems to, such as pressing keys, which
  can open a door or make a call, masking a reader, telling more in events than
  before, letting others call the device, or writing all settings at once. A button
  that says what happens, such as Call, does not ask.
- An answer goes away when its form is sent again, so nothing can be chosen from an
  older one. After any change that can touch the settings they are read again, also
  when a method was called by its name.
- A password is never read. Its field is empty, says that the device keeps the one
  it has, and sends a password only when one is typed. The server refuses to keep it
  for another address or user, or when the check of a certificate is turned off, as
  for the login of the device itself.
- Things that the device lists, such as its readers and accounts, each have their
  buttons in their own box. Edit opens the settings of one in its box, and a button
  under the list a form for a new one, one form at a time. Saving or cancelling
  closes only that form and gives focus back to its button. A message above the list
  says what a button or a form led to. Say in the question before a removal what
  uses the thing.
- JSON and methods has all settings as JSON, and calls any method with JSON data.
  Nothing in a service is out of reach, whether or not it has a form.
- A group can follow the service while it is open. Activity is a log of the events
  of an intercom and the calls that others make to its service, newest first and at
  most 200 of them. Calls gets new data instead, which takes the place of what was
  read. The group says whether it follows, goes on after a reconnect, waits for
  Retry after a failure, and stops when it closes. It uses the connection's one
  event stream, as Events does in its own view.

Only one call runs at a time. A change needs a fresh read, is sent once, and holds
its dialog open until it is answered; a read does not. Refresh in a group reads the
service again, as in its interface dialog, and keeps what is typed.

A service is described by a table: [device-intercom-view.ts](src/features/device-intercom-view.ts)
and [device-call-view.ts](src/features/device-call-view.ts). Add a setting or a
method there, by the name that Axis documents, and do not write a view for it.
The table holds data only. [service-forms.ts](src/features/service-forms.ts) says
what it can hold, and makes the JSON data that a method takes from what is typed.
Take choices and limits from the device's capabilities when it tells them, and
the documented ones otherwise. When Axis does not document what happens with a
setting that is left out, write all of them. Tests fail for a method that the table
lacks, and for a setting without a field.

### Data status lines

Show a line beneath each device-view and individual interface-result button's
label, inside the button. The Interfaces line describes the interface list;
each interface line describes its own result. The basic_device_info,
applications, and api_discovery shortcuts open their destination views rather than interface results,
so they have no separate result lines. Both entry points reuse their destination
view's data, refresh status, and errors without a separate interface read.
Dialogs use their parent view's status rather than adding a line per dialog.

| State                                        | Line             |
| -------------------------------------------- | ---------------- |
| Not read yet, or no data                     | Border color     |
| The latest read failed, with or without data | Red              |
| Saved data not confirmed by a read now       | Yellow           |
| Fetching, with or without saved data         | Pulsating yellow |
| Required view data refreshed successfully    | Green            |

Red always means that the latest read failed; a view that has not been read
shows only a neutral line. A successful empty result is valid data and turns
the line green; the view explains the empty result. If a fetch fails, keep any
data already shown, show the error in the view, and turn the line red until a
read succeeds. Hovering the line shows the last complete successful refresh
time in local time, when available.

Navigation alone does not make data stale. There is no age-based expiry. After
a browser or server restart, persisted data starts yellow. During its refresh
the line pulsates yellow, then turns green on success.

For views made up of multiple reads, such as the Applications list, policy, and
update indicators, keep the line pulsating while requested pieces are loading.
Turn it green only when all data required for the displayed view has refreshed
successfully. If a piece fails, retain available content, show its specific
error, and turn the line red. An unsupported optional
feature is presented as unsupported, not as a failed refresh.

## Persistent cache

The local server owns a separate, owner-restricted cache file next to each
selected device registry. It is local data, not encrypted. Browsers access it
through the authenticated server. It survives browser closure and server
restart and is separate from the saved-device registry.

Persist reviewed fields needed for:

- Device identity and read time.
- API names, versions, status, and reviewed documentation links.
- Interface names and support information.
- Application overview names, status, versions, signatures, and displayed
  update indicators.
- The last successful refresh time.

Do not persist credentials, passwords, access tokens, uploaded files, settings
forms, unreviewed URLs, or arbitrary interface responses. Individual interface
results are memory-only until reviewed. Application detail fields beyond the
overview, such as resources and license metadata, are also not persisted until
reviewed. After restart those details require a live read; if it fails, show
them as unavailable rather than guessing or treating missing fields as empty.

The implementation must define and review the exact allowlisted fields and
values before writing them. Cache entries are associated with the registry and
device; cache data is not authority for device writes.

The version 1 cache file is `<registry-name>.web-cache.json`, beside the
registry, with an owner-only mode. Its top-level shape is:

```json
{
  "schema_version": 1,
  "devices": {
    "<serial>": {
      "<view>": {
        "refreshed_at": 1767225600000,
        "data": "<allowlisted fields>"
      }
    }
  }
}
```

The persisted view sections are:

- `health`: serial, product, model, firmware version, and device read time.
  The optional `device_information` record contains the 14 Basic Device Info
  properties: architecture, brand, build date, firmware version, hardware ID,
  product full name, number, short name, type and variant, serial number, SoC,
  SoC serial number, and web URL (text only). It is null for older-device
  fallback results. Older cache entries without this record remain readable.
- `identity`: last verified serial and useful identity fields, retained when
  other views are invalidated. Missing or unknown fields in a later read retain
  their prior values, which may predate the most recent check.
- `apis`: ID, name, version, status, a reviewed HTTP(S) documentation link, and
  optional `interface_name` identifying the existing library handler. Older
  entries without this binding remain readable.
- `interfaces`: name, support, API identity/version, initialization/listing
  state, item count, and probe state.
- `applications`: package name, display name, status, version, and signature
  status only.
- `policy`: the reported unsigned-application policy.
- `updates`: application name, installed version/status, and available
  candidate versions only.

Credentials, target URLs, arbitrary interface results, application detail
fields, catalog package metadata, and unreviewed links are not part of this
schema. Corrupt or unsupported cache files are errors and must not be replaced
by an ordinary save.

The whole cache file is limited to 8 MiB. Check the serialized byte size before
replacing the existing file. An oversized update leaves the last valid snapshot
intact and reports a cache-save warning; it does not discard entries or turn a
successful live read into a failure.

### Invalidation and errors

- Delete a device's persisted cache when the device is removed. Connection
  changes invalidate views but retain last-known identity; alias-only changes
  keep the cache.
- A verified identity or firmware change invalidates affected cached data.
- After a device restart or an application-changing action, keep affected
  content visible, mark it yellow, and refresh it. Do the same when a write
  outcome is uncertain, and show the error.
- Provide a confirmed **Clear cached data** action in Server settings. It
  removes saved view data including last-known identity, not devices,
  credentials, or application packages. It stops queued startup reads and
  prevents in-flight startup reads from repopulating the cache.
  Open views may retain their in-memory content until closed or refreshed.
- At server startup, attempt a bounded device-information refresh for every
  registered device. Report failures while keeping prior verified identity.
- A missing cache is normal on first use. If it is unreadable, corrupt, or in
  an unsupported format, report that saved data is unavailable and continue
  with live reads. Do not silently overwrite an unsupported format.
- If saving fails, keep current data usable but report that it may not survive
  a restart.

### Connections, tabs, and other computers

Treat a server restart and temporary connection interruption alike. Retain
displayed data, mark it yellow, and refresh the active view after reconnecting.
Other views remain yellow until explicitly refreshed or first opened after a
restart. Do not automatically retry interrupted writes; preserve their
uncertain-outcome warnings.

A page that is older than the server reloads itself. The server sends a
SHA-256 hash of the `app.js` it serves as `build` in its `ready` message. The
page keeps the `build` from its first `ready`, and when a later `ready` after
a reconnect names a different one, it reloads instead of continuing. Only a
server restart changes `build`, and a restart has already cancelled the page's
commands and uploads, so the reload loses nothing the server still runs. Add
no other reload trigger or version check; a change to the WebSocket contract
ships in a new bundle and is covered by this one.

Device changes and cache clearing notify every other connected tab, in this
browser or on another computer, so they invalidate or mark affected data
yellow as appropriate. The tab that saw the change sends `cache/notify`, and
the server forwards it as `cache/changed` to the other connections; a tab that
is disconnected at that moment misses it and relies on the refresh after it
reconnects. An affected active view refreshes; no write is repeated. Each tab
retains its own navigation and scroll position.

Share identical in-flight reads for the same device and view across tabs.
Different views can load independently; a later explicit refresh starts a new
read. Results invalidated by a device change must not overwrite newer state.
Resolve device identifiers once: the operation, coordination key, and cache
entry use the same device and connection snapshot, even if an alias changes.
Do not add a general request queue or concurrency limit without a demonstrated
need.

## Lists and dialogs

### Button lists

Use the Applications list as the default: full-width rows with a primary label
and optional supporting details or warnings. Share the layout, not a mandatory
data model or workflow. Depending on the screen, a row may open details,
expand nested choices, or select an item. Preserve ordering, controls, and
selection behavior specific to each list.

Join the facts on a supporting line with " · ", using `joinFacts`, put the fact
that best tells rows apart first, and leave out facts that are unknown or repeat
the label. A row is named by its whole text, so give it no `aria-label`.
Saved and discovered devices share one order, built by
[device-details.ts](src/device-details.ts) and also used by the Updates rows:
model, firmware, host, then MAC address. The model comes from the last known
device data, then the saved device, then discovery.

Put a search field above a list that can grow past one screen: the devices on
the first page, APIs, Interfaces, the Device Configuration catalog, the event
definitions and both parts of Updates have one. Build it with `searchField` and filter with `matchesSearch`,
on the item's name and IDs. Say so when nothing matches. The text stays while a
result opened from the list is shown, and is gone when the dialog that holds the
list opens again. An action on the whole list, such as Update selected, only
acts on what the search keeps, so it never changes what is out of sight.

### Dialogs and scrolling

The Server settings button opens a modal containing buttons for Discovery
network interfaces, ACAP packages, and Saved device-view data. Each group opens
a child modal. Discovery and package settings save independently without applying
another group's unsaved edits. Saving returns to the group list; cancelling or
closing a group discards its draft. Cache clearing retains its explicit
confirmation and does not save settings. A pending save or cache clear blocks
closing its modal until the operation completes.
Each group submits only its own settings. The server preserves omitted fields;
an explicit `null` selects automatic discovery or clears the ACAP folder.
Catalogue and folder-browser responses cannot replace results from a newer
request or a later settings session. A dialog with groups works in the same way
wherever it is, as in [device services](#device-services): saving and cancelling go
back to the list, and closing a group forgets what was typed.

Every dialog is an [`axis-dialog`](src/components/axis-dialog.ts): a title, an
optional subtitle, its controls, and content that scrolls on its own.

- The title is what the dialog shows, as short as it can be: the name of the
  thing (`light_control`, mDNS-SD), or the task (Install application, Published
  releases). The subtitle says what kind of thing it is and which version, or
  what the task is for, joined with " · ": "Interface · light-control v1.1",
  "I8116-E". Never put the kind in the title, and never let two open dialogs
  share a title.
- Controls stand in the upper corner of every dialog, in one order: Refresh, when
  the content can be read again, then Close. The device dialog has Settings
  between them. A dialog with parts that read different things, such as Updates,
  has a button for each read in its content instead, named after what it reads. The title wraps beside them, and takes the row above them only on
  a phone, when a word is too long to fit.
- A dialog with a form ends with its action and Cancel. Other dialogs have only
  Close.
- Close has focus when a dialog opens. When it closes, focus returns to the
  button that opened it, with [restoreFocus](src/components/focus.ts). An editor
  inside a dialog does the same after Cancel, and after a save unless something
  else has focus by then.
- Escape first answers an open question, or goes back from a step that replaced
  the content, such as Settings or a chosen version. Otherwise it closes the
  topmost dialog, in every view. A file picker that closes without a choice
  leaves its dialog as it is.
- The device dialog keeps its position under the page heading; dialogs over it
  are centered.

Ask before an action in the card or dialog that started it, never in a dialog
of its own, and always with [`confirmation`](src/components/axis-confirmation.ts).
It shows the question, its consequences, a button named "Confirm" and the
action, and Cancel. It takes focus when it appears, so a screen reader reads the
question and the consequences, and gives focus back when it goes away. Put the
consequences in `details`, not in the question. Keep the button that asks in its
place, disabled, while the question shows, and mark it with a `data-confirms`
that matches the question's `id`.

A question about a selection in a list, as in Updates, takes the place of the
list, which must not change under the question. Its Cancel is named after where
it leads, such as Back to selection, and gives focus back to the button that
asked.

Only a running write keeps a dialog open: while it runs, Close is disabled and
Escape does nothing. A read never blocks closing; closing cancels it, and its
late response is ignored. Track reads and writes in separate fields, such as
Server settings' `loading` and `pending`, so a read cannot disable Close.

There is only one vertical scroll area for the active screen:

- With no dialog open, the device list page scrolls normally.
- With dialogs open, only the topmost dialog's content scrolls. Its title and
  Close control stay visible; the page and underlying dialogs stay fixed.
- Folder lists, long forms, and technical output expand into that scroll area
  rather than creating nested vertical scrollbars. Wide data may still scroll
  horizontally.
- The device view tabs stay on one row in the dialog header. When they do not
  fit, the row scrolls sideways and a newly selected tab is scrolled into
  view; the labels stay the same at every width, with no breakpoint.
- Closing a dialog restores the underlying screen's previous scroll position.

Keep the current behavior where clicking the device-dialog backdrop can
discard unsaved settings. The rules for accessibility are in
[Accessibility](#accessibility).

## Visual design

Structure and simplicity guide the interface as it grows. New screens should
look like the existing ones: build them from the theme and the shared
components below, and follow the Applications screens where a pattern is not
described here. Prefer extending a shared component or token over adding a
local variant, and when something new is needed, add it to the theme or the
shared components so the next screen can use it too.

### Theme

[theme.ts](src/resources/theme.ts) defines the colors, spacing and shared sizes
as `--axis-*` custom properties, and switches between light and dark mode with
the browser's color scheme. Use these properties in feature styles instead of
literal values:

- Color: `background` for the page, `surface` for cards and dialogs,
  `surface-muted` for quiet fills such as technical output, `text`, `border`
  for cards, dividers and other edges that only group content,
  `control-border` for the edges of buttons, inputs, text areas and selects, `primary` and `on-primary`, the status colors `success`, `warning` and
  `danger`, `pending` for indicators of work in progress such as connecting,
  and `backdrop` behind modal dialogs.
- Type: `font-family`, `font-size` for body text, `font-size-large` for section
  headings, `font-size-small` for supporting details, `font-weight-normal` and
  `font-weight-medium`, and `line-height`.
- Space: `--axis-space-1` to `--axis-space-6` (0.25 to 1.5 rem). `space-2`
  stands between related controls and list rows, `space-3` between the parts of
  a section, and `space-4` between sections and inside cards.
- Shape and size: `radius-control` for controls and code blocks,
  `radius-card` for cards, `border-width`, `control-height` for the minimum
  height of buttons, `content-width` for the page's maximum width, and
  `focus-ring` and `focus-ring-offset` for the outline of the focused control.

The theme maps Web Awesome's `--wa-*` properties from these. Features do not
set `--wa-*` properties; change the mapping in the theme or a shared component
instead. Layout widths that belong to one screen, such as the dialog width, are
written where they are used. A Vitest test fails when a color, text size or
weight is written anywhere but the theme, and another fails when a text color
has less than 4.5:1 contrast, or `control-border` less than 3:1, against
`background`, `surface` or `surface-muted` in either mode.

### Components

Features build on the shared components in [components](src/components/)
rather than using Web Awesome elements directly:

| Component                                                            | Use it for                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`axis-button`](src/components/axis-button.ts)                       | Every button; there are no native buttons. Outlined by default. Use `variant="brand"` for the action that carries out a workflow, such as Save settings, Install application or Confirm restart, and `variant="danger"` for actions that remove or reset something, such as Uninstall, Remove license or Factory default. A variant says what the button does, never how its last use went. Set `pressed` for the chosen one of several, `expanded` for disclosure, and `busy` while its action runs; pressed and expanded share one look. |
| [`axis-button-list`](src/components/axis-button-list.ts)             | A list of full-width rows; see [Button lists](#button-lists). Sort names with `sortByName`.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| [`axis-card`](src/components/axis-card.ts)                           | A section of the page or the device dialog.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| [`axis-dialog`](src/components/axis-dialog.ts)                       | Every modal; see [Dialogs and scrolling](#dialogs-and-scrolling).                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| [`axis-view-status`](src/components/axis-view-status.ts)             | The colored line that shows whether a view's data is fresh, saved, being read, not read yet, or failed; see [Data status lines](#data-status-lines).                                                                                                                                                                                                                                                                                                                                                                                       |
| [`confirmation`](src/components/axis-confirmation.ts)                | Every question before an action; see [Dialogs and scrolling](#dialogs-and-scrolling).                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| [`message`, `failedRead`, `warningMark`](src/components/messages.ts) | Every error, warning and status text, a failed read with its Retry button, and the triangle before a caution in a row; see [Status and color](#status-and-color).                                                                                                                                                                                                                                                                                                                                                                          |
| [`submitOnEnter`](src/components/forms.ts)                           | Every form that saves, reads, or asks a question first; see [Layout and type](#layout-and-type).                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| [`selector`](src/components/selector.ts)                             | Every select, as a native one can show something else than what the app has. Only a field with a `name`, whose value stays in its form until that is sent, is a native select. `placeholder` is what it says before a choice, and `plainOptions` makes options of plain values.                                                                                                                                                                                                                                                            |
| [`fileDrop`](src/components/file-drop.ts)                            | Every place where a file is dropped or chosen.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| [`searchField`, `matchesSearch`](src/components/search-field.ts)     | The field above a list that can grow long, and what it keeps; see [Button lists](#button-lists).                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| [`saveFile`](src/components/save-file.ts)                            | Every file that the browser makes itself, such as the event log. Name it with `fileName`, and put its button in an `.actions` row above a list that can grow long.                                                                                                                                                                                                                                                                                                                                                                         |
| [`format.ts`](src/format.ts)                                         | `joinFacts` for the facts of a supporting line, `formatMoment` for a point in time, `fileName` for a file that is saved, `signatureLabel` for a package's signature.                                                                                                                                                                                                                                                                                                                                                                       |

A module that renders a component imports it, such as
`import "./components/axis-device-list"`, so the element is registered; do not
rely on another module having imported it. Formatting that is shared by
several views lives outside the components, such as
[device-details.ts](src/device-details.ts), so that it can be tested in Vitest
and imported without registering an element.

A button's label names its action; show the result of that action as text
beside it or in the view, not appended to the label.

Use at most one `brand` action per form or confirmation step; a step on the way,
such as Select this folder, stays outlined. A destructive
action and its confirmation are both `danger`; Cancel and other secondary
actions stay outlined. Put a workflow's actions in an `.actions` row after its
content, the action first and Cancel last.

### Layout and type

The page is one column, at most `content-width` wide, with the device list in
a card of button rows.

There are two surfaces, and one box inside them:

- The page and the device dialog have the `background` color, and every section
  on them is an `axis-card`. A device view is one card: its heading, with the
  view's own controls at the end of the same row, then messages, then content.
- A dialog over the device dialog is itself the `surface`. Its content stands
  directly in it, never in another card.
- A `.group` is a box inside either: one item of a list, a set of controls that
  belong together, or a question. A group in a group gets the surface color.

Containers space their content, so a view never sets a margin. Cards, groups,
sections, forms, fieldsets, details and `.stack` put `space-3` between their
children, and a dialog puts `space-4` between its sections. When two things
touch, something stands outside such a container; a button always stands in an
`.actions` row, or beside its field in a `.field-action`.

[contentStyles](src/resources/theme.ts) holds what every view shares: the look of
text, fields and boxes, and the classes below. A component with a shadow root of
its own, such as the device list, includes it in its `styles`.
Use them before writing a new one, and add a new one there when several views
need it:

| Class                   | Use it for                                                            |
| ----------------------- | --------------------------------------------------------------------- |
| `.actions`              | A row of buttons, also a single one.                                  |
| `.split`                | Text at the start and its controls at the end, such as a heading row. |
| `.row-text`             | A name with its supporting lines, in rows and choices.                |
| `.meta`                 | Supporting text: small, normal weight.                                |
| `.group`, `.group-list` | A box, and a list of them.                                            |
| `.choice`, `.drop`      | A group that is a radio choice, and one that takes a file.            |
| `.badge`                | A short state beside a name, with `data-kind` `success` or `warning`. |
| `.field-action`         | A field and the button that acts on it.                               |
| `.view-tabs`            | The views in a dialog's header, with `.active` on the shown one.      |
| `.log`                  | Compact rows that may expand, newest first.                           |
| `.stack`                | Any other container that spaces its children.                         |

A field is a `label` with its text above the control. In a row of a list or in
an `.actions` row, what stands beside the control or its own choices can say
what it is, as in "2.0.0 → 3.0.0" and "One at a time"; it then has an accessible
name instead. A checkbox, radio button or switch stands before its text; the
layout follows from the control, without a class. Fields that are sent together stand in a `form` whose button has
`type="submit"`, and Enter in a field presses that button, with
[submitOnEnter](src/components/forms.ts). Leave it out where the button starts
something on the device at once, such as a siren or an upgrade.

Name and value pairs are a `dl`. Technical output is a `pre`, and secondary
information, such as raw data, stands in a `details` that keeps its state.

Long names and values wrap rather than widen the layout. `contentStyles` makes
all text do so, and a view does not turn it off. In a row, give a column that
holds a value a limit, such as `fit-content(10rem)`, so that a long one leaves
room for the name beside it.

Headings follow the page structure: one `h1` for the page, `h2` for a dialog
title, which the dialog shell provides and is the only `h2` in a dialog, `h3`
for a view's heading and the sections inside a dialog, and `h4` below that.
Supporting details, such as device and application metadata, use
`font-size-small` at normal weight. Separate names from descriptions by size or
weight, not only by color.

Feature styles live next to their views, in a `*-styles.ts` file or in the
view file for a self-contained feature such as firmware updates; shell styles
are in [app-styles.ts](src/app-styles.ts).

### Status and color

Show every message with `message`, which gives each kind one look and one way to
be announced. An error is red and interrupts a screen reader; a warning is amber
and a status has the color of the text, and both wait until it is idle. A text
that is always there, such as a consequence inside a question, is a plain
paragraph. Show what an action led to as text in the same card or dialog, never
only as a tooltip, a hidden live region, or the color of the button.

Success, warning and danger colors always come with text, a label or a
description; never rely on color alone. Indicators that pulse while work is in
progress stop pulsing when the user prefers reduced motion. Every focused
control gets the same outline from `contentStyles` and the theme; a view defines
none of its own.

### Accessibility

The web client meets WCAG 2.2 level AA:

- Text and its background have at least 4.5:1 contrast, and the edges that
  show where a control is have at least 3:1. Keep the theme colors within
  these limits; the theme test checks them.
- A button's accessible name is its visible text. Where the same button stands in
  several rows, the name holds that text and says what it is about, as in
  "Update People Counter on Front door". A row with supporting lines,
  such as a device, application or interface row, is named by its whole text,
  and symbols that only repeat the words are `aria-hidden`. Use `title` only
  for information that is not visible.
- Keyboard flow and screen-reader wording still need a manual check.

### Checks

Tests keep the rules above. When a rule is added or changed and it can be
measured, add it to the test that fits, so that it holds for every view:

- [screens.spec.js](tests/e2e/screens.spec.js) opens every view and dialog in
  [screens.js](tests/e2e/screens.js) in light and dark mode and at phone width,
  so add each new one there, also with more rows than fit on one screen when it
  is a list. It looks inside the components that draw a view of their own, such
  as the device list. It fails on:
  - any violation of the WCAG A and AA rules that axe can check
  - a button whose name does not hold its text, and a field without a visible
    label, except in rows, or with the browser's own look
  - a select whose text does not fit; a reason belongs in a note, not in a
    select that has nothing to choose
  - a second `brand` button in a form or question, an answer that does not start
    with "Confirm", and a Cancel that is not last
  - a skipped heading level, and two open dialogs with the same title
  - dialog controls in another order or outside their corner
  - controls that touch, and a button outside an `.actions` row
  - a view with ten or more rows and no search field
  - content wider than the screen, and long names and values that do not wrap
- [reading.spec.js](tests/e2e/reading.spec.js) closes dialogs with Close and
  Escape while a device does not answer. Add a dialog that reads something new.
- [design-rules.test.ts](tests/design-rules.test.ts) reads the source. It fails
  on a native button, a native select outside a form that reads it, a message
  written by hand instead of with `message`, an alert that is not an error,
  facts joined with a dash, a margin or text that cannot wrap in a feature, the
  selector `* + *`, which makes every new event restyle the whole log, and a
  shared component that this document does not name.
- [theme-tokens.test.ts](tests/theme-tokens.test.ts) checks the contrast of the
  theme colors, and that colors and text sizes only come from the theme.

## Actions and errors

Require a successful current-session refresh of relevant application data
before enabling start, stop, restart, uninstall, update, or license changes.
After restart, while that refresh is pending or has failed, leave cached
information visible but disable those actions and offer retry. Installation
also requires current support and package checks. Device restart and settings
retain their existing confirmation and connection-test rules; their
availability is not tied to cached device information.

Show refresh errors within the affected view without replacing cached content
or opening another dialog. Keep the error until a successful retry. If there is
no data, show the error and a Retry action. Write errors remain in the
originating view or dialog; explicitly warn if the outcome is uncertain.
Error messages from the server end with one next step when one fits, such as
checking the password or opening Device requests to see what was sent;
show the message as it is.
Preserve current confirmation, pending-operation, and verification safeguards.

Put each action with what it changes:

- Changes to the app's saved device (connection settings) go in the device
  dialog header, under Settings.
- Operations on the whole device go in the Device actions card at the end of
  Device information: Restart device, Upgrade firmware… and Factory default….
  An action that needs a fresh status opens the place that owns it and reads
  that status first; the firmware actions open the firmware details in
  Interfaces and continue there only when the new status allows them.
- Actions on one application or interface go in its details.
- Refresh stands in the header of the dialog it reads again, and Retry in the
  view that failed.
- An action that removes, resets or restarts something, or weakens security, is
  confirmed where it was started; see
  [Dialogs and scrolling](#dialogs-and-scrolling).

## Screens and workflows to preserve

The shell in [app.ts](src/app.ts) composes feature controllers and presentation,
[the device list](src/components/axis-device-list.ts), and
[the device-information view](src/components/axis-device-health.ts). The
[browser tests](tests/e2e/) provide regression examples, one file per feature
with shared setup in [helpers.js](tests/e2e/helpers.js).

| Screen or workflow               | Purpose and important behavior                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Device list and discovery        | Show saved and newly discovered devices; select a saved device or register a discovered one. The search finds both, by name and by everything on the second line. A new scan empties it, so that what is found shows. The Discover devices button only names its action (Discovering devices… while it runs, Retry discovery after a failure); the result or error is visible text beside it in a `role="status"` element. Saved rows are not live health checks. |
| Registration                     | Enter connection details and test the connection before saving. Explain HTTP and certificate-verification risks.                                                                                                                                                                                                                                                                                                                                                  |
| Device information               | Show identity, product, model, firmware, and read time; warn on a serial mismatch. Device actions confirm a restart, which is not proof of completion, and start a firmware upgrade or factory default.                                                                                                                                                                                                                                                           |
| APIs                             | Show API data and safe documentation links.                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Interfaces                       | Browse interface results. The applications interface opens Applications.                                                                                                                                                                                                                                                                                                                                                                                          |
| Device settings                  | Edit local connection settings; connection changes require a successful test. Preserve the current return and dismissal behavior.                                                                                                                                                                                                                                                                                                                                 |
| Server settings                  | Configure discovery interfaces and the ACAP folder, browse folders, inspect catalog results, and provide cache clearing.                                                                                                                                                                                                                                                                                                                                          |
| Applications overview            | Show installed apps, state, signatures, and update indicators; provide installation and license entry points and confirmed unsigned-policy changes.                                                                                                                                                                                                                                                                                                               |
| Application details              | Show available app and license information; start or stop directly, confirm restart or uninstall, and open configuration when available.                                                                                                                                                                                                                                                                                                                          |
| Installation and package details | Browse catalog suggestions and versions or upload an `.eap` file; display findings and selected-package details, then confirm and verify installation.                                                                                                                                                                                                                                                                                                            |
| Application versions             | Show version findings and confirm updates or downgrades; Escape from confirmation returns to the versions list. Preserve recovery safeguards for failed upgrades.                                                                                                                                                                                                                                                                                                 |
| Licenses                         | Select an application, upload a license, or confirm removal; preserve validation, pending-state locks, and error reporting.                                                                                                                                                                                                                                                                                                                                       |

## Applications in Updates

The Applications part answers which devices have an application, in which
version, and whether the ACAP folder has a newer one, and updates them.
Installing an application that a device does not have, downgrades, licenses,
starting and stopping stay in the device's own Applications view.

- One card per application, named as the devices name it, with its package name
  and the newest version in the folder. Under it one row per device: name,
  address, status, and the installed version with an arrow to the newer one.
- When a newer package does not suit a device, the row says why, such as another
  architecture, also when an older one than that does.
- A row with newer packages has a version selector like the one in Firmware,
  newest first, and is selected from the start with the newest that needs no
  caution. Its checkbox leaves it out of Update selected, in the same bar as in
  Firmware, and its own Update updates it alone. Without a newer package both
  are disabled. Select all eligible and Clear selection also hold for rows that
  are read after them.
- A package from another vendor is never blocked and never the default. The row
  says so after a warning triangle (`warningMark`), the selector names the
  vendor, and choosing it selects the row. Select all eligible goes back to the
  packages that need no caution.
- When several devices have something to choose, the card's heading has a
  selector, Version for all, that chooses a version for all of them, whatever
  file their architecture needs. Rows that cannot have that version stay as they are.
- Before the question, each device is asked about its applications and the
  packages again, as the list may be old. The server uses the same rule as for
  the list, and an application that no longer has an update is left out alone.
  The question lists every update with its versions, then each finding to look
  out for once, with the updates that it is about. What was not checked, such as
  the vendor ID, is one sentence.
- The question offers to remove the old application first if the vendor differs.
  It is off for every new question, and the confirm button turns into a danger
  button with it, because data and settings are lost. The server removes an
  application only after its device has refused the package for that reason. The
  card of a replaced application says so, and whether the new one is stopped.
- _Needs attention | All applications_ works like the choice in Firmware. Needs
  attention keeps the rows with a newer package. Without an ACAP folder there is
  nothing to compare with, so All applications is chosen until the reader
  chooses.
- All applications ends with Other devices: every saved device that has no row,
  and why, and every device that could not be read. A device that could not be
  read keeps the rows it had. Needs attention only counts the failures.
- Open on a row opens that application on that device, in the device's dialog
  over the list, and Open on a row under Other devices opens the device. Closing
  the dialog leads back to the row, and that device is read again, so an update
  or a new password shows.
- The first time the part is opened on a page, all devices are read. After that
  only Check devices reads them again. While they are read, the list fills in
  and says how many are left. It rests when it is hidden or a device's dialog
  covers it, and reads the server's list again when it is back.

## Package catalog checks

The server retains its five-minute local ACAP folder scan. Periodic
browser-triggered application update assessments have been removed: checking
the device for updates happens on demand, such as loading or refreshing
Applications or following a relevant change. A filesystem watcher is a
possible separate improvement, not a prerequisite for this refactor.

Two commands cover all saved devices at once. `applications/overview` compares
each device's saved applications, architecture and AXIS OS version with the
latest folder scan, and contacts no device. `applications/check` scans the
folder and then reads the identity and the applications of every saved device,
four at a time, whether or not a browser waits; `remaining` counts the devices
left. With `device` it reads only that one, without a scan. Both use the views
that opening a device saves, so the list and the device never disagree. Only
the reason why a device could not be read is kept apart, in memory, until the
device is read.

## Ownership

Use composition rather than a shared workflow base class or a generic screen
registry. Each feature owns its state and actions; shared controls know only
about presentation and interaction.

When a request can be started again, or its view closed, before it answers,
guard it with [`LatestRequest`](src/controllers/latest-request.ts) instead of a
hand-written counter. `start()` makes every earlier request stale and returns a
check to call before applying the answer; `cancel()` makes them all stale, as
when the view closes or the data is invalidated. `watch()` returns the same
check without making anything stale, for a request that must give way to the
next `start()` or `cancel()` but must not cancel the requests already in
flight, such as a firmware write or a progress poll.

The page re-renders when shown state changes, and there is one way to make
that happen: shown state lives in fields listed in
[`observeFields`](src/controllers/observe-fields.ts), so assigning a new value
re-renders. Do not hand-write getter and setter pairs or call a render callback
after a change. Objects, maps, sets and lists held in those fields are replaced,
never changed in place, because an in-place change is not an assignment and
would not re-render. A store whose entries are themselves records, such as the
device views and the application records, observes each entry's shown fields
too. The one in-place change allowed is creating an empty entry on first use:
an empty entry shows the same as none, so adding it needs no render. Fields
that change with every live event, such as the event log's history, render
once a frame instead of on each assignment.

| Owner                                                                           | Responsibility                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Application shell](src/app.ts)                                                 | Connection lifecycle, the saved device list, selected device, top-level navigation, and feature composition                                                                                                                                         |
| [Discovery controller](src/features/discovery.ts)                               | Local network scans, the order devices appear in, and scans interrupted by the connection                                                                                                                                                           |
| [Device view reads](src/features/device-view-reads.ts)                          | Opening Health, APIs and Interfaces, choosing saved data or a device read, and noticing replaced devices or changed firmware                                                                                                                        |
| [Device views](src/controllers/device-views.ts)                                 | One per-device owner of displayed device information/API/interface data, freshness, read ordering per view and result, saved-cache loading, warnings, and memory-only interface results                                                             |
| [Applications controller](src/features/applications.ts)                         | Support and composite refresh, current-session write guards, starting, stopping, restarting and removing applications, the unsigned-application policy, and confirmations; owns the controllers below                                               |
| [Application records](src/features/application-records.ts)                      | Per-device application records, saved summaries and updates, current reads, and the overview's refresh progress                                                                                                                                     |
| [Application license controller](src/features/application-license.ts)           | License removal and upload                                                                                                                                                                                                                          |
| [Application updates controller](src/features/application-updates.ts)           | Catalog updates, and checking what was installed when an update's outcome is unknown                                                                                                                                                                |
| [Updates controller](src/features/updates.ts)                                   | Which part of the Updates dialog is open and what is searched for there, and the batch that the server runs: following it, and starting, skipping and checking updates once each                                                                    |
| [Updates dialog](src/features/updates-view.ts)                                  | The dialog about software on all devices, its two parts, and the row that both use for a device; [update-batch-view.ts](src/features/update-batch-view.ts) has the bar and the batch that they share                                                |
| [Firmware in Updates](src/features/firmware-updates.ts)                         | The devices with newer firmware, the image chosen for each, parked notices, and the review before a batch; its presentation is [firmware-updates-view.ts](src/features/firmware-updates-view.ts)                                                    |
| [Applications in Updates](src/features/application-overview.ts)                 | The list of applications on all devices, reading the devices for it, which of them to update, and the review before a batch; its presentation is [application-overview-view.ts](src/features/application-overview-view.ts)                          |
| [Application installation controller](src/features/application-installation.ts) | Package and catalog installation, with the device's architecture and supported SDKs                                                                                                                                                                 |
| [Applications view](src/features/applications-view.ts)                          | Application overview and details, and dialog synchronization; composes the dialog views below                                                                                                                                                       |
| [Application dialog views](src/features/application-installation-view.ts)       | The installation, [update](src/features/application-updates-view.ts), and [license](src/features/application-license-view.ts) dialogs, and the [catalog candidates](src/features/application-candidates-view.ts) shared by installation and updates |
| [Device settings controller](src/features/device-settings.ts)                   | Saving discovered devices and changing a saved device's alias or connection; changed connection details must pass a connection test first                                                                                                           |
| [Device settings view](src/features/device-settings-view.ts)                    | Registration and device settings dialogs                                                                                                                                                                                                            |
| [Server settings controller](src/features/server-settings.ts)                   | Group drafts, partial saves, folder browsing, catalogue request ordering, and cache clearing                                                                                                                                                        |
| [Server settings view](src/features/server-settings-view.ts)                    | Settings group list, forms, and child-dialog presentation                                                                                                                                                                                           |
| [API probe](src/features/api-probe.ts)                                          | Probe an API: the form's values, one read at a time, and the device's reply; its dialog is [api-probe-view.ts](src/features/api-probe-view.ts)                                                                                                      |
| [Device requests](src/features/device-requests.ts)                              | The Device requests panel: polling while it is open and connected, newest first, and Clear requests; its panel is [device-requests-view.ts](src/features/device-requests-view.ts)                                                                   |
| [Interfaces controller](src/features/interfaces.ts)                             | Interface selection, result reads, modal focus/visibility, configuration API details, and confirmed device restart; owns the editors below                                                                                                          |
| [Interface editors](src/features/interface-state.ts)                            | mDNS-SD, PIR sensor, I/O port, siren, device service, and firmware editors that share the interfaces state and cache through one context, each forgetting its edits when the details change                                                         |
| [Device-view presentation](src/features/device-views-view.ts)                   | Device information and its Device actions, API documentation buttons, interface summaries, and interface results and controls                                                                                                                       |
| [Device-view renderers](src/features/device-views-renderers.ts)                 | Event, configuration API, and temperature presentation that needs no view state, and write outcome messages                                                                                                                                         |
| [Device services controller](src/features/interface-service.ts)                 | What is typed in the groups of a device service, one call at a time with its question and answer, reading again after a change, and following the service                                                                                           |
| [Device services view](src/features/device-service-view.ts)                     | The groups, forms, lists and activity of any device service, from the tables of [the Intercom service](src/features/device-intercom-view.ts) and [the Call service](src/features/device-call-view.ts)                                               |
| [mDNS-SD view](src/features/device-mdnssd-view.ts)                              | mDNS-SD settings with scan, save, and cancel controls inside the interface details dialog                                                                                                                                                           |
| [Firmware view](src/features/device-firmware-view.ts)                           | Firmware status, firmware actions, and the firmware upgrade dialog                                                                                                                                                                                  |
| [Events view](src/features/events-view.ts)                                      | Live events panel and the event log dialog                                                                                                                                                                                                          |
| [WebSocket data layer](src/data/)                                               | Typed commands/results and transport lifecycle                                                                                                                                                                                                      |
| [Shared controls](src/components/)                                              | Buttons, lists, dialog shell, freshness indicators, and focus restoration                                                                                                                                                                           |

Feature templates render into the existing application root. This preserves
theme styles, focus targets, and the single-scroll dialog layout without
introducing another shadow-root boundary. The shell owns one
[AppState](src/controllers/app-state.ts) with the connection status, selected
device and view, view loading, and shell error. Features read and change it
directly; setting a new value re-renders. Other feature lifecycle events go
through typed callbacks; features do not receive the whole application. Do not
mirror a feature's state back into shell fields or introduce a second store of
selected data. To return focus after a dialog or editor closes, use
[restoreFocus](src/components/focus.ts).

Each interface's details dialog is described by one entry in the interface
table in [the device-view presentation](src/features/device-views-view.ts):
its description, button hint, notices, covering child dialog, and result
renderer. Interfaces without an entry get a read-only description and their
reported fields or JSON. Add or change an interface's presentation there
rather than adding checks of its name elsewhere.

The [server](../app/web/server/) coordinates device reads and binds them to
resolved device records. It has one module per feature: `app.py` creates the
routes, access checks, and uploads; `commands.py` dispatches WebSocket
commands to `devices.py`, `device_commands.py`, `settings.py`,
`discovery.py`, `catalogs.py`, `view_cache.py`, and `events.py`; and
`coordination.py` shares identical in-flight reads. The [cache](../app/web/cache.py) owns the allowlisted
schema and owner-restricted atomic file boundary. These remain separate from
frontend state; cached data is never authority for a device write.

## Verification

Use focused controller tests for response ordering, invalidation, hydration,
composite status, and retained content after failure. Keep browser regressions
for cache transitions, reconnects, cross-tab invalidation, write safeguards,
alphabetical lists, focus, dismissal, and scrolling. Keep Python and TypeScript
wire contracts aligned when commands change.

The [cache tests](../../tests/app/web/test_cache.py) exercise persistence, size limits,
and failed writes; the [server tests](../../tests/app/web/server/) exercise
partial settings, shared-read behavior, and resolved device identity. Follow
the commands in [CONTRIBUTING.md](../../CONTRIBUTING.md) and regenerate the packaged
bundle through the frontend build rather than editing it manually.
