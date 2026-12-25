import { expect, test } from "@playwright/test";
import { calls, fail, openCalls, openSample } from "./screens.js";

/** Open a group of the Call service, and keep what is sent to the service. */
async function open(page, group, change = () => ({}), read) {
  const sent = [];
  await openSample(page, {
    "device/service-change": (message) => {
      sent.push(message);
      return change(message);
    },
    ...(read ? { "device/read": read } : {}),
  });
  await openCalls(page, group);
  return { sent, dialog: page.locator("dialog[open]").last() };
}

test("a call is made, and Refresh shows what became of it", async ({
  page,
}) => {
  const answer = calls["device/read"];
  const call = {
    ...answer.calls[0],
    CallId: "new",
    CallState: "Calling",
    CallStateReason: "Initiated",
    RemoteURI: "VMS_CALL",
  };
  let reads = 0;
  const { sent, dialog } = await open(
    page,
    "Calls",
    () => ({ CallId: "new" }),
    () => {
      const state = ["", "Calling", "Active"][reads++];
      return {
        ...answer,
        calls: state ? [{ ...call, CallState: state }] : [],
      };
    },
  );
  const list = dialog.getByRole("list", { name: "Calls when they were read" });
  await expect(dialog.getByText("There are no calls.")).toBeVisible();
  await dialog.getByLabel("Address").fill("VMS_CALL");
  await dialog.getByRole("button", { name: "Call", exact: true }).click();
  await expect(list).toContainText("Calling");
  await expect(dialog.getByRole("status")).toHaveText(
    "Calling. Refresh shows whether somebody has answered.",
  );
  expect(sent[0]).toMatchObject({
    service: "call_service",
    method: "Call",
    arguments: { To: "VMS_CALL" },
  });
  await dialog.getByRole("button", { name: "Refresh" }).click();
  await expect(list).toContainText("Active");
  await list.getByRole("button", { name: "End call with VMS_CALL" }).click();
  await expect(dialog.getByText("Ended the call with VMS_CALL.")).toBeVisible();
  expect(sent[1]).toMatchObject({
    method: "TerminateCall",
    arguments: { CallId: "new" },
  });
});

test("an account is edited in its box, and focus goes back to its button", async ({
  page,
}) => {
  const { sent, dialog } = await open(page, "SIP accounts");
  const edit = dialog.getByRole("button", { name: "Edit Front door" });
  await edit.press("Enter");
  const form = dialog.getByRole("form", { name: "Settings of Front door" });
  await expect(edit).toHaveAttribute("aria-expanded", "true");
  await expect(form.getByLabel("Name", { exact: true })).toBeFocused();
  await expect(form.getByLabel("Password")).toHaveValue("");
  await form.getByLabel("Tones").selectOption("Nothing");
  await form.getByLabel("Caller ID").fill("Side door");
  await form.getByLabel("Caller ID").press("Enter");
  await expect(form).toHaveCount(0);
  await expect(dialog.getByRole("status")).toHaveText("The account is saved.");
  await expect(edit).toBeFocused();
  await expect(edit).toHaveAttribute("aria-expanded", "false");
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({
    method: "SetSIPAccount",
    arguments: {
      SIPAccount: {
        ...calls["device/read"].sip_accounts[0],
        CallerId: "Side door",
        DTMFConfigurationId: "",
      },
    },
  });

  // Cancel forgets what was typed, and leaves the group open.
  await edit.click();
  await form.getByLabel("Caller ID").fill("Back door");
  await form.getByRole("button", { name: "Cancel" }).click();
  await expect(form).toHaveCount(0);
  await expect(edit).toBeFocused();
  await edit.click();
  await expect(form.getByLabel("Caller ID")).toHaveValue("Front door");
});

test("an account is added, and a refused one can be corrected", async ({
  page,
}) => {
  const { sent, dialog } = await open(
    page,
    "SIP accounts",
    ({ arguments: a }) =>
      a.SIPAccount.UserId === "1"
        ? fail("The device refused to save the account: No.")
        : { SIPAccountId: "new" },
  );
  const add = dialog.getByRole("button", { name: "Add an account" });
  await add.click();
  const form = dialog.getByRole("form", { name: "Add an account" });
  await expect(form.getByLabel("Use the account")).toBeChecked();
  // Nothing is reported about an account that does not exist yet.
  await expect(form.getByText("Not reported")).toHaveCount(0);
  await form.getByLabel("Set up calls with").selectOption("TCP");
  await form.getByLabel("Set up calls with").selectOption("Not set");
  await form.getByLabel(/^User ID/).fill("1");
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByRole("alert")).toHaveText(
    "The device refused to save the account: No.",
  );
  await form.getByLabel(/^User ID/).fill("6009");
  await form.getByRole("button", { name: "Save" }).click();
  await expect(dialog.getByRole("status")).toHaveText("The account is added.");
  expect(sent.at(-1).arguments).toEqual({
    SIPAccount: { Enabled: true, UserId: "6009" },
  });
});

test("a trigger is removed after a question that says who has it", async ({
  page,
}) => {
  const { sent, dialog } = await open(page, "Tones in calls");
  const triggers = dialog.getByRole("list", { name: "Triggers" });
  await triggers.getByRole("button", { name: "Remove #1234#" }).click();
  const question = triggers.getByRole("group", {
    name: "Remove the trigger #1234#?",
  });
  await expect(question).toContainText("The configuration Guards has it.");
  await question.getByRole("button", { name: "Confirm removal" }).click();
  await expect(dialog.getByRole("status")).toHaveText(
    "The trigger is removed.",
  );
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({
    method: "RemoveDTMFTrigger",
    arguments: { DTMFTriggerId: "dtmf_trigger_0" },
  });
});
