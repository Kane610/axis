/**
 * Starts, stops and configures a device's sirens and lights through the Siren
 * and light configuration API (a Device Configuration API), and reads that
 * interface's result into the lists its dialog shows.
 */
import {
  changeSirenConfig,
  type SirenConfigAction,
  type SirenConfigResult,
} from "../data/devices";
import type { InterfaceContext, InterfacesState } from "./interface-state";

export const SIREN_CONFIG_INTERFACE = "device_configuration.siren_and_light";

/** The start form; an empty setting uses the pattern's default. */
export type SirenConfigDraft = {
  function: string;
  pattern: string;
  intensity: string;
  priority: string;
  duration: string;
};

export type SirenConfigPattern = {
  name: string;
  intensities: number[];
  defaultIntensity: number | null;
  priorities: number[];
  defaultPriority: number | null;
};

export type SirenConfigTask = {
  id: string;
  pattern: string;
  beamShape: string | null;
  intensity: number | null;
  priority: number | null;
  durationLeft: number | null;
  profile: string | null;
};

export type SirenConfigFunction = {
  name: string;
  functionClass: string;
  /** Limited power allows fewer intensities; the lists already follow it. */
  limitedPower: boolean;
  healthCheck: boolean;
  beamShape: { current: string | null; shapes: string[] } | null;
  patterns: SirenConfigPattern[];
  tasks: SirenConfigTask[];
};

export type SirenConfigProfile = {
  name: string;
  description: string;
  functions: SirenConfigProfileFunction[];
  resumeOnStartup: boolean;
};

/** What a profile starts on one function; null settings use the defaults. */
export type SirenConfigProfileFunction = {
  function: string;
  pattern: string;
  intensity: number | null;
  priority: number | null;
  beamShape: string | null;
};

/** The new-profile form. */
export type SirenConfigProfileDraft = {
  name: string;
  description: string;
  resumeOnStartup: boolean;
};

/** The form that adds a function to ``profile``; "" when it is closed. */
export type SirenConfigFunctionDraft = {
  profile: string;
  function: string;
  pattern: string;
  intensity: string;
  priority: string;
};

export const EMPTY_SIREN_CONFIG_PROFILE_DRAFT: SirenConfigProfileDraft = {
  name: "",
  description: "",
  resumeOnStartup: false,
};

export const EMPTY_SIREN_CONFIG_FUNCTION_DRAFT: SirenConfigFunctionDraft = {
  profile: "",
  function: "",
  pattern: "",
  intensity: "",
  priority: "",
};

export type SirenConfiguration = {
  functions: SirenConfigFunction[];
  profiles: SirenConfigProfile[];
  maintenance: { supported: boolean; running: boolean };
};

/**
 * A setting being changed in one of the lists, such as a running task's
 * intensity; ``key`` names which, and Change sends ``value``.
 */
export type SirenConfigSetting = { key: string; value: string };

export const EMPTY_SIREN_CONFIG_DRAFT: SirenConfigDraft = {
  function: "",
  pattern: "",
  intensity: "",
  priority: "",
  duration: "",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const number = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

const numbers = (value: unknown): number[] =>
  Array.isArray(value)
    ? value.filter((item): item is number => number(item) !== null)
    : [];

const text = (value: unknown): string | null =>
  typeof value === "string" ? value : null;

const records = (value: unknown): Record<string, unknown>[] =>
  isRecord(value) ? Object.values(value).filter(isRecord) : [];

function pattern(
  item: Record<string, unknown>,
  limited: boolean,
): SirenConfigPattern {
  const useLimited = limited && Array.isArray(item.intensities_limited);
  return {
    name: item.name as string,
    intensities: numbers(
      useLimited ? item.intensities_limited : item.intensities,
    ),
    defaultIntensity: number(
      useLimited ? item.default_intensity_limited : item.default_intensity,
    ),
    priorities: numbers(item.priorities),
    defaultPriority: number(item.default_priority),
  };
}

function task(item: Record<string, unknown>): SirenConfigTask[] {
  const id = text(item.id);
  const name = text(item.pattern);
  if (id === null || name === null) return [];
  return [
    {
      id,
      pattern: name,
      beamShape: text(item.beam_shape),
      intensity: number(item.intensity),
      priority: number(item.priority),
      durationLeft: number(item.duration_left),
      profile: text(item.profile),
    },
  ];
}

/**
 * Read the interface result: each function with its patterns (at the
 * function's current power) and running tasks, the profiles, and maintenance
 * mode. Returns null for any other shape, so the dialog shows it as JSON.
 */
export function sirenConfiguration(value: unknown): SirenConfiguration | null {
  const item = isRecord(value) ? value["0"] : null;
  if (!isRecord(item) || !isRecord(item.functions) || !isRecord(item.profiles))
    return null;
  const functions = records(item.functions)
    .filter((entry) => typeof entry.name === "string")
    .map((entry) => {
      const limitedPower = ![undefined, null, "FULL"].includes(
        entry.power_mode as string,
      );
      const shape = isRecord(entry.beam_shape) ? entry.beam_shape : null;
      return {
        name: entry.name as string,
        functionClass: text(entry.function_class) ?? "",
        limitedPower,
        healthCheck: entry.health_check_supported === true,
        beamShape: shape
          ? {
              current: text(shape.default),
              shapes: Array.isArray(shape.shapes)
                ? shape.shapes.filter(
                    (name): name is string => typeof name === "string",
                  )
                : [],
            }
          : null,
        patterns: records(entry.patterns)
          .filter((candidate) => typeof candidate.name === "string")
          .map((candidate) => pattern(candidate, limitedPower)),
        tasks: records(entry.tasks).flatMap(task),
      };
    });
  const profiles = records(item.profiles)
    .filter((entry) => typeof entry.name === "string")
    .map((entry) => ({
      name: entry.name as string,
      description: text(entry.description) ?? "",
      functions: Object.entries(
        isRecord(entry.functions) ? entry.functions : {},
      ).map(([name, used]) => {
        const entry = isRecord(used) ? used : {};
        return {
          function: name,
          pattern: text(entry.pattern) ?? "",
          intensity: number(entry.intensity),
          priority: number(entry.priority),
          beamShape: text(entry.beam_shape_override),
        };
      }),
      resumeOnStartup: entry.resume_on_startup === true,
    }));
  const maintenance = isRecord(item.maintenance_mode)
    ? item.maintenance_mode
    : {};
  return {
    functions,
    profiles,
    maintenance: {
      supported: maintenance.supported === true,
      running: maintenance.running === true,
    },
  };
}

/** The start for a draft, or an error message to show instead. */
export function sirenConfigStart(
  draft: SirenConfigDraft,
): SirenConfigAction | string {
  if (!draft.function || !draft.pattern)
    return "Choose a function and pattern.";
  const seconds = draft.duration.trim();
  if (seconds && !/^[1-9]\d*$/.test(seconds))
    return "Enter the duration as whole seconds, or leave it empty.";
  const settings = {
    ...(draft.intensity ? { intensity: Number(draft.intensity) } : {}),
    ...(draft.priority ? { priority: Number(draft.priority) } : {}),
    ...(seconds
      ? { duration: { unit: "SECONDS" as const, value: Number(seconds) } }
      : {}),
  };
  return {
    action: "start-pattern",
    function: draft.function,
    pattern: draft.pattern,
    ...(Object.keys(settings).length ? { settings } : {}),
  };
}

/** The new profile for a draft, or an error message to show instead. */
export function sirenConfigProfile(
  draft: SirenConfigProfileDraft,
): SirenConfigAction | string {
  const name = draft.name.trim();
  if (!name) return "Enter a profile name.";
  const description = draft.description.trim();
  return {
    action: "add-profile",
    profile: name,
    ...(description ? { description } : {}),
    resume_on_startup: draft.resumeOnStartup,
  };
}

/** The function to add to a profile, or an error message to show instead. */
export function sirenConfigProfileFunction(
  draft: SirenConfigFunctionDraft,
): SirenConfigAction | string {
  if (!draft.function || !draft.pattern)
    return "Choose a function and pattern.";
  const settings = {
    ...(draft.intensity ? { intensity: Number(draft.intensity) } : {}),
    ...(draft.priority ? { priority: Number(draft.priority) } : {}),
  };
  return {
    action: "add-profile-function",
    profile: draft.profile,
    function: draft.function,
    pattern: draft.pattern,
    ...(Object.keys(settings).length ? { settings } : {}),
  };
}

/** What to tell the user after a change succeeded. */
function outcome(done: string, result: SirenConfigResult): string {
  if (isRecord(result) && "healthy" in result)
    return result.healthy
      ? `${done}: healthy.`
      : `${done}: the function reports a problem.`;
  return `${done}.`;
}

export class SirenConfigController {
  constructor(private readonly context: InterfaceContext) {}

  /** Clear the start form and messages; returns the state that resets them. */
  discard(): Partial<InterfacesState> {
    return {
      sirenConfigDraft: EMPTY_SIREN_CONFIG_DRAFT,
      sirenConfigSetting: null,
      sirenConfigProfileDraft: EMPTY_SIREN_CONFIG_PROFILE_DRAFT,
      sirenConfigFunctionDraft: EMPTY_SIREN_CONFIG_FUNCTION_DRAFT,
      sirenConfigRemoving: null,
      sirenConfigMessage: "",
      sirenConfigFailed: false,
    };
  }

  change(field: keyof SirenConfigDraft, value: string): void {
    const draft = { ...this.context.state.sirenConfigDraft, [field]: value };
    // Another function offers other patterns, and another pattern other levels.
    if (field === "function") Object.assign(draft, { pattern: "" });
    if (field === "function" || field === "pattern")
      Object.assign(draft, { intensity: "", priority: "" });
    this.context.update({
      sirenConfigDraft: draft,
      sirenConfigMessage: "",
      sirenConfigFailed: false,
    });
  }

  /** Choose a new value for one setting in the lists; Change sends it. */
  edit(key: string, value: string): void {
    this.context.update({
      sirenConfigSetting: { key, value },
      sirenConfigMessage: "",
      sirenConfigFailed: false,
    });
  }

  /** The chosen value of a setting, or ``current`` when none was chosen. */
  value(key: string, current: string): string {
    const setting = this.context.state.sirenConfigSetting;
    return setting?.key === key ? setting.value : current;
  }

  changeProfile<K extends keyof SirenConfigProfileDraft>(
    field: K,
    value: SirenConfigProfileDraft[K],
  ): void {
    this.context.update({
      sirenConfigProfileDraft: {
        ...this.context.state.sirenConfigProfileDraft,
        [field]: value,
      },
      sirenConfigMessage: "",
      sirenConfigFailed: false,
    });
  }

  /** Add the drafted profile, and clear the form once the device accepts it. */
  addProfile = async (serial: string): Promise<void> => {
    const draft = this.context.state.sirenConfigProfileDraft;
    const change = sirenConfigProfile(draft);
    if (typeof change === "string") {
      this.context.update({
        sirenConfigMessage: change,
        sirenConfigFailed: true,
      });
      return;
    }
    await this.send(serial, change, `Added profile ${draft.name.trim()}`);
    if (!this.context.state.sirenConfigFailed)
      this.context.update({
        sirenConfigProfileDraft: EMPTY_SIREN_CONFIG_PROFILE_DRAFT,
      });
  };

  /** Open the form that adds a function to ``profile``, or close it with "". */
  openFunctionForm(profile: string): void {
    this.context.update({
      sirenConfigFunctionDraft: {
        ...EMPTY_SIREN_CONFIG_FUNCTION_DRAFT,
        profile,
      },
      sirenConfigMessage: "",
      sirenConfigFailed: false,
    });
  }

  changeFunction(
    field: Exclude<keyof SirenConfigFunctionDraft, "profile">,
    value: string,
  ): void {
    const draft = {
      ...this.context.state.sirenConfigFunctionDraft,
      [field]: value,
    };
    if (field === "function") Object.assign(draft, { pattern: "" });
    if (field === "function" || field === "pattern")
      Object.assign(draft, { intensity: "", priority: "" });
    this.context.update({
      sirenConfigFunctionDraft: draft,
      sirenConfigMessage: "",
      sirenConfigFailed: false,
    });
  }

  /** Add the drafted function to its profile, closing the form on success. */
  addProfileFunction = async (serial: string): Promise<void> => {
    const draft = this.context.state.sirenConfigFunctionDraft;
    const change = sirenConfigProfileFunction(draft);
    if (typeof change === "string") {
      this.context.update({
        sirenConfigMessage: change,
        sirenConfigFailed: true,
      });
      return;
    }
    await this.send(
      serial,
      change,
      `Added ${draft.function} to profile ${draft.profile}`,
    );
    // Close the form but keep the message that says what was added.
    if (!this.context.state.sirenConfigFailed)
      this.context.update({
        sirenConfigFunctionDraft: EMPTY_SIREN_CONFIG_FUNCTION_DRAFT,
      });
  };

  /** Ask, inside the profile, before removing what ``key`` names; null cancels. */
  confirmRemove(key: string | null): void {
    this.context.update({
      sirenConfigRemoving: key,
      sirenConfigMessage: "",
      sirenConfigFailed: false,
    });
  }

  /** Start the drafted pattern. */
  start = (serial: string): Promise<void> => {
    const start = sirenConfigStart(this.context.state.sirenConfigDraft);
    if (typeof start === "string") {
      this.context.update({
        sirenConfigMessage: start,
        sirenConfigFailed: true,
      });
      return Promise.resolve();
    }
    return this.send(serial, start, "Started");
  };

  /** Send one change, then read the configuration again whatever the outcome. */
  send = async (
    serial: string,
    change: SirenConfigAction,
    done: string,
  ): Promise<void> => {
    if (this.context.state.sirenConfigPending) return;
    if (
      this.context.views.resultStatus(serial, SIREN_CONFIG_INTERFACE) !==
      "fresh"
    ) {
      this.context.update({
        sirenConfigMessage: "Refresh the configuration before changing it.",
        sirenConfigFailed: true,
      });
      return;
    }
    this.context.update({ sirenConfigPending: true, sirenConfigMessage: "" });
    try {
      const result = await changeSirenConfig(
        this.context.connection,
        serial,
        change,
      );
      this.context.update({
        sirenConfigMessage: outcome(done, result),
        sirenConfigFailed: false,
      });
    } catch (error) {
      this.context.update({
        sirenConfigMessage: (error as Error).message,
        sirenConfigFailed: true,
      });
    } finally {
      this.context.views.invalidateResult(serial, SIREN_CONFIG_INTERFACE);
      await this.context.read(serial, SIREN_CONFIG_INTERFACE);
      // The new read shows the device's values, so any choice is done.
      this.context.update({
        sirenConfigPending: false,
        sirenConfigSetting: null,
        sirenConfigRemoving: null,
      });
    }
  };
}
