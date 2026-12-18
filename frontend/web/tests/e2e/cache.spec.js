import { expect, test } from "@playwright/test";
import {
  closeInterfaceDetails,
  health,
  interfaceDetails,
  openApp,
  openAppWithCache,
  respond,
  select,
  viewStatus,
} from "./helpers.js";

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
