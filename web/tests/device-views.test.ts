import { expect, test, vi } from "vitest";

import {
  DeviceViews,
  type DeviceViewData,
  type StatusView,
} from "../src/controllers/device-views";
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
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

const views: { view: StatusView; data: DeviceViewData }[] = [
  {
    view: "Health",
    data: {
      health: {
        firmware_version: "1",
        model: "camera",
        observed_at: "now",
        product: "Camera",
        serial: "A",
        target: device,
      },
    },
  },
  { view: "APIs", data: { apis: [] } },
  { view: "Interfaces", data: { interfaces: [] } },
];

test.each(views)(
  "$view reads retain errors, cached data, and timestamps until a successful retry",
  async ({ view, data }) => {
    const store = new DeviceViews(vi.fn());
    const apply = (value: DeviceViewData) => store.setData("A", value);
    const read = (load: () => Promise<DeviceViewData>) =>
      store.read("A", `view:${view}`, load, apply, () => true);

    await read(() => Promise.reject(new Error("Unavailable")));
    expect(store.status("A", view)).toBe("unavailable");
    expect(store.refresh("A", view)).toMatchObject({
      error: "Unavailable",
      refreshedAt: null,
    });

    const retry = deferred<DeviceViewData>();
    const retrying = read(() => retry.promise);
    expect(store.status("A", view)).toBe("fetching");
    expect(store.refresh("A", view)?.error).toBe("Unavailable");
    retry.resolve(data);
    await retrying;
    expect(store.status("A", view)).toBe("fresh");
    expect(store.refresh("A", view)?.error).toBe("");
    const refreshedAt = store.refresh("A", view)?.refreshedAt;
    expect(refreshedAt).toEqual(expect.any(Number));

    const refresh = deferred<DeviceViewData>();
    const refreshing = read(() => refresh.promise);
    expect(store.status("A", view)).toBe("fetching");
    expect(store.data("A")).toEqual(data);
    refresh.reject(new Error("Refresh failed"));
    await refreshing;
    expect(store.status("A", view)).toBe("cached");
    expect(store.data("A")).toEqual(data);
    expect(store.refresh("A", view)).toMatchObject({
      error: "Refresh failed",
      refreshedAt,
    });

    await read(() => Promise.resolve(data));
    expect(store.status("A", view)).toBe("fresh");
    expect(store.refresh("A", view)?.error).toBe("");
  },
);

for (const outcome of ["success", "error"]) {
  for (const arrival of ["before", "after"]) {
    test.each(views)(
      `$view ignores obsolete ${outcome} arriving ${arrival} the current result`,
      async ({ view, data }) => {
        const store = new DeviceViews(vi.fn());
        const old = deferred<DeviceViewData>();
        const current = deferred<DeviceViewData>();
        const apply = vi.fn((value: DeviceViewData) =>
          store.setData("A", value),
        );
        const read = (load: () => Promise<DeviceViewData>) =>
          store.read("A", `view:${view}`, load, apply, () => true);
        const older = read(() => old.promise);
        const newer = read(() => current.promise);

        if (arrival === "after") {
          current.resolve(data);
          await newer;
        }
        const refresh = store.refresh("A", view);
        const snapshot = refresh ? { ...refresh } : undefined;
        if (outcome === "success") old.resolve(data);
        else old.reject(new Error("Obsolete error"));
        await older;
        expect(store.refresh("A", view)).toEqual(snapshot);

        if (arrival === "before") {
          expect(store.status("A", view)).toBe("fetching");
          expect(apply).not.toHaveBeenCalled();
          current.resolve(data);
          await newer;
        }
        expect(apply).toHaveBeenCalledExactlyOnceWith(data);
        expect(store.data("A")).toEqual(data);
        expect(store.status("A", view)).toBe("fresh");
        expect(store.refresh("A", view)?.error).toBe("");
      },
    );
  }

  test.each(views)(
    `$view cannot restore dismissed data with an outstanding ${outcome}`,
    async ({ view, data }) => {
      const store = new DeviceViews(vi.fn());
      const result = deferred<DeviceViewData>();
      const apply = vi.fn((value: DeviceViewData) => store.setData("A", value));
      const reading = store.read(
        "A",
        `view:${view}`,
        () => result.promise,
        apply,
        () => true,
      );
      store.dismiss("A", false);
      if (outcome === "success") result.resolve(data);
      else result.reject(new Error("Obsolete error"));
      await reading;
      expect(apply).not.toHaveBeenCalled();
      expect(store.status("A", view)).toBe("unavailable");
      expect(store.refresh("A", view)).toBeUndefined();
      expect(store.data("A")).toEqual({});
    },
  );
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

test.each(views.filter(({ view }) => view !== "Health"))(
  "$view capability snapshots retain cached data, errors, and timestamps across dismissal",
  async ({ view, data }) => {
    const store = new DeviceViews(vi.fn());
    const read = (load: () => Promise<DeviceViewData>) =>
      store.read(
        "A",
        `view:${view}`,
        load,
        (value) => store.setData("A", value),
        () => true,
      );
    await read(() => Promise.resolve(data));
    await read(() => Promise.reject(new Error("Refresh failed")));
    const snapshot = { ...store.refresh("A", view) };

    store.dismiss("A", true);
    expect(store.data("A")).toEqual({});
    expect(store.status("A", view)).toBe("unavailable");
    store.restoreCapabilities("A");
    expect(store.data("A")).toEqual(data);
    expect(store.status("A", view)).toBe("cached");
    expect(store.refresh("A", view)).toEqual(snapshot);
  },
);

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
