import { expect, test } from "@playwright/test";
import { noAnswer, openIntercom, openSample, SCREENS } from "./screens.js";

/**
 * A read that a screen in screens.js ends with. Updates has more in
 * application-overview.spec.js, as its devices are read by a button.
 */
const READS = {
  "device information": "device/health",
  Applications: "device/applications",
  APIs: "device/apis",
  Interfaces: "device/interfaces",
  "interface with items": "device/read",
  "firmware management, uncommitted": "device/firmware",
  "Server settings": "server/settings",
  "Updates, applications": "applications/check",
  "Updates finished": "updates/progress",
};

const LEAVE = {
  Escape: (page) => page.keyboard.press("Escape"),
  Close: (page) =>
    page
      .locator("dialog[open]")
      .last()
      .getByRole("button", { name: "Close" })
      .click(),
};

/** The topmost dialog closes, and only that one. */
async function closes(page, leave) {
  const dialogs = page.locator("dialog[open]");
  const shown = await dialogs.count();
  await leave(page);
  await expect(dialogs).toHaveCount(shown - 1);
}

for (const [way, leave] of Object.entries(LEAVE)) {
  for (const [name, command] of Object.entries(READS))
    test(`${name}: ${way} works while it is read`, async ({ page }) => {
      const [, open, answers] = SCREENS.find(([screen]) => screen === name);
      await openSample(page, { ...answers, [command]: noAnswer });
      await open(page);
      await closes(page, leave);
    });

  test(`device service: ${way} works while a method is read`, async ({
    page,
  }) => {
    await openSample(page, { "device/service-read": noAnswer });
    await openIntercom(page, "Cards and keys");
    const read = page.getByRole("button", { name: "Read last card" });
    await read.click();
    await expect(read).toBeDisabled();
    await closes(page, leave);
  });
}
