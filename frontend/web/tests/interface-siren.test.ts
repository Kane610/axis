import { expect, test } from "vitest";
import { sirenAndLight, sirenStart } from "../src/features/interface-siren";

test("the siren result lists patterns at the device's power, profiles and operations", () => {
  expect(
    sirenAndLight({
      capabilities: {
        poe_class: "3",
        patterns: {
          siren: [
            {
              name: "Siren: Evac",
              intensity: {
                "3": { default: 1, possible: [1, 2, "x"] },
                "4": { default: 2, possible: [1, 2, 3] },
              },
              priority: { default: 3, possible: [1, 2, 3] },
            },
            { name: "Off", intensity: {}, priority: null },
            { intensity: {} },
          ],
          light: [{ name: "Rotate" }],
        },
      },
      profiles: {
        Alarm: { description: "Loud", signals: { siren: {}, light: {} } },
        Bare: {},
        Broken: "x",
      },
      status: [
        {
          function: "siren",
          id: 1,
          duration_left: 12,
          profile: null,
          signal: { pattern: "Siren: Evac", intensity: 2, priority: null },
        },
        { function: "light", id: "a", signal: { pattern: "Rotate" } },
        { function: "siren", signal: { pattern: "No ID" } },
        "x",
      ],
    }),
  ).toEqual({
    patterns: [
      {
        name: "Siren: Evac",
        intensities: [1, 2],
        defaultIntensity: 1,
        priorities: [1, 2, 3],
        defaultPriority: 3,
      },
      {
        name: "Off",
        intensities: [],
        defaultIntensity: null,
        priorities: [],
        defaultPriority: null,
      },
    ],
    profiles: [
      { name: "Alarm", description: "Loud", functions: ["siren", "light"] },
      { name: "Bare", description: "", functions: [] },
    ],
    status: [
      {
        function: "siren",
        id: 1,
        pattern: "Siren: Evac",
        intensity: 2,
        priority: null,
        durationLeft: 12,
        profile: null,
      },
      {
        function: "light",
        id: "a",
        pattern: "Rotate",
        intensity: null,
        priority: null,
        durationLeft: null,
        profile: null,
      },
    ],
  });
});

test.each([null, [], { capabilities: {}, profiles: {} }, { status: [] }])(
  "an unexpected siren result is shown as JSON",
  (value) => expect(sirenAndLight(value)).toBeNull(),
);

test("a device without patterns or power class still lists its profiles", () => {
  expect(sirenAndLight({ capabilities: {}, profiles: {}, status: [] })).toEqual(
    { patterns: [], profiles: [], status: [] },
  );
});

test("the start request leaves empty settings to the device", () => {
  expect(
    sirenStart({
      pattern: "Siren: Evac",
      intensity: "",
      duration: "",
      priority: "",
    }),
  ).toEqual({ pattern: "Siren: Evac" });
  expect(
    sirenStart({ pattern: "A", intensity: "2", duration: "0", priority: "1" }),
  ).toEqual({ pattern: "A", intensity: 2, duration: 0, priority: 1 });
  expect(
    sirenStart({ pattern: "A", intensity: "", duration: "-1", priority: "" }),
  ).toContain("whole seconds");
});
