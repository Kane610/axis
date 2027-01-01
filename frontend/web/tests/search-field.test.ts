import { expect, test } from "vitest";
import { matchesSearch } from "../src/components/search-field";

test("a search matches part of any text, whatever its case", () => {
  expect(matchesSearch("LIGHT", "Siren and light", "siren-and-light")).toBe(
    true,
  );
  expect(matchesSearch(" and-l ", "Siren and light", "siren-and-light")).toBe(
    true,
  );
  expect(matchesSearch("param", "Siren and light", "siren-and-light")).toBe(
    false,
  );
});

test("an empty search keeps every item, and a missing text never matches", () => {
  expect(matchesSearch("")).toBe(true);
  expect(matchesSearch("  ", undefined, null, false)).toBe(true);
  expect(matchesSearch("null", undefined, null, false)).toBe(false);
});
