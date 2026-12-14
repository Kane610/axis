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
  send({
    topic_base: "tnsaxis:Sensor/PIR",
    topic: "tnsaxis:Sensor/PIR/1",
    state: "one",
  });
  send({
    topic_base: "tnsaxis:Sensor/PIR",
    topic: "tnsaxis:Sensor/PIR/2",
    state: "two",
  });
  send({ topic_base: "tnsaxis:Audio", topic: "tnsaxis:Audio", state: "other" });
  send({ topic_base: "unknown", topic: "custom/first", state: "unknown" });
  send({ topic_base: "unknown", topic: "custom/second", state: "unknown2" });
  const list = dialog.getByRole("list", { name: "Event topics" });
  const buttons = list.getByRole("button");
  await expect(buttons).toHaveCount(5);
  await expect(buttons.first()).toHaveAccessibleName("View all events");
  const sensor = list.getByRole("button", { name: "Sensor PIR", exact: true });
  await sensor.click();
  const modal = page.getByRole("dialog", { name: "Sensor PIR" });
  await expect(modal.locator(".live-events li")).toHaveCount(2);
  await expect(modal.locator(".live-events")).toContainText('"state": "one"');
  await expect(modal.locator(".live-events")).toContainText('"state": "two"');
  await expect(modal.locator(".live-events")).not.toContainText(
    '"state": "other"',
  );
  send({
    topic_base: "tnsaxis:Sensor/PIR",
    topic: "tnsaxis:Sensor/PIR/3",
    state: "three",
  });
  await expect(modal.locator(".live-events li")).toHaveCount(3);
  await expect(modal.locator(".live-events li").first()).toContainText(
    '"state": "three"',
  );
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await expect(sensor).toBeFocused();
  await list.getByRole("button", { name: "View all events" }).click();
  const all = page.getByRole("dialog", { name: "All events" });
  await expect(all.locator(".live-events li")).toHaveCount(6);
  await expect(all.locator(".live-events")).toContainText('"state": "other"');
  await all.getByRole("button", { name: "Close" }).click();
  await expect(
    list.getByRole("button", { name: "View all events" }),
  ).toBeFocused();
});
