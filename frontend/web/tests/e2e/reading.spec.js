import { expect, test } from "@playwright/test";
import { noAnswer, openSample, SCREENS } from "./screens.js";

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
  "method that changes what the device has": "device/method-read",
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

for (const [name, command] of Object.entries(READS))
  for (const [way, leave] of Object.entries(LEAVE))
    test(`${name}: ${way} works while it is read`, async ({ page }) => {
      const [, open, answers] = SCREENS.find(([screen]) => screen === name);
      await openSample(page, { ...answers, [command]: noAnswer });
      await open(page);
      const dialogs = page.locator("dialog[open]");
      const shown = await dialogs.count();
      await leave(page);
      await expect(dialogs).toHaveCount(shown - 1);
    });
