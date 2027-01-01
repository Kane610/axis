import { afterEach, expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import type { Device, UpdateJob, UpdateProgress } from "../src/data/devices";
import { UpdatesController, type UpdateKind } from "../src/features/updates";

const empty: UpdateProgress = {
  revision: 0,
  jobs: [],
  concurrency: 1,
  server_time: 10000,
};

function job(
  stage: UpdateJob["stage"],
  id = "job",
  kind: UpdateKind = "firmware",
): UpdateJob {
  const running = ["queued", "waiting", "responding", "verifying"];
  return {
    id,
    stage,
    kind,
    device: "A",
    name: kind === "application" ? "Counter" : "",
    version: "12.10",
    previous_version: "12.0",
    filename: "P_12_10.bin",
    started_at: stage === "queued" ? null : 1000,
    finished_at: running.includes(stage) ? null : 62000,
    message: "",
    upload_message: "",
    responded_at: null,
    removed: false,
  };
}

function setup() {
  vi.useFakeTimers();
  const connection = new AxisConnection(vi.fn());
  const request = vi.spyOn(connection, "callWS").mockResolvedValue(empty);
  const host = {
    requestUpdate: vi.fn(),
    devices: () =>
      ["A", "B", "C"].map((serial) => ({
        serial,
        alias: `Camera ${serial}`,
      })) as Device[],
    focusTrigger: vi.fn(),
  };
  const updates = new UpdatesController(connection, host);
  const part = () => ({
    refresh: vi.fn(),
    clearReview: vi.fn(),
    connectionChanged: vi.fn(),
  });
  const firmware = part();
  const applications = part();
  updates.add("firmware", firmware);
  updates.add("application", applications);
  updates.connectionChanged(true);
  /** Send a batch, as a part does when its review is confirmed. */
  const start = () =>
    updates.start(() =>
      connection.callWS("updates/start-firmware", {
        updates: [],
        concurrency: 1,
        confirmed: true,
      }),
    );
  const sent = (command: string) =>
    request.mock.calls.filter(([name]) => name === command).length;
  return { updates, request, host, firmware, applications, start, sent };
}

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

test("progress survives closing, freezes completed timers, and supports skipping queued jobs", async () => {
  const { updates, request, host } = setup();
  await updates.show();
  const queued = job("queued");
  request.mockResolvedValueOnce({ ...empty, jobs: [queued] });
  await updates.refresh();
  expect(updates.running).toBe(true);
  expect(updates.elapsed(queued)).toBe("Not started");
  expect(updates.elapsed(job("updated"))).toBe("01:01");
  updates.close();
  expect(host.focusTrigger).toHaveBeenCalled();
  expect(updates.progress?.jobs).toEqual([queued]);
  request.mockResolvedValueOnce({ ...empty, jobs: [queued] });
  await updates.show();
  await updates.skip("job");
  expect(request).toHaveBeenCalledWith("updates/skip", { job: "job" });
  await updates.skip(null);
  expect(request).toHaveBeenCalledWith("updates/skip", { job: null });
  updates.close();
});

test("a batch shows in its own part, and holds back the other", async () => {
  const { updates } = setup();
  await updates.show();
  updates.progressChanged({
    ...empty,
    revision: 1,
    jobs: [job("waiting", "job", "application")],
  });
  expect(updates.part).toBe("firmware");
  expect(updates.batchView).toBe(false);
  expect(updates.locked).toBe(true);
  updates.close();
  await updates.show();
  expect(updates.part).toBe("application");
  expect(updates.batchView).toBe(true);

  updates.progressChanged({
    ...empty,
    revision: 2,
    jobs: [job("failed", "job", "application")],
  });
  updates.part = "firmware";
  expect(updates.locked).toBe(false);
  await updates.show();
  expect(updates.part).toBe("application");
  // Once it is dismissed, the dialog opens where it was left.
  updates.back();
  updates.part = "firmware";
  await updates.show();
  expect(updates.part).toBe("firmware");
  updates.dispose();
});

test("a search finds devices, and ends with its part and with the dialog", async () => {
  const { updates } = setup();
  await updates.show();
  const found = (...texts: string[]) =>
    ["A", "B", "ACCC8E000001"].filter((serial) =>
      updates.finds(serial, ...texts),
    );
  expect(found()).toHaveLength(3);
  updates.search = " camera b ";
  expect(found()).toEqual(["B"]);
  // A device that is not saved any more is still found by its serial.
  updates.search = "accc8e";
  expect(found()).toEqual(["ACCC8E000001"]);
  updates.search = "p32";
  expect(found("P3265")).toHaveLength(3);
  updates.choose("firmware");
  expect(updates.search).toBe("p32");
  updates.choose("application");
  expect(updates.search).toBe("");
  updates.search = "p32";
  updates.close();
  await updates.show();
  expect(updates.search).toBe("");
  updates.close();
});

test("a batch that ends has its part read again", async () => {
  const { updates, firmware, applications } = setup();
  await updates.show();
  firmware.refresh.mockClear();
  applications.refresh.mockClear();
  const running = job("waiting", "job", "application");
  updates.progressChanged({ ...empty, revision: 1, jobs: [running] });
  updates.progressChanged({
    ...empty,
    revision: 2,
    jobs: [job("updated", "job", "application")],
  });
  expect(applications.refresh).toHaveBeenCalledTimes(1);
  expect(firmware.refresh).not.toHaveBeenCalled();
  updates.dispose();
});

test("a review ends when it is sent, left or cut off", async () => {
  const { updates, request, firmware, start } = setup();
  await updates.show();
  const dropped = () => {
    const { length } = firmware.clearReview.mock.calls;
    firmware.clearReview.mockClear();
    return length > 0;
  };
  dropped();
  await start();
  expect(dropped()).toBe(true);
  request.mockRejectedValueOnce(new Error("Connection lost."));
  await start();
  expect(dropped()).toBe(true);
  updates.close();
  expect(dropped()).toBe(true);
  // A batch from another browser may cover the review until it is left.
  updates.back();
  expect(dropped()).toBe(true);
  updates.connectionChanged(false);
  expect(dropped()).toBe(true);
  updates.dispose();
});

test("a review says how many devices are updated at the same time", async () => {
  const { updates } = setup();
  await updates.show();
  const devices = ["A", "B", "C"];
  const read = vi.fn(async (device: string) => [device, device]);
  const concurrency = async (count = devices.length) =>
    (await updates.prepare(devices.slice(0, count), read))?.concurrency;
  expect(await concurrency()).toBe(1);
  updates.setPace({ mode: "parallel" });
  expect(await concurrency()).toBe(2);
  expect(await concurrency(1)).toBe(1);
  updates.setPace({ limit: "all" });
  expect(await concurrency()).toBe(3);
  // Updating firmware restarts devices, so each part has its own choice.
  updates.choose("application");
  expect(await concurrency()).toBe(1);
  updates.choose("firmware");
  expect(await concurrency()).toBe(3);
  read.mockClear();
  for (const limit of ["0", "1.5", ""]) {
    updates.setPace({ limit });
    expect(await updates.prepare(devices, read)).toBeNull();
    expect(updates.error).toContain("whole number");
    // A message stays with the part where it appeared.
    updates.choose("firmware");
    expect(updates.error).toBe("");
  }
  expect(await updates.prepare([], read)).toBeNull();
  expect(read).not.toHaveBeenCalled();
  updates.close();
});

test("a review reads a few devices at a time, and keeps their order", async () => {
  const { updates } = setup();
  await updates.show();
  const devices = ["1", "2", "3", "4", "5", "6"];
  const answers = new Map<string, () => void>();
  const read = vi.fn(
    (device: string) =>
      new Promise<string[]>((resolve) =>
        answers.set(device, () => resolve([device])),
      ),
  );
  const review = updates.prepare(devices, read);
  expect(updates.reading).toBe(true);
  expect(read).toHaveBeenCalledTimes(4);
  answers.get("4")!();
  await vi.advanceTimersByTimeAsync(0);
  expect(read).toHaveBeenCalledTimes(5);
  for (const device of ["3", "2", "1", "5"]) answers.get(device)!();
  await vi.advanceTimersByTimeAsync(0);
  answers.get("6")!();
  expect(await review).toEqual({
    updates: devices,
    leftOut: [],
    concurrency: 1,
  });
  expect(updates.reading).toBe(false);
  updates.close();
});

test("reading devices for a review never holds the dialog open", async () => {
  const { updates, host } = setup();
  await updates.show();
  const answers: (() => void)[] = [];
  const read = vi.fn(
    (device: string) =>
      new Promise<string[]>((resolve) => answers.push(() => resolve([device]))),
  );
  const cancelled = updates.prepare(["1", "2", "3", "4", "5"], read);
  expect(updates.locked).toBe(true);
  updates.close();
  expect(updates.open).toBe(false);
  expect(updates.reading).toBe(false);
  expect(host.focusTrigger).toHaveBeenCalledTimes(1);

  // Another review can start at once, and the late answers do not touch it.
  await updates.show();
  const review = updates.prepare(["6"], read);
  for (const answer of answers.slice(0, 4)) answer();
  expect(await cancelled).toBeNull();
  expect(updates.reading).toBe(true);
  expect(read).toHaveBeenCalledTimes(5);
  answers[4]();
  expect(await review).toMatchObject({ updates: ["6"] });
  expect(updates.error).toBe("");
  updates.close();
});

test("going to the other part ends the reading for a review", async () => {
  const { updates } = setup();
  await updates.show();
  let fail!: (error: Error) => void;
  const review = updates.prepare(
    ["A"],
    () =>
      new Promise<string[]>((_, reject) => {
        fail = reject;
      }),
  );
  updates.choose("application");
  expect(updates.locked).toBe(false);
  fail(new Error("Offline."));
  expect(await review).toBeNull();
  expect(updates.error).toBe("");
  updates.close();
});

test("sending to the server holds the dialog open until it answers", async () => {
  const { updates, request, start } = setup();
  await updates.show();
  let answer!: (progress: UpdateProgress) => void;
  request.mockReturnValueOnce(
    new Promise<UpdateProgress>((resolve) => {
      answer = resolve;
    }),
  );
  const sending = start();
  updates.close();
  expect(updates.open).toBe(true);
  answer(empty);
  await sending;
  updates.close();
  expect(updates.open).toBe(false);
});

test("a device that cannot be reviewed is left out, with the reason", async () => {
  const { updates } = setup();
  await updates.show();
  updates.setPace({ mode: "parallel", limit: "all" });
  const reasons: Record<string, string> = { A: "Offline.", C: "Offline." };
  const read = async (device: string) => {
    if (reasons[device]) throw new Error(reasons[device]);
    return [device];
  };
  expect(await updates.prepare(["A", "B", "C"], read)).toEqual({
    updates: ["B"],
    leftOut: [{ names: ["Camera A", "Camera C"], reason: "Offline." }],
    concurrency: 1,
  });
  expect(updates.error).toBe("");
  // One of a device's updates can be left out, and the others kept.
  expect(
    await updates.prepare(["B"], async (device, leaveOut) => {
      leaveOut("Counter on Camera B", "Changed.");
      return [device];
    }),
  ).toEqual({
    updates: ["B"],
    leftOut: [{ names: ["Counter on Camera B"], reason: "Changed." }],
    concurrency: 1,
  });
  reasons.B = "Not committed.";
  expect(await updates.prepare(["A", "B", "C"], read)).toBeNull();
  expect(updates.error).toBe(
    "Camera A, Camera C: Offline. Camera B: Not committed.",
  );
  updates.close();
});

test("failed progress reads block updates until a successful refresh, without retrying a submission", async () => {
  const { updates, request, start, sent } = setup();
  await updates.show();
  request.mockRejectedValueOnce(new Error("connection lost"));
  await start();
  expect(updates.error).toContain("server may have received");
  await vi.advanceTimersByTimeAsync(2000);
  expect(sent("updates/start-firmware")).toBe(1);
  request.mockRejectedValueOnce(new Error("offline"));
  await updates.refresh();
  expect(updates.locked).toBe(true);
  expect(updates.progressError).toBe("offline");
  await start();
  expect(sent("updates/start-firmware")).toBe(1);
  await updates.refresh();
  expect(updates.locked).toBe(false);
  updates.close();
});

test("repeated failed progress polls keep re-rendering elapsed times", async () => {
  const { updates, request, host } = setup();
  await updates.show();
  request.mockRejectedValue(new Error("offline"));
  await updates.refresh();
  expect(updates.progressError).toBe("offline");
  host.requestUpdate.mockClear();
  await vi.advanceTimersByTimeAsync(1000);
  expect(host.requestUpdate).toHaveBeenCalled();
  updates.close();
});

test("disconnect invalidates an unfinished review and reconnect reloads server progress", async () => {
  const { updates } = setup();
  await updates.show();
  const answers: (() => void)[] = [];
  const read = vi.fn(
    (device: string) =>
      new Promise<string[]>((resolve) => answers.push(() => resolve([device]))),
  );
  const preparing = updates.prepare(["1", "2", "3", "4", "5"], read);
  expect(updates.locked).toBe(true);
  updates.connectionChanged(false);
  expect(updates.reading).toBe(false);
  for (const answer of answers) answer();
  expect(await preparing).toBeNull();
  expect(updates.error).toBe("");
  expect(await updates.prepare(["1"], read)).toBeNull();
  // Nobody will see the review, so the fifth device is not read.
  expect(read).toHaveBeenCalledTimes(4);
  updates.connectionChanged(true);
  await vi.advanceTimersByTimeAsync(0);
  expect(updates.progress).toEqual(empty);
  expect(await updates.prepare(["1"], async () => ["review"])).toMatchObject({
    updates: ["review"],
  });
  updates.dispose();
});

test("an older progress response cannot overwrite a just-submitted batch", async () => {
  const { updates, request, start } = setup();
  await updates.show();
  let resolve!: (value: UpdateProgress) => void;
  request.mockReturnValueOnce(
    new Promise<UpdateProgress>((done) => {
      resolve = done;
    }),
  );
  const refreshing = updates.refresh();
  const queued = { ...empty, jobs: [job("queued", "new")] };
  request.mockResolvedValueOnce(queued);
  await start();
  resolve(empty);
  await refreshing;
  expect(updates.progress).toEqual(queued);
  expect(updates.running).toBe(true);
  updates.close();
});

test("disposing during a progress read does not restart polling", async () => {
  const { updates, request, firmware } = setup();
  await updates.show();
  let resolve!: (value: UpdateProgress) => void;
  request.mockReturnValueOnce(
    new Promise<UpdateProgress>((done) => {
      resolve = done;
    }),
  );
  const refreshing = updates.refresh();
  updates.dispose();
  expect(firmware.connectionChanged).toHaveBeenLastCalledWith(false);
  resolve(empty);
  await refreshing;
  expect(vi.getTimerCount()).toBe(0);
});

test.each([
  [["waiting"], "running"],
  [["updated"], "completed"],
  [["failed", "skipped"], "failed"],
  [["updated", "failed"], "attention"],
  [["unknown"], "attention"],
  [["awaiting_commit"], "attention"],
  [["skipped"], "skipped"],
] as const)("summarizes batch %s as %s", async (stages, indicator) => {
  const { updates } = setup();
  await updates.show();
  updates.progressChanged({
    ...empty,
    revision: 1,
    jobs: stages.map((stage, index) => job(stage, String(index))),
  });
  expect(updates.indicator).toBe(indicator);
  expect(updates.batchView).toBe(true);
  updates.connectionChanged(false);
  expect(updates.indicator).toBe("unavailable");
  updates.dispose();
});

test("closed panes keep polling; pushed responses win over older reads and completion persists", async () => {
  const { updates, request } = setup();
  await updates.show();
  const running = { ...empty, revision: 1, jobs: [job("waiting")] };
  request.mockResolvedValue(running);
  updates.progressChanged(running);
  updates.close();
  const before = request.mock.calls.length;
  await vi.advanceTimersByTimeAsync(1000);
  expect(request.mock.calls.length).toBeGreaterThan(before);
  const complete = { ...running, revision: 3, jobs: [job("updated")] };
  updates.progressChanged(complete);
  updates.progressChanged({ ...running, revision: 2 });
  expect(updates.indicator).toBe("completed");
  expect(updates.duration).toBe("01:01");
  expect(updates.progressLabel).toBe("Updates: completed");
  expect(updates.open).toBe(false);
  request.mockResolvedValue(complete);
  await updates.show();
  expect(updates.batchView).toBe(true);
  updates.back();
  expect(updates.batchView).toBe(false);
  expect(updates.indicator).toBe("idle");
  updates.dispose();
});

test("rechecks unresolved outcomes using reads only and surfaces failed submissions", async () => {
  const { updates, request, sent } = setup();
  await updates.show();
  updates.progressChanged({ ...empty, revision: 1, jobs: [job("unknown")] });
  expect(updates.canRecheck).toBe(true);
  request.mockResolvedValueOnce({
    ...empty,
    revision: 2,
    jobs: [job("verifying")],
  });
  await updates.recheck();
  expect(request).toHaveBeenLastCalledWith("updates/recheck", {});
  expect(updates.running).toBe(true);
  await updates.recheck();
  expect(sent("updates/recheck")).toBe(1);
  updates.progressChanged({ ...empty, revision: 3, jobs: [job("unknown")] });
  request.mockRejectedValueOnce(new Error("Cannot verify now"));
  await updates.recheck();
  expect(updates.error).toBe("Cannot verify now");
  expect(updates.indicator).toBe("unavailable");
  expect(sent("updates/start-firmware")).toBe(0);
  updates.dispose();
});

test("a stale failed poll cannot replace a newer notification with unavailable status", async () => {
  const { updates, request } = setup();
  await updates.show();
  let reject!: (error: Error) => void;
  request.mockReturnValueOnce(
    new Promise((_, fail) => {
      reject = fail;
    }),
  );
  const refreshing = updates.refresh();
  const updated = { ...empty, revision: 1, jobs: [job("updated")] };
  updates.progressChanged(updated);
  reject(new Error("Old request failed"));
  await refreshing;
  expect(updates.indicator).toBe("completed");
  expect(updates.progressError).toBe("");
  request.mockImplementationOnce(() => {
    throw new Error("Read failed");
  });
  await updates.refresh();
  expect(updates.indicator).toBe("unavailable");
  request.mockResolvedValueOnce(updated);
  await updates.refresh();
  expect(updates.indicator).toBe("completed");
  updates.dispose();
});
