import { afterEach, expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import { OnlineFirmwareController } from "../src/features/firmware-online";
import type { OnlineFirmwareSnapshot } from "../src/data/devices";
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
  call.mockResolvedValueOnce({
    devices: {},
    checking: false,
    error: "",
    folder: null,
  });
  controller.clear();
  await Promise.resolve();
  expect(controller.result?.devices).toEqual({});
  controller.connectionChanged(false);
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
  controller.connectionChanged(false);
  await vi.advanceTimersByTimeAsync(120000);
  expect(call).toHaveBeenCalledTimes(2);
});

test("downloads the reviewed version, polls in the background, and refreshes local images once", async () => {
  vi.useFakeTimers();
  const connection = new AxisConnection(vi.fn());
  const call = vi.spyOn(connection, "callWS");
  const downloaded = vi.fn().mockResolvedValue(undefined);
  const base: OnlineFirmwareSnapshot = {
    ...wireResults["firmware/online"],
    folder: "/firmware",
    devices: {
      SERIAL: {
        ...wireResults["firmware/online"].devices.SERIAL,
        comparison: "newer",
      },
    },
  };
  call.mockResolvedValue(base);
  const controller = new OnlineFirmwareController(
    connection,
    vi.fn(),
    downloaded,
  );
  controller.connectionChanged(true);
  await Promise.resolve();
  const progress: OnlineFirmwareSnapshot = {
    ...base,
    devices: {
      SERIAL: {
        ...base.devices.SERIAL,
        downloads: [
          {
            version: "1.84.4",
            stage: "downloading",
            filename: "",
            received: 10,
            total: 20,
            error: "",
          },
        ],
      },
    },
  };
  call.mockResolvedValue(progress);
  await controller.download("SERIAL", "1.84.4");
  expect(call).toHaveBeenLastCalledWith("firmware/download", {
    device: "SERIAL",
    version: "1.84.4",
  });
  expect(controller.job("SERIAL", "1.84.4")?.received).toBe(10);
  expect(controller.job("SERIAL", "1.80.0")).toBeNull();
  // A poll in flight does not swallow another release's download request.
  let poll!: (value: unknown) => void;
  call.mockReturnValueOnce(new Promise((done) => (poll = done)));
  await vi.advanceTimersByTimeAsync(1000);
  expect(controller.pending).toBe(true);
  await controller.download("SERIAL", "1.80.0");
  expect(call).toHaveBeenLastCalledWith("firmware/download", {
    device: "SERIAL",
    version: "1.80.0",
  });
  poll(base);
  await Promise.resolve();
  expect(controller.result).toEqual(progress);
  await vi.advanceTimersByTimeAsync(1000);
  expect(call).toHaveBeenLastCalledWith("firmware/online", {});
  const complete: OnlineFirmwareSnapshot = {
    ...base,
    devices: {
      SERIAL: {
        ...base.devices.SERIAL,
        downloads: [
          {
            version: "1.84.4",
            stage: "downloaded",
            filename: "A9161_1_84_4.bin",
            received: 20,
            total: 20,
            error: "",
          },
        ],
      },
    },
  };
  call.mockResolvedValue(complete);
  await vi.advanceTimersByTimeAsync(1000);
  expect(downloaded).toHaveBeenCalledTimes(1);
  await controller.load();
  expect(downloaded).toHaveBeenCalledTimes(1);
  call.mockRejectedValueOnce(new Error("Download rejected"));
  await controller.download("SERIAL", "1.84.4");
  expect(controller.error).toBe("Download rejected");
  expect(controller.result).toEqual(complete);
  controller.connectionChanged(false);
});

test("lists one device's releases at a time, dropping late answers", async () => {
  const connection = new AxisConnection(vi.fn());
  const call = vi.spyOn(connection, "callWS");
  call.mockResolvedValue(wireResults["firmware/online"]);
  const controller = new OnlineFirmwareController(connection, vi.fn());
  await controller.openReleases("SERIAL", "A9161", ["1.84.3"]);
  expect(call).not.toHaveBeenCalled();
  expect(controller.isConnected).toBe(false);
  controller.connectionChanged(true);
  let answer!: (value: unknown) => void;
  call.mockReturnValueOnce(new Promise((done) => (answer = done)));
  const trigger = { focus: vi.fn() } as unknown as HTMLElement;
  const opened = controller.openReleases(
    "SERIAL",
    "A9161",
    ["1.84.3", ""],
    trigger,
  );
  expect(controller).toMatchObject({
    releasesDevice: "SERIAL",
    releasesModel: "A9161",
    releasesInstalled: ["1.84.3"],
  });
  expect(call).toHaveBeenLastCalledWith("firmware/releases", {
    device: "SERIAL",
  });
  answer(wireResults["firmware/releases"]);
  await opened;
  expect(controller.releases).toEqual(wireResults["firmware/releases"]);
  call.mockReturnValueOnce(new Promise((done) => (answer = done)));
  const late = controller.openReleases("OTHER", "A9161", []);
  expect(controller.releasesDevice).toBe("OTHER");
  expect(controller.releases).toBeNull();
  expect(trigger.focus).not.toHaveBeenCalled();
  controller.closeReleases();
  answer(wireResults["firmware/releases"]);
  await late;
  expect(controller.releasesDevice).toBeNull();
  expect(controller.releases).toBeNull();
  await controller.openReleases("SERIAL", "A9161", [], trigger);
  controller.closeReleases();
  expect(trigger.focus).toHaveBeenCalledOnce();
  controller.connectionChanged(false);
});

test("reports listing failures and clears listings when the connection closes", async () => {
  const connection = new AxisConnection(vi.fn());
  const call = vi.spyOn(connection, "callWS");
  call.mockResolvedValue(wireResults["firmware/online"]);
  const controller = new OnlineFirmwareController(connection, vi.fn());
  controller.connectionChanged(true);
  call.mockRejectedValueOnce(new Error("Connection lost"));
  await controller.openReleases("SERIAL", "A9161", []);
  expect(controller.listingError).toBe("Connection lost");
  call.mockResolvedValueOnce(wireResults["firmware/releases"]);
  await controller.openReleases("SERIAL", "A9161", []);
  expect(controller.listingError).toBe("");
  controller.toggleTrack("1.84");
  controller.toggleTrack("1.82");
  controller.toggleTrack("1.84");
  expect([...controller.toggledTracks]).toEqual(["1.82"]);
  controller.connectionChanged(false);
  expect(controller.releasesDevice).toBeNull();
  expect(controller.toggledTracks.size).toBe(0);
  expect(controller.listingError).toBe("");
  controller.connectionChanged(true);
  call.mockResolvedValueOnce(wireResults["firmware/releases"]);
  await controller.openReleases("SERIAL", "A9161", []);
  controller.clear();
  expect(controller.releases).toBeNull();
  controller.connectionChanged(false);
});
