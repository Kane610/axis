import { expect, test } from "vitest";
import {
  sirenConfigProfile,
  sirenConfigProfileFunction,
  sirenConfigStart,
  sirenConfiguration,
} from "../src/features/interface-siren-config";

test("the configuration lists functions at their power, tasks, profiles and maintenance mode", () => {
  expect(
    sirenConfiguration({
      0: {
        functions: {
          Light: {
            name: "Light",
            function_class: "LIGHT",
            power_mode: "LIMITED",
            health_check_supported: false,
            beam_shape: { default: "Wide", shapes: ["Wide", "Narrow", 3] },
            patterns: {
              Pulse: {
                name: "Pulse",
                intensities: [1, 2, 3],
                intensities_limited: [1, "x"],
                default_intensity: 3,
                default_intensity_limited: 1,
                priorities: [1, 2],
                default_priority: 2,
              },
              Broken: { intensities: [] },
            },
            tasks: {
              3: {
                id: "3",
                pattern: "Pulse",
                beam_shape: "Narrow",
                intensity: 1,
                duration_left: 20,
                profile: "Alarm",
              },
              4: { id: 4, pattern: "No text ID" },
              5: "x",
            },
          },
          Siren: {
            name: "Siren",
            function_class: "SIREN",
            power_mode: "FULL",
            health_check_supported: true,
            beam_shape: "x",
            patterns: {
              Evac: {
                name: "Evac",
                intensities: [1, 2],
                intensities_limited: [1],
                default_intensity: 2,
              },
            },
            tasks: null,
          },
          Unnamed: {},
        },
        maintenance_mode: { running: true, supported: true },
        profiles: {
          Alarm: {
            name: "Alarm",
            description: "Night",
            functions: {
              Light: {
                pattern: "Pulse",
                intensity: 2,
                priority: 12,
                beam_shape_override: "Narrow",
              },
              Siren: "x",
            },
            resume_on_startup: true,
          },
          Bare: { name: "Bare" },
          Unnamed: {},
        },
      },
    }),
  ).toEqual({
    functions: [
      {
        name: "Light",
        functionClass: "LIGHT",
        limitedPower: true,
        healthCheck: false,
        beamShape: { current: "Wide", shapes: ["Wide", "Narrow"] },
        patterns: [
          {
            name: "Pulse",
            intensities: [1],
            defaultIntensity: 1,
            priorities: [1, 2],
            defaultPriority: 2,
          },
        ],
        tasks: [
          {
            id: "3",
            pattern: "Pulse",
            beamShape: "Narrow",
            intensity: 1,
            priority: null,
            durationLeft: 20,
            profile: "Alarm",
          },
        ],
      },
      {
        name: "Siren",
        functionClass: "SIREN",
        limitedPower: false,
        healthCheck: true,
        beamShape: null,
        patterns: [
          {
            name: "Evac",
            intensities: [1, 2],
            defaultIntensity: 2,
            priorities: [],
            defaultPriority: null,
          },
        ],
        tasks: [],
      },
    ],
    profiles: [
      {
        name: "Alarm",
        description: "Night",
        functions: [
          {
            function: "Light",
            pattern: "Pulse",
            intensity: 2,
            priority: 12,
            beamShape: "Narrow",
          },
          {
            function: "Siren",
            pattern: "",
            intensity: null,
            priority: null,
            beamShape: null,
          },
        ],
        resumeOnStartup: true,
      },
      { name: "Bare", description: "", functions: [], resumeOnStartup: false },
    ],
    maintenance: { supported: true, running: true },
  });
});

test.each([
  null,
  [],
  {},
  { 0: null },
  { 0: { functions: {} } },
  { 0: { profiles: {} } },
])("an unexpected configuration is shown as JSON", (value) =>
  expect(sirenConfiguration(value)).toBeNull(),
);

test("a configuration without maintenance mode or power mode still reads", () => {
  expect(
    sirenConfiguration({
      0: {
        functions: {
          Light: {
            name: "Light",
            beam_shape: { default: null, shapes: null },
          },
        },
        profiles: {},
      },
    }),
  ).toEqual({
    functions: [
      {
        name: "Light",
        functionClass: "",
        limitedPower: false,
        healthCheck: false,
        beamShape: { current: null, shapes: [] },
        patterns: [],
        tasks: [],
      },
    ],
    profiles: [],
    maintenance: { supported: false, running: false },
  });
});

test("the start leaves empty settings to the pattern", () => {
  const draft = {
    function: "Siren",
    pattern: "Evac",
    intensity: "",
    priority: "",
    duration: "",
  };
  expect(sirenConfigStart(draft)).toEqual({
    action: "start-pattern",
    function: "Siren",
    pattern: "Evac",
  });
  expect(
    sirenConfigStart({
      ...draft,
      intensity: "2",
      priority: "1",
      duration: "5",
    }),
  ).toEqual({
    action: "start-pattern",
    function: "Siren",
    pattern: "Evac",
    settings: {
      intensity: 2,
      priority: 1,
      duration: { unit: "SECONDS", value: 5 },
    },
  });
  expect(sirenConfigStart({ ...draft, duration: "-1" })).toContain(
    "whole seconds",
  );
  expect(sirenConfigStart({ ...draft, function: "" })).toContain(
    "Choose a function",
  );
});

test("a new profile needs a name and leaves out an empty description", () => {
  expect(
    sirenConfigProfile({ name: " ", description: "", resumeOnStartup: false }),
  ).toBe("Enter a profile name.");
  expect(
    sirenConfigProfile({
      name: " Night ",
      description: "  ",
      resumeOnStartup: false,
    }),
  ).toEqual({
    action: "add-profile",
    profile: "Night",
    resume_on_startup: false,
  });
  expect(
    sirenConfigProfile({
      name: "Night",
      description: " Quiet hours ",
      resumeOnStartup: true,
    }),
  ).toEqual({
    action: "add-profile",
    profile: "Night",
    description: "Quiet hours",
    resume_on_startup: true,
  });
});

test("a profile function leaves empty settings to the pattern", () => {
  const draft = {
    profile: "Night",
    function: "Light",
    pattern: "Pulse",
    intensity: "",
    priority: "",
  };
  expect(sirenConfigProfileFunction(draft)).toEqual({
    action: "add-profile-function",
    profile: "Night",
    function: "Light",
    pattern: "Pulse",
  });
  expect(
    sirenConfigProfileFunction({ ...draft, intensity: "2", priority: "12" }),
  ).toEqual({
    action: "add-profile-function",
    profile: "Night",
    function: "Light",
    pattern: "Pulse",
    settings: { intensity: 2, priority: 12 },
  });
  expect(sirenConfigProfileFunction({ ...draft, pattern: "" })).toContain(
    "Choose a function",
  );
});
