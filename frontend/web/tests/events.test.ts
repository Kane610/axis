import { expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import {
  eventGroup,
  EventsController,
  eventSourceLabel,
  formatReceived,
  libraryReading,
  supportDescription,
} from "../src/features/events";

test("retains the newest 1,000 events and isolates device sessions", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const stop = vi.spyOn(connection, "stopEvents").mockImplementation(() => {});
  const controller = new EventsController(connection, vi.fn());
  controller.show("A");
  const {
    onEvent: event,
    onReady: ready,
    onError: error,
    onReconnecting: retry,
  } = start.mock.calls[0][1];
  ready();
  expect(controller.received).toBe(false);
  for (let index = 0; index < 1005; index++) event(index);
  expect(controller.state).toBe("live");
  expect(controller.received).toBe(true);
  expect(controller.events).toHaveLength(1000);
  expect(controller.events[0]).toBe(5);
  expect(controller.events.at(-1)).toBe(1004);
  retry?.();
  expect(controller.received).toBe(false);
  ready();
  event(1005);
  expect(controller.received).toBe(true);
  error("Disconnected");
  expect(controller.error).toBe("Disconnected");
  controller.show("B");
  expect(controller.events).toEqual([]);
  expect(start.mock.calls[1][0]).toBe("B");
  controller.suspend();
  expect(controller.received).toBe(false);
  controller.start();
  expect(start).toHaveBeenCalledTimes(3);
  controller.close();
  expect(controller.open).toBe(false);
  expect(stop).toHaveBeenCalled();
});

test("closing leaves the stream that another view started alone", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const stop = vi.spyOn(connection, "stopEvents").mockImplementation(() => {});
  const controller = new EventsController(connection, vi.fn());
  controller.close();
  controller.suspend();
  expect(stop).not.toHaveBeenCalled();
  controller.show("A");
  controller.close();
  expect(stop).toHaveBeenCalledOnce();
  controller.show("A");
  start.mock.calls[1][1].onError("Lost");
  controller.close();
  expect(stop).toHaveBeenCalledOnce();
});

test("keeps every observed topic group beyond the rolling event history", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const controller = new EventsController(connection, vi.fn());
  controller.show("A");
  const { onEvent: event } = start.mock.calls[0][1];
  event({ topic: "known/1", topic_base: "known" });
  event({ topic: "known/2", topic_base: "known" });
  event({ topic: "custom/1", topic_base: "unknown" });
  event({ topic: "custom/2", topic_base: "unknown" });
  for (let index = 0; index < 1001; index++)
    event({ topic: `other/${index}`, topic_base: "unknown" });
  expect(controller.events).toHaveLength(1000);
  expect(controller.groups.size).toBe(1004);
  expect([...controller.groups].slice(0, 3)).toEqual([
    "known",
    "custom/1",
    "custom/2",
  ]);
  expect(controller.events.some((item) => eventGroup(item) === "known")).toBe(
    false,
  );
  expect(eventGroup({ topic_base: "unknown" })).toBe("Unknown topic");
  controller.select("known");
  expect(controller.selection?.topic).toBe("known");
  controller.close();
  expect(controller.groups.size).toBe(0);
  expect(controller.selection).toBeNull();
});

test("reports the transport, the RTSP fallback, and dropped events", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const controller = new EventsController(connection, vi.fn());
  controller.show("A");
  const handlers = start.mock.calls[0][1];
  expect(controller.status()).toBe("Connecting to event stream…");
  handlers.onTransport?.("websocket");
  expect(controller.status()).toBe("Connecting to event stream via WebSocket…");
  handlers.onReady();
  expect(controller.status()).toBe("Live events via WebSocket");
  handlers.onReconnecting?.();
  handlers.onTransport?.("rtsp");
  handlers.onReady();
  expect(controller.status()).toBe("Live events via RTSP (WebSocket failed)");
  expect(controller.droppedMessage()).toBe("");
  handlers.onDropped?.(1);
  expect(controller.droppedMessage()).toBe(
    "1 event was dropped because events arrived faster than they could be shown.",
  );
  handlers.onDropped?.(1500);
  expect(controller.droppedMessage()).toBe(
    "1,500 events were dropped because events arrived faster than they could be shown.",
  );
  handlers.onError("Stream failed.");
  expect(controller.status()).toBe("Stream failed.");
  controller.start();
  expect(controller.transport).toBeNull();
  expect(controller.fellBack).toBe(false);
  expect(controller.dropped).toBe(0);
  const restarted = start.mock.calls[1][1];
  restarted.onTransport?.("rtsp");
  restarted.onReady();
  expect(controller.status()).toBe("Live events via RTSP");
  controller.close();
});

test("renders a burst of events once per frame", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const changed = vi.fn();
  const frames: (() => void)[] = [];
  const controller = new EventsController(connection, changed, (callback) =>
    frames.push(callback),
  );
  controller.show("A");
  const { onEvent: event } = start.mock.calls[0][1];
  changed.mockClear();
  for (let index = 0; index < 50; index++) event({ topic: `a/${index}` });
  expect(changed).not.toHaveBeenCalled();
  expect(frames).toHaveLength(1);
  expect(controller.entries).toHaveLength(50);
  frames.shift()?.();
  expect(changed).toHaveBeenCalledTimes(1);
  event({ topic: "a/50" });
  expect(frames).toHaveLength(1);
  frames.shift()?.();
  expect(changed).toHaveBeenCalledTimes(2);
  controller.close();
});

test("formats each event once and lists entries newest first by group", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const controller = new EventsController(connection, vi.fn(), () => {});
  controller.show("A");
  const { onEvent: event } = start.mock.calls[0][1];
  event({ topic: "a/1", topic_base: "a" });
  event({ topic: "b/1", topic_base: "b" });
  event({ topic: "a/2", topic_base: "a" });
  expect(controller.entries[0]).toEqual({
    sequence: 0,
    group: "a",
    source: "a/1\u0000",
    sourceLabel: "No source",
    topic: "a/1",
    received: expect.any(Number),
    state: "",
    operation: "",
    support: "",
    reading: "",
    text: JSON.stringify({ topic: "a/1", topic_base: "a" }, null, 2),
    event: { topic: "a/1", topic_base: "a" },
  });
  expect(controller.newestFirst(null).map((entry) => entry.sequence)).toEqual([
    2, 1, 0,
  ]);
  expect(controller.newestFirst("a").map((entry) => entry.sequence)).toEqual([
    2, 0,
  ]);
  expect(controller.newestFirst("missing")).toEqual([]);
  for (let index = 0; index < 1000; index++) event({ topic: `c/${index}` });
  expect(controller.entries).toHaveLength(1000);
  expect(controller.entries[0].sequence).toBe(3);
  expect(controller.newestFirst("a")).toEqual([]);
  controller.close();
  expect(controller.entries).toEqual([]);
});

test("summarises each source's latest event beyond the rolling history", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const controller = new EventsController(connection, vi.fn(), () => {});
  controller.show("A");
  const { onEvent: event } = start.mock.calls[0][1];
  const port = (id: string, state: string, received: number) => ({
    topic: "tns1:Device/tnsaxis:IO/Port",
    topic_base: "tns1:Device/tnsaxis:IO/Port",
    source: "port",
    id,
    state,
    operation: "Changed",
    library: { support: "supported", active: state === "1", rule: "value" },
    received_at: received,
  });
  const group = "tns1:Device/tnsaxis:IO/Port";
  event(port("1", "0", 1000));
  event(port("2", "0", 2000));
  event(port("1", "1", 3000));
  expect(controller.selectedSource()).toBeNull();
  controller.select(group);
  const sources = controller.groupSources(group);
  expect(sources.map(([, summary]) => summary.latest.sourceLabel)).toEqual([
    "Port 1",
    "Port 2",
  ]);
  expect(sources.map(([, summary]) => summary.count)).toEqual([2, 1]);
  const [first, second] = sources;
  expect(first[1].latest).toMatchObject({
    received: 3000,
    state: "1",
    operation: "Changed",
    support: "supported",
    reading: "Library: active (from value)",
  });
  expect(controller.selectedSource()?.[0]).toBe(first[0]);
  controller.selectSource(second[0]);
  expect(controller.selectedSource()?.[0]).toBe(second[0]);
  controller.selectSource("missing");
  expect(controller.selectedSource()?.[0]).toBe(first[0]);
  expect(
    controller.sourceHistory(group, first[0]).map((entry) => entry.state),
  ).toEqual(["1", "0"]);
  for (let index = 0; index < 1000; index++) event({ topic: `c/${index}` });
  expect(controller.sourceHistory(group, first[0])).toEqual([]);
  expect(controller.groupSources(group)[0][1]).toMatchObject({ count: 2 });
  controller.select(null);
  expect(controller.selectedSource()).toBeNull();
  controller.select("unseen");
  expect(controller.selectedSource()).toBeNull();
  controller.close();
  expect(controller.groupSources(group)).toEqual([]);
  controller.selectSource(first[0]);
  expect(controller.selection).toBeNull();
});

test("makes a file of what the view has, oldest first, one event on each line", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const controller = new EventsController(connection, vi.fn(), () => {});
  controller.show("A");
  const { onEvent: event } = start.mock.calls[0][1];
  const rare = { topic: "rare/1", topic_base: "rare", state: "1" };
  const other = { topic: "rare/2", topic_base: "rare", data: { note: "a\nb" } };
  event({ topic: "rare/1", topic_base: "rare", state: "0" });
  event(rare);
  event(other);
  event({ topic: "often/0" });
  expect(controller.file("rare")).toBe(
    [
      "[",
      `${JSON.stringify({ topic: "rare/1", topic_base: "rare", state: "0" })},`,
      `${JSON.stringify(rare)},`,
      JSON.stringify(other),
      "]",
      "",
    ].join("\n"),
  );
  expect(JSON.parse(controller.file(null))).toHaveLength(4);
  // The latest event from each source stays when others fill the log.
  for (let index = 0; index < 1000; index++)
    event({ topic: "often/0", state: String(index) });
  expect(controller.newestFirst("rare")).toEqual([]);
  expect(JSON.parse(controller.file("rare"))).toEqual([rare, other]);
  const all = JSON.parse(controller.file(null));
  expect(all).toHaveLength(1002);
  expect(all.slice(0, 3)).toEqual([
    rare,
    other,
    { topic: "often/0", state: "0" },
  ]);
  expect(all.at(-1)).toEqual({ topic: "often/0", state: "999" });
  expect(JSON.parse(controller.file("unseen"))).toEqual([]);
});

test("names sources and describes the library's reading", () => {
  expect(eventSourceLabel({ source: "port", id: "1" })).toBe("Port 1");
  expect(eventSourceLabel({ id: "2" })).toBe("Source 2");
  expect(eventSourceLabel({ source: "sensor" })).toBe("Sensor");
  expect(eventSourceLabel({ id: 3 })).toBe("Source 3");
  expect(eventSourceLabel(null)).toBe("No source");
  expect(eventSourceLabel(["port"])).toBe("No source");
  expect(
    libraryReading({
      library: { support: "supported", active: false, rule: "topic" },
    }),
  ).toEqual({
    support: "supported",
    reading: "Library: inactive (topic mapping)",
  });
  expect(libraryReading({ library: { support: "supported" } })).toEqual({
    support: "supported",
    reading: "Library reading hidden",
  });
  expect(libraryReading({ library: { support: "unsupported" } })).toEqual({
    support: "unsupported",
    reading: "Not supported by the library",
  });
  expect(libraryReading({ library: { support: "filtered" } })).toEqual({
    support: "filtered",
    reading: "Filtered by the library",
  });
  expect(libraryReading({ library: { support: "other" } })).toEqual({
    support: "",
    reading: "",
  });
  expect(libraryReading({})).toEqual({ support: "", reading: "" });
  expect(supportDescription("supported")).toMatch(/^Supported:/);
  expect(supportDescription("unsupported")).toMatch(/^Not supported:/);
  expect(supportDescription("filtered")).toMatch(/^Filtered:/);
  expect(supportDescription("")).toBe("");
  expect(formatReceived(new Date(2026, 0, 1, 9, 5, 7, 42).getTime())).toBe(
    "09:05:07.042",
  );
});

test("flags groups whose sources the library does not all deliver", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const controller = new EventsController(connection, vi.fn(), () => {});
  controller.show("A");
  const { onEvent: event } = start.mock.calls[0][1];
  const vmd = "tns1:RuleEngine/tnsaxis:VMD3";
  const send = (topic: string, id: string, support: string) =>
    event({ topic, topic_base: vmd, id, library: { support } });
  send(vmd, "1", "supported");
  expect(controller.groupStatus(vmd)).toBe("");
  send(`${vmd}/timer`, "timer", "filtered");
  expect(controller.groupStatus(vmd)).toBe(
    "Some sources are not delivered by the library",
  );
  event({ topic: "custom/a", library: { support: "unsupported" } });
  expect(controller.groupStatus("custom/a")).toBe(
    "Not supported by the library",
  );
  event({ topic: "custom/b", library: { support: "filtered" } });
  expect(controller.groupStatus("custom/b")).toBe("Filtered by the library");
  event({ topic: "custom/c" });
  expect(controller.groupStatus("custom/c")).toBe("");
  expect(controller.groupStatus("missing")).toBe("");
  expect(controller.groupSources(vmd)[1][1].latest.topic).toBe(`${vmd}/timer`);
  controller.close();
});
