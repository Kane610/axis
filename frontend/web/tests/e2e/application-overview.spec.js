import { expect, test } from "@playwright/test";
import {
  batch,
  fail,
  newerPackages,
  noAnswer,
  openSample,
  otherPackages,
  otherVendor,
  overview,
  packageJob,
  updatable,
} from "./screens.js";

/** Open Updates at Applications, and record what the server is asked. */
async function openApplications(page, answers = {}) {
  const asked = [];
  const record = (type, answer) => (message) => {
    asked.push([type, message.device].filter(Boolean).join(" "));
    return typeof answer === "function" ? answer(message) : answer;
  };
  await openSample(page, {
    ...answers,
    "applications/check": record(
      "check",
      answers["applications/check"] ?? overview,
    ),
    "applications/overview": record(
      "overview",
      answers["applications/overview"] ?? overview,
    ),
  });
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  const updates = page.getByRole("dialog", { name: "Updates" });
  await updates
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  return { updates, asked };
}

test("Updates reads the applications on all devices, and says how far it is", async ({
  page,
}) => {
  let remaining = 2;
  const { updates, asked } = await openApplications(page, {
    "applications/check": { ...overview, applications: [], remaining: 2 },
    "applications/overview": () => ({ ...overview, remaining }),
  });
  const progress = updates.getByText("Reading devices…");
  await expect(progress).toContainText("2 left.");
  const check = updates.getByRole("button", { name: "Check devices" });
  await expect(check).toBeDisabled();
  remaining = 0;
  await expect(progress).toHaveCount(0);
  await expect(check).toBeEnabled();
  await expect(
    updates.getByRole("listitem", { name: "People Counter on Front door" }),
  ).toContainText("2.0.0 → 3.0.0");

  // Firmware is as it was, and coming back does not read the devices again.
  await updates.getByRole("button", { name: "Firmware", exact: true }).click();
  await expect(
    updates.getByRole("button", { name: "Check online" }),
  ).toBeVisible();
  asked.length = 0;
  await updates
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect.poll(() => asked).toEqual(["overview"]);
  await check.click();
  await expect.poll(() => asked).toEqual(["overview", "check"]);
});

test("Updates shows what needs attention first, and then every application", async ({
  page,
}) => {
  const { updates } = await openApplications(page);
  const counter = updates.getByRole("region", { name: "People Counter" });
  await expect(counter.getByRole("listitem")).toHaveCount(1);
  await expect(
    updates.getByRole("region", { name: "AXIS Object Analytics" }),
  ).toHaveCount(0);
  await expect(updates.getByRole("alert")).toHaveText(
    "Could not read 1 device. Show All applications for details.",
  );
  await updates.getByRole("button", { name: "All applications" }).click();
  await expect(counter.getByRole("listitem")).toHaveCount(2);
  await expect(counter).toContainText("built for armv7hf, not aarch64");
  const others = updates.getByRole("region", { name: "Other devices" });
  await expect(others.getByRole("listitem")).toHaveText([
    /Entrance.*Cannot reach the device/s,
    /Garage.*does not support applications/s,
  ]);
});

test("an application opens over the list, and its device is read again after it", async ({
  page,
}) => {
  const counter = {
    name: "people_counter",
    nice_name: "People Counter",
    version: "2.0.0",
    status: "Running",
    vendor: "Vendor",
    license_status: "None",
  };
  let version = "2.0.0";
  const { updates, asked } = await openApplications(page, {
    "device/applications": () => [{ ...counter, version }],
    "applications/check": () => ({
      ...overview,
      applications: overview.applications.map((row) =>
        row.device === "A1" && row.name === "people_counter"
          ? { ...row, version, choices: version === "3.0.0" ? [] : row.choices }
          : row,
      ),
    }),
  });
  const open = updates.getByRole("button", {
    name: "Open People Counter on Front door",
  });
  await open.click();
  const details = page.getByRole("dialog", { name: "People Counter" });
  await expect(details.getByText("2.0.0")).toBeVisible();
  const device = page.getByRole("dialog", { name: "Front door" });
  await details.getByRole("button", { name: "Close" }).click();
  await expect(
    device.getByRole("button", { name: "Applications", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");

  // Another version was installed meanwhile, here or by someone else.
  version = "3.0.0";
  asked.length = 0;
  await device.getByRole("button", { name: "Close" }).click();
  await expect(device).toHaveCount(0);
  await expect(updates).toBeVisible();
  await expect.poll(() => asked).toEqual(["check A1"]);
  await expect(updates.getByText("No application has a newer")).toBeVisible();
  await updates.getByRole("button", { name: "All applications" }).click();
  await expect(open).toBeVisible();
});

test("focus returns to the row when its device closes", async ({ page }) => {
  const { updates } = await openApplications(page, {
    "device/applications": fail("Cannot reach the device."),
  });
  await updates.getByRole("button", { name: "All applications" }).click();
  const garage = updates.getByRole("button", { name: "Open Garage" });
  await garage.press("Enter");
  const device = page.getByRole("dialog", { name: "Garage" });
  await expect(device.getByText("Device actions")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(device).toHaveCount(0);
  await expect(garage).toBeFocused();

  // An application that can no longer be listed leaves its device open.
  const analytics = updates.getByRole("button", {
    name: "Open AXIS Object Analytics on Front door",
  });
  await analytics.press("Enter");
  const front = page.getByRole("dialog", { name: "Front door" });
  await expect(front.getByText("Cannot reach the device.")).toBeVisible();
  await expect(page.locator("dialog[open]")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(analytics).toBeFocused();
});

for (const part of ["Firmware", "Applications"])
  test(`Updates closes while devices are read, ${part}`, async ({ page }) => {
    const { updates } = await openApplications(page, {
      "applications/check": updatable,
      "applications/overview": updatable,
      "device/acap-updates": noAnswer,
      "device/firmware": noAnswer,
    });
    const trigger = page.getByRole("button", { name: "Updates", exact: true });
    const button = (name) => updates.getByRole("button", { name, exact: true });
    await button(part).click();
    const reading = updates.getByText("Reading the devices before the update");
    for (const leave of [
      () => button("Close").click(),
      () => page.keyboard.press("Escape"),
    ]) {
      await button(/^Update selected/).click();
      await expect(reading).toBeVisible();
      await expect(button(/^Update selected/)).toBeDisabled();
      await leave();
      await expect(updates).toBeHidden();
      await expect(trigger).toBeFocused();
      await trigger.click();
      await expect(reading).toHaveCount(0);
    }
  });

test("a search narrows Updates until its part or the dialog is left", async ({
  page,
}) => {
  const { updates } = await openApplications(page, {
    "applications/check": updatable,
    "applications/overview": updatable,
  });
  const search = updates.getByRole("searchbox", {
    name: "Search applications and devices",
  });
  const rows = updates.getByRole("listitem");
  const button = (name) => updates.getByRole("button", { name, exact: true });
  await expect(rows).toHaveCount(3);
  await search.fill("people");
  await expect(rows).toHaveCount(2);
  await expect(button("Update selected (2)")).toBeEnabled();
  await search.fill("entrance");
  await expect(rows).toHaveCount(1);
  await expect(button("Update selected (1)")).toBeEnabled();

  // Other devices are searched too, and the text stays while one is open.
  await button("All applications").click();
  await expect(rows).toHaveCount(2);
  await search.fill("garage");
  await expect(rows).toHaveCount(1);
  await expect(updates.getByText("No matching")).toHaveCount(0);
  await button("Open Garage").click();
  await page
    .getByRole("dialog", { name: "Garage" })
    .getByRole("button", { name: "Close" })
    .click();
  await expect(search).toHaveValue("garage");
  await search.fill("nothing");
  await expect(
    updates.getByText("No matching applications or devices."),
  ).toBeVisible();

  await button("Firmware").click();
  const devices = updates.getByRole("searchbox", { name: "Search devices" });
  await expect(devices).toHaveValue("");
  await devices.fill("nothing");
  await expect(updates.getByText("No matching devices.")).toBeVisible();
  await button("Close").click();
  await page.getByRole("button", { name: "Updates", exact: true }).click();
  await expect(devices).toHaveValue("");
});

test("selected applications are reviewed and updated in one batch", async ({
  page,
}) => {
  let progress = batch();
  const started = [];
  const { updates, asked } = await openApplications(page, {
    "applications/check": updatable,
    "applications/overview": {
      ...updatable,
      applications: updatable.applications.map((row) =>
        row.name === "objectanalytics"
          ? { ...row, version: "1.12.0", update: "", choices: [] }
          : row,
      ),
    },
    "device/acap-updates": (message) =>
      message.device === "A2"
        ? fail("Cannot reach the device.")
        : newerPackages(message),
    "updates/progress": () => progress,
    "updates/start-applications": (message) => {
      started.push(message);
      return (progress = {
        ...batch(
          packageJob("1", "A1", "uploading"),
          packageJob("2", "A1", "queued"),
        ),
        revision: 2,
      });
    },
  });
  const select = (count) =>
    updates.getByRole("button", { name: `Update selected (${count})` });
  await expect(select(3)).toBeEnabled();
  await updates
    .getByRole("checkbox", { name: "Include AXIS Object Analytics" })
    .uncheck();
  await expect(select(2)).toBeEnabled();
  await updates.getByRole("button", { name: "Clear selection" }).click();
  await expect(select(0)).toBeDisabled();
  await updates.getByRole("button", { name: "Select all eligible" }).click();
  await select(3).click();

  const question = updates.getByRole("group", {
    name: "Update 2 applications on 1 device?",
  });
  await expect(question).toBeFocused();
  await expect(question.getByRole("listitem")).toHaveText([
    "AXIS Object Analytics on Front door: 1.10.0 → 1.12.0",
    "People Counter on Front door: 2.0.0 → 3.0.0",
  ]);
  await expect(question).toContainText(
    "Unknown for People Counter on Front door: AXIS OS compatibility is unknown.",
  );
  await expect(question).toContainText(
    "Left out Entrance: Cannot reach the device.",
  );
  expect(started).toEqual([]);
  await question.getByRole("button", { name: "Confirm updates (2)" }).click();

  const counter = updates.getByRole("region", {
    name: "People Counter on Front door",
  });
  await expect(counter.first()).toContainText("Uploading package");
  await expect(updates.getByRole("checkbox")).toHaveCount(0);
  expect(started).toHaveLength(1);
  expect(started[0]).toMatchObject({
    confirmed: true,
    concurrency: 1,
    updates: [
      {
        device: "A1",
        filename: "objectanalytics_1.12.0.eap",
        version: "1.10.0",
        status: "Running",
        vendor: "Example Ltd",
        warnings: [],
      },
      {
        device: "A1",
        filename: "people_counter_3.0.0.eap",
        version: "2.0.0",
        warnings: ["AXIS OS compatibility is unknown."],
      },
    ],
  });

  // The page follows the server until the batch is over.
  progress = {
    ...batch(
      packageJob("1", "A1", "updated", "The device reports the new version."),
      packageJob(
        "2",
        "A1",
        "failed",
        "The device has version 2.0.0.",
        "Refused.",
      ),
    ),
    revision: 3,
  };
  await expect(updates.getByRole("alert")).toHaveText(
    "Refused. The device has version 2.0.0.",
  );
  asked.length = 0;
  await updates
    .getByRole("button", { name: "Back to available updates" })
    .click();
  await expect(select(2)).toBeEnabled();
  expect(asked).toEqual(["overview"]);
});

test("Update on a row asks about that application, and focus returns to it", async ({
  page,
}) => {
  const { updates } = await openApplications(page, {
    "applications/check": updatable,
    "device/acap-updates": newerPackages,
  });
  const update = updates.getByRole("button", {
    name: "Update People Counter on Entrance",
  });
  await update.press("Enter");
  const question = updates.getByRole("group", {
    name: "Update 1 application on 1 device?",
  });
  await expect(question.getByRole("listitem")).toContainText("on Entrance");
  await expect(question).toContainText(
    "Unknown: AXIS OS compatibility is unknown.",
  );
  await page.keyboard.press("Escape");
  await expect(question).toHaveCount(0);
  await expect(update).toBeFocused();
});

test("a package from another vendor is chosen by hand, and may replace the old one", async ({
  page,
}) => {
  let progress = batch();
  const started = [];
  const { updates } = await openApplications(page, {
    "applications/check": otherVendor,
    "device/acap-updates": otherPackages,
    "updates/progress": () => progress,
    "updates/start-applications": (message) => {
      started.push(message);
      return (progress = {
        ...batch(packageJob("1", "A2", "removing")),
        revision: 2,
      });
    },
  });
  const row = updates.getByRole("listitem", {
    name: "People Counter on Entrance",
  });
  const caution = "Version 4.0.0 is from another vendor, Other Ltd.";
  await expect(row).toContainText(caution);
  await expect(row.locator(".warning-mark")).toBeVisible();
  const include = row.getByRole("checkbox");
  const update = row.getByRole("button", { name: "Update People" });
  await expect(include).toBeDisabled();
  await expect(update).toBeDisabled();
  // Front door has a package from its own vendor, which is taken by default.
  const versions = updates.getByRole("combobox", { name: /^Version of/ });
  const front = updates.getByRole("combobox", {
    name: "Version of People Counter on Front door",
  });
  await expect(front).toHaveValue("people_counter_3.0.0.eap");
  await expect(front.getByRole("option")).toHaveText([
    "4.0.0 · Other Ltd",
    "3.0.0",
  ]);
  await expect(
    updates.getByRole("button", { name: "Update selected (1)" }),
  ).toBeEnabled();

  // One choice in the heading is enough for all devices of the application.
  await updates
    .getByLabel("Version for all")
    .selectOption({ label: "4.0.0 · Other Ltd" });
  await expect(include).toBeChecked();
  for (const select of await versions.all())
    await expect(select).toHaveValue(/4\.0\.0/);
  await expect(
    updates.getByRole("button", { name: "Update selected (2)" }),
  ).toBeEnabled();
  await update.click();
  const question = updates.getByRole("group", {
    name: /^Update 1 application/,
  });
  await expect(question).toContainText(
    "Review: Vendor differs from the installed application.",
  );
  const remove = question.getByRole("checkbox", {
    name: "Remove the old application first if the vendor differs",
  });
  await expect(remove).not.toBeChecked();
  // What only counts for a new installation shows when that is agreed to.
  const unknown = question.getByText("Unknown: Package vendor is unknown.");
  await expect(unknown).toHaveCount(0);
  await remove.check();
  await expect(unknown).toBeVisible();
  await question.getByRole("button", { name: "Confirm updates (1)" }).click();
  await expect(
    updates.getByRole("region", { name: "People Counter on Entrance" }),
  ).toContainText("Removing old application");
  expect(started).toMatchObject([
    {
      replace: true,
      updates: [{ device: "A2", filename: "people_counter_4.0.0.eap" }],
    },
  ]);
});

test("the selectors show what is chosen, also when the choices change", async ({
  page,
}) => {
  const [front, entrance] = otherVendor.applications;
  const newest = {
    filename: "people_counter_5.0.0.eap",
    version: "5.0.0",
    vendor: "Example Ltd",
    caution: "",
  };
  // Entrance cannot have 5.0.0, which comes to the folder later.
  let applications = [front, entrance];
  const { updates } = await openApplications(page, {
    "applications/check": () => ({ ...otherVendor, applications }),
  });
  const select = (name) =>
    updates.getByRole("combobox", {
      name: `Version of People Counter on ${name}`,
    });
  await select("Front door").selectOption("3.0.0");
  applications = [{ ...front, choices: [newest, ...front.choices] }, entrance];
  await updates.getByRole("button", { name: "Check devices" }).click();
  await expect(select("Front door").getByRole("option")).toHaveCount(3);
  await expect(select("Front door")).toHaveValue("people_counter_3.0.0.eap");

  const all = updates
    .getByRole("region", { name: "People Counter" })
    .getByLabel("Version for all");
  await all.selectOption("5.0.0");
  await expect(select("Front door")).toHaveValue(newest.filename);
  await expect(select("Entrance")).toHaveValue("");
  // The devices differ, so the heading does not claim a version for all.
  await expect(all).toHaveValue("");
  await updates.getByRole("button", { name: "Select all eligible" }).click();
  await all.selectOption({ label: "4.0.0 · Other Ltd" });
  await expect(all).toHaveValue("4.0.0 Other Ltd");
  await updates.getByRole("button", { name: "Select all eligible" }).click();
  await expect(all).toHaveValue("");
});

test("an application that changed since the list was read is not updated", async ({
  page,
}) => {
  const { updates } = await openApplications(page, {
    "applications/check": updatable,
    "device/acap-updates": [],
  });
  await updates
    .getByRole("button", { name: "Update People Counter on Entrance" })
    .click();
  await expect(
    updates.getByText(
      "People Counter on Entrance: Version 3.0.0 is no longer an update for it.",
    ),
  ).toBeVisible();
  await expect(updates.getByRole("listitem")).toHaveCount(3);
});

test("a batch shows in its own part, and holds back the other", async ({
  page,
}) => {
  await openSample(page, {
    "updates/progress": batch(packageJob("1", "A1", "uploading")),
  });
  const trigger = page.getByRole("button", { name: "Updates", exact: true });
  await expect(trigger).toHaveAccessibleDescription("Updates: 0 of 1 finished");
  await trigger.click();
  const updates = page.getByRole("dialog", { name: "Updates" });
  await expect(
    updates.getByRole("region", { name: "People Counter on Front door" }),
  ).toBeVisible();
  await updates.getByRole("button", { name: "Firmware", exact: true }).click();
  await expect(updates.getByRole("status").first()).toHaveText(
    "Applications are being updated. Other updates can start when that is finished.",
  );
  await expect(
    updates.getByRole("button", { name: /^Update selected/ }),
  ).toBeDisabled();
});
