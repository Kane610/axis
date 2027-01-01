import { expect, test } from "@playwright/test";
import {
  closeInterfaceDetails,
  devices,
  health,
  interfaceDetails,
  openApp,
  openAppWithCache,
  respond,
  select,
  viewStatus,
  interfaceRow,
} from "./helpers.js";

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
  const light = dialog.getByRole("button", interfaceRow("Light"));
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
  await dialog.getByRole("button", interfaceRow("Light")).click();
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
    dialog.getByRole("button", interfaceRow("Light")),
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
    page.getByRole("button", interfaceRow("port_management")),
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

test("Refresh in the header reads the open view again and keeps its data in place", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  const refresh = dialog.getByRole("button", { name: "Refresh", exact: true });

  await refresh.click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({ type: "device/health", device: "A" });
  await expect(refresh).toHaveAttribute("aria-busy", "true");
  await expect(dialog.getByText("Camera", { exact: true })).toBeVisible();
  await respond(page, requests[1], health("Newer"));
  await expect(dialog.getByText("Newer", { exact: true })).toBeVisible();
  await expect(refresh).not.toHaveAttribute("aria-busy");
  await expect(refresh).toBeFocused();

  // It follows the open view.
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], []);
  await refresh.click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({ type: "device/apis", device: "A" });
  await respond(page, requests[3], []);

  // Events stream in, and Settings reads nothing from the device.
  await views.getByRole("button", { name: "Events", exact: true }).click();
  await expect(dialog.getByRole("heading", { name: "Events" })).toBeVisible();
  await expect(refresh).toHaveCount(0);
  await dialog.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(refresh).toHaveCount(0);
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
  await expect(status).toHaveAttribute("state", "error");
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
  await expect(status).toHaveAttribute("state", "error");
  await expect(status).toHaveCSS("background-color", "rgb(160, 0, 0)");
  await expect(status).toHaveAttribute("title", title);
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], []);
  await expect(status).toHaveAttribute("state", "error");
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
  await expect(status).toHaveAttribute("state", "none");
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
  await expect(status).toHaveAttribute("state", "error");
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
  await expect(status).toHaveAttribute("state", "error");

  await select(page, "A", requests, 4);
  await respond(page, requests[3], health("Camera"));
  await expect(status).toHaveAttribute("state", "error");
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
  await expect(status).toHaveAttribute("state", "none");
  await expect(status).not.toHaveAttribute("title");
  await apis.click();
  await expect.poll(() => requests.length).toBe(6);
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await respond(page, requests[5], []);
  await expect(status).toHaveAttribute("state", "fresh");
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
  await expect(status).toHaveAttribute("state", "none");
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
  await dialog.getByRole("button", interfaceRow("Light")).click();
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
  await expect(status).toHaveAttribute("state", "error");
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
  await expect(
    dialog.getByRole("button", interfaceRow("Sensor")),
  ).toBeVisible();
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
  await expect(dialog.getByRole("button", interfaceRow("Light"))).toBeVisible();
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/interfaces", device: "A" });
  await expect(status).toHaveAttribute("state", "fetching");
  await expect(dialog.getByRole("button", interfaceRow("Light"))).toBeVisible();
  await respond(page, requests[2], [{ name: "Sensor", supported: true }]);
  await expect(status).toHaveAttribute("state", "fresh");
  await expect(
    dialog.getByRole("button", interfaceRow("Sensor")),
  ).toBeVisible();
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
  await expect(dialog.getByRole("button", interfaceRow("Light"))).toBeVisible();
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
  const shortcut = dialog.getByRole("button", interfaceRow("api_discovery"));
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
  await expect(status).toHaveAttribute("state", "error");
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
  const shortcut = dialog.getByRole(
    "button",
    interfaceRow("Basic Device Info"),
  );
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "basic_device_info", supported: true },
  ]);
  await expect(shortcut).toHaveAccessibleName(/Opens Device information/);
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
  await expect(status).toHaveAttribute("state", "error");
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
  const details = page.getByRole("dialog", { name: "mDNS-SD" });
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
  await expect(list.locator(".row-text > span:first-child")).toHaveText([
    "Application",
    "Credentials",
    "File",
    "HTTP",
    "id-only",
    "Invalid",
    "Missing",
    "Relative",
  ]);
  const link = list.getByRole("link", { name: /^Application / });
  const application = list.getByRole("listitem").filter({
    has: page.getByRole("link", { name: /^Application / }),
  });
  await expect(application).toContainText(
    "API Discovery · custom-api v1.2 · released",
  );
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
  const basic = list.getByRole("button", { name: /^Basic Device Information/ });
  await expect(basic).toHaveAccessibleName(/Opens Device information$/);
  await expect(list.getByRole("link")).toHaveCount(0);
  await basic.click();
  await expect(
    views.getByRole("button", { name: "Device information", exact: true }),
  ).toBeFocused();
  await expect(dialog.getByText("Camera", { exact: true })).toBeVisible();
  expect(requests).toHaveLength(2);
  await apis.click();
  await list
    .getByRole("button", { name: /^API Discovery/ })
    .first()
    .click();
  await expect(apis).toBeFocused();
  expect(requests).toHaveLength(2);
  await list.getByRole("button", { name: /^Application/ }).click();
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
  await list.getByRole("button", { name: /^Light control/ }).click();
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
  const light = dialog.getByRole("button", { name: /^Light control/ });
  const status = viewStatus(dialog, "Light control");
  await expect(light).toHaveAccessibleName(
    /Opens read-only details: light_control$/,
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
  await dialog.getByRole("button", interfaceRow("light_control")).click();
  await expect(interfaceDetails(page).locator("pre")).toContainText(
    '"enabled": true',
  );
  expect(requests).toHaveLength(4);
  await interfaceDetails(page)
    .getByRole("button", { name: "Refresh", exact: true })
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

test("Probe an API sends one read and shows the device's reply as it is", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  const trigger = dialog.getByRole("button", { name: "Probe an API…" });
  await trigger.click();
  const probe = page.getByRole("dialog", { name: "Probe an API" });
  await expect(probe.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(probe.getByLabel("Method")).toHaveValue("getSupportedVersions");
  await expect(probe.getByLabel("API version")).toHaveValue("1.0");

  await probe.getByLabel("Path").fill("/axis-cgi/siren_and_light.cgi");
  await probe.getByLabel("Parameters (optional JSON object)").fill("[1]");
  await probe.getByRole("button", { name: "Send read" }).click();
  await expect(probe.getByRole("alert")).toHaveText(
    "Parameters must be a JSON object, such as {}.",
  );
  expect(requests).toHaveLength(2);

  await probe.getByLabel("Method").fill("getCapabilities");
  await probe
    .getByLabel("Parameters (optional JSON object)")
    .fill('{"light": true}');
  await probe.getByLabel("Path").press("Enter");
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/probe",
    device: "A",
    path: "/axis-cgi/siren_and_light.cgi",
    method: "getCapabilities",
    api_version: "1.0",
    params: { light: true },
  });
  await expect(probe.getByRole("status")).toHaveText("Waiting for the device…");
  await respond(page, requests[2], {
    apiVersion: "1.0",
    data: { capabilities: { healthCheckSupport: true } },
  });
  await expect(probe.getByRole("heading", { name: "Reply" })).toBeVisible();
  await expect(probe.locator("pre")).toContainText(
    '"healthCheckSupport": true',
  );

  await probe.getByLabel("Method").fill("start");
  await probe.getByRole("button", { name: "Send read" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], undefined, {
    code: "validation",
    message: "Only read methods, whose names start with get, can be probed.",
  });
  await expect(probe.getByRole("alert")).toHaveText(
    "Only read methods, whose names start with get, can be probed.",
  );
  await expect(probe.locator("pre")).toHaveCount(0);

  await probe.getByLabel("Method").fill("getStatus");
  await probe.getByRole("button", { name: "Send read" }).click();
  await expect.poll(() => requests.length).toBe(5);
  await page.keyboard.press("Escape");
  await expect(probe).toBeHidden();
  await expect(trigger).toBeFocused();
  await respond(page, requests[4], { data: "late" });
  await trigger.click();
  await expect(probe.getByLabel("Method")).toHaveValue("getStatus");
  await expect(probe.locator("pre")).toHaveCount(0);
  await expect(probe.getByRole("status")).toHaveCount(0);
  await probe.getByRole("button", { name: "Close" }).click();
  await expect(trigger).toBeFocused();
  expect(requests).toHaveLength(5);
});

test("the Device requests panel lists the device's requests and clears them", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const panel = dialog.locator("details.device-requests");
  await panel.getByText("Device requests", { exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({
    type: "device/requests",
    device: "A",
  });
  const entry = {
    started_at: 1766500000.123,
    method: "POST",
    path: "/axis-cgi/basicdeviceinfo.cgi",
    body: '{"apiVersion":"1.0","method":"getAllProperties"}',
    status: 200,
    error: "",
    duration_ms: 12,
    response_bytes: 33,
    response: '{"apiVersion":"1.0","data":{}}',
  };
  await respond(page, requests[1], [
    {
      ...entry,
      path: "/axis-cgi/param.cgi?action=list",
      body: "",
      response: "",
    },
    { ...entry, status: 503 },
  ]);
  const rows = panel.getByRole("listitem");
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText(
    "POST /axis-cgi/basicdeviceinfo.cgi · HTTP 503 · 12 ms",
  );
  await rows.first().getByText("HTTP 503").click();
  await expect(rows.first().locator("pre")).toHaveText([
    entry.body,
    entry.response,
  ]);
  await expect(rows.first()).toContainText("Received");
  await expect(rows.nth(1)).toContainText("/axis-cgi/param.cgi?action=list");

  // It reads again while open.
  await expect.poll(() => requests.length, { timeout: 5000 }).toBe(3);
  await respond(page, requests[2], [entry]);
  await expect(rows).toHaveCount(1);

  await panel.getByRole("button", { name: "Clear requests" }).click();
  await expect
    .poll(() => requests.map((request) => request.type))
    .toContain("device/requests-clear");
  const clear = requests.find(
    (request) => request.type === "device/requests-clear",
  );
  await respond(page, clear, null);
  await expect(panel.getByText("No requests recorded yet.")).toBeVisible();

  // Closing the panel stops the reads.
  await panel.getByText("Device requests", { exact: true }).click();
  const count = requests.length;
  await page.waitForTimeout(2500);
  expect(
    requests
      .slice(count)
      .filter((request) => request.type === "device/requests"),
  ).toEqual([]);
});

test("the Device requests panel rests while Settings takes its place", async ({
  page,
}) => {
  await page.clock.install();
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const panel = dialog.locator("details.device-requests");
  await panel.getByText("Device requests", { exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  const settings = dialog.getByRole("button", {
    name: "Settings",
    exact: true,
  });
  await settings.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    device: devices[0],
    username: "operator",
  });
  await expect(panel).toHaveCount(0);
  await page.clock.fastForward(10_000);
  expect(requests).toHaveLength(3);

  // Back in the view, it is open as before and reads again.
  await settings.click();
  await expect(panel).toHaveAttribute("open", "");
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({ type: "device/requests", device: "A" });
});

test("the Device requests panel stops reading when its device is gone", async ({
  page,
}) => {
  await page.clock.install();
  const saved = [...devices];
  const { requests, sockets, tokens } = await openApp(page, saved);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const panel = page
    .getByRole("dialog", { name: "Camera A" })
    .locator("details.device-requests");
  await panel.getByText("Device requests", { exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);

  // Device A was removed elsewhere; the list read after reconnecting lacks it.
  saved.splice(0, 1);
  sockets[0].close({ code: 1001 });
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect(page.getByRole("button", { name: /Camera A/ })).toHaveCount(0);
  // Answer the read sent on reconnecting, which would schedule the next one.
  for (const request of requests.slice(2))
    if (request.type === "device/requests") await respond(page, request, []);
  const count = requests.length;
  await page.clock.fastForward(6000);
  expect(
    requests
      .slice(count)
      .filter((request) => request.type === "device/requests"),
  ).toEqual([]);
});
