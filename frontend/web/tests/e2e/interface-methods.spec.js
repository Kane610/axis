import { expect, test } from "@playwright/test";
import { fail, openMethod, openSample } from "./screens.js";

test("a method is called with the keyboard, and asks before a change", async ({
  page,
}) => {
  const sent = [];
  let answer = fail("The device reported an error: Too short (code 1).");
  await openSample(page, {
    "device/method-change": (message) => {
      sent.push(message);
      return answer;
    },
  });
  await openMethod(page, "update_configuration");
  const method = page.getByRole("dialog", { name: "update_configuration" });
  await expect(method.getByRole("button", { name: "Close" })).toBeFocused();
  const seconds = method.getByLabel("presence_timeout");
  await expect(seconds).toHaveValue("12");
  await expect(method.getByLabel("outgoing_ringtone")).toHaveAttribute(
    "placeholder",
    "Not reported",
  );

  await seconds.fill("1");
  await seconds.press("Enter");
  const question = method.getByRole("group", {
    name: "Call update_configuration on Front door (A1)?",
  });
  await expect(question).toBeFocused();
  await expect(question).toContainText("configuration.presence_timeout");
  await expect(question).toContainText("12 → 1");
  await page.keyboard.press("Escape");
  await expect(question).toBeHidden();
  const call = method.getByRole("button", { name: "Call method" });
  await expect(call).toBeFocused();
  expect(sent).toHaveLength(0);

  await call.press("Enter");
  await method.getByRole("button", { name: "Confirm call" }).press("Enter");
  await expect(method.getByRole("alert")).toHaveText(
    "The device reported an error: Too short (code 1).",
  );
  await expect(seconds).toHaveValue("1");
  expect(sent).toMatchObject([
    {
      device: "A1",
      interface: "intercom",
      method: "update_configuration",
      values: { "configuration.presence_timeout": "1" },
      confirmed: true,
    },
  ]);

  answer = null;
  await seconds.fill("20");
  await call.click();
  await method.getByRole("button", { name: "Confirm call" }).click();
  await expect(method.getByRole("status")).toHaveText(
    "Done. The device accepted the call.",
  );
  await page.keyboard.press("Escape");
  await expect(method).toBeHidden();
  const list = page.getByRole("dialog", { name: "intercom", exact: true });
  await expect(
    list.getByRole("button", { name: /^update_configuration/ }),
  ).toBeFocused();
  await list.getByLabel("Search methods").fill("nothing like it");
  await expect(list).toContainText("No matching methods.");
});

test("a method is followed until Stop, and opened items stay open", async ({
  page,
}) => {
  await openSample(page);
  await openMethod(page, "subscribe_websocket");
  const method = page.getByRole("dialog", { name: "subscribe_websocket" });
  const stop = method.getByRole("button", { name: "Stop" });
  await expect(stop).toBeDisabled();
  await method.getByRole("button", { name: "Follow" }).click();
  const items = method.locator(".log summary");
  await expect(items).toHaveCount(2);
  await expect(items.first()).toContainText("SetUiFeedback");
  await expect(items.last()).toContainText("tnsaxis:Sensor/PIR");
  await items.first().click();
  await expect(method.locator(".log pre").first()).toContainText(
    '"text": "Welcome"',
  );
  await stop.click();
  await expect(stop).toBeDisabled();
  await expect(items).toHaveCount(2);
  await expect(method.locator(".log details").first()).toHaveAttribute(
    "open",
    "",
  );
});
