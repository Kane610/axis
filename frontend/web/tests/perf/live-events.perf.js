// Measures main-thread cost while live events stream into an open event log.
// Run with `pnpm perf`; results are printed and saved as a test attachment.
// This is a measurement, not a pass/fail check, so it is not part of CI.
import { expect, test } from "@playwright/test";
import { openApp, select } from "../e2e/helpers.js";

const HISTORY = 1000;
const RATE = 50;
const SECONDS = 10;

function event(sequence) {
  return {
    topic: `tns1:Device/tnsaxis:IO/Port/${sequence % 8}`,
    topic_base: "tns1:Device/tnsaxis:IO/Port",
    source: "port",
    id: String(sequence % 8),
    state: sequence % 2 ? "1" : "0",
    data: { type: "state", value: sequence % 2 ? "1" : "0", sequence },
    received_at: 1767225600000 + sequence,
  };
}

// Main-thread time the browser spent, from the Chrome DevTools Protocol.
const CPU_METRICS = {
  TaskDuration: "taskMs",
  ScriptDuration: "scriptMs",
  LayoutDuration: "layoutMs",
  RecalcStyleDuration: "styleMs",
};

async function cpuMetrics(cdp) {
  const { metrics } = await cdp.send("Performance.getMetrics");
  return Object.fromEntries(
    metrics
      .filter(({ name }) => name in CPU_METRICS)
      .map(({ name, value }) => [CPU_METRICS[name], value * 1000]),
  );
}

async function startRecording(page, cdp) {
  page.__cpuStart = await cpuMetrics(cdp);
  await page.evaluate(() => {
    const record = { longTasks: [], frames: [] };
    window.__perf = record;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        record.longTasks.push(entry.duration);
    }).observe({ type: "longtask" });
    const frame = (time) => {
      record.frames.push(time);
      if (window.__perf === record) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

async function stopRecording(page, cdp) {
  const start = page.__cpuStart;
  const end = await cpuMetrics(cdp);
  const cpu = Object.fromEntries(
    Object.entries(end).map(([key, value]) => [
      key,
      Math.round(value - start[key]),
    ]),
  );
  const frames = await page.evaluate(() => {
    const { longTasks, frames } = window.__perf;
    window.__perf = null;
    const gaps = frames.slice(1).map((time, index) => time - frames[index]);
    const round = (value) => Math.round(value * 10) / 10;
    return {
      longTaskCount: longTasks.length,
      longTaskTotalMs: round(longTasks.reduce((sum, value) => sum + value, 0)),
      maxFrameGapMs: round(Math.max(0, ...gaps)),
      framesOver50Ms: gaps.filter((gap) => gap > 50).length,
      frames: frames.length,
    };
  });
  return { ...frames, ...cpu };
}

test("live events with the event log open", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Events", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  const stream = requests[1];
  const send = (sequence) =>
    stream.socket.send(
      JSON.stringify({
        id: stream.id,
        type: "events/event",
        result: event(sequence),
      }),
    );
  stream.socket.send(JSON.stringify({ id: stream.id, type: "events/ready" }));
  await expect(
    dialog.getByRole("status").filter({ hasText: "Live events" }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "View all events" }).click();
  const entries = page
    .getByRole("dialog", { name: "All events" })
    .locator(".live-events > li");

  // A burst that fills the history while the log is open.
  await startRecording(page, cdp);
  let started = Date.now();
  for (let sequence = 0; sequence < HISTORY; sequence += 1) send(sequence);
  await expect(entries).toHaveCount(HISTORY, { timeout: 60_000 });
  await expect(entries.first()).toContainText(`"sequence": ${HISTORY - 1}`, {
    timeout: 60_000,
  });
  const burst = {
    events: HISTORY,
    renderedAfterMs: Date.now() - started,
    ...(await stopRecording(page, cdp)),
  };

  // A steady stream with a full history.
  await startRecording(page, cdp);
  started = Date.now();
  const total = RATE * SECONDS;
  for (let index = 0; index < total; index += 1) {
    send(HISTORY + index);
    await page.waitForTimeout(1000 / RATE);
  }
  const last = HISTORY + total - 1;
  await expect(entries.first()).toContainText(`"sequence": ${last}`, {
    timeout: 60_000,
  });
  const steady = {
    eventsPerSecond: RATE,
    seconds: SECONDS,
    caughtUpAfterMs: Date.now() - started - SECONDS * 1000,
    ...(await stopRecording(page, cdp)),
  };

  const result = { burst, steady };
  console.log(JSON.stringify(result, null, 2));
  await testInfo.attach("live-events", {
    body: JSON.stringify(result, null, 2),
    contentType: "application/json",
  });
});
