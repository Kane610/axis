# Handling different versions of a device API

December 2026. Follows from the MQTT version bug fixed in pull request #976.
A note for later: nothing here is decided or scheduled.

## Question

How should the library choose the version it sends with a request, and what
should it do when a device supports a different one?

## What happened

A camera listed `mqtt-client` 1.6. The library sent 1.6 to both MQTT
endpoints, but `event.cgi` has its own version, 1.2 on that camera, listed as
the separate API `event-mqtt-bridge`. The camera answered with error 2100, "API
version not supported". Reading failed with an unrelated `KeyError`, and
changing the published events would have failed without any error.

## How it works today

- `ApiHandler.api_version` is the version the device lists for the handler's
  `api_id`, or the handler's `default_api_version` when it lists none.
- So the library asks for the newest version the device offers, whether or not
  the models were written for it. The version sent changes when a device is
  upgraded, without a change in the library.
- One handler has one version, even when it uses several endpoints.
- Some requests ignore the listed version and send a fixed one. Temperature
  control, firmware management, and the application handlers do this.
- Several handlers have `get_supported_versions()`, but nothing uses the answer
  to choose a version.
- Most decoders do not look for an `error` in a JSON reply. Reads then fail with
  a `KeyError`; writes that return raw bytes look successful. Firmware
  management and Device Configuration do check. The `error_codes` tables on the
  request classes are not used for this.

## Places to check

- **View areas** share part of the MQTT pattern. Reading is not suspect: it sends
  the version listed for `view-area` to `info.cgi`, the endpoint that version
  describes. `set_geometry()` and `reset_geometry()` send the same version to
  `configure.cgi`, which has its own supported-version request. If that
  endpoint lists a different version, the change is refused and looks like it
  worked. Not confirmed on a device. To confirm, compare
  `get_supported_versions()` with `get_supported_config_versions()`; both only
  read.
- MQTT and view areas are the only handlers with one listed version and more
  than one endpoint among those that use the listed version.
- **Newer versions than the models know.** Replies could gain, rename, or drop
  fields. The MQTT decoders, for example, require most event fields.

## Options

1. **A version per endpoint.** Let a request name the API whose version it
   uses, instead of always using the handler's. Fixes the MQTT kind of bug.
2. **Limit to versions the models know.** Send the lower of the listed version
   and the newest version the models were written for. Behavior then stays the
   same when a device is upgraded. Needs a known-version value per API, and a
   rule for a device that only supports a newer major version.
3. **Report error replies.** Turn an `error` in a reply into a library
   exception with the code and message. Makes the next version problem obvious.
4. **Retry on error 2100** with a version from `get_supported_versions()`. Costs
   extra requests, only after a failure.

Pull request #981 adds a first part of option 3: the library can raise these
errors, but only if asked to, and the application asks when it reads one
interface.

Suggested order: 3, then 1, then 2. Option 4 only if those are not enough.

## Constraints

- Home Assistant and other integrations use the library directly. No extra
  requests at startup and no work on the event path.
- Option 3 raises errors where calls now appear to succeed, and may replace
  exceptions that integrations catch today. Needs a compatibility review.
- Option 2 can lower the version sent to existing devices. Check that no model
  relies on fields from a newer version.

## Open questions

- Does a device accept every older minor version within the same major version?
  The fallback to 1.0 assumes so. Check the VAPIX documentation.
- Which versions were the current models written for? The `API_VERSION` values
  range from 1.0 to 1.3 and may be minimums rather than tested versions.
- Which other APIs have endpoints with separate versions?
- Do Device Configuration APIs, which put the major version in the path, need
  the same rules?
