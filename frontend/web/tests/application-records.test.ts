import { expect, test, vi } from "vitest";
import { ApplicationRecords } from "../src/features/application-records";

test("the overview turns fresh when every part is read", () => {
  const changed = vi.fn();
  const records = new ApplicationRecords(changed);
  expect(records.status("A")).toBe("none");
  records.begin("A");
  expect(records.status("A")).toBe("fetching");
  for (const part of ["support", "list", "policy"] as const)
    records.setPart("A", part, "fresh", true);
  expect(records.status("A")).toBe("fetching");
  records.setPart("A", "updates", "fresh");
  expect(records.status("A")).toBe("fresh");
  expect(records.get("A")?.refresh?.refreshedAt).not.toBeNull();
  records.stale("A");
  expect(records.status("A")).toBe("cached");
  expect(changed).toHaveBeenCalled();
});

test("a failed part shows the overview as failed, with or without data", () => {
  const records = new ApplicationRecords(vi.fn());
  records.begin("A");
  for (const part of ["support", "list", "policy"] as const)
    records.setPart("A", part, "fresh", true);
  records.setPart("A", "updates", "failed");
  expect(records.status("A")).toBe("error");
  records.begin("B");
  records.setPart("B", "support", "failed");
  records.stop("B");
  expect(records.status("B")).toBe("error");
});

test("an unsupported device is fresh once support is read", () => {
  const records = new ApplicationRecords(vi.fn());
  records.begin("A");
  records.record("A").supported = false;
  records.setPart("A", "support", "fresh", true);
  records.stop("A");
  expect(records.get("A")?.refresh?.parts.list).toBe("stale");
  expect(records.status("A")).toBe("fresh");
});

test("saved data is shown as stale until the device is read", () => {
  const records = new ApplicationRecords(vi.fn());
  records.hydrate(
    "A",
    { policy: { data: true, refreshed_at: 100 } } as never,
    false,
  );
  expect(records.record("A").policy).toBe(true);
  expect(records.record("A").policyStale).toBe(true);
  expect(records.status("A")).toBe("cached");
  expect(records.get("A")?.refresh?.refreshedAt).toBe(100);
});
