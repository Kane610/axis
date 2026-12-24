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
        choices: [],
      },
      { ...row, device: "A", name: "vmd", nice_name: "", choices: [] },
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

const [own] = row.choices;
const other = {
  filename: "other.eap",
  version: "3.0.0",
  vendor: "Other",
  caution: "Version 3.0.0 is from another vendor, Other.",
};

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
  const nothing = { name: "other", update: "", choices: [] };
  const rows = serials.map((device) => ({ ...row, device }));
  list.result = {
    ...overview,
    applications: rows.flatMap((item) => [item, { ...item, ...nothing }]),
  };
  const started = () =>
    request.mock.calls.filter(
      ([command]) => command === "updates/start-applications",
    );
  return { ...context, batch, installed, rows, started };
}

test("updates are selected from the start, and stay as the reader left them", async () => {
  const { list, rows } = updates("A", "B");
  const selected = () => list.selected.map((item) => item.device);
  expect(selected()).toEqual(["A", "B"]);
  list.include(rows[0], false);
  expect(selected()).toEqual(["B"]);
  list.result = { ...list.result! };
  expect(selected()).toEqual(["B"]);
  list.include(rows[0], true);
  expect(selected()).toEqual(["A", "B"]);
  list.selectAll(false);
  expect(selected()).toEqual([]);
  // Devices that are read after the reader cleared the selection stay out of it.
  list.include(rows[1], true);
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

test("a search narrows the list, and what is selected and updated", async () => {
  const { list, batch, asked } = updates("A", "B");
  const shown = () =>
    list.groups.flatMap(({ rows }) =>
      rows.map((item) => `${item.device} ${item.name}`),
    );
  const selected = () => list.selected.map((item) => item.device);
  list.chosenAll = true;
  expect(shown()).toHaveLength(4);
  batch.search = "camera b";
  expect(shown()).toEqual(["B example", "B other"]);
  expect(selected()).toEqual(["B"]);
  await list.prepare();
  expect(asked()).toEqual(["device/acap-updates"]);
  expect(list.review?.updates).toHaveLength(1);
  list.clearReview();
  // The bar only changes what is shown.
  list.selectAll(false);
  expect(selected()).toEqual([]);
  batch.search = "";
  expect(selected()).toEqual(["A"]);
  batch.search = "other";
  expect(shown()).toEqual(["A other", "B other"]);
  batch.search = "example";
  list.selectAll(true);
  batch.search = "";
  expect(selected()).toEqual(["A", "B"]);
});

test("selecting during a search takes the packages that need no caution", () => {
  const { list, batch } = updates("A", "B");
  const both = (device: string) => ({ ...row, device, choices: [other, own] });
  list.result = { ...list.result!, applications: [both("A"), both("B")] };
  list.choose(both("A"), other.filename);
  list.choose(both("B"), other.filename);
  batch.search = "camera a";
  list.selectAll(true);
  batch.search = "";
  expect(list.selected.map((item) => list.packageFor(item)?.version)).toEqual([
    "2.0.0",
    "3.0.0",
  ]);
});

test("a package from another vendor is only taken when the reader chooses it", () => {
  const { list } = updates("A", "B");
  const both = { ...row, device: "A", choices: [other, own] };
  const alone = { ...row, device: "B", update: "", choices: [other] };
  list.result = { ...list.result!, applications: [both, alone] };
  const chosen = () =>
    list.selected.map((item) => [item.device, list.packageFor(item)?.version]);
  // Both need attention, but nothing is chosen for the second.
  expect(list.groups[0].rows).toEqual([both, alone]);
  expect(chosen()).toEqual([["A", "2.0.0"]]);
  expect(list.packageFor(alone)).toBeNull();
  list.include(alone, true);
  expect(chosen()).toEqual([["A", "2.0.0"]]);

  list.choose(both, other.filename);
  list.choose(alone, other.filename);
  expect(chosen()).toEqual([
    ["A", "3.0.0"],
    ["B", "3.0.0"],
  ]);
  // Clear selection keeps what was chosen, and Select all eligible does not.
  list.selectAll(false);
  list.include(alone, true);
  expect(chosen()).toEqual([["B", "3.0.0"]]);
  list.selectAll(true);
  expect(chosen()).toEqual([["A", "2.0.0"]]);
});

test("a release can be chosen for all devices of an application", () => {
  const { list } = updates("A", "B", "C", "D");
  const show = (...applications: typeof overview.applications) => {
    list.result = { ...list.result!, applications };
    return list.groups[0];
  };
  const on = (device: string, ...choices: typeof row.choices) => ({
    ...row,
    device,
    choices,
  });
  const labels = (group: (typeof list.groups)[0]) =>
    list.groupChoices(group).map(({ label }) => label);
  // One device, or the same default everywhere, leaves nothing to choose.
  expect(labels(show(on("A", other, own)))).toEqual([]);
  expect(labels(show(on("A", own), on("B", own)))).toEqual([]);
  expect(labels(show(on("A", other), on("B", other)))).toEqual([
    "3.0.0 · Other",
  ]);

  // The same release has another file on B, and D already has the newest.
  const file = { ...other, filename: "other_aarch64.eap", caution: "" };
  const middle = { ...own, filename: "middle.eap", version: "2.5.0" };
  const group = show(
    on("A", other, own),
    on("B", file, middle),
    on("C", own),
    on("D"),
  );
  expect(labels(group)).toEqual(["3.0.0 · Other", "2.5.0", "2.0.0"]);
  expect(list.groupChoice(group)).toBe("");
  list.selectAll(false);
  list.chooseForAll(group, list.groupChoices(group)[0].value);
  expect(
    list.selected.map((item) => [item.device, list.packageFor(item)?.filename]),
  ).toEqual([
    ["A", "other.eap"],
    ["B", "other_aarch64.eap"],
  ]);
  expect(list.groupChoice(show(on("A", other, own), on("B", file)))).toBe(
    "3.0.0 Other",
  );
  // Two vendors with the same version are told apart, with or without caution.
  const twin = { ...other, filename: "twin.eap", vendor: "Third", caution: "" };
  expect(labels(show(on("A", file, twin), on("B", file, twin)))).toEqual([
    "3.0.0 · Other",
    "3.0.0 · Third",
  ]);
});

test("sends what the devices answered in the review, once", async () => {
  const { list, batch, installed, started, asked } = updates("A", "B");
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
  expect(started()).toEqual([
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
          install_warnings: [],
        })),
        concurrency: 2,
        replace: false,
        confirmed: true,
      },
    ],
  ]);
  expect(list.review).toBeNull();
  batch.dispose();
});

test("removing an application first is agreed to for one review at a time", async () => {
  const { list, batch, installed, rows, started } = updates("A");
  const [found] = installed;
  const [candidate] = found.candidates;
  found.choices.push(other);
  found.candidates.push({
    ...candidate,
    package: { ...candidate.package, filename: other.filename },
    warnings: ["Vendor differs."],
    replacement: { warnings: ["Unsigned."], findings: [] },
  });
  const both = { ...rows[0], choices: [other, own] };
  list.result = { ...list.result!, applications: [both] };
  list.choose(both, other.filename);
  await list.prepare();
  list.replace = true;
  await list.confirm();
  expect(started()[0][1]).toMatchObject({
    updates: [
      {
        filename: other.filename,
        warnings: ["Vendor differs."],
        install_warnings: ["Unsigned."],
      },
    ],
    replace: true,
  });
  await list.prepare();
  expect(list.replace).toBe(false);
  // A package that cannot be installed as a new one has nothing to agree to.
  delete found.candidates[1].replacement;
  await list.prepare();
  expect(list.review?.updates[0].selection.install_warnings).toEqual([]);
  batch.dispose();
});

test("asks about one row, whatever is selected", async () => {
  const { list, batch, rows } = updates("A", "B");
  list.selectAll(false);
  await list.prepare(rows[1]);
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

test("a review that was cancelled does not take away the next one", async () => {
  const { list, batch, request, rows } = updates("A", "B");
  let fail!: (error: Error) => void;
  request.mockReturnValueOnce(
    new Promise((_, reject) => {
      fail = reject;
    }),
  );
  const cancelled = list.prepare(rows[0]);
  batch.close();
  await batch.show();
  await list.prepare(rows[1]);
  fail(new Error("Offline."));
  await cancelled;
  expect(list.review?.updates.map(({ title }) => title)).toEqual([
    "Example on Camera B",
  ]);
  expect(batch.error).toBe("");
  batch.close();
});

test("leaves out only the application that can no longer be updated", async () => {
  const { list, batch, installed, rows } = updates("A");
  const [found] = installed;
  installed.push({ ...found, name: "other", choices: [] });
  const applications = ["example", "other"].map((name) => ({
    ...rows[0],
    name,
    nice_name: "",
  }));
  list.result = { ...list.result!, applications };
  await list.prepare();
  const reason = "Version 2.0.0 is no longer an update for it.";
  expect(list.review).toMatchObject({
    updates: [{ title: "example on Camera A", version: "2.0.0" }],
    leftOut: [{ names: ["other on Camera A"], reason }],
    concurrency: 1,
  });
  // The server says why, when it knows; the application may also be gone.
  found.choices = [];
  found.reason = "Version 2.0.0 is built for armv7hf, not aarch64.";
  installed.pop();
  await list.prepare();
  expect(list.review).toBeNull();
  expect(batch.error).toBe(
    `example on Camera A: ${reason} ${found.reason} other on Camera A: ${reason}`,
  );
});
