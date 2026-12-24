import { expect, test } from "@playwright/test";
import { fail, openSample, overview } from "./screens.js";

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
          ? { ...row, version, update: version === "3.0.0" ? "" : "3.0.0" }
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
