import { expect, test } from "vitest";
import { INTERCOM } from "../src/features/device-intercom-view";
import {
  callArguments,
  changedFields,
  fieldText,
  isObject,
  readPath,
  shownFields,
  withPath,
  type JsonObject,
  type ServiceBlock,
  type ServiceField,
} from "../src/features/service-forms";
import sample from "./fixtures/intercom.json";

const data = sample["device/read"] as JsonObject;
const blocks = INTERCOM.groups.flatMap((group) => group.blocks);
const block = (id: string) => blocks.find((item) => item.id === id)!;
/** What a form sends after typing, or the error that it shows. */
const sent = (id: string, draft: Record<string, string>, from = data) =>
  callArguments(INTERCOM, block(id), from, draft);
/** The call that a form makes, for those that choose their method. */
const call = (id: string, draft: Record<string, string>) =>
  block(id).call!(sent(id, draft));

test("a value is read and replaced by its path, in a copy", () => {
  const source = {
    A: { list: [{ x: 1 }, { x: 2 }], named: [{ Name: "n", Value: "1" }] },
  };
  expect(readPath(source, "A.list.1.x")).toBe(2);
  expect(readPath(source, "A.named.@n.Value")).toBe("1");
  expect(readPath(source, "A.named.@other.Value")).toBeUndefined();
  expect(readPath(source, "A.missing.x")).toBeUndefined();
  const dotted = { list: [{ Name: "a.b", Value: "1" }] };
  expect(readPath(dotted, "list.@a.b.Value")).toBe("1");
  expect(withPath({}, dotted, "list.@a.b.Value", "2")).toEqual({
    list: [{ Name: "a.b", Value: "2" }],
  });
  expect(readPath(source, "")).toBe(source);
  // An object gets only what is changed, and a list everything it had.
  expect(withPath({}, source, "A.list.1.x", 3)).toEqual({
    A: { list: [{ x: 1 }, { x: 3 }] },
  });
  expect(withPath({}, source, "A.named.@n.Value", "2")).toEqual({
    A: { named: [{ Name: "n", Value: "2" }] },
  });
  expect(withPath({}, source, "A.named.@new.Value", "2")).toEqual({
    A: {
      named: [
        { Name: "n", Value: "1" },
        { Name: "new", Value: "2" },
      ],
    },
  });
  expect(withPath({}, undefined, "A.list.0", "x")).toEqual({
    A: { list: ["x"] },
  });
  expect(source.A.list[1].x).toBe(2);
});

test("settings send only what was changed, and a list whole", () => {
  expect(
    sent("calls", { PresenceTimeout: "20", FeedbackEnabled: "true" }),
  ).toEqual({ Configuration: { PresenceTimeout: 20 } });
  expect(
    changedFields(block("calls"), data, { PresenceTimeout: "12" }),
  ).toEqual([]);
  expect(
    sent("calls", {
      "CallButtonConfigurations.0.suppressionTimeout": "5",
      "CallButtonConfigurations.0.suppressionMode": "NeverHangUp",
    }),
  ).toEqual({
    Configuration: {
      CallButtonConfigurations: [
        {
          callButtonKeyTrigger: "C",
          suppressionTimeout: 5,
          suppressionMode: "NeverHangUp",
        },
      ],
    },
  });
  const reader = "CardReaderConfiguration";
  expect(
    sent("cards", {
      [`${reader}.CardTypes`]: "EM4X02",
      [`${reader}.CompatibilityConfiguration.CompatibilityConfigs.@ByteReversal.Value`]:
        "false",
    }),
  ).toEqual({
    Configuration: {
      [reader]: {
        CardTypes: ["EM4X02"],
        CompatibilityConfiguration: {
          CompatibilityConfigs: [{ Name: "ByteReversal", Value: "false" }],
        },
      },
    },
  });
});

test("a change keeps what a real intercom has and Axis does not document", () => {
  const configuration = sample["settings-of-a-real-intercom"];
  const [button] = configuration.CallButtonConfigurations;
  expect(button.niceName).toBe("CallButton");
  expect(
    sent(
      "calls",
      { "CallButtonConfigurations.0.suppressionMode": "NeverHangUp" },
      { ...data, configuration },
    ),
  ).toEqual({
    Configuration: {
      CallButtonConfigurations: [{ ...button, suppressionMode: "NeverHangUp" }],
    },
  });
});

test("a number has to be whole and within the limits, the device's before ours", () => {
  const path = "CardReaderConfiguration.PinConfiguration.pinLength";
  expect(() => sent("wiring", { [path]: "33" })).toThrow(
    "Digits has to be from 0 to 32.",
  );
  const strict = {
    ...data,
    capabilities: {
      ...(data.capabilities as JsonObject),
      IntegerValidators: [{ Name: "pinLength", Max: 8 }, { Max: 1 }],
    },
  };
  expect(() => sent("wiring", { [path]: "9" }, strict)).toThrow(
    "Digits has to be from 0 to 8.",
  );
  for (const typed of ["", " ", "1.5", "a"])
    expect(() => sent("calls", { PresenceTimeout: typed })).toThrow(
      "Seconds before a visitor has left has to be a whole number.",
    );
  expect(() =>
    sent("calls", { "CallButtonConfigurations.0.suppressionTimeout": "-1" }),
  ).toThrow("Seconds before it can end a call has to be at least 0.");
  const field = { path: "n", label: "N", kind: "number", max: 3 } as const;
  const own: ServiceBlock = {
    id: "own",
    method: "",
    action: "",
    changes: true,
    sections: [{ fields: [field] }],
  };
  expect(() => callArguments(INTERCOM, own, data, { n: "4" })).toThrow(
    "N has to be at most 3.",
  );
});

test("JSON has to be the list or object that a method takes", () => {
  const path = "CardReaderConfiguration.CardDataConfigs";
  expect(() => sent("cards", { [path]: "[" })).toThrow(
    "Card data is not valid JSON.",
  );
  expect(() => sent("cards", { [path]: "{}" })).toThrow(
    "Card data has to be a JSON list.",
  );
  expect(() => sent("json", { "": "[]" })).toThrow(
    "Settings has to be a JSON object.",
  );
  // All settings are what the text has, not only what differs.
  expect(sent("json", { "": '{"BeeperGain": 0}' })).toEqual({
    Configuration: { BeeperGain: 0 },
  });
  const own = { ...block("json"), id: "own" };
  const shown = fieldText(shownFields(own, data)[0], own.settings!.from(data));
  expect(JSON.parse(shown)).toEqual(data.configuration);
});

test("a login is sent whole, with its hidden password unless another is typed", () => {
  const id = "ProbeIPAccessConfiguration";
  const access = (
    (data.configuration as JsonObject).CardReaderConfiguration as JsonObject
  ).IPAccessConfiguration as JsonObject;
  expect(access.Password).toBe("[redacted]");
  const password = shownFields(block(id), data).find(
    (field) => field.kind === "password",
  )!;
  expect(fieldText(password, access)).toBe("");
  expect(sent(id, { Password: "" })).toEqual({ IPAccessConfiguration: access });
  expect(sent(id, { Address: "other", Password: "new" })).toEqual({
    IPAccessConfiguration: { ...access, Address: "other", Password: "new" },
  });
  expect(access.Address).toBe("controller.local");
});

test("a call sends what was typed, and what it needs has to be there", () => {
  expect(() => sent("InjectTag", {})).toThrow("Card ID is needed.");
  expect(() => sent("InjectTag", { "Tag.TagUid": " " })).toThrow("needed");
  expect(call("InjectTag", { "Tag.TagUid": "CA4DDA7A" })).toEqual({
    method: "InjectTag",
    arguments: { Tag: { BitCount: 32, TagUid: "CA4DDA7A" } },
  });
  expect(
    call("InjectTag", {
      "Tag.TagUid": "CA4DDA7A",
      "Tag.BitCount": "26",
      CardData: '[{"name": "a"}]',
    }),
  ).toEqual({
    method: "InjectTag",
    arguments: {
      Tag: { BitCount: 26, TagUid: "CA4DDA7A" },
      CardData: [{ name: "a" }],
    },
  });
  expect(call("GetTag", { ReaderId: "door-app" })).toEqual({
    method: "GetLastTag",
    arguments: { ReaderId: "door-app" },
  });
  expect(call("GetTag", { timestamp: "2026" }).method).toBe("GetTag");
  // A switch that is off is left out, as the method does nothing for it.
  expect(
    sent("RegisterReader", {
      ReaderId: "app",
      DisableInternalReader: "false",
      UnmaskIfLost: "true",
      MaskedReaderIds: " one \n\ntwo\n",
    }),
  ).toEqual({
    ReaderId: "app",
    MaskedReaderIds: ["one", "two"],
    UnmaskIfLost: true,
  });
  expect(sent("SetUiFeedback", { "highlevelFeedbacks.0": "Ok" })).toEqual({
    highlevelFeedbacks: ["Ok"],
  });
});

test("any method can be called with JSON", () => {
  expect(() => sent("read-method", {})).toThrow("Method is needed.");
  expect(call("read-method", { method: "GetTag" })).toEqual({
    method: "GetTag",
    arguments: {},
  });
  expect(
    call("change-method", {
      method: "SetUiFeedback",
      arguments: '{"text": "Hi"}',
    }),
  ).toEqual({ method: "SetUiFeedback", arguments: { text: "Hi" } });
  expect(() =>
    sent("change-method", { method: "SetUiFeedback", arguments: "[]" }),
  ).toThrow("Arguments has to be a JSON object.");
});

test("what can do more than it seems to asks first", () => {
  const question = (id: string, draft: Record<string, string>, from = data) =>
    block(id).question?.(sent(id, draft, from), from);
  const asks = (id: string, draft: Record<string, string>) =>
    question(id, draft)?.question;
  expect(asks("InjectTag", { "Tag.TagUid": "CA4DDA7A" })).toBe(
    "Show the card CA4DDA7A to the intercom?",
  );
  expect(asks("InjectKeySequence", { KeySequence: "1#" })).toBe(
    "Press 1# on the intercom?",
  );
  expect(asks("RegisterReader", { ReaderId: "a" })).toBeUndefined();
  expect(asks("RegisterReader", { ReaderId: "a", MaskedReaderIds: "b" })).toBe(
    "Register a and mask other readers?",
  );
  const reader = "CardReaderConfiguration";
  expect(
    asks("cards", { [`${reader}.SensitiveRFIDEventEnabled`]: "true" }),
  ).toBe("Include card IDs and numbers in events?");
  expect(
    asks("cards", { [`${reader}.SensitivePINEventEnabled`]: "false" }),
  ).toBeUndefined();

  // Cards can stop reaching the access control system.
  const policy = `${reader}.RegisteredReaderConfiguration.Policy`;
  const list = `${reader}.RegisteredReaderConfiguration.ReaderIds`;
  expect(question("policy", { [policy]: "Fixed" })).toMatchObject({
    question: "Let only the readers in the list send cards?",
    details:
      "Cards from other readers than Internal do not reach the access control system.",
  });
  expect(question("policy", { [policy]: "Fixed", [list]: "" })?.details).toBe(
    "The list is empty, so no cards reach the access control system.",
  );
  const fixed = {
    ...data,
    configuration: {
      [reader]: {
        RegisteredReaderConfiguration: { Policy: "Fixed", ReaderIds: ["a"] },
      },
    },
  };
  expect(question("policy", { [list]: "b" }, fixed)?.details).toContain(
    "than b do not",
  );
  expect(question("policy", { [policy]: "Auto" }, fixed)).toBeNull();
  expect(question("policy", { [list]: "b" })).toBeNull();
  const protocol = `${reader}.Protocol`;
  expect(asks("wiring", { [protocol]: "OSDP" })).toBe(
    "Send cards and codes with OSDP?",
  );
  expect(asks("wiring", { [protocol]: "None" })).toBe(
    "Stop sending cards and codes?",
  );
  expect(
    asks("wiring", { [`${reader}.PinConfiguration.pinLength`]: "6" }),
  ).toBeUndefined();
});

test("the door that is used now is the one that was chosen last", () => {
  const doors = (chosen: string) =>
    block("ProbeIPAccessConfiguration").offers!(
      {
        SuggestedId: "a",
        IPAccessOptions: [
          { Id: "a", Name: "Front" },
          { Id: "b", Name: "Back" },
        ],
      },
      chosen,
    ).items.map((item) => item.facts);
  expect(doors("")).toEqual(["used now", ""]);
  expect(doors("door:b")).toEqual(["", "used now"]);
});

test("the table has every method, and calls each for what it does", () => {
  expect([...INTERCOM.reads]).toEqual(sample.reads);
  expect([...INTERCOM.changes]).toEqual(sample.changes);
  const actions = [
    ...INTERCOM.groups.flatMap((group) => group.list?.(data).items ?? []),
    ...block("ProbeIPAccessConfiguration").offers!(sample["door-probe"], "")
      .items,
  ].flatMap((item) => item.actions);
  const changes = [...blocks.filter((item) => item.changes), ...actions].map(
    (item) => item.method,
  );
  const reads = blocks
    .filter((item) => !item.changes)
    .map((item) => item.method);
  // The JSON forms choose their method, so it is empty.
  expect(new Set(changes)).toEqual(new Set([...sample.changes, ""]));
  for (const method of reads) expect([...sample.reads, ""]).toContain(method);
  const ids = [...blocks, ...actions].map((item) => item.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test("every setting of an intercom has a field", () => {
  const fields = blocks
    .filter((item) => item.settings && item.id !== "json")
    .flatMap((item) =>
      shownFields(item, data).map((field) =>
        item.method === "ProbeIPAccessConfiguration"
          ? `CardReaderConfiguration.IPAccessConfiguration.${field.path}`
          : field.path,
      ),
    );
  const settings = (value: unknown, path: string): string[] =>
    fields.includes(path)
      ? []
      : isObject(value)
        ? Object.entries(value).flatMap(([name, item]) =>
            settings(item, path ? `${path}.${name}` : name),
          )
        : Array.isArray(value)
          ? value.flatMap((item, index) =>
              settings(
                item,
                isObject(item) && item.Name
                  ? `${path}.@${String(item.Name)}`
                  : `${path}.${index}`,
              ),
            )
          : [path];
  const access = "CardReaderConfiguration.IPAccessConfiguration";
  // The version is not a setting, and choosing a door sets the rest.
  expect(settings(data.configuration, "")).toEqual([
    "Version",
    `${access}.IPProtocol`,
    ...[
      "Name",
      "Id",
      "Address",
      "AccessControllerToken",
      "SourceToken",
      "TargetToken",
      "AccessPointToken",
    ].map((name) => `${access}.RequestAccessConfiguration.${name}`),
    "CardReaderConfiguration.CompatibilityConfiguration.CompatibilityConfigs.@ByteReversal.Name",
  ]);
});

test("a device without a part has no fields for it, and documented values", () => {
  const bare: JsonObject = { capabilities: {}, configuration: {} };
  const shown = INTERCOM.groups
    .filter((group) => group.shown?.(bare) ?? true)
    .map((group) => group.id);
  expect(shown).not.toContain("cards");
  expect(shown).not.toContain("readers");
  // Without a list of protocols nothing is known to be missing.
  expect(shown).toContain("access");
  const only = (protocol: string): JsonObject => ({
    capabilities: { AccesscontrolIntegrationProtocols: [protocol] },
    configuration: {},
  });
  const paths = (from: JsonObject) =>
    shownFields(block("wiring"), from).map((field) => field.path);
  expect(paths(only("OSDP"))).toEqual([
    "CardReaderConfiguration.Protocol",
    "CardReaderConfiguration.OSDPConfiguration.OSDPAddress",
  ]);
  const choices = (path: string, from: JsonObject) => {
    const field = blocks
      .flatMap((item) => shownFields(item, from))
      .find(
        (item): item is ServiceField & { kind: "choice" } =>
          item.path === path && item.kind === "choice",
      )!;
    return field.choices(from).map((choice) => choice.label);
  };
  expect(choices("CallButtonIdleBehavior", bare)).toEqual([
    "Automatic",
    "Off",
    "On",
  ]);
  expect(choices("DefaultContactSorting", data)).toEqual([
    "First name",
    "Last name",
  ]);
  const newer = { capabilities: { SupportedDefaultContactSorting: ["ByAge"] } };
  expect(choices("DefaultContactSorting", newer)).toEqual(["ByAge"]);
});
