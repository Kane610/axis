/** What holds for the table of every device service. */
import { expect, test } from "vitest";
import { CALL_SERVICE } from "../src/features/device-call-view";
import { INTERCOM } from "../src/features/device-intercom-view";
import {
  isObject,
  readPath,
  shownFields,
  type JsonObject,
  type ServiceBlock,
  type ServiceDefinition,
} from "../src/features/service-forms";
import callSample from "./fixtures/call_service.json";
import intercomSample from "./fixtures/intercom.json";

type Sample = { reads: string[]; changes: string[]; "device/read": object };

const SERVICES: [string, ServiceDefinition, Sample][] = [
  ["Intercom service", INTERCOM, intercomSample],
  ["Call service", CALL_SERVICE, callSample],
];
const probe = intercomSample["door-probe"];

/** The forms and buttons of a service, also those of things in its lists. */
function parts(definition: ServiceDefinition, data: JsonObject) {
  const blocks = definition.groups.flatMap((group) => group.blocks);
  const lists = [
    ...definition.groups.flatMap((group) => group.lists?.(data) ?? []),
    ...blocks.flatMap((block) => block.offers?.(probe, "") ?? []),
  ];
  const items = lists.flatMap((list) => list.items);
  const forms = [
    ...lists.map((list) => list.add),
    ...items.map((item) => item.form),
  ].filter((form): form is ServiceBlock => form !== undefined);
  return {
    lists,
    blocks: [...blocks, ...forms],
    actions: items.flatMap((item) => item.actions),
  };
}

test.each(SERVICES)(
  "the table of the %s has the methods of the server",
  (_, definition, sample) => {
    const data = sample["device/read"] as JsonObject;
    expect([...definition.reads]).toEqual(sample.reads);
    expect([...definition.changes]).toEqual(sample.changes);
    const { blocks, actions, lists } = parts(definition, data);
    // The JSON forms choose their method, so it is empty.
    const changes = [
      ...blocks.filter((block) => block.changes).map((block) => block.method),
      ...actions.map((action) => action.method),
    ];
    for (const method of changes)
      expect([...sample.changes, ""]).toContain(method);
    for (const block of blocks.filter((item) => !item.changes))
      expect([...sample.reads, ""]).toContain(block.method);
    // Those for several things at once are left to the JSON form.
    const several = /^(Set|Remove).*(Accounts|Events|Triggers|Configurations)$/;
    for (const method of sample.changes.filter((name) => !several.test(name)))
      expect(changes).toContain(method);

    // The ID tells what was pressed, so two parts of a group cannot share one.
    for (const group of definition.groups) {
      const own = parts({ ...definition, groups: [group] }, data);
      const ids = [...own.blocks, ...own.actions].map((part) => part.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    expect(new Set(lists.map((list) => list.id)).size).toBe(lists.length);
    expect(definition.groups.length).toBeLessThan(10);
  },
);

test.each(SERVICES)(
  "the overview of the %s has a value for everything, also without data",
  (_, definition, sample) => {
    for (const data of [sample["device/read"] as JsonObject, {}]) {
      const facts = definition.overview(data);
      expect(facts.length).toBeGreaterThan(0);
      for (const [name, value] of facts) {
        expect(name).not.toBe("");
        expect(String(value)).not.toMatch(/^$|undefined|null|NaN/);
      }
      const shown = definition.groups.filter(
        (group) => group.shown?.(data) ?? true,
      );
      for (const group of shown) {
        for (const [, value] of group.facts?.(data) ?? [])
          expect(String(value)).not.toMatch(/^$|undefined|null/);
        for (const list of group.lists?.(data) ?? [])
          expect(list.empty).not.toBe("");
      }
    }
  },
);

/** The settings that no field is about, by their paths. */
function withoutField(value: unknown, fields: string[], path = ""): string[] {
  if (fields.includes(path)) return [];
  if (isObject(value))
    return Object.entries(value).flatMap(([name, item]) =>
      withoutField(item, fields, path ? `${path}.${name}` : name),
    );
  if (Array.isArray(value))
    return value.flatMap((item, index) =>
      withoutField(
        item,
        fields,
        isObject(item) && item.Name
          ? `${path}.@${String(item.Name)}`
          : `${path}.${index}`,
      ),
    );
  return [path];
}

test("every setting of an intercom has a field", () => {
  const data = intercomSample["device/read"] as JsonObject;
  const access = "CardReaderConfiguration.IPAccessConfiguration";
  const fields = parts(INTERCOM, data)
    .blocks.filter((block) => block.settings && block.id !== "json")
    .flatMap((block) =>
      shownFields(block, data).map((field) =>
        block.method === "ProbeIPAccessConfiguration"
          ? `${access}.${field.path}`
          : field.path,
      ),
    );
  // The version is not a setting, and choosing a door sets the rest.
  expect(withoutField(data.configuration, fields)).toEqual([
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

test("every setting of the Call service has a field", () => {
  const data = callSample["device/read"] as JsonObject;
  const fields = (id: string) =>
    shownFields(
      parts(CALL_SERVICE, data).blocks.find((block) => block.id === id)!,
      data,
    ).map((field) => field.path);
  // An attribute has its name in the path, and the device gives the IDs.
  for (const [id, path, rest] of [
    ["sip", "sip_configuration", ["Attribute.@MaxIncomingCalls.Name"]],
    [
      "SIPAccount:sip_account_0",
      "sip_accounts.0",
      ["Attribute.@MaxCallDuration.Name", "Id"],
    ],
    ["DTMFEvent:dtmf_event_0", "dtmf_events.0", ["Id"]],
    ["DTMFTrigger:dtmf_trigger_0", "dtmf_triggers.0", ["Id"]],
    ["DTMFConfiguration:dtmf_configuration_0", "dtmf_configurations.0", ["Id"]],
    ["vms", "vms_call_configuration", []],
  ] as const) {
    const thing = readPath(data, path);
    expect(isObject(thing)).toBe(true);
    expect(withoutField(thing, fields(id))).toEqual(rest);
  }
});
