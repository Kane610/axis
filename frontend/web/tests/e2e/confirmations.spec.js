import { expect, test } from "@playwright/test";
import { health, openApp, respond, select } from "./helpers.js";

test("an inline confirmation takes focus, answers Escape, and gives focus back", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const restart = dialog.getByRole("button", { name: "Restart device" });
  const question = dialog.getByRole("group", { name: /^Restart Camera A/ });

  await restart.press("Enter");
  await expect(question).toBeFocused();
  await expect(restart).toBeDisabled();

  // Escape answers the question; the dialog stays open.
  await page.keyboard.press("Escape");
  await expect(question).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(restart).toBeFocused();

  // Also when focus has left the question.
  await restart.press("Enter");
  await dialog.getByRole("heading", { name: "Device information" }).click();
  await expect(question).not.toBeFocused();
  await page.keyboard.press("Escape");
  await expect(question).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(restart).toBeFocused();

  await restart.press("Enter");
  await question.getByRole("button", { name: "Cancel" }).click();
  await expect(restart).toBeFocused();
  expect(requests).toHaveLength(1);

  await restart.press("Enter");
  await question.getByRole("button", { name: "Confirm restart" }).click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatchObject({ type: "device/restart" });

  // With no question open, Escape closes the dialog as before.
  await respond(page, requests[1], null);
  await expect(question).toHaveCount(0);
  await dialog.getByRole("button", { name: "Close" }).press("Escape");
  await expect(dialog).toBeHidden();
});
