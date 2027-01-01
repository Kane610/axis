import { expect, test, vi } from "vitest";
import type { DiscoveryState } from "../src/components/axis-device-list";
import { AppState } from "../src/controllers/app-state";
import { AxisConnection } from "../src/data/connection";
import type {
  Device,
  DeviceSettings,
  DiscoveredDevice,
} from "../src/data/devices";
import {
  connectionDraft,
  DeviceSettingsController,
  submittedPort,
} from "../src/features/device-settings";
import { EventsController } from "../src/features/events";

const device = {
  serial: "SERIAL",
  host: "camera.local",
  port: 443,
  web_proto: "https",
  verify_ssl: false,
  alias: "",
} as Device;
const saved: DeviceSettings = { device, username: "root" };
const discovered: DiscoveredDevice = {
  host: "192.0.2.10",
  macaddress: "AC:CC:8E:00:00:01",
  name: "Camera",
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

function form(fields: Record<string, string | boolean>): FormData {
  const values = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    if (value === true) values.set(name, "on");
    else if (value !== false) values.set(name, value);
  }
  return values;
}

const savedForm = (changes: Record<string, string | boolean> = {}) =>
  form({
    alias: "",
    host: "camera.local",
    port: "443",
    username: "root",
    password: "",
    web_proto: "https",
    verify_ssl: false,
    ...changes,
  });

function setup(discovery: DiscoveryState | null = null) {
  const connection = new AxisConnection(vi.fn());
  const request = vi.spyOn(connection, "callWS");
  const state = new AppState(vi.fn());
  state.status = "connected";
  const events = new EventsController(connection, vi.fn());
  const host = {
    connection,
    state,
    events,
    requestUpdate: vi.fn(),
    updateComplete: () => Promise.resolve(true),
    root: () => ({ querySelector: vi.fn() }),
    discovery: () => discovery,
    refreshDevices: vi.fn().mockResolvedValue(undefined),
    replaceDevice: vi.fn(),
    connectionChanged: vi.fn(),
  };
  const controller = new DeviceSettingsController(host);
  return { controller, host, request, state };
}

async function openSaved(
  controller: DeviceSettingsController,
  request: ReturnType<typeof setup>["request"],
) {
  request.mockResolvedValueOnce(saved);
  await controller.openSettings("SERIAL");
}

test("the default port is stored as 0 unless the saved port is kept", () => {
  expect(submittedPort(form({ port: "443", web_proto: "https" }))).toBe(0);
  expect(submittedPort(form({ port: "8443", web_proto: "https" }))).toBe(8443);
  expect(submittedPort(form({ port: "443", web_proto: "https" }), device)).toBe(
    443,
  );
  expect(
    connectionDraft(
      form({
        host: "h",
        port: "80",
        username: "u",
        password: "p",
        web_proto: "http",
        verify_ssl: true,
      }),
    ),
  ).toEqual({
    host: "h",
    port: 0,
    username: "u",
    password: "p",
    web_proto: "http",
    verify_ssl: true,
  });
});

test("changing a value re-renders, setting the same value does not", () => {
  const { controller, host } = setup();
  controller.saving = true;
  controller.saving = true;
  expect(host.requestUpdate).toHaveBeenCalledOnce();
});

test("a discovered device can only be saved after a completed discovery found it", () => {
  const scanning = setup({ status: "scanning", devices: [discovered] });
  expect(scanning.controller.registrationBlock(discovered)).toMatch(
    /Wait for discovery/,
  );
  const missing = setup({ status: "complete", devices: [] });
  expect(missing.controller.registrationBlock(discovered)).toMatch(
    /not confirmed/,
  );
  const found = setup({
    status: "complete",
    devices: [{ ...discovered, macaddress: "accc8e000001" }],
  });
  expect(found.controller.registrationBlock(discovered)).toBe("");
});

test("a newer settings request wins over a slower earlier one", async () => {
  const { controller, request } = setup();
  const first = deferred<DeviceSettings>();
  request.mockReturnValueOnce(first.promise);
  const opening = controller.openSettings("FIRST");
  request.mockResolvedValueOnce(saved);
  await controller.openSettings("SERIAL");
  first.resolve({ ...saved, username: "stale" });
  await opening;
  expect(controller.settings).toEqual({ serial: "SERIAL", value: saved });
});

test("changed connection details must pass a test with exactly those details", async () => {
  const { controller, host, request } = setup();
  await openSaved(controller, request);

  controller.connectionFieldsChanged(savedForm({ port: "8443" }));
  expect(controller.connectionEdited).toBe(true);
  await controller.saveSettings(savedForm({ port: "8443" }));
  expect(request).toHaveBeenCalledTimes(1);

  request.mockResolvedValueOnce("SERIAL");
  await controller.runConnectionTest(savedForm({ port: "8443" }));
  expect(request).toHaveBeenLastCalledWith(
    "device/test-connection",
    expect.objectContaining({ device: "SERIAL", port: 8443 }),
  );
  expect(controller.connectionTest?.message).toBe(
    "Connection successful (serial: SERIAL).",
  );
  await controller.saveSettings(savedForm({ port: "8080" }));
  expect(request).toHaveBeenCalledTimes(2);

  const changed = { ...device, port: 8443 };
  request.mockResolvedValueOnce({ device: changed, connection_changed: true });
  await controller.saveSettings(savedForm({ port: "8443", alias: "Door" }));
  expect(request).toHaveBeenLastCalledWith(
    "device/configure",
    expect.objectContaining({ device: "SERIAL", port: 8443, alias: "Door" }),
  );
  expect(host.replaceDevice).toHaveBeenCalledWith("SERIAL", changed);
  expect(host.connectionChanged).toHaveBeenCalledWith("SERIAL");
  expect(controller.settings).toBeNull();
});

test("an alias change saves without a connection test", async () => {
  const { controller, host, request } = setup();
  await openSaved(controller, request);
  request.mockResolvedValueOnce({ device, connection_changed: false });
  await controller.saveSettings(savedForm({ alias: "Door" }));
  expect(host.replaceDevice).toHaveBeenCalledWith("SERIAL", device);
  expect(host.connectionChanged).not.toHaveBeenCalled();
});

test("a failed save keeps the form open with the error", async () => {
  const { controller, request } = setup();
  await openSaved(controller, request);
  request.mockRejectedValueOnce(new Error("Invalid alias"));
  await controller.saveSettings(savedForm({ alias: "x" }));
  expect(controller.settingsError).toBe("Invalid alias");
  expect(controller.settingsPending).toBe(false);
  expect(controller.settings?.value).toEqual(saved);
});

test("editing the form after a test discards its result", async () => {
  const { controller, request } = setup();
  await openSaved(controller, request);
  request.mockRejectedValueOnce(new Error("Unauthorized"));
  await controller.runConnectionTest(savedForm({ password: "wrong" }));
  expect(controller.connectionTest).toEqual({
    pending: false,
    failed: true,
    message: "Unauthorized",
  });
  controller.connectionFieldsChanged(savedForm());
  expect(controller.connectionTest).toBeNull();
  expect(controller.connectionEdited).toBe(false);
});

test("a discovered device is saved with its discovered address and then selected", async () => {
  const { controller, host, request, state } = setup({
    status: "complete",
    devices: [discovered],
  });
  controller.openRegistration(discovered);
  const values = form({
    alias: "Door",
    host: discovered.host,
    port: "443",
    username: "root",
    password: "secret",
    web_proto: "https",
    verify_ssl: false,
  });
  const clearPassword = vi.fn();
  await controller.saveRegistration(values, clearPassword);
  expect(request).not.toHaveBeenCalled();

  request.mockResolvedValueOnce("NEW");
  await controller.runConnectionTest(values);
  expect(request).toHaveBeenLastCalledWith(
    "devices/test-connection",
    expect.objectContaining({ host: discovered.host, port: 0 }),
  );
  request.mockResolvedValueOnce("NEW");
  await controller.saveRegistration(values, clearPassword);
  expect(clearPassword).toHaveBeenCalledOnce();
  expect(request).toHaveBeenLastCalledWith(
    "devices/save",
    expect.objectContaining({ host: discovered.host, alias: "Door" }),
  );
  expect(controller.registration).toBeNull();
  expect(state.selected).toBe("NEW");
  expect(state.deviceView).toBe("Health");
  expect(host.refreshDevices).toHaveBeenCalledOnce();
});

test("closing the form during a save ignores the late result", async () => {
  const { controller, request } = setup({
    status: "complete",
    devices: [discovered],
  });
  controller.openRegistration(discovered);
  const values = form({
    host: discovered.host,
    port: "443",
    username: "root",
    password: "secret",
    web_proto: "https",
  });
  request.mockResolvedValueOnce("NEW");
  await controller.runConnectionTest(values);
  const save = deferred<string>();
  request.mockReturnValueOnce(save.promise);
  const saving = controller.saveRegistration(values);
  expect(controller.saving).toBe(true);
  controller.registration = null;
  save.reject(new Error("late"));
  await saving;
  expect(controller.saveError).toBe("");
});
