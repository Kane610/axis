import { expect, test } from "@playwright/test";
import {
  closeInterfaceDetails,
  health,
  interfaceDetails,
  openApp,
  respond,
  select,
  viewStatus,
  interfaceRow,
} from "./helpers.js";
import { openSample } from "./screens.js";

/** Open the details of an interface that reads as ``value``. */
async function openDetails(page, name, value) {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [{ name, supported: true }]);
  await dialog.locator(`axis-button[data-interface="${name}"]`).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], value);
  return { requests, details: interfaceDetails(page) };
}

test("Enter saves a PIR sensitivity once it is valid, and focus returns to its button", async ({
  page,
}) => {
  const sensor = { id: "0", sensitivity: 0.4, configurable: true };
  const { requests, details } = await openDetails(
    page,
    "pir_sensor_configuration",
    { 0: sensor },
  );
  const edit = details.getByRole("button", { name: "Edit sensitivity" });
  await edit.click();
  const value = details.getByLabel("Value", { exact: true });
  // Unchanged and invalid values have nothing to save.
  await value.press("Enter");
  await value.fill("1.2");
  await value.press("Enter");
  expect(requests).toHaveLength(3);
  await value.fill("0.8");
  await value.press("Enter");
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/pir-sensitivity-set",
    sensitivity: 0.8,
    confirmed: true,
  });
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], { 0: { ...sensor, sensitivity: 0.8 } });
  await expect(edit).toBeFocused();
});

test("Enter saves a port, but does not take focus from what was chosen meanwhile", async ({
  page,
}) => {
  const settings = { direction: "input", usage: "Door", input_name: "Entry" };
  const port = {
    id: "0",
    name: "Entry",
    direction: "input",
    configurable: true,
    port_settings: settings,
  };
  const { requests, details } = await openDetails(page, "port_cgi", {
    0: port,
  });
  const edit = details.getByRole("button", { name: "Edit configuration" });
  await edit.click();
  await details.getByLabel("Input name", { exact: true }).fill("Gate");
  await details.getByLabel("Input name", { exact: true }).press("Enter");
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/port-configuration-set",
    settings: { input_name: "Gate" },
    confirmed: true,
  });
  const close = details.getByRole("button", { name: "Close", exact: true });
  await close.focus();
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], { 0: { ...port, name: "Gate" } });
  await expect(edit).toBeEnabled();
  await expect(close).toBeFocused();
});

test("Enter saves the mDNS-SD name and reviews a scan before it starts", async ({
  page,
}) => {
  const { requests, details } = await openDetails(
    page,
    "device_configuration.mdnssd",
    { 0: { id: "0", enabled: true, friendly_name: "Camera" } },
  );
  const name = details.getByLabel("Friendly name");
  await name.fill("Front door");
  await name.press("Enter");
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/mdnssd-setting",
    field: "friendly_name",
    value: "Front door",
  });
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], {
    0: { id: "0", enabled: true, friendly_name: "Front door" },
  });
  await expect(name).toBeFocused();

  await details.getByLabel("Scan duration (seconds)").fill("3");
  await details.getByLabel("Scan duration (seconds)").press("Enter");
  await expect(
    details.getByRole("group", { name: /^Scan for 3 seconds/ }),
  ).toBeFocused();
  expect(requests).toHaveLength(5);
});

test("Interfaces and APIs narrow to what is typed until the dialog closes", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const views = dialog.getByRole("navigation", { name: "Device views" });
  await views.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "light_control", api_id: "light-control", supported: true },
    { name: "param_cgi", supported: true },
    { name: "siren_and_light", api_id: "siren-and-light", supported: false },
  ]);

  const interfaces = dialog.getByRole("searchbox", {
    name: "Search interfaces",
  });
  const rows = dialog
    .getByRole("list", { name: "Interfaces", exact: true })
    .getByRole("button");
  await expect(rows).toHaveCount(2);
  await interfaces.fill("LIGHT-");
  await expect(rows).toHaveCount(1);
  await expect(rows).toHaveAccessibleName(/^light_control/);
  await expect(dialog.getByText("Unsupported interfaces (0)")).toHaveCount(0);
  await interfaces.fill("light");
  await expect(dialog.getByText("Unsupported interfaces (1)")).toBeVisible();
  await interfaces.fill("nothing like it");
  await expect(dialog.getByText("No matching interfaces.")).toBeVisible();
  await expect(dialog.getByText(/^Unsupported interfaces/)).toHaveCount(0);

  // Opening a result keeps the search, so the next match is one step away.
  await interfaces.fill("light");
  await rows.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {});
  await closeInterfaceDetails(page);
  await expect(interfaces).toHaveValue("light");
  await expect(rows).toBeFocused();

  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [
    {
      id: "light-control",
      name: "Illumination",
      interface_name: "light_control",
    },
    { id: "param-cgi", name: "Legacy Parameter Handling" },
  ]);
  const apis = dialog.getByRole("searchbox", { name: "Search APIs" });
  const list = dialog
    .getByRole("list", { name: "APIs", exact: true })
    .getByRole("listitem");
  await expect(apis).toHaveValue("");
  await expect(list).toHaveCount(2);
  for (const [text, name] of [
    ["illum", "Illumination"],
    ["light-control", "Illumination"],
    ["light_control", "Illumination"],
    ["param-", "Legacy Parameter Handling"],
  ]) {
    await apis.fill(text);
    await expect(list).toHaveCount(1);
    await expect(list).toContainText(name);
  }
  await apis.fill("nothing like it");
  await expect(dialog.getByText("No matching APIs.")).toBeVisible();

  // Opening the dialog again starts without a search.
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await select(page, "A", requests, 5);
  await respond(page, requests[4], health("Camera"));
  await views.getByRole("button", { name: "APIs", exact: true }).click();
  await expect(apis).toHaveValue("");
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
    list.locator("axis-button > .row-text > .view-label"),
  ).toHaveText(["applications", "Light", "Sensor"]);
  await dialog.locator(".unsupported-interfaces summary").click();
  const light = dialog.getByRole("button", interfaceRow("Light"));
  const sensor = dialog.getByRole("button", interfaceRow("Sensor"));
  const lightStatus = viewStatus(dialog, "Light");
  const sensorStatus = viewStatus(dialog, "Sensor");
  await expect(sensor).toHaveAccessibleName(
    /0 items.*Not initialized.*Not advertised.*Not probed/,
  );
  await expect(light).toHaveAccessibleName(
    /light-control v1\.2 · 2 items.*Initialized.*Advertised.*Probe succeeded/,
  );
  const lightRow = list.locator('axis-button[data-interface="Light"]');
  await expect(lightRow).toContainText("light-control v1.2 · 2 items");
  await expect(lightRow).toContainText(
    "✓ Initialized · ✓ Advertised · ✓ Probe succeeded",
  );
  await expect(lightRow).not.toContainText("Opens read-only details");
  await expect(
    dialog.getByRole("button", interfaceRow("Unsupported")),
  ).toBeDisabled();
  await expect(
    dialog.getByRole("button", interfaceRow("Unsupported")),
  ).toHaveAccessibleName(/Not initialized.*Probe failed/);
  const rowBounds = await light.boundingBox();
  expect(rowBounds.x).toBeGreaterThanOrEqual(0);
  expect(rowBounds.x + rowBounds.width).toBeLessThanOrEqual(390);
  await expect(dialog.locator("pre")).toHaveCount(0);
  await expect(lightStatus).toHaveAttribute("state", "none");
  await expect(sensorStatus).toHaveAttribute("state", "none");
  await expect(viewStatus(dialog, "Unsupported")).toHaveAttribute(
    "state",
    "none",
  );
  await expect(
    dialog.locator("axis-button.application-trigger axis-view-status"),
  ).toHaveCount(0);

  await light.click();
  const details = interfaceDetails(page);
  await expect(details).toHaveAccessibleName("Light");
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
  await expect(lightStatus).toHaveAttribute("state", "error");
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
  await details.getByRole("button", { name: "Refresh" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await expect(details.locator("pre")).toHaveText("null");
  await respond(page, requests[5], undefined, {
    code: "connection",
    message: "Light refresh failed",
  });
  await expect(lightStatus).toHaveAttribute("state", "error");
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
  const light = dialog.getByRole("button", interfaceRow("Light"));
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
  const light = dialog.getByRole("button", interfaceRow("Light"));
  const sensor = dialog.getByRole("button", interfaceRow("Sensor"));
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
  await expect(sensorStatus).toHaveAttribute("state", "error");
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
    unsupported.getByRole("button", interfaceRow("a_unsupported")),
  ).toBeDisabled();
  await dialog.getByRole("button", interfaceRow("probed")).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], { ready: true });
  await closeInterfaceDetails(page);
  await expect(
    dialog.getByRole("button", interfaceRow("probed")),
  ).toBeFocused();

  await interfaces.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [{ name: "probed", supported: false }]);
  await expect(summary).toHaveText("Unsupported interfaces (1)");
  await expect(
    dialog.getByRole("list", { name: "Interfaces", exact: true }),
  ).toHaveCount(0);
  await expect(
    unsupported.getByRole("button", interfaceRow("probed")),
  ).toBeDisabled();
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], [{ name: "probed", supported: true }]);
  await expect(section).toHaveCount(0);
  await expect(
    dialog.getByRole("button", interfaceRow("probed")),
  ).toBeVisible();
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
    .getByRole("button", interfaceRow("Device Configuration APIs"))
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
  const api = page.getByRole("dialog", { name: "mDNS-SD" });
  await expect(api).toContainText("/config/rest/mdnssd/v2");
  await expect(api).toContainText("/config/discover/apis/mdnssd/v2/model.json");
  await expect
    .poll(() =>
      api
        .locator(".dialog-content")
        .evaluate((element) => element.scrollWidth <= element.clientWidth),
    )
    .toBe(true);
  await expect(api.locator("pre")).toBeHidden();
  await api.getByText("Raw data", { exact: true }).click();
  await expect(api.locator("pre")).toContainText('"api_id": "mdnssd"');
  await page.keyboard.press("Escape");
  await expect(api).not.toBeVisible();
  await expect(entry).toBeFocused();
  await details.getByText("Raw data", { exact: true }).click();
  await expect(details.locator("pre")).toContainText('"mdnssd/v2"');
  await expect(
    details.getByText("Raw library result; sensitive fields may be omitted."),
  ).toBeVisible();
  await details.getByText("Raw data", { exact: true }).click();
  await expect(details.locator("pre")).toBeHidden();
  expect(requests).toHaveLength(3);

  await details.getByRole("button", { name: "Refresh" }).click();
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
  await expect(details.getByRole("button", { name: "Refresh" })).toBeFocused();

  await details.getByRole("button", { name: "Refresh" }).click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], { invalid: { unexpected: true } });
  await expect(
    details.getByText(
      "Some API data could not be displayed; inspect the raw data.",
    ),
  ).toBeVisible();
  await details.getByText("Raw data", { exact: true }).click();
  await expect(details.locator("pre")).toContainText('"unexpected": true');
  await details.getByRole("button", { name: "Refresh" }).click();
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
    .getByRole("button", interfaceRow("Device Configuration APIs"))
    .click();
  expect(requests).toHaveLength(7);
});

test("configuration resources can be fetched individually and show read errors", async ({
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
  const api = page.getByRole("dialog", { name: "mDNS-SD" });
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
  await api.getByRole("button", { name: "Close" }).click();
  await details.getByRole("button", { name: /Other v1/ }).click();
  const other = page.getByRole("dialog", { name: "API: Other (v1)" });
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
  const entry = dialog.getByRole("button", interfaceRow(label));
  await expect(entry).toBeEnabled();
  await expect(
    dialog.locator(`axis-button[data-interface="${name}"]`),
  ).toContainText(
    "Anonymous access (read-only) · Device Configuration · basic-device-info · 0 items",
  );
  await expect(
    dialog.locator(`axis-button[data-interface="${name}"]`),
  ).toContainText("? Availability unknown; discovery permission denied");
  await expect(entry).not.toHaveAccessibleName(/v\d/);
  await expect(entry).toHaveAccessibleName(
    /basic-device-info.*Availability unknown; discovery permission denied.*Advertisement unknown/,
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
  await expect(interfaceDetails(page)).toHaveAccessibleName(`${label}`);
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
    name: /^Basic Device Info Device information /,
  });
  const anonymous = list.getByRole(
    "button",
    interfaceRow("Basic Device Info configuration"),
  );
  await expect(
    list.locator(
      ':scope > li > axis-button[data-interface="basic_device_info"]',
    ),
  ).toContainText(
    "Device information · CGI · basic-device-info v1.1 · items unknown",
  );
  await expect(
    list.locator(
      ':scope > li > axis-button[data-interface="device_configuration.basic_device_info"]',
    ),
  ).toContainText(
    "Anonymous access (read-only) · Device Configuration · basic-device-info v2.0.0 · items unknown",
  );
  await expect(list.locator("ul")).toHaveCount(0);
  await expect(
    dialog.locator(
      'axis-button[data-interface="device_configuration.future_feature"]',
    ),
  ).toContainText("Device Configuration · future-feature · items unknown");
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
  const entry = dialog.getByRole("button", interfaceRow("mDNS-SD"));
  await expect(
    dialog.locator(`axis-button[data-interface="${name}"]`),
  ).toContainText("Device Configuration · mdnssd v2.0.0 · 1 item");
  await entry.click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/read", name });
  await respond(page, requests[2], {
    0: { id: "0", enabled: true, friendly_name: "Camera" },
  });
  const details = interfaceDetails(page);
  await expect(details).toHaveAccessibleName("mDNS-SD");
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
  await dialog.getByRole("button", interfaceRow("mDNS-SD")).click();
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
  await dialog.getByRole("button", interfaceRow("mDNS-SD")).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    0: { id: "0", enabled: true, friendly_name: "Camera" },
  });
  const details = interfaceDetails(page);
  await details.getByLabel("Friendly name").fill("My draft");
  await details.getByRole("button", { name: "Refresh" }).click();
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
  await dialog.getByRole("button", interfaceRow("mDNS-SD")).click();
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
  await expect(
    scan.getByRole("group", { name: /^Scan for 3 seconds/ }),
  ).toBeFocused();
  expect(requests).toHaveLength(3);
  await scan.getByRole("button", { name: "Cancel" }).click();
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
  await dialog.getByRole("button", interfaceRow("mDNS-SD")).click();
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
  await dialog.getByRole("button", interfaceRow("Light")).click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], { enabled: true });
  await closeInterfaceDetails(page);
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], [{ name: "Light", supported: false }]);
  await expect(viewStatus(dialog, "Light")).toHaveAttribute("state", "none");
  await interfaces.click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], [{ name: "Light", supported: true }]);
  await expect(viewStatus(dialog, "Light")).toHaveAttribute("state", "none");
  await dialog.getByRole("button", interfaceRow("Light")).click();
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
  await expect(viewStatus(views, "APIs")).toHaveAttribute("state", "none");
  await expect(viewStatus(views, "APIs")).not.toHaveAttribute("title");
  await expect(viewStatus(views, "Interfaces")).toHaveAttribute(
    "state",
    "none",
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
  await dialog.getByRole("button", interfaceRow("event_instances")).click();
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
  await expect(buttons.first().locator(".meta")).toHaveText(
    "Device Hardware Failure Power Supply Failure",
  );
  await expect(buttons.nth(1).locator(".meta")).toHaveCount(0);
  await expect(buttons.nth(3).locator(".meta")).toHaveCount(0);
  await ptz.click();
  const eventDialog = page.getByRole("dialog", {
    name: "PTZ Power Failure",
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
  await dialog.getByRole("button", interfaceRow("event_instances")).click();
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
            value_names: { 0: "Call button" },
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
  const eventDialog = page.getByRole("dialog", { name: "Sensor PIR" });
  await expect(eventDialog).toBeVisible();
  await expect(eventDialog.locator("dl").first()).toContainText("PIR sensor");
  await expect(eventDialog.locator("dl").first()).toContainText(
    "onvif:Device/axis:Sensor/PIR",
  );
  await expect(
    eventDialog.getByText("Application data", { exact: true }).locator("+ dd"),
  ).toHaveText("No");
  for (const [label, value] of [
    ["Available", "Yes"],
    ["Stateful", "Yes"],
    ["Stateless", "No"],
  ])
    await expect(
      eventDialog.getByText(label, { exact: true }).locator("+ dd"),
    ).toHaveText(value);
  const sources = eventDialog
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Sources" }) });
  await expect(sources).toContainText("Sensor");
  await expect(sources).toContainText("xsd:int");
  await expect(sources.locator("dd ul li")).toHaveText([
    "0 · Call button",
    "1",
  ]);
  await expect(sources).toContainText("channel");
  await expect(
    eventDialog
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Data" }) }),
  ).toContainText("xsd:boolean");
  await eventDialog.getByText("Raw data").click();
  await expect(eventDialog.locator("pre")).toContainText('"name": "sensor"');
  await page.keyboard.press("Escape");
  await expect(eventDialog).not.toBeVisible();
  await expect(pir).toBeFocused();
  await details.getByRole("button", { name: "Refresh" }).click();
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
  const otherEvent = page.getByRole("dialog", { name: "aaa:New" });
  await expect(
    otherEvent.getByText("Available", { exact: true }).locator("+ dd"),
  ).toHaveText("Not reported");
  await expect(otherEvent.getByText("None reported.")).toBeVisible();
  await expect(
    otherEvent.getByText("Unexpected format; see Raw data."),
  ).toBeVisible();
  await otherEvent.getByRole("button", { name: "Close" }).click();

  await details.getByRole("button", { name: "Refresh" }).click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], undefined, {
    code: "connection",
    message: "Events unavailable",
  });
  await expect(details.getByRole("alert")).toHaveText("Events unavailable");
  await pir.click();
  await expect(eventDialog.locator("dl").first()).toContainText("Updated");
  await eventDialog.getByRole("button", { name: "Close" }).click();

  await details.getByRole("button", { name: "Refresh" }).click();
  await expect.poll(() => requests.length).toBe(6);
  await pir.click();
  await respond(page, requests[5], {});
  await expect(
    eventDialog.getByText("This event is no longer reported."),
  ).toBeVisible();
  await eventDialog.getByRole("button", { name: "Close" }).click();
  await expect(details.getByText("No event instances reported.")).toBeVisible();
  await expect(details.getByRole("button", { name: "Refresh" })).toBeFocused();
  await details.getByRole("button", { name: "Refresh" }).click();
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
  await dialog.getByRole("button", interfaceRow("temperature_control")).click();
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

  await details.getByRole("button", { name: "Refresh" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], undefined, {
    code: "connection",
    message: "Temperature unavailable",
  });
  await expect(details.getByRole("alert")).toHaveText(
    "Temperature unavailable",
  );
  await expect(sensors).toContainText("Main");

  await details.getByRole("button", { name: "Refresh" }).click();
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], {});
  await expect(
    details.getByText("No temperature devices reported."),
  ).toBeVisible();
  await details.getByRole("button", { name: "Refresh" }).click();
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
    await dialog.getByRole("button", interfaceRow(example.name)).click();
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
    await details.getByRole("button", { name: "Refresh" }).click();
    await expect.poll(() => requests.length).toBe(4);
    await respond(page, requests[3], undefined, {
      code: "connection",
      message: "Read failed",
    });
    await expect(details.getByRole("alert")).toHaveText("Read failed");
    await expect(item).toBeVisible();
    await details.getByRole("button", { name: "Refresh" }).click();
    await expect.poll(() => requests.length).toBe(5);
    await respond(page, requests[4], {});
    await expect(details.getByText("No lights reported.")).toBeVisible();
    await details.getByRole("button", { name: "Refresh" }).click();
    await expect.poll(() => requests.length).toBe(6);
    await respond(page, requests[5], { 0: { id: "0", unexpected: "visible" } });
    await expect(details.locator("pre")).toContainText(
      '"unexpected": "visible"',
    );
  });
}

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
    .getByRole("button", interfaceRow("pir_sensor_configuration"))
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], {
    0: { id: "0", sensitivity: 0.41231232, configurable: true },
    1: { id: "1", sensitivity: 0.9999, configurable: false },
  });
  const details = interfaceDetails(page);
  const sensor = details.locator(".edit-pair");
  const values = sensor.locator(".group:first-child");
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
  await dialog.getByRole("button", interfaceRow("io_port_management")).click();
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
  await dialog.getByRole("button", interfaceRow("port_cgi")).click();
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
  await details.getByRole("button", { name: "Refresh" }).click();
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
  await dialog.getByRole("button", interfaceRow("port_cgi")).click();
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

const SIREN_RESULT = {
  capabilities: {
    health_check_support: false,
    maintenance_mode_support: false,
    poe_class: "4",
    patterns: {
      siren: [
        {
          name: "Siren: Evac",
          colors: null,
          intensity: {
            3: { default: 1, possible: [1, 2] },
            4: { default: 2, possible: [1, 2, 3, 4, 5] },
          },
          priority: { default: 3, possible: [1, 2, 3] },
          speed: null,
        },
        {
          name: "Notification: Accepted",
          colors: null,
          intensity: { 4: { default: 2, possible: [1, 2] } },
          priority: null,
          speed: null,
        },
      ],
    },
  },
  profiles: {
    LiveStream: {
      id: "LiveStream",
      description: "Indicates that the device is streaming",
      signals: { light: {}, AudioLED: {} },
    },
  },
  status: [],
};

test("sirens start and stop from the interface details and read the status again", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "siren_and_light", supported: true },
  ]);
  const row = dialog.getByRole("button", interfaceRow("siren_and_light"));
  await expect(row).toHaveAccessibleName(/Opens siren and light controls$/);
  await row.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], SIREN_RESULT);
  const details = interfaceDetails(page);
  await expect(details.getByText("Nothing is running.")).toBeVisible();
  const profiles = details.getByRole("list", { name: "Profiles" });
  await expect(profiles.getByRole("heading")).toHaveText(["LiveStream"]);
  await expect(
    profiles.getByText("Uses", { exact: true }).locator("+ dd"),
  ).toHaveText("Light, AudioLED");

  const form = details.getByRole("group", { name: "Sound the siren" });
  const start = form.getByRole("button", { name: "Start" });
  await expect(start).toBeDisabled();
  await expect(form.getByLabel("Intensity")).toBeDisabled();
  await form.getByLabel("Pattern").selectOption("Siren: Evac");
  const intensity = form.getByLabel("Intensity");
  await expect(intensity.locator("option")).toHaveText([
    "Device default (2)",
    "1",
    "2",
    "3",
    "4",
    "5",
  ]);
  await intensity.selectOption("4");
  await form.getByLabel(/Duration in seconds/).fill("10");
  expect(
    await details
      .locator(".dialog-content")
      .evaluate((element) => element.scrollWidth > element.clientWidth),
  ).toBe(false);
  await start.click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/siren-start",
    device: "A",
    pattern: "Siren: Evac",
    intensity: 4,
    duration: 10,
    confirmed: true,
  });
  await expect(start).toBeDisabled();
  await respond(page, requests[3], { light_id: null, siren_id: 1 });
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4]).toMatchObject({
    type: "device/read",
    name: "siren_and_light",
  });
  await respond(page, requests[4], {
    ...SIREN_RESULT,
    status: [
      {
        duration_left: 9,
        function: "siren",
        id: 1,
        profile: null,
        signal: { pattern: "Siren: Evac", intensity: 4, priority: 3 },
      },
    ],
  });
  await expect(details.getByRole("status")).toHaveText("Started.");
  const running = details.getByRole("list", { name: "Running now" });
  await expect(running.getByRole("heading")).toHaveText(["Siren: Evac"]);
  await expect(
    running.getByText("Seconds left", { exact: true }).locator("+ dd"),
  ).toHaveText("9");

  await running.getByRole("button", { name: "Stop Siren 1" }).click();
  await expect.poll(() => requests.length).toBe(6);
  expect(requests[5]).toMatchObject({
    type: "device/siren-stop",
    siren_id: 1,
    confirmed: true,
  });
  await respond(page, requests[5], undefined, {
    code: "operation",
    message: "The device refused to stop (code 2105).",
  });
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], SIREN_RESULT);
  await expect(details.getByRole("alert")).toHaveText(
    "The device refused to stop (code 2105).",
  );
  await expect(details.getByText("Nothing is running.")).toBeVisible();

  await profiles
    .getByRole("button", { name: "Start profile LiveStream" })
    .click();
  await expect.poll(() => requests.length).toBe(8);
  expect(requests[7]).toMatchObject({
    type: "device/siren-start",
    profile: "LiveStream",
  });
  await respond(page, requests[7], { light_id: 3, siren_id: null });
  await expect.poll(() => requests.length).toBe(9);
  await respond(page, requests[8], SIREN_RESULT);
  await details.getByRole("button", { name: "Stop all" }).click();
  await expect.poll(() => requests.length).toBe(10);
  expect(requests[9]).toMatchObject({ type: "device/siren-stop", all: true });
});

const SIREN_CONFIG_RESULT = {
  0: {
    id: "0",
    functions: {
      Light: {
        name: "Light",
        function_class: "LIGHT",
        power_mode: "LIMITED",
        health_check_supported: false,
        beam_shape: { default: "Wide", shapes: ["Wide", "Narrow"] },
        patterns: {
          Pulse: {
            name: "Pulse",
            intensities: [1, 2, 3, 4, 5],
            intensities_limited: [1, 2],
            default_intensity_limited: 1,
            priorities: [1, 2, 3],
            default_priority: 2,
          },
        },
        tasks: {},
      },
      Siren: {
        name: "Siren",
        function_class: "SIREN",
        power_mode: "FULL",
        health_check_supported: true,
        patterns: {
          Evac: { name: "Evac", intensities: [1, 2, 3], priorities: [1] },
        },
        tasks: {},
      },
    },
    maintenance_mode: { running: false, supported: true },
    profiles: {
      Alarm: {
        name: "Alarm",
        description: "Night alarm",
        functions: { Light: { pattern: "Pulse" } },
        resume_on_startup: true,
      },
    },
  },
};

test("the siren and light configuration starts, stops and checks functions", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    {
      name: "device_configuration.siren_and_light",
      supported: true,
      configuration_api_id: "siren-and-light",
      api_version: "2.0.0",
    },
  ]);
  const row = dialog.getByRole(
    "button",
    interfaceRow("Siren and light configuration"),
  );
  await expect(row).toHaveAccessibleName(/Opens siren and light controls$/);
  await row.click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], SIREN_CONFIG_RESULT);
  const details = interfaceDetails(page);
  await expect(details.getByText("Nothing is running.")).toBeVisible();
  await expect(details.getByText("Maintenance mode is off.")).toBeVisible();
  const profiles = details.getByRole("list", { name: "Profiles" });
  await expect(
    profiles
      .getByRole("list", { name: "Functions in Alarm" })
      .getByRole("heading"),
  ).toHaveText(["Light: Pulse"]);

  const form = details.getByRole("group", { name: "Start a pattern" });
  const start = form.getByRole("button", { name: "Start" });
  await expect(start).toBeDisabled();
  await expect(form.getByLabel("Pattern")).toBeDisabled();
  await form.getByLabel("Function").selectOption("Light");
  await form.getByLabel("Pattern").selectOption("Pulse");
  const intensity = form.getByLabel("Intensity");
  await expect(intensity.locator("option")).toHaveText([
    "Default (1)",
    "1",
    "2",
  ]);
  await intensity.selectOption("2");
  await form.getByLabel(/Duration in seconds/).fill("30");
  await start.click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/siren-config",
    device: "A",
    action: "start-pattern",
    function: "Light",
    pattern: "Pulse",
    settings: { intensity: 2, duration: { unit: "SECONDS", value: 30 } },
    confirmed: true,
  });
  await respond(page, requests[3], { task_id: "7" });
  await expect.poll(() => requests.length).toBe(5);
  expect(requests[4]).toMatchObject({
    type: "device/read",
    name: "device_configuration.siren_and_light",
  });
  const running = structuredClone(SIREN_CONFIG_RESULT);
  running[0].functions.Light.tasks = {
    7: { id: "7", pattern: "Pulse", intensity: 2, duration_left: 28 },
  };
  await respond(page, requests[4], running);
  await expect(details.getByRole("status")).toHaveText("Started.");
  const tasks = details.getByRole("list", { name: "Running now" });
  await expect(tasks.getByRole("heading")).toHaveText(["Pulse"]);

  await tasks.getByRole("button", { name: "Stop Light task 7" }).click();
  await expect.poll(() => requests.length).toBe(6);
  expect(requests[5]).toMatchObject({
    action: "stop",
    function: "Light",
    task_id: "7",
  });
  await respond(page, requests[5], undefined, {
    code: "operation",
    message: "The device refused to stop (code 101): Busy.",
  });
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], SIREN_CONFIG_RESULT);
  await expect(details.getByRole("alert")).toHaveText(
    "The device refused to stop (code 101): Busy.",
  );

  const functions = details.getByRole("list", { name: "Functions" });
  await expect(
    functions.getByRole("button", { name: "Run the health check of Light" }),
  ).toHaveCount(0);
  await functions
    .getByRole("button", { name: "Run the health check of Siren" })
    .click();
  await expect.poll(() => requests.length).toBe(8);
  expect(requests[7]).toMatchObject({
    action: "health-check",
    function: "Siren",
  });
  await respond(page, requests[7], { healthy: true });
  await expect.poll(() => requests.length).toBe(9);
  await respond(page, requests[8], SIREN_CONFIG_RESULT);
  await expect(details.getByRole("status")).toHaveText(
    "Siren health check: healthy.",
  );

  await details.getByRole("button", { name: "Start maintenance mode" }).click();
  await expect.poll(() => requests.length).toBe(10);
  expect(requests[9]).toMatchObject({ action: "maintenance", running: true });
  await respond(page, requests[9], null);
  await expect.poll(() => requests.length).toBe(11);
  await respond(page, requests[10], SIREN_CONFIG_RESULT);

  await profiles.getByRole("button", { name: "Start profile Alarm" }).click();
  await expect.poll(() => requests.length).toBe(12);
  expect(requests[11]).toMatchObject({
    action: "start-profile",
    profile: "Alarm",
  });
  await respond(page, requests[11], {
    tasks: [{ function: "Light", task_id: "8" }],
  });
  await expect.poll(() => requests.length).toBe(13);
  await respond(page, requests[12], SIREN_CONFIG_RESULT);
  await details.getByRole("button", { name: "Stop all", exact: true }).click();
  await expect.poll(() => requests.length).toBe(14);
  expect(requests[13]).toMatchObject({ action: "stop", stop_all: true });
});

test("the siren and light configuration changes a running task and the default beam shape", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "device_configuration.siren_and_light", supported: true },
  ]);
  await dialog
    .getByRole("button", interfaceRow("Siren and light configuration"))
    .click();
  await expect.poll(() => requests.length).toBe(3);
  const running = structuredClone(SIREN_CONFIG_RESULT);
  running[0].functions.Light.tasks = {
    7: { id: "7", pattern: "Pulse", intensity: 2, beam_shape: "Wide" },
  };
  await respond(page, requests[2], running);
  const details = interfaceDetails(page);
  const task = details.getByRole("list", { name: "Running now" });
  const change = task.getByRole("button", {
    name: "Change intensity of Light task 7",
  });
  await expect(change).toBeDisabled();
  await expect(
    task.getByRole("combobox", { name: /^Intensity/ }).locator("option"),
  ).toHaveText(["1", "2"]);
  await task.getByRole("combobox", { name: /^Intensity/ }).selectOption("1");
  await change.click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/siren-config",
    action: "change-task",
    function: "Light",
    task_id: "7",
    setting: "intensity",
    value: 1,
    confirmed: true,
  });
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  await respond(page, requests[4], running);
  await expect(details.getByRole("status")).toHaveText(
    "Changed intensity of Light task 7.",
  );
  await expect(task.getByRole("combobox", { name: /^Intensity/ })).toHaveValue(
    "2",
  );

  await task
    .getByRole("combobox", { name: /^Beam shape/ })
    .selectOption("Narrow");
  await task
    .getByRole("button", { name: "Change beam shape of Light task 7" })
    .click();
  await expect.poll(() => requests.length).toBe(6);
  expect(requests[5]).toMatchObject({
    action: "change-task",
    setting: "beam_shape",
    value: "Narrow",
  });
  await respond(page, requests[5], null);
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], running);

  const functions = details.getByRole("list", { name: "Functions" });
  await expect(
    functions.getByRole("combobox", { name: /^Default beam shape/ }),
  ).toHaveCount(1);
  await functions
    .getByRole("combobox", { name: /^Default beam shape/ })
    .selectOption("Narrow");
  await functions
    .getByRole("button", { name: "Change default beam shape of Light" })
    .click();
  await expect.poll(() => requests.length).toBe(8);
  expect(requests[7]).toMatchObject({
    action: "set-default-beam-shape",
    function: "Light",
    beam_shape: "Narrow",
  });
});

test("the siren and light configuration adds, edits and removes profiles", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Interfaces", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await respond(page, requests[1], [
    { name: "device_configuration.siren_and_light", supported: true },
  ]);
  await dialog
    .getByRole("button", interfaceRow("Siren and light configuration"))
    .click();
  await expect.poll(() => requests.length).toBe(3);
  await respond(page, requests[2], SIREN_CONFIG_RESULT);
  const details = interfaceDetails(page);

  const form = details.getByRole("group", { name: "Add a profile" });
  const add = form.getByRole("button", { name: "Add profile" });
  await expect(add).toBeDisabled();
  await form.getByLabel("Name").fill("Night");
  await form.getByLabel("Description (optional)").fill("Quiet hours");
  await form.getByLabel(/Start the profile again/).check();
  await expect(add).toBeEnabled();
  await form.getByLabel("Description (optional)").press("Enter");
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({
    type: "device/siren-config",
    action: "add-profile",
    profile: "Night",
    description: "Quiet hours",
    resume_on_startup: true,
    confirmed: true,
  });
  await respond(page, requests[3], null);
  await expect.poll(() => requests.length).toBe(5);
  const withNight = structuredClone(SIREN_CONFIG_RESULT);
  withNight[0].profiles.Night = {
    name: "Night",
    description: "Quiet hours",
    functions: {},
    resume_on_startup: true,
  };
  await respond(page, requests[4], withNight);
  await expect(details.getByRole("status")).toHaveText("Added profile Night.");
  await expect(form.getByLabel("Name")).toHaveValue("");

  const profiles = details.getByRole("list", { name: "Profiles" });
  await profiles
    .getByRole("button", { name: "Add a function to Night" })
    .click();
  const adding = profiles.getByRole("group", {
    name: "Add a function to Night",
  });
  await adding.getByLabel("Function").selectOption("Siren");
  await adding.getByLabel("Pattern").selectOption("Evac");
  await adding.getByRole("button", { name: "Add", exact: true }).click();
  await expect.poll(() => requests.length).toBe(6);
  expect(requests[5]).toMatchObject({
    action: "add-profile-function",
    profile: "Night",
    function: "Siren",
    pattern: "Evac",
  });
  await respond(page, requests[5], null);
  await expect.poll(() => requests.length).toBe(7);
  await respond(page, requests[6], SIREN_CONFIG_RESULT);
  await expect(details.getByRole("status")).toHaveText(
    "Added Siren to profile Night.",
  );
  await expect(adding).toHaveCount(0);

  const alarm = profiles.getByRole("list", { name: "Functions in Alarm" });
  const beam = alarm.getByRole("combobox", { name: /^Beam shape/ });
  await expect(beam).toHaveValue("");
  await beam.selectOption("Narrow");
  await alarm
    .getByRole("button", { name: "Change beam shape of Light in Alarm" })
    .click();
  await expect.poll(() => requests.length).toBe(8);
  expect(requests[7]).toMatchObject({
    action: "change-profile-function",
    profile: "Alarm",
    function: "Light",
    setting: "beam_shape_override",
    value: "Narrow",
  });
  await respond(page, requests[7], null);
  await expect.poll(() => requests.length).toBe(9);
  await respond(page, requests[8], SIREN_CONFIG_RESULT);

  await alarm
    .getByRole("button", { name: "Remove Light from profile Alarm" })
    .click();
  await expect(
    alarm.getByText("Remove Light from profile Alarm from the device?"),
  ).toBeVisible();
  await alarm.getByRole("button", { name: "Confirm removal" }).click();
  await expect.poll(() => requests.length).toBe(10);
  expect(requests[9]).toMatchObject({
    action: "remove-profile-function",
    profile: "Alarm",
    function: "Light",
  });
  await respond(page, requests[9], null);
  await expect.poll(() => requests.length).toBe(11);
  await respond(page, requests[10], SIREN_CONFIG_RESULT);

  await profiles.getByRole("button", { name: "Remove profile Alarm" }).click();
  await profiles.getByRole("button", { name: "Cancel" }).click();
  await expect(
    profiles.getByText("Remove profile Alarm from the device?"),
  ).toHaveCount(0);
  await profiles.getByRole("button", { name: "Remove profile Alarm" }).click();
  await profiles.getByRole("button", { name: "Confirm removal" }).click();
  await expect.poll(() => requests.length).toBe(12);
  expect(requests[11]).toMatchObject({
    action: "remove-profile",
    profile: "Alarm",
  });
});

test("a siren pattern that the device no longer offers cannot be started", async ({
  page,
}) => {
  const siren = (...names) => ({
    capabilities: {
      poe_class: "4",
      patterns: {
        siren: names.map((name) => ({ name, intensity: {}, priority: null })),
      },
    },
    profiles: {},
    status: [],
  });
  let answer = siren("Evac", "Fire");
  await openSample(page, { "device/read": () => answer });
  await page.getByRole("button", { name: /^Front door/ }).click();
  await page.getByRole("button", { name: "Interfaces", exact: true }).click();
  await page.locator('axis-button[data-interface="siren_and_light"]').click();
  const details = interfaceDetails(page);
  const start = details.getByRole("button", { name: "Start", exact: true });
  await details.getByLabel("Pattern").selectOption("Evac");
  await expect(start).toBeEnabled();
  answer = siren("Fire");
  await details.getByRole("button", { name: "Refresh" }).click();
  await expect(details.getByLabel("Pattern").locator("option")).toHaveText([
    "Choose a pattern",
    "Fire",
  ]);
  await expect(start).toBeDisabled();
});

test("another siren pattern shows its default levels, whatever was picked", async ({
  page,
}) => {
  const levels = (name) => ({ name, intensities: [1, 2, 3], priorities: [1] });
  await openSample(page, {
    "device/read": {
      0: {
        id: "0",
        maintenance_mode: { running: false, supported: false },
        profiles: {},
        functions: {
          Siren: {
            name: "Siren",
            function_class: "SIREN",
            patterns: { Evac: levels("Evac"), Fire: levels("Fire") },
            tasks: {},
          },
        },
      },
    },
  });
  await page.getByRole("button", { name: /^Front door/ }).click();
  await page.getByRole("button", { name: "Interfaces", exact: true }).click();
  await page
    .locator(
      'axis-button[data-interface="device_configuration.siren_and_light"]',
    )
    .click();
  const form = page.getByRole("group", { name: "Start a pattern" });
  const intensity = form.getByLabel("Intensity");
  await form.getByLabel("Function").selectOption("Siren");
  await form.getByLabel("Pattern").selectOption("Evac");
  // A native select stops following the app once every option was picked in it.
  for (const level of ["3", "", "3"]) await intensity.selectOption(level);
  await form.getByLabel("Pattern").selectOption("Fire");
  await expect(intensity).toHaveValue("");
});
