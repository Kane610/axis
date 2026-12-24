import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import type {
  AcapUpdate,
  ApplicationOverview,
  Device,
} from "../src/data/devices";
import {
  ApplicationOverviewController,
  OVERVIEW_POLL_MS,
} from "../src/features/application-overview";
import { UpdatesController } from "../src/features/updates";
import wireResults from "./fixtures/websocket.json";

const overview = wireResults["applications/overview"] as ApplicationOverview;
const row = overview.applications[0];

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function setup(serials = ["SERIAL", "UNREAD"]) {
  const connection = new AxisConnection(vi.fn());
  const request = vi.spyOn(connection, "callWS").mockResolvedValue(overview);
  const updates = new UpdatesController(connection, {
    requestUpdate: vi.fn(),
    devices: () =>
      serials.map(
        (serial) => ({ serial, alias: `Camera ${serial}` }) as Device,
      ),
    focusTrigger: vi.fn(),
  });
  updates.connected = true;
  const list = new ApplicationOverviewController(connection, updates, vi.fn());
  const asked = () => request.mock.calls.map(([command]) => command);
  return { list, updates, request, asked };
}

test("reads all devices once, and follows the server until it is done", async () => {
  const { list, request, asked } = setup();
  request.mockResolvedValueOnce({ ...overview, remaining: 2 });
  list.show(true);
  await vi.advanceTimersByTimeAsync(0);
  expect(asked()).toEqual(["applications/check"]);
  await vi.advanceTimersByTimeAsync(OVERVIEW_POLL_MS * 3);
  expect(asked()).toEqual(["applications/check", "applications/overview"]);

  // Shown again, the server's list is enough.
  list.show(false);
  list.show(true);
  list.show(true);
  await vi.advanceTimersByTimeAsync(OVERVIEW_POLL_MS * 3);
  expect(asked().slice(2)).toEqual(["applications/overview"]);
  void list.check();
  await vi.advanceTimersByTimeAsync(0);
  expect(asked().slice(3)).toEqual(["applications/check"]);
});

test("rests while it is hidden or the server is away", async () => {
  const { list, updates, request, asked } = setup();
  let answer: (value: ApplicationOverview) => void = () => {};
  request.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
  list.show(true);
  list.show(false);
  answer({ ...overview, remaining: 1 });
  await vi.advanceTimersByTimeAsync(OVERVIEW_POLL_MS * 2);
  expect(list.result).toBeNull();
  list.refresh();
  expect(asked()).toEqual(["applications/check"]);

  // The server is reading the devices, so its list is enough from here.
  updates.connected = false;
  list.show(true);
  list.connectionChanged(false);
  expect(asked()).toHaveLength(1);
  updates.connected = true;
  list.connectionChanged(true);
  list.refresh();
  await vi.advanceTimersByTimeAsync(0);
  expect(asked()).toEqual(["applications/check", "applications/overview"]);
});

test("reads a device again after its dialog, unless it was removed there", async () => {
  const { list, request } = setup();
  list.show(true);
  await vi.advanceTimersByTimeAsync(0);
  for (const serial of ["SERIAL", "REMOVED"]) {
    list.leaveFor(serial);
    list.show(false);
    list.show(true);
    await vi.advanceTimersByTimeAsync(0);
  }
  expect(request.mock.calls).toEqual([
    ["applications/check", {}],
    ["applications/check", { device: "SERIAL" }],
    ["applications/overview", {}],
  ]);
});

test("a failed first read asks for the devices again", async () => {
  const { list, request, asked } = setup();
  request.mockRejectedValueOnce(new Error("No answer."));
  list.show(true);
  await vi.advanceTimersByTimeAsync(0);
  expect(list.error).toBe("No answer.");
  list.refresh();
  await vi.advanceTimersByTimeAsync(0);
  expect(asked()).toEqual(["applications/check", "applications/check"]);
  expect(list.error).toBe("");
});

test("a failed read keeps the list and stops following", async () => {
  const { list, request } = setup();
  request.mockResolvedValueOnce({ ...overview, remaining: 1 });
  request.mockRejectedValueOnce(new Error("No answer."));
  list.show(true);
  await vi.advanceTimersByTimeAsync(OVERVIEW_POLL_MS * 5);
  expect(request).toHaveBeenCalledTimes(2);
  expect(list.error).toBe("No answer.");
  expect(list.result?.applications).toEqual([row]);
  await list.load();
  expect(list.error).toBe("");
  expect(list.result?.remaining).toBe(0);
});

test("groups devices by application, and shows those with a newer package first", async () => {
  const { list, request } = setup(["A", "B"]);
  request.mockResolvedValue({
    ...overview,
    applications: [
      { ...row, device: "A", name: "counter", nice_name: "Counter" },
      {
        ...row,
        device: "B",
        name: "counter",
        nice_name: "Counter",
        update: "",
      },
      { ...row, device: "A", name: "vmd", nice_name: "", update: "" },
    ],
  });
  await list.load();
  const shown = () =>
    list.groups.map(
      ({ title, rows }) =>
        `${title}: ${rows.map((item) => item.device).join(" ")}`,
    );
  expect(list.showAll).toBe(false);
  expect(shown()).toEqual(["Counter: A"]);
  list.chosenAll = true;
  expect(shown()).toEqual(["Counter: A B", "vmd: A"]);
});

test("shows every application when there is no folder to compare with", async () => {
  const { list, request } = setup();
  expect(list.groups).toEqual([]);
  request.mockResolvedValue({ ...overview, folder: null });
  await list.load();
  expect(list.showAll).toBe(true);
  list.chosenAll = false;
  expect(list.showAll).toBe(false);
});

test("says something about every device that the groups leave out", async () => {
  const { list, request } = setup(["SERIAL", "EMPTY", "RELAY", "OFF", "NEW"]);
  expect(list.others).toHaveLength(5);
  expect(list.oldestRead).toBeNull();
  const read = { read_at: 2000, error: "", supported: true };
  request.mockResolvedValue({
    ...overview,
    devices: {
      SERIAL: read,
      EMPTY: { ...read, read_at: 1000 },
      RELAY: { read_at: null, error: "No support.", supported: false },
      OFF: { read_at: null, error: "No answer.", supported: true },
    },
  });
  await list.load();
  expect(
    list.others.map(({ device, text, failed }) => [
      device.serial,
      text,
      failed,
    ]),
  ).toEqual([
    ["EMPTY", "No applications are installed.", false],
    ["RELAY", "No support.", false],
    ["OFF", "No answer.", true],
    ["NEW", "Not read yet.", false],
  ]);
  expect(list.oldestRead).toBe(1000);
});

/** A list with an update for each device, and what the devices answer. */
function updates(...serials: string[]) {
  const context = setup(serials);
  const { list, updates: batch, request } = context;
  const installed = structuredClone(
    wireResults["device/acap-updates"],
  ) as unknown as AcapUpdate[];
  const progress = wireResults["updates/progress"];
  request.mockImplementation(async (command) =>
    command === "device/acap-updates" ? installed : progress,
  );
  batch.progress = progress;
  list.result = {
    ...overview,
    applications: serials.flatMap((device) => [
      { ...row, device },
      { ...row, device, name: "other", update: "" },
    ]),
  };
  return { ...context, batch, installed };
}

test("updates are selected from the start, and stay as the reader left them", async () => {
  const { list } = updates("A", "B");
  const selected = () => list.selected.map((item) => item.device);
  expect(selected()).toEqual(["A", "B"]);
  list.include(list.updatable[0], false);
  expect(selected()).toEqual(["B"]);
  list.result = { ...list.result! };
  expect(selected()).toEqual(["B"]);
  list.include(list.updatable[0], true);
  expect(selected()).toEqual(["A", "B"]);
  list.selectAll(false);
  expect(selected()).toEqual([]);
  // Devices that are read after the reader cleared the selection stay out of it.
  list.include(list.updatable[1], true);
  list.result = {
    ...list.result!,
    applications: [...list.result!.applications, { ...row, device: "C" }],
  };
  expect(selected()).toEqual(["B"]);
  list.selectAll(true);
  expect(selected()).toEqual(["A", "B", "C"]);
  // An application without a newer package is never included.
  expect(list.included(list.result.applications[1])).toBe(false);
});

test("sends what the devices answered in the review, once", async () => {
  const { list, batch, request, installed, asked } = updates("A", "B");
  const [found] = installed;
  batch.choose("application");
  batch.setPace({ mode: "parallel" });
  // The device has changed since the list was read, and still suits the package.
  found.version = "1.5.0";
  await list.prepare();
  expect(list.reviewedFrom).toBe("selected");
  expect(asked()).toEqual(["device/acap-updates", "device/acap-updates"]);
  await list.confirm();
  await list.confirm();
  const [candidate] = found.candidates;
  const sent = request.mock.calls.filter(
    ([command]) => command === "updates/start-applications",
  );
  expect(sent).toEqual([
    [
      "updates/start-applications",
      {
        updates: ["A", "B"].map((device) => ({
          device,
          filename: candidate.package.filename,
          digest: candidate.package.digest,
          version: "1.5.0",
          status: "Running",
          vendor: "Vendor",
          warnings: [],
        })),
        concurrency: 2,
        confirmed: true,
      },
    ],
  ]);
  expect(list.review).toBeNull();
  batch.dispose();
});

test("asks about one row, whatever is selected", async () => {
  const { list, batch } = updates("A", "B");
  list.selectAll(false);
  await list.prepare(list.updatable[1]);
  expect(list.reviewedFrom).toBe("B/example");
  expect(list.review?.updates.map(({ title }) => title)).toEqual([
    "Example on Camera B",
  ]);
  batch.close();
  expect(list.review).toBeNull();
  list.selectAll(false);
  await list.prepare();
  expect(list.review).toBeNull();
});

test("leaves out only the application that can no longer be updated", async () => {
  const { list, batch, installed } = updates("A");
  const [found] = installed;
  installed.push({ ...found, name: "other", update: "" });
  list.result = {
    ...list.result!,
    applications: list.result!.applications.map((item) => ({
      ...item,
      nice_name: "",
      update: "2.0.0",
    })),
  };
  await list.prepare();
  expect(list.review).toMatchObject({
    updates: [{ title: "example on Camera A", version: "2.0.0" }],
    leftOut: [
      {
        names: ["other on Camera A"],
        reason: "No newer package suits the device any longer.",
      },
    ],
    concurrency: 1,
  });
  // The server says why, when it knows; the application may also be gone.
  found.update = "";
  found.reason = "Version 2.0.0 is from another vendor, Other.";
  installed.pop();
  await list.prepare();
  expect(list.review).toBeNull();
  expect(batch.error).toBe(
    "example on Camera A: Version 2.0.0 is from another vendor, Other. " +
      "other on Camera A: No newer package suits the device any longer.",
  );
});
