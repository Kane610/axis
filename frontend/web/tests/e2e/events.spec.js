import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openApp, select, viewStatus } from "./helpers.js";

test("shows live events only while the Events view is open and resumes on reconnect", async ({
  page,
}) => {
  await page.clock.install();
  await page.emulateMedia({ colorScheme: "light" });
  const { requests, sockets } = await openApp(page);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  const indicator = viewStatus(dialog, "Events");
  await expect(indicator).toHaveAttribute("state", "none");
  await expect(indicator).toHaveCSS("background-color", "rgb(186, 197, 210)");
  await dialog.getByRole("button", { name: "Events", exact: true }).click();
  await expect(
    dialog.getByRole("heading", { name: "Events", level: 3 }),
  ).toBeVisible();
  await expect.poll(() => requests.length).toBe(2);
  const stream = requests[1];
  expect(stream).toMatchObject({ type: "device/events-start", device: "A" });
  await dialog.getByRole("button", { name: "View all events" }).click();
  const log = page.getByRole("dialog", { name: "All events" });
  await expect(log.getByText("No events received yet.")).toBeVisible();
  await expect(log.getByRole("button", { name: "Download" })).toHaveCount(0);
  await log.getByRole("button", { name: "Close" }).click();
  stream.socket.send(JSON.stringify({ id: stream.id, type: "events/ready" }));
  await expect(dialog.getByText("Live events")).toBeVisible();
  await expect(indicator).toHaveAttribute("state", "fetching");
  stream.socket.send(
    JSON.stringify({
      id: stream.id,
      type: "events/event",
      result: { topic: "custom/event", state: "on" },
    }),
  );
  await expect(
    dialog.getByRole("button", { name: "custom event" }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "View all events" }).click();
  await expect(log.locator(".log")).toContainText("custom/event");
  await log.getByRole("button", { name: "Close" }).click();
  await expect(indicator).toHaveAttribute("state", "fresh");
  await expect(indicator).toHaveCSS("background-color", "rgb(0, 107, 60)");
  sockets[0].close({ code: 1001 });
  await expect(dialog.getByText("Connecting to event stream…")).toBeVisible();
  await expect(indicator).toHaveAttribute("state", "fetching");
  await page.clock.fastForward(2100);
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/events-start",
    device: "A",
  });
  requests[2].socket.send(
    JSON.stringify({ id: requests[2].id, type: "events/ready" }),
  );
  await expect(dialog.getByText("Live events")).toBeVisible();
  await dialog.getByRole("button", { name: "View all events" }).click();
  await expect(log.locator(".log")).toContainText("custom/event");
  await log.getByRole("button", { name: "Close" }).click();
  await expect(indicator).toHaveAttribute("state", "fetching");
  requests[2].socket.send(
    JSON.stringify({
      id: requests[2].id,
      type: "events/event",
      result: { topic: "another/event" },
    }),
  );
  await expect(indicator).toHaveAttribute("state", "fresh");
  requests[2].socket.send(
    JSON.stringify({
      id: requests[2].id,
      error: { code: "events", message: "Stream failed." },
    }),
  );
  await expect(dialog.getByRole("alert")).toHaveText("Stream failed.");
  await expect(indicator).toHaveAttribute("state", "error");
  await dialog.getByRole("button", { name: "Retry" }).click();
  await expect.poll(() => requests.length).toBe(4);
  await expect(dialog.getByRole("button", { name: "Retry" })).toHaveCount(0);
  requests[3].socket.send(
    JSON.stringify({
      id: requests[3].id,
      type: "events/transport",
      result: "websocket",
    }),
  );
  requests[3].socket.send(
    JSON.stringify({ id: requests[3].id, type: "events/reconnecting" }),
  );
  requests[3].socket.send(
    JSON.stringify({
      id: requests[3].id,
      type: "events/transport",
      result: "rtsp",
    }),
  );
  requests[3].socket.send(
    JSON.stringify({ id: requests[3].id, type: "events/ready" }),
  );
  await expect(
    dialog.getByText("Live events via RTSP (WebSocket failed)"),
  ).toBeVisible();
  requests[3].socket.send(
    JSON.stringify({
      id: requests[3].id,
      type: "events/dropped",
      result: 1500,
    }),
  );
  await expect(dialog.locator(".events-dropped")).toHaveText(
    "1,500 events were dropped because events arrived faster than they could be shown.",
  );
  requests[3].socket.send(
    JSON.stringify({
      id: requests[3].id,
      error: { code: "events", message: "Stream failed." },
    }),
  );
  await expect(dialog.getByRole("alert")).toHaveText("Stream failed.");
  await dialog.getByRole("button", { name: "Events", exact: true }).click();
  await expect.poll(() => requests.length).toBe(5);
  await expect(dialog.locator(".events-dropped")).toHaveCount(0);
  await expect(indicator).toHaveAttribute("state", "fetching");
  await dialog.getByRole("button", { name: "Device information" }).click();
  await expect
    .poll(() =>
      requests.some((request) => request.type === "device/events-stop"),
    )
    .toBe(true);
  await expect(dialog.locator("axis-card .log")).toHaveCount(0);
  await expect(indicator).toHaveAttribute("state", "none");
});

test("groups live events by topic base and opens updating event histories", async ({
  page,
}) => {
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Events", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  const stream = requests[1];
  const send = (result) =>
    stream.socket.send(
      JSON.stringify({ id: stream.id, type: "events/event", result }),
    );
  stream.socket.send(JSON.stringify({ id: stream.id, type: "events/ready" }));
  const pir = (id, state, operation = "Changed") => ({
    topic_base: "tnsaxis:Sensor/PIR",
    topic: "tnsaxis:Sensor/PIR",
    source: "sensor",
    id,
    state,
    operation,
    library: { support: "supported", active: state === "1", rule: "value" },
    received_at: Date.UTC(2026, 0, 1, 12, 0, Number(id)),
  });
  send(pir("1", "1", "Initialized"));
  send(pir("2", "0", "Initialized"));
  send({ topic_base: "tnsaxis:Audio", topic: "tnsaxis:Audio", state: "other" });
  send({
    topic_base: "unknown",
    topic: "custom/first",
    state: "unknown",
    library: { support: "unsupported" },
  });
  send({ topic_base: "unknown", topic: "custom/second", state: "unknown2" });
  const list = dialog.getByRole("list", { name: "Event topics" });
  const buttons = list.getByRole("button");
  await expect(buttons).toHaveCount(5);
  await expect(buttons.first()).toHaveAccessibleName("View all events");
  await expect(
    list.locator('[data-live-event-topic="custom/first"]'),
  ).toContainText("Not supported by the library");
  await expect(
    list.locator('[data-live-event-topic="custom/second"]'),
  ).not.toContainText("Not supported");
  const sensor = list.locator('[data-live-event-topic="tnsaxis:Sensor/PIR"]');
  await expect(sensor).toContainText("2 events, last at");
  await sensor.click();
  const modal = page.getByRole("dialog", { name: "Sensor PIR" });
  const sources = modal.getByRole("list", { name: "Event sources" });
  await expect(sources.getByRole("button")).toHaveCount(2);
  const first = sources.locator('[data-event-source="Sensor 1"]');
  const second = sources.locator('[data-event-source="Sensor 2"]');
  await expect(first).toContainText("Library: active (from value)");
  await expect(second).toContainText("Library: inactive (from value)");
  await expect(first.getByRole("button")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(modal.locator(".event-support")).toContainText("Supported");
  const raw = modal.getByRole("region", { name: "Latest event" });
  await expect(raw).toContainText("Latest event from Sensor 1");
  await expect(raw.locator("pre")).toContainText('"state": "1"');
  await expect(modal.locator(".log")).toHaveCount(0);
  await second.click();
  await expect(second.getByRole("button")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(raw.locator("pre")).toContainText('"state": "0"');
  send(pir("2", "1"));
  await expect(raw.locator("pre")).toContainText('"state": "1"');
  await expect(second).toContainText("2 events");
  const earlier = modal.getByRole("region", { name: "Earlier events" });
  await expect(earlier.locator(".log li")).toHaveCount(1);
  await expect(earlier.locator("summary")).toContainText(
    'Sensor 2 · state "0" · Initialized · Library: inactive (from value)',
  );
  await expect(earlier.locator("pre")).toBeHidden();
  await earlier.locator("summary").click();
  await expect(earlier.locator("pre")).toContainText('"state": "0"');
  await expect(modal.getByText("Topic: tnsaxis:Sensor/PIR")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await expect(sensor).toBeFocused();
  await list.getByRole("button", { name: "View all events" }).click();
  const all = page.getByRole("dialog", { name: "All events" });
  await expect(all.locator(".log li")).toHaveCount(6);
  await expect(all.locator(".log summary").first()).toContainText(
    'Sensor PIR · Sensor 2 · state "1" · Changed',
  );
  await expect(all.locator(".log")).toContainText('"state": "other"');
  await all.getByRole("button", { name: "Close" }).click();
  await expect(
    list.getByRole("button", { name: "View all events" }),
  ).toBeFocused();
});

test("saves the event log, and one topic's events, as a file", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 24, 22, 54, 10));
  const { requests } = await openApp(page);
  await select(page, "A", requests, 1);
  const dialog = page.getByRole("dialog", { name: "Camera A" });
  await dialog.getByRole("button", { name: "Events", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  const stream = requests[1];
  const send = (result) =>
    stream.socket.send(
      JSON.stringify({ id: stream.id, type: "events/event", result }),
    );
  stream.socket.send(JSON.stringify({ id: stream.id, type: "events/ready" }));
  const port = {
    topic_base: "tns1:Device/tnsaxis:IO/Port",
    topic: "tns1:Device/tnsaxis:IO/Port",
    state: "1",
  };
  const pin = {
    topic_base: "unknown",
    topic: "tns1:Device/tnsaxis:Intercom/KeyPin",
    data: { values: { KeyPin: "åäö <1>" } },
  };
  send(port);
  send(pin);
  const save = async (log) => {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      log.getByRole("button", { name: "Download events" }).click(),
    ]);
    const text = await readFile(await download.path(), "utf8");
    return { name: download.suggestedFilename(), events: JSON.parse(text) };
  };
  await dialog.getByRole("button", { name: "View all events" }).click();
  const all = page.getByRole("dialog", { name: "All events" });
  await expect(all.locator(".log li")).toHaveCount(2);
  expect(await save(all)).toEqual({
    name: "camera-a-events-2026-12-24T22-54-10.json",
    events: [port, pin],
  });
  await all.getByRole("button", { name: "Close" }).click();
  await dialog.getByRole("button", { name: "Intercom Key Pin" }).click();
  expect(
    await save(page.getByRole("dialog", { name: "Intercom Key Pin" })),
  ).toEqual({
    name: "camera-a-intercom-key-pin-events-2026-12-24T22-54-10.json",
    events: [pin],
  });
  expect(requests).toHaveLength(2);
});
