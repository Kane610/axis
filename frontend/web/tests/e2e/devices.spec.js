import { expect, test } from "@playwright/test";
import { devices, health, openApp, respond, select } from "./helpers.js";
import { openSample } from "./screens.js";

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
  await expect(scan).toHaveAccessibleName("Discover devices");
  await expect(page.locator(".scan-status")).toHaveText("1 new device found.");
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
  await expect(discovered.locator(".meta")).toHaveText(
    "Test camera · 192.0.2.2 · 00:40:8c:01:02:03",
  );
  await expect(discovered).toContainText("Discovered");
  const discoveredButton = discovered.getByRole("button");
  await expect(discoveredButton).toBeEnabled();
  await expect(saved).toBeEnabled();
  await expect(saved).toHaveAccessibleName(
    "Camera A Saved camera · camera-a · 00:40:8c:01:02:04",
  );
  const secondSaved = list.getByRole("button", {
    name: "Camera B M3115 Lobby AXIS M3115-LVE · camera-b · B",
    exact: true,
  });
  await expect(secondSaved).toBeVisible();
  const deviceNameBox = await discovered.locator(".device-name").boundingBox();
  const deviceMetaBox = await discovered.locator(".meta").boundingBox();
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
  await expect(dialog.getByRole("status")).toHaveText(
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
  await expect(dialog.getByRole("status")).toContainText(
    "Connection successful",
  );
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
  await expect(scan).toHaveAccessibleName("Discover devices");
  await expect(page.locator(".scan-status")).toHaveText("1 new device found.");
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
  await expect(scan).toHaveAccessibleName("Discover devices");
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
  const retry = page.getByRole("button", { name: "Retry discovery" });
  await expect(
    page.getByRole("status").getByText("Device discovery failed."),
  ).toBeVisible();
  await expect(page.locator(".scan-status")).toHaveCSS(
    "color",
    "rgb(160, 0, 0)",
  );
  await retry.click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], []);
  await expect(
    page.getByRole("button", { name: "Discover devices", exact: true }),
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
    await page.getByRole("button", { name: "Retry discovery" }).click();
    await expect.poll(() => requests.length).toBe(1);
    await expect(tile).toBeVisible();
    await respond(page, requests[0], []);
    await expect(tile).toHaveCount(0);
  });
}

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
  await expect(dialog.getByRole("alert")).toHaveCount(0);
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
  await expect(dialog.getByRole("alert")).toHaveText("Could not connect.");
  await expect(testConnection).toHaveText("Test connection");
  await expect(save).toBeDisabled();
  await testConnection.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests.pop(), "A");
  await expect(dialog.getByRole("status")).toContainText(
    "Connection successful",
  );
  await expect(save).toBeEnabled();
  await dialog.getByLabel("Port").fill("9443");
  await expect(dialog.getByRole("status")).toHaveText(
    "Test the connection before saving.",
  );
  await expect(save).toBeDisabled();
  await testConnection.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests.pop(), "A");
  await expect(dialog.getByRole("status")).toContainText(
    "Connection successful",
  );
  await dialog.getByLabel("Alias").fill("New name");
  await expect(dialog.getByRole("status")).toContainText(
    "Connection successful",
  );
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

test("the first page finds saved and discovered devices", async ({ page }) => {
  await openSample(page);
  const search = page.getByRole("searchbox", { name: "Search devices" });
  const rows = page
    .getByRole("list", { name: "Devices" })
    .getByRole("listitem");
  await expect(rows).toHaveCount(4);
  // By name, model, firmware, address, and MAC address of a new device.
  for (const [text, found] of [
    ["garage", "Garage"],
    ["m1075", "Entrance"],
    ["12.10.70", "Front door"],
    ["192.0.2.12", "Entrance"],
    ["b8a44f", "New camera"],
  ]) {
    await search.fill(text);
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText(found);
  }
  await search.fill("nothing like this");
  await expect(rows).toHaveCount(0);
  await expect(page.getByText("No matching devices.")).toBeVisible();

  // The text stays while a device is open.
  await search.fill("garage");
  await page.getByRole("button", { name: /^Garage/ }).click();
  await page
    .getByRole("dialog", { name: "Garage" })
    .getByRole("button", { name: "Close" })
    .click();
  await expect(search).toHaveValue("garage");

  // What a scan finds shows, whatever was searched for.
  await page.getByRole("button", { name: "Discover devices" }).click();
  await expect(search).toHaveValue("");
  await expect(rows).toHaveCount(4);
});
