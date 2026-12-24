import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import {
  changeService,
  fetchApis,
  fetchDevices,
  fetchHealth,
  fetchInterfaces,
  readInterface,
  readService,
  restartDevice,
  controlApplication,
  type AcapUpdate,
  type UpdateProgress,
} from "../src/data/devices";
import wireResults from "./fixtures/websocket.json";

class MockSocket {
  static OPEN = 1;
  static instances: MockSocket[] = [];

  readyState = 0;
  sent: string[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: ((event: { code: number }) => void) | null = null;

  constructor(readonly url: string) {
    MockSocket.instances.push(this);
  }

  send(message: string): void {
    this.sent.push(message);
  }

  open(): void {
    this.readyState = MockSocket.OPEN;
    this.onopen?.();
  }

  message(payload: unknown): void {
    this.onmessage?.({ data: JSON.stringify(payload) });
  }

  close(): void {
    this.readyState = 3;
  }

  serverClose(code = 1001): void {
    this.close();
    this.onclose?.({ code });
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  MockSocket.instances = [];
  vi.stubGlobal("WebSocket", MockSocket);
  vi.stubGlobal("location", { host: "axis.test", reload: vi.fn() });
});

test("delivers firmware progress notifications without an open pane or pending command", () => {
  const changed = vi.fn();
  const connection = new AxisConnection(vi.fn(), vi.fn(), changed);
  connection.connect("token");
  const socket = MockSocket.instances.at(-1)!;
  socket.open();
  socket.message({ type: "ready" });
  socket.message({
    type: "updates/changed",
    result: wireResults["updates/changed"],
  });
  expect(changed).toHaveBeenCalledWith(wireResults["updates/changed"]);
  connection.disconnect();
});

test("connects over wss when the page is served over https", () => {
  vi.stubGlobal("location", { host: "axis.local:8443", protocol: "https:" });
  const connection = new AxisConnection(vi.fn());
  connection.connect("token");
  expect(MockSocket.instances.at(-1)!.url).toBe(
    "wss://axis.local:8443/api/websocket",
  );
  connection.disconnect();
});

test("sends cache notices only when connected and ignores their replies", () => {
  const changed = vi.fn();
  const connection = new AxisConnection(vi.fn(), vi.fn(), vi.fn(), changed);
  connection.connect("token");
  const socket = MockSocket.instances.at(-1)!;
  socket.open();
  connection.notifyCache({ type: "cache-cleared" });
  expect(socket.sent).toHaveLength(1);
  socket.message({ type: "ready" });
  connection.notifyCache({ type: "device-removed", serial: "A" });
  expect(JSON.parse(socket.sent.at(-1)!)).toEqual({
    id: 1,
    type: "cache/notify",
    change: { type: "device-removed", serial: "A" },
  });
  socket.message({ id: 1, result: null });
  socket.message({
    type: "cache/changed",
    result: wireResults["cache/changed"],
  });
  for (const result of [
    null,
    { type: "unknown" },
    { type: "device-changed" },
    { type: "device-changed", serial: "" },
  ])
    socket.message({ type: "cache/changed", result });
  socket.message({ type: "cache/changed", result: { type: "cache-cleared" } });
  expect(changed.mock.calls).toEqual([
    [wireResults["cache/changed"]],
    [{ type: "cache-cleared" }],
  ]);
  connection.disconnect();
  connection.notifyCache({ type: "cache-cleared" });
  expect(socket.sent).toHaveLength(2);
});

test("routes live events by stream ID and stops delivery after cancellation", () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  const received = vi.fn();
  const ready = vi.fn();
  const error = vi.fn();
  const transport = vi.fn();
  const dropped = vi.fn();
  connection.startEvents("A", {
    onEvent: received,
    onReady: ready,
    onError: error,
    onTransport: transport,
    onDropped: dropped,
  });
  expect(JSON.parse(socket.sent.at(-1)!)).toEqual({
    id: 1,
    type: "device/events-start",
    device: "A",
  });
  socket.message({ id: 1, type: "events/ready", result: null });
  socket.message({
    id: 1,
    type: "events/event",
    result: wireResults["events/event"],
  });
  socket.message({ id: 1, type: "events/transport", result: "rtsp" });
  socket.message({ id: 1, type: "events/transport", result: "other" });
  socket.message({ id: 1, type: "events/dropped", result: 3 });
  socket.message({ id: 1, type: "events/dropped", result: "3" });
  socket.message({ id: 1, type: "events/reconnecting", result: null });
  expect(ready).toHaveBeenCalledOnce();
  expect(received).toHaveBeenCalledWith(wireResults["events/event"]);
  expect(transport.mock.calls).toEqual([["rtsp"]]);
  expect(dropped.mock.calls).toEqual([[3]]);
  connection.stopEvents();
  expect(JSON.parse(socket.sent.at(-1)!)).toEqual({
    id: 2,
    type: "device/events-stop",
    stream: 1,
  });
  socket.message({ id: 1, type: "events/event", result: "late" });
  expect(received).toHaveBeenCalledOnce();
  expect(error).not.toHaveBeenCalled();
  connection.disconnect();
});

test("reports live event errors without timing out as a command", async () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  const error = vi.fn();
  connection.startEvents("A", {
    onEvent: vi.fn(),
    onReady: vi.fn(),
    onError: error,
  });
  await vi.advanceTimersByTimeAsync(120_000);
  expect(error).not.toHaveBeenCalled();
  socket.message({ id: 1, error: { code: "events", message: "Failed" } });
  expect(error).toHaveBeenCalledWith("Failed");
  connection.disconnect();
});

test("follows the Intercom service instead of all events", () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  connection.startEvents(
    "A",
    { onEvent: vi.fn(), onReady: vi.fn(), onError: vi.fn() },
    "intercom",
  );
  expect(JSON.parse(socket.sent.at(-1)!)).toEqual({
    id: 1,
    type: "device/events-start",
    device: "A",
    service: "intercom",
  });
  connection.disconnect();
});

test("calls a method of a device service by its own name", async () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  const call = { service: "intercom", arguments: { ReaderId: "app" } };
  const reading = readService(connection, "A", "intercom", "GetLastTag", {
    ReaderId: "app",
  });
  expect(JSON.parse(socket.sent.at(-1)!)).toEqual({
    id: 1,
    type: "device/service-read",
    device: "A",
    method: "GetLastTag",
    ...call,
  });
  socket.message({ id: 1, result: wireResults["device/service-read"] });
  await expect(reading).resolves.toEqual(wireResults["device/service-read"]);

  const changing = changeService(
    connection,
    "A",
    "intercom",
    "RegisterReader",
    {
      ReaderId: "app",
    },
  );
  expect(JSON.parse(socket.sent.at(-1)!)).toEqual({
    id: 2,
    type: "device/service-change",
    device: "A",
    method: "RegisterReader",
    confirmed: true,
    ...call,
  });
  socket.message({ id: 2, result: wireResults["device/service-change"] });
  await expect(changing).resolves.toEqual(wireResults["device/service-change"]);

  const lost = expect(
    changeService(connection, "A", "intercom", "InjectTag", {}),
  ).rejects.toThrow("The outcome of the change is unknown.");
  socket.serverClose();
  await lost;
  connection.disconnect();
});

test.each(["disconnect", "timeout"])(
  "warns that a restart outcome is unknown on %s",
  async (interruption) => {
    const { connection, socket } = connect();
    socket.message({ type: "ready" });
    const failure = expect(restartDevice(connection, "A")).rejects.toThrow(
      "Restart outcome is unknown. Check the device before trying again.",
    );
    expect(JSON.parse(socket.sent.at(-1)!)).toEqual({
      id: 1,
      type: "device/restart",
      device: "A",
      confirmed: true,
    });
    if (interruption === "disconnect") socket.serverClose();
    else await vi.advanceTimersByTimeAsync(65000);
    await failure;
    connection.disconnect();
  },
);

test("uploads the selected file with the private token in a header", async () => {
  const { connection, socket } = connect();
  const file = new File(["package"], "my app.eap");
  await expect(connection.installApplication("A", file)).rejects.toThrow(
    "Not connected.",
  );
  socket.message({ type: "ready" });
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ result: null }),
  });
  vi.stubGlobal("fetch", fetchMock);
  await connection.installApplication("A", file);
  expect(fetchMock).toHaveBeenCalledOnce();
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/application-upload",
    expect.objectContaining({
      method: "POST",
      body: file,
      headers: expect.objectContaining({
        "X-Axis-Token": "private-token",
        "X-Axis-Device": "A",
        "X-Axis-Filename": "my%20app.eap",
        "X-Axis-Confirmed": "true",
      }),
    }),
  );
  connection.disconnect();
});

test("uploads firmware once with reviewed settings and a private token", async () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  const file = new File(["firmware"], "camera.bin");
  const options = {
    previous: {
      active_firmware_version: "12",
      active_firmware_part: "part",
      inactive_firmware_version: null,
      is_committed: null,
      pending_commit: null,
      last_upgrade_at: null,
    },
    factory_default_mode: "none" as const,
    auto_commit: "default" as const,
    auto_rollback: "default",
  };
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ result: null }),
  });
  vi.stubGlobal("fetch", fetchMock);
  await connection.upgradeFirmware("A", file, options);
  expect(fetchMock).toHaveBeenCalledOnce();
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/firmware-upload",
    expect.objectContaining({
      body: file,
      headers: expect.objectContaining({
        "X-Axis-Token": "private-token",
        "X-Axis-Firmware-Options": encodeURIComponent(JSON.stringify(options)),
        "X-Axis-Confirmed": "true",
      }),
    }),
  );
  connection.disconnect();
});

test("does not retry or report success for interrupted or invalid upload responses", async () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  const file = new File(["package"], "app.eap");
  const fetchMock = vi.fn().mockRejectedValueOnce(new Error("network"));
  vi.stubGlobal("fetch", fetchMock);
  await expect(connection.installApplication("A", file)).rejects.toThrow(
    "Installation outcome is unknown",
  );
  fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({}) });
  await expect(connection.installApplication("A", file)).rejects.toThrow(
    "Installation outcome is unknown",
  );
  fetchMock.mockResolvedValueOnce({
    ok: false,
    json: async () => ({ error: { message: "Check applications." } }),
  });
  await expect(connection.installApplication("A", file)).rejects.toThrow(
    "Check applications.",
  );
  expect(fetchMock).toHaveBeenCalledTimes(3);
  connection.disconnect();
});

test.each(["disconnect", "timeout"])(
  "warns that an application action outcome is unknown on %s",
  async (interruption) => {
    const { connection, socket } = connect();
    socket.message({ type: "ready" });
    const app = {
      id: "example",
      name: "example",
      nice_name: "Example",
      status: "Running",
      version: "1",
      vendor: "",
      application_id: null,
      configuration_page: null,
      license_status: "None",
      license_name: "",
      license_expiration_date: "",
    };
    const failure = expect(
      controlApplication(connection, "A", app, "remove"),
    ).rejects.toThrow(
      "Application action outcome is unknown. Check the application before trying again.",
    );
    expect(JSON.parse(socket.sent.at(-1)!)).toMatchObject({
      type: "device/application-action",
      package: "example",
      version: "1",
      status: "Running",
      action: "remove",
      confirmed: true,
    });
    if (interruption === "disconnect") socket.serverClose();
    else await vi.advanceTimersByTimeAsync(65000);
    await failure;
    connection.disconnect();
  },
);

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function connect() {
  const onStatus = vi.fn();
  const connection = new AxisConnection(onStatus);
  connection.connect("private-token");
  const socket = MockSocket.instances[0];
  socket.open();
  return { connection, socket, onStatus };
}

test("waits for authentication readiness and matches out-of-order results to commands", async () => {
  const { connection, socket, onStatus } = connect();
  expect(socket.url).toBe("ws://axis.test/api/websocket");
  expect(JSON.parse(socket.sent[0])).toEqual({ token: "private-token" });
  await expect(fetchDevices(connection)).rejects.toThrow("Not connected.");
  socket.message({ type: "ready", version: 1 });
  expect(onStatus).toHaveBeenLastCalledWith("connected");

  const devices = fetchDevices(connection);
  const health = fetchHealth(connection, "A");
  expect(socket.sent.slice(1).map((message) => JSON.parse(message))).toEqual([
    { id: 1, type: "devices/list" },
    { id: 2, type: "device/health", device: "A" },
  ]);
  socket.message({ id: 2, result: { serial: "A", product: "Camera" } });
  socket.message({ id: 1, result: [{ serial: "A" }] });
  await expect(devices).resolves.toEqual([{ serial: "A" }]);
  await expect(health).resolves.toEqual({ serial: "A", product: "Camera" });
  expect(vi.getTimerCount()).toBe(0);
  connection.disconnect();
});

test("rejects command errors without losing the connection", async () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  const failure = expect(fetchHealth(connection, "A")).rejects.toThrow(
    "Cannot reach the device.",
  );
  socket.message({
    id: 1,
    error: { code: "connection", message: "Cannot reach the device." },
  });
  await failure;
  const devices = fetchDevices(connection);
  socket.message({ id: 2, result: [] });
  await expect(devices).resolves.toEqual([]);
  connection.disconnect();
});

test("sends the read commands and accepts the shared server responses", async () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready", version: 1 });

  async function check<T>(
    request: Promise<T>,
    expected: Record<string, unknown>,
    result: NoInfer<T>,
  ) {
    const sent = JSON.parse(socket.sent.at(-1)!);
    expect(sent).toEqual({ id: expect.any(Number), ...expected });
    socket.message({ id: sent.id, result });
    await expect(request).resolves.toEqual(result);
  }

  const device = "SERIAL";
  await check(
    connection.callWS("device/firmware", { device }),
    { type: "device/firmware", device },
    wireResults["device/firmware"],
  );
  await check(
    connection.callWS("updates/progress", {}),
    { type: "updates/progress" },
    wireResults["updates/progress"],
  );
  // JSON keeps neither pairs nor the fixed words of a type.
  const [found] = wireResults["device/acap-updates"] as unknown as AcapUpdate[];
  await check(
    connection.callWS("device/acap-updates", { device }),
    { type: "device/acap-updates", device },
    [found],
  );
  const [{ package: file, warnings, replacement }] = found.candidates;
  const batch = {
    updates: [
      {
        device,
        filename: file.filename,
        digest: file.digest,
        version: found.version,
        status: found.status,
        vendor: found.vendor,
        warnings,
        install_warnings: replacement!.warnings,
      },
    ],
    concurrency: 1,
    replace: false,
    confirmed: true as const,
  };
  await check(
    connection.callWS("updates/start-applications", batch),
    { type: "updates/start-applications", ...batch },
    wireResults["updates/start-applications"] as UpdateProgress,
  );
  await check(
    connection.callWS("firmware/catalog", {}),
    { type: "firmware/catalog" },
    {
      ...wireResults["firmware/catalog"],
      devices: {
        SERIAL: {
          ...wireResults["firmware/catalog"].devices.SERIAL,
          source: "discovery" as const,
        },
      },
    },
  );
  await check(
    fetchDevices(connection),
    { type: "devices/list" },
    wireResults["devices/list"],
  );
  await check(
    fetchHealth(connection, device),
    { type: "device/health", device },
    wireResults["device/health"],
  );
  await check(
    fetchApis(connection, device),
    { type: "device/apis", device },
    wireResults["device/apis"],
  );
  await check(
    fetchInterfaces(connection, device),
    { type: "device/interfaces", device },
    wireResults["device/interfaces"],
  );
  const name = "light_control";
  await check(
    readInterface(connection, device, name),
    { type: "device/read", device, name },
    wireResults["device/read"],
  );
  connection.disconnect();
});

test("times out stalled commands but accepts subsequent replies", async () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  const timeout = expect(fetchDevices(connection)).rejects.toThrow(
    "Request timed out.",
  );
  await vi.advanceTimersByTimeAsync(65000);
  await timeout;
  socket.message({ id: 1, result: ["late"] });
  const devices = fetchDevices(connection);
  socket.message({ id: 2, result: [] });
  await expect(devices).resolves.toEqual([]);
  expect(vi.getTimerCount()).toBe(0);
  connection.disconnect();
});

test("reports an uncertain mDNS-SD write when its response times out", async () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  const write = expect(
    connection.callWS("device/mdnssd-setting", {
      device: "SERIAL",
      field: "enabled",
      previous: { enabled: true, friendly_name: "Camera" },
      value: false,
      confirmed: true,
    }),
  ).rejects.toThrow("mDNS-SD change outcome is unknown");
  await vi.advanceTimersByTimeAsync(65000);
  await write;
  expect(vi.getTimerCount()).toBe(0);
  connection.disconnect();
});

test("reconnects after an unexpected close and ignores obsolete socket callbacks", async () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  const failure = expect(fetchDevices(connection)).rejects.toThrow(
    "Connection lost",
  );
  socket.serverClose();
  await failure;
  await vi.advanceTimersByTimeAsync(2000);
  const replacement = MockSocket.instances[1];
  replacement.open();
  expect(JSON.parse(replacement.sent[0])).toEqual({ token: "private-token" });
  replacement.message({ type: "ready" });
  const devices = fetchDevices(connection);
  socket.message({ id: 2, result: ["obsolete"] });
  socket.serverClose(1008);
  replacement.message({ id: 2, result: [] });
  await expect(devices).resolves.toEqual([]);
  expect(vi.getTimerCount()).toBe(0);
  connection.disconnect();
});

test("reloads the page when the server comes back with a new web client", async () => {
  const { connection, socket, onStatus } = connect();
  socket.message({ type: "ready", version: 1, build: "first" });
  socket.serverClose();
  await vi.advanceTimersByTimeAsync(2000);
  const same = MockSocket.instances[1];
  same.open();
  same.message({ type: "ready", version: 1, build: "first" });
  expect(location.reload).not.toHaveBeenCalled();
  expect(onStatus).toHaveBeenLastCalledWith("connected");
  same.serverClose();
  await vi.advanceTimersByTimeAsync(2000);
  const changed = MockSocket.instances[2];
  changed.open();
  onStatus.mockClear();
  changed.message({ type: "ready", version: 1, build: "second" });
  expect(location.reload).toHaveBeenCalledOnce();
  expect(onStatus).not.toHaveBeenCalled();
  connection.disconnect();
});

test("does not automatically reconnect after an authentication rejection", async () => {
  const { connection, socket, onStatus } = connect();
  socket.serverClose(1008);
  expect(onStatus).toHaveBeenLastCalledWith("denied");
  await vi.advanceTimersByTimeAsync(10000);
  expect(MockSocket.instances).toHaveLength(1);
  connection.disconnect();
});

test("disconnect cancels pending operations and a scheduled reconnect", async () => {
  const { connection, socket } = connect();
  socket.message({ type: "ready" });
  const failure = expect(fetchDevices(connection)).rejects.toThrow(
    "Connection lost",
  );
  connection.disconnect();
  await failure;
  socket.serverClose();
  expect(vi.getTimerCount()).toBe(0);

  connection.connect("replacement-token");
  MockSocket.instances[1].serverClose();
  connection.disconnect();
  await vi.advanceTimersByTimeAsync(10000);
  expect(MockSocket.instances).toHaveLength(2);
});
