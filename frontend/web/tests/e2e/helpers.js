// Shared browser-test setup: a mocked server, WebSocket, and common steps.
import { expect } from "@playwright/test";
import { fileURLToPath } from "node:url";

export const devices = [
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

export function assessedCandidate(candidate) {
  return {
    ...candidate,
    findings:
      candidate.findings ??
      candidate.warnings.map((message) => ({ kind: "review", message })),
  };
}

// Pages opened in one browser context share a server, which forwards cache
// notices from one page's socket to the others.
const contextSockets = new WeakMap();

function relaySockets(page) {
  const context = page.context();
  if (!contextSockets.has(context)) contextSockets.set(context, new Set());
  return contextSockets.get(context);
}

export async function openApp(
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
  // The web client build the mocked server reports; tests change it to
  // simulate a server restarted with a new bundle.
  const server = { build: "first-build" };
  const tokens = [];
  const firmwareBatchRequests = [];
  const onlineRequests = [];
  const onlineFirmware = { devices: {}, checking: false, error: "" };
  // Published listings the mocked server answers with, keyed by device and
  // by version.
  const firmwareReleases = {};
  const firmwareReleaseFiles = {};
  await page.route("http://axis.test/**", (route) => {
    const script = new URL(route.request().url()).pathname === "/app.js";
    return route.fulfill({
      path: fileURLToPath(
        new URL(
          script
            ? "../../../app/web/static/app.js"
            : "../../../app/web/static/index.html",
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
  const relay = relaySockets(page);
  await page.routeWebSocket("ws://axis.test/api/websocket", (socket) => {
    sockets.push(socket);
    relay.add(socket);
    socket.onClose(() => relay.delete(socket));
    let firstDiscovery = true;
    socket.onMessage((raw) => {
      const message = JSON.parse(raw);
      if ("token" in message) {
        tokens.push(message.token);
        if (ready())
          socket.send(
            JSON.stringify({ type: "ready", version: 1, build: server.build }),
          );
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
      } else if (message.type === "firmware/releases") {
        onlineRequests.push(message);
        socket.send(
          JSON.stringify({
            id: message.id,
            result: firmwareReleases[message.device],
          }),
        );
      } else if (message.type === "firmware/release-files") {
        onlineRequests.push(message);
        socket.send(
          JSON.stringify({
            id: message.id,
            result: firmwareReleaseFiles[message.version],
          }),
        );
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
      } else if (message.type === "cache/notify") {
        for (const other of relay)
          if (other !== socket)
            other.send(
              JSON.stringify({ type: "cache/changed", result: message.change }),
            );
        socket.send(JSON.stringify({ id: message.id, result: null }));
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
      page.getByRole("status").filter({
        hasText:
          /^(No Axis devices found|All discovered devices are already saved)\.$/,
      }),
    ).toBeVisible();
  return {
    requests,
    cacheRequests,
    automaticScans,
    sockets,
    tokens,
    server,
    supportRequests,
    catalogRequests,
    updateRequests,
    firmwareBatchRequests,
    onlineRequests,
    onlineFirmware,
    firmwareReleases,
    firmwareReleaseFiles,
  };
}

export async function respond(page, request, result, error, cacheWarning = "") {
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

export async function openAppWithCache(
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

export function health(product) {
  return {
    serial: "A",
    product,
    model: "Model",
    firmware_version: "1",
    observed_at: "now",
  };
}

export function viewStatus(container, name) {
  return container
    .locator("axis-button")
    .filter({ hasText: name })
    .locator("axis-view-status");
}

export async function select(page, name, requests, count) {
  if (await interfaceDetails(page).isVisible())
    await page.keyboard.press("Escape");
  if (await page.getByRole("dialog").isVisible())
    await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: `Camera ${name}`, exact: false })
    .click();
  await expect.poll(() => requests.length).toBe(count);
}

export function interfaceDetails(page) {
  return page.locator("axis-dialog.interface-details dialog");
}

export async function closeInterfaceDetails(page) {
  await interfaceDetails(page)
    .getByRole("button", { name: "Close", exact: true })
    .click();
}

/**
 * Find an interface row by its title. The row's accessible name is its visible
 * text: the title, then its details.
 */
export function interfaceRow(title) {
  return {
    name: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?: |$)`),
  };
}

/** Published listings for device A's model, as the server answers them. */
export function publishedReleases(firmwareReleases, firmwareReleaseFiles) {
  const url = "https://ftp.axis.com/pub/axis/software/PACS/A9161/";
  firmwareReleases.A = {
    device: "A",
    model: "A9161",
    url,
    releases: ["1.84.4", "1.84.3", "1.82.0", "1.81.2", "1.81.0", "1.80.0"].map(
      (version) => ({ version, published: "01-Jan-2026 00:00" }),
    ),
    error: "",
  };
  firmwareReleaseFiles["1.80.0"] = {
    device: "A",
    version: "1.80.0",
    files: [
      {
        name: "A9161_1_80_0.bin",
        published: "01-Jan-2025 00:00",
        size: 52428800,
        image: true,
      },
      {
        name: "A9161_1_80_0_sbom.cdx.json",
        published: "01-Jan-2025 00:00",
        size: 2196525,
        image: false,
      },
    ],
    error: "",
  };
}

/** Open device A's firmware details, which list its published releases. */
export async function openFirmwareDetails(page, requests) {
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Controller"));
  const device = page.getByRole("dialog", { name: "Camera A", exact: true });
  await device.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "firmware_management", supported: true },
  ]);
  await device.getByRole("button", interfaceRow("firmware_management")).click();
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
  return interfaceDetails(page);
}
