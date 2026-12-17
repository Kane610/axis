import { expect, test } from "@playwright/test";
import {
  devices,
  health,
  openApp,
  openAppWithCache,
  respond,
  select,
  viewStatus,
} from "./helpers.js";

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
