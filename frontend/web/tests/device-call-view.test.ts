import { expect, test } from "vitest";
import { CALL_SERVICE } from "../src/features/device-call-view";
import {
  callArguments,
  fieldText,
  shownFields,
  type JsonObject,
  type ServiceBlock,
} from "../src/features/service-forms";
import { formatMoment } from "../src/format";
import sample from "./fixtures/call_service.json";

const data = sample["device/read"] as JsonObject;
const group = (id: string) =>
  CALL_SERVICE.groups.find((item) => item.id === id)!;
const lists = (id: string, from = data) => group(id).lists!(from);
const sent = (
  block: ServiceBlock,
  draft: Record<string, string>,
  from = data,
) => callArguments(CALL_SERVICE, block, from, draft);

test("an account is written whole, and a new one with what was typed", () => {
  const [accounts] = lists("accounts");
  const [first, second] = accounts.items;
  expect(first.name).toBe("Front door");
  expect(first.facts).toBe("sip:6001@example.com · OK · default");
  expect(second.facts).toBe("sip:192.0.2.90 · Does not register");
  const known = (data.sip_accounts as JsonObject[])[0];
  expect(sent(first.form!, { CallerId: "Side door", Password: "" })).toEqual({
    SIPAccount: { ...known, CallerId: "Side door" },
  });
  expect(known.Password).toBe("[redacted]");
  expect(sent(accounts.add!, { UserId: "6009", Password: "new" })).toEqual({
    SIPAccount: { Enabled: true, UserId: "6009", Password: "new" },
  });
  expect(() => sent(accounts.add!, { Name: "x" })).toThrow(
    "User ID is needed.",
  );
  expect(() => sent(first.form!, { UserId: " " })).toThrow(
    "User ID is needed.",
  );
  // A device can have another name for a field, which is no reason to refuse.
  const older = { sip_accounts: [{ Id: "a", Username: "6001" }] };
  const [account] = lists("accounts", older)[0].items;
  expect(account.name).toBe("6001");
  expect(sent(account.form!, { Name: "Gate" }, older)).toEqual({
    SIPAccount: { Enabled: true, Id: "a", Username: "6001", Name: "Gate" },
  });
  const draft = { "Attribute.@RegistrationInterval.Value": "300" };
  expect(sent(first.form!, draft)).toMatchObject({
    SIPAccount: {
      Attribute: [
        { Name: "MaxCallDuration", Value: "120" },
        { Name: "RegistrationInterval", Value: "300" },
      ],
    },
  });
});

test("removing something says what it is used for", () => {
  const details = (id: string, list: number, from = data) =>
    lists(id, from)[list].items[0].actions[0].question?.details;
  expect(details("dtmf", 0)).toBe(
    "The trigger #1234# then has no event to send.",
  );
  expect(details("dtmf", 1)).toBe("The configuration Guards has it.");
  expect(details("dtmf", 2)).toBe("The account Front door uses it.");
  expect(details("accounts", 0)).toBeUndefined();
  const one = {
    ...data,
    sip_accounts: [(data.sip_accounts as JsonObject[])[1]],
  };
  expect(details("accounts", 0, one)).toBe(
    "It is the last one. The device then makes one for direct calls.",
  );
  const unused = { dtmf_events: [{ Name: "Open", Id: "e" }] };
  expect(details("dtmf", 0, unused)).toBeFalsy();
  expect(lists("dtmf", unused)[0].items[0].facts).toBe("e");
});

test("only a call that goes on can be ended", () => {
  const [calls] = lists("calls");
  expect(calls.items.map((item) => item.actions.length)).toEqual([1, 0]);
  const start = formatMoment("2026-12-24T11:30:08Z");
  expect(calls.items.map((item) => item.facts)).toEqual([
    `Outgoing · SIP · Active · AcceptedByRemote · ${start}`,
    `Incoming · SIP · Terminated · ${start}`,
  ]);
  const [ringing] = lists("calls", {
    calls: [{ CallId: "1", CallState: "Later" }],
  })[0].items;
  expect(ringing).toMatchObject({
    name: "1",
    facts: "Later",
    actions: [{ method: "TerminateCall", arguments: { CallId: "1" } }],
  });
});

test("opening the device for calls asks first", () => {
  const [sip] = group("sip").blocks;
  const asks = (draft: Record<string, string>, from: JsonObject) =>
    sip.question!(sent(sip, draft, from), from)?.question;
  const off = { sip_configuration: { SIPEnabled: false } };
  expect(asks({ SIPEnabled: "true" }, off)).toBe("Turn on SIP?");
  expect(asks({ SIPEnabled: "true", AllowIncomingCalls: "true" }, off)).toBe(
    "Let others call the device?",
  );
  expect(asks({ CallingTimeout: "30" }, data)).toBeUndefined();
  expect(sent(sip, { STUNServers: "one\ntwo" })).toEqual({
    SIPConfiguration: { STUNServers: [{ Server: "one" }, { Server: "two" }] },
  });
  const servers = shownFields(sip, data).find(
    (field) => field.path === "STUNServers",
  )!;
  expect(fieldText(servers, data.sip_configuration)).toBe("stun.example.com");
});

test("codecs are lines of names, and are sent as the device wrote them", () => {
  const [codecs] = group("codecs").blocks;
  const [field] = shownFields(codecs, data);
  const offered = (from: JsonObject) =>
    fieldText(field, codecs.settings!.from(from));
  const call = (lines: string, from = data) =>
    codecs.call!(sent(codecs, { lines }, from), from).arguments.AudioCodec;
  expect(offered(data)).toBe("opus\nPCMU");
  expect(call("PCMA\nopus")).toEqual([
    { Name: "PCMA", SampleRate: 8000 },
    { Name: "opus", Options: "useinbandfec=1", SampleRate: 48000 },
  ]);
  expect(call("G722")).toEqual([{ Name: "G722" }]);
  expect(() => call(" ")).toThrow("Codecs is needed.");
  // The rate tells two with the same name apart.
  const rates = {
    audio_codecs: [{ Name: "speex", SampleRate: 16000 }],
    supported_audio_codecs: [
      { Name: "speex", SampleRate: 8000 },
      { Name: "speex", SampleRate: 16000 },
      { Name: "opus" },
    ],
  };
  expect(offered(rates)).toBe("speex/16000");
  expect(group("codecs").facts!(rates)).toEqual([
    ["The device has", "speex/8000, speex/16000, opus"],
    ["From the factory", "Not reported"],
  ]);
  expect(call("speex/8000", rates)).toEqual([
    { Name: "speex", SampleRate: 8000 },
  ]);
});

test("a list that the device does not tell is not an empty one", () => {
  const facts = (from: JsonObject) =>
    Object.fromEntries(CALL_SERVICE.overview(from));
  expect(facts(data)).toMatchObject({ "Calls now": 1, Accounts: 2 });
  expect(facts({ calls: [], sip_accounts: null })).toMatchObject({
    "Calls now": 0,
    Accounts: "Not reported",
  });
  const empty = (from: JsonObject) => lists("accounts", from)[0].empty;
  expect(empty({ sip_accounts: [] })).toBe("There are no accounts.");
  expect(empty({ sip_accounts: null })).toBe("The device did not tell.");
});

test("the settings for VMS calls are written whole", () => {
  const [vms] = group("vms").blocks;
  expect(sent(vms, { Timeout: "60" })).toEqual({
    VMSCallConfiguration: {
      ...(data.vms_call_configuration as JsonObject),
      Timeout: 60,
    },
  });
});

test("a device without SIP has no settings for it", () => {
  const bare = { capabilities: { SIP: false } };
  const shown = CALL_SERVICE.groups
    .filter((item) => item.shown?.(bare) ?? true)
    .map((item) => item.id);
  expect(shown).toEqual(["calls", "vms", "json"]);
  expect(group("json").blocks[0].shown!(bare)).toBe(false);
  expect(group("json").blocks[0].shown!(data)).toBe(true);
});
