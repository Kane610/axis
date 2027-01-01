/** Shared wording and formatting, so the same fact reads the same everywhere. */
import type { AcapPackage } from "./data/devices";

/**
 * A moment in the reader's local time, from an ISO string or milliseconds. A
 * value that is not a moment is returned as it is; a missing one is "".
 */
export function formatMoment(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined || value === "") return "";
  const moment = new Date(value);
  return Number.isNaN(moment.getTime())
    ? String(value)
    : moment.toLocaleString();
}

/** The facts of a supporting line, leaving out the ones that are missing. */
export function joinFacts(
  ...facts: (string | false | null | undefined)[]
): string {
  return facts.filter(Boolean).join(" · ");
}

/** What the server could tell about an ACAP package's signature. */
export function signatureLabel(signature: AcapPackage["signature"]): string {
  return signature === "present_unverified"
    ? "present, not verified"
    : signature === "not_detected"
      ? "not detected"
      : "unknown";
}

/**
 * A name for a file that says what it is about and when it was made, in the
 * reader's local time, such as "front-door-events-2026-12-24T22-54-10.json".
 */
export function fileName(
  about: string[],
  extension: string,
  made = new Date(),
): string {
  const words = about.join(" ").toLowerCase();
  const pad = (value: number) => String(value).padStart(2, "0");
  const day = [made.getFullYear(), made.getMonth() + 1, made.getDate()];
  const time = [made.getHours(), made.getMinutes(), made.getSeconds()];
  return `${[
    ...(words.match(/[\p{L}\p{M}\p{N}]+/gu) ?? []),
    `${day.map(pad).join("-")}T${time.map(pad).join("-")}`,
  ].join("-")}.${extension}`;
}

/** The text with its first letter in upper case, to start a line or a value. */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
