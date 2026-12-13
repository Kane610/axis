import { expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import { eventGroup, EventsController } from "../src/features/events";

test("retains the newest 1,000 events and isolates device sessions", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const stop = vi.spyOn(connection, "stopEvents").mockImplementation(() => {});
  const controller = new EventsController(connection, vi.fn());
  controller.show("A");
  const [, event, ready, error, retry] = start.mock.calls[0];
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

test("keeps every observed topic group beyond the rolling event history", () => {
  const connection = new AxisConnection(vi.fn());
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => {});
  const controller = new EventsController(connection, vi.fn());
  controller.show("A");
  const [, event] = start.mock.calls[0];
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
