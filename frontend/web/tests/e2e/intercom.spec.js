import { expect, test } from "@playwright/test";
import {
  fail,
  intercom,
  noAnswer,
  openIntercom,
  openSample,
} from "./screens.js";

/** Open a group of an intercom, and keep what is sent to its service. */
async function open(page, group, change = () => ({})) {
  const sent = [];
  await openSample(page, {
    "device/service-change": (message) => {
      sent.push(message);
      return change(message);
    },
  });
  await openIntercom(page, group);
  return { sent, dialog: page.getByRole("dialog", { name: group }) };
}

test("saving goes back to the list, which says so and has focus", async ({
  page,
}) => {
  const { sent, dialog } = await open(page, "Calls and sounds");
  const save = dialog.getByRole("button", { name: "Save" });
  await expect(save).toBeDisabled();
  const seconds = dialog.getByLabel("Seconds before a visitor has left");
  await expect(seconds).toHaveValue("12");
  // The dialog says what is wrong, not the browser.
  await seconds.fill("1");
  await save.click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "Seconds before a visitor has left has to be from 2 to 86400.",
  );
  expect(sent).toHaveLength(0);
  await dialog.getByLabel("Sort contacts by").selectOption("Last name");
  await seconds.fill("20");
  await seconds.press("Enter");
  await expect(dialog).toBeHidden();
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({
    method: "UpdateConfiguration",
    arguments: {
      Configuration: {
        PresenceTimeout: 20,
        DefaultContactSorting: "SortByLastName",
      },
    },
    confirmed: true,
  });
  const list = page.getByRole("dialog", { name: "intercom", exact: true });
  await expect(list.getByRole("status")).toHaveText("Settings saved.");
  await expect(
    list.getByRole("button", { name: /^Calls and sounds/ }),
  ).toBeFocused();

  // Cancel forgets what was typed, and so does opening the group again.
  await list.getByRole("button", { name: /^Calls and sounds/ }).click();
  await seconds.fill("30");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await list.getByRole("button", { name: /^Calls and sounds/ }).click();
  await expect(seconds).toHaveValue("12");
  await expect(list.getByRole("status")).toHaveCount(0);
});

test("a refused save keeps what was typed, and focus", async ({ page }) => {
  const { dialog } = await open(page, "Calls and sounds", () =>
    fail("The device refused to change the settings: No."),
  );
  const seconds = dialog.getByLabel("Seconds before a visitor has left");
  await seconds.fill("20");
  const save = dialog.getByRole("button", { name: "Save" });
  await save.press("Enter");
  await expect(dialog.getByRole("alert")).toHaveText(
    "The device refused to change the settings: No.",
  );
  await expect(seconds).toHaveValue("20");
  await expect(save).toBeFocused();
});

test("settings that cannot be read again are not changed until they are", async ({
  page,
}) => {
  let reads = 0;
  await openSample(page, {
    "device/read": () =>
      ++reads === 2 ? fail("No answer.") : intercom["device/read"],
    "device/service-change": fail("The outcome is unknown."),
  });
  await openIntercom(page, "Calls and sounds");
  const dialog = page.getByRole("dialog", { name: "Calls and sounds" });
  const seconds = dialog.getByLabel("Seconds before a visitor has left");
  await seconds.fill("20");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog.getByRole("alert")).toHaveText([
    "No answer.",
    "The outcome is unknown.",
  ]);
  await expect(seconds).toBeDisabled();
  await dialog.getByRole("button", { name: "Retry intercom" }).click();
  await expect(seconds).toBeEnabled();
  await expect(seconds).toHaveValue("20");
  await expect(dialog.getByRole("button", { name: "Save" })).toBeEnabled();
});

test("a setting that the intercom does not report says so", async ({
  page,
}) => {
  // The answer of a real one. Without a word, these would look empty or turned off.
  const configuration = intercom["settings-of-a-real-intercom"];
  await openSample(page, {
    "device/read": { ...intercom["device/read"], configuration },
  });
  await openIntercom(page, "Calls and sounds");
  const calls = page.getByRole("dialog", { name: "Calls and sounds" });
  const clip = calls.getByLabel("Audio clip").first();
  await expect(clip).toHaveValue("");
  await expect(clip).toHaveAttribute("placeholder", "Not reported");
  await expect(
    calls.getByRole("checkbox", { name: /Not reported/ }),
  ).toHaveCount(0);
  await calls.getByRole("button", { name: "Cancel" }).click();

  const list = page.getByRole("dialog", { name: "intercom", exact: true });
  await list.getByRole("button", { name: /^Card types/ }).click();
  const cards = page.getByRole("dialog", { name: "Card types and card data" });
  await expect(
    cards.getByRole("checkbox", {
      name: "Include card IDs and numbers in events · Not reported",
    }),
  ).not.toBeChecked();
  await expect(
    cards.getByRole("group", { name: "Card types that are read" }),
  ).toContainText("Not reported");
  await expect(cards.getByLabel("Card data").last()).toHaveAttribute(
    "placeholder",
    "Not reported",
  );
});

test("a running change keeps its dialog open", async ({ page }) => {
  const { sent, dialog } = await open(
    page,
    "Lights, sounds and pictures",
    () => noAnswer,
  );
  await dialog.getByRole("textbox", { name: "Text", exact: true }).fill("Hi");
  await dialog.getByRole("button", { name: "Show feedback" }).click();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  expect(sent).toHaveLength(1);
});

test("a card is shown only after its question is answered", async ({
  page,
}) => {
  const { sent, dialog } = await open(page, "Cards and keys");
  const form = dialog.getByRole("group", {
    name: "Act as if a card was shown",
  });
  const show = form.getByRole("button", { name: "Show card" });
  await show.click();
  await expect(form.getByRole("alert")).toHaveText("Card ID is needed.");
  await form.getByLabel("Card ID").fill("CA4DDA7A");
  // Enter does not start something on the device.
  await form.getByLabel("Card ID").press("Enter");
  const question = form.getByRole("group", { name: /^Show the card CA4DDA7A/ });
  await expect(question).toHaveCount(0);
  await show.press("Enter");
  await expect(question).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(question).toHaveCount(0);
  await expect(show).toBeFocused();
  expect(sent).toHaveLength(0);

  await show.press("Enter");
  await question.getByRole("button", { name: "Confirm card" }).press("Enter");
  await expect(form.getByRole("status")).toHaveText("Card shown.");
  await expect(show).toBeFocused();
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({
    method: "InjectTag",
    arguments: { Tag: { TagUid: "CA4DDA7A", BitCount: 32 } },
  });
});

test("a read shows its answer, and leaves focus in the field", async ({
  page,
}) => {
  const { dialog } = await open(page, "Cards and keys");
  const form = dialog.getByRole("form", { name: "Last card" });
  const reader = form.getByLabel("Reader");
  await reader.fill("door-app");
  await reader.press("Enter");
  await expect(form.getByText('"TagUid": "CA4DDA7A"')).toBeVisible();
  await expect(reader).toBeFocused();
});

test("a door is chosen among those that the controller has", async ({
  page,
}) => {
  const { sent, dialog } = await open(page, "Door controller", ({ method }) =>
    method === "ProbeIPAccessConfiguration" ? intercom["door-probe"] : {},
  );
  const password = dialog.getByLabel("Password");
  await expect(password).toHaveValue("");
  await expect(password).toHaveAttribute(
    "placeholder",
    "The device keeps the one it has",
  );
  await dialog.getByRole("button", { name: "Connect" }).click();
  await expect(dialog.getByRole("status")).toHaveText("OK: Everything works");
  const access = sent[0].arguments.IPAccessConfiguration;
  expect(access).toMatchObject({
    Address: "controller.local",
    Password: "[redacted]",
  });
  const doors = dialog.getByRole("list", { name: "Doors" });
  await expect(doors.getByRole("listitem")).toContainText(
    "RemoteActivity · used now",
  );
  await doors.getByRole("button", { name: "Use this door: Main door" }).click();
  await expect(
    dialog.getByText("The intercom belongs to Main door."),
  ).toBeVisible();
  expect(sent[1]).toMatchObject({
    method: "UpdateIPAccessConfiguration",
    arguments: { Id: "option-1" },
  });
});

test("doors go away when the next login is refused", async ({ page }) => {
  let tries = 0;
  const { dialog } = await open(page, "Door controller", () =>
    ++tries === 1
      ? intercom["door-probe"]
      : fail("Write the hidden password again."),
  );
  const connect = dialog.getByRole("button", { name: "Connect" });
  await connect.click();
  const doors = dialog.getByRole("list", { name: "Doors" });
  await expect(doors).toBeVisible();
  await dialog.getByLabel("Address").fill("other.local");
  await connect.click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "Write the hidden password again.",
  );
  await expect(doors).toHaveCount(0);
});

test("keeping cards from the access control system asks first", async ({
  page,
}) => {
  const { sent, dialog } = await open(page, "Readers");
  await dialog.getByLabel("Decided by").selectOption("The list below");
  await dialog.getByRole("textbox", { name: /^Readers/ }).fill("");
  await dialog.getByRole("button", { name: "Save" }).click();
  const question = dialog.getByRole("group", {
    name: "Let only the readers in the list send cards?",
  });
  await expect(question).toContainText("no cards reach the access control");
  expect(sent).toHaveLength(0);
  await question.getByRole("button", { name: "Confirm readers" }).click();
  await expect(dialog).toBeHidden();
  expect(sent[0].arguments).toEqual({
    Configuration: {
      CardReaderConfiguration: {
        RegisteredReaderConfiguration: { Policy: "Fixed", ReaderIds: [] },
      },
    },
  });
});

test("a reader is unregistered from the list", async ({ page }) => {
  const { sent, dialog } = await open(page, "Readers");
  const readers = dialog.getByRole("list", { name: "Readers now" });
  // The intercom's own reader is not registered by an application.
  await expect(readers.getByRole("button")).toHaveCount(2);
  const unregister = readers.getByRole("button", {
    name: "Unregister door-app",
  });
  await unregister.press("Enter");
  const question = readers.getByRole("group", { name: "Unregister door-app?" });
  await expect(question).toBeFocused();
  await question
    .getByRole("button", { name: "Confirm unregistration" })
    .press("Enter");
  await expect(dialog.getByRole("status")).toHaveText("Unregistered door-app.");
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({
    method: "UnregisterReader",
    arguments: { ReaderId: "door-app" },
  });
});

test("activity shows events and calls, newest first, while it is open", async ({
  page,
}) => {
  const stream = [];
  const note = ({ type }) => void stream.push(type);
  const { sockets } = await openSample(page, {
    "device/events-start": note,
    "device/events-stop": note,
  });
  await openIntercom(page, "Activity");
  const dialog = page.getByRole("dialog", { name: "Activity" });
  await expect(dialog.getByRole("status")).toHaveText("Following the service");
  const entries = dialog.locator(".log li");
  await expect(entries).toHaveCount(2);
  await expect(entries.nth(0)).toContainText("SetUiFeedback");
  await expect(entries.nth(1)).toContainText("Key Pin");
  await entries.nth(0).locator("summary").click();
  await expect(entries.nth(0).getByText('"text": "Welcome"')).toBeVisible();
  expect(stream).toEqual(["device/events-start"]);

  // It goes on when the server is back, with what it had already.
  await sockets.at(-1).close({ code: 1001 });
  await expect(dialog.getByRole("status")).toHaveText("Connecting…");
  await expect(entries).toHaveCount(4);
  await expect(dialog.getByRole("status")).toHaveText("Following the service");
  await expect(dialog.getByRole("button", { name: "Close" })).toBeEnabled();
  expect(stream).toEqual(["device/events-start", "device/events-start"]);

  await dialog.getByRole("button", { name: "Close" }).click();
  await expect
    .poll(() => stream)
    .toEqual([
      "device/events-start",
      "device/events-start",
      "device/events-stop",
    ]);
});
