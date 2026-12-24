import { expect, test } from "vitest";
import {
  capitalize,
  formatMoment,
  joinFacts,
  signatureLabel,
} from "../src/format";

test("a moment is shown in local time, and anything else as it is", () => {
  const iso = "2026-01-02T10:00:00+00:00";
  const local = new Date(iso).toLocaleString();
  expect(formatMoment(iso)).toBe(local);
  expect(formatMoment(Date.parse(iso))).toBe(local);
  expect(formatMoment("now")).toBe("now");
  expect(formatMoment("")).toBe("");
  expect(formatMoment(null)).toBe("");
  expect(formatMoment(undefined)).toBe("");
});

test("facts on one line leave out what is missing", () => {
  expect(joinFacts("Running", "Version 2.0")).toBe("Running · Version 2.0");
  expect(joinFacts("Interface", "", null, undefined, false)).toBe("Interface");
  expect(joinFacts()).toBe("");
});

test("a signature reads the same everywhere", () => {
  expect(signatureLabel("present_unverified")).toBe("present, not verified");
  expect(signatureLabel("not_detected")).toBe("not detected");
  expect(signatureLabel("unknown")).toBe("unknown");
  expect(capitalize("not detected")).toBe("Not detected");
  expect(capitalize("")).toBe("");
});
