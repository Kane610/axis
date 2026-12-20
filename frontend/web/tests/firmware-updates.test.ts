import { afterEach, expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import type {
  Device,
  FirmwareCatalog,
  FirmwareImage,
  FirmwareInfo,
  FirmwareUpdateJob,
  FirmwareUpdateProgress,
} from "../src/data/devices";
import { FirmwareUpdatesController } from "../src/features/firmware-updates";
import wireResults from "./fixtures/websocket.json";

const image = (version: string): FirmwareImage => ({
  filename: `P_${version.replaceAll(".", "_")}.bin`,
  version,
  digest: version.padEnd(64, "a"),
  size: 10,
  products: [],
  hardware_ids: [],
  upgradeable_from: [],
  source: "filename",
});
const info: FirmwareInfo = {
  status: {
    active_firmware_version: "12.0",
    active_firmware_part: "a",
    inactive_firmware_version: null,
    is_committed: true,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: null,
  },
  versions: ["1.4"],
};
const empty: FirmwareUpdateProgress = {
  revision: 0,
  jobs: [],
  concurrency: 1,
  server_time: 10000,
};
const devices: Device[] = ["A", "B", "C"].map((serial) => ({
  serial,
  alias: `Camera ${serial}`,
  host: `camera-${serial}`,
  model: "P",
  discovery: null,
  is_companion: false,
  port: 0,
  verify_ssl: false,
  web_proto: "http",
}));

function setup() {
  vi.useFakeTimers();
  const connection = new AxisConnection(vi.fn());
  const request = vi.spyOn(connection, "callWS");
  request.mockImplementation(async (command) => {
    if (command === "firmware/online")
      return { devices: {}, checking: false, error: "" };
    if (command === "device/firmware") return info;
    return empty;
  });
  const catalog: FirmwareCatalog = {
    folder: "/firmware",
    images: [],
    errors: [],
    error: "",
    devices: {},
    matches: {
      A: [
        { image: image("12.9"), comparison: "newer", reason: "filename" },
        { image: image("12.10"), comparison: "newer", reason: "filename" },
      ],
      B: [{ image: image("12.10"), comparison: "newer", reason: "filename" }],
      C: [{ image: image("12.11"), comparison: "unknown", reason: "filename" }],
    },
  };
  const host = {
    requestUpdate: vi.fn(),
    devices: () => devices,
    catalog: () => catalog,
    refreshCatalog: vi.fn(async () => {}),
    focusTrigger: vi.fn(),
  };
  const controller = new FirmwareUpdatesController(host, connection);
  controller.connectionChanged(true);
  return { controller, request, host, catalog };
}

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

test("online-only newer releases appear without becoming installable", async () => {
  const { controller, catalog } = setup();
  await controller.show();
  catalog.matches = {};
  controller.online.result = {
    ...wireResults["firmware/online"],
    devices: {
      A: {
        ...wireResults["firmware/online"].devices.SERIAL,
        comparison: "newer",
      },
    },
  };
  expect(controller.devices.map((device) => device.serial)).toEqual(["A"]);
  expect(controller.selected).toEqual([]);
  expect(controller.image("A")).toBeNull();
  controller.dispose();
});

test("groups devices by model the way the server compares models", async () => {
  const { controller, catalog } = setup();
  await controller.show();
  controller.showAll = true;
  const online = {
    ...wireResults["firmware/online"].devices.SERIAL,
    comparison: "newer" as const,
  };
  controller.online.result = {
    ...wireResults["firmware/online"],
    devices: {
      A: { ...online, model: "AXIS P1435_LE", installed: "11.1" },
      B: { ...online, model: "P1435-LE" },
    },
  };
  catalog.devices = {
    A: {
      firmware_version: "11.2",
      model: "P1435-LE",
      hardware_id: "",
      observed_at: "",
      source: "device",
      refresh_error: "",
      parked: "",
    },
  };
  expect(
    controller.groups.map((group) => [
      group.model,
      group.devices.map((device) => device.serial),
    ]),
  ).toEqual([
    ["AXIS P1435_LE", ["A"]],
    ["P1435-LE", ["B"]],
    ["P", ["C"]],
  ]);
  controller.online.result!.devices.B.model = "AXIS p1435  LE";
  expect(controller.groups[0].devices.map((device) => device.serial)).toEqual([
    "A",
    "B",
  ]);
  expect(controller.installed("A")).toBe("11.2");
  expect(controller.installed("B")).toBe(online.installed);
  devices[2].model = "";
  try {
    expect(controller.groups.at(-1)).toMatchObject({ model: "" });
    expect(controller.installed("C")).toBe("");
  } finally {
    devices[2].model = "P";
  }
  controller.close();
});

test("never offers an older image, which needs a factory reset, to a batch", async () => {
  const { controller, catalog } = setup();
  await controller.show();
  catalog.matches.B = [
    { image: image("11.0"), comparison: "older", reason: "filename" },
  ];
  expect(controller.matches("B")).toEqual([]);
  controller.select("B", image("11.0").filename);
  expect(controller.image("B")).toBeNull();
  expect(controller.unavailable("B")).toBe("No newer image in folder");
  controller.close();
});

test("parks a device's notice until newer firmware is known", async () => {
  const { controller, catalog, request, host } = setup();
  await controller.show();
  const known = (parked: string) => ({
    firmware_version: "12.0",
    model: "P",
    hardware_id: "",
    observed_at: "",
    source: "device" as const,
    refresh_error: "",
    parked,
  });
  expect(controller.newestKnown("A")).toBe("12.10");
  expect(controller.needsAttention("A")).toBe(true);
  expect(controller.choices.get("A")?.included).toBe(true);
  await controller.park("A", true);
  expect(request).toHaveBeenLastCalledWith("firmware/park", {
    device: "A",
    version: "12.10",
  });
  expect(host.refreshCatalog).toHaveBeenCalled();
  expect(controller.choices.get("A")?.included).toBe(false);
  catalog.devices.A = known("12.10");
  expect(controller.isParked("A")).toBe(true);
  expect(controller.parkedCount).toBe(1);
  expect(controller.devices.map((device) => device.serial)).toEqual(["B"]);
  controller.selectEligible(true);
  expect(controller.choices.get("A")?.included).toBe(false);
  // A newer release online brings the device back.
  controller.online.result = {
    ...wireResults["firmware/online"],
    devices: {
      A: {
        ...wireResults["firmware/online"].devices.SERIAL,
        version: "12.11",
        comparison: "newer",
      },
    },
  };
  expect(controller.newestKnown("A")).toBe("12.11");
  expect(controller.needsAttention("A")).toBe(true);
  expect(controller.isParked("A")).toBe(false);
  await controller.park("A", false);
  expect(request).toHaveBeenLastCalledWith("firmware/park", {
    device: "A",
    version: "",
  });
  request.mockRejectedValueOnce(new Error("Settings locked"));
  await controller.park("A", true);
  expect(controller.error).toBe("Settings locked");
  controller.connectionChanged(false);
  request.mockClear();
  await controller.park("A", true);
  expect(request).not.toHaveBeenCalled();
  controller.close();
});

test("explains a folder image that suits other hardware", async () => {
  const { controller, catalog } = setup();
  await controller.show();
  catalog.matches.B = [];
  expect(controller.unavailable("B")).toBe("No image in folder");
  catalog.images = [
    { ...image("12.11"), products: [{ model: "p", hardware_id: "92A.1" }] },
    { ...image("12.12"), products: [{ model: "P", hardware_id: "92A.1" }] },
    { ...image("12.13"), products: [{ model: "Q", hardware_id: "7A7" }] },
  ];
  expect(controller.unavailable("B")).toBe("No image in folder");
  catalog.devices.B = {
    firmware_version: "12.10",
    model: "P",
    hardware_id: "7a7",
    observed_at: "",
    source: "device",
    refresh_error: "",
    parked: "",
  };
  expect(controller.unavailable("B")).toBe(
    "Folder image is for hardware 92A.1, not 7a7",
  );
  controller.close();
});

test("defaults to newest known versions and allows explicit unknown selection and opt-out", async () => {
  const { controller } = setup();
  await controller.show();
  expect(controller.devices.map((device) => device.serial)).toEqual(["A", "B"]);
  expect(controller.image("A")?.version).toBe("12.10");
  expect(controller.selected).toEqual(["A", "B"]);
  controller.include("B", false);
  expect(controller.selected).toEqual(["A"]);
  controller.showAll = true;
  expect(controller.devices).toHaveLength(3);
  expect(controller.image("C")).toBeNull();
  controller.select("C", image("12.11").filename);
  expect(controller.selected).toEqual(["A", "C"]);
  controller.selectEligible(false);
  expect(controller.selected).toEqual([]);
  controller.selectEligible(true);
  expect(controller.selected).toEqual(["A", "B"]);
  controller.close();
});

test.each(["sequential", "limited", "all"] as const)(
  "reviews before sending a single confirmed %s batch",
  async (mode) => {
    const { controller, request } = setup();
    await controller.show();
    controller.mode = mode === "sequential" ? "sequential" : "parallel";
    controller.limit = mode === "all" ? "all" : "2";
    await controller.prepare();
    expect(controller.review).toHaveLength(2);
    expect(
      request.mock.calls.filter(
        ([command]) => command === "firmware/updates-start",
      ),
    ).toHaveLength(0);
    await controller.confirm();
    expect(request).toHaveBeenCalledWith("firmware/updates-start", {
      concurrency: mode === "sequential" ? 1 : 2,
      confirmed: true,
      devices: ["A", "B"].map((device) => ({
        device,
        filename: image("12.10").filename,
        digest: image("12.10").digest,
        previous: {
          active_firmware_version: "12.0",
          active_firmware_part: "a",
          inactive_firmware_version: null,
          is_committed: true,
          pending_commit: null,
          last_upgrade_at: null,
        },
      })),
    });
    controller.close();
  },
);

test("individual review ignores bulk inclusion; invalid limits and failed preflights never write", async () => {
  const { controller, request } = setup();
  await controller.show();
  controller.selectEligible(false);
  await controller.prepare(["A"]);
  expect(controller.review?.map((item) => item.device)).toEqual(["A"]);
  controller.review = null;
  controller.mode = "parallel";
  controller.limit = "1.5";
  await controller.prepare(["A"]);
  expect(controller.error).toContain("whole number");
  controller.limit = "2";
  request.mockRejectedValueOnce(new Error("offline"));
  await controller.prepare(["A"]);
  expect(controller.error).toBe("offline");
  expect(controller.review).toBeNull();
  expect(
    request.mock.calls.some(
      ([command]) => command === "firmware/updates-start",
    ),
  ).toBe(false);
  controller.close();
});

test("legacy batch review preserves the verified version and null modern metadata", async () => {
  const { controller, request } = setup();
  await controller.show();
  request.mockResolvedValueOnce(wireResults["device/firmware"]);
  await controller.prepare(["A"]);
  expect(controller.review?.[0]?.previous).toEqual({
    active_firmware_version: "6.50",
    active_firmware_part: null,
    inactive_firmware_version: null,
    is_committed: null,
    pending_commit: null,
    last_upgrade_at: null,
  });
  request.mockResolvedValueOnce(empty);
  await controller.confirm();
  expect(request).toHaveBeenCalledWith(
    "firmware/updates-start",
    expect.objectContaining({ confirmed: true, concurrency: 1 }),
  );
  controller.close();
});

test("progress survives closing, freezes completed timers, and supports skipping queued jobs", async () => {
  const { controller, request } = setup();
  await controller.show();
  const job: FirmwareUpdateJob = {
    id: "job",
    device: "A",
    version: "12.10",
    previous_version: "12.0",
    filename: image("12.10").filename,
    stage: "queued",
    started_at: null,
    finished_at: null,
    message: "",
    upload_message: "",
    responded_at: null,
  };
  request.mockResolvedValueOnce({ ...empty, jobs: [job] });
  await controller.refresh();
  expect(controller.running).toBe(true);
  expect(controller.elapsed(job)).toBe("Not started");
  expect(
    controller.elapsed({ ...job, started_at: 1000, finished_at: 62000 }),
  ).toBe("01:01");
  controller.close();
  expect(controller.progress?.jobs).toEqual([job]);
  request.mockResolvedValueOnce({ ...empty, jobs: [job] });
  await controller.show();
  await controller.skip("job");
  expect(request).toHaveBeenCalledWith("firmware/updates-skip", { job: "job" });
  await controller.skip(null);
  expect(request).toHaveBeenCalledWith("firmware/updates-skip", { job: null });
  controller.close();
});

test("failed progress reads block updates until a successful refresh, without retrying a submission", async () => {
  const { controller, request } = setup();
  await controller.show();
  await controller.prepare(["A"]);
  request.mockRejectedValueOnce(new Error("connection lost"));
  await controller.confirm();
  expect(controller.review).toBeNull();
  expect(controller.error).toContain("server may have received");
  await vi.advanceTimersByTimeAsync(2000);
  expect(
    request.mock.calls.filter(
      ([command]) => command === "firmware/updates-start",
    ),
  ).toHaveLength(1);
  request.mockRejectedValueOnce(new Error("offline"));
  await controller.refresh();
  expect(controller.locked).toBe(true);
  expect(controller.progressError).toBe("offline");
  await controller.refresh();
  expect(controller.locked).toBe(false);
  controller.close();
});

test("repeated failed progress polls keep re-rendering elapsed times", async () => {
  const { controller, request, host } = setup();
  await controller.show();
  request.mockRejectedValue(new Error("offline"));
  await controller.refresh();
  expect(controller.progressError).toBe("offline");
  host.requestUpdate.mockClear();
  await vi.advanceTimersByTimeAsync(1000);
  expect(host.requestUpdate).toHaveBeenCalled();
  controller.close();
});

test("disconnect invalidates an unfinished review and reconnect reloads server progress", async () => {
  const { controller, request } = setup();
  await controller.show();
  let resolve!: (value: FirmwareInfo) => void;
  request.mockReturnValueOnce(
    new Promise<FirmwareInfo>((done) => {
      resolve = done;
    }),
  );
  const preparing = controller.prepare(["A"]);
  controller.connectionChanged(false);
  resolve(info);
  await preparing;
  expect(controller.review).toBeNull();
  expect(controller.locked).toBe(true);
  controller.connectionChanged(true);
  await vi.advanceTimersByTimeAsync(0);
  expect(controller.progress).toEqual(empty);
  controller.dispose();
});

test("an older progress response cannot overwrite a just-submitted batch", async () => {
  const { controller, request } = setup();
  await controller.show();
  await controller.prepare(["A"]);
  let resolve!: (value: FirmwareUpdateProgress) => void;
  request.mockReturnValueOnce(
    new Promise<FirmwareUpdateProgress>((done) => {
      resolve = done;
    }),
  );
  const refreshing = controller.refresh();
  const queued: FirmwareUpdateProgress = {
    ...empty,
    jobs: [
      {
        id: "new",
        device: "A",
        version: "12.10",
        previous_version: "12.0",
        filename: image("12.10").filename,
        stage: "queued",
        started_at: null,
        finished_at: null,
        message: "",
        upload_message: "",
        responded_at: null,
      },
    ],
  };
  request.mockResolvedValueOnce(queued);
  await controller.confirm();
  resolve(empty);
  await refreshing;
  expect(controller.progress).toEqual(queued);
  expect(controller.running).toBe(true);
  controller.close();
});

test("disposing during a progress read does not restart polling", async () => {
  const { controller, request } = setup();
  await controller.show();
  let resolve!: (value: FirmwareUpdateProgress) => void;
  request.mockReturnValueOnce(
    new Promise<FirmwareUpdateProgress>((done) => {
      resolve = done;
    }),
  );
  const refreshing = controller.refresh();
  controller.dispose();
  resolve(empty);
  await refreshing;
  expect(vi.getTimerCount()).toBe(0);
});

function progressJob(
  stage: FirmwareUpdateJob["stage"],
  id = "job",
): FirmwareUpdateJob {
  return {
    id,
    stage,
    device: "A",
    version: "12.10",
    previous_version: "12.0",
    filename: "P_12_10.bin",
    started_at: 1000,
    finished_at: ["queued", "waiting", "responding", "verifying"].includes(
      stage,
    )
      ? null
      : 62000,
    message: "",
    upload_message: "",
    responded_at: null,
  };
}

test.each([
  [["waiting"], "running"],
  [["updated"], "completed"],
  [["failed", "skipped"], "failed"],
  [["updated", "failed"], "attention"],
  [["unknown"], "attention"],
  [["awaiting_commit"], "attention"],
  [["skipped"], "skipped"],
] as const)("summarizes batch %s as %s", async (stages, indicator) => {
  const { controller } = setup();
  await controller.show();
  controller.progressChanged({
    ...empty,
    revision: 1,
    jobs: stages.map((stage, index) => progressJob(stage, String(index))),
  });
  expect(controller.indicator).toBe(indicator);
  expect(controller.batchView).toBe(true);
  controller.connectionChanged(false);
  expect(controller.indicator).toBe("unavailable");
  controller.dispose();
});

test("closed panes keep polling; pushed responses win over older reads and completion persists", async () => {
  const { controller, request } = setup();
  await controller.show();
  const running = { ...empty, revision: 1, jobs: [progressJob("waiting")] };
  request.mockResolvedValue(running);
  controller.progressChanged(running);
  controller.close();
  const before = request.mock.calls.length;
  await vi.advanceTimersByTimeAsync(1000);
  expect(request.mock.calls.length).toBeGreaterThan(before);
  const complete = { ...running, revision: 3, jobs: [progressJob("updated")] };
  controller.progressChanged(complete);
  controller.progressChanged({ ...running, revision: 2 });
  expect(controller.indicator).toBe("completed");
  expect(controller.duration).toBe("01:01");
  expect(controller.progressLabel).toBe("Updates: completed");
  expect(controller.open).toBe(false);
  request.mockResolvedValue(complete);
  await controller.show();
  expect(controller.batchView).toBe(true);
  controller.back();
  expect(controller.batchView).toBe(false);
  expect(controller.indicator).toBe("idle");
  controller.dispose();
});

test("rechecks unresolved outcomes using reads only and surfaces failed submissions", async () => {
  const { controller, request } = setup();
  await controller.show();
  controller.progressChanged({
    ...empty,
    revision: 1,
    jobs: [progressJob("unknown")],
  });
  expect(controller.canRecheck).toBe(true);
  request.mockResolvedValueOnce({
    ...empty,
    revision: 2,
    jobs: [progressJob("verifying")],
  });
  await controller.recheck();
  expect(request).toHaveBeenLastCalledWith("firmware/updates-recheck", {});
  expect(controller.running).toBe(true);
  await controller.recheck();
  expect(
    request.mock.calls.filter(
      ([command]) => command === "firmware/updates-recheck",
    ),
  ).toHaveLength(1);
  controller.progressChanged({
    ...empty,
    revision: 3,
    jobs: [progressJob("unknown")],
  });
  request.mockRejectedValueOnce(new Error("Cannot verify now"));
  await controller.recheck();
  expect(controller.error).toBe("Cannot verify now");
  expect(controller.indicator).toBe("unavailable");
  expect(
    request.mock.calls.some(
      ([command]) => command === "firmware/updates-start",
    ),
  ).toBe(false);
  controller.dispose();
});

test("a stale failed poll cannot replace a newer notification with unavailable status", async () => {
  const { controller, request } = setup();
  await controller.show();
  let reject!: (error: Error) => void;
  request.mockReturnValueOnce(
    new Promise((_, fail) => {
      reject = fail;
    }),
  );
  const refreshing = controller.refresh();
  controller.progressChanged({
    ...empty,
    revision: 1,
    jobs: [progressJob("updated")],
  });
  reject(new Error("Old request failed"));
  await refreshing;
  expect(controller.indicator).toBe("completed");
  expect(controller.progressError).toBe("");
  request.mockImplementationOnce(() => {
    throw new Error("Read failed");
  });
  await controller.refresh();
  expect(controller.indicator).toBe("unavailable");
  request.mockResolvedValueOnce({
    ...empty,
    revision: 1,
    jobs: [progressJob("updated")],
  });
  await controller.refresh();
  expect(controller.indicator).toBe("completed");
  controller.dispose();
});
