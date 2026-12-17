---
name: add-device-configuration-api
description: Add an Axis Device Configuration API (the separately discovered configuration catalog, not CGI API discovery), from documentation comparison through models, handler, registration, and tests. Use when asked to support a new Device Configuration API or a new version of one.
---

# Add a Device Configuration API

Follow `CONTRIBUTING.md` → "Adding a Device Configuration API". It is the
authoritative checklist; this skill only turns it into a working order. Look at
an existing handler in `axis/interfaces/device_configuration/` and its tests
before starting.

## Steps

1. **Inventory the API.** Compare the published documentation with the
   device-provided documentation, model, and OpenAPI specification when
   available. List properties, operations, request and response shapes, and
   permissions. Write down omissions, conflicts, and open schema questions
   instead of guessing defaults. Treat device-provided data as untrusted.
   Share the inventory with the user before writing code.
2. **Models** in `axis/models/device_configuration/`.
3. **Handler** in `axis/interfaces/device_configuration/`: extend
   `DeviceConfigurationHandler`, declare the configuration API ID and major
   version, and register it on `DeviceConfiguration` as an `_handler`
   attribute named `device_configuration.<name>`. Use the configuration
   catalog's version, endpoint, and freshness checks. Do not add automatic
   initialization.
4. **Behavior.** Validate advertised paths with the existing helpers. Surface
   authentication, permission, unsupported, and malformed-response errors.
   Invalidate cached settings on discovery refresh and on any attempted write.
   Send writes and actions once; report uncertain outcomes and read current
   state before any retry.
5. **Document** the supported API and firmware versions and the evidence for
   them. State what was not verified on a physical device.
6. **Surface it.** Check that the versions show in the web APIs list and that
   the interface is discoverable. Ask the user which operations need CLI or web
   controls; follow `app/frontend/FRONTEND_DESIGN.md` for any web controls.
7. **Tests:** catalog support and registration, versions and paths, request and
   response shapes, invalid input and failure responses, cache freshness, and
   single-attempt writes with uncertain outcomes. Distinguish mocked results
   from real-device validation in the pull request description.
