import { afterEach, expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import type {
  Device,
  FirmwareCatalog,
  FirmwareImage,
  FirmwareInfo,
  UpdateProgress,
} from "../src/data/devices";
import { FirmwareUpdatesController } from "../src/features/firmware-updates";
import { UpdatesController } from "../src/features/updates";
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
const empty: UpdateProgress = {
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
  const updates = new UpdatesController(connection, {
    requestUpdate: vi.fn(),
    devices: () => devices,
    focusTrigger: vi.fn(),
  });
  const host = {
    requestUpdate: vi.fn(),
    catalog: () => catalog,
    refreshCatalog: vi.fn(async () => {}),
  };
  const controller = new FirmwareUpdatesController(connection, updates, host);
  updates.connectionChanged(true);
  return { controller, updates, request, host, catalog };
}

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

test("online-only newer releases appear without becoming installable", async () => {
  const { controller, updates, catalog } = setup();
  await updates.show();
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
  updates.dispose();
});

test("groups devices by model the way the server compares models", async () => {
  const { controller, updates, catalog } = setup();
  await updates.show();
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
  updates.close();
});

test("never offers an older image, which needs a factory reset, to a batch", async () => {
  const { controller, updates, catalog } = setup();
  await updates.show();
  catalog.matches.B = [
    { image: image("11.0"), comparison: "older", reason: "filename" },
  ];
  expect(controller.matches("B")).toEqual([]);
  controller.select("B", image("11.0").filename);
  expect(controller.image("B")).toBeNull();
  expect(controller.unavailable("B")).toBe("No newer image in folder");
  updates.close();
});

test("parks a device's notice until newer firmware is known", async () => {
  const { controller, updates, catalog, request, host } = setup();
  await updates.show();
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
  expect(updates.error).toBe("Settings locked");
  updates.connectionChanged(false);
  request.mockClear();
  await controller.park("A", true);
  expect(request).not.toHaveBeenCalled();
  updates.close();
});

test("a search narrows the list, and what is selected and updated", async () => {
  const { controller, updates } = setup();
  await updates.show();
  const shown = () => controller.devices.map((device) => device.serial);
  controller.showAll = true;
  expect(shown()).toEqual(["A", "B", "C"]);
  expect(controller.selected).toEqual(["A", "B"]);
  updates.search = "camera b";
  expect(shown()).toEqual(["B"]);
  expect(controller.selected).toEqual(["B"]);
  controller.selectEligible(false);
  expect(controller.selected).toEqual([]);
  await controller.prepare();
  expect(controller.review).toBeNull();
  // What was not shown is as it was.
  updates.search = "";
  expect(controller.selected).toEqual(["A"]);
  updates.search = "p";
  expect(shown()).toEqual(["A", "B", "C"]);
  controller.selectEligible(true);
  expect(controller.selected).toEqual(["A", "B"]);
  updates.close();
});

test("explains a folder image that suits other hardware", async () => {
  const { controller, updates, catalog } = setup();
  await updates.show();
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
  updates.close();
});

test("defaults to newest known versions and allows explicit unknown selection and opt-out", async () => {
  const { controller, updates } = setup();
  await updates.show();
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
  updates.close();
});

test.each(["sequential", "limited", "all"] as const)(
  "reviews before sending a single confirmed %s batch",
  async (mode) => {
    const { controller, updates, request } = setup();
    await updates.show();
    updates.setPace({
      mode: mode === "sequential" ? "sequential" : "parallel",
      limit: mode === "all" ? "all" : "2",
    });
    await controller.prepare();
    expect(controller.review?.updates).toHaveLength(2);
    expect(
      request.mock.calls.filter(
        ([command]) => command === "updates/start-firmware",
      ),
    ).toHaveLength(0);
    await controller.confirm();
    expect(request).toHaveBeenCalledWith("updates/start-firmware", {
      concurrency: mode === "sequential" ? 1 : 2,
      confirmed: true,
      updates: ["A", "B"].map((device) => ({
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
    updates.close();
  },
);

test("individual review ignores bulk inclusion; invalid limits and failed preflights never write", async () => {
  const { controller, updates, request } = setup();
  await updates.show();
  controller.selectEligible(false);
  await controller.prepare(["A"]);
  expect(controller.review?.updates.map((item) => item.device)).toEqual(["A"]);
  controller.review = null;
  updates.setPace({ mode: "parallel", limit: "1.5" });
  await controller.prepare(["A"]);
  expect(updates.error).toContain("whole number");
  updates.setPace({ limit: "2" });
  request.mockRejectedValueOnce(new Error("offline"));
  await controller.prepare(["A"]);
  expect(updates.error).toBe("Camera A: offline");
  expect(controller.review).toBeNull();
  expect(
    request.mock.calls.some(
      ([command]) => command === "updates/start-firmware",
    ),
  ).toBe(false);
  updates.close();
});

test("a review that was cancelled does not take away the next one", async () => {
  const { controller, updates, request } = setup();
  await updates.show();
  let answer!: (result: FirmwareInfo) => void;
  request.mockReturnValueOnce(
    new Promise<FirmwareInfo>((resolve) => {
      answer = resolve;
    }),
  );
  const cancelled = controller.prepare(["A"]);
  updates.close();
  await updates.show();
  await controller.prepare(["B"]);
  answer(info);
  await cancelled;
  expect(controller.review?.updates.map((item) => item.device)).toEqual(["B"]);
  updates.close();
});

test("a device with uncommitted firmware is left out of the review", async () => {
  const { controller, updates, request } = setup();
  await updates.show();
  request.mockResolvedValueOnce({
    ...info,
    status: { ...info.status, is_committed: false },
  });
  await controller.prepare();
  expect(controller.review).toMatchObject({
    updates: [{ device: "B" }],
    leftOut: [
      {
        names: ["Camera A"],
        reason: "Commit the active firmware before upgrading.",
      },
    ],
  });
  updates.close();
  expect(controller.review).toBeNull();
});

test("legacy batch review preserves the verified version and null modern metadata", async () => {
  const { controller, updates, request } = setup();
  await updates.show();
  request.mockResolvedValueOnce(wireResults["device/firmware"]);
  await controller.prepare(["A"]);
  expect(controller.review?.updates[0].previous).toEqual({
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
    "updates/start-firmware",
    expect.objectContaining({ confirmed: true, concurrency: 1 }),
  );
  updates.close();
});
