import { expect, test } from "@playwright/test";
import { devices, health, openApp, respond, select } from "./helpers.js";

test("dialog controls respond to hover in both themes", async ({ page }) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  for (const scheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const name of ["Settings", "Close"]) {
      const button = dialog.getByRole("button", { name, exact: true });
      await page.mouse.move(0, 0);
      const background = await button.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      );
      await button.hover();
      await expect(button).not.toHaveCSS("background-color", background);
      await expect(button).toHaveCSS("cursor", "pointer");
    }
  }
  const settings = dialog.getByRole("button", { name: "Settings" });
  await page.mouse.move(0, 0);
  await dialog
    .locator("axis-button.settings-trigger")
    .evaluate((button) => (button.disabled = true));
  await expect(settings).toBeDisabled();
  const disabledBackground = await settings.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  await settings.hover({ force: true });
  await expect(settings).toHaveCSS("background-color", disabledBackground);
});

test("keeps device details scrollable without extending the list page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 480 });
  const { requests } = await openApp(page);
  const pageHeight = () =>
    page.evaluate(() => document.documentElement.scrollHeight);
  const closedHeight = await pageHeight();

  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const devicesBox = page.locator("axis-device-list");
  const expectAligned = async () => {
    await expect
      .poll(async () => {
        const dialogTop = await dialog.evaluate(
          (element) => element.getBoundingClientRect().top,
        );
        const devicesTop = await devicesBox.evaluate(
          (element) => element.getBoundingClientRect().top + window.scrollY,
        );
        return dialogTop - devicesTop;
      })
      .toBeCloseTo(0);
  };
  await expectAligned();
  await respond(page, requests[0], health("Camera"));
  await expect(dialog.getByText("Camera", { exact: true })).toBeVisible();
  await expectAligned();
  const bounds = await dialog.boundingBox();
  expect(bounds.width).toBeGreaterThan(350);
  expect(bounds.height).toBeLessThan(480);
  expect(await pageHeight()).toBe(closedHeight);
  const content = dialog.locator(".dialog-content");
  await expect
    .poll(() =>
      content.evaluate(
        (element) => element.scrollHeight - element.clientHeight,
      ),
    )
    .toBeGreaterThan(0);
  await content.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(dialog.getByRole("button", { name: "Close" })).toBeInViewport();
  await page.setViewportSize({ width: 900, height: 720 });
  await expectAligned();
});

test("preserves the device list scroll position while a dialog is open", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 480 });
  const extraDevices = Array.from({ length: 25 }, (_, index) => ({
    serial: `extra-${index}`,
    alias: `Extra camera ${index}`,
    host: `camera-${index}`,
    model: "",
    discovery: null,
  }));
  const { requests } = await openApp(page, [...devices, ...extraDevices]);
  const row = page.getByRole("button", { name: /Extra camera 20/ });
  await row.scrollIntoViewIfNeeded();
  const originalScroll = await page.evaluate(() => window.scrollY);
  expect(originalScroll).toBeGreaterThan(0);
  await row.click();
  await expect.poll(() => requests.length).toBe(1);
  const dialog = page.getByRole("dialog", { name: "Extra camera 20" });
  await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
  expect(await page.evaluate(() => window.scrollY)).toBe(originalScroll);
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  expect(await page.evaluate(() => window.scrollY)).toBe(originalScroll);
});

for (const serial of ["A", "B"]) {
  test(`health component preserves identity reporting for serial ${serial}`, async ({
    page,
  }) => {
    const { requests } = await openApp(page);
    await select(page, "A", requests, 1);
    await respond(page, requests[0], { ...health("Camera"), serial });
    if (serial === "A") {
      await expect(page.getByText("Serial", { exact: true })).toBeVisible();
      await expect(page.getByText("Saved serial", { exact: true })).toHaveCount(
        0,
      );
      await expect(page.getByText("Warning:", { exact: false })).toHaveCount(0);
    } else {
      await expect(
        page.getByText("Saved serial", { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText("Reported serial", { exact: true }),
      ).toBeVisible();
      await expect(page.getByText("Warning:", { exact: false })).toBeVisible();
    }
  });
}

test("system themes keep text readable and controls usable on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await openApp(page, [
    { ...devices[0], alias: "Camera A with a long descriptive device name" },
  ]);
  const backgrounds = [];
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    const colors = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return { text: style.color, background: style.backgroundColor };
    });
    backgrounds.push(colors.background);
    const luminance = (color) => {
      const channels = color.match(/[\d.]+/g).map((value) => {
        const channel = Number(value) / 255;
        return channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };
    const text = luminance(colors.text);
    const background = luminance(colors.background);
    expect(
      (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05),
    ).toBeGreaterThanOrEqual(4.5);
    const button = page.getByRole("button", { name: "Camera A", exact: false });
    const bounds = await button.boundingBox();
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  }
  expect(backgrounds[0]).not.toBe(backgrounds[1]);
  expect(errors).toEqual([]);
});

test("device view tabs stay on one scrollable row on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  await respond(page, requests[0], health("Camera"));
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const nav = dialog.getByRole("navigation", { name: "Device views" });
  const tabs = nav.getByRole("button");
  const tops = await tabs.evaluateAll((buttons) =>
    buttons.map((button) => Math.round(button.getBoundingClientRect().top)),
  );
  expect(new Set(tops).size).toBe(1);
  expect(
    await nav.evaluate((element) => element.scrollWidth > element.clientWidth),
  ).toBe(true);
  const within = (name) =>
    nav.evaluate((element, label) => {
      const row = element.getBoundingClientRect();
      const tab = [...element.querySelectorAll("axis-button")]
        .find((button) => button.textContent.trim() === label)
        .getBoundingClientRect();
      return tab.left >= row.left - 1 && tab.right <= row.right + 1;
    }, name);
  expect(await within("Events")).toBe(false);
  await nav.getByRole("button", { name: "Events" }).click();
  await expect.poll(() => within("Events")).toBe(true);
});
