import { afterEach, expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import { OnlineFirmwareController } from "../src/features/firmware-online";
import wireResults from "./fixtures/websocket.json";

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

test("checks one device, polls cached server progress, and preserves stale results on errors", async () => {
  vi.useFakeTimers();
  const connection = new AxisConnection(vi.fn());
  const call = vi.spyOn(connection, "callWS");
  call.mockResolvedValue(wireResults["firmware/online"]);
  const controller = new OnlineFirmwareController(connection, vi.fn());
  controller.connectionChanged(true);
  await Promise.resolve();
  await controller.check("SERIAL");
  expect(call).toHaveBeenLastCalledWith("firmware/check-online", {
    device: "SERIAL",
  });
  expect(controller.result).toEqual(wireResults["firmware/online"]);
  call.mockResolvedValueOnce({
    ...wireResults["firmware/online"],
    checking: true,
  });
  await controller.check();
  expect(call).toHaveBeenLastCalledWith("firmware/check-online", {});
  await vi.advanceTimersByTimeAsync(1000);
  expect(call).toHaveBeenLastCalledWith("firmware/online", {});
  call.mockRejectedValueOnce(new Error("Connection lost"));
  await controller.load();
  expect(controller.error).toBe("Connection lost");
  expect(controller.result?.devices.SERIAL.version).toBe("1.84.4");
  await vi.advanceTimersByTimeAsync(60000);
  expect(controller.error).toBe("");
  call.mockResolvedValueOnce({ devices: {}, checking: false, error: "" });
  controller.clear();
  await Promise.resolve();
  expect(controller.result?.devices).toEqual({});
  controller.dispose();
});

test("ignores reads from an old connection and stops polling after disposal", async () => {
  vi.useFakeTimers();
  const connection = new AxisConnection(vi.fn());
  const call = vi.spyOn(connection, "callWS");
  let resolve!: (value: (typeof wireResults)["firmware/online"]) => void;
  call.mockReturnValueOnce(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const controller = new OnlineFirmwareController(connection, vi.fn());
  await controller.check();
  expect(call).not.toHaveBeenCalled();
  controller.connectionChanged(true);
  await controller.load();
  expect(call).toHaveBeenCalledTimes(1);
  controller.connectionChanged(false);
  resolve(wireResults["firmware/online"]);
  await Promise.resolve();
  expect(controller.result).toBeNull();
  call.mockResolvedValue(wireResults["firmware/online"]);
  controller.connectionChanged(true);
  await Promise.resolve();
  controller.dispose();
  await vi.advanceTimersByTimeAsync(120000);
  expect(call).toHaveBeenCalledTimes(2);
});
