import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import type { DeviceRequest } from "../src/data/devices";
import {
  DeviceRequestsController,
  REQUEST_POLL_MS,
} from "../src/features/device-requests";
import {
  requestFailed,
  requestOutcome,
} from "../src/features/device-requests-view";
import wireResults from "./fixtures/websocket.json";

const entry = wireResults["device/requests"][0] as DeviceRequest;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function setup(connected = true) {
  const connection = new AxisConnection(vi.fn());
  const request = vi.spyOn(connection, "callWS");
  const host = { requestUpdate: vi.fn(), connected: vi.fn(() => connected) };
  const requests = new DeviceRequestsController(connection, host);
  return { requests, request, host };
}

test("opening the panel reads the device's requests, newest first", async () => {
  const { requests, request } = setup();
  const older = { ...entry, path: "/older", started_at: entry.started_at - 1 };
  request.mockResolvedValueOnce([older, entry]);
  requests.toggle("SERIAL", true);
  await vi.waitFor(() => expect(requests.entries).toHaveLength(2));
  expect(request).toHaveBeenCalledWith("device/requests", { device: "SERIAL" });
  expect(requests.entries.map((item) => item.path)).toEqual([
    entry.path,
    "/older",
  ]);
});

test("reads again every two seconds only while open", async () => {
  const { requests, request } = setup();
  request.mockResolvedValue([entry]);
  requests.toggle("SERIAL", true);
  await vi.advanceTimersByTimeAsync(0);
  expect(request).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(REQUEST_POLL_MS);
  expect(request).toHaveBeenCalledTimes(2);
  requests.toggle("SERIAL", false);
  await vi.advanceTimersByTimeAsync(REQUEST_POLL_MS * 3);
  expect(request).toHaveBeenCalledTimes(2);
});

test("rests while the panel is off the page, and reads when it is back", async () => {
  const { requests, request } = setup();
  request.mockResolvedValue([entry]);
  requests.toggle("SERIAL", true);
  await vi.advanceTimersByTimeAsync(0);
  requests.show(false);
  requests.resume();
  await vi.advanceTimersByTimeAsync(REQUEST_POLL_MS * 3);
  expect(request).toHaveBeenCalledTimes(1);
  expect(requests.open).toBe(true);
  requests.show(true);
  requests.show(true);
  await vi.advanceTimersByTimeAsync(0);
  expect(request).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(REQUEST_POLL_MS);
  expect(request).toHaveBeenCalledTimes(3);
});

test("does not read while disconnected, and resumes on reconnect", async () => {
  let connected = false;
  const { requests, request, host } = setup();
  host.connected.mockImplementation(() => connected);
  request.mockResolvedValue([entry]);
  requests.toggle("SERIAL", true);
  await vi.advanceTimersByTimeAsync(REQUEST_POLL_MS * 2);
  expect(request).not.toHaveBeenCalled();
  connected = true;
  requests.resume();
  await vi.advanceTimersByTimeAsync(0);
  expect(request).toHaveBeenCalledTimes(1);
});

test("a late answer for an earlier device is dropped", async () => {
  const { requests, request } = setup();
  let answer!: (value: DeviceRequest[]) => void;
  request.mockImplementationOnce(
    () => new Promise((resolve) => (answer = resolve)),
  );
  request.mockResolvedValueOnce([]);
  requests.toggle("FIRST", true);
  requests.toggle("SECOND", true);
  await vi.advanceTimersByTimeAsync(0);
  answer([entry]);
  await vi.advanceTimersByTimeAsync(0);
  expect(requests.serial).toBe("SECOND");
  expect(requests.entries).toEqual([]);
});

test("clear asks the server and empties the list; errors are shown", async () => {
  const { requests, request } = setup();
  request.mockResolvedValueOnce([entry]);
  requests.toggle("SERIAL", true);
  await vi.advanceTimersByTimeAsync(0);
  request.mockResolvedValueOnce(null);
  await requests.clear();
  expect(request).toHaveBeenLastCalledWith("device/requests-clear", {
    device: "SERIAL",
  });
  expect(requests.entries).toEqual([]);
  request.mockRejectedValueOnce(new Error("Too many requests."));
  await requests.clear();
  expect(requests.error).toBe("Too many requests.");
  request.mockRejectedValueOnce(new Error("Device request failed."));
  await vi.advanceTimersByTimeAsync(REQUEST_POLL_MS);
  expect(requests.error).toBe("Device request failed.");
});

test("reset stops reading and forgets the device", async () => {
  const { requests, request } = setup();
  request.mockResolvedValue([entry]);
  requests.toggle("SERIAL", true);
  await vi.advanceTimersByTimeAsync(0);
  requests.reset();
  await requests.clear();
  await vi.advanceTimersByTimeAsync(REQUEST_POLL_MS * 2);
  expect(request).toHaveBeenCalledTimes(1);
  expect(requests).toMatchObject({ open: false, serial: "", entries: [] });
});

test("the outcome names the status or the error", () => {
  expect(requestOutcome(entry)).toBe("HTTP 200");
  expect(requestFailed(entry)).toBe(false);
  const refused = { ...entry, status: 403 };
  expect(requestFailed(refused)).toBe(true);
  const failed = { ...entry, status: null, error: "ClientConnectorError" };
  expect(requestOutcome(failed)).toBe("ClientConnectorError");
  expect(requestFailed(failed)).toBe(true);
});
