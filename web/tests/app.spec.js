import { expect, test } from "@playwright/test";
import { fileURLToPath } from "node:url";

const devices = [
  {
    serial: "A",
    alias: "Camera A",
    host: "camera-a",
    model: "",
    discovery: null,
  },
  {
    serial: "B",
    alias: "Camera B",
    host: "camera-b",
    model: "",
    discovery: null,
  },
];

function assessedCandidate(candidate) {
  return {
    ...candidate,
    findings:
      candidate.findings ??
      candidate.warnings.map((message) => ({ kind: "review", message })),
  };
}

async function openApp(
  page,
  savedDevices = devices,
  ready = () => true,
  holdInitialDiscovery = false,
  architecture = "armv7hf",
  holdPolicy = false,
  catalog = { folder: null, packages: [], errors: [], error: "" },
  updates = [],
  installCandidates = [],
  appSupport = { apis: null, supported: true },
  holdUpdates = false,
  cachedViews = {},
  cacheWarning = "",
  firmwareCatalog = {
    folder: null,
    images: [],
    errors: [],
    error: "",
    matches: {},
    devices: {},
  },
  firmwareProgress = {
    jobs: [],
    concurrency: 1,
    server_time: Date.now(),
    revision: 0,
  },
) {
  const requests = [];
  const cacheRequests = [];
  const supportRequests = [];
  const catalogRequests = [];
  const updateRequests = [];
  const automaticScans = [];
  const sockets = [];
  const tokens = [];
  const firmwareBatchRequests = [];
  const onlineRequests = [];
  const onlineFirmware = { devices: {}, checking: false, error: "" };
  await page.route("http://axis.test/**", (route) => {
    const script = new URL(route.request().url()).pathname === "/app.js";
    return route.fulfill({
      path: fileURLToPath(
        new URL(
          script
            ? "../../axis/web/static/app.js"
            : "../../axis/web/static/index.html",
          import.meta.url,
        ),
      ),
      contentType: script ? "text/javascript" : "text/html",
      headers: {
        "Content-Security-Policy":
          "default-src 'self'; connect-src 'self' ws://axis.test; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      },
    });
  });
  await page.routeWebSocket("ws://axis.test/api/websocket", (socket) => {
    sockets.push(socket);
    let firstDiscovery = true;
    socket.onMessage((raw) => {
      const message = JSON.parse(raw);
      if ("token" in message) {
        tokens.push(message.token);
        if (ready()) socket.send(JSON.stringify({ type: "ready", version: 1 }));
      } else if (message.type === "devices/list") {
        socket.send(JSON.stringify({ id: message.id, result: savedDevices }));
      } else if (message.type === "device/architecture") {
        socket.send(
          JSON.stringify(
            architecture === null
              ? {
                  id: message.id,
                  error: { message: "Architecture unavailable." },
                }
              : { id: message.id, result: architecture },
          ),
        );
      } else if (message.type === "device/application-sdks") {
        socket.send(
          JSON.stringify({ id: message.id, result: ["acap4-native"] }),
        );
      } else if (message.type === "device/application-support") {
        supportRequests.push({ ...message, socket });
        if (appSupport !== null)
          socket.send(JSON.stringify({ id: message.id, result: appSupport }));
      } else if (message.type === "acap/catalog") {
        catalogRequests.push(message);
        socket.send(JSON.stringify({ id: message.id, result: catalog }));
      } else if (
        message.type === "firmware/catalog" ||
        message.type === "firmware/scan"
      ) {
        socket.send(
          JSON.stringify({ id: message.id, result: firmwareCatalog }),
        );
      } else if (
        message.type === "firmware/online" ||
        message.type === "firmware/check-online" ||
        message.type === "firmware/download"
      ) {
        onlineRequests.push(message);
        socket.send(JSON.stringify({ id: message.id, result: onlineFirmware }));
      } else if (message.type === "firmware/updates") {
        socket.send(
          JSON.stringify({
            id: message.id,
            result: { ...firmwareProgress, server_time: Date.now() },
          }),
        );
      } else if (message.type === "firmware/updates-start") {
        firmwareBatchRequests.push(message);
        firmwareProgress.revision = (firmwareProgress.revision ?? 0) + 1;
        firmwareProgress.concurrency = message.concurrency;
        firmwareProgress.jobs = message.devices.map((item, index) => ({
          id: `job-${index}`,
          device: item.device,
          filename: item.filename,
          version: "13.1",
          previous_version: item.previous.active_firmware_version,
          stage: "queued",
          started_at: null,
          finished_at: null,
          message: "",
          upload_message: "",
          responded_at: null,
        }));
        socket.send(
          JSON.stringify({
            id: message.id,
            result: { ...firmwareProgress, server_time: Date.now() },
          }),
        );
      } else if (message.type === "firmware/updates-skip") {
        firmwareProgress.revision = (firmwareProgress.revision ?? 0) + 1;
        for (const job of firmwareProgress.jobs) {
          if (
            job.stage === "queued" &&
            (message.job === null || message.job === job.id)
          )
            job.stage = "skipped";
        }
        socket.send(
          JSON.stringify({
            id: message.id,
            result: { ...firmwareProgress, server_time: Date.now() },
          }),
        );
      } else if (message.type === "device/acap-updates") {
        updateRequests.push({ ...message, socket });
        if (!holdUpdates)
          socket.send(
            JSON.stringify({
              id: message.id,
              result: updates.map((update) => ({
                ...update,
                candidates: update.candidates.map(assessedCandidate),
              })),
            }),
          );
      } else if (message.type === "device/acap-install-candidates") {
        socket.send(
          JSON.stringify({
            id: message.id,
            result: installCandidates.map(assessedCandidate),
          }),
        );
      } else if (message.type === "device/application-policy" && !holdPolicy) {
        socket.send(JSON.stringify({ id: message.id, result: false }));
      } else if (message.type === "device/cache") {
        cacheRequests.push({ ...message, socket });
        socket.send(
          JSON.stringify({
            id: message.id,
            result: { views: cachedViews[message.device] ?? {} },
            ...(cacheWarning ? { cache_warning: cacheWarning } : {}),
          }),
        );
      } else if (message.type === "devices/discover" && firstDiscovery) {
        firstDiscovery = false;
        automaticScans.push({ ...message, socket });
        if (!holdInitialDiscovery)
          socket.send(JSON.stringify({ id: message.id, result: [] }));
      } else {
        requests.push({ ...message, socket });
      }
    });
  });
  await page.goto("http://axis.test/#first-token");
  await expect(
    page.getByRole("button", { name: "Camera A", exact: false }),
  ).toBeEnabled();
  if (!holdInitialDiscovery)
    await expect(
      page.getByRole("button", { name: "Discover devices · No new devices" }),
    ).toBeEnabled();
  return {
    requests,
    cacheRequests,
    automaticScans,
    sockets,
    tokens,
    supportRequests,
    catalogRequests,
    updateRequests,
    firmwareBatchRequests,
    onlineRequests,
    onlineFirmware,
  };
}

async function respond(page, request, result, error, cacheWarning = "") {
  request.socket.send(
    JSON.stringify({
      id: request.id,
      result,
      error,
      ...(cacheWarning ? { cache_warning: cacheWarning } : {}),
    }),
  );
  await page.waitForFunction(
    (id) => !document.querySelector("axis-app").connection.pending.has(id),
    request.id,
  );
}

async function openAppWithCache(
  page,
  cachedViews,
  cacheWarning = "",
  holdPolicy = false,
) {
  return openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    holdPolicy,
    undefined,
    undefined,
    undefined,
    undefined,
    false,
    cachedViews,
    cacheWarning,
  );
}

function health(product) {
  return {
    serial: "A",
    product,
    model: "Model",
    firmware_version: "1",
    observed_at: "now",
  };
}

function viewStatus(container, name) {
  return container
    .locator("axis-button")
    .filter({ hasText: name })
    .locator("axis-view-status");
}

test("shows persisted health while refreshing the view after startup", async ({
  page,
}) => {
  const { requests, cacheRequests } = await openAppWithCache(page, {
    A: {
      health: {
        refreshed_at: 1700000000000,
        data: {
          serial: "A",
          product: "Persisted product",
          model: "Persisted model",
          firmware_version: "11.11",
          observed_at: "2023-11-14T22:13:20Z",
        },
      },
      apis: {
        refreshed_at: 1700000000000,
        data: [
          {
            id: "persisted-api",
            name: "Persisted API",
            version: "1.0",
            status: "ok",
            doc_link: "",
          },
        ],
      },
      interfaces: {
        refreshed_at: 1700000000000,
        data: [
          {
            name: "persisted-interface",
            supported: true,
            api_id: "persisted-api",
            api_version: "1.0",
            initialized: true,
            items: 1,
            listed: true,
            probe_attempted: true,
            probe_succeeded: true,
          },
        ],
      },
    },
  });
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await expect(dialog.getByText("Persisted product")).toBeVisible();
  await expect.poll(() => cacheRequests.length).toBe(1);
  await expect(viewStatus(dialog, "Device information")).toHaveAttribute(
    "state",
    "fetching",
  );
  expect(requests[0]).toMatchObject({ type: "device/health", device: "A" });
  await dialog.getByRole("button", { name: "APIs", exact: true }).click();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("Persisted API");
  await expect(viewStatus(dialog, "APIs")).toHaveAttribute("state", "fetching");
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect(
    dialog.getByRole("button", { name: "persisted-interface", exact: true }),
  ).toBeVisible();
  await expect(viewStatus(dialog, "Interfaces")).toHaveAttribute(
    "state",
    "fetching",
  );
  expect(requests.slice(1)).toMatchObject([
    { type: "device/apis", device: "A" },
    { type: "device/interfaces", device: "A" },
  ]);
});

test("shows saved-cache warnings without failing the view", async ({
  page,
}) => {
  const { requests } = await openAppWithCache(
    page,
    {},
    "Saved view data is unavailable.",
  );
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await expect(dialog.locator(".cache-warning")).toHaveText(
    "Saved view data is unavailable.",
  );
  await expect(viewStatus(dialog, "Device information")).toHaveAttribute(
    "state",
    "fetching",
  );
});

test("shows cache-save warnings while keeping refreshed view data usable", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(
    page,
    requests[0],
    health("Live product"),
    undefined,
    "This Health refresh may not survive a server restart.",
  );
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await expect(dialog.getByText("Live product")).toBeVisible();
  await expect(dialog.locator(".cache-warning")).toHaveText(
    "This Health refresh may not survive a server restart.",
  );
  await expect(viewStatus(dialog, "Device information")).toHaveAttribute(
    "state",
    "fresh",
  );
  await expect(dialog.getByRole("alert")).toHaveCount(0);
});

test("restores saved Applications summaries without enabling actions", async ({
  page,
}) => {
  const { requests, cacheRequests } = await openAppWithCache(
    page,
    {
      A: {
        applications: {
          refreshed_at: 1700000000000,
          data: [
            {
              name: "zulu",
              nice_name: "Zulu",
              status: "Stopped",
              version: "1.0",
              signature_status: "Signed",
            },
            {
              name: "example",
              nice_name: "Example",
              status: "Running",
              version: "1.2.0",
              signature_status: "Signed",
            },
            {
              name: "alpha",
              nice_name: "",
              status: "Stopped",
              version: "1.0",
              signature_status: "Signed",
            },
          ],
        },
        policy: { refreshed_at: 1700000000000, data: true },
        updates: {
          refreshed_at: 1700000000000,
          data: [
            {
              name: "example",
              version: "1.2.0",
              status: "Running",
              candidate_versions: ["2.0.0"],
            },
          ],
        },
      },
    },
    "",
    true,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await expect.poll(() => cacheRequests.length).toBe(1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  const rows = dialog.getByRole("list", { name: "Applications" });
  await expect(rows.locator(".application-info > span:first-child")).toHaveText(
    ["alpha", "Example", "Zulu"],
  );
  const row = rows.getByRole("button", { name: /^Example/ });
  await expect(row).toHaveAccessibleName(/Version 1\.2\.0/);
  await expect(row).toHaveAccessibleName(
    /Saved update candidates: 2\.0\.0 — refresh to review/,
  );
  await expect(row).toBeDisabled();
  await expect(
    dialog.getByText(/Details and actions require a live refresh/),
  ).toBeVisible();
  const policy = dialog.getByRole("switch", {
    name: "Allow unsigned applications (AllowUnsigned)",
  });
  await expect(policy).toBeChecked();
  await expect(policy).toBeDisabled();
  await expect(viewStatus(dialog, "Applications")).toHaveAttribute(
    "state",
    "fetching",
  );
  expect(requests.map((request) => request.type)).toContain(
    "device/application-policy",
  );
  expect(requests.map((request) => request.type)).toContain(
    "device/applications",
  );
  const applicationRequest = requests.find(
    (request) => request.type === "device/applications",
  );
  await respond(page, applicationRequest, [
    {
      name: "example",
      nice_name: "Example",
      status: "Running",
      version: "1.3.0",
      vendor: "Vendor",
      license_status: "None",
    },
  ]);
  await expect(row).toHaveAccessibleName(/Version 1\.3\.0/);
  await expect(row).toBeEnabled();
  await expect(row).not.toHaveAccessibleName(/Saved update candidates/);
});

test("opens Applications directly using lightweight discovery and reuses its API list", async ({
  page,
}) => {
  const { requests, supportRequests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    false,
    undefined,
    undefined,
    undefined,
    {
      apis: [{ id: "application", name: "Application", version: "1.0" }],
      supported: true,
    },
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await expect.poll(() => supportRequests.length).toBe(1);
  const dialog = page.getByRole("dialog");
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const apiStatus = viewStatus(views, "APIs");
  await expect(apiStatus).toHaveAttribute("state", "fresh");
  await expect(apiStatus).toHaveAttribute("title", /^Last refreshed: /);
  await views
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect(dialog).toHaveAccessibleName("Camera A");
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({
    type: "device/applications",
    device: "A",
  });
  await respond(
    page,
    requests[1],
    [],
    undefined,
    "This Applications refresh may not survive a server restart.",
  );
  await expect(
    dialog.getByRole("heading", { name: "Installed applications" }),
  ).toBeVisible();
  await expect(dialog.locator(".cache-warning")).toHaveText(
    "This Applications refresh may not survive a server restart.",
  );
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("application");
  expect(requests).toHaveLength(2);
});

test("settings remain available from Applications and return to it", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "old", nice_name: "Old" }]);
  const settings = dialog.getByRole("button", {
    name: "Settings",
    exact: true,
  });
  await settings.click();
  await expect.poll(() => requests.length).toBe(3);
  const device = {
    ...devices[0],
    web_proto: "https",
    port: 0,
    verify_ssl: true,
  };
  await respond(page, requests[2], { device, username: "operator" });
  await expect(
    dialog.getByRole("heading", { name: "Device settings" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await expect(
    dialog.getByRole("heading", { name: "Installed applications" }),
  ).toBeVisible();

  await settings.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], { device, username: "operator" });
  await dialog.getByLabel("Address").fill("camera-new");
  await dialog.getByRole("button", { name: "Test connection" }).click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], "A");
  await dialog.getByRole("button", { name: "Save settings" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], {
    device: { ...device, host: "camera-new" },
    connection_changed: true,
  });
  await expect.poll(() => requests.length).toBe(7);
  expect(requests[6]).toMatchObject({
    type: "device/applications",
    device: "A",
  });
  await expect(dialog.getByRole("button", { name: /^Old/ })).toHaveCount(0);
  await respond(page, requests[6], []);
  await expect(
    dialog.getByRole("heading", { name: "Installed applications" }),
  ).toBeVisible();
});

test("retries an inconclusive application support check", async ({ page }) => {
  const { requests, supportRequests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    false,
    undefined,
    undefined,
    undefined,
    null,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await expect.poll(() => supportRequests.length).toBe(1);
  const dialog = page.getByRole("dialog");
  const status = viewStatus(dialog.getByRole("navigation"), "Applications");
  await expect(status).toHaveAttribute("state", "unavailable");
  await dialog
    .getByRole("navigation")
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect(status).toHaveAttribute("state", "fetching");
  await respond(page, supportRequests[0], undefined, {
    code: "unsupported",
    message: "Support unavailable.",
  });
  await expect(dialog.getByRole("alert")).toContainText("Support unavailable.");
  await expect(status).toHaveAttribute("state", "unavailable");
  await dialog.getByRole("button", { name: "Retry support check" }).click();
  await expect.poll(() => supportRequests.length).toBe(2);
  await respond(page, supportRequests[1], { apis: null, supported: false });
  await expect(
    dialog.getByText("Applications are not supported by this device."),
  ).toBeVisible();
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(status).toHaveAttribute("title", /Last refreshed:/);
  expect(requests).toHaveLength(1);
});

test("reconnect keeps the Applications installation dialog open", async ({
  page,
}) => {
  const { requests, supportRequests, sockets } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  await dialog.getByRole("button", { name: "Install application" }).click();
  const install = page.getByRole("dialog", { name: "Install application" });
  await expect(install).toBeVisible();
  sockets[0].close({ code: 1001 });
  await expect.poll(() => sockets.length).toBe(2);
  await expect.poll(() => supportRequests.length).toBe(2);
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/applications",
    device: "A",
  });
  await respond(page, requests[2], []);
  await expect(install).toBeVisible();
  expect(
    requests.filter((request) => request.type === "device/interfaces"),
  ).toHaveLength(0);
});

test("late support discovery does not replace a refreshed API list", async ({
  page,
}) => {
  const { requests, supportRequests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    false,
    undefined,
    undefined,
    undefined,
    null,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await expect.poll(() => supportRequests.length).toBe(1);
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ id: "fresh-api" }]);
  await respond(page, supportRequests[0], {
    apis: [{ id: "older-api" }],
    supported: true,
  });
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("fresh-api");
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).not.toContainText("older-api");
});

async function select(page, name, requests, count) {
  if (await interfaceDetails(page).isVisible())
    await page.keyboard.press("Escape");
  if (await page.getByRole("dialog").isVisible())
    await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: `Camera ${name}`, exact: false })
    .click();
  await expect.poll(() => requests.length).toBe(count);
}

function interfaceDetails(page) {
  return page.locator("axis-dialog.interface-details dialog");
}

async function closeInterfaceDetails(page) {
  await interfaceDetails(page)
    .getByRole("button", { name: "Close", exact: true })
    .click();
}

test("shows live events only while the Events view is open and resumes on reconnect", async ({
  page,
}) => {
  await page.clock.install();
  await page.emulateMedia({ colorScheme: "light" });
  const { requests, sockets } = await openApp(page);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const indicator = viewStatus(dialog, "Events");
  await expect(indicator).toHaveAttribute("state", "cached");
  await expect(indicator).toHaveCSS("background-color", "rgb(128, 80, 0)");
  await dialog.getByRole("button", { name: "Events", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  const stream = requests[1];
  expect(stream).toMatchObject({ type: "device/events-start", device: "A" });
  await dialog.getByRole("button", { name: "View all events" }).click();
  const log = page.getByRole("dialog", { name: "All events" });
  await expect(
    log.getByText("No events in the current history."),
  ).toBeVisible();
  await log.getByRole("button", { name: "Close" }).click();
  stream.socket.send(JSON.stringify({ id: stream.id, type: "events/ready" }));
  await expect(dialog.getByText("Live events (latest 1,000)")).toBeVisible();
  await expect(indicator).toHaveAttribute("state", "cached");
  stream.socket.send(
    JSON.stringify({
      id: stream.id,
      type: "events/event",
      result: { topic: "custom/event", state: "on" },
    }),
  );
  await expect(
    dialog.getByRole("button", { name: "custom event" }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "View all events" }).click();
  await expect(log.locator(".live-events")).toContainText("custom/event");
  await log.getByRole("button", { name: "Close" }).click();
  await expect(indicator).toHaveAttribute("state", "fresh");
  await expect(indicator).toHaveCSS("background-color", "rgb(0, 107, 60)");
  sockets[0].close({ code: 1001 });
  await expect(dialog.getByText("Connecting to event stream…")).toBeVisible();
  await expect(indicator).toHaveAttribute("state", "cached");
  await page.clock.fastForward(2100);
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/events-start",
    device: "A",
  });
  requests[2].socket.send(
    JSON.stringify({ id: requests[2].id, type: "events/ready" }),
  );
  await expect(dialog.getByText("Live events (latest 1,000)")).toBeVisible();
  await dialog.getByRole("button", { name: "View all events" }).click();
  await expect(log.locator(".live-events")).toContainText("custom/event");
  await log.getByRole("button", { name: "Close" }).click();
  await expect(indicator).toHaveAttribute("state", "cached");
  requests[2].socket.send(
    JSON.stringify({
      id: requests[2].id,
      type: "events/event",
      result: { topic: "another/event" },
    }),
  );
  await expect(indicator).toHaveAttribute("state", "fresh");
  requests[2].socket.send(
    JSON.stringify({
      id: requests[2].id,
      error: { code: "events", message: "Stream failed." },
    }),
  );
  await expect(dialog.getByRole("alert")).toHaveText("Stream failed.");
  await expect(indicator).toHaveAttribute("state", "cached");
  await dialog.getByRole("button", { name: "Retry" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await expect(dialog.getByRole("button", { name: "Retry" })).toHaveCount(0);
  requests[3].socket.send(
    JSON.stringify({
      id: requests[3].id,
      type: "events/transport",
      result: "websocket",
    }),
  );
  requests[3].socket.send(
    JSON.stringify({ id: requests[3].id, type: "events/reconnecting" }),
  );
  requests[3].socket.send(
    JSON.stringify({
      id: requests[3].id,
      type: "events/transport",
      result: "rtsp",
    }),
  );
  requests[3].socket.send(
    JSON.stringify({ id: requests[3].id, type: "events/ready" }),
  );
  await expect(
    dialog.getByText("Live events via RTSP (WebSocket failed) (latest 1,000)"),
  ).toBeVisible();
  requests[3].socket.send(
    JSON.stringify({
      id: requests[3].id,
      type: "events/dropped",
      result: 1500,
    }),
  );
  await expect(dialog.locator(".events-dropped")).toHaveText(
    /1,500 events were dropped because events arrived faster than they could be shown\./,
  );
  requests[3].socket.send(
    JSON.stringify({
      id: requests[3].id,
      error: { code: "events", message: "Stream failed." },
    }),
  );
  await expect(dialog.getByRole("alert")).toHaveText("Stream failed.");
  await dialog.getByRole("button", { name: "Events", exact: true }).click();
  await expect.poll(() => requests.length).toBe(5);
  await expect(dialog.locator(".events-dropped")).toHaveCount(0);
  await expect(indicator).toHaveAttribute("state", "cached");
  await dialog.getByRole("button", { name: "Device information" }).click();
  await expect
    .poll(() =>
      requests.some((request) => request.type === "device/events-stop"),
    )
    .toBe(true);
  await expect(dialog.locator(".live-events")).toHaveCount(0);
  await expect(indicator).toHaveAttribute("state", "cached");
});

test("groups live events by topic base and opens updating event histories", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Events", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  const stream = requests[1];
  const send = (result) =>
    stream.socket.send(
      JSON.stringify({ id: stream.id, type: "events/event", result }),
    );
  stream.socket.send(JSON.stringify({ id: stream.id, type: "events/ready" }));
  send({
    topic_base: "tnsaxis:Sensor/PIR",
    topic: "tnsaxis:Sensor/PIR/1",
    state: "one",
  });
  send({
    topic_base: "tnsaxis:Sensor/PIR",
    topic: "tnsaxis:Sensor/PIR/2",
    state: "two",
  });
  send({ topic_base: "tnsaxis:Audio", topic: "tnsaxis:Audio", state: "other" });
  send({ topic_base: "unknown", topic: "custom/first", state: "unknown" });
  send({ topic_base: "unknown", topic: "custom/second", state: "unknown2" });
  const list = dialog.getByRole("list", { name: "Event topics" });
  const buttons = list.getByRole("button");
  await expect(buttons).toHaveCount(5);
  await expect(buttons.first()).toHaveAccessibleName("View all events");
  const sensor = list.getByRole("button", { name: "Sensor PIR", exact: true });
  await sensor.click();
  const modal = page.getByRole("dialog", { name: "Sensor PIR" });
  await expect(modal.locator(".live-events li")).toHaveCount(2);
  await expect(modal.locator(".live-events")).toContainText('"state": "one"');
  await expect(modal.locator(".live-events")).toContainText('"state": "two"');
  await expect(modal.locator(".live-events")).not.toContainText(
    '"state": "other"',
  );
  send({
    topic_base: "tnsaxis:Sensor/PIR",
    topic: "tnsaxis:Sensor/PIR/3",
    state: "three",
  });
  await expect(modal.locator(".live-events li")).toHaveCount(3);
  await expect(modal.locator(".live-events li").first()).toContainText(
    '"state": "three"',
  );
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await expect(sensor).toBeFocused();
  await list.getByRole("button", { name: "View all events" }).click();
  const all = page.getByRole("dialog", { name: "All events" });
  await expect(all.locator(".live-events li")).toHaveCount(6);
  await expect(all.locator(".live-events")).toContainText('"state": "other"');
  await all.getByRole("button", { name: "Close" }).click();
  await expect(
    list.getByRole("button", { name: "View all events" }),
  ).toBeFocused();
});

test("discovers automatically and shows distinct discovered tiles in the saved device list", async ({
  page,
}) => {
  const { automaticScans } = await openApp(
    page,
    [
      { ...devices[0], serial: "00408C010204", model: "Saved camera" },
      { ...devices[1], alias: "Camera B M3115 Lobby", model: "AXIS M3115-LVE" },
    ],
    undefined,
    true,
  );
  const scan = page.getByRole("button", {
    name: /^Discover devices/,
  });
  const scanning = page.getByRole("button", { name: "Discovering devices…" });
  await expect(scanning).toBeDisabled();
  await expect.poll(() => automaticScans.length).toBe(1);
  const [request] = automaticScans;
  expect(request.stream).toBe(true);
  const provisional = {
    name: "Provisional camera",
    host: "192.0.2.12",
    macaddress: "00:40:8c:01:02:12",
  };
  request.socket.send(
    JSON.stringify({
      id: request.id,
      type: "discovery/device",
      device: provisional,
    }),
  );
  const tile = page.getByRole("button", {
    name: /Provisional camera.*Discovered/,
  });
  await expect(tile).toBeVisible();
  await expect(scanning).toBeVisible();
  await tile.click();
  const preview = page.getByRole("dialog", { name: provisional.name });
  await expect(preview.getByLabel("Username")).toBeEditable();
  const previewTest = preview.getByRole("button", { name: "Test connection" });
  await expect(previewTest).toBeDisabled();
  await respond(page, request, [
    {
      name: "<b>Entrance camera</b>",
      host: "192.0.2.2",
      macaddress: "00:40:8c:01:02:03",
      model: "Test camera",
    },
  ]);
  await expect(
    preview
      .getByRole("paragraph")
      .filter({ hasText: "This device was not confirmed" }),
  ).toBeVisible();
  await expect(previewTest).toBeDisabled();
  await preview.getByRole("button", { name: "Close", exact: true }).click();
  await expect(tile).toHaveCount(0);
  await expect(scan).toHaveAccessibleName("Discover devices · 1 new");
  const list = page.getByRole("list", { name: "Devices", exact: true });
  await expect(
    page.getByRole("heading", { name: "Devices", exact: true }),
  ).toHaveCount(0);
  const saved = list.getByRole("button", { name: /Camera A/ });
  const discovered = list
    .getByRole("listitem")
    .filter({ hasText: "<b>Entrance camera</b>" });
  await expect(discovered).toBeVisible();
  await expect(discovered.locator(".device-name")).toHaveText(
    "<b>Entrance camera</b>",
  );
  await expect(discovered.locator(".device-meta")).toHaveText(
    "192.0.2.2 — 00:40:8c:01:02:03 — Test camera",
  );
  await expect(discovered).toContainText("Discovered");
  const discoveredButton = discovered.getByRole("button");
  await expect(discoveredButton).toBeEnabled();
  await expect(saved).toBeEnabled();
  await expect(saved).toHaveAccessibleName(
    "Camera A camera-a - 00:40:8c:01:02:04",
  );
  const secondSaved = list.getByRole("button", {
    name: "Camera B M3115 Lobby camera-b - B",
    exact: true,
  });
  await expect(secondSaved).toBeVisible();
  const deviceNameBox = await discovered.locator(".device-name").boundingBox();
  const deviceMetaBox = await discovered.locator(".device-meta").boundingBox();
  expect(deviceMetaBox.y).toBeGreaterThanOrEqual(
    deviceNameBox.y + deviceNameBox.height,
  );
  const savedBox = await saved.boundingBox();
  const secondSavedBox = await secondSaved.boundingBox();
  const discoveredBox = await discoveredButton.boundingBox();
  expect(secondSavedBox.y).toBeGreaterThanOrEqual(savedBox.y + savedBox.height);
  expect(discoveredBox.y).toBeGreaterThanOrEqual(
    secondSavedBox.y + secondSavedBox.height,
  );
  expect(discoveredBox.x).toBeCloseTo(savedBox.x);
  expect(discoveredBox.width).toBeCloseTo(savedBox.width);
  const scanBox = await scan.boundingBox();
  expect(scanBox.y).toBeGreaterThanOrEqual(
    discoveredBox.y + discoveredBox.height,
  );
  expect(scanBox.x + scanBox.width).toBeCloseTo(savedBox.x + savedBox.width);
  const savedOutline = await saved.evaluate(
    (button) => getComputedStyle(button).borderTopColor,
  );
  await expect(discoveredButton).toHaveCSS("border-top-style", "solid");
  await expect(discoveredButton).not.toHaveCSS(
    "border-top-color",
    savedOutline,
  );
  await expect(scan).toBeEnabled();
});

test("device buttons show saved devices first and sort each group with numeric and host fallbacks", async ({
  page,
}) => {
  const { automaticScans } = await openApp(
    page,
    [devices[1], devices[0]],
    undefined,
    true,
  );
  await expect.poll(() => automaticScans.length).toBe(1);
  await respond(page, automaticScans[0], [
    { name: "Camera 10", host: "camera-10", macaddress: "00:40:8c:01:02:10" },
    { name: "", host: "Camera 3", macaddress: "00:40:8c:01:02:03" },
    { name: "Camera 2", host: "camera-2", macaddress: "00:40:8c:01:02:02" },
  ]);
  const list = page.getByRole("list", { name: "Devices", exact: true });
  await expect(list.locator(".device-name")).toHaveText([
    "Camera A",
    "Camera B",
    "Camera 2",
    "Camera 3",
    "Camera 10",
  ]);
});

test("saves a discovered device with a custom port and protocol and opens Device information", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 480 });
  const saved = [...devices];
  const { requests } = await openApp(page, saved);
  await page.getByRole("button", { name: /^Discover devices/ }).click();
  await expect.poll(() => requests.length).toBe(1);
  const found = {
    name: "Entrance camera",
    host: "192.0.2.2",
    macaddress: "00:40:8c:01:02:03",
  };
  requests[0].socket.send(
    JSON.stringify({
      id: requests[0].id,
      type: "discovery/device",
      device: found,
    }),
  );
  await page
    .getByRole("button", { name: /Entrance camera.*Discovered/ })
    .click();
  const dialog = page.getByRole("dialog", { name: found.name });
  await expect(
    dialog.getByRole("heading", { name: "Save discovered device" }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("group", { name: "General" }).getByLabel("Alias"),
  ).toHaveAttribute("placeholder", found.name);
  const connection = dialog.getByRole("group", { name: "Connection" });
  await expect(connection.getByLabel("Address")).toHaveValue(found.host);
  await expect(connection.getByLabel("Address")).not.toBeEditable();
  const port = connection.getByLabel("Port");
  await expect(port).toHaveValue("443");
  const advanced = dialog.getByRole("group", { name: "Advanced" });
  const protocol = advanced.getByLabel("Protocol");
  await expect(protocol).toHaveValue("https");
  const verify = advanced.getByRole("checkbox", {
    name: "Verify HTTPS certificates",
  });
  await expect(verify).not.toBeChecked();
  await connection.getByLabel("Username").fill("root");
  const password = connection.getByLabel("Password");
  await password.fill("dummy-test-password");
  await dialog.getByLabel("Alias").fill("Entrance");
  const testConnection = dialog
    .locator("axis-button")
    .filter({ hasText: "Test connection" });
  const save = dialog.locator("axis-button").filter({ hasText: "Save device" });
  await expect(save.getByRole("button")).toBeDisabled();
  await expect(testConnection.getByRole("button")).toBeDisabled();
  await respond(page, requests[0], [found]);
  await expect(password).toHaveValue("dummy-test-password");
  await expect(testConnection.getByRole("button")).toBeEnabled();
  const testLabel = testConnection.locator('[part="label"]');
  await testConnection.scrollIntoViewIfNeeded();
  const labelBounds = await testLabel.boundingBox();
  expect(labelBounds).not.toBeNull();
  await testConnection.click();
  await expect.poll(() => requests.length).toBe(2);
  await expect(testConnection).toHaveAttribute("busy", "");
  const testBounds = await testConnection.boundingBox();
  expect(await testLabel.boundingBox()).toEqual(labelBounds);
  expect(requests[1]).toMatchObject({
    type: "devices/test-connection",
    host: found.host,
    password: "dummy-test-password",
  });
  await respond(page, requests.pop(), "NEW");
  await expect(testConnection).toHaveAttribute("variant", "success");
  await expect(testConnection.getByRole("button")).toHaveCSS(
    "border-top-color",
    "rgb(0, 107, 60)",
  );
  await expect(testConnection).toHaveAttribute(
    "title",
    "Connection successful (serial: NEW).",
  );
  expect(await testConnection.boundingBox()).toEqual(testBounds);
  expect(await testLabel.boundingBox()).toEqual(labelBounds);
  await expect(testConnection).toHaveText("Test connection");
  await expect(password).toHaveValue("dummy-test-password");
  await dialog.getByRole("button", { name: "Save device" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await expect(save).toHaveAttribute("busy", "");
  await expect(save.getByRole("button")).toBeDisabled();
  expect(requests[1]).toMatchObject({
    type: "devices/save",
    host: found.host,
    username: "root",
    password: "dummy-test-password",
    alias: "Entrance",
    port: 0,
    web_proto: "https",
    verify_ssl: false,
  });
  await expect(password).toHaveValue("");
  await respond(page, requests[1], undefined, {
    code: "authentication",
    message: "Invalid device credentials.",
  });
  await expect(page.getByRole("alert")).toHaveText(
    "Invalid device credentials.",
  );
  await port.fill("8443");
  await protocol.selectOption("http");
  await expect(port).toHaveValue("80");
  await port.fill("8080");
  await protocol.selectOption("https");
  await expect(port).toHaveValue("8443");
  await protocol.selectOption("http");
  await expect(port).toHaveValue("8080");
  await password.fill("new-dummy-password");
  await expect(save.getByRole("button")).toBeDisabled();
  await testConnection.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests.pop(), "NEW");
  await expect(testConnection).toHaveAttribute("variant", "success");
  await page.getByRole("button", { name: "Save device" }).click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "devices/save",
    host: found.host,
    port: 8080,
    web_proto: "http",
  });

  saved.push({
    ...devices[0],
    alias: "Entrance",
    host: found.host,
    serial: "NEW",
    port: 8080,
    web_proto: "http",
    discovery: { macaddress: found.macaddress },
  });
  await respond(page, requests[2], "NEW");
  await expect(
    page.getByRole("heading", { name: "Save discovered device" }),
  ).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Discovered/ })).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Entrance" })).toBeVisible();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({ type: "device/health", device: "NEW" });
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(
    page.getByRole("button", { name: /^Entrance 192\.0\.2\.2/ }),
  ).toBeEnabled();
});

test("keeps saved tiles when discovery reports the same devices", async ({
  page,
}) => {
  const { requests } = await openApp(page, [
    { ...devices[0], host: "192.0.2.2" },
    { ...devices[1], serial: "ACCC8E010203" },
    {
      ...devices[1],
      alias: "Camera C",
      serial: "OTHER",
      discovery: { macaddress: "B8-A4-4F-01-02-03*" },
    },
  ]);
  const scan = page.getByRole("button", {
    name: /^Discover devices/,
  });
  const savedAnnouncements = [
    {
      name: "Saved by serial",
      host: "192.0.2.3",
      serial: "A",
      macaddress: "00:40:8c:01:02:03",
    },
    {
      name: "Saved with MAC as serial",
      host: "192.0.2.4",
      macaddress: "ac:cc:8e:01:02:03",
    },
    {
      name: "Saved with previous discovery metadata",
      host: "192.0.2.5",
      macaddress: "b8:a4:4f:01:02:03",
    },
  ];

  await scan.click();
  await expect.poll(() => requests.length).toBe(1);
  await respond(page, requests[0], [
    ...savedAnnouncements,
    {
      name: "Different camera at a saved address",
      host: "192.0.2.2",
      macaddress: "00:40:8c:01:02:04",
    },
  ]);
  const list = page.getByRole("list", { name: "Devices", exact: true });
  await expect(list.getByRole("listitem")).toHaveCount(4);
  await expect(list.getByRole("button", { name: /^Camera [ABC]/ })).toHaveCount(
    3,
  );
  await expect(scan).toHaveAccessibleName("Discover devices · 1 new");
  await expect(list).toContainText("Different camera at a saved address");

  await scan.click();
  await expect.poll(() => requests.length).toBe(2);
  const previousResult = list.getByRole("button", {
    name: /Different camera at a saved address/,
  });
  await expect(previousResult).toBeVisible();
  await expect(previousResult).toBeEnabled();
  await expect(list.getByRole("button", { name: /Camera A/ })).toBeEnabled();
  await respond(page, requests[1], savedAnnouncements);
  await expect(scan).toHaveAccessibleName("Discover devices · No new devices");
  await expect(page.locator(".scan-status")).toHaveText(
    "All discovered devices are already saved.",
  );
  await expect(list.getByRole("listitem")).toHaveCount(3);
});

test("reports a failed scan and can retry with no results", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  const scan = page.getByRole("button", { name: /^Discover devices/ });
  await scan.click();
  await expect.poll(() => requests.length).toBe(1);
  await respond(page, requests[0], undefined, {
    code: "operation",
    message: "Device discovery failed.",
  });
  const retry = page.getByRole("button", { name: "Retry discovery · Failed" });
  await expect(retry).toHaveAccessibleDescription("Device discovery failed.");
  await expect(page.getByText("Device discovery failed.")).not.toBeInViewport();
  await retry.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  await expect(
    page.getByRole("button", { name: "Discover devices · No new devices" }),
  ).toBeEnabled();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("moves the scan outline unless reduced motion is enabled", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const { requests } = await openApp(page);
  await page.getByRole("button", { name: /^Discover devices/ }).click();
  await expect.poll(() => requests.length).toBe(1);
  const outline = page.locator(".scan-control .busy-outline rect");
  await expect(outline).toBeInViewport();
  await expect(outline).toHaveCSS("stroke-dasharray", "3px, 2px");
  const readOffset = () =>
    outline.evaluate((rect) => getComputedStyle(rect).strokeDashoffset);
  const offset = await readOffset();
  await expect.poll(readOffset).not.toBe(offset);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(outline).toHaveCSS("animation-name", "none");
  await expect(outline).toHaveCSS("stroke-dasharray", "3px, 2px");
  await respond(page, requests[0], []);
  await expect(outline).toHaveCount(0);
});

test("ignores obsolete health errors after selecting A, B, A", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await select(page, "B", requests, 2);
  await select(page, "A", requests, 3);

  await respond(page, requests[0], undefined, {
    code: "connection",
    message: "Obsolete error",
  });
  await respond(page, requests[1], { serial: "B", product: "Wrong device" });
  await expect(
    page.getByRole("button", { name: "Device information", exact: true }),
  ).toHaveAttribute("aria-busy", "true");
  await expect(page.getByText("Obsolete", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("alert")).toHaveCount(0);

  await respond(page, requests[2], health("Current"));
  await expect(page.getByText("Current", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Device information", exact: true }),
  ).toBeEnabled();
});

test("ignores an interface read after device dismissal", async ({ page }) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Initial"));
  await page.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await select(page, "B", requests, 3);
  await respond(page, requests[1], []);
  await respond(page, requests[2], health("Current"));
  await expect(page.getByText("Current", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Obsolete" })).toHaveCount(0);
});

test("keeps the newest health when an older response arrives last", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await select(page, "B", requests, 2);
  await select(page, "A", requests, 3);
  await respond(page, requests[2], health("Current"));
  await expect(page.getByText("Current", { exact: true })).toBeVisible();
  const status = viewStatus(page, "Device information");
  await expect(status).toHaveAttribute("state", "fresh");
  const title = await status.getAttribute("title");
  await respond(page, requests[0], health("Obsolete"));
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(status).toHaveAttribute("title", title);
  await expect(page.getByText("Current", { exact: true })).toBeVisible();
  await expect(page.getByText("Obsolete", { exact: true })).toHaveCount(0);
});

test("view and interface reads finish in the background while navigating", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const healthButton = views.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  const apis = views.getByRole("button", { name: "APIs", exact: true });
  const interfaces = views.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  const healthStatus = viewStatus(views, "Device information");
  const apiStatus = viewStatus(views, "APIs");
  const interfacesStatus = viewStatus(views, "Interfaces");

  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await healthButton.click();
  await respond(page, requests[1], [{ id: "background-api" }]);
  await expect(apiStatus).toHaveAttribute("state", "fresh");
  await expect(healthStatus).toHaveAttribute("state", "fetching");
  await respond(page, requests[0], health("Background health"));
  await expect(healthStatus).toHaveAttribute("state", "fresh");
  await apis.click();
  expect(requests).toHaveLength(2);
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("background-api");

  await interfaces.click();
  await expect.poll(() => requests.length).toBe(3);
  await healthButton.click();
  await respond(page, requests[2], [{ name: "Light", supported: true }]);
  await expect(interfacesStatus).toHaveAttribute("state", "fresh");
  await interfaces.click();
  expect(requests).toHaveLength(3);
  const light = dialog.getByRole("button", { name: "Light", exact: true });
  await light.click();
  await expect.poll(() => requests.length).toBe(4);
  await closeInterfaceDetails(page);
  await healthButton.click();
  await respond(page, requests[3], { enabled: true });
  await interfaces.click();
  await expect(viewStatus(dialog, "Light")).toHaveAttribute("state", "fresh");
  expect(requests).toHaveLength(4);
  await light.click();
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"enabled": true',
  );
  expect(requests).toHaveLength(4);
});

test("ignores an outstanding read after dismissal", async ({ page }) => {
  const { requests } = await openApp(page);
  await expect(page.getByRole("button", { name: "Refresh list" })).toHaveCount(
    0,
  );
  await select(page, "A", requests, 1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await respond(page, requests[0], undefined, {
    code: "connection",
    message: "Obsolete error",
  });
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.locator("axis-button[busy]")).toHaveCount(0);
});

for (const state of ["complete", "scanning"]) {
  test(`keeps ${state} discovery results visible when disconnected`, async ({
    page,
  }) => {
    await page.clock.install();
    const { requests, automaticScans, sockets } = await openApp(
      page,
      devices,
      undefined,
      true,
    );
    await expect.poll(() => automaticScans.length).toBe(1);
    const found = {
      name: "Entrance camera",
      host: "192.0.2.2",
      macaddress: "00:40:8c:01:02:03",
    };
    const first = automaticScans[0];
    first.socket.send(
      JSON.stringify({
        id: first.id,
        type: "discovery/device",
        device: found,
      }),
    );
    const tile = page.getByRole("button", {
      name: /Entrance camera.*Discovered/,
    });
    await expect(tile).toBeVisible();
    if (state === "complete") await respond(page, first, [found]);
    sockets[0].close({ code: 1001 });
    await expect(tile).toBeVisible();
    await expect(tile).toBeDisabled();
    await expect(page.locator("main .connection-status")).toHaveText(
      "Reconnecting to Axis…",
    );

    await page.clock.fastForward(2100);
    await expect.poll(() => automaticScans.length).toBe(2);
    await expect(tile).toBeVisible();
    await tile.click();
    const dialog = page.getByRole("dialog", { name: found.name });
    await expect(
      dialog.getByRole("button", { name: "Test connection" }),
    ).toBeDisabled();
    await respond(page, automaticScans[1], undefined, {
      code: "connection",
      message: "Device discovery failed.",
    });
    await expect(
      dialog
        .getByRole("paragraph")
        .filter({ hasText: "This device was not confirmed" }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
    await expect(tile).toBeVisible();
    await page
      .getByRole("button", { name: "Retry discovery · Failed" })
      .click();
    await expect.poll(() => requests.length).toBe(1);
    await expect(tile).toBeVisible();
    await respond(page, requests[0], []);
    await expect(tile).toHaveCount(0);
  });
}

test("clicking outside closes a device modal, including Settings", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Camera", { exact: true }).click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(2, 2);
  await expect(dialog).toBeHidden();

  await select(page, "A", requests, 2);
  await respond(page, requests[1], health("Camera"));
  await dialog.getByRole("button", { name: "Settings", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    device: { ...devices[0], web_proto: "https", port: 0, verify_ssl: true },
    username: "operator",
  });
  await dialog.getByLabel("Alias").fill("Unsaved");
  await page.mouse.click(2, 2);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: /Camera A/ })).toBeVisible();
});

test("keeps Interfaces in place through repeated connection retries", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.emulateMedia({
    colorScheme: "light",
    reducedMotion: "no-preference",
  });
  await page.clock.install();
  let ready = true;
  const { requests, automaticScans, sockets, tokens } = await openApp(
    page,
    devices,
    () => ready,
  );
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "Light", supported: true }]);
  await dialog.getByRole("button", { name: "Light", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], { enabled: true });

  const data = interfaceDetails(page).locator("pre");
  const interfaceStatus = viewStatus(dialog, "Interfaces");
  const resultStatus = viewStatus(dialog, "Light");
  await expect(interfaceStatus).toHaveAttribute("state", "fresh");
  await expect(resultStatus).toHaveAttribute("state", "fresh");
  await expect(data).toContainText('"enabled": true');
  const originalBounds = await data.boundingBox();
  await expect(dialog.locator(".connection-status")).toHaveCount(0);
  const status = page.locator("main .connection-status");
  await expect(status).toHaveCSS("background-color", "rgb(0, 107, 60)");
  await expect(status).toHaveCSS("animation-name", "none");
  const listTop = await page
    .locator("axis-device-list")
    .evaluate((list) => list.getBoundingClientRect().top);
  ready = false;
  sockets[0].close({ code: 1001 });
  await expect(interfaceStatus).toHaveAttribute("state", "cached");
  await expect(resultStatus).toHaveAttribute("state", "cached");
  await expect(status).toHaveText("Reconnecting to Axis…");
  await expect(status).toHaveCSS("background-color", "rgb(169, 76, 0)");
  await expect(status).toHaveCSS("animation-name", "connection-pulse");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(status).toHaveCSS("animation-name", "none");
  expect(await data.boundingBox()).toEqual(originalBounds);
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect(status).toHaveText("Reconnecting to Axis…");
  sockets[1].close({ code: 1001 });
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(3);
  await expect(status).toHaveText("Reconnecting to Axis…");
  expect(await data.boundingBox()).toEqual(originalBounds);
  expect(
    await page
      .locator("axis-device-list")
      .evaluate((list) => list.getBoundingClientRect().top),
  ).toBe(listTop);

  sockets[2].send(JSON.stringify({ type: "ready", version: 1 }));
  await expect.poll(() => automaticScans.length).toBe(2);
  await expect(status).toHaveText("Connected to Axis");
  await expect(status).toHaveCSS("background-color", "rgb(0, 107, 60)");
  await expect(
    dialog.getByRole("button", { name: "Light", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(data).toContainText('"enabled": true');
  await expect(interfaceStatus).toHaveAttribute("state", "cached");
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/read",
    device: "A",
    name: "Light",
  });
  await expect(resultStatus).toHaveAttribute("state", "fetching");
  expect(await data.boundingBox()).toEqual(originalBounds);
  await respond(page, requests[3], { enabled: true });
  await expect(resultStatus).toHaveAttribute("state", "fresh");
  await expect(interfaceStatus).toHaveAttribute("state", "cached");
});

for (const state of ["connected", "denied", "disconnected"]) {
  test(`uses a replacement link when ${state} without reloading`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.clock.install();
    const { requests, sockets, tokens } = await openApp(page);
    await select(page, "A", requests, 1);
    if (state !== "connected") {
      sockets[0].close({ code: state === "denied" ? 1008 : 1001 });
      await expect(page.locator("main .connection-status")).toHaveText(
        state === "denied" ? "Access link rejected" : "Reconnecting to Axis…",
      );
      if (state === "denied") {
        const indicator = page.locator("main .connection-status");
        await expect(indicator).toHaveCSS("background-color", "rgb(160, 0, 0)");
        await expect(indicator).toHaveCSS("animation-name", "none");
        await expect(page.getByRole("alert")).toHaveText(
          "Open the private URL printed by the running server.",
        );
      }
    }
    await page.evaluate(() => {
      location.hash = "replacement-token";
    });
    await expect
      .poll(() => tokens)
      .toEqual(["first-token", "replacement-token"]);
    await expect.poll(() => requests.length).toBe(2);
    await expect(page).toHaveURL("http://axis.test/");
    expect(
      await page.evaluate(() => sessionStorage.getItem("axis-token")),
    ).toBe("replacement-token");

    await respond(page, requests[1], health("Reconnected"));
    await expect(page.getByText("Reconnected", { exact: true })).toBeVisible();
    await expect(page.getByRole("alert")).toHaveCount(0);
    await page.clock.fastForward(2500);
    expect(sockets).toHaveLength(2);
    expect(tokens).toEqual(["first-token", "replacement-token"]);
  });
}

test("server settings select discovery interfaces and show warnings", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  const open = page.getByRole("button", {
    name: "Server settings",
    exact: true,
  });
  await open.click();
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0].type).toBe("server/settings");
  await respond(page, requests[0], {
    selected: null,
    interfaces: [
      { name: "lan", label: "Ethernet", addresses: ["192.0.2.10"], up: true },
      { name: "vpn", label: "VPN", addresses: [], up: false },
    ],
  });
  const dialog = page.getByRole("dialog", { name: "Server settings" });
  await dialog
    .getByRole("button", { name: "Discovery network interfaces" })
    .click();
  const discovery = page.getByRole("dialog", {
    name: "Discovery network interfaces",
    exact: true,
  });
  await discovery.getByLabel("Use selected interfaces").check();
  await expect(discovery.getByLabel(/Ethernet/)).toBeChecked();
  await discovery.getByLabel(/VPN/).check();
  await discovery.getByRole("button", { name: "Save settings" }).click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({
    type: "server/configure",
    interfaces: ["lan", "vpn"],
  });
  await respond(page, requests[1], {
    selected: ["lan", "vpn"],
    interfaces: [],
  });
  await expect(discovery).not.toBeVisible();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(open).toBeFocused();

  await page.getByRole("button", { name: /Discover devices/ }).click();
  await expect.poll(() => requests.length).toBe(3);
  requests[2].socket.send(
    JSON.stringify({
      id: requests[2].id,
      type: "discovery/warning",
      message: "Selected interfaces are down or unavailable: vpn",
    }),
  );
  await respond(page, requests[2], []);
  await expect(
    page.getByRole("status").filter({ hasText: "vpn" }),
  ).toBeVisible();
});

test("server settings groups cancel drafts and save independently", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await page.setViewportSize({ width: 390, height: 700 });
  await page
    .getByRole("button", { name: "Server settings", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(1);
  const settings = {
    selected: ["lan"],
    interfaces: [
      { name: "lan", label: "Ethernet", addresses: ["192.0.2.10"], up: true },
    ],
    acap_folder: "/saved",
  };
  await respond(page, requests[0], settings);
  const parent = page.getByRole("dialog", {
    name: "Server settings",
    exact: true,
  });
  await expect(parent.locator(".server-setting-trigger")).toHaveText([
    "ACAP packages",
    "Discovery network interfaces",
    "Firmware images",
    "Online firmware checks",
    "Saved device-view data",
  ]);
  const packages = parent.getByRole("button", {
    name: "ACAP packages",
    exact: true,
  });
  await expect(
    parent.getByRole("list", { name: "Server settings" }).getByRole("button"),
  ).toHaveCount(5);
  await expect(parent.getByRole("textbox")).toHaveCount(0);
  await packages.click();
  const folder = page.getByRole("dialog", {
    name: "ACAP packages",
    exact: true,
  });
  await expect(
    folder.getByLabel("Use all interfaces automatically"),
  ).toHaveCount(0);
  await folder.getByLabel("Server folder").fill("/discarded");
  await page.keyboard.press("Escape");
  await expect(folder).not.toBeVisible();
  await expect(packages).toBeFocused();
  expect(requests).toHaveLength(1);

  const discoveryButton = parent.getByRole("button", {
    name: "Discovery network interfaces",
  });
  await discoveryButton.click();
  const discovery = page.getByRole("dialog", {
    name: "Discovery network interfaces",
    exact: true,
  });
  await expect(discovery.getByLabel("Server folder")).toHaveCount(0);
  await discovery.getByLabel("Use all interfaces automatically").check();
  await discovery.getByRole("button", { name: "Cancel", exact: true }).click();
  await discoveryButton.click();
  await expect(discovery.getByLabel("Use selected interfaces")).toBeChecked();
  await discovery.getByLabel("Use all interfaces automatically").check();
  await discovery.getByRole("button", { name: "Save settings" }).click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({
    type: "server/configure",
    interfaces: null,
  });
  expect(requests[1]).not.toHaveProperty("acap_folder");
  await page.keyboard.press("Escape");
  await expect(discovery).toBeVisible();
  await expect(
    discovery.getByRole("button", { name: "Close", exact: true }),
  ).toBeDisabled();
  await respond(page, requests[1], { ...settings, selected: null });
  await expect(discovery).not.toBeVisible();
  await expect(discoveryButton).toBeFocused();
  await packages.click();
  await expect(folder.getByLabel("Server folder")).toHaveValue("/saved");
  const bounds = await folder.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  await folder.getByLabel("Server folder").fill("/new");
  await folder.getByRole("button", { name: "Save settings" }).click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ acap_folder: "/new" });
  expect(requests[2]).not.toHaveProperty("interfaces");
  await respond(page, requests[2], null, { message: "Folder unavailable." });
  await expect(folder.getByRole("alert")).toHaveText("Folder unavailable.");
  await expect(folder.getByLabel("Server folder")).toHaveValue("/new");
  await folder.getByRole("button", { name: "Save settings" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], {
    ...settings,
    selected: null,
    acap_folder: "/new",
  });
  await expect(folder).not.toBeVisible();
  await expect(packages).toBeFocused();
  await packages.click();
  await expect(folder.getByLabel("Server folder")).toHaveValue("/new");
  await folder.getByRole("button", { name: "Close", exact: true }).click();
  const onlineButton = parent.getByRole("button", {
    name: "Online firmware checks",
    exact: true,
  });
  await onlineButton.click();
  const online = page.getByRole("dialog", {
    name: "Online firmware checks",
    exact: true,
  });
  await expect(
    online.getByLabel("Check automatically once daily"),
  ).not.toBeChecked();
  await online.getByLabel("Check automatically once daily").check();
  await online.getByRole("button", { name: "Cancel", exact: true }).click();
  await onlineButton.click();
  await expect(
    online.getByLabel("Check automatically once daily"),
  ).not.toBeChecked();
  await online.getByLabel("Check automatically once daily").check();
  await online.getByRole("button", { name: "Save settings" }).click();
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4]).toMatchObject({
    type: "server/configure",
    firmware_daily: true,
  });
  expect(requests[4]).not.toHaveProperty("interfaces");
  expect(requests[4]).not.toHaveProperty("firmware_folder");
  await respond(page, requests[4], { ...settings, firmware_daily: true });
  await onlineButton.click();
  await expect(
    online.getByLabel("Check automatically once daily"),
  ).toBeChecked();
  await online.getByRole("button", { name: "Close", exact: true }).click();
  await parent.getByRole("button", { name: "Close", exact: true }).click();
  await expect(parent).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Server settings", exact: true }),
  ).toBeFocused();
});

test("clearing cached data requires confirmation and reports success", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await page.getByRole("button", { name: "Server settings" }).click();
  await expect.poll(() => requests.length).toBe(1);
  await respond(page, requests[0], {
    selected: null,
    interfaces: [],
    acap_folder: null,
  });
  await page
    .getByRole("dialog", { name: "Server settings", exact: true })
    .getByRole("button", { name: "Saved device-view data" })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Saved device-view data",
    exact: true,
  });

  await dialog.getByRole("button", { name: "Clear cached data" }).click();
  await expect(dialog.getByRole("status")).toContainText(
    "This cannot be undone",
  );
  await dialog.getByRole("button", { name: "Keep cached data" }).click();
  expect(requests).toHaveLength(1);

  await dialog.getByRole("button", { name: "Clear cached data" }).click();
  await dialog
    .getByRole("button", { name: "Confirm clear cached data" })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({
    type: "server/cache-clear",
    confirmed: true,
  });
  await respond(page, requests[1], null);
  await expect(dialog.getByRole("status")).toContainText(
    "Saved device-view data has been cleared.",
  );
  await expect(dialog).toBeVisible();

  await dialog.getByRole("button", { name: "Clear cached data" }).click();
  await dialog
    .getByRole("button", { name: "Confirm clear cached data" })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], null, {
    message: "Cannot clear device view cache.",
  });
  await expect(dialog.getByRole("alert")).toContainText(
    "Cannot clear device view cache.",
  );
  await expect(
    dialog.getByRole("button", { name: "Confirm clear cached data" }),
  ).toBeVisible();
});

test("clearing cached data refreshes another tab's active device view", async ({
  page,
}) => {
  const secondPage = await page.context().newPage();
  const first = await openApp(page);
  const second = await openApp(secondPage);

  await secondPage
    .getByRole("button", { name: "Camera A", exact: false })
    .click();
  await expect
    .poll(
      () =>
        second.requests.filter((request) => request.type === "device/health")
          .length,
    )
    .toBe(1);
  const initialHealth = second.requests.find(
    (request) => request.type === "device/health",
  );
  await respond(secondPage, initialHealth, health("Initial"));
  const deviceDialog = secondPage.getByRole("dialog", { name: "Camera A" });
  await expect(secondPage.getByText("Initial", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Server settings" }).click();
  await expect
    .poll(
      () =>
        first.requests.filter((request) => request.type === "server/settings")
          .length,
    )
    .toBe(1);
  const settingsRequest = first.requests.find(
    (request) => request.type === "server/settings",
  );
  await respond(page, settingsRequest, {
    selected: null,
    interfaces: [],
    acap_folder: null,
  });
  await page
    .getByRole("dialog", { name: "Server settings", exact: true })
    .getByRole("button", { name: "Saved device-view data" })
    .click();
  const settingsDialog = page.getByRole("dialog", {
    name: "Saved device-view data",
    exact: true,
  });
  await settingsDialog
    .getByRole("button", { name: "Clear cached data" })
    .click();
  await settingsDialog
    .getByRole("button", { name: "Confirm clear cached data" })
    .click();
  await expect
    .poll(
      () =>
        first.requests.filter(
          (request) => request.type === "server/cache-clear",
        ).length,
    )
    .toBe(1);
  const clearRequest = first.requests.find(
    (request) => request.type === "server/cache-clear",
  );
  await respond(page, clearRequest, null);

  await expect
    .poll(
      () =>
        second.requests.filter((request) => request.type === "device/health")
          .length,
    )
    .toBe(2);
  const refreshedHealth = second.requests
    .filter((request) => request.type === "device/health")
    .at(-1);
  await respond(secondPage, refreshedHealth, health("Updated elsewhere"));
  await expect(
    secondPage.getByText("Updated elsewhere", { exact: true }),
  ).toBeVisible();
  await expect(deviceDialog).toBeVisible();
  await secondPage.close();
});

test("a device restart refreshes another tab without repeating the write", async ({
  page,
}) => {
  const secondPage = await page.context().newPage();
  const first = await openApp(page);
  const second = await openApp(secondPage);

  await select(secondPage, "A", second.requests, 1);
  await respond(secondPage, second.requests[0], health("Initial"));
  await select(page, "A", first.requests, 1);
  await respond(page, first.requests[0], health("Initial"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => first.requests.length).toBe(2);
  await respond(page, first.requests[1], []);
  await dialog.getByRole("button", { name: "Restart device" }).click();
  await dialog.getByRole("button", { name: "Confirm restart" }).click();
  await expect.poll(() => first.requests.length).toBe(3);
  expect(first.requests[2]).toMatchObject({
    type: "device/restart",
    confirmed: true,
  });
  await respond(page, first.requests[2], null);

  await expect.poll(() => second.requests.length).toBe(2);
  expect(second.requests[1].type).toBe("device/health");
  await respond(secondPage, second.requests[1], health("After restart"));
  await expect(
    secondPage.getByText("After restart", { exact: true }),
  ).toBeVisible();
  await expect(secondPage.getByRole("dialog")).toBeVisible();
  await secondPage.close();
});

test("server settings save the ACAP folder and show catalog metadata", async ({
  page,
}) => {
  const catalog = {
    folder: "/srv/acaps",
    error: "",
    errors: [{ filename: "bad.eap", message: "Invalid package." }],
    packages: [
      {
        filename: "example.eap",
        name: "example",
        friendly_name: "Example",
        version: "2.0.0",
        architecture: "armv7hf",
        vendor: "Vendor",
        vendor_id: "123",
        sdk: "3.0",
        size: 1024,
        os_ranges: [["12.10", "13"]],
        signature: "present_unverified",
      },
    ],
  };
  const { requests } = await openApp(
    page,
    devices,
    () => true,
    false,
    "armv7hf",
    false,
    catalog,
  );
  await page.getByRole("button", { name: "Server settings" }).click();
  await expect.poll(() => requests.length).toBe(1);
  await respond(page, requests[0], {
    selected: null,
    interfaces: [],
    acap_folder: "/srv/acaps",
  });
  await page
    .getByRole("dialog", { name: "Server settings", exact: true })
    .getByRole("button", { name: "ACAP packages" })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "ACAP packages",
    exact: true,
  });
  await expect(
    dialog
      .locator("p")
      .filter({ hasText: /signature\s+present, not verified/ }),
  ).toBeVisible();
  await expect(
    dialog.locator("p").filter({ hasText: "vendor ID 123" }),
  ).toContainText("SDK 3.0");
  await expect(
    dialog.locator("p").filter({ hasText: "vendor ID 123" }),
  ).toContainText("size 1024 bytes");
  await expect(dialog.getByRole("alert")).toContainText("bad.eap");
  await dialog.getByLabel("Server folder").fill("/srv/other");
  await dialog.getByRole("button", { name: "Save settings" }).click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({
    type: "server/configure",
    acap_folder: "/srv/other",
  });
  expect(requests[1]).not.toHaveProperty("interfaces");
  await respond(page, requests[1], { selected: null, interfaces: [] });
});

test("server settings configure and scan the firmware folder", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await page.getByRole("button", { name: "Server settings" }).click();
  await expect.poll(() => requests.length).toBe(1);
  await respond(page, requests[0], {
    selected: null,
    interfaces: [],
    acap_folder: "/acaps",
    firmware_folder: null,
  });
  await page
    .getByRole("dialog", { name: "Server settings", exact: true })
    .getByRole("button", { name: "Firmware images" })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Firmware images",
    exact: true,
  });
  await dialog.getByLabel("Server folder").fill("/firmware");
  await dialog.getByRole("button", { name: "Save settings" }).click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({
    type: "server/configure",
    firmware_folder: "/firmware",
  });
  expect(requests[1]).not.toHaveProperty("acap_folder");
  await respond(page, requests[1], {
    selected: null,
    interfaces: [],
    acap_folder: "/acaps",
    firmware_folder: "/firmware",
  });
  await page
    .getByRole("dialog", { name: "Server settings", exact: true })
    .getByRole("button", { name: "Firmware images" })
    .click();
  await expect(dialog.getByText("Catalog for /firmware")).toBeVisible();
  await dialog.getByRole("button", { name: "Scan firmware folder" }).click();
});

test("browse server folders and save the selected path", async ({ page }) => {
  const { requests } = await openApp(page);
  await page.getByRole("button", { name: "Server settings" }).click();
  await expect.poll(() => requests.length).toBe(1);
  await respond(page, requests[0], {
    selected: null,
    interfaces: [],
    acap_folder: null,
  });
  await page
    .getByRole("dialog", { name: "Server settings", exact: true })
    .getByRole("button", { name: "ACAP packages" })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "ACAP packages",
    exact: true,
  });
  await dialog.getByRole("button", { name: "Browse folders" }).click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({
    type: "server/browse-folders",
    path: null,
  });
  await respond(page, requests[1], {
    path: "/home/user",
    parent: "/home",
    directories: [
      { name: "Zulu", path: "/home/user/Zulu" },
      { name: "ACAPs", path: "/home/user/ACAPs" },
      { name: "beta", path: "/home/user/beta" },
    ],
  });
  const browser = dialog.getByRole("region", { name: "Browse server folders" });
  await expect(browser.locator(".folder-list axis-button")).toHaveText([
    "Open ACAPs",
    "Open beta",
    "Open Zulu",
  ]);
  await expect(browser.locator(".folder-list")).toHaveCSS(
    "overflow-y",
    "visible",
  );
  await browser.getByRole("button", { name: "Open ACAPs" }).click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ path: "/home/user/ACAPs" });
  await respond(page, requests[2], {
    path: "/home/user/ACAPs",
    parent: "/home/user",
    directories: [],
  });
  await expect(browser).toContainText("Current folder: /home/user/ACAPs");
  await expect(browser).toContainText("No subfolders.");
  await browser.getByRole("button", { name: "Parent folder" }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({ path: "/home/user" });
  await respond(page, requests[3], undefined, {
    message: "Cannot browse this folder; check its path and permissions.",
  });
  await expect(browser.getByRole("alert")).toContainText("Cannot browse");
  await browser.getByRole("button", { name: "Select this folder" }).click();
  await expect(dialog.getByLabel("Server folder")).toHaveValue(
    "/home/user/ACAPs",
  );
  await dialog.getByRole("button", { name: "Save settings" }).click();
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4]).toMatchObject({
    type: "server/configure",
    acap_folder: "/home/user/ACAPs",
  });
  await respond(page, requests[4], { selected: null, interfaces: [] });
});

test("cancelling folder browsing ignores an obsolete response", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await page.getByRole("button", { name: "Server settings" }).click();
  await expect.poll(() => requests.length).toBe(1);
  await respond(page, requests[0], {
    selected: null,
    interfaces: [],
    acap_folder: null,
  });
  await page
    .getByRole("dialog", { name: "Server settings", exact: true })
    .getByRole("button", { name: "ACAP packages" })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "ACAP packages",
    exact: true,
  });
  await dialog.getByRole("button", { name: "Browse folders" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await expect(
    dialog.getByRole("button", { name: "Save settings" }),
  ).toBeDisabled();
  await dialog.getByRole("button", { name: "Cancel browsing" }).click();
  await dialog.getByRole("button", { name: "Browse folders" }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    path: "/new",
    parent: "/",
    directories: [],
  });
  await respond(page, requests[1], {
    path: "/old",
    parent: "/",
    directories: [],
  });
  const browser = dialog.getByRole("region", { name: "Browse server folders" });
  await expect(browser).toContainText("Current folder: /new");
  await browser.getByRole("button", { name: "Cancel browsing" }).click();
  await expect(dialog.getByLabel("Server folder")).toHaveValue("");
});

test("application overview only flags warning-free upgrades and opens details", async ({
  page,
}) => {
  const candidates = [
    { package: { version: "2.0.0" }, warnings: [], downgrade: false },
    {
      package: { version: "3.0.0" },
      warnings: ["Vendor differs."],
      downgrade: false,
    },
    {
      package: { version: "0.5.0" },
      warnings: ["This is a downgrade."],
      downgrade: true,
    },
  ];
  const { requests } = await openApp(
    page,
    devices,
    undefined,
    false,
    undefined,
    false,
    {
      folder: "/catalog",
      packages: [candidates[0].package],
      errors: [],
      error: "",
    },
    ["trusted", "warning", "downgrade"].map((name, index) => ({
      name,
      version: "1.0.0",
      status: "Stopped",
      candidates: [candidates[index]],
    })),
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const overview = page.getByRole("dialog");
  await overview
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(
    page,
    requests[1],
    ["trusted", "warning", "downgrade"].map((name) => ({
      name,
      nice_name: name,
      version: "1.0.0",
      status: "Stopped",
      vendor: "Vendor",
      license_status: "Valid",
      signature_status: "Signed",
    })),
  );
  const rows = overview.getByRole("list", { name: "Applications" });
  await expect(rows.locator(".application-info > span:first-child")).toHaveText(
    ["downgrade", "trusted", "warning"],
  );
  const trusted = rows.getByRole("button", { name: /^trusted/ });
  await expect(trusted).toHaveAccessibleName(/Update available: 2\.0\.0/);
  await expect(trusted).toHaveAccessibleName(/Signature: Signed/);
  await expect(
    rows.getByRole("button", { name: /^warning/ }),
  ).not.toHaveAccessibleName(/Update available/);
  await expect(
    rows.getByRole("button", { name: /^downgrade/ }),
  ).not.toHaveAccessibleName(/Update available/);
  await expect(overview.getByRole("button", { name: "Start" })).toHaveCount(0);
  await trusted.click();
  const details = page.getByRole("dialog", { name: "trusted" });
  await expect(
    details.getByRole("definition").filter({ hasText: "Vendor" }),
  ).toBeVisible();
  await expect(details.getByRole("button", { name: "Start" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(details).toBeHidden();
  await expect(trusted).toBeFocused();
});

for (const catalogFailed of [false, true]) {
  test(`application update checks are on demand after catalog ${catalogFailed ? "failure" : "success"}`, async ({
    page,
  }) => {
    await page.clock.install();
    const catalog = {
      folder: "/srv/acaps",
      packages: [{ name: "example" }],
      errors: [],
      error: catalogFailed ? "Catalog unavailable." : "",
    };
    const { requests, catalogRequests, updateRequests } = await openApp(
      page,
      devices,
      undefined,
      false,
      undefined,
      false,
      catalog,
    );
    await select(page, "A", requests, 1);
    await respond(page, requests[0], health("Camera"));
    const dialog = page.getByRole("dialog", { name: "Camera A" });
    const applications = dialog.getByRole("button", {
      name: "Applications",
      exact: true,
    });
    await applications.click();
    await expect.poll(() => requests.length).toBe(2);
    await respond(page, requests[1], []);
    await expect.poll(() => catalogRequests.length).toBe(1);
    if (catalogFailed)
      await expect(dialog.getByRole("alert")).toContainText(
        "Catalog unavailable.",
      );
    else await expect.poll(() => updateRequests.length).toBe(1);

    await page.clock.fastForward(120_000);
    expect(catalogRequests).toHaveLength(1);
    expect(updateRequests).toHaveLength(catalogFailed ? 0 : 1);

    await applications.click();
    await expect.poll(() => requests.length).toBe(3);
    await respond(page, requests[2], []);
    await expect.poll(() => catalogRequests.length).toBe(2);
    if (!catalogFailed) await expect.poll(() => updateRequests.length).toBe(2);
  });
}

test("Applications keeps cached rows during background refresh and read failures", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const applications = views.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  await applications.click();
  await expect.poll(() => requests.length).toBe(2);
  const app = {
    name: "example",
    nice_name: "Example",
    status: "Running",
    version: "1.0.0",
    vendor: "Vendor",
    license_status: "None",
  };
  await respond(page, requests[1], [app]);
  const status = viewStatus(views, "Applications");
  await expect(status).toHaveAttribute("state", "fresh");
  const lastRefresh = await status.getAttribute("title");
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await applications.click();
  expect(requests).toHaveLength(2);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(status).toHaveAttribute("title", lastRefresh);
  const row = dialog
    .getByRole("list", { name: "Applications" })
    .getByRole("button", { name: /^Example/ });
  await expect(row).toBeVisible();
  await expect(row).toBeEnabled();
  await expect(applications).not.toHaveAttribute("aria-busy", "true");
  await expect(
    dialog.getByText("Application list may be out of date."),
  ).toHaveCount(0);
  await expect(row).toHaveAccessibleName(/Version 1\.0\.0/);
  await row.click();
  const details = page.getByRole("dialog", { name: "Example", exact: true });
  await expect(
    details.getByRole("button", { name: "Stop", exact: true }),
  ).toBeEnabled();
  await page.keyboard.press("Escape");
  await applications.click();
  await expect.poll(() => requests.length).toBe(3);
  await expect(applications).toHaveAttribute("aria-busy", "true");
  await expect(
    views
      .locator("axis-button")
      .filter({ hasText: "Applications" })
      .locator(".busy-outline rect"),
  ).toBeVisible();
  await expect(row).toBeVisible();
  await respond(page, requests[2], [{ ...app, version: "2.0.0" }]);
  await expect(row).toBeEnabled();
  await expect(row).toHaveAccessibleName(/Version 2\.0\.0/);
  await expect(applications).not.toHaveAttribute("aria-busy", "true");
  await expect(
    views
      .locator("axis-button")
      .filter({ hasText: "Applications" })
      .locator(".busy-outline"),
  ).toHaveCount(0);
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await applications.click();
  expect(requests).toHaveLength(3);
  await applications.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], null, { message: "Read failed." });
  await expect(row).toBeVisible();
  await expect(row).toBeDisabled();
  await expect(dialog.getByRole("alert")).toContainText("Read failed.");
  await expect(
    dialog.getByText("Application list may be out of date."),
  ).toBeVisible();
});

test("Applications finishes support, policy, and list reads while another view is open", async ({
  page,
}) => {
  const { requests, supportRequests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    true,
    undefined,
    undefined,
    undefined,
    null,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await expect.poll(() => supportRequests.length).toBe(1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Applications");
  const applications = views.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  await applications.click();
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(applications).toHaveAttribute("aria-busy", "true");
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await expect(
    views
      .locator("axis-button")
      .filter({ hasText: "Applications" })
      .locator(".busy-outline rect"),
  ).toBeVisible();
  await respond(page, supportRequests[0], { apis: null, supported: true });
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [{ name: "example", nice_name: "Example" }]);
  await expect(status).toHaveAttribute("state", "fetching");
  await respond(page, requests[1], false);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(applications).not.toHaveAttribute("aria-busy", "true");
  const title = await status.getAttribute("title");
  await applications.click();
  expect(requests).toHaveLength(3);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(status).toHaveAttribute("title", title);
  await expect(dialog.getByRole("button", { name: /^Example/ })).toBeVisible();
});

test("Applications retains failed reads and retry controls across navigation", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const applications = views.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  await applications.click();
  await expect.poll(() => requests.length).toBe(2);
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await respond(page, requests[1], undefined, { message: "List unavailable." });
  await applications.click();
  expect(requests).toHaveLength(2);
  await expect(dialog.getByRole("alert")).toContainText("List unavailable.");
  await expect(
    dialog.getByRole("button", { name: "Refresh applications" }),
  ).toBeEnabled();
});

test("inactive Applications survives reconnect without refreshing until requested", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Applications");
  const applications = views.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  await applications.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "example", nice_name: "Example" }]);
  await expect(status).toHaveAttribute("state", "fresh");
  const title = await status.getAttribute("title");
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  sockets[0].close({ code: 1001 });
  await expect(status).toHaveAttribute("state", "cached");
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], health("Camera"));
  await applications.click();
  expect(requests).toHaveLength(3);
  await expect(status).toHaveAttribute("state", "cached");
  await expect(status).toHaveAttribute("title", title);
  const row = dialog.getByRole("button", { name: /^Example/ });
  await expect(row).toBeVisible();
  await expect(row).toBeDisabled();
  await applications.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [{ name: "example", nice_name: "Example" }]);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(row).toBeEnabled();
});

test("reconnect refresh completes after leaving Applications during support discovery", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, supportRequests, sockets, tokens } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    false,
    undefined,
    undefined,
    undefined,
    null,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await expect.poll(() => supportRequests.length).toBe(1);
  await respond(page, supportRequests[0], { apis: null, supported: true });
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Applications");
  const applications = views.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  await applications.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  await expect(status).toHaveAttribute("state", "fresh");
  sockets[0].close({ code: 1001 });
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => supportRequests.length).toBe(2);
  await expect(status).toHaveAttribute("state", "fetching");
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await respond(page, supportRequests[1], { apis: null, supported: true });
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], []);
  await expect(status).toHaveAttribute("state", "fresh");
  await applications.click();
  expect(requests).toHaveLength(3);
  await expect(dialog.getByText("No applications installed.")).toBeVisible();
});

test("firmware change rejects a pending Applications read", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Applications");
  const applications = views.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  const healthButton = views.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  await applications.click();
  await expect.poll(() => requests.length).toBe(2);
  await healthButton.click();
  await healthButton.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    ...health("Camera"),
    firmware_version: "2",
  });
  await expect(status).toHaveAttribute("state", "unavailable");
  await respond(page, requests[1], [{ name: "old", nice_name: "Old" }]);
  await expect(status).toHaveAttribute("state", "unavailable");
  await applications.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [{ name: "new", nice_name: "New" }]);
  await expect(dialog.getByRole("button", { name: /^New/ })).toBeVisible();
  await expect(dialog.getByRole("button", { name: /^Old/ })).toHaveCount(0);
});

test("Applications invalidates cached data if firmware changes after reconnect", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Applications");
  const applications = views.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  await applications.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "old", nice_name: "Old" }]);
  await expect(status).toHaveAttribute("state", "fresh");
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  sockets[0].close({ code: 1001 });
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    ...health("Camera"),
    firmware_version: "2",
  });
  await expect(status).toHaveAttribute("state", "unavailable");
  await applications.click();
  await expect.poll(() => requests.length).toBe(4);
  await expect(dialog.getByRole("button", { name: /^Old/ })).toHaveCount(0);
  await respond(page, requests[3], []);
  await expect(status).toHaveAttribute("state", "fresh");
});

test("application update checks complete after navigating away", async ({
  page,
}) => {
  const catalog = {
    folder: "/catalog",
    packages: [{ name: "example", version: "2", filename: "example.eap" }],
    errors: [],
    error: "",
  };
  const { requests, updateRequests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    false,
    catalog,
    undefined,
    undefined,
    undefined,
    true,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Applications");
  const applications = views.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  await applications.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  await expect.poll(() => updateRequests.length).toBe(1);
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await expect(status).toHaveAttribute("state", "fetching");
  await respond(page, updateRequests[0], []);
  await expect(status).toHaveAttribute("state", "fresh");
  await applications.click();
  expect(requests).toHaveLength(2);
  expect(updateRequests).toHaveLength(1);
  await expect(dialog.getByText("No applications installed.")).toBeVisible();
});

test("application details require fresh support and state after reconnect", async ({
  page,
}) => {
  const { requests, supportRequests, sockets } = await openApp(
    page,
    devices,
    undefined,
    false,
    undefined,
    false,
    undefined,
    undefined,
    undefined,
    null,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await expect.poll(() => supportRequests.length).toBe(1);
  await respond(page, supportRequests[0], { apis: null, supported: true });
  const overview = page.getByRole("dialog");
  await overview
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  const app = {
    name: "example",
    nice_name: "Example",
    version: "1",
    status: "Stopped",
    license_status: "None",
  };
  await respond(page, requests[1], [app]);
  await overview.getByRole("button", { name: /^Example/ }).click();
  const details = page.getByRole("dialog", { name: "Example" });
  await expect(details.getByRole("button", { name: "Start" })).toBeEnabled();
  sockets[0].close({ code: 1001 });
  await expect.poll(() => sockets.length).toBe(2);
  await expect.poll(() => supportRequests.length).toBe(2);
  await expect(details.getByRole("button", { name: "Start" })).toBeDisabled();
  await expect(
    details.getByRole("button", { name: "Confirm start" }),
  ).toHaveCount(0);
  await respond(page, supportRequests[1], { apis: null, supported: true });
  await expect.poll(() => requests.length).toBe(3);
  await expect(details.getByRole("button", { name: "Start" })).toBeDisabled();
  await respond(page, requests[2], [{ ...app, status: "Running" }]);
  await expect(details.getByRole("button", { name: "Stop" })).toBeEnabled();
});

test("catalog updates require confirmation and send the reviewed package", async ({
  page,
}) => {
  const packageFile = {
    filename: "example.eap",
    name: "example",
    digest: "a".repeat(64),
    version: "2.0.0",
    signature: "present_unverified",
  };
  const catalog = {
    folder: "/srv/acaps",
    packages: [packageFile],
    errors: [],
    error: "",
  };
  const updates = [
    {
      name: "example",
      version: "1.0.0",
      status: "Running",
      candidates: [
        {
          package: packageFile,
          warnings: [],
          findings: [
            {
              kind: "not_checked",
              message:
                "The installed application's vendor ID is unavailable; the device may reject the upgrade even if vendor names match.",
            },
            {
              kind: "not_checked",
              message:
                "Package signature is present but has not been verified locally.",
            },
          ],
          downgrade: false,
        },
      ],
    },
  ];
  const { requests } = await openApp(
    page,
    devices,
    () => true,
    false,
    "armv7hf",
    false,
    catalog,
    updates,
  );
  let write = null;
  await page.route("http://axis.test/api/application-update", async (route) => {
    write = route.request().postDataJSON();
    await route.fulfill({ json: { result: null } });
  });
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [
    {
      name: "example",
      nice_name: "Example",
      status: "Running",
      version: "1.0.0",
      vendor: "Vendor",
      license_status: "None",
      configuration_page: null,
    },
  ]);
  await expect(
    dialog.getByRole("button", { name: "Update to 2.0.0" }),
  ).toHaveCount(0);
  await expect(
    dialog.getByRole("button", { name: /^Example/ }),
  ).toHaveAccessibleName(/Update candidate: 2\.0\.0 — verification incomplete/);
  await dialog.getByRole("button", { name: /^Example/ }).click();
  const applicationDetail = page.getByRole("dialog", {
    name: "Example",
    exact: true,
  });
  const deviceContent = page.locator(
    'dialog[aria-labelledby="device-dialog-title"] > .dialog-content',
  );
  await expect(deviceContent).toHaveCSS("overflow-y", "hidden");
  await expect(applicationDetail.locator(".dialog-content")).toHaveCSS(
    "overflow-y",
    "auto",
  );
  await page
    .getByRole("dialog", { name: "Example" })
    .getByRole("button", { name: "View versions (1)" })
    .click();
  const versions = page.getByRole("dialog", {
    name: "Application versions: Example",
  });
  await expect(applicationDetail.locator(".dialog-content")).toHaveCSS(
    "overflow-y",
    "hidden",
  );
  await expect(versions.locator(".dialog-content")).toHaveCSS(
    "overflow-y",
    "auto",
  );
  await expect(
    versions.getByText(
      "Not checked: The installed application's vendor ID is unavailable; the device may reject the upgrade even if vendor names match.",
    ),
  ).toHaveCount(0);
  await expect(
    versions.getByText(
      "Not checked: Package signature is present but has not been verified locally.",
    ),
  ).toHaveCount(0);
  await versions.getByRole("button", { name: /^Version 2\.0\.0 / }).click();
  await expect(
    versions.getByText("Server catalog", { exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(versions).toBeVisible();
  await expect(
    versions.getByRole("button", { name: /^Version 2\.0\.0 / }),
  ).toBeFocused();
  await versions.getByRole("button", { name: /^Version 2\.0\.0 / }).click();
  await expect(
    versions.getByText(
      "Not checked: Package signature is present but has not been verified locally.",
    ),
  ).toBeVisible();
  await expect(
    versions.locator("p").filter({ hasText: /remove\s+both\s+versions/ }),
  ).toBeVisible();
  expect(write).toBeNull();
  await versions.getByRole("button", { name: "Confirm update" }).click();
  await expect
    .poll(() => write)
    .toMatchObject({
      device: "A",
      filename: "example.eap",
      digest: "a".repeat(64),
      version: "1.0.0",
      status: "Running",
      confirmed: true,
      warnings: [],
    });
  await expect.poll(() => requests.length).toBe(4);
  await expect(
    page
      .getByRole("dialog", { name: "Camera A" })
      .getByText(/outcome not yet verified/),
  ).toBeVisible();
  await respond(page, requests[3], [
    {
      name: "example",
      nice_name: "Example",
      version: "2.0.0",
      status: "Running",
      vendor: "Vendor",
      license_status: "None",
    },
  ]);
  await expect(
    page
      .getByRole("dialog", { name: "Camera A" })
      .getByText("Updated Example 2.0.0 — Running."),
  ).toBeVisible();
});

for (const state of [
  "installed",
  "missing",
  "other error",
  "changed",
  "replacement failed",
]) {
  test(`failed upgrade retains the app and offers safe recovery: ${state}`, async ({
    page,
  }) => {
    const app = {
      name: "example",
      nice_name: "Example",
      status: "Running",
      version: "1.0.0",
      vendor: "Vendor",
      license_status: "None",
    };
    const packageFile = {
      filename: "example.eap",
      digest: "a".repeat(64),
      version: "2.0.0",
      signature: "present_unverified",
    };
    const candidate = {
      package: packageFile,
      warnings: [],
      findings: [],
      downgrade: false,
      replacement: {
        warnings: ["Installation warning."],
        findings: [{ kind: "review", message: "Installation warning." }],
      },
    };
    const { requests } = await openApp(
      page,
      devices,
      undefined,
      false,
      undefined,
      false,
      { folder: "/catalog", packages: [packageFile], errors: [], error: "" },
      [
        {
          name: app.name,
          version: app.version,
          status: app.status,
          candidates: [candidate],
        },
      ],
    );
    await page.route("http://axis.test/api/application-update", (route) =>
      route.fulfill({
        status: 400,
        json: {
          error: {
            message: "Upgrade failed.",
            device_code: state === "other error" ? 5 : 27,
            outcome_unknown: true,
          },
        },
      }),
    );
    let replacement = null;
    await page.route("http://axis.test/api/application-replace", (route) => {
      replacement = route.request().postDataJSON();
      return state === "replacement failed"
        ? route.fulfill({
            status: 400,
            json: {
              error: {
                message: "Removal was accepted, but installation failed.",
                outcome_unknown: true,
              },
            },
          })
        : route.fulfill({ json: { result: null } });
    });
    await select(page, "A", requests, 1);
    await respond(page, requests[0], health("Camera"));
    const overview = page.getByRole("dialog");
    await overview
      .getByRole("button", { name: "Applications", exact: true })
      .click();
    await expect.poll(() => requests.length).toBe(2);
    await respond(page, requests[1], [app]);
    await overview.getByRole("button", { name: /^Example/ }).click();
    await page
      .getByRole("dialog", { name: "Example" })
      .getByRole("button", { name: "View versions (1)" })
      .click();
    const versions = page.getByRole("dialog", {
      name: "Application versions: Example",
    });
    await versions.getByRole("button", { name: /^Version 2\.0\.0 / }).click();
    await versions.getByRole("button", { name: "Confirm update" }).click();
    await expect(versions.getByRole("alert")).toContainText("Upgrade failed.");
    await expect.poll(() => requests.length).toBe(3);
    await expect(overview.locator(".button-list")).toContainText("Example");

    if (state === "installed") {
      await respond(page, requests[2], null, { message: "Read failed." });
      await expect(
        versions.getByText(
          "Could not check installed applications: Read failed.",
        ),
      ).toBeVisible();
      await expect(
        versions.getByRole("button", { name: "Remove and install" }),
      ).toHaveCount(0);
      await versions
        .getByRole("button", { name: "Check applications" })
        .click();
      await expect.poll(() => requests.length).toBe(4);
      await respond(page, requests[3], [app]);
    } else {
      await respond(
        page,
        requests[2],
        state === "missing"
          ? []
          : [state === "changed" ? { ...app, status: "Stopped" } : app],
      );
    }

    if (state === "other error" || state === "changed") {
      if (state === "changed")
        await expect(
          versions.getByText(/The application changed/),
        ).toBeVisible();
      await expect(
        versions.getByRole("button", { name: "Remove and install" }),
      ).toHaveCount(0);
      await expect(
        versions.getByRole("button", { name: "Install", exact: true }),
      ).toHaveCount(0);
      return;
    }
    const remove = state !== "missing";
    await versions
      .getByRole("button", {
        name: remove ? "Remove and install" : "Install",
        exact: true,
      })
      .click();
    if (remove)
      await expect(
        versions.getByText(
          /Removal deletes the application's data and settings/,
        ),
      ).toBeVisible();
    await expect(
      versions.getByText("Review: Installation warning."),
    ).toBeVisible();
    expect(replacement).toBeNull();
    await versions
      .getByRole("button", {
        name: remove ? "Confirm remove and install" : "Confirm install",
      })
      .click();
    await expect
      .poll(() => replacement)
      .toMatchObject({
        filename: "example.eap",
        digest: "a".repeat(64),
        remove,
        confirmed: true,
        install_warnings: ["Installation warning."],
      });
    const refreshIndex = state === "installed" ? 4 : 3;
    await expect.poll(() => requests.length).toBe(refreshIndex + 1);
    if (state === "replacement failed") {
      await respond(page, requests[refreshIndex], []);
      await expect(versions.getByRole("alert")).toContainText(
        "Removal was accepted, but installation failed.",
      );
      await expect(
        versions.getByRole("button", { name: "Install", exact: true }),
      ).toBeVisible();
      return;
    }
    await respond(page, requests[refreshIndex], [
      { ...app, version: "2.0.0", status: "Stopped" },
    ]);
  });
}

test("sorts shuffled update versions and confirms warnings and downgrades", async ({
  page,
}) => {
  const candidates = [
    ...["6.0.0", "9.0.0", "5.0.0", "8.0.0", "7.0.0"].map((version) => ({
      package: {
        filename: `${version}.eap`,
        digest: "a".repeat(64),
        version,
        signature: "present_unverified",
      },
      warnings: [],
      downgrade: false,
    })),
    {
      package: {
        filename: "uncertain.eap",
        digest: "b".repeat(64),
        version: "4.0.0",
        signature: "unknown",
      },
      warnings: [
        "Vendor differs from the installed application.",
        "Package signature format is unknown.",
        "The package's declared OS range excludes this device.",
      ],
      findings: [
        {
          kind: "review",
          message: "Vendor differs from the installed application.",
        },
        { kind: "unknown", message: "Package signature format is unknown." },
        {
          kind: "incompatible",
          message: "The package's declared OS range excludes this device.",
        },
      ],
      downgrade: false,
    },
    {
      package: {
        filename: "old.eap",
        digest: "c".repeat(64),
        version: "1.0.0",
        signature: "present_unverified",
      },
      warnings: ["This is a downgrade."],
      downgrade: true,
    },
  ];
  const { requests } = await openApp(
    page,
    devices,
    () => true,
    false,
    "armv7hf",
    false,
    {
      folder: "/srv/acaps",
      packages: [candidates[0].package],
      errors: [],
      error: "",
    },
    [{ name: "example", version: "2.0.0", status: "Stopped", candidates }],
  );
  let write = null;
  await page.route("http://axis.test/api/application-update", async (route) => {
    write = route.request().postDataJSON();
    await route.fulfill({ json: { result: null } });
  });
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [
    {
      name: "example",
      nice_name: "Example",
      status: "Stopped",
      version: "2.0.0",
      vendor: "Vendor",
      license_status: "None",
      configuration_page: null,
    },
  ]);
  await dialog.getByRole("button", { name: /^Example/ }).click();
  await page
    .getByRole("dialog", { name: "Example" })
    .getByRole("button", { name: "View versions (7)" })
    .click();
  const versions = page.getByRole("dialog", {
    name: "Application versions: Example",
  });
  await expect(
    versions.getByRole("button", { name: /^Version 9\.0\.0 / }),
  ).toBeVisible();
  await expect(
    versions.getByRole("button", { name: /^Version 5\.0\.0 / }),
  ).toBeVisible();
  await expect(versions.getByRole("button", { name: /^Version / })).toHaveCount(
    5,
  );
  await expect(
    versions
      .getByRole("list", { name: "Package versions" })
      .locator(".application-info > span:first-child"),
  ).toHaveText([
    "Version 9.0.0",
    "Version 8.0.0",
    "Version 7.0.0",
    "Version 6.0.0",
    "Version 5.0.0",
  ]);
  await expect(
    versions.getByRole("button", { name: /^Version 4\.0\.0 / }),
  ).toHaveCount(0);
  await versions.getByRole("button", { name: "Show 2 more versions" }).click();
  await expect(
    versions.getByRole("button", { name: /^Version 4\.0\.0 / }),
  ).toHaveAccessibleName(/Declared incompatibility Verification incomplete/);
  await expect(
    versions.getByRole("button", { name: /^Version 1\.0\.0 / }),
  ).toHaveAccessibleName(/Downgrade/);
  await expect(
    versions
      .getByRole("list", { name: "Package versions" })
      .locator(".application-info > span:first-child"),
  ).toHaveText([
    "Version 9.0.0",
    "Version 8.0.0",
    "Version 7.0.0",
    "Version 6.0.0",
    "Version 5.0.0",
    "Version 4.0.0",
    "Version 1.0.0",
  ]);
  await expect(
    versions.getByText(
      "Review: Vendor differs from the installed application.",
    ),
  ).toHaveCount(0);
  await expect(
    versions.getByText("Unknown: Package signature format is unknown."),
  ).toHaveCount(0);
  await expect(
    versions.getByText(
      "Incompatible: The package's declared OS range excludes this device.",
    ),
  ).toHaveCount(0);
  await versions.getByRole("button", { name: /^Version 4\.0\.0 / }).click();
  await expect(
    versions.getByText(
      "Review: Vendor differs from the installed application.",
    ),
  ).toBeVisible();
  await expect(
    versions.getByText("Confirming acknowledges these findings;", {
      exact: false,
    }),
  ).toBeVisible();
  expect(write).toBeNull();
  await versions.getByRole("button", { name: "Back to versions" }).click();
  await expect(
    versions.getByRole("button", { name: /^Version 4\.0\.0 / }),
  ).toBeFocused();
  await versions.getByRole("button", { name: /^Version 1\.0\.0 / }).click();
  await expect(
    versions.getByText("Review: This is a downgrade."),
  ).toBeVisible();
  await versions.getByRole("button", { name: "Confirm downgrade" }).click();
  await expect
    .poll(() => write)
    .toMatchObject({
      filename: "old.eap",
      status: "Stopped",
      confirmed: true,
      warnings: ["This is a downgrade."],
    });
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], []);
});

test("installs a reviewed new application from the server catalog", async ({
  page,
}) => {
  const candidates = Array.from({ length: 6 }, (_, index) => ({
    package: {
      filename: `new${index}.eap`,
      name: `new${index}`,
      friendly_name: `New ${index}`,
      version: "1.0.0",
      digest: "a".repeat(64),
      signature: "present_unverified",
      vendor: "Vendor",
      os_ranges: [["12", "13"]],
    },
    warnings: index === 5 ? ["AXIS OS compatibility is unknown."] : [],
    findings: [
      {
        kind: "not_checked",
        message: "Package vendor identity has not been verified.",
      },
      ...(index === 5
        ? [{ kind: "unknown", message: "AXIS OS compatibility is unknown." }]
        : []),
    ],
    downgrade: false,
  }));
  for (const version of ["2.0.0", "3.0.0", "4.0.0", "5.0.0", "6.0.0"]) {
    candidates.push({
      ...candidates[0],
      package: {
        ...candidates[0].package,
        version,
        filename: `new0-${version}.eap`,
      },
    });
  }
  const { requests } = await openApp(
    page,
    devices,
    () => true,
    false,
    "armv7hf",
    false,
    {
      folder: "/srv/acaps",
      packages: candidates.map((item) => item.package),
      errors: [],
      error: "",
    },
    [],
    candidates.toReversed(),
  );
  let write = null;
  await page.route(
    "http://axis.test/api/application-catalog-install",
    async (route) => {
      write = route.request().postDataJSON();
      await route.fulfill({ json: { result: null } });
    },
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], []);
  await dialog.getByRole("button", { name: "Install application" }).click();
  const install = page.getByRole("dialog", { name: "Install application" });
  const suggestions = install.getByRole("list", {
    name: "Suggested applications",
  });
  await expect(suggestions.getByRole("listitem")).toHaveCount(5);
  await expect(
    suggestions.locator(".application-info > span:first-child"),
  ).toHaveText([
    "New 0 (new0)",
    "New 1 (new1)",
    "New 2 (new2)",
    "New 3 (new3)",
    "New 4 (new4)",
  ]);
  await expect(install.getByText("Supported SDKs: acap4-native")).toBeHidden();
  await install.getByText("Device requirements", { exact: true }).click();
  await expect(install.getByText("Supported SDKs: acap4-native")).toBeVisible();
  await install.getByText("Device requirements", { exact: true }).click();
  await expect(install.getByRole("button", { name: /^Select / })).toHaveCount(
    0,
  );
  const first = suggestions
    .getByRole("listitem")
    .filter({ hasText: "New 0 (new0)" });
  const firstRow = first.getByRole("button", { name: /^New 0/ });
  await expect(firstRow).toHaveAccessibleName(
    /Vendor — Version 6\.0\.0 — Signature: present, not verified/,
  );
  await expect(firstRow).toHaveAccessibleName(/6 versions available/);
  await expect(firstRow).not.toHaveAccessibleName(/new0\.eap|Review needed/);
  await expect(firstRow).toHaveAttribute("aria-expanded", "false");
  await firstRow.click();
  await expect(firstRow).toHaveAttribute("aria-expanded", "true");
  await expect(first.locator("axis-button").first()).toHaveAttribute(
    "variant",
    "brand",
  );
  await expect(
    first.getByRole("region", { name: "Versions of New 0 (new0)" }),
  ).toContainText("Choose a version of New 0");
  await expect(first.getByRole("button", { name: /^Version / })).toHaveCount(5);
  await expect(
    first.getByRole("button", { name: /^Version 6\.0\.0 / }),
  ).toHaveAccessibleName(/Newest/);
  await expect(
    first
      .getByRole("list", { name: "Package versions" })
      .locator(".application-info > span:first-child"),
  ).toHaveText([
    "Version 6.0.0",
    "Version 5.0.0",
    "Version 4.0.0",
    "Version 3.0.0",
    "Version 2.0.0",
  ]);
  await expect(
    first.getByText(
      "Not checked: Package vendor identity has not been verified.",
    ),
  ).toHaveCount(0);
  await first.getByRole("button", { name: "Show 1 more version" }).click();
  await expect(first.getByRole("button", { name: /^Version / })).toHaveCount(6);
  const versionRow = first.getByRole("button", { name: /^Version 1\.0\.0 / });
  await page.setViewportSize({ width: 900, height: 320 });
  await versionRow.click();
  const detail = page.getByRole("dialog", { name: "New 0 — 1.0.0" });
  await expect(
    detail.getByText("Server catalog", { exact: true }),
  ).toBeVisible();
  await detail.getByText("Technical details", { exact: true }).click();
  await expect(detail.getByText("new0.eap", { exact: true })).toBeVisible();
  const installContent = install.locator(".dialog-content");
  const detailContent = detail.locator(".dialog-content");
  await expect(installContent).toHaveCSS("overflow-y", "hidden");
  await expect(
    page.locator(
      'dialog[aria-labelledby="device-dialog-title"] > .dialog-content',
    ),
  ).toHaveCSS("overflow-y", "hidden");
  await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
  const installScroll = await installContent.evaluate((el) => el.scrollTop);
  await detailContent.hover();
  await page.mouse.wheel(0, 400);
  await expect
    .poll(() => detailContent.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  expect(await installContent.evaluate((el) => el.scrollTop)).toBe(
    installScroll,
  );
  await page.keyboard.press("Escape");
  await expect(detail).toBeHidden();
  await expect(versionRow).toBeFocused();
  await expect(installContent).toHaveCSS("overflow-y", "auto");
  await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
  expect(await installContent.evaluate((el) => el.scrollTop)).toBe(
    installScroll,
  );
  await page.setViewportSize({ width: 1280, height: 720 });
  await versionRow.click();
  await detail.getByRole("button", { name: "Close", exact: true }).click();
  await expect(detail).toBeHidden();
  await expect(versionRow).toBeFocused();
  await versionRow.click();
  await detail.getByRole("button", { name: "Select package" }).click();
  await expect(detail).toBeHidden();
  const selection = install.getByRole("region", {
    name: "Selected application",
  });
  await expect(selection).toBeFocused();
  await expect(install.locator(".installation-drop")).not.toContainText(
    "Selected server package",
  );
  await expect(selection).toContainText("New 0, 1.0.0");
  await selection.getByRole("button", { name: "Change selection" }).click();
  await expect(versionRow).toBeFocused();
  await expect(
    install.getByRole("button", { name: "Confirm installation" }),
  ).toBeDisabled();
  await versionRow.click();
  await detail.getByRole("button", { name: "Select package" }).click();
  await expect(versionRow).toHaveAttribute("aria-pressed", "true");
  await expect(selection.getByRole("status")).toContainText("New 0");
  await expect(selection.getByRole("status")).toContainText("new0.eap");
  await install.locator('input[type="file"]').setInputFiles({
    name: "local.eap",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("package"),
  });
  await expect(selection.getByRole("status")).toHaveText("Selected: local.eap");
  await expect(selection).toContainText("Source: Uploaded file");
  await expect(selection).toContainText(
    "compatibility have not been checked locally",
  );
  await expect(versionRow).toHaveAttribute("aria-pressed", "false");
  await install
    .getByRole("button", { name: "Show 1 more application" })
    .click();
  const last = suggestions
    .getByRole("listitem")
    .filter({ hasText: "New 5 (new5)" });
  const lastRow = last.getByRole("button", { name: /^New 5/ });
  await expect(lastRow).toHaveAccessibleName(
    /1 version available Verification incomplete/,
  );
  await lastRow.click();
  await expect(firstRow).toHaveAttribute("aria-expanded", "false");
  await expect(first.locator("axis-button").first()).toHaveAttribute(
    "variant",
    "neutral",
  );
  await expect(last.locator("axis-button").first()).toHaveAttribute(
    "variant",
    "brand",
  );
  await last.getByRole("button", { name: /^Version 1\.0\.0 / }).click();
  const lastDetail = page.getByRole("dialog", { name: "New 5 — 1.0.0" });
  await expect(
    lastDetail.getByText("Unknown: AXIS OS compatibility is unknown."),
  ).toBeVisible();
  await lastDetail.getByRole("button", { name: "Select package" }).click();
  await expect(selection.getByRole("status")).toContainText("New 5");
  await expect(selection.getByRole("status")).toContainText("new5.eap");
  await expect(
    install.getByText("Unknown: AXIS OS compatibility is unknown."),
  ).toHaveCount(1);
  await expect(
    selection.getByText(
      "Not checked: Package vendor identity has not been verified.",
    ),
  ).toBeVisible();
  expect(write).toBeNull();
  await install.getByRole("button", { name: "Confirm installation" }).click();
  await expect
    .poll(() => write)
    .toMatchObject({
      device: "A",
      filename: "new5.eap",
      confirmed: true,
      warnings: ["AXIS OS compatibility is unknown."],
    });
  await expect.poll(() => requests.length).toBe(4);
  await expect(dialog.getByText(/outcome not yet verified/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Start New 5" })).toHaveCount(
    0,
  );
  await respond(page, requests[3], [
    {
      name: "new5",
      nice_name: "New 5",
      version: "1.0.0",
      status: "Stopped",
      vendor: "Vendor",
      license_status: "None",
    },
  ]);
  await expect(
    dialog.getByText("Installed New 5 1.0.0 — Stopped."),
  ).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Start New 5" }),
  ).toBeEnabled();
  expect(requests).toHaveLength(4);
  await dialog.getByRole("button", { name: "Start New 5" }).click();
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4]).toMatchObject({
    type: "device/application-action",
    action: "start",
    package: "new5",
    confirmed: true,
  });
  await respond(page, requests[4], null);
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], [
    {
      name: "new5",
      nice_name: "New 5",
      version: "1.0.0",
      status: "Running",
      vendor: "Vendor",
      license_status: "None",
    },
  ]);
  await expect(
    page
      .getByRole("dialog", { name: "New 5" })
      .getByRole("button", { name: "Stop", exact: true }),
  ).toBeEnabled();
  expect(
    requests.filter((item) => item.type === "device/application-action"),
  ).toHaveLength(1);
});

for (const state of ["missing", "different version", "read failure"]) {
  test(`accepted catalog install does not claim success after ${state}`, async ({
    page,
  }) => {
    const candidate = {
      package: {
        name: "new",
        friendly_name: "New",
        filename: "new.eap",
        version: "2.0.0",
        digest: "a".repeat(64),
        signature: "present_unverified",
      },
      warnings: [],
      findings: [],
      downgrade: false,
    };
    const { requests } = await openApp(
      page,
      devices,
      undefined,
      false,
      undefined,
      false,
      {
        folder: "/catalog",
        packages: [candidate.package],
        errors: [],
        error: "",
      },
      [],
      [candidate],
    );
    let writes = 0;
    await page.route("**/api/application-catalog-install", async (route) => {
      writes++;
      await route.fulfill({ json: { result: null } });
    });
    await select(page, "A", requests, 1);
    await respond(page, requests[0], health("Camera"));
    const overview = page.getByRole("dialog");
    await overview
      .getByRole("button", { name: "Applications", exact: true })
      .click();
    await expect.poll(() => requests.length).toBe(2);
    await respond(page, requests[1], []);
    await overview.getByRole("button", { name: "Install application" }).click();
    const install = page.getByRole("dialog", { name: "Install application" });
    await install.getByRole("button", { name: /^New \(new\)/ }).click();
    await install.getByRole("button", { name: /^Version 2\.0\.0 / }).click();
    await page
      .getByRole("dialog", { name: "New — 2.0.0" })
      .getByRole("button", { name: "Select package" })
      .click();
    await install.getByRole("button", { name: "Confirm installation" }).click();
    await expect.poll(() => requests.length).toBe(3);
    await expect(overview.getByText(/outcome not yet verified/)).toBeVisible();
    if (state === "read failure")
      await respond(page, requests[2], null, { message: "Read failed." });
    else
      await respond(
        page,
        requests[2],
        state === "missing"
          ? []
          : [
              {
                name: "new",
                nice_name: "New",
                version: "1.0.0",
                status: "Stopped",
                vendor: "Vendor",
                license_status: "None",
              },
            ],
      );
    await expect(overview.getByRole("alert")).toContainText(
      state === "read failure"
        ? "Refresh failed: Read failed."
        : "requested version could not be verified",
    );
    await expect(overview.getByText(/^Installed New/)).toHaveCount(0);
    await expect(
      overview.getByRole("button", { name: "Start New" }),
    ).toHaveCount(0);
    await expect(
      overview.getByRole("button", { name: "Refresh applications" }),
    ).toBeEnabled();
    expect(writes).toBe(1);
  });
}

test("dialog controls respond to hover in both themes", async ({ page }) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  for (const scheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const name of ["Settings", "Close"]) {
      const button = dialog.getByRole("button", { name, exact: true });
      await page.mouse.move(0, 0);
      const background = await button.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      );
      await button.hover();
      await expect(button).not.toHaveCSS("background-color", background);
      await expect(button).toHaveCSS("cursor", "pointer");
    }
  }
  const settings = dialog.getByRole("button", { name: "Settings" });
  await page.mouse.move(0, 0);
  await settings.evaluate((button) => (button.disabled = true));
  const disabledBackground = await settings.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  await settings.hover();
  await expect(settings).toHaveCSS("background-color", disabledBackground);
});

test("applications present details, configuration links, and confirmed controls", async ({
  page,
}) => {
  const { requests } = await openApp(page, [
    { ...devices[0], web_proto: "https", port: 0 },
    devices[1],
  ]);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect(dialog).toHaveAccessibleName("Camera A");
  await expect(
    dialog
      .getByRole("navigation", { name: "Device views" })
      .getByRole("button", { name: "Applications" }),
  ).toBeFocused();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/applications",
    device: "A",
  });
  const apps = [
    {
      name: "objectanalytics",
      nice_name: "Object Analytics",
      status: "Stopped",
      version: "2.0",
      vendor: "Axis",
      license_status: "None",
      configuration_page: "local/objectanalytics/index.html",
    },
    {
      name: "other",
      nice_name: "Other",
      status: "Running",
      version: "1.0",
      vendor: "Axis",
      license_status: "Valid",
      configuration_page: "//evil.example/",
    },
  ];
  await respond(page, requests[2], apps);
  const row = dialog.getByRole("button", { name: /^Object Analytics/ });
  await expect(row).toHaveAccessibleName(/Stopped/);
  await expect(row).toHaveAccessibleName(/Version 2\.0/);
  await expect(row).toHaveAccessibleName(/Signature: Unknown/);
  await expect(dialog.getByText("Vendor", { exact: true })).toHaveCount(0);
  await row.click();
  const app = page.getByRole("dialog", { name: "Object Analytics" });
  await expect(app.getByText("Axis", { exact: true })).toBeVisible();
  const disabledConfiguration = app.getByRole("button", {
    name: "Open configuration",
  });
  await expect(disabledConfiguration).toBeDisabled();
  await expect(
    app.getByRole("link", { name: "Open configuration" }),
  ).toHaveCount(0);
  await expect(
    dialog.getByRole("link", { name: "Open configuration" }),
  ).toHaveCount(0);
  await app.getByRole("button", { name: "Start" }).click();
  await expect(app.getByRole("button", { name: "Confirm start" })).toHaveCount(
    0,
  );
  await expect(app.getByRole("button", { name: "Start" })).toBeDisabled();
  await app.getByRole("button", { name: "Start" }).dispatchEvent("click");
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/application-action",
    device: "A",
    action: "start",
    package: "objectanalytics",
    version: "2.0",
    status: "Stopped",
    confirmed: true,
  });
  await expect(app.getByRole("button", { name: "Close" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(app).toBeVisible();
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], [
    { ...apps[0], status: "Running" },
    apps[1],
  ]);
  await expect(app.getByRole("button", { name: "Stop" })).toBeVisible();
  const link = app.getByRole("link", { name: "Open configuration" });
  await expect(link).toHaveAttribute(
    "href",
    "https://camera-a/local/objectanalytics/index.html",
  );
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  await app.getByRole("button", { name: "Uninstall" }).click();
  await expect(
    app.getByText("Uninstall Object Analytics and remove its data?"),
  ).toBeVisible();
  await app.getByRole("button", { name: "Cancel" }).click();
  expect(requests).toHaveLength(5);
  await app.getByRole("button", { name: "Uninstall" }).click();
  await app.getByRole("button", { name: "Confirm uninstall" }).click();
  await expect.poll(() => requests.length).toBe(6);
  expect(requests[5]).toMatchObject({
    type: "device/application-action",
    action: "remove",
    package: "objectanalytics",
    status: "Running",
    confirmed: true,
  });
  await respond(page, requests[5], null);
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], [apps[1]]);
  await expect(
    dialog.getByRole("button", { name: /^Object Analytics/ }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect.poll(() => requests.length).toBe(8);
  expect(requests[7]).toMatchObject({ type: "device/interfaces" });
  await respond(page, requests[7], [{ name: "applications", supported: true }]);
  await select(page, "A", requests, 9);
  await respond(page, requests[8], health("Camera"));
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(10);
  expect(requests[9]).toMatchObject({ type: "device/interfaces" });
  await respond(page, requests[9], []);
});

test("license management offers removal only for an installed license", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(
    page,
    requests[2],
    ["Valid", "Invalid", "Missing", "None", "Custom", "Unknown"].map(
      (status) => ({
        name: status,
        nice_name: status,
        status: "Stopped",
        version: "1",
        license_status: status,
      }),
    ),
  );
  await expect(
    dialog.getByRole("button", { name: "Remove license" }),
  ).toHaveCount(0);
  await dialog.getByRole("button", { name: "Manage licenses" }).click();
  const license = page.getByRole("dialog", { name: "Manage licenses" });
  await expect(
    page.locator(
      'dialog[aria-labelledby="device-dialog-title"] > .dialog-content',
    ),
  ).toHaveCSS("overflow-y", "hidden");
  const selector = license.getByLabel("Application");
  await expect(
    license.getByRole("button", { name: "Remove license" }),
  ).toHaveCount(0);
  for (const status of [
    "Valid",
    "Invalid",
    "Missing",
    "None",
    "Custom",
    "Unknown",
  ]) {
    await selector.selectOption(status);
    await expect(license.getByText(`License status: ${status}`)).toBeVisible();
    const remove = license.getByRole("button", { name: "Remove license" });
    if (status === "Valid" || status === "Invalid") {
      await expect(remove).toBeVisible();
    } else {
      await expect(remove).toHaveCount(0);
    }
  }
  await selector.selectOption("Valid");
  await license.getByRole("button", { name: "Remove license" }).click();
  await expect(
    license.getByText("Remove the license for Valid?"),
  ).toBeVisible();
  await selector.selectOption("Invalid");
  await expect(
    license.getByRole("button", { name: "Confirm license removal" }),
  ).toHaveCount(0);
  await license.getByRole("button", { name: "Remove license" }).click();
  await license.getByRole("button", { name: "Cancel removal" }).click();
  expect(requests).toHaveLength(3);
});

test("application policy, restart, and license changes require confirmation", async ({
  page,
}) => {
  const { requests } = await openApp(page, [
    { ...devices[0], host: "192.0.2.1", port: 80, web_proto: "http" },
  ]);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  const app = {
    name: "example",
    nice_name: "Example",
    version: "1",
    status: "Running",
    vendor: "Vendor",
    license_status: "Valid",
    bundled: "Yes",
    signature_status: "Signed",
    resources: [{ name: "camera", used: "yes" }],
    compatible_os_versions: [{ Min: "11", Max: "12" }],
  };
  await respond(page, requests[2], [app]);
  await expect(
    dialog.getByRole("button", { name: /^Example/ }),
  ).toHaveAccessibleName(/Signature: Signed/);
  await dialog.getByRole("button", { name: /^Example/ }).click();
  const details = page.getByRole("dialog", { name: "Example" });
  await expect(details.getByText("Signed", { exact: true })).toBeVisible();
  await expect(details.getByText("camera: yes")).toBeVisible();
  await expect(details.getByText("11 – 12")).toBeVisible();
  await details.getByRole("button", { name: "Restart", exact: true }).click();
  await expect(details.getByText("Restart Example?")).toBeVisible();
  await details.getByRole("button", { name: "Confirm restart" }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/application-action",
    action: "restart",
    confirmed: true,
  });
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], [app]);
  await details.getByRole("button", { name: "Close" }).click();

  const policy = dialog.getByRole("switch", {
    name: /Allow unsigned applications/,
  });
  await expect(policy).not.toBeChecked();
  await policy.click();
  await expect(policy).not.toBeChecked();
  await expect(policy).toBeDisabled();
  await expect(dialog.getByText(/weakens application security/)).toBeVisible();
  expect(requests).toHaveLength(5);
  await dialog.getByRole("button", { name: "Cancel policy change" }).click();
  await expect(policy).toBeEnabled();
  expect(requests).toHaveLength(5);
  await policy.click();
  await dialog.getByRole("button", { name: "Confirm policy change" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await expect(
    dialog.getByRole("button", { name: "Confirm policy change" }),
  ).toHaveCount(0);
  expect(requests[5]).toMatchObject({
    type: "device/application-policy-set",
    previous: false,
    value: true,
    confirmed: true,
  });
  await respond(page, requests[5], null);
  await expect(policy).toBeChecked();
  await dialog.getByRole("button", { name: "Install application" }).click();
  const install = page.getByRole("dialog", { name: "Install application" });
  await install.getByText("Device requirements", { exact: true }).click();
  await expect(install.getByText("Supported SDKs: acap4-native")).toBeVisible();
  await expect(
    install.getByText("Unsigned applications: Allowed"),
  ).toBeVisible();
  await install.getByRole("button", { name: "Close" }).click();

  const uploads = [];
  await page.route("**/api/application-license", async (route) => {
    uploads.push(route.request());
    await route.fulfill({ json: { result: null } });
  });
  await dialog.getByRole("button", { name: "Manage licenses" }).click();
  const license = page.getByRole("dialog", { name: "Manage licenses" });
  await license.getByLabel("Application").selectOption("example");
  await license.locator("input[type=file]").setInputFiles({
    name: "key.xml",
    mimeType: "text/xml",
    buffer: Buffer.from("<license/>"),
  });
  expect(uploads).toHaveLength(0);
  await license.getByRole("button", { name: "Confirm license upload" }).click();
  await expect.poll(() => uploads.length).toBe(1);
  expect(uploads[0].headers()["x-axis-package"]).toBe("example");
  expect(uploads[0].headers()["x-axis-confirmed"]).toBe("true");
  expect(uploads[0].postData()).toBe("<license/>");
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], [app]);
  await dialog.getByRole("button", { name: "Manage licenses" }).click();
  await license.getByLabel("Application").selectOption("example");
  await license.getByRole("button", { name: "Remove license" }).click();
  await expect(
    license.getByText("Remove the license for Example?"),
  ).toBeVisible();
  await license.getByRole("button", { name: "Cancel removal" }).click();
  expect(requests).toHaveLength(7);
  await license.getByRole("button", { name: "Remove license" }).click();
  await license
    .getByRole("button", { name: "Confirm license removal" })
    .click();
  await expect.poll(() => requests.length).toBe(8);
  await expect(
    license.getByRole("button", { name: "Confirm license removal" }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(license).toBeVisible();
  expect(requests[7]).toMatchObject({
    type: "device/application-license-remove",
    license_status: "Valid",
    confirmed: true,
  });
  await respond(page, requests[7], null);
  await expect.poll(() => requests.length).toBe(9);
  await respond(page, requests[8], [{ ...app, license_status: "Missing" }]);
  await expect(license).toBeHidden();
  await dialog.getByRole("button", { name: "Manage licenses" }).click();
  await license.getByLabel("Application").selectOption("example");
  await expect(
    license.getByRole("button", { name: "Remove license" }),
  ).toHaveCount(0);
});

test("license removal failure remains visible without retry", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [
    {
      name: "example",
      nice_name: "Example",
      version: "1",
      status: "Stopped",
      license_status: "Valid",
    },
  ]);
  await dialog.getByRole("button", { name: "Manage licenses" }).click();
  const license = page.getByRole("dialog", { name: "Manage licenses" });
  await license.getByLabel("Application").selectOption("example");
  await license.getByRole("button", { name: "Remove license" }).click();
  await license
    .getByRole("button", { name: "Confirm license removal" })
    .click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], undefined, {
    message:
      "License change outcome is unknown. Check the application before trying again.",
  });
  await expect(license.getByRole("alert")).toContainText("outcome is unknown");
  await expect(
    license.getByRole("button", { name: "Remove license" }),
  ).toHaveCount(0);
  await expect(
    license.getByRole("button", { name: "Confirm license upload" }),
  ).toBeDisabled();
  expect(requests).toHaveLength(4);
});

test("license modal validates drops and blocks navigation during upload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  const apps = ["first", "second"].map((name) => ({
    name,
    nice_name: name,
    version: "1",
    status: "Stopped",
    license_status: "Missing",
  }));
  await respond(page, requests[2], apps);
  const trigger = dialog.getByRole("button", { name: "Manage licenses" });
  await trigger.click();
  const license = page.getByRole("dialog", { name: "Manage licenses" });
  const box = await license.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  expect(
    await license
      .locator(".dialog-content")
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
  const confirm = license.getByRole("button", {
    name: "Confirm license upload",
  });
  const dropzone = license.getByRole("region", {
    name: "License file drop area",
  });
  await expect(confirm).toBeDisabled();
  const drop = async (files) => {
    const dataTransfer = await page.evaluateHandle((entries) => {
      const transfer = new DataTransfer();
      for (const [name, content] of entries)
        transfer.items.add(new File([content], name));
      return transfer;
    }, files);
    await dropzone.dispatchEvent("dragover", { dataTransfer });
    await expect(dropzone).toHaveAttribute("data-dragging", "");
    await dropzone.dispatchEvent("drop", { dataTransfer });
    await expect(dropzone).not.toHaveAttribute("data-dragging", "");
    await dataTransfer.dispose();
  };
  await drop([
    ["a.xml", "a"],
    ["b.xml", "b"],
  ]);
  await expect(license.getByRole("alert")).toHaveText(
    "Choose one license file.",
  );
  await drop([["empty.xml", ""]]);
  await expect(license.getByRole("alert")).toContainText("non-empty");
  await drop([["large.xml", "x".repeat(1024 * 1024 + 1)]]);
  await expect(license.getByRole("alert")).toContainText("1 MiB");
  await drop([["key.xml", "<license/>"]]);
  await expect(license.getByText("Selected: key.xml")).toBeVisible();
  await expect(confirm).toBeDisabled();
  await license.getByLabel("Application").selectOption("second");
  await expect(confirm).toBeEnabled();
  await page.keyboard.press("Escape");
  await expect(license).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(confirm).toBeDisabled();
  await license.getByLabel("Application").selectOption("second");
  await drop([["key.xml", "<license/>"]]);
  let release;
  const waiting = new Promise((resolve) => (release = resolve));
  const uploads = [];
  await page.route("**/api/application-license", async (route) => {
    uploads.push(route.request());
    await waiting;
    await route.fulfill({ json: { result: null } });
  });
  await confirm.click();
  await expect.poll(() => uploads.length).toBe(1);
  expect(uploads[0].headers()["x-axis-package"]).toBe("second");
  expect(uploads[0].postData()).toBe("<license/>");
  await expect(confirm).toBeDisabled();
  await expect(license.getByRole("button", { name: "Close" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(license).toBeVisible();
  expect(uploads).toHaveLength(1);
  release();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], apps);
  await expect(license).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(dialog.getByText("License change accepted.")).toBeVisible();
});

test("unavailable unsigned policy disables the switch until refreshed", async ({
  page,
}) => {
  const { requests } = await openApp(
    page,
    [devices[0]],
    undefined,
    false,
    "armv7hf",
    true,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[2], undefined, {
    message: "Policy unsupported.",
  });
  await respond(page, requests[3], []);
  const policy = dialog.getByRole("switch", {
    name: /Allow unsigned applications/,
  });
  await expect(policy).toBeDisabled();
  await expect(
    dialog.getByText("Policy: Unavailable: Policy unsupported."),
  ).toBeVisible();
  await dialog
    .getByRole("button", { name: "Refresh application information" })
    .click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], true);
  await expect(policy).toBeChecked();
  await expect(policy).toBeEnabled();
  await policy.click();
  await expect(policy).toBeChecked();
  await expect(policy).toBeDisabled();
  await dialog.getByRole("button", { name: "Confirm policy change" }).click();
  await expect.poll(() => requests.length).toBe(6);
  expect(requests[5]).toMatchObject({
    type: "device/application-policy-set",
    previous: true,
    value: false,
    confirmed: true,
  });
  await respond(page, requests[5], null);
  await expect(policy).not.toBeChecked();
  await policy.click();
  await dialog.getByRole("button", { name: "Confirm policy change" }).click();
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], undefined, {
    message:
      "Policy change outcome is unknown. Check the policy before trying again.",
  });
  await expect(policy).toBeDisabled();
  await expect(
    dialog.getByText(/Policy change outcome is unknown/),
  ).toBeVisible();
  await dialog
    .getByRole("button", { name: "Refresh application information" })
    .click();
  await expect.poll(() => requests.length).toBe(8);
  await respond(page, requests[7], true);
  await expect(policy).toBeChecked();
  await expect(policy).toBeEnabled();
});

test("application refresh keeps cached policy and updates when partial reads fail", async ({
  page,
}) => {
  const packageFile = {
    name: "example",
    version: "2.0",
    filename: "example.eap",
  };
  const catalog = {
    folder: "/catalog",
    packages: [packageFile],
    errors: [],
    error: "",
  };
  const updates = [
    {
      name: "example",
      version: "1.0",
      status: "Stopped",
      candidates: [{ package: packageFile, warnings: [], downgrade: false }],
    },
  ];
  const { requests, updateRequests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    true,
    catalog,
    updates,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Applications");
  const applications = views.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  const app = {
    name: "example",
    nice_name: "Example",
    version: "1.0",
    status: "Stopped",
  };
  await applications.click();
  await expect.poll(() => requests.length).toBe(3);
  await expect(status).toHaveAttribute("state", "fetching");
  expect(requests[1].type).toBe("device/application-policy");
  await respond(page, requests[1], true);
  await expect(status).toHaveAttribute("state", "fetching");
  await respond(page, requests[2], [app]);
  await expect.poll(() => updateRequests.length).toBe(1);
  await expect(status).toHaveAttribute("state", "fresh");
  const lastRefresh = await status.getAttribute("title");
  expect(lastRefresh).toContain("Last refreshed:");
  const policy = dialog.getByRole("switch", {
    name: /Allow unsigned applications/,
  });
  const row = dialog
    .getByRole("list", { name: "Applications" })
    .getByRole("button", { name: /^Example/ });
  await expect(policy).toBeChecked();
  await expect(policy).toBeEnabled();
  await expect(row).toHaveAccessibleName(/Update available: 2\.0/);

  catalog.error = "Catalog unavailable.";
  await applications.click();
  await expect.poll(() => requests.length).toBe(5);
  await expect(status).toHaveAttribute("state", "fetching");
  await respond(page, requests[3], undefined, {
    message: "Policy read failed.",
  });
  await respond(page, requests[4], [app]);
  await expect(
    dialog.getByText("Policy: Unavailable: Policy read failed."),
  ).toBeVisible();
  await expect(policy).toBeChecked();
  await expect(policy).toBeDisabled();
  await expect(dialog.getByRole("alert")).toContainText("Catalog unavailable.");
  await expect(status).toHaveAttribute("state", "cached");
  await expect(status).toHaveAttribute("title", lastRefresh);
  await expect(row).toBeEnabled();
  await expect(row).toHaveAccessibleName(/Update available: 2\.0/);
  await row.click();
  const details = page.getByRole("dialog", { name: "Example", exact: true });
  await expect(
    details.getByRole("button", { name: /^View versions/ }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");

  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await applications.click();
  expect(requests).toHaveLength(5);
  await expect(policy).toBeChecked();
  await expect(policy).toBeDisabled();
  await expect(
    dialog.getByText("Policy: Unavailable: Policy read failed."),
  ).toBeVisible();
  await expect(dialog.getByRole("alert")).toContainText("Catalog unavailable.");
  await applications.click();
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[5], undefined, {
    message: "Policy read failed again.",
  });
  await respond(page, requests[6], [app]);
  await expect(
    dialog.getByText("Policy: Unavailable: Policy read failed again."),
  ).toBeVisible();
  catalog.error = "";
  await dialog.getByRole("button", { name: "Retry update check" }).click();
  await expect.poll(() => updateRequests.length).toBe(2);
  await expect(status).toHaveAttribute("state", "cached");
  await expect(
    dialog.getByText("Update check failed:", { exact: false }),
  ).toHaveCount(0);
  await dialog
    .getByRole("button", { name: "Refresh application information" })
    .click();
  await expect.poll(() => requests.length).toBe(8);
  await respond(page, requests[7], false);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(policy).not.toBeChecked();
  await expect(policy).toBeEnabled();
  await row.click();
  await expect(
    details.getByRole("button", { name: /^View versions/ }),
  ).toBeEnabled();
});

test("initial application list failure can be retried", async ({ page }) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Applications");
  await views
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], undefined, { message: "List unavailable." });
  await expect(dialog.getByRole("alert")).toContainText("List unavailable.");
  await expect(status).toHaveAttribute("state", "cached");
  await expect(status).not.toHaveAttribute("title");
  await dialog.getByRole("button", { name: "Refresh applications" }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], []);
  await expect(dialog.getByText("No applications installed.")).toBeVisible();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(status).toHaveAttribute("title", /Last refreshed:/);
});

test("application status is unavailable when all displayed reads fail", async ({
  page,
}) => {
  const { requests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    true,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Applications");
  await views
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[1], undefined, { message: "Policy failed." });
  await respond(page, requests[2], undefined, { message: "List failed." });
  await expect(status).toHaveAttribute("state", "unavailable");
  await expect(status).not.toHaveAttribute("title");

  await dialog.getByRole("button", { name: "Refresh applications" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], []);
  await expect(status).toHaveAttribute("state", "cached");
  await dialog
    .getByRole("button", { name: "Refresh application information" })
    .click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], false);
  await expect(status).toHaveAttribute("state", "fresh");
});

test("application status waits for updates and ignores obsolete responses", async ({
  page,
}) => {
  const catalog = {
    folder: "/catalog",
    packages: [{ name: "example", version: "2.0", filename: "example.eap" }],
    errors: [],
    error: "",
  };
  const { requests, updateRequests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    false,
    catalog,
    undefined,
    undefined,
    undefined,
    true,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Applications");
  const applications = views.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  await applications.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  await expect.poll(() => updateRequests.length).toBe(1);
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(applications).toHaveAttribute("aria-busy", "true");

  await applications.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, updateRequests[0], []);
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(applications).toHaveAttribute("aria-busy", "true");
  await respond(page, requests[2], []);
  await expect.poll(() => updateRequests.length).toBe(2);
  await expect(status).toHaveAttribute("state", "fetching");
  await respond(page, updateRequests[1], []);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(applications).not.toHaveAttribute("aria-busy", "true");
});

test("reconnected application policy stays disabled until reread succeeds", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    true,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const status = viewStatus(dialog.getByRole("navigation"), "Applications");
  await dialog
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[1], true);
  await respond(page, requests[2], []);
  await expect(status).toHaveAttribute("state", "fresh");
  const lastRefresh = await status.getAttribute("title");
  const policy = dialog.getByRole("switch", {
    name: /Allow unsigned applications/,
  });
  await expect(policy).toBeEnabled();
  sockets[0].close({ code: 1001 });
  await expect(status).toHaveAttribute("state", "cached");
  await expect(status).toHaveAttribute("title", lastRefresh);
  await expect(policy).toBeChecked();
  await expect(policy).toBeDisabled();
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(5);
  await expect(status).toHaveAttribute("state", "fetching");
  expect(requests[3].type).toBe("device/application-policy");
  expect(requests[4].type).toBe("device/applications");
  await respond(page, requests[4], []);
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(policy).toBeChecked();
  await expect(policy).toBeDisabled();
  await respond(page, requests[3], false);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(policy).not.toBeChecked();
  await expect(policy).toBeEnabled();
});

test("reconnect retains update indicators but blocks stale update choices", async ({
  page,
}) => {
  await page.clock.install();
  const packageFile = {
    name: "example",
    version: "2.0",
    filename: "example.eap",
  };
  const catalog = {
    folder: "/catalog",
    packages: [packageFile],
    errors: [],
    error: "",
  };
  const updates = [
    {
      name: "example",
      version: "1.0",
      status: "Stopped",
      candidates: [{ package: packageFile, warnings: [], downgrade: false }],
    },
  ];
  const { requests, sockets, tokens, updateRequests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    false,
    catalog,
    updates,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  const app = {
    name: "example",
    nice_name: "Example",
    version: "1.0",
    status: "Stopped",
  };
  await respond(page, requests[1], [app]);
  await expect.poll(() => updateRequests.length).toBe(1);
  const row = dialog
    .getByRole("list", { name: "Applications" })
    .getByRole("button", { name: /^Example/ });
  await expect(row).toHaveAccessibleName(/Update available: 2\.0/);

  catalog.error = "Catalog unavailable after reconnect.";
  sockets[0].close({ code: 1001 });
  await expect(row).toHaveAccessibleName(/Update available: 2\.0/);
  await expect(row).toBeDisabled();
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [app]);
  await expect(dialog.getByRole("alert")).toContainText(
    "Catalog unavailable after reconnect.",
  );
  await expect(row).toHaveAccessibleName(/Update available: 2\.0/);
  await expect(row).toBeEnabled();
  await row.click();
  const details = page.getByRole("dialog", { name: "Example", exact: true });
  await expect(
    details.getByRole("button", { name: /^View versions/ }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");
  catalog.error = "";
  await dialog.getByRole("button", { name: "Retry update check" }).click();
  await expect.poll(() => updateRequests.length).toBe(2);
  await row.click();
  await expect(
    details.getByRole("button", { name: /^View versions/ }),
  ).toBeEnabled();
});

test("license upload errors remain in the modal without retrying", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [
    {
      name: "example",
      nice_name: "Example",
      version: "1",
      status: "Stopped",
      license_status: "Missing",
    },
  ]);
  let uploads = 0;
  await page.route("**/api/application-license", async (route) => {
    uploads++;
    await route.fulfill({
      status: 400,
      json: {
        error: {
          message:
            "License change outcome is unknown. Check the application before trying again.",
        },
      },
    });
  });
  await dialog.getByRole("button", { name: "Manage licenses" }).click();
  const license = page.getByRole("dialog", { name: "Manage licenses" });
  await license.getByLabel("Application").selectOption("example");
  await license.locator("input[type=file]").setInputFiles({
    name: "key.xml",
    mimeType: "text/xml",
    buffer: Buffer.from("key"),
  });
  await license.getByRole("button", { name: "Confirm license upload" }).click();
  await expect(license.getByRole("alert")).toContainText("outcome is unknown");
  await expect(
    license.getByRole("button", { name: "Confirm license upload" }),
  ).toBeDisabled();
  expect(uploads).toBe(1);
});

test("ignores an older unsigned-policy read after a toggle change", async ({
  page,
}) => {
  const { requests } = await openApp(
    page,
    [devices[0]],
    undefined,
    false,
    "armv7hf",
    true,
  );
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[2].type).toBe("device/application-policy");
  await respond(page, requests[3], []);
  await dialog
    .getByRole("button", { name: "Refresh application information" })
    .click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], false);
  await dialog
    .getByRole("switch", { name: /Allow unsigned applications/ })
    .click();
  await dialog.getByRole("button", { name: "Confirm policy change" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], null);
  await respond(page, requests[2], false);
  await expect(
    dialog.getByRole("switch", { name: /Allow unsigned applications/ }),
  ).toBeChecked();
});

test("configuration is available only for running applications", async ({
  page,
}) => {
  const { requests } = await openApp(page, [
    { ...devices[0], web_proto: "http", port: 80 },
    devices[1],
  ]);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(
    page,
    requests[2],
    ["Running", "Stopped", "Idle", "Unknown"].map((status) => ({
      name: status,
      nice_name: status,
      status,
      version: "1",
      vendor: "Axis",
      license_status: "None",
      configuration_page: "local/example/index.html",
    })),
  );
  for (const status of ["Running", "Stopped", "Idle", "Unknown"]) {
    await dialog
      .getByRole("button", { name: new RegExp(`^${status} `) })
      .click();
    const details = page.getByRole("dialog", { name: status });
    if (status === "Running")
      await expect(
        details.getByRole("link", { name: "Open configuration" }),
      ).toBeVisible();
    else
      await expect(
        details.getByRole("button", { name: "Open configuration" }),
      ).toBeDisabled();
    await details.getByRole("button", { name: "Close" }).click();
  }
});

test("application installation is confirmed and blocks navigation while pending", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], []);
  await dialog.getByRole("button", { name: "Install application" }).click();
  const install = page.getByRole("dialog", { name: "Install application" });
  await install.getByText("Device requirements", { exact: true }).click();
  await expect(
    install.getByText("Hardware architecture: armv7hf"),
  ).toBeVisible();
  await expect(
    install.getByRole("button", { name: "Confirm installation" }),
  ).toBeDisabled();

  let release;
  const pending = new Promise((resolve) => (release = resolve));
  const uploads = [];
  await page.route("**/api/application-upload", async (route) => {
    uploads.push(route.request());
    await pending;
    await route.fulfill({ json: { result: null } });
  });
  const choose = async () => {
    const chooser = page.waitForEvent("filechooser");
    await install.getByRole("button", { name: "Choose file" }).click();
    await (
      await chooser
    ).setFiles({
      name: "example.eap",
      mimeType: "application/octet-stream",
      buffer: Buffer.from("package"),
    });
  };
  await choose();
  await expect(install.getByText("Selected: example.eap")).toBeVisible();
  await expect(install.getByText(/upgraded or downgraded/)).toBeVisible();
  await expect(install.getByText(/both versions may be removed/)).toBeVisible();
  await install.getByRole("button", { name: "Cancel" }).click();
  await expect(install).toBeHidden();
  await expect(
    dialog.getByRole("button", { name: "Install application" }),
  ).toBeFocused();
  expect(uploads).toHaveLength(0);
  await dialog.getByRole("button", { name: "Install application" }).click();
  await choose();
  await install.getByRole("button", { name: "Confirm installation" }).click();
  await expect.poll(() => uploads.length).toBe(1);
  expect(uploads[0].headers()["x-axis-confirmed"]).toBe("true");
  await expect(install.getByRole("button", { name: "Close" })).toBeDisabled();
  await expect(install.getByRole("button", { name: "Cancel" })).toBeDisabled();
  await expect(
    install.getByRole("button", { name: "Confirm installation" }),
  ).toBeDisabled();
  const unexpected = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(new File(["other"], "other.eap"));
    return transfer;
  });
  await install
    .getByRole("region", { name: "Application package drop area" })
    .dispatchEvent("drop", { dataTransfer: unexpected });
  await unexpected.dispose();
  await expect(install.getByText("Selected: example.eap")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(install).toBeVisible();
  release();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], []);
  await expect(install).toBeHidden();
  await expect(
    dialog.getByText(/Upload accepted\. Application list refreshed/),
  ).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Install application" }),
  ).toBeFocused();
  expect(uploads).toHaveLength(1);
});

test("architecture lookup failure is visible without blocking application installation", async ({
  page,
}) => {
  const { requests } = await openApp(page, devices, undefined, false, null);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], []);
  await dialog.getByRole("button", { name: "Install application" }).click();
  const install = page.getByRole("dialog", { name: "Install application" });
  await install.getByText("Device requirements", { exact: true }).click();
  await expect(
    install.getByText(
      "Hardware architecture: Unavailable: Architecture unavailable.",
    ),
  ).toBeVisible();
  await expect(
    install.getByRole("button", { name: "Choose file" }),
  ).toBeEnabled();
});

test("drag and drop validates packages before confirmed installation", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Interfaces" })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], []);
  await dialog.getByRole("button", { name: "Install application" }).click();
  const install = page.getByRole("dialog", { name: "Install application" });
  const dropzone = install.getByRole("region", {
    name: "Application package drop area",
  });
  expect(
    await page.evaluate(() => {
      const event = new DragEvent("drop", { bubbles: true, cancelable: true });
      return !document.body.dispatchEvent(event);
    }),
  ).toBe(true);
  const drop = async (files) => {
    const dataTransfer = await page.evaluateHandle((entries) => {
      const transfer = new DataTransfer();
      for (const [name, content] of entries)
        transfer.items.add(new File([content], name));
      return transfer;
    }, files);
    await dropzone.dispatchEvent("dragover", { dataTransfer });
    await expect(dropzone).toHaveAttribute("data-dragging", "");
    await dropzone.dispatchEvent("drop", { dataTransfer });
    await expect(dropzone).not.toHaveAttribute("data-dragging", "");
    await dataTransfer.dispose();
  };
  await drop([["example.eap", "package"]]);
  await expect(install.getByText("Selected: example.eap")).toBeVisible();
  await expect(
    install.getByRole("button", { name: "Confirm installation" }),
  ).toBeEnabled();
  await drop([["wrong.txt", "package"]]);
  await expect(install.getByRole("alert")).toContainText("non-empty .eap");
  await expect(
    install.getByRole("button", { name: "Confirm installation" }),
  ).toBeDisabled();
  await drop([
    ["one.eap", "one"],
    ["two.eap", "two"],
  ]);
  await expect(install.getByRole("alert")).toHaveText(
    "Choose one application package.",
  );
  await drop([["empty.eap", ""]]);
  await expect(install.getByRole("alert")).toContainText("non-empty .eap");
  await drop([["example.eap", "package"]]);

  const uploads = [];
  await page.route("**/api/application-upload", async (route) => {
    uploads.push(route.request());
    await route.fulfill({ json: { result: null } });
  });
  await page.keyboard.press("Escape");
  await expect(install).toBeHidden();
  expect(uploads).toHaveLength(0);
  await dialog.getByRole("button", { name: "Install application" }).click();
  await expect(
    install.getByRole("button", { name: "Confirm installation" }),
  ).toBeDisabled();
  await drop([["example.eap", "package"]]);
  await install.getByRole("button", { name: "Confirm installation" }).click();
  await expect.poll(() => uploads.length).toBe(1);
  expect(uploads[0].postData()).toBe("package");
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [
    {
      name: "example",
      nice_name: "Example",
      version: "1.2.0",
      status: "Stopped",
      vendor: "Vendor",
      license_status: "None",
    },
  ]);
  await expect(
    dialog.getByText(
      "Upload accepted. Device now reports: Example 1.2.0 — Stopped.",
    ),
  ).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Start Example" }),
  ).toBeEnabled();
  expect(requests).toHaveLength(4);
});

test("installation dialog fits a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Interfaces" })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], []);
  await page.getByRole("button", { name: "Install application" }).click();
  const install = page.getByRole("dialog", { name: "Install application" });
  const box = await install.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  expect(
    await install
      .locator(".dialog-content")
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
  await expect(
    install.getByRole("button", { name: "Choose file" }),
  ).toBeVisible();
});

test("installation errors remain visible in the modal and do not retry", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Interfaces" })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], []);
  await page.getByRole("button", { name: "Install application" }).click();
  const install = page.getByRole("dialog", { name: "Install application" });
  let uploads = 0;
  await page.route("**/api/application-upload", async (route) => {
    uploads++;
    await route.fulfill({
      status: 400,
      json: {
        error: {
          message:
            "Installation outcome is unknown. Check applications before trying again.",
        },
      },
    });
  });
  await install.locator('input[type="file"]').setInputFiles({
    name: "example.eap",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("package"),
  });
  await install.getByRole("button", { name: "Confirm installation" }).click();
  await expect(install.getByRole("alert")).toContainText(
    "Installation outcome is unknown",
  );
  await expect(
    install.getByRole("button", { name: "Confirm installation" }),
  ).toBeDisabled();
  expect(uploads).toBe(1);
});

for (const status of ["Stopped", "Running"]) {
  test(`direct Stop reports observed ${status} state without retrying`, async ({
    page,
  }) => {
    const app = {
      name: "example",
      nice_name: "Example",
      status: "Running",
      version: "1.0.0",
      vendor: "Vendor",
      license_status: "None",
    };
    const { requests } = await openApp(page);
    await select(page, "A", requests, 1);
    await respond(page, requests[0], health("Camera"));
    const overview = page.getByRole("dialog", { name: "Camera A" });
    await overview
      .getByRole("button", { name: "Applications", exact: true })
      .click();
    await expect.poll(() => requests.length).toBe(2);
    await respond(page, requests[1], [app]);
    await overview.getByRole("button", { name: /^Example/ }).click();
    const details = page.getByRole("dialog", { name: "Example" });
    const stop = details.getByRole("button", { name: "Stop", exact: true });
    await stop.click();
    await expect.poll(() => requests.length).toBe(3);
    await expect(stop).toBeDisabled();
    await stop.dispatchEvent("click");
    expect(requests).toHaveLength(3);
    await respond(page, requests[2], null);
    await expect.poll(() => requests.length).toBe(4);
    await respond(page, requests[3], [{ ...app, status }]);
    await expect(
      details.getByRole(status === "Stopped" ? "status" : "alert"),
    ).toContainText(
      status === "Stopped"
        ? "Device reports Example 1.0.0 — Stopped."
        : "expected state was not observed",
    );
    await expect(
      details.getByRole("button", {
        name: status === "Stopped" ? "Start" : "Stop",
        exact: true,
      }),
    ).toBeEnabled();
    expect(
      requests.filter((item) => item.type === "device/application-action"),
    ).toHaveLength(1);
  });
}

test("application action interruption warns before retry", async ({ page }) => {
  const { requests, sockets } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "applications", supported: true }]);
  await dialog
    .getByRole("button", { name: "applications", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [
    {
      name: "example",
      nice_name: "Example",
      status: "Running",
      version: "1",
      vendor: "Axis",
      license_status: "None",
      configuration_page: null,
    },
  ]);
  await dialog.getByRole("button", { name: /^Example/ }).click();
  const details = page.getByRole("dialog", { name: "Example" });
  await details.getByRole("button", { name: "Stop" }).click();
  await expect(
    details.getByRole("button", { name: "Confirm stop" }),
  ).toHaveCount(0);
  await expect(details.getByRole("button", { name: "Stop" })).toBeDisabled();
  await expect.poll(() => requests.length).toBe(4);
  sockets[0].close({ code: 1001 });
  await expect(details.getByRole("alert")).toHaveText(
    "Application action outcome is unknown. Check the application before trying again.",
  );
  await expect(details).toBeVisible();
  await expect(details.getByRole("button", { name: "Stop" })).toBeDisabled();
  expect(
    requests.filter((item) => item.type === "device/application-action"),
  ).toHaveLength(1);
});

test("restart requires confirmation and prevents duplicate or conflicting actions", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  await views.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "basic_device_info", supported: true },
  ]);
  await dialog.getByRole("button", { name: "Restart device" }).click();
  await expect(dialog.getByText("Restart Camera A (A)?")).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  expect(requests).toHaveLength(2);
  await dialog.getByRole("button", { name: "Restart device" }).click();
  await dialog.getByRole("button", { name: "Confirm restart" }).click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/restart",
    device: "A",
    confirmed: true,
  });
  await expect(
    dialog.getByRole("button", { name: "Confirm restart" }),
  ).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeDisabled();
  await expect(
    views.getByRole("button", { name: "Device information" }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await respond(page, requests[2], null);
  await expect(dialog.getByRole("status")).toHaveText("Restart requested.");
  await views.getByRole("button", { name: "Device information" }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({ type: "device/health", device: "A" });
});

test("restart interruption warns against blind retry", async ({ page }) => {
  const { requests, sockets } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces" }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  await dialog.getByRole("button", { name: "Restart device" }).click();
  await dialog.getByRole("button", { name: "Confirm restart" }).click();
  await expect.poll(() => requests.length).toBe(3);
  sockets[0].close({ code: 1001 });
  await expect(dialog.getByRole("alert")).toHaveText(
    "Restart outcome is unknown. Check the device before trying again.",
  );
  expect(
    requests.filter((request) => request.type === "device/restart"),
  ).toHaveLength(1);
});

test("keyboard selection and typed API commands work through the component boundaries", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  const camera = page
    .getByRole("list", { name: "Devices", exact: true })
    .getByRole("button", { name: "Camera A", exact: false });
  await camera.focus();
  await camera.press("Enter");
  await expect.poll(() => requests.length).toBe(1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole("button", { name: "Close" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  await expect(
    views.getByRole("button", { name: "Device information", pressed: true }),
  ).toBeVisible();
  await expect(views.locator("axis-button.active")).toHaveCount(1);
  await expect(close).toBeFocused();
  await camera.evaluate((button) => button.focus());
  await expect(close).toBeFocused();
  await expect(
    dialog.getByRole("button", { name: "Refresh health" }),
  ).toHaveCount(0);
  await respond(page, requests[0], health("Camera"));

  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect(views.locator("axis-button.active")).toHaveText("APIs");
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({ type: "device/apis", device: "A" });
  await expect(
    dialog.getByRole("heading", { name: "Device information" }),
  ).toHaveCount(0);
  await respond(page, requests[1], [
    { id: "basic-device-info", version: "1.0" },
  ]);
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("basic-device-info");

  await views.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/interfaces", device: "A" });
  await respond(page, requests[2], [
    { name: "port_management", supported: true },
    { name: "unavailable", supported: false },
  ]);
  await dialog.locator(".unsupported-interfaces summary").click();
  await expect(
    page.getByRole("button", { name: "unavailable" }),
  ).toBeDisabled();
  await expect(views.getByRole("button")).toHaveCount(5);
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "port_management" }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/read",
    device: "A",
    name: "port_management",
  });
  await respond(page, requests[3], { model: "AXIS test camera" });
  await expect(page.locator("pre")).toContainText("AXIS test camera");
  await page.keyboard.press("Escape");
  await expect(interfaceDetails(page)).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "port_management", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(camera).toBeFocused();
});

test("switches modal views while pending reads update their own cached content", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ id: "current-api" }]);
  await respond(page, requests[0], health("Obsolete health"));
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("current-api");
  await expect(dialog.getByText("Obsolete health")).toHaveCount(0);
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await expect(dialog.getByText("Obsolete health")).toBeVisible();
  expect(requests).toHaveLength(2);
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], health("Current health"));
  await expect(dialog.getByText("Current health")).toBeVisible();
  await expect(dialog.locator("pre")).toHaveCount(0);
  const healthButton = views.getByRole("button", {
    name: "Device information",
    exact: true,
    pressed: true,
  });
  const currentHealth = dialog.getByText("Current health");
  const before = await currentHealth.boundingBox();
  await healthButton.click();
  await expect.poll(() => requests.length).toBe(4);
  await expect(healthButton).toHaveAttribute("aria-busy", "true");
  const outline = views.locator(".busy-outline rect");
  await expect(outline).toBeInViewport();
  await expect(outline).toHaveCSS("animation-name", "busy-dashes");
  await expect(dialog.getByText(/Contacting the device/)).toHaveCount(0);
  await expect(currentHealth).toBeVisible();
  expect((await currentHealth.boundingBox()).y).toBeCloseTo(before.y);
  expect(requests[3]).toMatchObject({ type: "device/health", device: "A" });
  await respond(page, requests[3], health("Refreshed health"));
  await expect(dialog.getByText("Refreshed health")).toBeVisible();
  await expect(outline).toHaveCount(0);
});

test("Device information status preserves failed refreshes across navigation and retries", async ({
  page,
}) => {
  await page.emulateMedia({
    colorScheme: "light",
    reducedMotion: "no-preference",
  });
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await page.clock.setFixedTime(new Date("2025-01-02T03:04:05Z"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const healthButton = views.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  const status = viewStatus(views, "Device information");

  await expect(status).toHaveAttribute("state", "fetching");
  await expect(status).toHaveCSS("animation-name", "pulse");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(status).toHaveCSS("animation-name", "none");
  await respond(page, requests[0], undefined, {
    code: "connection",
    message: "Health unavailable",
  });
  await expect(status).toHaveAttribute("state", "unavailable");
  await expect(status).toHaveCSS("background-color", "rgb(160, 0, 0)");
  await expect(status).not.toHaveAttribute("title");
  await expect(dialog.getByRole("alert")).toHaveText("Health unavailable");
  await dialog
    .getByRole("button", { name: "Retry device information" })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(dialog.getByRole("alert")).toHaveText("Health unavailable");
  await respond(page, requests[1], health("Camera"));
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(status).toHaveCSS("background-color", "rgb(0, 107, 60)");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await status.hover();
  const title = await status.getAttribute("title");
  const expectedTime = await page.evaluate(() => new Date().toLocaleString());
  expect(title).toBe(`Last refreshed: ${expectedTime}`);
  const statusBounds = await status.boundingBox();
  const buttonBounds = await healthButton.boundingBox();
  expect(statusBounds.height).toBe(3);
  expect(statusBounds.y + statusBounds.height).toBeLessThanOrEqual(
    buttonBounds.y + buttonBounds.height,
  );

  await healthButton.click();
  await expect.poll(() => requests.length).toBe(3);
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(dialog.getByText("Camera", { exact: true })).toBeVisible();
  await respond(page, requests[2], undefined, {
    code: "connection",
    message: "Refresh failed",
  });
  await expect(status).toHaveAttribute("state", "cached");
  await expect(status).toHaveCSS("background-color", "rgb(128, 80, 0)");
  await expect(status).toHaveAttribute("title", title);
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], []);
  await expect(status).toHaveAttribute("state", "cached");
  await healthButton.click();
  expect(requests).toHaveLength(4);
  await expect(dialog.getByText("Camera", { exact: true })).toBeVisible();
  await expect(dialog.getByRole("alert")).toHaveText("Refresh failed");
  await dialog
    .getByRole("button", { name: "Retry device information" })
    .click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], health("Updated"));
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(dialog.getByText("Updated", { exact: true })).toBeVisible();
});

test("Device information status sits just below its label inside the selected and unselected button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 600 });
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const views = page
    .getByRole("dialog", { name: "Camera A" })
    .getByRole("navigation", { name: "Device views" });
  const button = views.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  const label = views
    .locator(".view-label")
    .filter({ hasText: "Device information" });
  const status = viewStatus(views, "Device information");

  for (const selected of [true, false]) {
    if (!selected) {
      await views.getByRole("button", { name: "APIs", exact: true }).click();
      await expect.poll(() => requests.length).toBe(2);
      await respond(page, requests[1], []);
    }
    await expect(button).toHaveAttribute("aria-pressed", String(selected));
    await expect(status).toHaveAttribute("state", "fresh");
    const text = await label.boundingBox();
    const line = await status.boundingBox();
    const box = await button.boundingBox();
    expect(line.y - (text.y + text.height)).toBeGreaterThanOrEqual(0);
    expect(line.y - (text.y + text.height)).toBeLessThanOrEqual(4);
    expect(line.x).toBeGreaterThanOrEqual(box.x);
    expect(line.x + line.width).toBeLessThanOrEqual(box.x + box.width);
    expect(line.y + line.height).toBeLessThanOrEqual(box.y + box.height);
    await status.hover();
    await expect(status).toHaveAttribute("title", /^Last refreshed: /);
  }
});

test("Device information reconnect retains data and refreshes the active view", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Before reconnect"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const status = viewStatus(dialog, "Device information");
  await expect(status).toHaveAttribute("state", "fresh");
  sockets[0].close({ code: 1001 });
  await expect(status).toHaveAttribute("state", "cached");
  await expect(dialog.getByText("Before reconnect")).toBeVisible();
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(2);
  await expect(status).toHaveAttribute("state", "fetching");
  expect(requests[1]).toMatchObject({ type: "device/health", device: "A" });
  await respond(page, requests[1], health("After reconnect"));
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(dialog.getByText("After reconnect")).toBeVisible();
});

test("Device information stays cached after reconnect while another view is active", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Cached health"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Device information");
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  sockets[0].close({ code: 1001 });
  await expect(status).toHaveAttribute("state", "cached");
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect(page.getByText("Connected to Axis")).toBeAttached();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/apis", device: "A" });
  await respond(page, requests[2], []);
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await expect(dialog.getByText("Cached health")).toBeVisible();
  await expect(status).toHaveAttribute("state", "cached");
  expect(requests).toHaveLength(3);
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], health("Fresh health"));
  await expect(status).toHaveAttribute("state", "fresh");
});

test("APIs renders empty results and retries failed refreshes across navigation", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const healthButton = views.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  const apisButton = views.getByRole("button", { name: "APIs", exact: true });
  const status = viewStatus(views, "APIs");
  await expect(status).toHaveAttribute("state", "unavailable");
  await expect(status).not.toHaveAttribute("title");

  await apisButton.click();
  await expect.poll(() => requests.length).toBe(2);
  await expect(status).toHaveAttribute("state", "fetching");
  await respond(page, requests[1], []);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(
    dialog.getByText("No APIs reported by the device."),
  ).toBeVisible();
  await expect(
    dialog
      .getByRole("list", { name: "APIs", exact: true })
      .getByRole("listitem"),
  ).toHaveCount(0);
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  const title = await status.getAttribute("title");
  expect(title).toMatch(/^Last refreshed: /);

  await apisButton.click();
  await expect.poll(() => requests.length).toBe(3);
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(
    dialog.getByText("No APIs reported by the device."),
  ).toBeVisible();
  await respond(page, requests[2], undefined, {
    code: "connection",
    message: "API refresh failed",
  });
  await expect(status).toHaveAttribute("state", "cached");
  await expect(status).toHaveAttribute("title", title);
  await expect(
    dialog.getByText("No APIs reported by the device."),
  ).toBeVisible();
  await healthButton.click();
  await apisButton.click();
  expect(requests).toHaveLength(3);
  await expect(dialog.getByRole("alert")).toHaveText("API refresh failed");
  await dialog.getByRole("button", { name: "Retry APIs" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [{ id: "fresh-api" }]);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("fresh-api");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
});

test("APIs reconnect retains data and refreshes the active view", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "APIs");
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ id: "cached-api" }]);
  await expect(status).toHaveAttribute("state", "fresh");
  sockets[0].close({ code: 1001 });
  await expect(status).toHaveAttribute("state", "cached");
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("cached-api");
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/apis", device: "A" });
  await expect(status).toHaveAttribute("state", "fetching");
  await respond(page, requests[2], [{ id: "reconnected-api" }]);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("reconnected-api");
  await expect(viewStatus(views, "Device information")).toHaveAttribute(
    "state",
    "cached",
  );
});

test("late application support does not replace an in-flight APIs read", async ({
  page,
}) => {
  const { requests, supportRequests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    false,
    undefined,
    undefined,
    undefined,
    null,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await expect.poll(() => supportRequests.length).toBe(1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "APIs");
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, supportRequests[0], {
    apis: [{ id: "older-api" }],
    supported: true,
  });
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toHaveCount(0);
  await respond(page, requests[1], undefined, {
    code: "connection",
    message: "API read failed",
  });
  await expect(status).toHaveAttribute("state", "unavailable");
  await expect(dialog.getByRole("alert")).toHaveText("API read failed");
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toHaveCount(0);
});

test("reused API snapshots retain their error and freshness until invalidated", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const apis = views.getByRole("button", { name: "APIs", exact: true });
  const status = viewStatus(views, "APIs");
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ id: "original-api" }]);
  const title = await status.getAttribute("title");
  await apis.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], undefined, {
    code: "connection",
    message: "API refresh failed",
  });
  await expect(status).toHaveAttribute("state", "cached");

  await select(page, "A", requests, 4);
  await respond(page, requests[3], health("Camera"));
  await expect(status).toHaveAttribute("state", "cached");
  await expect(status).toHaveAttribute("title", title);
  await apis.click();
  expect(requests).toHaveLength(4);
  await expect(dialog.getByRole("alert")).toHaveText("API refresh failed");
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("original-api");

  const healthButton = views.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  await healthButton.click();
  await healthButton.click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], {
    ...health("Camera"),
    firmware_version: "2",
  });
  await expect(status).toHaveAttribute("state", "unavailable");
  await expect(status).not.toHaveAttribute("title");
  await apis.click();
  await expect.poll(() => requests.length).toBe(6);
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await respond(page, requests[5], []);
  await expect(status).toHaveAttribute("state", "fresh");
});

test("obsolete APIs errors do not change the view status", async ({ page }) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "APIs");
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await respond(page, requests[1], undefined, {
    code: "connection",
    message: "Obsolete API error",
  });
  await expect(status).toHaveAttribute("state", "unavailable");
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  expect(requests).toHaveLength(2);
  await expect(dialog.getByRole("alert")).toHaveText("Obsolete API error");
  await dialog.getByRole("button", { name: "Retry APIs" }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], []);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
});

test("Interfaces renders results and retries failed refreshes across navigation", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const healthButton = views.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  const interfaces = views.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  const status = viewStatus(views, "Interfaces");
  await expect(status).toHaveAttribute("state", "unavailable");
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(2);
  await expect(status).toHaveAttribute("state", "fetching");
  await respond(page, requests[1], []);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(
    dialog.getByText("No interfaces reported by the device."),
  ).toBeVisible();
  await expect(dialog.locator("pre")).toHaveCount(0);
  await expect(dialog.getByRole("alert")).toHaveCount(0);

  await interfaces.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [{ name: "Light", supported: true }]);
  const title = await status.getAttribute("title");
  expect(title).toMatch(/^Last refreshed: /);
  await dialog.getByRole("button", { name: "Light", exact: true }).click();
  await expect.poll(() => requests.length).toBe(4);
  await expect(status).toHaveAttribute("state", "fresh");
  await respond(page, requests[3], { enabled: true });
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"enabled": true',
  );
  await closeInterfaceDetails(page);
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(5);
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(
    dialog.getByRole("list", { name: "Interfaces", exact: true }),
  ).toContainText("Light");
  await respond(page, requests[4], undefined, {
    code: "connection",
    message: "Interfaces refresh failed",
  });
  await expect(status).toHaveAttribute("state", "cached");
  await expect(status).toHaveAttribute("title", title);
  await expect(
    dialog.getByRole("list", { name: "Interfaces", exact: true }),
  ).toContainText("Light");
  await healthButton.click();
  await interfaces.click();
  expect(requests).toHaveLength(5);
  await expect(dialog.getByRole("alert")).toHaveText(
    "Interfaces refresh failed",
  );
  await expect(
    dialog.getByRole("list", { name: "Interfaces", exact: true }),
  ).toContainText("Light");
  await dialog.getByRole("button", { name: "Retry interfaces" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], [{ name: "Sensor", supported: true }]);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(dialog.getByRole("button", { name: "Sensor" })).toBeVisible();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(
    dialog.getByRole("list", { name: "Interfaces", exact: true }),
  ).toContainText("Sensor");
});

test("Interfaces list reconnect keeps data and refreshes the active list", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const status = viewStatus(views, "Interfaces");
  await views.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "Light", supported: true }]);
  await expect(status).toHaveAttribute("state", "fresh");
  sockets[0].close({ code: 1001 });
  await expect(status).toHaveAttribute("state", "cached");
  await expect(dialog.getByRole("button", { name: "Light" })).toBeVisible();
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/interfaces", device: "A" });
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(dialog.getByRole("button", { name: "Light" })).toBeVisible();
  await respond(page, requests[2], [{ name: "Sensor", supported: true }]);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(dialog.getByRole("button", { name: "Sensor" })).toBeVisible();
});

test("inactive Interfaces stays cached after reconnect until explicitly refreshed", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const interfaces = views.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  const status = viewStatus(views, "Interfaces");
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "Light", supported: true }]);
  await views
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await expect(status).toHaveAttribute("state", "fresh");
  sockets[0].close({ code: 1001 });
  await expect(status).toHaveAttribute("state", "cached");
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/health", device: "A" });
  await respond(page, requests[2], health("Camera"));
  await interfaces.click();
  expect(requests).toHaveLength(3);
  await expect(status).toHaveAttribute("state", "cached");
  await expect(dialog.getByRole("button", { name: "Light" })).toBeVisible();
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], []);
  await expect(status).toHaveAttribute("state", "fresh");
});

test("api_discovery opens APIs and shares its data, pending refresh, and errors", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const interfaces = views.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  const apis = views.getByRole("button", { name: "APIs", exact: true });
  const status = viewStatus(views, "APIs");
  const outline = views
    .locator("axis-button")
    .filter({ hasText: "APIs" })
    .locator(".busy-outline rect");
  const shortcut = dialog.getByRole("button", {
    name: "api_discovery",
    exact: true,
  });
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "api_discovery", supported: true },
  ]);
  await expect(
    dialog.locator("axis-button.api-trigger axis-view-status"),
  ).toHaveCount(0);
  await shortcut.click();
  await expect(apis).toBeFocused();
  await expect(apis).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/apis", device: "A" });
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(outline).toBeVisible();
  await respond(page, requests[2], [
    { id: "light-control", name: "Light control", version: "1.0" },
  ]);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("Light control");
  await expect(outline).toHaveCount(0);

  await interfaces.click();
  await shortcut.click();
  await expect(apis).toBeFocused();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("Light control");
  expect(requests).toHaveLength(3);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(outline).toHaveCount(0);

  await apis.click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({ type: "device/apis", device: "A" });
  await interfaces.click();
  await shortcut.click();
  expect(requests).toHaveLength(4);
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(outline).toBeVisible();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("Light control");
  await respond(page, requests[3], undefined, {
    code: "connection",
    message: "API discovery unavailable",
  });
  await expect(status).toHaveAttribute("state", "cached");
  await expect(outline).toHaveCount(0);
  await interfaces.click();
  await shortcut.click();
  expect(requests).toHaveLength(4);
  await expect(dialog.getByRole("alert")).toHaveText(
    "API discovery unavailable",
  );
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("Light control");
  await dialog.getByRole("button", { name: "Retry APIs" }).click();
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4]).toMatchObject({ type: "device/apis", device: "A" });
  await respond(page, requests[4], []);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(
    dialog.getByText("No APIs reported by the device."),
  ).toBeVisible();
});

test("basic_device_info opens Device information and shares cached data, refreshes, and errors", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Original device"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const information = views.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  const interfaces = views.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  const status = viewStatus(views, "Device information");
  const outline = views
    .locator("axis-button")
    .filter({ hasText: "Device information" })
    .locator(".busy-outline rect");
  const shortcut = dialog.getByRole("button", {
    name: "Basic Device Info",
    exact: true,
  });
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "basic_device_info", supported: true },
  ]);
  await expect(shortcut).toHaveAccessibleDescription(
    /Opens Device information/,
  );
  await expect(
    dialog.locator(
      'axis-button[data-interface="basic_device_info"] axis-view-status',
    ),
  ).toHaveCount(0);
  await shortcut.click();
  await expect(information).toBeFocused();
  await expect(information).toHaveAttribute("aria-pressed", "true");
  await expect(
    dialog.getByRole("heading", { name: "Device information" }),
  ).toBeVisible();
  await expect(dialog.getByText("Original device")).toBeVisible();
  await expect(interfaceDetails(page)).not.toBeVisible();
  expect(requests).toHaveLength(2);

  await information.click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/health", device: "A" });
  await interfaces.click();
  await shortcut.click();
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(outline).toBeVisible();
  expect(requests).toHaveLength(3);
  await respond(page, requests[2], undefined, {
    code: "connection",
    message: "Device information unavailable",
  });
  await expect(status).toHaveAttribute("state", "cached");
  await expect(outline).toHaveCount(0);
  await interfaces.click();
  await shortcut.click();
  expect(requests).toHaveLength(3);
  await expect(dialog.getByRole("alert")).toHaveText(
    "Device information unavailable",
  );
  await expect(dialog.getByText("Original device")).toBeVisible();
  await dialog
    .getByRole("button", { name: "Retry device information", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({ type: "device/health", device: "A" });
  await respond(page, requests[3], health("Updated device"));
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(dialog.getByText("Updated device")).toBeVisible();
  expect(requests.some((request) => request.type === "device/read")).toBe(
    false,
  );
});

test("Device information shows every cached and live Basic Device Info property on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 600 });
  const information = {
    architecture: "aarch64",
    brand: "AXIS",
    build_date: "2026-11-01",
    firmware_version: "12.5",
    hardware_id: "HW-123",
    product_full_name: "AXIS M1234 Network Camera",
    product_number: "M1234",
    product_short_name: "AXIS M1234",
    product_type: "Network Camera",
    product_variant: "",
    serial_number: "A",
    soc: "ARTPEC-9",
    soc_serial_number: "SOC-456",
    web_url: `https://www.axis.com/products/${"long-path-".repeat(20)}`,
  };
  const result = {
    ...health(information.product_full_name),
    device_information: information,
    firmware_version: information.firmware_version,
    model: information.product_number,
    serial: information.serial_number,
  };
  const { requests } = await openAppWithCache(page, {
    A: { health: { refreshed_at: 1700000000000, data: result } },
  });
  await select(page, "A", requests, 1);
  const component = page.locator("axis-device-health");
  await expect(
    component.getByText(information.soc_serial_number, { exact: true }),
  ).toBeVisible();
  await respond(page, requests[0], result);
  await expect(component.locator("dt")).toHaveCount(15);
  for (const [label, value] of [
    ["Serial", information.serial_number],
    ["Product", information.product_full_name],
    ["Model", information.product_number],
    ["Firmware", information.firmware_version],
    ["Architecture", information.architecture],
    ["Brand", information.brand],
    ["Build date", information.build_date],
    ["Hardware ID", information.hardware_id],
    ["Product short name", information.product_short_name],
    ["Product type", information.product_type],
    ["Product variant", "Not reported"],
    ["SoC", information.soc],
    ["SoC serial number", information.soc_serial_number],
    ["Web URL", information.web_url],
  ]) {
    await expect(
      component
        .locator("dt", { hasText: new RegExp(`^${label}$`) })
        .locator("+ dd"),
    ).toHaveText(value);
  }
  await expect(component.getByRole("link")).toHaveCount(0);
  expect(
    await component.evaluate((element) => element.scrollWidth),
  ).toBeLessThanOrEqual(390);
  expect(requests).toHaveLength(1);
  await page
    .getByRole("button", { name: "Device information", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], {
    ...health(""),
    model: "",
    firmware_version: "",
    serial: "",
    device_information: Object.fromEntries(
      Object.keys(information).map((key) => [key, ""]),
    ),
  });
  await expect(
    component.getByText("Not reported", { exact: true }),
  ).toHaveCount(14);
});

test("interface results keep separate status, errors, and cached values", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 600 });
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  await views.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    {
      name: "Light",
      supported: true,
      api_id: "light-control",
      api_version: "1.2",
      initialized: true,
      items: 2,
      listed: true,
      probe_attempted: true,
      probe_succeeded: true,
    },
    {
      name: "Sensor",
      supported: true,
      initialized: false,
      items: 0,
      listed: false,
      probe_attempted: false,
    },
    {
      name: "Unsupported",
      supported: false,
      probe_attempted: true,
      probe_succeeded: false,
    },
    { name: "applications", supported: true },
  ]);
  const list = dialog.getByRole("list", { name: "Interfaces", exact: true });
  await expect(
    list.locator("axis-button > .application-info > .view-label"),
  ).toHaveText(["applications", "Light", "Sensor"]);
  await dialog.locator(".unsupported-interfaces summary").click();
  const light = dialog.getByRole("button", { name: "Light", exact: true });
  const sensor = dialog.getByRole("button", { name: "Sensor", exact: true });
  const lightStatus = viewStatus(dialog, "Light");
  const sensorStatus = viewStatus(dialog, "Sensor");
  await expect(sensor).toHaveAccessibleDescription(
    /Not initialized.*0 items.*Not advertised.*Not probed/,
  );
  await expect(light).toHaveAccessibleDescription(
    /Supported.*API: light-control.*Version 1\.2.*Initialized.*2 items.*Advertised.*Probe succeeded/,
  );
  const lightRow = list.locator('axis-button[data-interface="Light"]');
  await expect(lightRow).toContainText("API: light-control");
  await expect(lightRow).toContainText("Version 1.2");
  await expect(lightRow).toContainText("Initialized");
  await expect(lightRow).toContainText("2 items");
  await expect(lightRow).toContainText("Probe succeeded");
  await expect(
    dialog.getByRole("button", { name: "Unsupported", exact: true }),
  ).toBeDisabled();
  await expect(
    dialog.getByRole("button", { name: "Unsupported", exact: true }),
  ).toHaveAccessibleDescription(/Unsupported.*Probe failed/);
  const rowBounds = await light.boundingBox();
  expect(rowBounds.x).toBeGreaterThanOrEqual(0);
  expect(rowBounds.x + rowBounds.width).toBeLessThanOrEqual(390);
  await expect(dialog.locator("pre")).toHaveCount(0);
  await expect(lightStatus).toHaveAttribute("state", "unavailable");
  await expect(sensorStatus).toHaveAttribute("state", "unavailable");
  await expect(viewStatus(dialog, "Unsupported")).toHaveAttribute(
    "state",
    "unavailable",
  );
  await expect(
    dialog.locator("axis-button.application-trigger axis-view-status"),
  ).toHaveCount(0);

  await light.click();
  const details = interfaceDetails(page);
  await expect(details).toHaveAccessibleName("Interface: Light");
  const modalBounds = await details.boundingBox();
  expect(modalBounds.x).toBeGreaterThanOrEqual(0);
  expect(modalBounds.x + modalBounds.width).toBeLessThanOrEqual(390);
  expect(modalBounds.y + modalBounds.height).toBeLessThanOrEqual(600);
  await expect(
    details.getByRole("button", { name: "Close", exact: true }),
  ).toBeFocused();
  await expect(details.getByRole("status")).toHaveText("Reading interface…");
  await expect(dialog).toHaveAttribute("data-covered");
  await expect.poll(() => requests.length).toBe(3);
  await expect(lightStatus).toHaveAttribute("state", "fetching");
  await expect(viewStatus(views, "Interfaces")).toHaveAttribute(
    "state",
    "fresh",
  );
  await respond(page, requests[2], undefined, {
    code: "connection",
    message: "Light unavailable",
  });
  await expect(lightStatus).toHaveAttribute("state", "unavailable");
  await expect(details.getByRole("alert")).toHaveText("Light unavailable");
  await closeInterfaceDetails(page);
  await expect(light).toBeFocused();
  await sensor.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], { level: 2 });
  await expect(sensorStatus).toHaveAttribute("state", "fresh");
  await expect(details.getByRole("alert")).toHaveCount(0);
  await closeInterfaceDetails(page);
  await light.click();
  expect(requests).toHaveLength(4);
  await expect(details.getByRole("alert")).toHaveText("Light unavailable");
  await details.getByRole("button", { name: "Retry Light" }).click();
  await expect.poll(() => requests.length).toBe(5);
  await expect(details.getByRole("alert")).toHaveText("Light unavailable");
  await respond(page, requests[4], null);
  await expect(lightStatus).toHaveAttribute("state", "fresh");
  await expect(details.locator("pre")).toHaveText("null");
  const title = await lightStatus.getAttribute("title");
  expect(title).toMatch(/^Last refreshed: /);
  await closeInterfaceDetails(page);
  await lightStatus.hover();
  const line = await lightStatus.boundingBox();
  const box = await light.boundingBox();
  expect(line.y + line.height).toBeLessThanOrEqual(box.y + box.height);

  await light.click();
  expect(requests).toHaveLength(5);
  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await expect(details.locator("pre")).toHaveText("null");
  await respond(page, requests[5], undefined, {
    code: "connection",
    message: "Light refresh failed",
  });
  await expect(lightStatus).toHaveAttribute("state", "cached");
  await expect(lightStatus).toHaveAttribute("title", title);
  await expect(details.locator("pre")).toHaveText("null");
  await closeInterfaceDetails(page);
  await sensor.click();
  await expect(sensorStatus).toHaveAttribute("state", "fresh");
  await closeInterfaceDetails(page);
  await light.click();
  expect(requests).toHaveLength(6);
  await expect(details.getByRole("alert")).toHaveText("Light refresh failed");
  await details.getByRole("button", { name: "Retry Light" }).click();
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], { enabled: true });
  await expect(lightStatus).toHaveAttribute("state", "fresh");
  await expect(details.locator("pre")).toContainText('"enabled": true');
  await expect(details.getByRole("alert")).toHaveCount(0);
});

test("closing interface details keeps reads in flight and reconnect refreshes the list", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "Light", supported: true }]);
  const light = dialog.getByRole("button", { name: "Light", exact: true });
  await light.click();
  await expect.poll(() => requests.length).toBe(3);
  await page.keyboard.press("Escape");
  await expect(interfaceDetails(page)).not.toBeVisible();
  await expect(light).toBeFocused();
  await expect(light).toHaveAttribute("aria-busy", "true");
  await light.click();
  expect(requests).toHaveLength(3);
  await closeInterfaceDetails(page);
  await respond(page, requests[2], { enabled: true });
  await expect(interfaceDetails(page)).not.toBeVisible();
  await expect(light).not.toHaveAttribute("aria-busy");
  await expect(light).toBeFocused();
  sockets[0].close({ code: 1001 });
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({ type: "device/interfaces", device: "A" });
  await respond(page, requests[3], [{ name: "Light", supported: true }]);
  await expect(interfaceDetails(page)).not.toBeVisible();
  await expect(dialog.locator("pre")).toHaveCount(0);
  await light.click();
  expect(requests).toHaveLength(4);
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"enabled": true',
  );
});

test("reconnect refreshes only the selected interface result", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "Light", supported: true },
    { name: "Sensor", supported: true },
  ]);
  const light = dialog.getByRole("button", { name: "Light", exact: true });
  const sensor = dialog.getByRole("button", { name: "Sensor", exact: true });
  const lightStatus = viewStatus(dialog, "Light");
  const sensorStatus = viewStatus(dialog, "Sensor");
  await light.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], { enabled: true });
  await closeInterfaceDetails(page);
  await sensor.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], { level: 2 });
  sockets[0].close({ code: 1001 });
  await expect(lightStatus).toHaveAttribute("state", "cached");
  await expect(sensorStatus).toHaveAttribute("state", "cached");
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"level": 2',
  );
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4]).toMatchObject({
    type: "device/read",
    device: "A",
    name: "Sensor",
  });
  await expect(sensorStatus).toHaveAttribute("state", "fetching");
  await respond(page, requests[4], undefined, {
    code: "connection",
    message: "Sensor refresh failed",
  });
  await expect(sensorStatus).toHaveAttribute("state", "cached");
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"level": 2',
  );
  await expect(interfaceDetails(page).getByRole("alert")).toHaveText(
    "Sensor refresh failed",
  );
  await closeInterfaceDetails(page);
  await light.click();
  expect(requests).toHaveLength(5);
  await expect(lightStatus).toHaveAttribute("state", "cached");
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"enabled": true',
  );
  await closeInterfaceDetails(page);
  await sensor.click();
  await expect(interfaceDetails(page).getByRole("alert")).toHaveText(
    "Sensor refresh failed",
  );
  await interfaceDetails(page)
    .getByRole("button", { name: "Retry Sensor" })
    .click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], { level: 3 });
  await expect(sensorStatus).toHaveAttribute("state", "fresh");
  await expect(lightStatus).toHaveAttribute("state", "cached");
});

test("unsupported interfaces are collapsed below supported interfaces", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const interfaces = dialog.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "z_unsupported", supported: false },
    { name: "probed", supported: true, listed: false, probe_succeeded: true },
    { name: "a_unsupported", supported: false },
    { name: "advertised", supported: true, listed: true },
  ]);
  const list = dialog.getByRole("list", { name: "Interfaces", exact: true });
  await expect
    .poll(() =>
      list
        .locator("axis-button")
        .evaluateAll((buttons) =>
          buttons.map((button) => button.dataset.interface),
        ),
    )
    .toEqual(["advertised", "probed"]);
  const section = dialog.locator("details.unsupported-interfaces");
  await expect(section).not.toHaveAttribute("open", "");
  const summary = section.locator("summary");
  await expect(summary).toHaveText("Unsupported interfaces (2)");
  await expect(
    section.locator('[data-interface="a_unsupported"]'),
  ).toBeHidden();
  await summary.focus();
  await page.keyboard.press("Enter");
  const unsupported = dialog.getByRole("list", {
    name: "Unsupported interfaces",
  });
  await expect
    .poll(() =>
      unsupported
        .locator("axis-button")
        .evaluateAll((buttons) =>
          buttons.map((button) => button.dataset.interface),
        ),
    )
    .toEqual(["a_unsupported", "z_unsupported"]);
  await expect(
    unsupported.getByRole("button", { name: "a_unsupported" }),
  ).toBeDisabled();
  await dialog.getByRole("button", { name: "probed", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], { ready: true });
  await closeInterfaceDetails(page);
  await expect(dialog.getByRole("button", { name: "probed" })).toBeFocused();

  await interfaces.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [{ name: "probed", supported: false }]);
  await expect(summary).toHaveText("Unsupported interfaces (1)");
  await expect(
    dialog.getByRole("list", { name: "Interfaces", exact: true }),
  ).toHaveCount(0);
  await expect(
    unsupported.getByRole("button", { name: "probed" }),
  ).toBeDisabled();
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], [{ name: "probed", supported: true }]);
  await expect(section).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: "probed" })).toBeVisible();
});

test("configuration catalog shows API details and raw results without extra reads", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 720 });
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "device_configuration", supported: true },
  ]);
  await dialog
    .getByRole("button", { name: "Device Configuration APIs", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/read",
    name: "device_configuration",
  });
  const mdns = {
    id: "mdnssd/v2",
    api_id: "mdnssd",
    major_version: "v2",
    version: "2.0.1",
    state: "released",
    rest_api: "/config/rest/mdnssd/v2",
    doc: "/config/discover/apis/mdnssd/v2/doc.md",
    model: "/config/discover/apis/mdnssd/v2/model.json",
    rest_openapi: "/config/discover/apis/mdnssd/v2/openapi.json",
  };
  await respond(page, requests[2], {
    "mdnssd/v2": mdns,
    "basic-device-info/v2": {
      id: "basic-device-info/v2",
      api_id: "basic-device-info",
      major_version: "v2",
      version: "2.0.0",
      state: "released",
    },
    "future-feature/v1": {
      id: "future-feature/v1",
      api_id: "future-feature",
      major_version: "v1",
    },
  });
  const details = interfaceDetails(page);
  const list = details.getByRole("list", { name: "Device Configuration APIs" });
  await expect(list.locator("axis-button")).toHaveText([
    "Basic Device Info v2 · 2.0.0 · released",
    "Future Feature v1",
    "mDNS-SD v2 · 2.0.1 · released",
  ]);
  const search = details.getByRole("searchbox", { name: "Search APIs" });
  await search.fill("mdnssd");
  await expect(search).toBeFocused();
  await expect(list.locator("axis-button")).toHaveCount(1);
  await search.fill("missing");
  await expect(details.getByText("No matching APIs.")).toBeVisible();
  await search.fill("");
  const entry = list.getByRole("button", { name: /mDNS-SD v2/ });
  await entry.click();
  const api = page.getByRole("dialog", { name: "API: mDNS-SD (v2)" });
  await expect(api).toContainText("/config/rest/mdnssd/v2");
  await expect(api).toContainText("/config/discover/apis/mdnssd/v2/model.json");
  await expect
    .poll(() =>
      api
        .locator(".dialog-content")
        .evaluate((element) => element.scrollWidth <= element.clientWidth),
    )
    .toBe(true);
  await expect(api.locator("pre")).toHaveCount(0);
  const rawApi = api.getByRole("button", { name: "Show raw data" });
  await expect(rawApi).toHaveAttribute("aria-expanded", "false");
  await rawApi.click();
  await expect(api.locator("pre")).toContainText('"api_id": "mdnssd"');
  await expect(
    api.getByRole("button", { name: "Hide raw data" }),
  ).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(api).not.toBeVisible();
  await expect(entry).toBeFocused();
  await details.getByRole("button", { name: "Show raw data" }).click();
  await expect(details.locator("pre")).toContainText('"mdnssd/v2"');
  await expect(
    details.getByText("Raw library result; sensitive fields may be omitted."),
  ).toBeVisible();
  await details.getByRole("button", { name: "Hide raw data" }).click();
  await expect(details.locator("pre")).toHaveCount(0);
  expect(requests).toHaveLength(3);

  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await entry.click();
  await respond(page, requests[3], {});
  const missing = page.getByRole("dialog", { name: "API details" });
  await expect(
    missing.getByText("This API is no longer reported."),
  ).toBeVisible();
  await missing.getByRole("button", { name: "Close" }).click();
  await expect(
    details.getByText("No Device Configuration APIs reported."),
  ).toBeVisible();
  await expect(
    details.getByRole("button", { name: "Refresh interface" }),
  ).toBeFocused();

  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], { invalid: { unexpected: true } });
  await expect(
    details.getByText(
      "Some API data could not be displayed; inspect the raw data.",
    ),
  ).toBeVisible();
  await details.getByRole("button", { name: "Show raw data" }).click();
  await expect(details.locator("pre")).toContainText('"unexpected": true');
  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], undefined, {
    code: "connection",
    message: "Catalog unavailable",
  });
  await expect(details.getByRole("alert")).toHaveText("Catalog unavailable");
  await expect(details.locator("pre")).toContainText('"unexpected": true');
  await details
    .getByRole("button", { name: "Retry Device Configuration APIs" })
    .click();
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], ["unexpected"]);
  await expect(details.locator("pre")).toContainText('"unexpected"');
  await closeInterfaceDetails(page);
  await dialog
    .getByRole("button", { name: "Device Configuration APIs", exact: true })
    .click();
  await expect(details.locator("pre")).toHaveCount(0);
  expect(requests).toHaveLength(7);
});

test("configuration resources can be fetched individually and handle stale responses", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "device_configuration", supported: true },
  ]);
  await dialog
    .getByRole("button", { name: "Device Configuration APIs" })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    "mdnssd/v2": {
      api_id: "mdnssd",
      major_version: "v2",
      rest_api: "/config/rest/mdnssd/v2",
      doc: "/config/discover/apis/mdnssd/v2/doc.md",
      model: "/config/discover/apis/mdnssd/v2/model.json",
      rest_openapi: "/config/discover/apis/mdnssd/v2/openapi.json",
    },
    "other/v1": { api_id: "other", major_version: "v1" },
  });
  const details = interfaceDetails(page);
  await details.getByRole("button", { name: /mDNS-SD v2/ }).click();
  const api = page.getByRole("dialog", { name: "API: mDNS-SD (v2)" });
  let requestCount = 3;
  for (const [label, resource, result] of [
    ["REST API", "rest_api", { status: "success", data: { enabled: true } }],
    ["Documentation", "doc", "# mDNS-SD"],
    ["Model", "model", '{"properties":{}}'],
    ["OpenAPI", "rest_openapi", '{"openapi":"3.0.0"}'],
  ]) {
    await api.getByRole("button", { name: `Fetch ${label}` }).click();
    requestCount++;
    await expect.poll(() => requests.length).toBe(requestCount);
    const request = requests.at(-1);
    expect(request).toMatchObject({
      type: "device/configuration-resource",
      api_id: "mdnssd",
      version: "v2",
      resource,
    });
    await expect(api.getByRole("status")).toHaveText("Reading from device…");
    await respond(page, request, result);
    await expect(
      api.getByRole("region", { name: "Fetched resource" }),
    ).toContainText(typeof result === "string" ? result : '"enabled": true');
  }
  await api.getByRole("button", { name: "Fetch Model" }).click();
  await expect.poll(() => requests.length).toBe(8);
  await respond(page, requests[7], undefined, {
    code: "connection",
    message: "Model unavailable",
  });
  await expect(api.getByRole("alert")).toHaveText("Model unavailable");
  await api.getByRole("button", { name: "Fetch Documentation" }).click();
  await expect.poll(() => requests.length).toBe(9);
  await api.getByRole("button", { name: "Fetch OpenAPI" }).click();
  await expect.poll(() => requests.length).toBe(10);
  await respond(page, requests[9], "new result");
  await respond(page, requests[8], "stale result");
  await expect(
    api.getByRole("region", { name: "Fetched resource" }),
  ).toContainText("new result");
  await expect(api).not.toContainText("stale result");
  await api.getByRole("button", { name: "Fetch REST API" }).click();
  await expect.poll(() => requests.length).toBe(11);
  await api.getByRole("button", { name: "Close" }).click();
  await details.getByRole("button", { name: /Other v1/ }).click();
  const other = page.getByRole("dialog", { name: "API: Other (v1)" });
  await respond(page, requests[10], { stale: true });
  await expect(other).not.toContainText("stale");
  await expect(other.getByRole("button", { name: /Fetch/ })).toHaveCount(0);
});

test("configuration interface with unknown availability can be retried", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  const name = "device_configuration.basic_device_info";
  await respond(page, requests[1], [
    {
      name,
      supported: false,
      availability: "unknown",
      discovery_error: "permission",
      configuration_api_id: "basic-device-info",
      api_id: "",
      api_version: "",
      initialized: false,
      items: 0,
      listed: false,
      probe_attempted: false,
      probe_succeeded: false,
    },
  ]);
  const label = "Basic Device Info configuration";
  const entry = dialog.getByRole("button", { name: label, exact: true });
  await expect(entry).toBeEnabled();
  await expect(
    dialog.locator(`axis-button[data-interface="${name}"]`),
  ).toContainText(
    "Anonymous access (read-only) · Device Configuration · Availability unknown; discovery permission denied",
  );
  await expect(entry).not.toHaveAttribute("title", /v\d/);
  await expect(entry).toHaveAttribute(
    "title",
    /Availability unknown; discovery permission denied.*API: basic-device-info.*Advertisement unknown/,
  );
  await entry.click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/read", name });
  await respond(page, requests[2], undefined, {
    code: "permission",
    message: "Permission denied",
  });
  await expect(interfaceDetails(page).getByRole("alert")).toHaveText(
    "Permission denied",
  );
  await expect(interfaceDetails(page)).toHaveAccessibleName(
    `Interface: ${label}`,
  );
  await interfaceDetails(page)
    .getByRole("button", { name: `Retry ${label}` })
    .click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], { 0: { allow_anonymous: false } });
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"allow_anonymous": false',
  );
  await closeInterfaceDetails(page);
  await expect(entry).toBeFocused();
});

test("basic device info interfaces are flat and retain separate actions and support", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const interfaces = dialog.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(2);
  const cgi = {
    name: "basic_device_info",
    supported: true,
    api_id: "basic-device-info",
    api_version: "1.1",
  };
  const configuration = {
    name: "device_configuration.basic_device_info",
    supported: true,
    configuration_api_id: "basic-device-info",
    api_version: "2.0.0",
  };
  await respond(page, requests[1], [
    configuration,
    cgi,
    {
      name: "device_configuration.future_feature",
      configuration_api_id: "future-feature",
      supported: true,
    },
  ]);
  const list = dialog.getByRole("list", { name: "Interfaces", exact: true });
  const information = list.getByRole("button", {
    name: "Basic Device Info",
    exact: true,
  });
  const anonymous = list.getByRole("button", {
    name: "Basic Device Info configuration",
    exact: true,
  });
  await expect(
    list.locator(
      ':scope > li > axis-button[data-interface="basic_device_info"]',
    ),
  ).toContainText("Device information · CGI · v1.1 · Supported");
  await expect(
    list.locator(
      ':scope > li > axis-button[data-interface="device_configuration.basic_device_info"]',
    ),
  ).toContainText(
    "Anonymous access (read-only) · Device Configuration · v2.0.0 · Supported",
  );
  await expect(list.locator("ul")).toHaveCount(0);
  await expect(
    dialog.locator(
      'axis-button[data-interface="device_configuration.future_feature"]',
    ),
  ).toContainText("Device Configuration · Supported");
  await anonymous.click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/read",
    name: configuration.name,
  });
  await respond(page, requests[2], { 0: { allow_anonymous: true } });
  await closeInterfaceDetails(page);
  await expect(anonymous).toBeFocused();
  await information.click();
  await expect(
    dialog.getByRole("heading", { name: "Device information" }),
  ).toBeVisible();
  expect(requests).toHaveLength(3);

  await interfaces.click();
  await expect.poll(() => requests.length).toBe(3);
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [
    cgi,
    { ...configuration, supported: false },
  ]);
  await expect(information).toBeEnabled();
  const unsupported = dialog.locator("details.unsupported-interfaces");
  await expect(unsupported.locator("summary")).toHaveText(
    "Unsupported interfaces (1)",
  );
  await unsupported.locator("summary").click();
  await expect(
    unsupported.getByRole("button", {
      name: "Basic Device Info configuration",
    }),
  ).toBeDisabled();
});

test("mDNS-SD settings can be edited one property at a time", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  const name = "device_configuration.mdnssd";
  await respond(page, requests[1], [
    {
      name,
      supported: true,
      availability: "supported",
      configuration_api_id: "mdnssd",
      api_version: "2.0.0",
      initialized: true,
      items: 1,
      listed: true,
      probe_attempted: true,
      probe_succeeded: true,
    },
  ]);
  const entry = dialog.getByRole("button", { name: "mDNS-SD", exact: true });
  await expect(
    dialog.locator(`axis-button[data-interface="${name}"]`),
  ).toContainText("Device Configuration · v2.0.0 · Supported");
  await entry.click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/read", name });
  await respond(page, requests[2], {
    0: { id: "0", enabled: true, friendly_name: "Camera" },
  });
  const details = interfaceDetails(page);
  await expect(details).toHaveAccessibleName("Interface: mDNS-SD");
  await expect(details.getByLabel("Enable mDNS-SD")).toBeChecked();
  await expect(details.getByLabel("Friendly name")).toHaveValue("Camera");
  await expect(
    details.getByRole("button", { name: /Read |Edit / }),
  ).toHaveCount(0);
  await details.getByLabel("Friendly name").fill("Front door");
  await details.getByLabel("Enable mDNS-SD").uncheck();
  await expect(details).toContainText("harder to discover");
  await details.getByRole("button", { name: "Save friendly name" }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/mdnssd-setting",
    field: "friendly_name",
    previous: { enabled: true, friendly_name: "Camera" },
    value: "Front door",
    confirmed: true,
  });
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], {
    0: { id: "0", enabled: true, friendly_name: "Front door" },
  });
  await expect(details.getByLabel("Friendly name")).toHaveValue("Front door");
  await expect(details.getByLabel("Enable mDNS-SD")).not.toBeChecked();
  await expect(details).toContainText("harder to discover");
  await details.getByRole("button", { name: "Save enabled state" }).click();
  await expect.poll(() => requests.length).toBe(6);
  expect(requests[5]).toMatchObject({
    type: "device/mdnssd-setting",
    field: "enabled",
    previous: { enabled: true, friendly_name: "Front door" },
    value: false,
  });
  await respond(page, requests[5], undefined, {
    code: "permission",
    message: "Permission denied",
  });
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], undefined, {
    code: "connection",
    message: "Offline",
  });
  await expect(details.getByText("Permission denied")).toBeVisible();
  await expect(details.getByLabel("Enable mDNS-SD")).toBeDisabled();
});

test("mDNS-SD retains drafts when the other setting changes during a save", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "device_configuration.mdnssd", supported: true },
  ]);
  await dialog.getByRole("button", { name: "mDNS-SD", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    0: { id: "0", enabled: true, friendly_name: "Camera" },
  });
  const details = interfaceDetails(page);
  await details.getByLabel("Friendly name").fill("Front");
  await details.getByLabel("Enable mDNS-SD").uncheck();
  await details.getByRole("button", { name: "Save friendly name" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], {
    0: { id: "0", enabled: false, friendly_name: "Front" },
  });
  await expect(details.getByRole("alert")).toContainText(
    "Another unsaved change needs review",
  );
  await expect(
    details.getByRole("button", { name: "Save enabled state" }),
  ).toBeDisabled();
  await details.getByRole("button", { name: "Discard changes" }).click();
  await expect(details.getByLabel("Enable mDNS-SD")).not.toBeChecked();
  await expect(details.getByLabel("Friendly name")).toHaveValue("Front");
  expect(requests).toHaveLength(5);
});

test("mDNS-SD preserves a draft but blocks saving after a reconnect changes settings", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "device_configuration.mdnssd", supported: true },
  ]);
  await dialog.getByRole("button", { name: "mDNS-SD", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    0: { id: "0", enabled: true, friendly_name: "Camera" },
  });
  const details = interfaceDetails(page);
  await details.getByLabel("Friendly name").fill("My draft");
  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], {
    0: { id: "0", enabled: true, friendly_name: "Camera" },
  });
  await expect(details.getByLabel("Friendly name")).toHaveValue("My draft");
  sockets[0].close({ code: 1001 });
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], {
    0: { id: "0", enabled: false, friendly_name: "Camera" },
  });
  await expect(details.getByLabel("Enable mDNS-SD")).not.toBeChecked();
  await expect(details.getByLabel("Friendly name")).toHaveValue("My draft");
  await expect(details.getByRole("alert")).toContainText(
    "Settings changed since editing",
  );
  await expect(
    details.getByRole("button", { name: "Save friendly name" }),
  ).toBeDisabled();
  await details.getByRole("button", { name: "Discard changes" }).click();
  await expect(details.getByLabel("Friendly name")).toHaveValue("Camera");
  expect(requests).toHaveLength(5);
});

test("mDNS-SD confirmed device discovery", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "device_configuration.mdnssd", supported: true },
  ]);
  await dialog.getByRole("button", { name: "mDNS-SD", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    0: { id: "0", enabled: true, friendly_name: "Camera" },
  });
  const details = interfaceDetails(page);
  const scan = details.getByRole("region", { name: "mDNS-SD discovery" });
  await scan
    .getByLabel("Service types (comma-separated)")
    .fill("_http._tcp, _axis-video._tcp");
  const duration = scan.getByLabel("Scan duration (seconds)");
  await duration.fill("16");
  await expect(
    scan.getByRole("button", { name: "Review scan" }),
  ).toBeDisabled();
  await duration.fill("3");
  await scan.getByRole("button", { name: "Review scan" }).click();
  await expect(scan).toContainText("Confirm a 3-second scan");
  expect(requests).toHaveLength(3);
  await scan.getByRole("button", { name: "Cancel scan" }).click();
  await scan.getByRole("button", { name: "Review scan" }).click();
  await scan.getByRole("button", { name: "Confirm scan" }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/mdnssd-discover",
    services: ["_http._tcp", "_axis-video._tcp"],
    scan_seconds: 3,
    confirmed: true,
  });
  await expect(scan.getByRole("status")).toContainText("scanning");
  await expect(
    scan.getByRole("button", { name: "Review scan" }),
  ).toBeDisabled();
  await respond(page, requests[3], [
    {
      friendly_name: "Door camera",
      hostname: "door.local",
      interface: "eth0",
      ipv4_address: ["192.0.2.1"],
      ipv6_address: ["fe80::1"],
      device_services: [{ name: "_http._tcp", port: 80, txt: "key=value" }],
    },
  ]);
  await expect(scan).toContainText("Door camera");
  await expect(scan).toContainText("door.local");
  await expect(scan).toContainText("192.0.2.1");
  await expect(scan).toContainText("fe80::1");
  await expect(scan).toContainText("_http._tcp");
  await expect(scan).toContainText("key=value");
  await expect
    .poll(() =>
      details
        .locator(".dialog-content")
        .evaluate((element) => element.scrollWidth <= element.clientWidth),
    )
    .toBe(true);
  await scan.getByLabel("Service types (comma-separated)").fill("");
  await scan.getByRole("button", { name: "Review scan" }).click();
  await expect(scan).toContainText("empty service list");
  await scan.getByRole("button", { name: "Confirm scan" }).click();
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4].services).toEqual([]);
  await respond(page, requests[4], []);
  await expect(scan).toContainText("No devices found.");
  await scan.getByRole("button", { name: "Review scan" }).click();
  await scan.getByRole("button", { name: "Confirm scan" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], undefined, {
    code: "timeout",
    message: "mDNS-SD discovery outcome is unknown.",
  });
  await expect(scan.getByRole("alert")).toContainText("outcome is unknown");
  await scan.getByRole("button", { name: "Review scan" }).click();
  await scan.getByRole("button", { name: "Confirm scan" }).click();
  await expect.poll(() => requests.length).toBe(7);
  await closeInterfaceDetails(page);
  await dialog.getByRole("button", { name: "mDNS-SD", exact: true }).click();
  const reopened = interfaceDetails(page);
  await expect(
    reopened.getByRole("button", { name: "Review scan" }),
  ).toBeDisabled();
  await respond(page, requests[6], []);
  await expect(
    reopened.getByRole("button", { name: "Review scan" }),
  ).toBeEnabled();
  await expect(reopened).not.toContainText("No devices found.");
  expect(requests).toHaveLength(7);
});

test("interface list refresh drops results for unavailable interfaces", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const interfaces = dialog.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "Light", supported: true }]);
  await dialog.getByRole("button", { name: "Light", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], { enabled: true });
  await closeInterfaceDetails(page);
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [{ name: "Light", supported: false }]);
  await expect(viewStatus(dialog, "Light")).toHaveAttribute(
    "state",
    "unavailable",
  );
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], [{ name: "Light", supported: true }]);
  await expect(viewStatus(dialog, "Light")).toHaveAttribute(
    "state",
    "unavailable",
  );
  await dialog.getByRole("button", { name: "Light", exact: true }).click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], { enabled: false });
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"enabled": false',
  );
});

test("firmware changes discard cached API and interface errors before reopening", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const apis = views.getByRole("button", { name: "APIs", exact: true });
  const interfaces = views.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  await apis.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], undefined, {
    code: "connection",
    message: "Old API error",
  });
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], []);
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], undefined, {
    code: "connection",
    message: "Old interface error",
  });

  await select(page, "A", requests, 6);
  await respond(page, requests[5], {
    ...health("Camera"),
    firmware_version: "2",
  });
  await expect(viewStatus(views, "APIs")).toHaveAttribute(
    "state",
    "unavailable",
  );
  await expect(viewStatus(views, "APIs")).not.toHaveAttribute("title");
  await expect(viewStatus(views, "Interfaces")).toHaveAttribute(
    "state",
    "unavailable",
  );
  await expect(viewStatus(views, "Interfaces")).not.toHaveAttribute("title");
  await apis.click();
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], []);
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(8);
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await respond(page, requests[7], []);
  await expect(viewStatus(views, "Interfaces")).toHaveAttribute(
    "state",
    "fresh",
  );
});

test("APIs combine discovery sources and filter them without fetching", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const navigation = dialog.getByRole("navigation", { name: "Device views" });
  const apis = navigation.getByRole("button", { name: "APIs", exact: true });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { id: "device-config", name: "Device Configuration", version: "1" },
    { id: "mdnssd", name: "mDNS-SD", version: "1" },
  ]);
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/read",
    name: "device_configuration",
  });
  const catalog = {
    "mdnssd/v2": {
      api_id: "mdnssd",
      major_version: "v2",
      version: "2.0.1",
      state: "released",
      doc: "/config/discover/apis/mdnssd/v2/doc.md",
    },
    "future/v1": { api_id: "future", major_version: "v1" },
  };
  await respond(page, requests[2], catalog);
  const list = dialog.getByRole("list", { name: "APIs", exact: true });
  await expect(list.locator("axis-button")).toHaveCount(4);
  const configuration = dialog.getByRole("checkbox", {
    name: "Device Configuration",
  });
  const discovery = dialog.getByRole("checkbox", { name: "API Discovery" });
  const mdns = list.locator('axis-button[data-configuration-api="mdnssd/v2"]');
  await expect(mdns).toContainText("Device Configuration");
  await expect(mdns).toContainText("2.0.1");
  await configuration.uncheck();
  await expect(list.locator("axis-button")).toHaveCount(2);
  await discovery.uncheck();
  await expect(list.locator("axis-button")).toHaveCount(0);
  await configuration.check();
  await expect(list.locator("axis-button")).toHaveCount(2);
  expect(requests).toHaveLength(3);
  await mdns.click();
  const details = page.getByRole("dialog", { name: "API: mDNS-SD (v2)" });
  await expect(details).toContainText("/config/discover/apis/mdnssd/v2/doc.md");
  await details.getByRole("button", { name: "Close" }).click();
  await expect(mdns).toBeFocused();
  await discovery.check();

  await apis.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [
    { id: "device-config", name: "Device Configuration" },
  ]);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], undefined, {
    code: "connection",
    message: "Catalog unavailable",
  });
  await expect(dialog.getByRole("alert")).toContainText("Catalog unavailable");
  await expect(mdns).toBeVisible();
  await dialog
    .getByRole("button", { name: "Retry Device Configuration" })
    .click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], catalog);
  await expect(dialog.getByRole("alert")).toHaveCount(0);

  await apis.click();
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], [{ id: "other", name: "Other" }]);
  await expect(list.locator("axis-button")).toHaveCount(1);
  expect(requests).toHaveLength(7);
});

test("APIs load configuration from a reused discovery snapshot and ignore obsolete catalog reads", async ({
  page,
}) => {
  const { requests, supportRequests } = await openApp(
    page,
    undefined,
    undefined,
    false,
    undefined,
    false,
    undefined,
    undefined,
    undefined,
    null,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  await expect.poll(() => supportRequests.length).toBe(1);
  await respond(page, supportRequests[0], {
    apis: [{ id: "device-config", name: "Device Configuration" }],
    supported: true,
  });
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const apis = dialog
    .getByRole("navigation", { name: "Device views" })
    .getByRole("button", { name: "APIs", exact: true });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({
    type: "device/read",
    name: "device_configuration",
  });
  await apis.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [{ id: "other", name: "Other" }]);
  await respond(page, requests[1], {
    "future/v1": { api_id: "future", major_version: "v1" },
  });
  const list = dialog.getByRole("list", { name: "APIs", exact: true });
  await expect(list.locator("axis-button")).toHaveCount(1);
  await expect(list).not.toContainText("Future");

  await apis.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [
    { id: "device-config", name: "Device Configuration" },
  ]);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], {});
  await expect(list).not.toContainText("Future");
});

test("API buttons without an implementation open only safe documentation URLs in a new tab", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 600 });
  const { requests } = await openApp(page);
  const documentation =
    "https://developer.axis.com/vapix/applications/application-api/";
  await page.context().route(documentation, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<title>API docs</title>",
    }),
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    {
      id: "custom-api",
      name: "Application",
      version: "1.2",
      status: "released",
      doc_link: documentation,
    },
    { id: "invalid", name: "Invalid", doc_link: "javascript:alert(1)" },
    {
      id: "credentials",
      name: "Credentials",
      doc_link: "https://user:pass@example.com/",
    },
    { id: "missing", name: "Missing", doc_link: "" },
    { id: "id-only" },
    { id: "relative", name: "Relative", doc_link: "/documentation" },
    { id: "file", name: "File", doc_link: "file:///tmp/documentation" },
    { id: "http", name: "HTTP", doc_link: "http://example.com/api" },
  ]);
  const list = dialog.getByRole("list", { name: "APIs", exact: true });
  await expect(list.getByRole("listitem")).toHaveCount(8);
  await expect(list.locator(".application-info > span:first-child")).toHaveText(
    [
      "Application",
      "Credentials",
      "File",
      "HTTP",
      "id-only",
      "Invalid",
      "Missing",
      "Relative",
    ],
  );
  const link = list.getByRole("link", { name: /^Application / });
  const application = list.getByRole("listitem").filter({
    has: page.getByRole("link", { name: /^Application / }),
  });
  await expect(application).toContainText("ID: custom-api");
  await expect(application).toContainText("Version 1.2");
  await expect(application).toContainText("Status: released");
  await expect(application).toContainText(documentation);
  await expect(link).toHaveAttribute("href", documentation);
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  await expect(list.getByRole("link")).toHaveCount(2);
  await expect(list.getByRole("link", { name: /^HTTP / })).toHaveAttribute(
    "href",
    "http://example.com/api",
  );
  for (const name of [
    "Invalid",
    "Credentials",
    "Missing",
    "id-only",
    "Relative",
    "File",
  ]) {
    const button = list.getByRole("button", { name: new RegExp(`^${name} `) });
    await expect(button).toBeDisabled();
    const row = list.getByRole("listitem").filter({
      has: page.getByRole("button", { name: new RegExp(`^${name} `) }),
    });
    await expect(row).toContainText("Documentation unavailable");
    await expect(row).toContainText("Version Unknown");
    await expect(row).toContainText("Status: Unknown");
  }
  await expect(dialog.locator("pre")).toHaveCount(0);
  const bounds = await link.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  await link.focus();
  const popupPromise = page.waitForEvent("popup");
  await link.press("Enter");
  const popup = await popupPromise;
  await popup.waitForLoadState();
  expect(popup.url()).toBe(documentation);
  expect(await popup.evaluate(() => window.opener)).toBeNull();
  await popup.close();
  await expect(dialog).toBeVisible();
  expect(requests).toHaveLength(2);
});

test("implemented APIs open their dedicated views instead of documentation", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const apis = views.getByRole("button", { name: "APIs", exact: true });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    {
      id: "basic-device-info",
      name: "Basic Device Information",
      interface_name: "basic_device_info",
      doc_link: "https://example.com/basic",
    },
    {
      id: "application",
      name: "Application",
      interface_name: "applications",
      doc_link: "",
    },
    {
      id: "api-discovery",
      name: "API Discovery",
      interface_name: "api_discovery",
      doc_link: "javascript:alert(1)",
    },
  ]);
  const list = dialog.getByRole("list", { name: "APIs", exact: true });
  await expect(list.locator(".view-label")).toHaveText([
    "API Discovery",
    "Application",
    "Basic Device Information",
  ]);
  const basic = list.getByRole("button", {
    name: "Basic Device Information",
    exact: true,
  });
  await expect(basic).toHaveAccessibleDescription("Opens Device information");
  await expect(list.getByRole("link")).toHaveCount(0);
  await basic.click();
  await expect(
    views.getByRole("button", { name: "Device information", exact: true }),
  ).toBeFocused();
  await expect(dialog.getByText("Camera", { exact: true })).toBeVisible();
  expect(requests).toHaveLength(2);
  await apis.click();
  await list
    .getByRole("button", { name: "API Discovery", exact: true })
    .click();
  await expect(apis).toBeFocused();
  expect(requests).toHaveLength(2);
  await list.getByRole("button", { name: "Application", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/applications",
    device: "A",
  });
  await respond(page, requests[2], []);
  await expect(
    views.getByRole("button", { name: "Applications", exact: true }),
  ).toBeFocused();
  await expect(dialog.getByText("No applications installed.")).toBeVisible();
  expect(requests.some((request) => request.type === "device/read")).toBe(
    false,
  );
  await expect(interfaceDetails(page)).not.toBeVisible();
});

test("event topic buttons format namespaces, paths, and acronyms", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "event_instances", supported: true },
  ]);
  await dialog.getByRole("button", { name: "event_instances" }).click();
  await expect.poll(() => requests.length).toBe(3);
  const fullTopic =
    "tns1:Device/HardwareFailure/PowerSupplyFailure/tnsaxis:PTZPowerFailure";
  await respond(page, requests[2], {
    [fullTopic]: { topic: fullTopic },
    "tns1:VideoSource/GlobalSceneChange": {},
    "tnsaxis:Storage/HTTPError": {},
    "Unqualified/SomeEvent": {},
  });
  const list = interfaceDetails(page).getByRole("list", {
    name: "Event topics",
  });
  const buttons = list.locator("axis-button");
  await expect(buttons).toHaveText([
    "PTZ Power Failure Device Hardware Failure Power Supply Failure",
    "Storage HTTP Error",
    "Unqualified Some Event",
    "Video Source Global Scene Change",
  ]);
  const ptz = list.getByRole("button", {
    name: "PTZ Power Failure Device Hardware Failure Power Supply Failure",
  });
  await expect(buttons.first().locator(".application-meta")).toHaveText(
    "Device Hardware Failure Power Supply Failure",
  );
  await expect(buttons.nth(1).locator(".application-meta")).toHaveCount(0);
  await expect(buttons.nth(3).locator(".application-meta")).toHaveCount(0);
  await ptz.click();
  const eventDialog = page.getByRole("dialog", {
    name: "Event: PTZ Power Failure",
  });
  await expect(
    eventDialog.getByText("Device Hardware Failure Power Supply Failure"),
  ).toBeVisible();
  await expect(eventDialog.locator("dl").first()).toContainText(fullTopic);
});

test("event instance buttons open a separate definition modal", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "event_instances", supported: true },
  ]);
  await dialog.getByRole("button", { name: "event_instances" }).click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/read",
    name: "event_instances",
  });
  const topic = "tns1:Device/tnsaxis:Sensor/PIR";
  await respond(page, requests[2], {
    "tnsaxis:Storage/Alert": { name: "Storage alert", stateful: true },
    [topic]: {
      topic,
      name: "PIR sensor",
      topic_filter: "onvif:Device/axis:Sensor/PIR",
      is_available: true,
      is_application_data: false,
      stateful: true,
      stateless: false,
      source: {
        items: [
          {
            name: "sensor",
            nice_name: "Sensor",
            value_type: "xsd:int",
            values: ["0", "1"],
            is_property_state: false,
          },
          {
            name: "channel",
            nice_name: "",
            value_type: "xsd:string",
            values: [],
            is_property_state: false,
          },
        ],
      },
      data: {
        items: [
          {
            name: "active",
            nice_name: "Active",
            value_type: "xsd:boolean",
            values: [],
            is_property_state: true,
          },
        ],
      },
    },
  });
  const details = interfaceDetails(page);
  await expect(
    details.getByText("Read-only event definitions, not live events."),
  ).toBeVisible();
  const list = details.getByRole("list", { name: "Event topics" });
  await expect(list.locator("axis-button")).toHaveText([
    "Sensor PIR Device PIR sensor",
    "Storage Alert Storage alert",
  ]);
  const search = details.getByRole("searchbox", { name: "Search events" });
  await search.fill("pir SENSOR");
  await expect(search).toBeFocused();
  await expect(list.locator("axis-button")).toHaveCount(1);
  await search.fill("tnsaxis:storage");
  await expect(list.locator("axis-button")).toHaveText([
    "Storage Alert Storage alert",
  ]);
  await search.fill("not found");
  await expect(details.getByText("No matching event topics.")).toBeVisible();
  await search.fill("");
  const pir = list.getByRole("button", {
    name: "Sensor PIR Device",
  });
  await pir.focus();
  await page.keyboard.press("Enter");
  const eventDialog = page.getByRole("dialog", { name: "Event: Sensor PIR" });
  await expect(eventDialog).toBeVisible();
  await expect(eventDialog.locator("dl").first()).toContainText("PIR sensor");
  await expect(eventDialog.locator("dl").first()).toContainText(
    "onvif:Device/axis:Sensor/PIR",
  );
  await expect(
    eventDialog.getByText("Application data", { exact: true }).locator("+ dd"),
  ).toHaveText("No");
  await expect(
    eventDialog.getByText("Available: Yes", { exact: true }),
  ).toBeVisible();
  await expect(
    eventDialog.getByText("Stateful: Yes", { exact: true }),
  ).toBeVisible();
  await expect(
    eventDialog.getByText("Stateless: No", { exact: true }),
  ).toBeVisible();
  const sources = eventDialog
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Sources" }) });
  await expect(sources).toContainText("Sensor");
  await expect(sources).toContainText("xsd:int");
  await expect(sources.locator("dd ul li")).toHaveText(["0", "1"]);
  await expect(sources).toContainText("channel");
  await expect(
    eventDialog
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Data" }) }),
  ).toContainText("xsd:boolean");
  await eventDialog.getByText("Raw event definition").click();
  await expect(eventDialog.locator("pre")).toContainText('"name": "sensor"');
  await page.keyboard.press("Escape");
  await expect(eventDialog).not.toBeVisible();
  await expect(pir).toBeFocused();
  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await pir.click();
  await respond(page, requests[3], {
    [topic]: { topic, name: "Updated" },
    "aaa:New": {
      name: "New",
      source: { items: [] },
      data: { items: "invalid" },
    },
  });
  await expect(eventDialog.locator("dl").first()).toContainText("Updated");
  await expect(eventDialog.locator("dl").first()).toContainText("Not reported");
  await eventDialog.getByRole("button", { name: "Close" }).click();
  await expect(pir).toBeFocused();
  await expect(list.locator("axis-button")).toHaveText([
    "aaa:New New",
    "Sensor PIR Device Updated",
  ]);
  await list.getByRole("button", { name: "aaa:New New" }).click();
  const otherEvent = page.getByRole("dialog", { name: "Event: aaa:New" });
  await expect(otherEvent.getByText("Available: Not reported")).toBeVisible();
  await expect(otherEvent.getByText("None reported.")).toBeVisible();
  await expect(
    otherEvent.getByText("Unexpected format; see the raw event definition."),
  ).toBeVisible();
  await otherEvent.getByRole("button", { name: "Close" }).click();

  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], undefined, {
    code: "connection",
    message: "Events unavailable",
  });
  await expect(details.getByRole("alert")).toHaveText("Events unavailable");
  await pir.click();
  await expect(eventDialog.locator("dl").first()).toContainText("Updated");
  await eventDialog.getByRole("button", { name: "Close" }).click();

  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await pir.click();
  await respond(page, requests[5], {});
  await expect(
    eventDialog.getByText("This event is no longer reported."),
  ).toBeVisible();
  await eventDialog.getByRole("button", { name: "Close" }).click();
  await expect(details.getByText("No event instances reported.")).toBeVisible();
  await expect(
    details.getByRole("button", { name: "Refresh interface" }),
  ).toBeFocused();
  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], ["unexpected"]);
  await expect(details.locator("pre")).toContainText('"unexpected"');
});

test("temperature control shows grouped readings and retains them on refresh failure", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "temperature_control", supported: true },
  ]);
  await dialog.getByRole("button", { name: "temperature_control" }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    "Sensor.S0": { id: "Sensor.S0", name: "Main", celsius: 0, fahrenheit: 32 },
    "Sensor.S1": {
      id: "Sensor.S1",
      name: null,
      celsius: null,
      fahrenheit: null,
    },
    "Heater.H0": {
      id: "Heater.H0",
      status: "running",
      status_raw: "Running[85%]",
      intensity: 85,
      time_until_stop: 95,
    },
    "Fan.F0": {
      id: "Fan.F0",
      status: "stopped",
      status_raw: "Stopped",
      intensity: null,
      time_until_stop: 0,
    },
  });
  const details = interfaceDetails(page);
  const sensors = details.getByRole("list", { name: "Sensors" });
  await expect(sensors).toContainText("Main");
  await expect(sensors).toContainText("0 °C");
  await expect(sensors).toContainText("32 °F");
  await expect(sensors).toContainText("Sensor.S1");
  await expect(sensors).toContainText("Not reported");
  await expect(details.getByRole("list", { name: "Heaters" })).toContainText(
    "Running[85%]",
  );
  await expect(details.getByRole("list", { name: "Heaters" })).toContainText(
    "95 seconds",
  );
  await expect(details.getByRole("list", { name: "Fans" })).toContainText(
    "0 seconds",
  );
  await expect(details.locator("pre")).toHaveCount(0);

  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], undefined, {
    code: "connection",
    message: "Temperature unavailable",
  });
  await expect(details.getByRole("alert")).toHaveText(
    "Temperature unavailable",
  );
  await expect(sensors).toContainText("Main");

  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], {});
  await expect(
    details.getByText("No temperature devices reported."),
  ).toBeVisible();
  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], { "Sensor.S0": { unexpected: 1 } });
  await expect(details.locator("pre")).toContainText('"unexpected"');
});

for (const example of [
  {
    name: "io_port_management",
    label: "I/O ports",
    payload: {
      0: {
        id: "0",
        name: "Door",
        direction: "input",
        state: "open",
        normal_state: "closed",
        usage: "",
        configurable: false,
      },
      1: {
        id: "1",
        name: "",
        direction: "output",
        state: "closed",
        normal_state: "open",
        usage: "relay",
        configurable: true,
      },
    },
    heading: "Door",
    fields: {
      ID: "0",
      Direction: "input",
      "Circuit state": "open",
      "Normal circuit state": "closed",
      Usage: "Not reported",
      Configurable: "No",
    },
  },
  {
    name: "light_control",
    label: "Lights",
    payload: {
      led0: {
        id: "led0",
        light_type: "IR",
        enabled: true,
        light_state: false,
        number_of_leds: 0,
        automatic_intensity_mode: false,
        automatic_angle_of_illumination_mode: true,
        synchronize_day_night_mode: true,
        error: true,
        error_info: "Fault",
      },
    },
    heading: "Light led0",
    fields: {
      ID: "led0",
      Type: "IR",
      Enabled: "Yes",
      "Light state": "Off",
      "Number of LEDs": "0",
      "Automatic intensity": "No",
      "Automatic illumination angle": "Yes",
      "Synchronize with day/night mode": "Yes",
      "Error reported": "Yes",
      "Error details": "Fault",
    },
  },
  {
    name: "pir_sensor_configuration",
    label: "PIR sensors",
    payload: {
      0: { id: "0", sensitivity: 0, configurable: true },
      1: { id: "1", sensitivity: null, configurable: false },
    },
    heading: "Sensor 0",
    fields: { ID: "0", Sensitivity: "0", "Sensitivity configurable": "Yes" },
  },
  {
    name: "port_cgi",
    label: "I/O ports",
    payload: {
      2: {
        id: "2",
        name: "Relay",
        direction: "output",
        input_trigger: "",
        output_active: "closed",
        configurable: false,
      },
    },
    heading: "Relay",
    fields: {
      ID: "2",
      Direction: "output",
      "Input trigger condition": "Not reported",
      "Active output condition": "closed",
      Configurable: "No",
    },
  },
  {
    name: "users",
    label: "Users",
    payload: {
      zoe: { id: "zoe", admin: false, operator: true, viewer: true, ptz: true },
      alice: {
        id: "alice",
        admin: true,
        operator: true,
        viewer: true,
        ptz: false,
      },
    },
    heading: "alice",
    fields: {
      Administrator: "Yes",
      Operator: "Yes",
      Viewer: "Yes",
      "PTZ access": "No",
    },
  },
  {
    name: "user_groups",
    label: "Current account",
    payload: {
      0: {
        id: "operator",
        admin: false,
        operator: true,
        viewer: true,
        ptz: false,
      },
    },
    heading: "operator",
    fields: {
      Administrator: "No",
      Operator: "Yes",
      Viewer: "Yes",
      "PTZ access": "No",
    },
  },
]) {
  test(`${example.name} shows readable interface items without overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const { requests } = await openApp(page);
    await select(page, "A", requests, 1);
    await respond(page, requests[0], health("Camera"));
    const dialog = page.getByRole("dialog", { name: "Camera A" });
    await dialog
      .getByRole("button", { name: "Interfaces", exact: true })
      .click();
    await expect.poll(() => requests.length).toBe(2);
    await respond(page, requests[1], [{ name: example.name, supported: true }]);
    await dialog
      .getByRole("button", { name: example.name, exact: true })
      .click();
    await expect.poll(() => requests.length).toBe(3);
    expect(requests[2]).toMatchObject({
      type: "device/read",
      name: example.name,
    });
    await respond(page, requests[2], example.payload);
    if (example.name === "port_cgi") {
      await expect.poll(() => requests.length).toBe(4);
      expect(requests[3]).toMatchObject({ type: "device/port-states" });
      await respond(page, requests[3], { 2: false });
    }
    const details = interfaceDetails(page);
    const list = details.getByRole("list", { name: example.label });
    const item = list.getByRole("listitem").filter({
      has: page.getByRole("heading", { name: example.heading, exact: true }),
    });
    await expect(item).toBeVisible();
    for (const [label, expected] of Object.entries(example.fields))
      await expect(
        item.getByText(label, { exact: true }).locator("+ dd"),
      ).toHaveText(expected);
    await expect(details.locator("pre")).toHaveCount(0);
    if (example.name === "light_control")
      await item.locator("dl").evaluate((element) => {
        element.style.fontSize = "22px";
      });
    const overflow = await details
      .locator(".dialog-content")
      .evaluate((element) => element.scrollWidth > element.clientWidth);
    expect(overflow).toBe(false);
    if (example.name === "pir_sensor_configuration")
      await expect(
        list
          .getByRole("listitem")
          .filter({ has: page.getByRole("heading", { name: "Sensor 1" }) }),
      ).toContainText("Not reported");
    if (example.name === "port_cgi")
      await expect(
        item.getByText("Circuit state", { exact: true }),
      ).toHaveCount(0);
    if (example.name === "users")
      await expect(list.locator("h4")).toHaveText(["alice", "zoe"]);

    if (example.name !== "light_control") return;
    await details.getByRole("button", { name: "Refresh interface" }).click();
    await expect.poll(() => requests.length).toBe(4);
    await respond(page, requests[3], undefined, {
      code: "connection",
      message: "Read failed",
    });
    await expect(details.getByRole("alert")).toHaveText("Read failed");
    await expect(item).toBeVisible();
    await details.getByRole("button", { name: "Refresh interface" }).click();
    await expect.poll(() => requests.length).toBe(5);
    await respond(page, requests[4], {});
    await expect(details.getByText("No lights reported.")).toBeVisible();
    await details.getByRole("button", { name: "Refresh interface" }).click();
    await expect.poll(() => requests.length).toBe(6);
    await respond(page, requests[5], { 0: { id: "0", unexpected: "visible" } });
    await expect(details.locator("pre")).toContainText(
      '"unexpected": "visible"',
    );
  });
}

test("online check failures remain visible when no devices have known newer releases", async ({
  page,
}) => {
  const { onlineFirmware } = await openApp(page);
  onlineFirmware.devices.A = {
    model: "A9161",
    installed: "1.84.3",
    version: "",
    url: "",
    checked_at: null,
    attempted_at: 100,
    error: "Repository unavailable",
    comparison: "unknown",
  };
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const updates = page.getByRole("dialog", { name: "Updates", exact: true });
  await expect(updates.getByRole("alert")).toHaveText(
    "Online checks failed for 1 device. Enable Show all devices for details.",
  );
  await updates.getByLabel("Show all devices").check();
  await expect(
    updates
      .getByRole("region", { name: "Camera A", exact: true })
      .getByRole("alert"),
  ).toHaveText("Repository unavailable");
});

test("online firmware discovery survives closing Updates and never enables an online-only image", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const {
    requests,
    onlineRequests,
    onlineFirmware,
    firmwareBatchRequests,
    sockets,
  } = await openApp(page);
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const updates = page.getByRole("dialog", { name: "Updates", exact: true });
  onlineFirmware.checking = true;
  await updates
    .getByRole("button", { name: "Check online", exact: true })
    .click();
  await expect(updates.getByRole("status")).toHaveText("Checking online…");
  await updates.getByRole("button", { name: "Close", exact: true }).click();
  const reads = onlineRequests.filter(
    (request) => request.type === "firmware/online",
  ).length;
  onlineFirmware.checking = false;
  onlineFirmware.devices.A = {
    model: "A9161",
    installed: "1.84.3",
    version: "1.84.4",
    url: "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
    checked_at: 100,
    attempted_at: 100,
    error: "",
    comparison: "newer",
  };
  await expect
    .poll(
      () =>
        onlineRequests.filter((request) => request.type === "firmware/online")
          .length,
    )
    .toBeGreaterThan(reads);
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const row = updates.getByRole("region", { name: "Camera A", exact: true });
  await expect(row.getByText(/Latest published: 1.84.4/)).toBeVisible();
  await expect(
    row.getByRole("button", { name: "Update Camera A", exact: true }),
  ).toBeDisabled();
  await expect(row.getByRole("combobox")).toBeDisabled();
  await expect(
    row.getByRole("link", { name: "Open release folder" }),
  ).toHaveAttribute("href", onlineFirmware.devices.A.url);
  const bounds = await row.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  onlineFirmware.devices.A.error = "Repository unavailable";
  await row.getByRole("button", { name: "Check online", exact: true }).click();
  await expect(row.getByRole("alert")).toHaveText("Repository unavailable");
  await expect(row.getByText(/Last checked:.*stale/)).toBeVisible();
  expect(onlineRequests.at(-1)).toMatchObject({
    type: "firmware/check-online",
    device: "A",
  });
  expect(firmwareBatchRequests).toHaveLength(0);
  await updates.getByRole("button", { name: "Close", exact: true }).click();
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Controller"));
  const device = page.getByRole("dialog", { name: "Camera A", exact: true });
  await device.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "firmware_management", supported: true },
  ]);
  await device
    .getByRole("button", { name: "firmware_management", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    versions: [],
    status: {
      active_firmware_version: "1.84.3",
      active_firmware_part: null,
      inactive_firmware_version: null,
      is_committed: null,
      pending_commit: null,
      time_to_rollback: null,
      last_upgrade_at: null,
    },
  });
  const details = interfaceDetails(page);
  await expect(details.getByText(/Latest published: 1.84.4/)).toBeVisible();
  await details
    .getByRole("button", { name: "Check online", exact: true })
    .click();
  expect(onlineRequests.at(-1)).toMatchObject({ device: "A" });
  onlineFirmware.devices.A.installed = "1.84.4";
  onlineFirmware.devices.A.comparison = "not_newer";
  onlineFirmware.devices.A.error = "";
  sockets[0].send(JSON.stringify({ type: "device/identity-updated" }));
  await expect(
    details.getByRole("region", { name: "Online firmware" }),
  ).toContainText("No newer release");
});

test("online firmware downloads survive closing Updates and only enable reviewed local upgrades", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const firmwareCatalog = {
    folder: "/firmware",
    images: [],
    errors: [],
    error: "",
    matches: {},
    devices: {},
  };
  const { onlineFirmware, onlineRequests, firmwareBatchRequests } =
    await openApp(
      page,
      devices,
      undefined,
      false,
      undefined,
      false,
      undefined,
      undefined,
      undefined,
      undefined,
      false,
      undefined,
      "",
      firmwareCatalog,
    );
  onlineFirmware.devices.A = {
    model: "A9161",
    installed: "1.84.3",
    version: "1.84.4",
    url: "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
    checked_at: 100,
    attempted_at: 100,
    error: "",
    comparison: "newer",
    download: null,
  };
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const updates = page.getByRole("dialog", { name: "Updates", exact: true });
  const row = updates.getByRole("region", { name: "Camera A", exact: true });
  await row.getByRole("button", { name: "Check online", exact: true }).click();
  await expect(
    row.getByRole("button", { name: "Download firmware", exact: true }),
  ).toBeDisabled();
  await expect(row).toContainText(
    "Choose a firmware folder in Server settings",
  );
  onlineFirmware.folder = "/firmware";
  await row.getByRole("button", { name: "Check online", exact: true }).click();
  onlineFirmware.devices.A.download = {
    version: "1.84.4",
    stage: "failed",
    filename: "",
    received: 0,
    total: null,
    error: "Repository unavailable",
  };
  await row
    .getByRole("button", { name: "Download firmware", exact: true })
    .click();
  await expect(row.getByRole("alert")).toHaveText("Repository unavailable");
  expect(onlineRequests.at(-1)).toMatchObject({
    type: "firmware/download",
    device: "A",
    version: "1.84.4",
  });
  onlineFirmware.devices.A.download = {
    ...onlineFirmware.devices.A.download,
    stage: "downloading",
    error: "",
    received: 1048576,
    total: 2097152,
  };
  await row
    .getByRole("button", { name: "Retry download", exact: true })
    .click();
  await expect(
    row.getByRole("progressbar", { name: "Firmware download" }),
  ).toHaveAttribute("value", "1048576");
  await expect(
    row.getByRole("button", { name: "Download firmware", exact: true }),
  ).toBeDisabled();
  await updates.getByRole("button", { name: "Close", exact: true }).click();
  const image = {
    filename: "A9161_1_84_4.bin",
    digest: "a".repeat(64),
    size: 2097152,
    version: "1.84.4",
    products: [{ model: "A9161", hardware_id: "" }],
    hardware_ids: [],
    upgradeable_from: [],
    source: "archive",
  };
  firmwareCatalog.images = [image];
  firmwareCatalog.matches.A = [{ image, comparison: "newer", reason: "model" }];
  onlineFirmware.devices.A.download = {
    ...onlineFirmware.devices.A.download,
    stage: "downloaded",
    filename: image.filename,
    received: image.size,
  };
  const reads = onlineRequests.length;
  await expect.poll(() => onlineRequests.length).toBeGreaterThan(reads);
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  await expect(row).toContainText("Downloaded · A9161_1_84_4.bin");
  await expect(
    row.getByRole("button", { name: "Download firmware", exact: true }),
  ).toBeEnabled();
  await expect(row.getByRole("combobox")).toBeEnabled();
  await row.getByRole("combobox").selectOption(image.filename);
  await expect(
    row.getByRole("button", { name: "Update Camera A", exact: true }),
  ).toBeEnabled();
  expect(firmwareBatchRequests).toHaveLength(0);
});

test("Updates reviews parallel selection, preserves progress on reopen, and excludes queued devices", async ({
  page,
}) => {
  const image = {
    filename: "P_13_1.bin",
    digest: "a".repeat(64),
    size: 20,
    version: "13.1",
    products: [],
    hardware_ids: [],
    upgradeable_from: [],
    source: "filename",
  };
  const catalog = {
    folder: "/firmware",
    images: [image],
    errors: [],
    error: "",
    devices: {
      A: {
        firmware_version: "12.0",
        model: "P",
        hardware_id: "ABC",
        observed_at: "2026-01-01",
        source: "device",
        refresh_error: "Refresh failed",
      },
    },
    matches: {
      A: [{ image, reason: "filename", comparison: "newer" }],
      B: [{ image, reason: "filename", comparison: "newer" }],
      C: [{ image, reason: "filename", comparison: "unknown" }],
    },
  };
  const progress = {
    jobs: [],
    concurrency: 1,
    server_time: Date.now(),
    revision: 0,
  };
  const { requests, firmwareBatchRequests, sockets } = await openApp(
    page,
    [
      ...devices,
      { ...devices[0], serial: "C", alias: "Camera C", host: "camera-c" },
    ],
    undefined,
    false,
    undefined,
    false,
    undefined,
    undefined,
    undefined,
    undefined,
    false,
    {},
    "",
    catalog,
    progress,
  );
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Updates", exact: true });
  const row = (name) => dialog.getByRole("region", { name });
  await expect(row("Camera A")).toBeVisible();
  await expect(
    row("Camera A").getByText("camera-a - A - 12.0", { exact: true }),
  ).toBeVisible();
  await expect(
    row("Camera A").getByText(/Saved information|Refresh failed|hardware ABC/),
  ).toHaveCount(0);
  await expect(row("Camera B")).toBeVisible();
  await expect(row("Camera C")).toHaveCount(0);
  await dialog.getByLabel("Show all devices").check();
  await expect(row("Camera C")).toBeVisible();
  await expect(row("Camera C").getByRole("combobox")).toHaveValue("");
  await row("Camera B")
    .getByLabel("Include Camera B", { exact: true })
    .uncheck();
  await expect(
    dialog.getByRole("button", { name: "Update selected (1)", exact: true }),
  ).toBeEnabled();
  await dialog.getByRole("button", { name: "Select all eligible" }).click();
  await dialog
    .getByLabel("Update mode", { exact: true })
    .selectOption("parallel");
  await expect(dialog.getByLabel("Maximum simultaneous updates")).toHaveValue(
    "2",
  );
  await dialog.getByLabel("All selected devices at once").check();
  await dialog
    .getByRole("button", { name: "Update selected (2)", exact: true })
    .click();
  const status = {
    active_firmware_version: "12",
    active_firmware_part: "part",
    inactive_firmware_version: "11",
    is_committed: true,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: null,
  };
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0].type).toBe("device/firmware");
  await respond(page, requests[0], { status, versions: ["1.4"] });
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], { status, versions: ["1.4"] });
  await expect(
    dialog.getByRole("region", { name: "Review firmware updates" }),
  ).toContainText("2 devices will update simultaneously");
  expect(firmwareBatchRequests).toHaveLength(0);
  await dialog.getByRole("button", { name: "Confirm updates (2)" }).click();
  await expect.poll(() => firmwareBatchRequests.length).toBe(1);
  expect(firmwareBatchRequests[0]).toMatchObject({
    confirmed: true,
    concurrency: 2,
    devices: [{ device: "A" }, { device: "B" }],
  });
  await expect(row("Camera C")).toHaveCount(0);
  await expect(dialog.getByLabel("Show all devices")).toHaveCount(0);
  await expect(dialog.getByLabel("Update mode", { exact: true })).toHaveCount(
    0,
  );
  await expect(dialog.getByRole("combobox")).toHaveCount(0);
  progress.jobs[0].stage = "waiting";
  progress.jobs[0].started_at = Date.now() - 65000;
  await expect(row("Camera A").getByRole("status")).toContainText(
    "Waiting for device",
  );
  await expect(row("Camera A").locator(".firmware-update-timer")).toHaveText(
    /01:/,
  );
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Updates", exact: true }),
  ).toBeFocused();
  await expect(
    page.locator(".updates-trigger .firmware-state"),
  ).toHaveAttribute("data-state", "running");
  await select(page, "B", requests, 3);
  await respond(page, requests[2], health("Camera"));
  await page
    .getByRole("dialog", { name: "Camera B" })
    .getByRole("button", { name: "Close", exact: true })
    .click();
  progress.jobs[0].stage = "responding";
  progress.jobs[0].responded_at = Date.now();
  progress.revision += 1;
  sockets[0].send(
    JSON.stringify({
      type: "firmware/updates-changed",
      result: { ...progress, server_time: Date.now() },
    }),
  );
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  await expect(row("Camera A").getByRole("status")).toContainText(
    "Device responding",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await dialog.evaluate(
      (element) => element.scrollWidth <= element.clientWidth,
    ),
  ).toBe(true);
  await row("Camera B")
    .getByRole("button", { name: "Exclude queued Camera B" })
    .click();
  await expect(row("Camera B").getByRole("status")).toContainText("Skipped");
  progress.jobs[0].stage = "updated";
  progress.jobs[0].finished_at = progress.jobs[0].started_at + 70000;
  await expect(row("Camera A").getByRole("status")).toContainText("Updated");
  await expect(row("Camera A").locator(".firmware-update-timer")).toBeEmpty();
  await expect(
    dialog.getByRole("region", { name: "Update summary" }),
  ).toContainText("1 updated");
  await expect(dialog).not.toContainText("No newer or unknown-comparison");
  await row("Camera A").getByText("Details", { exact: true }).click();
  await expect(row("Camera A")).toContainText("Elapsed time: 01:10");
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(
    page.locator(".updates-trigger .firmware-state"),
  ).toHaveAttribute("data-state", "completed");
  expect(firmwareBatchRequests).toHaveLength(1);
});

for (const [resultStages, indicator] of [
  [["failed", "failed"], "failed"],
  [["updated", "unknown"], "attention"],
  [["awaiting_commit"], "attention"],
  [["skipped"], "skipped"],
]) {
  test(`Updates background indicator represents ${resultStages.join(" and ")}`, async ({
    page,
  }) => {
    const progress = {
      jobs: resultStages.map((stage, index) => ({
        id: `result-${index}`,
        device: devices[index].serial,
        filename: "P_13_1.bin",
        previous_version: "12.0",
        version: "13.1",
        stage,
        started_at: stage === "skipped" ? null : Date.now() - 30000,
        finished_at: Date.now(),
        responded_at: null,
        message: "Result details",
        upload_message: "",
      })),
      concurrency: 2,
      server_time: Date.now(),
      revision: 1,
    };
    const { sockets, firmwareBatchRequests } = await openApp(
      page,
      devices,
      undefined,
      false,
      undefined,
      false,
      undefined,
      undefined,
      undefined,
      undefined,
      false,
      {},
      "",
      undefined,
      progress,
    );
    const trigger = page.getByRole("button", { name: "Updates", exact: true });
    const graphic = page.locator(".updates-trigger .firmware-state");
    await expect(graphic).toHaveAttribute("data-state", indicator);
    const initial = await graphic.boundingBox();
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Updates", exact: true });
    await expect(
      dialog.getByRole("region", { name: "Update summary" }),
    ).toBeVisible();
    await expect(dialog.getByRole("combobox")).toHaveCount(0);
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
    await expect(graphic).toHaveAttribute("data-state", indicator);
    sockets[0].close({ code: 1001, reason: "Reconnect" });
    await expect(graphic).toHaveAttribute("data-state", "unavailable");
    const disconnected = await graphic.boundingBox();
    expect(disconnected?.width).toBe(initial?.width);
    expect(disconnected?.height).toBe(initial?.height);
    expect(firmwareBatchRequests).toHaveLength(0);
  });
}

test("selects an unverified server firmware suggestion for a confirmed upgrade", async ({
  page,
}) => {
  const image = {
    filename: "P_13_1.bin",
    digest: "a".repeat(64),
    size: 20,
    version: "13.1",
    products: [],
    hardware_ids: [],
    upgradeable_from: [],
    source: "filename",
  };
  const firmwareCatalog = {
    folder: "/firmware",
    images: [image],
    errors: [],
    error: "",
    matches: {
      A: [
        { image, reason: "filename", comparison: "newer" },
        {
          image: { ...image, filename: "P_unknown.bin", version: "" },
          reason: "filename",
          comparison: "unknown",
        },
      ],
      B: [],
    },
    devices: {
      A: {
        model: "P",
        firmware_version: "12.0",
        hardware_id: "ABC",
        observed_at: "2026-01-01",
        source: "device",
        refresh_error:
          "Startup device information refresh failed; showing last saved data.",
      },
    },
  };
  const { requests } = await openApp(
    page,
    [
      {
        ...devices[0],
        discovery: { macaddress: "00:40:8c:01:02:03", firmware: "11.0" },
      },
      devices[1],
    ],
    undefined,
    false,
    undefined,
    false,
    undefined,
    undefined,
    undefined,
    undefined,
    false,
    {},
    "",
    firmwareCatalog,
  );
  const savedRow = page
    .getByRole("list", { name: "Devices", exact: true })
    .getByRole("listitem")
    .filter({ hasText: "Camera A" });
  await expect(savedRow.locator(".device-meta")).toHaveText(
    "camera-a - 00:40:8c:01:02:03 - 12.0",
  );
  await expect(savedRow.locator(".device-meta")).toHaveCount(1);
  await expect(savedRow).not.toContainText(
    /Unverified|Last known|last checked|refresh failed/i,
  );
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const device = page.getByRole("dialog", { name: "Camera A" });
  await device.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "firmware_management", supported: true },
  ]);
  await device
    .getByRole("button", { name: "firmware_management", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  const status = {
    active_firmware_version: "12",
    active_firmware_part: "part",
    inactive_firmware_version: "11",
    is_committed: true,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: null,
  };
  await respond(page, requests[2], { status, versions: ["1.4"] });
  const details = interfaceDetails(page);
  await details.getByRole("button", { name: "Upgrade firmware" }).click();
  const dialog = page.getByRole("dialog", { name: "Upgrade firmware" });
  await expect(
    dialog.getByText(/Signatures and compatibility are not verified/),
  ).toBeVisible();
  await dialog.getByRole("button", { name: /Select P_13_1.bin/ }).click();
  await expect(
    dialog.getByRole("region", { name: "Selected firmware" }),
  ).toContainText("Server folder; match and signature are unverified");
  const writes = [];
  await page.route("**/api/firmware-catalog-upgrade", async (route) => {
    writes.push(route.request().postDataJSON());
    await route.fulfill({ json: { result: null } });
  });
  await dialog.getByRole("button", { name: "Confirm upgrade" }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0]).toMatchObject({
    device: "A",
    filename: image.filename,
    digest: image.digest,
    confirmed: true,
    options: { previous: { active_firmware_version: "12" } },
  });
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], { status, versions: ["1.4"] });
});

test("legacy firmware hides unsupported controls and uploads with default legacy options", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const device = page.getByRole("dialog", { name: "Camera A" });
  await device.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "firmware_management", supported: false },
  ]);
  await device
    .getByRole("button", { name: "firmware_management", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  const info = {
    status: {
      active_firmware_version: "6.50",
      active_firmware_part: null,
      inactive_firmware_version: null,
      is_committed: null,
      pending_commit: null,
      time_to_rollback: null,
      last_upgrade_at: null,
    },
    versions: [],
  };
  await respond(page, requests[2], info);
  const details = interfaceDetails(page);
  await expect(details.getByText("6.50", { exact: true })).toBeVisible();
  await expect(
    details.getByRole("button", { name: "Commit firmware" }),
  ).toHaveCount(0);
  await expect(
    details.getByRole("button", { name: "Factory default", exact: true }),
  ).toHaveCount(0);
  await details.getByRole("button", { name: "Upgrade firmware" }).click();
  const upgrade = page.getByRole("dialog", { name: "Upgrade firmware" });
  await expect(upgrade.getByLabel("Automatic commit")).toHaveCount(0);
  await expect(upgrade.getByLabel(/Automatic rollback/)).toHaveCount(0);
  await expect(
    upgrade.getByLabel("Factory default mode").locator('option[value="soft"]'),
  ).toBeDisabled();
  await expect(upgrade.getByRole("alert")).not.toContainText(
    "removes the previous firmware",
  );
  await upgrade.locator('input[type="file"]').setInputFiles({
    name: "upgrade.bin",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("firmware"),
  });
  const uploads = [];
  await page.route("**/api/firmware-upload", async (route) => {
    uploads.push(
      JSON.parse(
        decodeURIComponent(
          route.request().headers()["x-axis-firmware-options"],
        ),
      ),
    );
    await route.fulfill({
      status: 400,
      json: {
        error: { message: "Legacy result unconfirmed", outcome_unknown: true },
      },
    });
  });
  await upgrade.getByRole("button", { name: "Confirm upgrade" }).click();
  await expect.poll(() => uploads.length).toBe(1);
  expect(uploads[0]).toMatchObject({
    previous: { active_firmware_version: "6.50", active_firmware_part: null },
    factory_default_mode: "none",
    auto_commit: "default",
    auto_rollback: "default",
  });
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], info);
  await expect(
    details.getByText("Legacy result unconfirmed", { exact: true }),
  ).toBeVisible();
  expect(uploads).toHaveLength(1);
});

test("firmware upgrade uses a separate confirmed upload dialog", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const device = page.getByRole("dialog", { name: "Camera A" });
  await device.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "firmware_management", supported: true },
  ]);
  await device
    .getByRole("button", { name: "firmware_management", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  const status = {
    active_firmware_version: "12",
    active_firmware_part: "part",
    inactive_firmware_version: "11",
    is_committed: true,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: null,
  };
  await respond(page, requests[2], { status, versions: ["1.4"] });
  const details = interfaceDetails(page);
  const trigger = details.getByRole("button", { name: "Upgrade firmware" });
  await trigger.click();
  const upgrade = page.getByRole("dialog", { name: "Upgrade firmware" });
  await expect(upgrade.getByRole("alert")).toContainText(
    "removes the previous firmware even if the upgrade fails",
  );
  await expect(upgrade.getByRole("alert")).toContainText(
    "hard reset also resets network settings",
  );
  const confirm = upgrade.getByRole("button", { name: "Confirm upgrade" });
  await expect(confirm).toBeDisabled();
  const dropzone = upgrade.getByRole("region", {
    name: "Firmware file drop area",
  });
  const drop = async (entries) => {
    const transfer = await page.evaluateHandle((files) => {
      const data = new DataTransfer();
      for (const [name, content] of files)
        data.items.add(new File([content], name));
      return data;
    }, entries);
    await dropzone.dispatchEvent("dragover", { dataTransfer: transfer });
    await expect(dropzone).toHaveAttribute("data-dragging", "");
    await dropzone.dispatchEvent("drop", { dataTransfer: transfer });
    await transfer.dispose();
  };
  await drop([["bad.txt", "data"]]);
  await expect(upgrade.getByText(/Choose one non-empty/)).toBeVisible();
  await drop([
    ["a.bin", "a"],
    ["b.bin", "b"],
  ]);
  await expect(confirm).toBeDisabled();
  await drop([["empty.bin", ""]]);
  await expect(confirm).toBeDisabled();
  await drop([["upgrade.bin", "firmware"]]);
  await expect(upgrade.getByText("Selected: upgrade.bin")).toBeVisible();
  await upgrade.getByRole("button", { name: "Cancel" }).click();
  await expect(upgrade).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(confirm).toBeDisabled();
  const chooser = page.waitForEvent("filechooser");
  await upgrade.getByRole("button", { name: "Choose file" }).click();
  await (
    await chooser
  ).setFiles({
    name: "upgrade.bin",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("firmware"),
  });
  await upgrade.getByLabel("Factory default mode").selectOption("hard");
  await upgrade.getByLabel("Automatic commit").selectOption("boot");
  await upgrade.getByLabel(/Automatic rollback/).fill("invalid");
  await confirm.click();
  await expect(upgrade.getByText(/valid rollback value/)).toBeVisible();
  await upgrade.getByLabel(/Automatic rollback/).fill("15");

  let release;
  const pending = new Promise((resolve) => (release = resolve));
  const uploads = [];
  await page.route("**/api/firmware-upload", async (route) => {
    uploads.push(route.request());
    await pending;
    await route.fulfill({ json: { result: null } });
  });
  await confirm.click();
  await expect.poll(() => uploads.length).toBe(1);
  expect(uploads[0].postData()).toBe("firmware");
  expect(uploads[0].headers()["x-axis-confirmed"]).toBe("true");
  expect(
    JSON.parse(
      decodeURIComponent(uploads[0].headers()["x-axis-firmware-options"]),
    ),
  ).toMatchObject({
    previous: { active_firmware_version: "12", is_committed: true },
    factory_default_mode: "hard",
    auto_commit: "boot",
    auto_rollback: "15",
  });
  await expect(upgrade.getByRole("button", { name: "Close" })).toBeDisabled();
  await expect(upgrade.getByRole("button", { name: "Cancel" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(upgrade).toBeVisible();
  release();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], { status, versions: ["1.4"] });
  await expect(upgrade).toBeHidden();
  await expect(details.getByText(/Firmware operation requested/)).toBeVisible();
  await expect(trigger).toBeFocused();
  expect(uploads).toHaveLength(1);
});

test("failed firmware upload keeps its outcome visible and requires a fresh read", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const device = page.getByRole("dialog", { name: "Camera A" });
  await device.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "firmware_management", supported: true },
  ]);
  await device
    .getByRole("button", { name: "firmware_management", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  const status = {
    active_firmware_version: "12",
    active_firmware_part: "part",
    inactive_firmware_version: "11",
    is_committed: true,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: null,
  };
  await respond(page, requests[2], { status, versions: ["1.4"] });
  const details = interfaceDetails(page);
  await details.getByRole("button", { name: "Upgrade firmware" }).click();
  const upgrade = page.getByRole("dialog", { name: "Upgrade firmware" });
  const chooser = page.waitForEvent("filechooser");
  await upgrade.getByRole("button", { name: "Choose file" }).click();
  await (
    await chooser
  ).setFiles({
    name: "upgrade.bin",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("firmware"),
  });
  let uploads = 0;
  await page.route("**/api/firmware-upload", async (route) => {
    uploads++;
    await route.fulfill({
      status: 503,
      json: {
        error: { message: "Firmware outcome unknown", outcome_unknown: true },
      },
    });
  });
  await upgrade.getByRole("button", { name: "Confirm upgrade" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], undefined, {
    code: "connection",
    message: "Device offline",
  });
  await expect(upgrade).toBeHidden();
  await expect(details.getByText("Firmware outcome unknown")).toBeVisible();
  await expect(
    details.getByRole("button", { name: "Upgrade firmware" }),
  ).toHaveCount(0);
  expect(uploads).toBe(1);
});

test("firmware rollback requires confirmation and refreshes the device status", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "firmware_management", supported: true },
  ]);
  await dialog
    .getByRole("button", { name: "firmware_management", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/firmware", device: "A" });
  const status = {
    active_firmware_version: "12",
    active_firmware_part: "part",
    inactive_firmware_version: "11",
    is_committed: true,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: null,
  };
  await respond(page, requests[2], { status, versions: ["1.4"] });
  const details = interfaceDetails(page);
  await details.getByRole("button", { name: "Rollback firmware" }).click();
  await expect(
    details.getByText(/restores the previous configuration/),
  ).toBeVisible();
  expect(requests).toHaveLength(3);
  await details.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/firmware-action",
    action: "rollback",
    confirmed: true,
    previous: {
      active_firmware_version: "12",
      inactive_firmware_version: "11",
    },
  });
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4].type).toBe("device/firmware");
  await respond(page, requests[4], { status, versions: ["1.4"] });
  await expect(details.getByText(/Firmware operation requested/)).toBeVisible();
  await details.getByRole("button", { name: "Rollback firmware" }).click();
  await details.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], undefined, {
    code: "connection",
    message:
      "Firmware operation outcome is unknown. Check the device before trying again.",
    outcome_unknown: true,
  });
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], undefined, {
    code: "connection",
    message: "Device offline",
  });
  await expect(
    details.getByText(/Firmware operation outcome is unknown/),
  ).toBeVisible();
  await expect(
    details.getByRole("button", { name: "Rollback firmware" }),
  ).toHaveCount(0);
});

test("PIR sensitivity is edited only for configurable sensors and refreshed after saving", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "pir_sensor_configuration", supported: true },
  ]);
  await dialog
    .getByRole("button", { name: "pir_sensor_configuration", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    0: { id: "0", sensitivity: 0.41231232, configurable: true },
    1: { id: "1", sensitivity: 0.9999, configurable: false },
  });
  const details = interfaceDetails(page);
  const sensor = details.locator(".pir-item");
  const values = sensor.locator(".pir-values");
  const controls = sensor.getByRole("region", {
    name: "Sensor 0 sensitivity controls",
  });
  await expect(controls).toHaveCount(0);
  await expect(
    values.getByText("Sensitivity", { exact: true }).locator("+ dd"),
  ).toHaveText("0.41");
  await expect(
    details
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { name: "Sensor 1" }) })
      .getByText("Sensitivity", { exact: true })
      .locator("+ dd"),
  ).toHaveText("1");
  expect((await values.boundingBox()).width).toBeCloseTo(
    (await sensor.boundingBox()).width,
    0,
  );
  await expect(
    details.getByRole("button", { name: "Edit sensitivity" }),
  ).toHaveCount(1);
  await values.getByRole("button", { name: "Edit sensitivity" }).click();
  const valueBox = await values.boundingBox();
  const controlsBox = await controls.boundingBox();
  expect(controlsBox.x).toBeGreaterThan(valueBox.x);
  const slider = controls.getByRole("slider", { name: "Sensor 0 sensitivity" });
  await expect(slider).toHaveValue("0.41");
  await expect(slider).toBeFocused();
  const value = controls.getByLabel("Value", { exact: true });
  await expect(value).toHaveValue("0.41");
  await expect(controls.getByRole("button", { name: "Done" })).toHaveCount(0);
  await expect(
    controls.getByRole("button", { name: "Save sensitivity" }),
  ).toBeDisabled();
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("0.42");
  await expect(value).toHaveValue("0.42");
  await controls.getByRole("button", { name: "Cancel" }).click();
  await expect(controls).toHaveCount(0);
  await expect(
    values.getByRole("button", { name: "Edit sensitivity" }),
  ).toBeFocused();
  expect(requests).toHaveLength(3);
  await values.getByRole("button", { name: "Edit sensitivity" }).click();
  const sliderBox = await slider.boundingBox();
  await page.mouse.move(
    sliderBox.x + sliderBox.width * 0.41,
    sliderBox.y + sliderBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    sliderBox.x + sliderBox.width * 0.24,
    sliderBox.y + sliderBox.height / 2,
    { steps: 5 },
  );
  await page.mouse.up();
  await expect(value).toHaveValue(await slider.inputValue());
  expect(await value.inputValue()).toMatch(/^0\.\d{1,2}$/);
  await value.fill("1.2");
  await expect(controls.getByRole("alert")).toContainText("0 to 1");
  await expect(
    controls.getByRole("button", { name: "Save sensitivity" }),
  ).toBeDisabled();
  await value.fill("0.8188");
  await expect(value).toHaveValue("0.82");
  await expect(slider).toHaveValue("0.82");
  await expect(details.getByRole("status")).toContainText(
    "rounded to two decimal places",
  );
  await value.fill("");
  await value.pressSequentially("0.812345");
  await expect(value).toHaveValue("0.81");
  await expect(slider).toHaveValue("0.81");
  await page.setViewportSize({ width: 320, height: 720 });
  const narrowValueBox = await values.boundingBox();
  const narrowControlsBox = await controls.boundingBox();
  expect(narrowControlsBox.y).toBeGreaterThan(narrowValueBox.y);
  expect(
    await details
      .locator(".dialog-content")
      .evaluate((element) => element.scrollWidth > element.clientWidth),
  ).toBe(false);
  await details.getByRole("button", { name: "Save sensitivity" }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/pir-sensitivity-set",
    device: "A",
    sensor_id: 0,
    previous: 0.41231232,
    sensitivity: 0.81,
    confirmed: true,
  });
  await expect(
    details.getByRole("button", { name: "Save sensitivity" }),
  ).toBeDisabled();
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4]).toMatchObject({
    type: "device/read",
    name: "pir_sensor_configuration",
  });
  await respond(page, requests[4], {
    0: { id: "0", sensitivity: 0.796, configurable: true },
  });
  await expect(controls).toHaveCount(0);
  await expect(
    details.getByText("Sensitivity", { exact: true }).locator("+ dd"),
  ).toHaveText("0.8");
  await expect(
    details.getByRole("button", { name: "Edit sensitivity" }),
  ).toBeEnabled();
});

test("managed ports support configuration and reviewed output control", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "io_port_management", supported: true },
  ]);
  await dialog
    .getByRole("button", { name: "io_port_management", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(3);
  const previous = {
    name: "Relay",
    direction: "output",
    normal_state: "closed",
    state: "open",
    usage: "door",
    configurable: false,
    readonly: false,
  };
  const port = { id: "relay", ...previous };
  await respond(page, requests[2], {
    relay: port,
    locked: { ...port, id: "locked", name: "Locked", readonly: true },
    unknown: { ...port, id: "unknown", name: "Unknown", state: "unknown" },
  });
  const details = interfaceDetails(page);
  const relay = details
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { name: "Relay", exact: true }) });
  const locked = details.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: "Locked", exact: true }),
  });
  const unknown = details.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: "Unknown", exact: true }),
  });
  await expect(
    relay.getByRole("switch", { name: "Output active" }),
  ).toBeChecked();
  await expect(locked.getByRole("switch")).toBeDisabled();
  await expect(
    locked.getByRole("button", { name: "Edit configuration" }),
  ).toBeDisabled();
  await expect(unknown.getByRole("switch")).toBeDisabled();
  await relay.getByRole("button", { name: "Edit configuration" }).click();
  const controls = details.getByRole("region", {
    name: "Port relay configuration controls",
  });
  await expect(
    controls.getByRole("combobox", { name: "Direction" }),
  ).toBeDisabled();
  await expect(controls.getByText(/cancels a running sequence/)).toBeVisible();
  await controls.getByLabel("Usage").fill("alarm");
  await controls.getByLabel("Name", { exact: true }).fill("Gate");
  await controls.getByRole("button", { name: "Save configuration" }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/managed-port-set",
    device: "A",
    port_id: "relay",
    previous,
    settings: { name: "Gate", usage: "alarm" },
    confirmed: true,
  });
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], { relay: port });
  await relay.getByRole("switch", { name: "Output active" }).click();
  await expect.poll(() => requests.length).toBe(6);
  expect(requests[5]).toMatchObject({
    type: "device/managed-port-set",
    port_id: "relay",
    previous,
    settings: { state: "closed" },
    confirmed: true,
  });
  await respond(page, requests[5], null, {
    code: "connection",
    message: "Outcome unknown",
    outcome_unknown: true,
  });
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], null, {
    code: "connection",
    message: "Read failed",
  });
  await expect(details.getByText("Outcome unknown")).toBeVisible();
  await expect(relay.getByRole("switch")).toBeDisabled();
});

test("legacy port configuration edits reported settings and refreshes after saving", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "port_cgi", supported: true }]);
  await dialog.getByRole("button", { name: "port_cgi", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  const settings = {
    direction: "input",
    usage: "Door",
    input_name: "Entry",
    input_trigger: "open",
    output_name: "Relay",
    output_active: "closed",
    output_button: "pulse",
    output_delay_time: "2",
    output_mode: "monostable",
    output_pulse_time: "3",
  };
  const port = {
    id: "0",
    name: "Entry",
    direction: "input",
    configurable: true,
    input_trigger: "open",
    output_active: "closed",
    port_settings: settings,
  };
  await respond(page, requests[2], { 0: port });
  const details = interfaceDetails(page);
  const controls = details.getByRole("region", {
    name: "Port 0 configuration controls",
  });
  await details.getByRole("button", { name: "Edit configuration" }).click();
  await expect(
    controls.getByRole("combobox", { name: "Direction", exact: true }),
  ).toHaveValue("input");
  await expect(
    controls.getByRole("combobox", { name: "Active output condition" }),
  ).toHaveValue("closed");
  await expect(
    controls.getByRole("combobox", { name: "Output button" }),
  ).toHaveValue("pulse");
  await expect(controls.getByLabel("Output name", { exact: true })).toHaveValue(
    "Relay",
  );
  await controls.getByLabel("Input name", { exact: true }).fill("Changed");
  await controls.getByRole("button", { name: "Cancel" }).click();
  await expect(
    details.getByRole("button", { name: "Edit configuration" }),
  ).toBeFocused();
  expect(requests).toHaveLength(3);
  await details.getByRole("button", { name: "Edit configuration" }).click();
  await controls
    .getByRole("combobox", { name: "Direction", exact: true })
    .selectOption("output");
  await controls.getByLabel("Output delay (seconds)").fill("invalid");
  await expect(
    controls.getByRole("button", { name: "Save configuration" }),
  ).toBeDisabled();
  await controls.getByLabel("Output delay (seconds)").fill("4");
  await controls.getByRole("button", { name: "Save configuration" }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/port-configuration-set",
    device: "A",
    port_id: "0",
    previous: settings,
    configurable: true,
    settings: { direction: "output", output_delay_time: "4" },
    confirmed: true,
  });
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4]).toMatchObject({ type: "device/read", name: "port_cgi" });
  await respond(page, requests[4], {
    0: {
      ...port,
      direction: "output",
      configurable: false,
      port_settings: {
        ...settings,
        direction: "output",
        output_delay_time: "4",
      },
    },
  });
  await expect.poll(() => requests.length).toBe(6);
  expect(requests[5]).toMatchObject({ type: "device/port-states" });
  await respond(page, requests[5], { 0: false });
  await details.getByRole("button", { name: "Edit configuration" }).click();
  await expect(
    controls.getByRole("combobox", { name: "Direction", exact: true }),
  ).toHaveCount(0);
  await expect(controls.getByLabel("Usage", { exact: true })).toHaveCount(0);
  await expect(controls.getByLabel("Output delay (seconds)")).toHaveValue("4");
  await controls.getByLabel("Output delay (seconds)").fill("6");
  await controls.getByRole("button", { name: "Save configuration" }).click();
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], null, {
    code: "connection",
    message:
      "Port configuration outcome is unknown. Refresh before trying again.",
    outcome_unknown: true,
  });
  await expect.poll(() => requests.length).toBe(8);
  await respond(page, requests[7], null, {
    code: "connection",
    message: "Read failed",
  });
  await expect(
    details.getByText(
      "Port configuration outcome is unknown. Refresh before trying again.",
    ),
  ).toBeVisible();
  await expect(
    details.getByRole("button", { name: "Edit configuration" }),
  ).toBeDisabled();
  await details.getByRole("button", { name: "Refresh interface" }).click();
  await expect.poll(() => requests.length).toBe(9);
  await respond(page, requests[8], { 0: { ...port, port_settings: settings } });
  await expect(
    details.getByRole("button", { name: "Edit configuration" }),
  ).toBeEnabled();
});

test("legacy output toggle uses the last read state and refreshes after actions", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name: "port_cgi", supported: true }]);
  await dialog.getByRole("button", { name: "port_cgi", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  const ports = {
    0: {
      id: "0",
      name: "Door",
      direction: "output",
      configurable: false,
      input_trigger: "",
      output_active: "closed",
      port_settings: { direction: "output", output_name: "Door" },
    },
    1: {
      id: "1",
      name: "Sensor",
      direction: "input",
      configurable: false,
      input_trigger: "open",
      output_active: "",
      port_settings: { direction: "input" },
    },
    2: {
      id: "2",
      name: "Relay",
      direction: "output",
      configurable: false,
      input_trigger: "",
      output_active: "",
      port_settings: {},
    },
  };
  await respond(page, requests[2], ports);
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/port-states",
    device: "A",
  });
  await respond(page, requests[3], { 0: false, 2: true });
  const details = interfaceDetails(page);
  const door = details.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: "Door", exact: true }),
  });
  const relay = details.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: "Relay", exact: true }),
  });
  const sensor = details.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: "Sensor", exact: true }),
  });
  const toggle = door.getByRole("switch", { name: "Output active" });
  await expect(toggle).not.toBeChecked();
  await expect(relay.getByRole("switch")).toBeChecked();
  await expect(sensor.getByRole("switch")).toHaveCount(0);
  expect((await toggle.boundingBox()).x).toBeLessThan(
    (
      await door
        .getByRole("button", { name: "Edit configuration" })
        .boundingBox()
    ).x,
  );
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await expect(toggle).toBeDisabled();
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4]).toMatchObject({
    type: "device/port-state-set",
    device: "A",
    port_id: "0",
    previous: false,
    active: true,
    confirmed: true,
  });
  await respond(page, requests[4], null);
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], ports);
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], { 0: true, 2: true });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect.poll(() => requests.length).toBe(8);
  await respond(page, requests[7], null, {
    code: "connection",
    message: "Output change outcome is unknown. Refresh before trying again.",
    outcome_unknown: true,
  });
  await expect.poll(() => requests.length).toBe(9);
  await respond(page, requests[8], ports);
  await expect.poll(() => requests.length).toBe(10);
  await respond(page, requests[9], null, {
    code: "connection",
    message: "State read failed",
  });
  await expect(
    details.getByText(
      "Output change outcome is unknown. Refresh before trying again.",
    ),
  ).toBeVisible();
  await expect(
    details.getByText("Could not read output states: State read failed"),
  ).toBeVisible();
  await expect(
    door.getByRole("switch", { name: "Output state unavailable" }),
  ).toBeDisabled();
  await expect(
    door.getByRole("button", { name: "Edit configuration" }),
  ).toBeEnabled();
});

test("older API records use supported interface IDs without guessing destinations", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "light_control", api_id: "light-control", supported: true },
    { name: "unsupported", api_id: "unsupported", supported: false },
    { name: "legacy", api_id: "", supported: true },
  ]);
  await dialog.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [
    { id: "light-control", name: "Light control", doc_link: "" },
    {
      id: "unsupported",
      name: "Unsupported",
      doc_link: "https://example.com/unsupported",
    },
    { id: "", name: "No ID", doc_link: "https://example.com/no-id" },
  ]);
  const list = dialog.getByRole("list", { name: "APIs", exact: true });
  await expect(list.getByRole("link")).toHaveCount(2);
  await list
    .getByRole("button", { name: "Light control", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/read",
    name: "light_control",
  });
  await respond(page, requests[3], { enabled: true });
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"enabled": true',
  );
});

test("API and interface entry points share result dialogs, errors, focus, and reconnect reads", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const apis = views.getByRole("button", { name: "APIs", exact: true });
  const interfaces = views.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    {
      id: "light-control",
      name: "Light control",
      interface_name: "light_control",
      doc_link: "https://example.com/light",
    },
  ]);
  const light = dialog.getByRole("button", {
    name: "Light control",
    exact: true,
  });
  const status = viewStatus(dialog, "Light control");
  await expect(light).toHaveAccessibleDescription(
    "Opens read-only details: light_control",
  );
  await light.focus();
  await light.press("Enter");
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/read",
    device: "A",
    name: "light_control",
  });
  await expect(apis).toHaveAttribute("aria-pressed", "true");
  await expect(interfaceDetails(page)).toBeVisible();
  await closeInterfaceDetails(page);
  await expect(light).toBeFocused();
  await expect(status).toHaveAttribute("state", "fetching");
  await respond(page, requests[2], { enabled: true });
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(interfaceDetails(page)).not.toBeVisible();
  await light.click();
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"enabled": true',
  );
  expect(requests).toHaveLength(3);
  await closeInterfaceDetails(page);

  await interfaces.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [
    {
      name: "light_control",
      api_id: "light-control",
      supported: true,
    },
  ]);
  await dialog
    .getByRole("button", { name: "light_control", exact: true })
    .click();
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"enabled": true',
  );
  expect(requests).toHaveLength(4);
  await interfaceDetails(page)
    .getByRole("button", { name: "Refresh interface", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], undefined, {
    code: "connection",
    message: "Light unavailable",
  });
  await closeInterfaceDetails(page);
  await apis.click();
  await light.click();
  await expect(interfaceDetails(page).getByRole("alert")).toHaveText(
    "Light unavailable",
  );
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"enabled": true',
  );
  expect(requests).toHaveLength(5);
  await interfaceDetails(page)
    .getByRole("button", { name: "Retry light_control", exact: true })
    .click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], { enabled: false });
  await expect(interfaceDetails(page).getByRole("alert")).toHaveCount(0);

  sockets[0].close({ code: 1001 });
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(7);
  expect(requests[6]).toMatchObject({
    type: "device/read",
    device: "A",
    name: "light_control",
  });
  await respond(page, requests[6], { reconnected: true });
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"reconnected": true',
  );
  await closeInterfaceDetails(page);
  await expect(light).toBeFocused();
  await expect(apis).toHaveAttribute("aria-pressed", "true");
});

test("reuses loaded views and interface results until explicitly refreshed", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Cached health"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const healthView = views.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  const healthStatus = viewStatus(views, "Device information");
  await expect(healthStatus).toHaveAttribute("state", "fresh");
  const apis = views.getByRole("button", { name: "APIs", exact: true });
  const interfaces = views.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ id: "cached-api" }]);
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [
    { name: "port_management", supported: true },
    { name: "light_control", supported: true },
  ]);
  const info = dialog.getByRole("button", {
    name: "port_management",
    exact: true,
  });
  const light = dialog.getByRole("button", {
    name: "light_control",
    exact: true,
  });
  const result = interfaceDetails(page).locator("pre");
  await info.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], { model: "Cached model" });
  await closeInterfaceDetails(page);
  await light.click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], null);
  await expect(result).toHaveText("null");

  await closeInterfaceDetails(page);
  await healthView.click();
  await expect(dialog.getByText("Cached health")).toBeVisible();
  await expect(healthStatus).toHaveAttribute("state", "fresh");
  await apis.click();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("cached-api");
  await interfaces.click();
  await expect(light).toHaveAttribute("aria-pressed", "true");
  await light.click();
  await expect(result).toHaveText("null");
  await closeInterfaceDetails(page);
  await info.click();
  await expect(result).toContainText("Cached model");
  expect(requests).toHaveLength(5);

  await interfaceDetails(page)
    .getByRole("button", { name: "Refresh interface" })
    .click();
  await expect.poll(() => requests.length).toBe(6);
  await expect(info).toHaveAttribute("aria-busy", "true");
  await expect(interfaces).not.toHaveAttribute("aria-busy", "true");
  await expect(result).toContainText("Cached model");
  expect(requests[5]).toMatchObject({
    type: "device/read",
    name: "port_management",
  });
  await respond(page, requests[5], { model: "Refreshed model" });
  await expect(result).toContainText("Refreshed model");
  await closeInterfaceDetails(page);
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(7);
  await expect(interfaces).toHaveAttribute("aria-busy", "true");
  await expect(
    dialog.getByRole("list", { name: "Interfaces", exact: true }),
  ).toContainText("port_management");
  expect(requests[6]).toMatchObject({ type: "device/interfaces" });
  await respond(page, requests[6], []);
  await expect(
    dialog.getByText("No interfaces reported by the device."),
  ).toBeVisible();
  await expect(info).toHaveCount(0);
  await apis.click();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("cached-api");
  await interfaces.click();
  await expect(
    dialog.getByText("No interfaces reported by the device."),
  ).toBeVisible();
  expect(requests).toHaveLength(7);
});

test("reuses capabilities only after rechecking the device and firmware", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const apis = views.getByRole("button", { name: "APIs", exact: true });
  const interfaces = views.getByRole("button", {
    name: "Interfaces",
    exact: true,
  });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ id: "api-v1" }]);
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [
    { name: "port_management", supported: true },
  ]);
  await dialog.getByRole("button", { name: "port_management" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], { model: "old data" });

  await select(page, "A", requests, 5);
  await respond(page, requests[4], health("Camera"));
  await interfaces.click();
  await expect(
    dialog.getByRole("button", { name: "port_management" }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "port_management" }).click();
  await expect.poll(() => requests.length).toBe(6);
  expect(requests[5]).toMatchObject({ type: "device/read" });
  await respond(page, requests[5], { model: "fresh data" });
  await closeInterfaceDetails(page);
  await apis.click();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("api-v1");
  expect(requests).toHaveLength(6);

  await select(page, "A", requests, 7);
  await respond(page, requests[6], {
    ...health("Camera"),
    firmware_version: "2",
  });
  await apis.click();
  await expect.poll(() => requests.length).toBe(8);
  await respond(page, requests[7], [{ id: "api-v2" }]);
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(9);
  await respond(page, requests[8], []);
  await expect(
    dialog.getByText("No interfaces reported by the device."),
  ).toBeVisible();
});

test("does not reuse capabilities after an unverifiable identity or firmware", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  const apis = dialog.getByRole("button", { name: "APIs", exact: true });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ id: "old-api" }]);
  await select(page, "A", requests, 3);
  await respond(page, requests[2], { ...health("Other"), serial: "B" });
  await apis.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [{ id: "other-api" }]);
  await select(page, "A", requests, 5);
  await respond(page, requests[4], {
    ...health("Camera"),
    firmware_version: "",
  });
  await apis.click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], [{ id: "unverified-api" }]);
  await select(page, "A", requests, 7);
  await respond(page, requests[6], health("Camera"));
  await apis.click();
  await expect.poll(() => requests.length).toBe(8);
  await respond(page, requests[7], [{ id: "new-api" }]);
});

test("keeps capability snapshots separate and invalidates them on firmware refresh", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera A"));
  const dialog = page.getByRole("dialog");
  const apis = dialog.getByRole("button", { name: "APIs", exact: true });
  const healthView = dialog.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ id: "api-a" }]);
  await select(page, "B", requests, 3);
  await respond(page, requests[2], { ...health("Camera B"), serial: "B" });
  await apis.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [{ id: "api-b" }]);

  await select(page, "A", requests, 5);
  await respond(page, requests[4], health("Camera A"));
  await apis.click();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("api-a");
  expect(requests).toHaveLength(5);
  await apis.click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], [{ id: "refreshed-api-a" }]);
  await healthView.click();
  await healthView.click();
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], {
    ...health("Camera A"),
    firmware_version: "2",
  });
  await apis.click();
  await expect.poll(() => requests.length).toBe(8);
  await respond(page, requests[7], [{ id: "new-api-a" }]);
  await select(page, "B", requests, 9);
  await respond(page, requests[8], { ...health("Camera B"), serial: "B" });
  await apis.click();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("api-b");
  expect(requests).toHaveLength(9);
});

test("discards reusable capability snapshots after reconnecting", async ({
  page,
}) => {
  await page.clock.install();
  const { requests, sockets, tokens } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  const apis = dialog.getByRole("button", { name: "APIs", exact: true });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ id: "before-reconnect" }]);
  sockets[0].close({ code: 1001 });
  await expect(page.getByText("Reconnecting to Axis…")).toBeAttached();
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect(page.getByText("Connected to Axis")).toBeAttached();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], [{ id: "reconnected" }]);
  await select(page, "A", requests, 4);
  await respond(page, requests[3], health("Camera"));
  await apis.click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], [{ id: "after-reconnect" }]);
});

test("does not replace a fresh read with an unverified cached snapshot", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog");
  const apis = dialog.getByRole("button", { name: "APIs", exact: true });
  const healthView = dialog.getByRole("button", {
    name: "Device information",
    exact: true,
  });
  await apis.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ id: "old-api" }]);
  await select(page, "A", requests, 3);
  await apis.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [{ id: "fresh-api" }]);
  await respond(page, requests[2], health("Obsolete"));
  await healthView.click();
  expect(requests).toHaveLength(4);
  await expect(dialog.getByText("Obsolete", { exact: true })).toBeVisible();
  await apis.click();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("fresh-api");
  await select(page, "A", requests, 5);
  await respond(page, requests[4], health("Camera"));
  await apis.click();
  await expect(
    dialog.getByRole("list", { name: "APIs", exact: true }),
  ).toContainText("fresh-api");
  await apis.click();
  await expect.poll(() => requests.length).toBe(6);
  await respond(page, requests[5], [{ id: "latest-api" }]);
});

test("edits a saved device in Settings without reloading health for an alias change", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Live camera"));
  const dialog = page.getByRole("dialog");
  const settings = dialog.getByRole("button", {
    name: "Settings",
    exact: true,
  });
  const device = {
    ...devices[0],
    web_proto: "https",
    port: 0,
    verify_ssl: true,
  };
  await settings.click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({ type: "device/settings", device: "A" });
  await respond(page, requests[1], { device, username: "operator" });
  const name = dialog.getByRole("textbox", { name: "Alias" });
  await expect(name).toBeFocused();
  await expect(dialog.getByLabel("New password")).toHaveValue("");
  await expect(dialog.getByLabel("Username")).toHaveValue("operator");
  const port = dialog.getByLabel("Port");
  const protocol = dialog.getByLabel("Protocol");
  await expect(port).toHaveValue("443");
  await dialog.getByRole("button", { name: "Test connection" }).click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/test-connection",
    device: "A",
    password: "",
    port: 0,
  });
  await respond(page, requests.pop(), undefined, {
    code: "connection",
    message: "Could not connect.",
  });
  await expect(dialog.getByRole("alert")).toHaveText("Could not connect.");
  await protocol.selectOption("http");
  await expect(dialog.getByRole("alert")).toBeEmpty();
  await expect(port).toHaveValue("80");
  await protocol.selectOption("https");
  await expect(port).toHaveValue("443");
  await name.fill("");
  await expect(name).toHaveAttribute("placeholder", "A");
  await name.fill("Lobby");
  await name.press("Enter");
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/configure",
    device: "A",
    alias: "Lobby",
    username: "operator",
    password: "",
    port: 0,
    web_proto: "https",
    verify_ssl: true,
  });
  await respond(page, requests[2], undefined, {
    code: "storage",
    message: "That name is already in use.",
  });
  await expect(dialog.getByRole("alert")).toHaveText(
    "That name is already in use.",
  );
  await expect(name).toHaveValue("Lobby");
  await name.fill("Front entrance");
  await dialog.getByRole("button", { name: "Save settings" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], {
    device: { ...device, alias: "Front entrance" },
    connection_changed: false,
  });
  const title = dialog.getByRole("heading", {
    name: "Front entrance",
    exact: true,
  });
  await expect(title).toBeVisible();
  await expect(settings).toBeFocused();
  await expect(dialog.getByText("Live camera")).toBeVisible();
  await settings.click();
  await expect.poll(() => requests.length).toBe(5);
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(
    page.getByRole("button", { name: /Front entrance camera-a/ }),
  ).toBeVisible();
  expect(requests).toHaveLength(5);
});

test("refreshes the saved device view after validated connection settings change", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Old connection"));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Settings", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  const device = {
    ...devices[0],
    web_proto: "https",
    port: 0,
    verify_ssl: true,
  };
  await respond(page, requests[1], { device, username: "operator" });
  await dialog.getByLabel("Address").fill("camera-new");
  await dialog.getByLabel("New password").fill("test-new-password");
  await dialog.getByLabel("Port").fill("8443");
  const save = dialog.getByRole("button", { name: "Save settings" });
  const testConnection = dialog
    .locator("axis-button")
    .filter({ hasText: "Test connection" });
  await expect(save).toBeDisabled();
  await testConnection.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests.pop(), undefined, {
    code: "connection",
    message: "Could not connect.",
  });
  await expect(testConnection).toHaveAttribute("variant", "danger");
  await expect(testConnection.getByRole("button")).toHaveCSS(
    "border-top-color",
    "rgb(160, 0, 0)",
  );
  await expect(testConnection).toHaveText("Test connection");
  await expect(save).toBeDisabled();
  await testConnection.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests.pop(), "A");
  await expect(testConnection).toHaveAttribute("variant", "success");
  await expect(save).toBeEnabled();
  await dialog.getByLabel("Port").fill("9443");
  await expect(testConnection).toHaveAttribute("variant", "neutral");
  await expect(save).toBeDisabled();
  await testConnection.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests.pop(), "A");
  await expect(testConnection).toHaveAttribute("variant", "success");
  await dialog.getByLabel("Alias").fill("New name");
  await expect(testConnection).toHaveAttribute("variant", "success");
  await save.click();
  await expect.poll(() => requests.length).toBe(3);
  await page.mouse.click(2, 2);
  await expect(dialog).toBeVisible();
  expect(requests[2]).toMatchObject({
    type: "device/configure",
    host: "camera-new",
    port: 9443,
    password: "test-new-password",
  });
  await respond(page, requests[2], {
    device: { ...device, host: "camera-new", port: 9443 },
    connection_changed: true,
  });
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({ type: "device/health", device: "A" });
  await expect(dialog.getByText("Old connection")).toHaveCount(0);
  await respond(page, requests[3], health("New connection"));
  await expect(dialog.getByText("New connection")).toBeVisible();
});

test("keeps device details scrollable without extending the list page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 480 });
  const { requests } = await openApp(page);
  const pageHeight = () =>
    page.evaluate(() => document.documentElement.scrollHeight);
  const closedHeight = await pageHeight();

  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const devicesBox = page.locator("axis-device-list");
  const expectAligned = async () => {
    await expect
      .poll(async () => {
        const dialogTop = await dialog.evaluate(
          (element) => element.getBoundingClientRect().top,
        );
        const devicesTop = await devicesBox.evaluate(
          (element) => element.getBoundingClientRect().top + window.scrollY,
        );
        return dialogTop - devicesTop;
      })
      .toBeCloseTo(0);
  };
  await expectAligned();
  await respond(page, requests[0], health("Camera"));
  await expect(dialog.getByText("Camera", { exact: true })).toBeVisible();
  await expectAligned();
  const bounds = await dialog.boundingBox();
  expect(bounds.width).toBeGreaterThan(350);
  expect(bounds.height).toBeLessThan(480);
  expect(await pageHeight()).toBe(closedHeight);
  const content = dialog.locator(".dialog-content");
  await expect
    .poll(() =>
      content.evaluate(
        (element) => element.scrollHeight - element.clientHeight,
      ),
    )
    .toBeGreaterThan(0);
  await content.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(dialog.getByRole("button", { name: "Close" })).toBeInViewport();
  await page.setViewportSize({ width: 900, height: 720 });
  await expectAligned();
});

test("preserves the device list scroll position while a dialog is open", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 480 });
  const extraDevices = Array.from({ length: 25 }, (_, index) => ({
    serial: `extra-${index}`,
    alias: `Extra camera ${index}`,
    host: `camera-${index}`,
    model: "",
    discovery: null,
  }));
  const { requests } = await openApp(page, [...devices, ...extraDevices]);
  const row = page.getByRole("button", { name: /Extra camera 20/ });
  await row.scrollIntoViewIfNeeded();
  const originalScroll = await page.evaluate(() => window.scrollY);
  expect(originalScroll).toBeGreaterThan(0);
  await row.click();
  await expect.poll(() => requests.length).toBe(1);
  const dialog = page.getByRole("dialog", { name: "Extra camera 20" });
  await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
  expect(await page.evaluate(() => window.scrollY)).toBe(originalScroll);
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  expect(await page.evaluate(() => window.scrollY)).toBe(originalScroll);
});

for (const serial of ["A", "B"]) {
  test(`health component preserves identity reporting for serial ${serial}`, async ({
    page,
  }) => {
    const { requests } = await openApp(page);
    await select(page, "A", requests, 1);
    await respond(page, requests[0], { ...health("Camera"), serial });
    if (serial === "A") {
      await expect(page.getByText("Serial", { exact: true })).toBeVisible();
      await expect(page.getByText("Saved serial", { exact: true })).toHaveCount(
        0,
      );
      await expect(page.getByText("Warning:", { exact: false })).toHaveCount(0);
    } else {
      await expect(
        page.getByText("Saved serial", { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText("Reported serial", { exact: true }),
      ).toBeVisible();
      await expect(page.getByText("Warning:", { exact: false })).toBeVisible();
    }
  });
}

test("system themes keep text readable and controls usable on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await openApp(page, [
    { ...devices[0], alias: "Camera A with a long descriptive device name" },
  ]);
  const backgrounds = [];
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    const colors = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return { text: style.color, background: style.backgroundColor };
    });
    backgrounds.push(colors.background);
    const luminance = (color) => {
      const channels = color.match(/[\d.]+/g).map((value) => {
        const channel = Number(value) / 255;
        return channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };
    const text = luminance(colors.text);
    const background = luminance(colors.background);
    expect(
      (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05),
    ).toBeGreaterThanOrEqual(4.5);
    const button = page.getByRole("button", { name: "Camera A", exact: false });
    const bounds = await button.boundingBox();
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  }
  expect(backgrounds[0]).not.toBe(backgrounds[1]);
  expect(errors).toEqual([]);
});
