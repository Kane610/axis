import { expect, test, vi } from "vitest";
import { AppState } from "../src/controllers/app-state";
import { DeviceViews } from "../src/controllers/device-views";
import type { AxisConnection } from "../src/data/connection";
import type { Device, Health } from "../src/data/devices";
import {
  DeviceViewReadsController,
  type DeviceCapabilities,
} from "../src/features/device-view-reads";

type Call = {
  type: string;
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
};

function controller() {
  const calls: Call[] = [];
  const connection = {
    callWS: (type: string) =>
      new Promise((resolve, reject) => calls.push({ type, resolve, reject })),
  } as unknown as AxisConnection;
  const state = new AppState(vi.fn());
  state.status = "connected";
  const deviceViews = new DeviceViews(vi.fn());
  const capabilities = new Map<string, DeviceCapabilities>();
  const applications = {
    applicationPending: false,
    applicationsOpen: false,
    applicationSupported: true,
    hydrate: vi.fn(),
    forget: vi.fn(),
    invalidateDeviceReadData: vi.fn(),
    ensureApplicationSupport: vi.fn(),
  };
  const reads = new DeviceViewReadsController({
    state,
    connection,
    deviceViews,
    capabilities,
    events: { open: false, close: vi.fn(), show: vi.fn() } as never,
    applications: applications as never,
    interfaces: {
      hide: vi.fn(),
      update: vi.fn(),
      state: { detailsOpen: false, selected: null },
    } as never,
    serverSettings: { loadFirmwareCatalog: vi.fn() } as never,
    devices: () => [{ serial: "A" } as Device],
    root: () => ({ querySelector: () => null }),
    requestUpdate: vi.fn(),
    broadcastCacheMessage: vi.fn(),
  });
  const readsOf = (type: string) => calls.filter((call) => call.type === type);
  return {
    reads,
    calls,
    readsOf,
    state,
    deviceViews,
    capabilities,
    applications,
  };
}

const health = (firmware: string) =>
  ({
    serial: "A",
    product: "Camera",
    model: "M1",
    firmware_version: firmware,
  }) as Health;

const settle = () => new Promise((resolve) => setTimeout(resolve));

test("shows fresh saved data without reading the device", async () => {
  const { reads, readsOf, deviceViews } = controller();
  deviceViews.setData("A", { health: health("11.0") });
  deviceViews.setRefresh("A", "Health", {
    refreshedAt: 1,
    stale: false,
    error: "",
  });
  await reads.show("A", "Health");
  expect(readsOf("device/health")).toHaveLength(0);
});

test("a second open reuses the pending read, and refresh reads again", async () => {
  const { reads, readsOf, state } = controller();
  void reads.show("A", "Health");
  void reads.show("A", "Health");
  await settle();
  expect(readsOf("device/health")).toHaveLength(1);
  expect(state.loading).toBe("view");
  void reads.show("A", "Health", true);
  await settle();
  expect(readsOf("device/health")).toHaveLength(2);
});

test("changed firmware drops what was read for the device", async () => {
  const { reads, readsOf, capabilities, applications } = controller();
  capabilities.set("A", { firmware: "10.0" });
  void reads.show("A", "Health", true);
  await settle();
  readsOf("device/health")[0].resolve(health("11.0"));
  await settle();
  expect(applications.forget).toHaveBeenCalledWith("A");
  expect(capabilities.get("A")).toEqual({ firmware: "11.0" });
});

test("an APIs error that arrives after navigating away stays with the APIs view", async () => {
  const { reads, readsOf, deviceViews } = controller();
  deviceViews.setData("A", { health: health("11.0") });
  deviceViews.setRefresh("A", "Health", {
    refreshedAt: 1,
    stale: false,
    error: "",
  });
  void reads.show("A", "APIs");
  await settle();
  await reads.show("A", "Health");
  readsOf("device/apis")[0].reject(new Error("API read failed"));
  await settle();
  expect(deviceViews.status("A", "APIs")).toBe("unavailable");
  expect(deviceViews.refresh("A", "APIs")?.error).toBe("API read failed");

  await reads.show("A", "APIs");
  expect(readsOf("device/apis")).toHaveLength(1);
  void reads.show("A", "APIs", true);
  await settle();
  readsOf("device/apis")[1].resolve([]);
  await settle();
  expect(deviceViews.status("A", "APIs")).toBe("fresh");
  expect(deviceViews.refresh("A", "APIs")?.error).toBe("");
});
