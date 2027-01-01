/**
 * Starts and stops a device's sirens, lights and profiles from the Siren and
 * light interface details, and reads that interface's result into the lists
 * the dialog shows.
 */
import {
  startSirenAndLight,
  stopSirenAndLight,
  type SirenStart,
  type SirenStop,
} from "../data/devices";
import type { InterfaceContext, InterfacesState } from "./interface-state";

export const SIREN_INTERFACE = "siren_and_light";

/** The start form; an empty field leaves the setting to the device. */
export type SirenDraft = {
  pattern: string;
  intensity: string;
  duration: string;
  priority: string;
};

export type SirenPattern = {
  name: string;
  intensities: number[];
  defaultIntensity: number | null;
  priorities: number[];
  defaultPriority: number | null;
};

export type SirenProfile = {
  name: string;
  description: string;
  functions: string[];
};

export type SirenOperation = {
  function: string;
  id: number | string;
  pattern: string;
  intensity: number | null;
  priority: number | null;
  durationLeft: number | null;
  profile: string | null;
};

export type SirenAndLight = {
  patterns: SirenPattern[];
  profiles: SirenProfile[];
  status: SirenOperation[];
};

export const EMPTY_SIREN_DRAFT: SirenDraft = {
  pattern: "",
  intensity: "",
  duration: "",
  priority: "",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const number = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

const numbers = (value: unknown): number[] =>
  Array.isArray(value)
    ? value.filter((item): item is number => number(item) !== null)
    : [];

/** The allowed values and default of a setting, such as a priority. */
function choice(value: unknown): {
  possible: number[];
  default: number | null;
} {
  return isRecord(value)
    ? { possible: numbers(value.possible), default: number(value.default) }
    : { possible: [], default: null };
}

/**
 * Read the interface result: the siren's patterns with the intensities the
 * device's power class allows, the profiles, and what is running. Returns
 * null for any other shape, so the dialog shows it as JSON.
 */
export function sirenAndLight(value: unknown): SirenAndLight | null {
  if (
    !isRecord(value) ||
    !isRecord(value.capabilities) ||
    !isRecord(value.profiles) ||
    !Array.isArray(value.status)
  )
    return null;
  const { capabilities } = value;
  const poeClass = String(capabilities.poe_class ?? "");
  const functions = isRecord(capabilities.patterns)
    ? capabilities.patterns
    : {};
  const patterns = (Array.isArray(functions.siren) ? functions.siren : [])
    .filter(isRecord)
    .filter((item) => typeof item.name === "string")
    .map((item) => {
      const levels = isRecord(item.intensity)
        ? choice(item.intensity[poeClass])
        : choice(null);
      const priority = choice(item.priority);
      return {
        name: item.name as string,
        intensities: levels.possible,
        defaultIntensity: levels.default,
        priorities: priority.possible,
        defaultPriority: priority.default,
      };
    });
  const profiles = Object.entries(value.profiles)
    .filter(([, item]) => isRecord(item))
    .map(([name, item]) => {
      const profile = item as Record<string, unknown>;
      return {
        name,
        description:
          typeof profile.description === "string" ? profile.description : "",
        functions: isRecord(profile.signals)
          ? Object.keys(profile.signals)
          : [],
      };
    });
  const status = value.status.filter(isRecord).flatMap((item) => {
    const signal = isRecord(item.signal) ? item.signal : {};
    if (
      typeof item.function !== "string" ||
      (typeof item.id !== "number" && typeof item.id !== "string") ||
      typeof signal.pattern !== "string"
    )
      return [];
    return [
      {
        function: item.function,
        id: item.id,
        pattern: signal.pattern,
        intensity: number(signal.intensity),
        priority: number(signal.priority),
        durationLeft: number(item.duration_left),
        profile: typeof item.profile === "string" ? item.profile : null,
      },
    ];
  });
  return { patterns, profiles, status };
}

/** The start request for a draft, or an error message to show instead. */
export function sirenStart(draft: SirenDraft): SirenStart | string {
  if (!draft.pattern) return "Choose a pattern.";
  if (draft.duration.trim() && !/^\d+$/.test(draft.duration.trim()))
    return "Enter the duration as whole seconds, or leave it empty.";
  return {
    pattern: draft.pattern,
    ...(draft.intensity ? { intensity: Number(draft.intensity) } : {}),
    ...(draft.duration.trim()
      ? { duration: Number(draft.duration.trim()) }
      : {}),
    ...(draft.priority ? { priority: Number(draft.priority) } : {}),
  };
}

export class SirenController {
  constructor(private readonly context: InterfaceContext) {}

  /** Clear the start form and messages; returns the state that resets them. */
  discard(): Partial<InterfacesState> {
    return {
      sirenDraft: EMPTY_SIREN_DRAFT,
      sirenMessage: "",
      sirenFailed: false,
    };
  }

  change(field: keyof SirenDraft, value: string): void {
    const draft = { ...this.context.state.sirenDraft, [field]: value };
    // Another pattern offers other intensities and priorities.
    if (field === "pattern")
      Object.assign(draft, { intensity: "", priority: "" });
    this.context.update({
      sirenDraft: draft,
      sirenMessage: "",
      sirenFailed: false,
    });
  }

  /** Start the drafted pattern. */
  start = (serial: string): Promise<void> => {
    const start = sirenStart(this.context.state.sirenDraft);
    if (typeof start === "string") {
      this.context.update({ sirenMessage: start, sirenFailed: true });
      return Promise.resolve();
    }
    return this.write(serial, "Started", () =>
      startSirenAndLight(this.context.connection, serial, start),
    );
  };

  startProfile = (serial: string, name: string): Promise<void> =>
    this.write(serial, `Started profile ${name}`, () =>
      startSirenAndLight(this.context.connection, serial, { profile: name }),
    );

  stop = (serial: string, stop: SirenStop, label: string): Promise<void> =>
    this.write(serial, label, () =>
      stopSirenAndLight(this.context.connection, serial, stop),
    );

  /** Send one write, then read the status again whatever the outcome. */
  private async write(
    serial: string,
    done: string,
    send: () => Promise<unknown>,
  ): Promise<void> {
    if (this.context.state.sirenPending) return;
    if (this.context.views.resultStatus(serial, SIREN_INTERFACE) !== "fresh") {
      this.context.update({
        sirenMessage: "Refresh the status before starting or stopping.",
        sirenFailed: true,
      });
      return;
    }
    this.context.update({ sirenPending: true, sirenMessage: "" });
    try {
      await send();
      this.context.update({
        sirenMessage: `${done}.`,
        sirenFailed: false,
      });
    } catch (error) {
      this.context.update({
        sirenMessage: (error as Error).message,
        sirenFailed: true,
      });
    } finally {
      this.context.views.invalidateResult(serial, SIREN_INTERFACE);
      await this.context.read(serial, SIREN_INTERFACE);
      this.context.update({ sirenPending: false });
    }
  }
}
