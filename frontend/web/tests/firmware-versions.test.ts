import { expect, test } from "vitest";
import { newerFirst, releaseTrack } from "../src/features/firmware-versions";

test("orders versions newest first, numerically, with unorderable ones last", () => {
  expect(
    [
      "12.4.59",
      "12.11.187",
      "beta",
      "12.9.57",
      "",
      "10.12.363.1",
      "12.7.53",
      "alpha",
    ].sort(newerFirst),
  ).toEqual([
    "12.11.187",
    "12.9.57",
    "12.7.53",
    "12.4.59",
    "10.12.363.1",
    "",
    "alpha",
    "beta",
  ]);
  expect(newerFirst("1.0", "1.0.0")).toBe(0);
});

test("groups versions by major and minor number", () => {
  expect(releaseTrack("10.12.363.1")).toBe("10.12");
  expect(releaseTrack("11.11.245")).toBe("11.11");
  expect(releaseTrack("9")).toBe("9");
});
