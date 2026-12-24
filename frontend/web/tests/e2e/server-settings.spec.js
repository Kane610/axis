import { expect, test } from "@playwright/test";
import { devices, openApp, respond } from "./helpers.js";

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

test("server settings close while loading and return focus to their button", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  const open = page.getByRole("button", {
    name: "Server settings",
    exact: true,
  });
  const dialog = page.getByRole("dialog", { name: "Server settings" });
  for (const close of ["Close", "Escape"]) {
    await open.focus();
    await page.keyboard.press("Enter");
    await expect(dialog.getByRole("status")).toHaveText(
      "Reading server settings…",
    );
    const button = dialog.getByRole("button", { name: "Close" });
    await expect(button).toBeFocused();
    if (close === "Close") await button.press("Enter");
    else await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
  }
  expect(requests.map((request) => request.type)).toEqual([
    "server/settings",
    "server/settings",
  ]);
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
    dialog.getByText(/signature present, not verified/),
  ).toBeVisible();
  const packageRow = dialog
    .getByRole("list", { name: "Packages" })
    .getByRole("listitem")
    .filter({ hasText: "vendor ID 123" });
  await expect(packageRow).toContainText("SDK 3.0");
  await expect(packageRow).toContainText("1024 bytes");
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
  await expect(
    browser.getByRole("list", { name: "Folders" }).locator("axis-button"),
  ).toHaveText(["Open ACAPs", "Open beta", "Open Zulu"]);
  await expect(browser.getByRole("list", { name: "Folders" })).toHaveCSS(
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

test("cancelling folder browsing closes the folder browser", async ({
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
  await respond(page, requests[1], {
    path: "/current",
    parent: "/",
    directories: [],
  });
  const browser = dialog.getByRole("region", { name: "Browse server folders" });
  await expect(browser).toContainText("Current folder: /current");
  await browser.getByRole("button", { name: "Cancel browsing" }).click();
  await expect(browser).toBeHidden();
  await expect(dialog.getByLabel("Server folder")).toHaveValue("");
});
