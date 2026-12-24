import { expect, test } from "@playwright/test";
import { openSample, overview } from "./screens.js";

/** Open Updates at Applications, and record what the server is asked. */
async function openApplications(page, answers = {}) {
  const asked = [];
  const record = (type, answer) => (message) => {
    asked.push(type);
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
  await expect(updates.getByText("Reading devices… 2 left.")).toBeVisible();
  const check = updates.getByRole("button", { name: "Check devices" });
  await expect(check).toBeDisabled();
  remaining = 0;
  await expect(updates.getByText(/^Reading devices/)).toHaveCount(0);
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
