/**
 * Every view and dialog of the client, each opened in a few steps against a
 * server that answers any command with the sample data below. screens.spec.js
 * checks them all; add a new view or dialog to SCREENS when the client gets one.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** What a VAPIX service answers, which the unit tests use as well. */
const service = (name) =>
  JSON.parse(
    readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), "utf8"),
  );
export const intercom = service("intercom");
export const calls = service("call_service");

const device = (serial, alias, model, host) => ({
  serial,
  alias,
  model,
  host,
  port: 0,
  web_proto: "https",
  verify_ssl: false,
  is_companion: false,
  discovery: null,
});
const devices = [
  device("A1", "Front door", "I8116-E", "192.0.2.11"),
  device("A2", "Entrance", "M1075-L", "192.0.2.12"),
  device("A3", "Garage", "A9161", "192.0.2.13"),
];
/** More devices than fit on one screen. */
const many = [
  ...devices,
  ...Array.from({ length: 9 }, (_, index) =>
    device(`B${index}`, `Camera ${index}`, "I8116-E", `192.0.2.5${index}`),
  ),
];

const image = (version, comparison) => ({
  image: {
    filename: version ? `I8116-E_${version}.bin` : "custom.bin",
    digest: "a".repeat(64),
    size: 1,
    version,
    products: [],
    hardware_ids: [],
    upgradeable_from: [],
    source: "archive",
  },
  reason: "metadata",
  comparison,
});
const matches = [
  image("12.11.65", "newer"),
  image("12.9.60", "older"),
  image("", "unknown"),
];
const known = (model, firmware_version, parked = "") => ({
  model,
  firmware_version,
  hardware_id: "",
  observed_at: "",
  source: "device",
  refresh_error: "",
  parked,
});
const firmwareCatalog = {
  folder: "/srv/firmware",
  images: matches.map((match) => match.image),
  errors: [{ filename: "broken.bin", message: "Not a firmware image." }],
  error: "",
  matches: { A1: matches },
  devices: {
    A1: known("I8116-E", "12.10.70"),
    A2: known("M1075-L", "12.10.65", "12.11.65"),
    A3: known("A9161", "1.84.3"),
  },
};
const online = (model, installed, version, error = "", downloads = []) => ({
  model,
  installed,
  version,
  url: "",
  checked_at: 1767348000,
  attempted_at: 1767348000,
  error,
  comparison: version ? "newer" : "unknown",
  downloads,
});
const onlineFirmware = {
  checking: false,
  error: "",
  folder: "/srv/firmware",
  devices: {
    A1: online("I8116-E", "12.10.70", "12.11.65", "", [
      {
        version: "12.10.70",
        stage: "downloading",
        filename: "",
        received: 60000000,
        total: 200000000,
        error: "",
      },
    ]),
    A2: online("M1075-L", "12.10.65", "12.11.65"),
    A3: online("A9161", "1.84.3", "", "No published firmware was found."),
  },
};
const firmware = {
  status: {
    active_firmware_version: "12.10.70",
    active_firmware_part: "RFS1",
    inactive_firmware_version: "12.9.60",
    is_committed: true,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: "2025-11-20T08:12:00Z",
  },
  versions: ["1.4"],
};
const job = (id, device, stage, message = "", other = {}) => ({
  id,
  kind: "firmware",
  device,
  name: "",
  filename: "I8116-E_12.11.65.bin",
  version: "12.11.65",
  previous_version: "12.10.70",
  stage,
  started_at: stage === "queued" ? null : 1767348000,
  finished_at: message ? 1767348200 : null,
  message,
  upload_message: "",
  responded_at: null,
  removed: false,
  ...other,
});
export const packageJob = (id, device, stage, message, upload_message = "") =>
  job(id, device, stage, message, {
    kind: "application",
    name: "People Counter",
    filename: "people_counter_3.0.0.eap",
    version: "3.0.0",
    previous_version: "2.0.0",
    upload_message,
  });
export const batch = (...jobs) => ({
  concurrency: 1,
  server_time: 1767348060,
  revision: 1,
  jobs,
});

const api = (id, name, interface_name) => ({
  id,
  name,
  version: "1.1",
  status: "official",
  doc_link: "https://example.com/doc",
  interface_name,
});
const named = (name, extra) => ({
  name,
  api_id: "",
  api_version: "",
  initialized: true,
  items: 1,
  listed: true,
  probe_attempted: false,
  probe_succeeded: false,
  supported: true,
  ...extra,
});
const configured = (id) => ({
  configuration_api_id: id,
  api_version: "2.0.1",
  availability: "supported",
});
const topic = "tns1:Device/tnsaxis:Sensor/PIR";
const item = (name, is_property_state) => ({
  name,
  nice_name: "",
  value_type: "xsd:int",
  values: ["0", "1"],
  is_property_state,
});

/** What each interface reads, by the name device/read asks for. */
const READS = {
  device_configuration: {
    "mdnssd/v2": {
      id: "mdnssd/v2",
      api_id: "mdnssd",
      major_version: "v2",
      version: "2.0.1",
      state: "released",
      rest_api: "/config/rest/mdnssd/v2",
      doc: "/config/discover/apis/mdnssd/v2/doc.md",
    },
  },
  "device_configuration.mdnssd": {
    0: { id: "0", enabled: true, friendly_name: "Front door" },
  },
  "device_configuration.siren_and_light": {
    0: {
      id: "0",
      functions: {
        Siren: {
          name: "Siren",
          function_class: "SIREN",
          health_check_supported: true,
          patterns: {
            Evac: { name: "Evac", intensities: [1, 2], priorities: [1] },
          },
          tasks: {
            3: { id: "3", pattern: "Evac", intensity: 2, duration_left: 9 },
          },
        },
        Light: {
          name: "Light",
          function_class: "LIGHT",
          beam_shape: { default: "Wide", shapes: ["Wide", "Narrow"] },
          patterns: {},
          tasks: {},
        },
      },
      maintenance_mode: { running: false, supported: true },
      profiles: {
        Alarm: {
          name: "Alarm",
          description: "Loud",
          functions: { Siren: { pattern: "Evac", intensity: 2 } },
          resume_on_startup: false,
        },
      },
    },
  },
  event_instances: {
    [topic]: {
      topic,
      name: "PIR sensor",
      is_available: true,
      stateful: true,
      stateless: false,
      source: {
        items: [
          { ...item("sensor", false), value_names: { 0: "Main entrance" } },
        ],
      },
      data: { items: [item("active", true)] },
    },
  },
  call_service: calls["device/read"],
  intercom: intercom["device/read"],
  io_port_management: {
    1: {
      id: "1",
      name: "Relay",
      direction: "output",
      normal_state: "open",
      state: "closed",
      usage: "Door",
      configurable: true,
      readonly: false,
    },
  },
  light_control: {
    led0: {
      id: "led0",
      light_type: "IR",
      enabled: true,
      light_state: false,
      number_of_leds: 4,
      synchronize_day_night_mode: true,
    },
  },
  param_cgi: { "root.Brand": { Brand: "AXIS" } },
  pir_sensor_configuration: {
    0: { id: "0", sensitivity: 0.41, configurable: true },
    1: { id: "1", sensitivity: null, configurable: false },
  },
  siren_and_light: {
    capabilities: {
      poe_class: "4",
      patterns: {
        siren: [
          {
            name: "Evac",
            intensity: { 4: { default: 2, possible: [1, 2] } },
            priority: { default: 1, possible: [1, 2] },
          },
        ],
      },
    },
    profiles: {
      Alarm: { id: "Alarm", description: "Loud", signals: { siren: {} } },
    },
    status: [
      {
        duration_left: 9,
        function: "siren",
        id: 1,
        profile: null,
        signal: { pattern: "Evac", intensity: 2, priority: 1 },
      },
    ],
  },
  temperature_control: {
    "Sensor.S0": { id: "Sensor.S0", name: "Main", celsius: 31, fahrenheit: 88 },
    "Fan.F0": { id: "Fan.F0", status_raw: "Stopped", time_until_stop: null },
  },
};

const application = (name, nice_name, extra) => ({
  id: name,
  name,
  nice_name,
  status: "Running",
  version: "2.0.1",
  vendor: "Example Ltd",
  application_id: "900001",
  configuration_page: "local/app/index.html",
  license_status: "None",
  license_name: "",
  license_expiration_date: "",
  signature_status: "Valid",
  ...extra,
});
const candidate = (name, version, extra) => ({
  package: {
    filename: `${name}_${version}.eap`,
    digest: "a".repeat(64),
    size: 5242880,
    name,
    friendly_name: name === "counter" ? "People Counter" : "Licensed app",
    version,
    architecture: "aarch64",
    vendor: "Example Ltd",
    vendor_id: "42",
    os_ranges: [["11", "12"]],
    sdk: "acap4-native",
    signature: "present_unverified",
    schema_version: "1.3",
  },
  warnings: [],
  findings: [{ kind: "not_checked", message: "The signature is unverified." }],
  downgrade: false,
  ...extra,
});
const differs = {
  kind: "review",
  message: "Vendor differs from the installed application.",
};
const unsure = {
  warnings: ["AXIS OS compatibility is unknown."],
  findings: [{ kind: "unknown", message: "AXIS OS compatibility is unknown." }],
};
const request = {
  started_at: 1767348000.123,
  method: "POST",
  path: "/axis-cgi/basicdeviceinfo.cgi",
  body: '{"method":"getAllProperties"}',
  status: 200,
  error: "",
  duration_ms: 12,
  response_bytes: 11,
  response: '{"data":{}}',
};
const event = (id, state, support) => ({
  topic_base: "tnsaxis:Sensor/PIR",
  topic: "tnsaxis:Sensor/PIR",
  source: "sensor",
  id,
  state,
  operation: "Changed",
  library: { support, active: state === "1", rule: "value" },
  received_at: Date.UTC(2026, 0, 2, 10, 0, Number(id)),
});

/** The newer packages for an application; another vendor's takes a choice. */
const newer = (name, version, vendor = "") => {
  const caution =
    vendor && `Version ${version} is from another vendor, ${vendor}.`;
  return {
    update: vendor ? "" : version,
    reason: caution,
    choices: [
      {
        filename: `${name}_${version}.eap`,
        version,
        vendor: vendor || "Example Ltd",
        caution,
      },
    ],
  };
};
/** The answer to each command; a function gets the message. */
const installed = (device, name, nice_name, version, other = {}) => ({
  device,
  name,
  nice_name,
  version,
  status: "Running",
  update: "",
  reason: "",
  choices: [],
  ...other,
});
const readAt = Date.parse("2026-01-02T10:00:00Z");
export const overview = {
  folder: "/srv/acaps",
  error: "",
  remaining: 0,
  applications: [
    installed("A1", "objectanalytics", "AXIS Object Analytics", "1.10.0"),
    installed(
      "A1",
      "people_counter",
      "People Counter",
      "2.0.0",
      newer("people_counter", "3.0.0"),
    ),
    installed("A2", "people_counter", "People Counter", "2.0.0", {
      status: "Stopped",
      reason: "Version 3.0.0 is built for armv7hf, not aarch64.",
    }),
  ],
  packages: { people_counter: "3.0.0", objectanalytics: "1.10.0" },
  devices: {
    A1: { read_at: readAt, error: "", supported: true },
    A2: {
      read_at: readAt,
      error: "Cannot reach the device. Check that it is powered on.",
      supported: true,
    },
    A3: {
      read_at: null,
      error: "The device does not support applications.",
      supported: false,
    },
  },
};
/** The same list when three applications on two devices can be updated. */
export const updatable = {
  ...overview,
  applications: overview.applications.map((row) => ({
    ...row,
    ...newer(row.name, row.name === "people_counter" ? "3.0.0" : "1.12.0"),
  })),
  packages: { people_counter: "3.0.0", objectanalytics: "1.12.0" },
};
/** A list where People Counter 4.0.0 is from another vendor than on the devices. */
export const otherVendor = {
  ...updatable,
  applications: updatable.applications
    .filter((row) => row.name === "people_counter")
    .map((row) => {
      const other = newer(row.name, "4.0.0", "Other Ltd");
      // Entrance has nothing but the package from the other vendor.
      return row.device === "A2"
        ? { ...row, ...other }
        : {
            ...row,
            reason: other.reason,
            choices: [...other.choices, ...row.choices],
          };
    }),
  packages: { people_counter: "4.0.0" },
};
/** Answer for a device whose applications are about to be updated. */
const asked =
  (list) =>
  ({ device: serial }) =>
    list.applications
      .filter((row) => row.device === serial)
      .map((row) => ({
        name: row.name,
        version: row.version,
        status: row.status,
        vendor: "Example Ltd",
        update: row.update,
        reason: row.reason,
        choices: row.choices,
        candidates: row.choices.map((choice) =>
          candidate(row.name, choice.version, {
            ...(choice.caution
              ? {
                  warnings: [differs.message],
                  findings: [differs],
                }
              : row.name === "people_counter" && unsure),
            replacement: {
              warnings: ["Package vendor is unknown."],
              findings: [
                { kind: "unknown", message: "Package vendor is unknown." },
              ],
            },
          }),
        ),
      }));
export const newerPackages = asked(updatable);
export const otherPackages = asked(otherVendor);
const ANSWERS = {
  "applications/check": overview,
  "applications/overview": overview,
  "acap/catalog": {
    folder: "/srv/acaps",
    packages: [candidate("counter", "3.1.0").package],
    errors: [{ filename: "bad.eap", message: "The package has no manifest." }],
    error: "",
  },
  "device/acap-install-candidates": [
    candidate("counter", "3.1.0"),
    candidate("counter", "3.0.0", unsure),
  ],
  "device/acap-updates": [
    {
      name: "licensed",
      version: "2.0.1",
      status: "Stopped",
      vendor: "Example Ltd",
      ...newer("licensed", "2.1.0"),
      candidates: [
        candidate("licensed", "2.1.0", {
          replacement: {
            warnings: ["The vendor differs."],
            findings: [{ kind: "review", message: "The vendor differs." }],
          },
        }),
        candidate("licensed", "1.9.0", { ...unsure, downgrade: true }),
      ],
    },
  ],
  "device/apis": [
    api("api-discovery", "API Discovery", "api_discovery"),
    api("device-config", "Device Configuration", "device_configuration"),
    api("light-control", "Light Control", "light_control"),
    api("audio-mixer", "Audio Mixer"),
  ],
  "device/application-policy": false,
  "device/application-sdks": ["acap4-native"],
  "device/application-support": { apis: null, supported: true },
  "device/applications": [
    application("analytics", "Object Analytics"),
    application("licensed", "Licensed app", {
      status: "Stopped",
      license_status: "Valid",
    }),
  ],
  "device/architecture": "aarch64",
  "device/cache": { views: {} },
  "device/configuration-resource": { data: { enabled: true } },
  "device/firmware": firmware,
  "device/health": {
    serial: "A1",
    product: "AXIS I8116-E",
    model: "I8116-E",
    firmware_version: "12.10.70",
    observed_at: "2026-01-02T10:00:00+00:00",
    target: devices[0],
  },
  "device/interfaces": [
    named("applications"),
    named("device_configuration"),
    named("device_configuration.mdnssd", configured("mdnssd")),
    named(
      "device_configuration.siren_and_light",
      configured("siren-and-light"),
    ),
    named("call_service", { api_id: "sip", api_version: "1.0" }),
    named("event_instances"),
    named("firmware_management", { api_id: "fwmgr", api_version: "1.4" }),
    named("intercom", { api_id: "intercom-api", api_version: "1.0" }),
    named("io_port_management"),
    named("light_control", { api_id: "light-control", api_version: "1.1" }),
    named("param_cgi"),
    named("pir_sensor_configuration"),
    named("siren_and_light"),
    named("temperature_control"),
    named("ptz", { supported: false }),
  ],
  "device/mdnssd-discover": [
    {
      friendly_name: "Door camera",
      hostname: "door.local",
      interface: "eth0",
      ipv4_address: ["192.0.2.30"],
      ipv6_address: [],
      device_services: [{ name: "_http._tcp", port: 80, txt: "" }],
    },
  ],
  "device/probe": { data: { apiVersions: ["1.0"] } },
  "device/read": (message) => READS[message.name],
  "device/requests": [request, { ...request, status: 503, response: "" }],
  "device/service-change": ({ method }) =>
    method === "ProbeIPAccessConfiguration" ? intercom["door-probe"] : {},
  "device/service-read": ({ method }) =>
    method === "GetLastTag" ? intercom["last-card"] : intercom["last-keys"],
  "device/settings": { device: devices[0], username: "root" },
  "devices/discover": [
    { host: "192.0.2.40", macaddress: "B8A44F0000AA", name: "New camera" },
  ],
  "devices/list": devices,
  "firmware/catalog": firmwareCatalog,
  "firmware/check-online": onlineFirmware,
  "firmware/online": onlineFirmware,
  "firmware/releases": {
    device: "A1",
    model: "I8116-E",
    url: "https://example.com/releases/",
    releases: ["12.11.65", "12.10.70", "12.10.60"].map((version) => ({
      version,
      published: "01-Jan-2026 00:00",
    })),
    error: "",
  },
  "updates/progress": batch(),
  "server/browse-folders": {
    path: "/srv",
    parent: "/",
    directories: [
      { name: "acaps", path: "/srv/acaps" },
      { name: "firmware", path: "/srv/firmware" },
    ],
  },
  "server/settings": {
    selected: null,
    acap_folder: "/srv/acaps",
    firmware_folder: "/srv/firmware",
    firmware_daily: false,
    interfaces: [
      { name: "eth0", label: "Ethernet", addresses: ["192.0.2.2"], up: true },
      { name: "wlan0", label: "Wi-Fi", addresses: [], up: false },
    ],
  },
};

/** Make a command fail, as in `{ "device/apis": fail("No answer.") }`. */
export const fail = (message) => ({ failure: message });

/** Leave a command without an answer, as a device that is switched off does. */
export const noAnswer = {};

const STATIC = new URL("../../../app/web/static/", import.meta.url);

/**
 * Open the client against the sample server; ``answers`` replace some. Returns
 * the sockets that the client opens, for a test that closes one, and what sends
 * new data to a client that follows the calls of a device.
 */
export async function openSample(page, answers = {}) {
  const sockets = [];
  const following = [];
  await page.route("http://axis.test/**", (route) => {
    const script = new URL(route.request().url()).pathname === "/app.js";
    return route.fulfill({
      path: fileURLToPath(new URL(script ? "app.js" : "index.html", STATIC)),
      contentType: script ? "text/javascript" : "text/html",
    });
  });
  await page.routeWebSocket("ws://axis.test/api/websocket", (socket) => {
    const send = (message) => socket.send(JSON.stringify(message));
    sockets.push(socket);
    socket.onMessage((raw) => {
      const message = JSON.parse(raw);
      if ("token" in message)
        return send({ type: "ready", version: 1, build: "sample" });
      const { id, type } = message;
      if (
        message.service === "call_service" &&
        type === "device/events-start"
      ) {
        send({ id, type: "events/ready" });
        const { calls } = ANSWERS["device/read"]({ name: "call_service" });
        send({ id, type: "events/event", result: { calls } });
        following.push((result) => send({ id, type: "events/event", result }));
        return;
      }
      if (message.service === "intercom" && type === "device/events-start") {
        answers[type]?.(message);
        send({ id, type: "events/ready" });
        for (const result of [
          {
            ...event("Internal", "1234", "supported"),
            topic: "tns1:Device/tnsaxis:Intercom/KeyPin",
          },
          { method: "SetUiFeedback", arguments: { text: "Welcome" } },
        ])
          send({ id, type: "events/event", result });
        return;
      }
      if (type === "device/events-start") {
        send({ id, type: "events/ready" });
        for (const result of [
          event("0", "1", "supported"),
          event("1", "0", "unsupported"),
          event("0", "0", "supported"),
        ])
          send({ id, type: "events/event", result });
        return;
      }
      const answer = { ...ANSWERS, ...answers }[type] ?? null;
      const result = typeof answer === "function" ? answer(message) : answer;
      if (result === noAnswer) return;
      if (result?.failure)
        send({ id, error: { code: "connection", message: result.failure } });
      else send({ id, result });
    });
  });
  await page.goto("http://axis.test/#token");
  await page.getByRole("button", { name: /^Front door/ }).click({
    trial: true,
  });
  return { sockets, tell: (result) => following.at(-1)(result) };
}

/** The topmost open dialog. */
const top = (page) => page.locator("dialog[open]").last();
const press = (page, name) =>
  top(page).getByRole("button", { name, exact: true }).click();
const row = (page, name) =>
  top(page)
    .getByRole("button", { name: new RegExp(`^${name}`) })
    .first()
    .click();

const openDevice = async (page) => {
  await page.getByRole("button", { name: /^Front door/ }).click();
  await top(page).getByText("Device actions").waitFor();
};
const openView = async (page, view) => {
  await openDevice(page);
  await top(page)
    .getByRole("navigation")
    .getByRole("button", { name: view })
    .click();
};
const openInterface = async (page, name) => {
  await openView(page, "Interfaces");
  await top(page).locator(`axis-button[data-interface="${name}"]`).click();
  await page.locator("axis-dialog.interface-details dialog[open]").waitFor();
};
/** Open a group of a VAPIX service, such as Readers of the Intercom service. */
const openService = async (page, name, group) => {
  await openInterface(page, name);
  await row(page, group);
  await page.locator("axis-dialog.service-group dialog[open]").waitFor();
};
export const openIntercom = (page, group) =>
  openService(page, "intercom", group);
export const openCalls = (page, group) =>
  openService(page, "call_service", group);
const openSettings = async (page, group) => {
  await page.getByRole("button", { name: "Server settings" }).click();
  if (group) await press(page, group);
};
const openUpdates = (page) =>
  page.getByRole("button", { name: "Updates", exact: true }).click();
const openApplicationUpdates = async (page) => {
  await openUpdates(page);
  await press(page, "Applications");
};
const openInstall = async (page) => {
  await openView(page, "Applications");
  await press(page, "Install application");
  await row(page, "People Counter");
};
const openVersions = async (page) => {
  await openView(page, "Applications");
  await row(page, "Licensed app");
  await press(page, "View versions (2)");
};

/** Each screen's name, how to open it, and the answers that differ. */
export const SCREENS = [
  ["device list", async () => {}],
  ["device list, many devices", async () => {}, { "devices/list": many }],
  ["device information", openDevice],
  [
    "device information, failed read",
    (page) => page.getByRole("button", { name: /^Front door/ }).click(),
    { "device/health": fail("Cannot reach the device.") },
  ],
  [
    "restart confirmation",
    async (page) => {
      await openDevice(page);
      await press(page, "Restart device");
    },
  ],
  [
    "device settings, failed connection test",
    async (page) => {
      await openDevice(page);
      await press(page, "Settings");
      await press(page, "Test connection");
    },
    { "device/test-connection": fail("Cannot reach the device.") },
  ],
  [
    "registration",
    (page) => page.getByRole("button", { name: /^New/ }).click(),
  ],
  ["Applications", (page) => openView(page, "Applications")],
  [
    "Applications, failed read",
    (page) => openView(page, "Applications"),
    { "device/applications": fail("Cannot reach the device.") },
  ],
  [
    "unsigned policy confirmation",
    async (page) => {
      await openView(page, "Applications");
      await top(page).getByRole("switch").click();
    },
  ],
  [
    "application details",
    async (page) => {
      await openView(page, "Applications");
      await row(page, "Object Analytics");
    },
  ],
  [
    "uninstall confirmation",
    async (page) => {
      await openView(page, "Applications");
      await row(page, "Object Analytics");
      await press(page, "Uninstall");
    },
  ],
  ["install application", openInstall],
  [
    "package details",
    async (page) => {
      await openInstall(page);
      await row(page, "Version 3.0.0");
    },
  ],
  [
    "install application, package selected",
    async (page) => {
      await openInstall(page);
      await row(page, "Version 3.0.0");
      await press(page, "Select package");
    },
  ],
  ["application versions", openVersions],
  [
    "application version confirmation",
    async (page) => {
      await openVersions(page);
      await row(page, "Version 2.1.0");
    },
  ],
  [
    "application replacement confirmation",
    async (page) => {
      await page.route("http://axis.test/api/application-update", (route) =>
        route.fulfill({
          status: 400,
          json: {
            error: { message: "The device rejected it.", device_code: 27 },
          },
        }),
      );
      await openVersions(page);
      await row(page, "Version 2.1.0");
      await press(page, "Confirm update");
      await press(page, "Remove and install");
    },
  ],
  [
    "licenses",
    async (page) => {
      await openView(page, "Applications");
      await press(page, "Manage licenses");
      await top(page).getByLabel("Application").selectOption("licensed");
      await press(page, "Remove license");
    },
  ],
  ["APIs", (page) => openView(page, "APIs")],
  [
    "APIs, failed read",
    (page) => openView(page, "APIs"),
    { "device/apis": fail("Cannot reach the device.") },
  ],
  [
    "probe an API",
    async (page) => {
      await openView(page, "APIs");
      await press(page, "Probe an API…");
      await top(page).getByLabel("Path").fill("/axis-cgi/example.cgi");
      await press(page, "Send read");
    },
  ],
  ["Interfaces", (page) => openView(page, "Interfaces")],
  ["interface as JSON", (page) => openInterface(page, "param_cgi")],
  ["interface with items", (page) => openInterface(page, "light_control")],
  [
    "interface, failed read",
    (page) => openInterface(page, "light_control"),
    { "device/read": fail("Cannot reach the device.") },
  ],
  ["temperatures", (page) => openInterface(page, "temperature_control")],
  [
    "PIR sensitivity editor",
    async (page) => {
      await openInterface(page, "pir_sensor_configuration");
      await press(page, "Edit sensitivity");
    },
  ],
  [
    "port editor",
    async (page) => {
      await openInterface(page, "io_port_management");
      await press(page, "Edit configuration");
    },
  ],
  [
    "mDNS-SD settings",
    async (page) => {
      await openInterface(page, "device_configuration.mdnssd");
      await top(page).getByLabel("Friendly name").fill("Back door");
    },
  ],
  [
    "mDNS-SD scan results",
    async (page) => {
      await openInterface(page, "device_configuration.mdnssd");
      await press(page, "Review scan");
      await press(page, "Confirm scan");
      await top(page).getByText("door.local").waitFor();
    },
  ],
  ["sirens and lights", (page) => openInterface(page, "siren_and_light")],
  [
    "siren and light configuration",
    async (page) => {
      await openInterface(page, "device_configuration.siren_and_light");
      await press(page, "Remove profile Alarm");
    },
  ],
  [
    "firmware management",
    async (page) => {
      await openInterface(page, "firmware_management");
      await press(page, "Factory default");
    },
  ],
  [
    "firmware management, uncommitted",
    (page) => openInterface(page, "firmware_management"),
    {
      "device/firmware": {
        ...firmware,
        status: {
          ...firmware.status,
          is_committed: false,
          time_to_rollback: 540,
        },
      },
    },
  ],
  [
    "firmware upgrade",
    async (page) => {
      await openInterface(page, "firmware_management");
      await press(page, "Upgrade firmware");
      await top(page).getByRole("radio").first().click();
      await press(page, "Show options");
    },
  ],
  [
    "published releases",
    async (page) => {
      await openInterface(page, "firmware_management");
      await press(page, "Published releases");
      await top(page).getByText("Installed").waitFor();
      await press(page, "Show 1 older 12.10 release");
    },
  ],
  ["intercom", (page) => openInterface(page, "intercom")],
  [
    "intercom, failed read",
    (page) => openInterface(page, "intercom"),
    {
      "device/read": fail(
        "The device reported an error: Busy (code ter:Action).",
      ),
    },
  ],
  ["intercom activity", (page) => openIntercom(page, "Activity")],
  [
    "intercom calls and sounds",
    async (page) => {
      await openIntercom(page, "Calls and sounds");
      await top(page).getByLabel("Seconds before a visitor").fill("20");
    },
  ],
  [
    "intercom, saved",
    async (page) => {
      await openIntercom(page, "Calls and sounds");
      await top(page).getByLabel("Seconds before a visitor").fill("20");
      await press(page, "Save");
      await top(page).getByText("Settings saved.").waitFor();
    },
  ],
  [
    "intercom card types",
    async (page) => {
      await openIntercom(page, "Card types and card data");
      await top(page).getByLabel("Card data").last().fill("[");
      await press(page, "Save");
      await top(page).getByRole("alert").waitFor();
    },
  ],
  [
    "intercom card types that are not reported",
    (page) => openIntercom(page, "Card types and card data"),
    {
      "device/read": {
        ...intercom["device/read"],
        configuration: intercom["settings-of-a-real-intercom"],
      },
    },
  ],
  [
    "intercom cards and keys",
    async (page) => {
      await openIntercom(page, "Cards and keys");
      await press(page, "Read last card");
      await top(page).getByText("CA4DDA7A").waitFor();
      await top(page).getByRole("textbox", { name: /^Keys/ }).fill("1234#");
      await press(page, "Press keys");
    },
  ],
  [
    "intercom connection",
    (page) => openIntercom(page, "Connection to access control"),
  ],
  [
    "intercom door controller",
    async (page) => {
      await openIntercom(page, "Door controller");
      await press(page, "Connect");
      await top(page).getByText("used now").waitFor();
    },
  ],
  [
    "intercom JSON and methods",
    async (page) => {
      await openIntercom(page, "JSON and methods");
      await top(page).getByRole("combobox").first().selectOption("GetLastTag");
      await press(page, "Read");
      await top(page).getByText("CA4DDA7A").waitFor();
    },
  ],
  [
    "intercom feedback",
    (page) => openIntercom(page, "Lights, sounds and pictures"),
  ],
  [
    "intercom readers",
    async (page) => {
      await openIntercom(page, "Readers");
      await top(page).getByLabel("Name of the reader").fill("door-app");
      await top(page).getByLabel("Mask the intercom").check();
      await press(page, "Register");
    },
  ],
  [
    "intercom reader to unregister",
    async (page) => {
      await openIntercom(page, "Readers");
      await press(page, "Unregister door-app");
    },
  ],
  ["calls", (page) => openInterface(page, "call_service")],
  [
    "calls, now",
    async (page) => {
      await openCalls(page, "Calls");
      await press(page, "Call");
      await top(page).getByRole("alert").waitFor();
    },
  ],
  [
    "calls, SIP",
    async (page) => {
      await openCalls(page, "SIP Who");
      await top(page).getByLabel("Seconds before a call").fill("30");
    },
  ],
  ["calls, accounts", (page) => openCalls(page, "SIP accounts")],
  [
    "calls, account",
    async (page) => {
      await openCalls(page, "SIP accounts");
      await press(page, "Edit Front door");
    },
  ],
  [
    "calls, new account",
    async (page) => {
      await openCalls(page, "SIP accounts");
      await press(page, "Add an account");
    },
  ],
  ["calls, tones", (page) => openCalls(page, "Tones in calls")],
  [
    "calls, tones to remove",
    async (page) => {
      await openCalls(page, "Tones in calls");
      await press(page, "Edit Guards");
      await press(page, "Remove Open the door");
    },
  ],
  ["calls, VMS", (page) => openCalls(page, "VMS calls")],
  ["calls, codecs", (page) => openCalls(page, "Audio codecs")],
  ["calls, JSON", (page) => openCalls(page, "JSON and methods")],
  ["event definitions", (page) => openInterface(page, "event_instances")],
  [
    "event definition",
    async (page) => {
      await openInterface(page, "event_instances");
      await row(page, "Sensor PIR");
    },
  ],
  [
    "Device Configuration APIs",
    (page) => openInterface(page, "device_configuration"),
  ],
  [
    "Device Configuration API",
    async (page) => {
      await openInterface(page, "device_configuration");
      await row(page, "mDNS-SD");
      await press(page, "Fetch REST API");
    },
  ],
  ["Events", (page) => openView(page, "Events")],
  [
    "event log",
    async (page) => {
      await openView(page, "Events");
      await press(page, "View all events");
      await top(page).locator("summary").first().click();
    },
  ],
  [
    "event topic",
    async (page) => {
      await openView(page, "Events");
      await row(page, "Sensor PIR");
    },
  ],
  [
    "device requests",
    async (page) => {
      await openDevice(page);
      await top(page).getByText("Device requests", { exact: true }).click();
      await top(page).getByText("HTTP 503").click();
    },
  ],
  ["Server settings", (page) => openSettings(page)],
  [
    "discovery network interfaces",
    (page) => openSettings(page, "Discovery network interfaces"),
  ],
  [
    "ACAP packages",
    async (page) => {
      await openSettings(page, "ACAP packages");
      await press(page, "Browse folders");
    },
  ],
  ["firmware images", (page) => openSettings(page, "Firmware images")],
  [
    "online firmware checks",
    (page) => openSettings(page, "Online firmware checks"),
  ],
  [
    "saved device-view data",
    async (page) => {
      await openSettings(page, "Saved device-view data");
      await press(page, "Clear cached data");
    },
  ],
  [
    "Updates",
    async (page) => {
      await openUpdates(page);
      await press(page, "All devices");
    },
  ],
  ["Updates, applications", openApplicationUpdates],
  [
    "Updates, all applications",
    async (page) => {
      await openApplicationUpdates(page);
      await press(page, "All applications");
    },
  ],
  [
    "Updates, image for other hardware",
    async (page) => {
      await openUpdates(page);
      await press(page, "All devices");
    },
    {
      "firmware/catalog": {
        ...firmwareCatalog,
        images: [
          ...firmwareCatalog.images,
          {
            ...firmwareCatalog.images[0],
            products: [{ model: "M1075-L", hardware_id: "92A.1" }],
          },
        ],
        devices: {
          ...firmwareCatalog.devices,
          A2: { ...firmwareCatalog.devices.A2, hardware_id: "7a7" },
        },
      },
    },
  ],
  [
    "Updates, many devices",
    async (page) => {
      await openUpdates(page);
      await press(page, "All devices");
    },
    { "devices/list": many },
  ],
  [
    "Updates, many applications",
    openApplicationUpdates,
    {
      "devices/list": many,
      "applications/check": {
        ...updatable,
        applications: many.map(({ serial }) => ({
          ...updatable.applications[1],
          device: serial,
        })),
      },
    },
  ],
  [
    "Updates, search without a match",
    async (page) => {
      await openApplicationUpdates(page);
      await top(page)
        .getByRole("searchbox", { name: "Search applications and devices" })
        .fill("nothing like this");
    },
  ],
  [
    "Updates, applications being read",
    openApplicationUpdates,
    {
      "applications/check": {
        ...overview,
        folder: null,
        remaining: 2,
        applications: [],
        devices: {},
      },
      "applications/overview": { ...overview, folder: null, remaining: 2 },
    },
  ],
  [
    "Updates, applications failed read",
    openApplicationUpdates,
    { "applications/check": fail("Cannot reach the server.") },
  ],
  [
    "Updates, applications review",
    async (page) => {
      await openApplicationUpdates(page);
      await press(page, "Update selected (3)");
      await top(page)
        .getByRole("button", { name: /^Confirm/ })
        .waitFor();
    },
    {
      "applications/check": updatable,
      "device/acap-updates": (message) =>
        message.device === "A2"
          ? fail("Cannot reach the device. Check that it is powered on.")
          : newerPackages(message),
    },
  ],
  [
    "Updates, applications from another vendor",
    openApplicationUpdates,
    { "applications/check": otherVendor },
  ],
  [
    "Updates, replacing applications review",
    async (page) => {
      await openApplicationUpdates(page);
      await top(page)
        .getByRole("combobox", { name: "Version for all" })
        .selectOption({ label: "4.0.0 · Other Ltd" });
      await press(page, "Update selected (2)");
      await top(page)
        .getByRole("checkbox", { name: /^Remove the old application/ })
        .check();
    },
    {
      "applications/check": otherVendor,
      "device/acap-updates": otherPackages,
    },
  ],
  [
    "Updates, applications running",
    openUpdates,
    {
      "updates/progress": batch(
        packageJob("1", "A1", "uploading"),
        packageJob("2", "A2", "queued"),
      ),
    },
  ],
  [
    "Updates, applications finished",
    openUpdates,
    {
      "updates/progress": batch(
        packageJob("1", "A1", "updated", "The device reports the new version."),
        packageJob(
          "2",
          "A2",
          "failed",
          "The device has version 2.0.0, not 3.0.0.",
          "The package is incompatible with this device.",
        ),
        {
          ...packageJob(
            "3",
            "A3",
            "updated",
            "The device reports the new version. The application is stopped.",
            "The application was removed first, because the vendor differs.",
          ),
          removed: true,
        },
      ),
    },
  ],
  [
    "Updates, firmware while applications are updated",
    async (page) => {
      await openUpdates(page);
      await press(page, "Firmware");
    },
    { "updates/progress": batch(packageJob("1", "A1", "uploading")) },
  ],
  [
    "Updates review",
    async (page) => {
      await openUpdates(page);
      await press(page, "Update Front door");
      await top(page)
        .getByRole("button", { name: /^Confirm updates/ })
        .waitFor();
    },
  ],
  [
    "Updates running",
    openUpdates,
    {
      "updates/progress": batch(
        job("1", "A1", "uploading"),
        job("2", "A2", "queued"),
      ),
    },
  ],
  [
    "Updates finished",
    openUpdates,
    {
      "updates/progress": batch(
        job("1", "A1", "updated", "Verified."),
        job("2", "A2", "unknown", "The device did not respond."),
      ),
    },
  ],
];
