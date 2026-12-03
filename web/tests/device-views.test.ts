import { expect, test, vi } from "vitest";

import { DeviceViews } from "../src/controllers/device-views";
import type { CachedDeviceViews, Device } from "../src/data/devices";

const device: Device = {
  alias: "",
  discovery: null,
  host: "camera",
  is_companion: false,
  model: "camera",
  port: 80,
  serial: "A",
  verify_ssl: true,
  web_proto: "http",
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => (resolve = done));
  return { promise, resolve };
}

test("keeps live empty data when saved data arrives later", () => {
  const store = new DeviceViews(vi.fn());
  store.setData("A", { apis: [] });
  store.setRefresh("A", "APIs", {
    refreshedAt: 20,
    stale: false,
    error: "",
  });
  store.hydrate(device, {
    apis: {
      refreshed_at: 10,
      data: [{ id: "old", name: "", version: "", status: "", doc_link: "" }],
    },
  });
  expect(store.data("A").apis).toEqual([]);
  expect(store.status("A", "APIs")).toBe("fresh");
  expect(store.refresh("A", "APIs")?.refreshedAt).toBe(20);
});

test("newer reads win and a failed refresh retains the last result", async () => {
  const store = new DeviceViews(vi.fn());
  const first = deferred<string>();
  const second = deferred<string>();
  const apply = (value: string) =>
    store.setData("A", {
      interfaceResults: new Map([["Light", value]]),
    });
  const old = store.read(
    "A",
    "interface:Light",
    () => first.promise,
    apply,
    () => true,
  );
  const current = store.read(
    "A",
    "interface:Light",
    () => second.promise,
    apply,
    () => true,
  );
  expect(store.resultStatus("A", "Light")).toBe("fetching");
  second.resolve("new");
  await current;
  first.resolve("old");
  await old;
  expect(store.data("A").interfaceResults?.get("Light")).toBe("new");
  expect(store.resultStatus("A", "Light")).toBe("fresh");
  const refreshedAt = store.resultRefresh("A", "Light")?.refreshedAt;
  await store.read(
    "A",
    "interface:Light",
    () => Promise.reject(new Error("offline")),
    apply,
    () => true,
  );
  expect(store.data("A").interfaceResults?.get("Light")).toBe("new");
  expect(store.resultStatus("A", "Light")).toBe("cached");
  expect(store.resultRefresh("A", "Light")).toMatchObject({
    error: "offline",
    refreshedAt,
  });
});

test("invalidation rejects old reads and cache hydration without losing visible content", async () => {
  const store = new DeviceViews(vi.fn());
  const saved = deferred<{ views: CachedDeviceViews }>();
  const read = deferred<string>();
  store.setData("A", { interfaceResults: new Map([["Light", "visible"]]) });
  const loading = store.loadCache(
    "A",
    () => saved.promise,
    (views) => store.hydrate(device, views),
    () => true,
  );
  const reading = store.read(
    "A",
    "interface:Light",
    () => read.promise,
    (value) =>
      store.setData("A", { interfaceResults: new Map([["Light", value]]) }),
    () => true,
  );
  store.invalidateCache("A");
  store.markStale("A");
  read.resolve("obsolete");
  saved.resolve({ views: { apis: { data: [], refreshed_at: 1 } } });
  await Promise.all([loading, reading]);
  expect(store.data("A").interfaceResults?.get("Light")).toBe("visible");
  expect(store.data("A").apis).toBeUndefined();
  expect(store.resultStatus("A", "Light")).toBe("cached");
});

test("a removed interface cannot be restored by its outstanding read", async () => {
  const store = new DeviceViews(vi.fn());
  const result = deferred<string>();
  const reading = store.read(
    "A",
    "interface:Light",
    () => result.promise,
    (value) =>
      store.setData("A", { interfaceResults: new Map([["Light", value]]) }),
    () => true,
  );
  store.retainResults("A", new Set());
  result.resolve("obsolete");
  await reading;
  expect(store.resultStatus("A", "Light")).toBe("unavailable");
  expect(store.data("A").interfaceResults?.has("Light")).not.toBe(true);
});

test("invalidation discards withheld snapshots before identity is rechecked", () => {
  const store = new DeviceViews(vi.fn());
  store.setData("A", { apis: [] });
  store.dismiss("A", true);
  store.markStale("A");
  store.restoreCapabilities("A");
  expect(store.data("A").apis).toBeUndefined();
  expect(store.status("A", "APIs")).toBe("unavailable");
});

test("cache load warnings from an invalidated request cannot replace newer warnings", async () => {
  const store = new DeviceViews(vi.fn());
  const old = deferred<{ views: CachedDeviceViews }>();
  let oldWarning: (message: string) => void = () => {};
  const first = store.loadCache(
    "A",
    (warning) => {
      oldWarning = warning;
      return old.promise;
    },
    () => {},
    () => true,
  );
  store.invalidateCache("A");
  await store.loadCache(
    "A",
    async (warning) => {
      warning("new warning");
      return { views: {} };
    },
    () => {},
    () => true,
  );
  oldWarning("obsolete warning");
  old.resolve({ views: {} });
  await first;
  expect(store.warnings("A", "Health")).toEqual(["new warning"]);
});
