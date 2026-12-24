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

/** The text with its first letter in upper case, to start a line or a value. */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
