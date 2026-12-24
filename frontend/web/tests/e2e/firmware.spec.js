import { expect, test } from "@playwright/test";
import {
  devices,
  health,
  interfaceDetails,
  openApp,
  respond,
  select,
  interfaceRow,
  openFirmwareDetails,
  publishedReleases,
} from "./helpers.js";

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
    downloads: [],
  };
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const updates = page.getByRole("dialog", { name: "Updates", exact: true });
  await expect(updates.getByRole("alert")).toHaveText(
    "Online checks failed for 1 device. Show All devices for details.",
  );
  await updates.getByRole("button", { name: "All devices" }).click();
  await expect(
    updates.getByRole("button", { name: "All devices" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    updates.getByRole("region", { name: "A9161" }).getByRole("alert"),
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
    downloads: [],
  };
  await expect
    .poll(
      () =>
        onlineRequests.filter((request) => request.type === "firmware/online")
          .length,
    )
    .toBeGreaterThan(reads);
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const model = updates.getByRole("region", { name: "A9161" });
  const row = model.getByRole("listitem", { name: "Camera A" });
  await expect(model).toContainText("latest published 1.84.4");
  await expect(
    row.getByRole("button", { name: "Update Camera A", exact: true }),
  ).toBeDisabled();
  await expect(row.getByRole("combobox")).toBeDisabled();
  await expect(model.getByRole("link")).toHaveCount(0);
  const bounds = await model.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  onlineFirmware.devices.A.error = "Repository unavailable";
  await updates
    .getByRole("button", { name: "Check online", exact: true })
    .click();
  await expect(model.getByRole("alert")).toContainText(
    "Repository unavailable Last checked",
  );
  expect(onlineRequests.at(-1)).toEqual(
    expect.objectContaining({ type: "firmware/check-online" }),
  );
  expect(onlineRequests.at(-1).device).toBeUndefined();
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
  const details = interfaceDetails(page);
  await expect(
    details.getByRole("region", { name: "Online firmware" }),
  ).toContainText("Latest published: 1.84.4");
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

test("a parked device leaves Needs attention until newer firmware is known", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const { onlineFirmware, onlineRequests } = await openApp(page);
  onlineFirmware.devices.A = {
    model: "A9161",
    installed: "1.84.3",
    version: "1.84.4",
    url: "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
    checked_at: 100,
    attempted_at: 100,
    error: "",
    comparison: "newer",
    downloads: [],
  };
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const updates = page.getByRole("dialog", { name: "Updates", exact: true });
  const check = updates.getByRole("button", {
    name: "Check online",
    exact: true,
  });
  await check.click();
  const model = updates.getByRole("region", { name: "A9161" });
  await model
    .getByRole("button", {
      name: "Park Camera A until newer firmware",
      exact: true,
    })
    .click();
  expect(onlineRequests.at(-1)).toMatchObject({
    type: "firmware/park",
    device: "A",
    version: "1.84.4",
  });
  await expect(model).toHaveCount(0);
  await expect(updates).toContainText(
    "1 parked device is hidden until newer firmware is known.",
  );
  await updates.getByRole("button", { name: "All devices" }).click();
  const row = model.getByRole("listitem", { name: "Camera A" });
  await expect(row).toContainText("Parked until newer than 1.84.4");
  await updates.getByRole("button", { name: "Needs attention" }).click();
  // A newer release brings the device back without unparking it.
  onlineFirmware.devices.A.version = "1.85.0";
  await check.click();
  await expect(row).toBeVisible();
  await expect(
    row.getByRole("button", { name: "Park Camera A until newer firmware" }),
  ).toBeVisible();
  onlineFirmware.devices.A.version = "1.84.4";
  await check.click();
  await updates.getByRole("button", { name: "All devices" }).click();
  await row
    .getByRole("button", { name: "Unpark Camera A", exact: true })
    .click();
  expect(onlineRequests.at(-1)).toMatchObject({
    type: "firmware/park",
    device: "A",
    version: "",
  });
  await updates.getByRole("button", { name: "Needs attention" }).click();
  await expect(row).toBeVisible();
  const bounds = await row.boundingBox();
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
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
    downloads: [],
  };
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const updates = page.getByRole("dialog", { name: "Updates", exact: true });
  const model = updates.getByRole("region", { name: "A9161" });
  const row = model.getByRole("listitem", { name: "Camera A" });
  const check = updates.getByRole("button", {
    name: "Check online",
    exact: true,
  });
  await check.click();
  await expect(
    model.getByRole("button", { name: "Download 1.84.4", exact: true }),
  ).toBeDisabled();
  await expect(updates).toContainText(
    "Configure a firmware folder in Server settings",
  );
  onlineFirmware.folder = "/firmware";
  await check.click();
  onlineFirmware.devices.A.downloads = [
    {
      version: "1.84.4",
      stage: "failed",
      filename: "",
      received: 0,
      total: null,
      error: "Repository unavailable",
    },
  ];
  await model
    .getByRole("button", { name: "Download 1.84.4", exact: true })
    .click();
  await expect(model.getByRole("alert")).toHaveText("Repository unavailable");
  expect(onlineRequests.at(-1)).toMatchObject({
    type: "firmware/download",
    device: "A",
    version: "1.84.4",
  });
  onlineFirmware.devices.A.downloads = [
    {
      ...onlineFirmware.devices.A.downloads[0],
      stage: "downloading",
      error: "",
      received: 1048576,
      total: 2097152,
    },
  ];
  await model
    .getByRole("button", { name: "Retry 1.84.4", exact: true })
    .click();
  await expect(
    model.getByRole("progressbar", { name: "Downloading 1.84.4" }),
  ).toHaveAttribute("value", "1048576");
  await expect(
    model.getByRole("button", { name: "Download 1.84.4", exact: true }),
  ).toHaveCount(0);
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
  onlineFirmware.devices.A.downloads = [
    {
      ...onlineFirmware.devices.A.downloads[0],
      stage: "downloaded",
      filename: image.filename,
      received: image.size,
    },
  ];
  const reads = onlineRequests.length;
  await expect.poll(() => onlineRequests.length).toBeGreaterThan(reads);
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  await expect(model).toContainText("in firmware folder");
  await expect(model.getByRole("progressbar")).toHaveCount(0);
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
  const item = (name) => dialog.getByRole("listitem", { name });
  await expect(item("Camera A")).toBeVisible();
  await expect(
    row("P").getByRole("listitem", { name: "Camera A" }),
  ).toContainText("12.0 →");
  await expect(
    item("Camera A").getByText("camera-a · A", { exact: true }),
  ).toBeVisible();
  await expect(
    row("P").getByText(/Saved information|Refresh failed|hardware ABC/),
  ).toHaveCount(0);
  await expect(
    row("Unknown model").getByRole("listitem", { name: "Camera B" }),
  ).toBeVisible();
  await expect(item("Camera C")).toHaveCount(0);
  await dialog.getByRole("button", { name: "All devices" }).click();
  await expect(item("Camera C")).toBeVisible();
  await expect(item("Camera C").getByRole("combobox")).toHaveValue("");
  await item("Camera B")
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
  await dialog
    .getByLabel("Simultaneous updates", { exact: true })
    .selectOption("all");
  await expect(dialog.getByLabel("Maximum simultaneous updates")).toHaveCount(
    0,
  );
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
    dialog.getByRole("group", {
      name: "Update the firmware of 2 devices?",
    }),
  ).toContainText("2 devices will update simultaneously");
  expect(firmwareBatchRequests).toHaveLength(0);
  await dialog.getByRole("button", { name: "Confirm updates (2)" }).click();
  await expect.poll(() => firmwareBatchRequests.length).toBe(1);
  expect(firmwareBatchRequests[0]).toMatchObject({
    confirmed: true,
    concurrency: 2,
    devices: [{ device: "A" }, { device: "B" }],
  });
  await expect(item("Camera C")).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: "All devices" })).toHaveCount(
    0,
  );
  await expect(dialog.getByLabel("Update mode", { exact: true })).toHaveCount(
    0,
  );
  await expect(dialog.getByRole("combobox")).toHaveCount(0);
  progress.jobs[0].stage = "waiting";
  progress.jobs[0].started_at = Date.now() - 65000;
  await expect(row("Camera A").getByRole("status")).toContainText(
    "Waiting for device",
  );
  await expect(row("Camera A").locator(".update-timer")).toHaveText(/01:/);
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Updates", exact: true }),
  ).toBeFocused();
  await expect(page.locator(".updates-trigger .update-state")).toHaveAttribute(
    "data-state",
    "running",
  );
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
      type: "updates/changed",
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
  await expect(row("Camera A").locator(".update-timer")).toBeEmpty();
  await expect(
    dialog.getByRole("region", { name: "Update summary" }),
  ).toContainText("1 updated");
  await expect(dialog).not.toContainText("No newer or unknown-comparison");
  await row("Camera A").getByText("Details", { exact: true }).click();
  await expect(row("Camera A")).toContainText("Elapsed time: 01:10");
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(page.locator(".updates-trigger .update-state")).toHaveAttribute(
    "data-state",
    "completed",
  );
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
        kind: "firmware",
        device: devices[index].serial,
        name: "",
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
    const graphic = page.locator(".updates-trigger .update-state");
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
        {
          image: { ...image, filename: "P_11_0.bin", version: "11.0" },
          reason: "filename",
          comparison: "older",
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
  await expect(savedRow.locator(".meta")).toHaveText(
    "P · 12.0 · camera-a · 00:40:8c:01:02:03",
  );
  await expect(savedRow.locator(".meta")).toHaveCount(1);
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
  await device.getByRole("button", interfaceRow("firmware_management")).click();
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
  const dialog = page.getByRole("dialog", { name: "Upgrade Camera A" });
  await expect(
    dialog.getByText(/The device checks\s+signatures and compatibility/),
  ).toBeVisible();
  await expect(dialog.locator(".meta")).toContainText([
    "P_13_1.bin",
    "P_11_0.bin",
    "P_unknown.bin",
  ]);
  await dialog.getByRole("radio", { name: /P_11_0.bin/ }).check();
  const plan = dialog.getByRole("region", { name: "2 · What will happen" });
  await expect(plan).toContainText("12 → 11.0");
  await expect(plan).toContainText("All settings are reset");
  await expect(
    dialog.getByRole("button", { name: "Downgrade to 11.0" }),
  ).toBeVisible();
  await expect(dialog.getByText("Older · downgrade")).toBeVisible();
  await dialog.getByRole("button", { name: "Show options" }).click();
  const settings = dialog.getByLabel("Settings");
  await expect(settings).toHaveValue("hard");
  await settings.selectOption("none");
  await expect(plan).toContainText(
    "Keeping settings is not supported when downgrading",
  );
  await dialog.getByRole("radio", { name: /P_13_1.bin/ }).check();
  await expect(settings).toHaveValue("none");
  await expect(plan).not.toContainText("downgrading");
  await expect(
    dialog.getByRole("region", { name: "2 · What will happen" }),
  ).toContainText("12 → 13.1");
  const writes = [];
  await page.route("**/api/firmware-catalog-upgrade", async (route) => {
    writes.push(route.request().postDataJSON());
    await route.fulfill({ json: { result: null } });
  });
  await dialog.getByRole("button", { name: "Upgrade to 13.1" }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0]).toMatchObject({
    device: "A",
    filename: image.filename,
    digest: image.digest,
    confirmed: true,
    options: {
      previous: { active_firmware_version: "12" },
      factory_default_mode: "none",
    },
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
  await device.getByRole("button", interfaceRow("firmware_management")).click();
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
  await expect(
    details.getByText("Running 6.50", { exact: true }),
  ).toBeVisible();
  await expect(
    details.getByRole("button", { name: "Commit firmware" }),
  ).toHaveCount(0);
  await expect(
    details.getByRole("button", { name: "Factory default", exact: true }),
  ).toHaveCount(0);
  await details.getByRole("button", { name: "Upgrade firmware" }).click();
  const upgrade = page.getByRole("dialog", { name: "Upgrade Camera A" });
  await upgrade.getByRole("button", { name: "Show options" }).click();
  await expect(upgrade.getByLabel(/^Commit/)).toHaveCount(0);
  await expect(upgrade.getByLabel("Automatic rollback")).toHaveCount(0);
  await expect(
    upgrade.getByLabel("Settings").locator('option[value="soft"]'),
  ).toBeDisabled();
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
  await expect(
    upgrade.getByRole("region", { name: "2 · What will happen" }),
  ).not.toContainText("previous firmware");
  await upgrade.getByRole("button", { name: "Upgrade with file" }).click();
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
  await device.getByRole("button", interfaceRow("firmware_management")).click();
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
  const upgrade = page.getByRole("dialog", { name: "Upgrade Camera A" });
  const confirm = upgrade.getByRole("button", {
    name: /^(Choose an image|Upgrade with file)$/,
  });
  await expect(confirm).toHaveAccessibleName("Choose an image");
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
  await expect(upgrade.getByText("Upload upgrade.bin")).toBeVisible();
  const summary = upgrade.getByRole("region", { name: "2 · What will happen" });
  await expect(summary).toContainText("12 → upgrade.bin");
  await expect(summary).toContainText(
    "The previous firmware (11) is removed, even if the upgrade fails.",
  );
  await expect(summary).toContainText("Settings are kept.");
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
  await upgrade.getByRole("button", { name: "Show options" }).click();
  await upgrade.getByLabel("Settings").selectOption("hard");
  await expect(summary).toContainText("including the network address");
  await upgrade.getByLabel(/^Commit/).selectOption("boot");
  await upgrade.getByLabel("Automatic rollback").selectOption("minutes");
  await confirm.click();
  await expect(upgrade.getByText(/valid rollback value/)).toBeVisible();
  await upgrade.getByLabel("Rollback after minutes").fill("15");
  await expect(
    upgrade.getByText(
      "Hard factory default · commit on boot · roll back after 15 minutes",
    ),
  ).toBeVisible();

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
  await device.getByRole("button", interfaceRow("firmware_management")).click();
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
  const upgrade = page.getByRole("dialog", { name: "Upgrade Camera A" });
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
  await upgrade.getByRole("button", { name: "Upgrade with file" }).click();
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
  await dialog.getByRole("button", interfaceRow("firmware_management")).click();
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
  await details.getByRole("button", { name: "Roll back to 11" }).click();
  await expect(
    details.getByText(/restores the previous configuration/),
  ).toBeVisible();
  expect(requests).toHaveLength(3);
  await details.getByRole("button", { name: "Confirm rollback" }).click();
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
  await details.getByRole("button", { name: "Roll back to 11" }).click();
  await details.getByRole("button", { name: "Confirm rollback" }).click();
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
    details.getByRole("button", { name: "Roll back to 11" }),
  ).toHaveCount(0);
});

test("firmware management shows status first and only the actions that apply", async ({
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
  await dialog.getByRole("button", interfaceRow("firmware_management")).click();
  await expect.poll(() => requests.length).toBe(3);
  const status = {
    active_firmware_version: "12",
    active_firmware_part: "part",
    inactive_firmware_version: "11",
    is_committed: false,
    pending_commit: "boot",
    time_to_rollback: 540,
    last_upgrade_at: null,
  };
  await respond(page, requests[2], { status, versions: ["1.4"] });
  const details = interfaceDetails(page);
  const summary = details.getByRole("region", { name: "Firmware status" });
  await expect(summary).toContainText("Running 12");
  await expect(summary).toContainText("Not committed · rolls back in 540 s");
  await expect(summary).toContainText("Pending commit");
  await expect(summary).not.toContainText("Last upgrade");
  await expect(summary.getByText("Not reported")).toBeHidden();
  const commit = details.getByRole("region", { name: "Commit" });
  await expect(commit).toContainText("firmware_management · commit");
  await expect(
    commit.getByRole("button", { name: "Stop automatic rollback" }),
  ).toBeVisible();
  await expect(
    details.getByRole("button", { name: "Upgrade firmware" }),
  ).toBeDisabled();
  const danger = details.getByRole("region", { name: "Danger zone" });
  await expect(
    danger.getByRole("button", { name: "Purge previous firmware" }),
  ).toHaveCount(0);
  await danger.getByRole("button", { name: "Factory default" }).click();
  await expect(
    danger.getByRole("group", { name: /^Factory default on Camera A/ }),
  ).toBeFocused();
  await danger.getByRole("button", { name: "Cancel" }).click();
  await expect(danger.getByRole("group")).toHaveCount(0);
  await expect(
    danger.getByRole("button", { name: "Factory default" }),
  ).toBeFocused();

  await details.getByRole("button", { name: "Refresh" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await respond(page, requests[3], {
    status: {
      ...status,
      is_committed: true,
      pending_commit: null,
      time_to_rollback: null,
    },
    versions: ["1.4"],
  });
  await expect(summary).toContainText("Committed");
  await expect(details.getByRole("region", { name: "Commit" })).toHaveCount(0);
  await expect(
    details.getByRole("button", { name: "Upgrade firmware" }),
  ).toBeEnabled();
  await expect(
    danger.getByRole("button", { name: "Purge previous firmware" }),
  ).toBeVisible();
});

test("device actions open firmware upgrade and factory default in Interfaces", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const device = page.getByRole("dialog", { name: "Camera A" });
  const actions = device.locator("axis-card");
  const status = {
    active_firmware_version: "12",
    active_firmware_part: "part",
    inactive_firmware_version: "11",
    is_committed: true,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: null,
  };
  await actions.getByRole("button", { name: "Upgrade firmware…" }).click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({ type: "device/interfaces", device: "A" });
  await respond(page, requests[1], [
    { name: "firmware_management", supported: true },
  ]);
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({ type: "device/firmware" });
  await respond(page, requests[2], { status, versions: ["1.4"] });
  const upgrade = page.getByRole("dialog", { name: "Upgrade Camera A" });
  await expect(upgrade).toBeVisible();
  await upgrade.getByRole("button", { name: "Cancel" }).click();
  await expect(upgrade).toBeHidden();
  await interfaceDetails(page).getByRole("button", { name: "Close" }).click();

  await device.getByRole("button", { name: "Device information" }).click();
  await actions.getByRole("button", { name: "Factory default…" }).click();
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[3]).toMatchObject({ type: "device/firmware" });
  await respond(page, requests[3], { status, versions: ["1.4"] });
  await expect(
    interfaceDetails(page).getByRole("group", { name: /^Factory default on/ }),
  ).toBeVisible();
});

test("published releases download a release's image in one step with progress on its row", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const { requests, onlineFirmware, onlineRequests, firmwareReleases } =
    await openApp(page);
  onlineFirmware.folder = "/firmware";
  onlineFirmware.devices.A = {
    model: "A9161",
    installed: "1.84.3",
    version: "1.84.4",
    url: "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
    checked_at: 100,
    attempted_at: 100,
    error: "",
    comparison: "newer",
    downloads: [],
  };
  publishedReleases(firmwareReleases);
  const details = await openFirmwareDetails(page, requests);
  const online = details.getByRole("region", { name: "Online firmware" });
  await online
    .getByRole("button", { name: "Check online", exact: true })
    .click();
  await expect(online).toContainText("Latest published: 1.84.4");
  const trigger = online.getByRole("button", {
    name: "Published releases",
    exact: true,
  });
  await trigger.click();
  expect(onlineRequests.at(-1)).toMatchObject({
    type: "firmware/releases",
    device: "A",
  });
  const dialog = page.getByRole("dialog", {
    name: "Published releases",
  });
  await expect(
    dialog.getByRole("link", { name: "Release folder" }),
  ).toHaveAttribute("href", firmwareReleases.A.url);
  const tracks = dialog.getByRole("list", { name: "Release tracks" });
  await expect(tracks.locator(":scope > li")).toHaveCount(4);
  const release = (version) =>
    tracks.getByRole("listitem").filter({
      hasText: new RegExp(`^\\s*${version.replaceAll(".", "\\.")}\\b`),
    });
  await expect(release("1.84.4")).toContainText("Latest");
  // The installed release is older than the latest, so its track starts
  // expanded and it is marked as behind.
  await expect(
    dialog.getByRole("button", { name: "Hide 1 older 1.84 release" }),
  ).toHaveAttribute("aria-expanded", "true");
  await expect(release("1.84.3")).toContainText("Installed");
  await expect(release("1.84.3").locator(".release-row")).toHaveAttribute(
    "data-installed",
    "behind",
  );
  await expect(release("1.81.0")).toHaveCount(0);
  await dialog
    .getByRole("button", { name: "Show 1 older 1.81 release" })
    .click();
  await expect(release("1.81.0")).toBeVisible();
  const row = release("1.80.0");
  onlineFirmware.devices.A.downloads = [
    {
      version: "1.80.0",
      stage: "downloading",
      filename: "",
      received: 13107200,
      total: 52428800,
      error: "",
    },
  ];
  await row
    .getByRole("button", { name: "Download 1.80.0", exact: true })
    .click();
  expect(onlineRequests.at(-1)).toMatchObject({
    type: "firmware/download",
    device: "A",
    version: "1.80.0",
  });
  await expect(
    row.getByRole("progressbar", { name: "Downloading 1.80.0" }),
  ).toHaveAttribute("value", "13107200");
  await expect(row.getByRole("status")).toHaveText("12 / 50 MB · 25%");
  await expect(row.getByRole("button")).toHaveCount(0);
  // Other releases can be queued while one downloads.
  await expect(
    release("1.82.0").getByRole("button", {
      name: "Download 1.82.0",
      exact: true,
    }),
  ).toBeEnabled();
  const bounds = await row.boundingBox();
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  onlineFirmware.devices.A.downloads = [
    {
      ...onlineFirmware.devices.A.downloads[0],
      stage: "failed",
      error:
        "Firmware download failed. Check the repository and firmware folder.",
    },
  ];
  await expect(row.getByRole("alert")).toHaveText(
    "Firmware download failed. Check the repository and firmware folder.",
  );
  onlineFirmware.devices.A.downloads = [
    {
      ...onlineFirmware.devices.A.downloads[0],
      stage: "downloaded",
      filename: "A9161_1_80_0.bin",
      received: 52428800,
      error: "",
    },
  ];
  await row.getByRole("button", { name: "Retry 1.80.0", exact: true }).click();
  await expect(row.getByRole("status")).toHaveText("Downloaded");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(details).toBeVisible();
});

test("published releases explain listing failures and a missing folder", async ({
  page,
}) => {
  const { requests, firmwareReleases } = await openApp(page);
  firmwareReleases.A = {
    device: "A",
    model: "A9161",
    url: "",
    releases: [],
    error: "The firmware repository could not be read. Try again later.",
  };
  const details = await openFirmwareDetails(page, requests);
  await details
    .getByRole("button", { name: "Published releases", exact: true })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Published releases",
  });
  await expect(dialog.getByRole("alert")).toHaveText(
    "The firmware repository could not be read. Try again later.",
  );
  await expect(dialog).toContainText("Choose a firmware folder");
  await expect(dialog.getByRole("link")).toHaveCount(0);
});

test("Updates model cards open published releases without opening the device", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const { requests, onlineFirmware, onlineRequests, firmwareReleases } =
    await openApp(page);
  onlineFirmware.folder = "/firmware";
  onlineFirmware.devices.A = {
    model: "A9161",
    installed: "1.84.4",
    version: "1.84.4",
    url: "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
    checked_at: 100,
    attempted_at: 100,
    error: "",
    comparison: "not_newer",
    downloads: [],
  };
  onlineFirmware.devices.B = {
    ...onlineFirmware.devices.A,
    installed: "1.80.0",
    comparison: "newer",
  };
  publishedReleases(firmwareReleases);
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const updates = page.getByRole("dialog", { name: "Updates", exact: true });
  await updates.getByRole("button", { name: "All devices" }).click();
  const card = updates.getByRole("region", { name: "A9161" });
  await updates
    .getByRole("button", { name: "Check online", exact: true })
    .click();
  await expect(card).toContainText("latest published 1.84.4");
  await expect(card.getByRole("link")).toHaveCount(0);
  await card
    .getByRole("button", { name: "Published releases", exact: true })
    .click();
  expect(onlineRequests.at(-1)).toMatchObject({
    type: "firmware/releases",
    device: "A",
  });
  const dialog = page.getByRole("dialog", {
    name: "Published releases",
  });
  const tracks = dialog.getByRole("list", { name: "Release tracks" });
  const latest = tracks.locator(":scope > li").first();
  await expect(latest).toContainText("Installed");
  await expect(latest.locator(".release-row").first()).toHaveAttribute(
    "data-installed",
    "latest",
  );
  const older = tracks.locator(":scope > li").last();
  await expect(older).toContainText("1.80.0");
  await expect(older.locator(".release-row")).toHaveAttribute(
    "data-installed",
    "behind",
  );
  await older
    .getByRole("button", { name: "Download 1.80.0", exact: true })
    .click();
  expect(onlineRequests.at(-1)).toMatchObject({
    type: "firmware/download",
    device: "A",
    version: "1.80.0",
  });
  const bounds = await dialog.boundingBox();
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  expect(requests).toHaveLength(0);
});
