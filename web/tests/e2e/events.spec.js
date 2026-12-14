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
  await expect(indicator).toHaveAttribute("state", "cached");
  await expect(indicator).toHaveCSS("background-color", "rgb(128, 80, 0)");
  await dialog.getByRole("button", { name: "Events", exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  const stream = requests[1];
  expect(stream).toMatchObject({ type: "device/events-start", device: "A" });
  await dialog.getByRole("button", { name: "View all events" }).click();
  const log = page.getByRole("dialog", { name: "All events" });
  await expect(
    log.getByText("No events in the current history."),
  ).toBeVisible();
  await log.getByRole("button", { name: "Close" }).click();
  stream.socket.send(JSON.stringify({ id: stream.id, type: "events/ready" }));
  await expect(dialog.getByText("Live events (latest 1,000)")).toBeVisible();
  await expect(indicator).toHaveAttribute("state", "cached");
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
  await expect(log.locator(".live-events")).toContainText("custom/event");
  await log.getByRole("button", { name: "Close" }).click();
  await expect(indicator).toHaveAttribute("state", "fresh");
  await expect(indicator).toHaveCSS("background-color", "rgb(0, 107, 60)");
  sockets[0].close({ code: 1001 });
  await expect(dialog.getByText("Connecting to event stream…")).toBeVisible();
  await expect(indicator).toHaveAttribute("state", "cached");
  await page.clock.fastForward(2100);
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]).toMatchObject({
    type: "device/events-start",
    device: "A",
  });
  requests[2].socket.send(
    JSON.stringify({ id: requests[2].id, type: "events/ready" }),
  );
  await expect(dialog.getByText("Live events (latest 1,000)")).toBeVisible();
  await dialog.getByRole("button", { name: "View all events" }).click();
  await expect(log.locator(".live-events")).toContainText("custom/event");
  await log.getByRole("button", { name: "Close" }).click();
  await expect(indicator).toHaveAttribute("state", "cached");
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
  await expect(indicator).toHaveAttribute("state", "cached");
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
    dialog.getByText("Live events via RTSP (WebSocket failed) (latest 1,000)"),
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
  await expect(indicator).toHaveAttribute("state", "cached");
  await dialog.getByRole("button", { name: "Device information" }).click();
  await expect
    .poll(() =>
      requests.some((request) => request.type === "device/events-stop"),
    )
    .toBe(true);
  await expect(dialog.locator(".live-events")).toHaveCount(0);
  await expect(indicator).toHaveAttribute("state", "cached");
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
  await expect(modal.locator(".live-events")).toHaveCount(0);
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
  await expect(earlier.locator(".live-events li")).toHaveCount(1);
  await expect(earlier.locator("summary")).toContainText(
    'Sensor 2 · state "0" · Initialized · Library: inactive (from value)',
  );
  await expect(earlier.locator("pre")).toBeHidden();
  await earlier.locator("summary").click();
  await expect(earlier.locator("pre")).toContainText('"state": "0"');
  await expect(modal.getByText("Topic: tnsaxis:Sensor/PIR")).toBeVisible();
  await expect(earlier.locator(".events-evicted")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await expect(sensor).toBeFocused();
  await list.getByRole("button", { name: "View all events" }).click();
  const all = page.getByRole("dialog", { name: "All events" });
  await expect(all.locator(".live-events li")).toHaveCount(6);
  await expect(all.locator(".live-events summary").first()).toContainText(
    'Sensor PIR · Sensor 2 · state "1" · Changed',
  );
  await expect(all.locator(".live-events")).toContainText('"state": "other"');
  await all.getByRole("button", { name: "Close" }).click();
  await expect(
    list.getByRole("button", { name: "View all events" }),
  ).toBeFocused();
});

test("says when a source's earlier events left the rolling history", async ({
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
  const port = {
    topic: "tns1:Device/tnsaxis:IO/Port",
    source: "port",
    id: "1",
  };
  send({ ...port, state: "0" });
  send({ ...port, state: "1" });
  for (let index = 0; index < 1000; index++) send({ topic: "flood" });
  send({ ...port, state: "0" });
  await dialog
    .locator('[data-live-event-topic="tns1:Device/tnsaxis:IO/Port"]')
    .click();
  const modal = page.getByRole("dialog", {
    name: "IO Port",
  });
  await expect(modal.locator('[data-event-source="Port 1"]')).toContainText(
    "3 events",
  );
  const earlier = modal.getByRole("region", { name: "Earlier events" });
  await expect(earlier.locator(".events-evicted")).toHaveText(
    "2 earlier events are no longer in the 1,000-event history.",
  );
  await expect(earlier.locator(".live-events li")).toHaveCount(0);
});
