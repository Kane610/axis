import { expect, test, vi } from "vitest";
import { AppState } from "../src/controllers/app-state";
import { DeviceViews } from "../src/controllers/device-views";
import {
  AxisConnection,
  type EventStreamHandlers,
} from "../src/data/connection";
import { CALL_SERVICE } from "../src/features/device-call-view";
import { INTERCOM } from "../src/features/device-intercom-view";
import { SERVICE_LOG_LIMIT } from "../src/features/interface-service";
import { InterfacesController } from "../src/features/interfaces";
import type {
  JsonObject,
  ServiceDefinition,
} from "../src/features/service-forms";
import calls from "./fixtures/call_service.json";
import sample from "./fixtures/intercom.json";

const read = sample["device/read"] as JsonObject;
const group = (id: string) => INTERCOM.groups.find((item) => item.id === id)!;
const block = (id: string) =>
  INTERCOM.groups
    .flatMap((item) => item.blocks)
    .find((item) => item.id === id)!;

/** The details of a service that has been read, with a group open. */
async function setup(
  open: string,
  service: ServiceDefinition = INTERCOM,
  data: object = read,
) {
  const views = new DeviceViews(vi.fn());
  const connection = new AxisConnection(vi.fn());
  const request = vi.spyOn(connection, "callWS").mockResolvedValue(data);
  const host = {
    state: new AppState(vi.fn()),
    exists: () => true,
    requestUpdate: vi.fn(),
    updateComplete: () => Promise.resolve(true),
    root: () => ({
      querySelector: vi.fn(),
      querySelectorAll: vi.fn().mockReturnValue([]),
    }),
    syncLoading: vi.fn(),
    openApplications: vi.fn(),
    showView: vi.fn(),
    invalidate: vi.fn(),
  };
  const interfaces = new InterfacesController(connection, views, host);
  await interfaces.show("A", service.name);
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation(() => undefined);
  const stop = vi.spyOn(connection, "stopEvents");
  interfaces.service.open(
    "A",
    service.name,
    service.groups.find((item) => item.id === open)!,
  );
  request.mockReset();
  return {
    interfaces,
    service: interfaces.service,
    views,
    request,
    start,
    stop,
    submit: (id: string, confirmed = false) =>
      interfaces.service.submit("A", INTERCOM, block(id), { confirmed }),
    get state() {
      return interfaces.state.service;
    },
  };
}

/** A promise that the test settles, such as a slow answer. */
function later<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

const call = (method: string, args: JsonObject) => ({
  device: "A",
  service: "intercom",
  method,
  arguments: args,
});

test("a saved group closes, says so, and the settings are read again", async () => {
  const app = await setup("calls");
  app.service.type("calls", "PresenceTimeout", "20");
  const reading = later<unknown>();
  app.request
    .mockResolvedValueOnce({})
    .mockReturnValueOnce(reading.promise as Promise<never>);
  const saving = app.submit("calls");
  expect(app.state).toMatchObject({ pending: "calls", writing: true });
  await vi.waitFor(() => expect(app.request).toHaveBeenCalledTimes(2));
  expect(app.request.mock.calls).toEqual([
    [
      "device/service-change",
      {
        ...call("UpdateConfiguration", {
          Configuration: { PresenceTimeout: 20 },
        }),
        confirmed: true,
      },
    ],
    ["device/read", { device: "A", name: "intercom" }],
  ]);
  expect(app.state).toMatchObject({
    group: "",
    drafts: {},
    pending: "",
    writing: false,
    saved: "Settings saved.",
  });
  expect(app.views.resultStatus("A", "intercom")).toBe("fetching");
  reading.resolve(read);
  await saving;
  expect(app.views.resultStatus("A", "intercom")).toBe("fresh");
  // The next group starts without what the last one left.
  app.service.open("A", "intercom", group("cards"));
  expect(app.state).toMatchObject({ group: "cards", saved: "" });
});

test("a refused save keeps what was typed, and reads the settings again", async () => {
  const app = await setup("calls");
  app.service.type("calls", "BeeperGain", "0");
  const reading = later<unknown>();
  app.request
    .mockRejectedValueOnce(
      new Error("The device reported an error: No (code ter:Action)."),
    )
    .mockReturnValueOnce(reading.promise as Promise<never>);
  const saving = app.submit("calls");
  await vi.waitFor(() => expect(app.request).toHaveBeenCalledTimes(2));
  // Nothing else can be sent until it is known what the device has.
  expect(app.state).toMatchObject({ pending: "calls", writing: true });
  reading.resolve(read);
  await saving;
  expect(app.state).toMatchObject({
    group: "calls",
    drafts: { calls: { BeeperGain: "0" } },
    pending: "",
    writing: false,
    saved: "",
    outcomes: {
      calls: {
        text: "The device reported an error: No (code ter:Action).",
        failed: true,
      },
    },
  });
  app.service.type("calls", "BeeperGain", "-1");
  expect(app.state.outcomes).toEqual({});
});

test("what cannot be right is not sent", async () => {
  const app = await setup("tags");
  await app.submit("InjectTag");
  expect(app.state.outcomes).toEqual({
    InjectTag: { text: "Card ID is needed.", failed: true },
  });
  expect(app.request).not.toHaveBeenCalled();
});

test("a question is answered before the call, and typing takes it back", async () => {
  const app = await setup("tags");
  app.service.type("InjectKeySequence", "KeySequence", "12#");
  await app.submit("InjectKeySequence");
  expect(app.state.question).toEqual({
    id: "InjectKeySequence",
    question: "Press 12# on the intercom?",
    details: "It can open a door or make a call.",
    confirm: "Confirm keys",
  });
  app.service.type("InjectKeySequence", "KeySequence", "123#");
  expect(app.state.question).toBeNull();
  await app.submit("InjectKeySequence");
  app.service.cancelQuestion();
  expect(app.state.question).toBeNull();
  expect(app.request).not.toHaveBeenCalled();
  app.request.mockResolvedValueOnce({});
  await app.submit("InjectKeySequence", true);
  expect(app.request).toHaveBeenCalledExactlyOnceWith("device/service-change", {
    ...call("InjectKeySequence", { KeySequence: "123#" }),
    confirmed: true,
  });
  // What was typed stays, as the same keys can be pressed again.
  expect(app.state).toMatchObject({
    question: null,
    drafts: { InjectKeySequence: { KeySequence: "123#" } },
    outcomes: { InjectKeySequence: { text: "Keys pressed.", failed: false } },
  });
});

test("one call runs at a time, and only a change holds the group open", async () => {
  const app = await setup("tags");
  const answer = later<unknown>();
  app.request.mockReturnValueOnce(answer.promise as Promise<never>);
  const reading = app.submit("GetTag");
  expect(app.state).toMatchObject({ pending: "GetTag", writing: false });
  await app.submit("GetLastKeySequence");
  expect(app.request).toHaveBeenCalledExactlyOnceWith(
    "device/service-read",
    call("GetLastTag", {}),
  );
  answer.resolve(sample["last-card"]);
  await reading;
  expect(app.state).toMatchObject({
    pending: "",
    replies: { GetTag: sample["last-card"] },
  });
});

test.each(["answer", "error"])(
  "a late %s to a closed group is dropped",
  async (kind) => {
    const app = await setup("tags");
    const answer = later<unknown>();
    app.request.mockReturnValueOnce(answer.promise as Promise<never>);
    const reading = app.submit("GetTag");
    app.service.close();
    app.service.open("A", "intercom", group("tags"));
    if (kind === "answer") answer.resolve(sample["last-card"]);
    else answer.reject(new Error("Too late"));
    await reading;
    expect(app.state).toMatchObject({ replies: {}, outcomes: {}, pending: "" });
  },
);

test("a button in a list makes its change, and its list says what it led to", async () => {
  const app = await setup("readers");
  const [list] = group("readers").lists!(read);
  const reader = list.items.find((item) => item.name === "door-app")!;
  const [keep, unregister] = reader.actions;
  app.request.mockResolvedValueOnce({});
  await app.service.act("A", "intercom", list, keep);
  expect(app.request).toHaveBeenCalledExactlyOnceWith("device/service-change", {
    ...call("KeepAliveReader", { ReaderId: "door-app" }),
    confirmed: true,
  });
  expect(app.state.outcomes).toEqual({
    readers: { text: "door-app is kept alive.", failed: false },
  });

  app.request.mockClear();
  await app.service.act("A", "intercom", list, unregister);
  expect(app.state.question).toMatchObject({
    id: "unregister:door-app",
    question: "Unregister door-app?",
  });
  expect(app.request).not.toHaveBeenCalled();
  app.request.mockResolvedValueOnce({}).mockResolvedValueOnce(read);
  await app.service.act("A", "intercom", list, unregister, true);
  expect(app.request.mock.calls.map(([type]) => type)).toEqual([
    "device/service-change",
    "device/read",
  ]);
  expect(app.state).toMatchObject({
    group: "readers",
    outcomes: { readers: { text: "Unregistered door-app.", failed: false } },
  });
});

test("a thing in a list is edited in its box, and its list says when it is saved", async () => {
  const data = calls["device/read"];
  const app = await setup("accounts", CALL_SERVICE, data);
  const [list] = CALL_SERVICE.groups.find((item) => item.id === "accounts")!
    .lists!(data as JsonObject);
  const form = list.items[0].form!;
  const save = () =>
    app.service.submit("A", CALL_SERVICE, form, { list: list.id });

  app.service.edit(form.id);
  app.service.type(form.id, "CallerId", "Side door");
  // Another one takes its place, and what was typed is forgotten.
  app.service.edit(list.add!.id);
  expect(app.state).toMatchObject({ editing: list.add!.id, drafts: {} });
  app.service.edit(form.id);
  app.service.edit(form.id);
  expect(app.state.editing).toBe("");

  app.service.edit(form.id);
  app.service.type(form.id, "CallerId", "Side door");
  app.request
    .mockRejectedValueOnce(new Error("The device refused to save the account."))
    .mockResolvedValueOnce(data as never);
  await save();
  expect(app.state).toMatchObject({
    editing: form.id,
    drafts: { [form.id]: { CallerId: "Side door" } },
    outcomes: { [form.id]: { failed: true } },
  });

  app.request.mockReset();
  app.request
    .mockResolvedValueOnce({ SIPAccountId: "sip_account_0" })
    .mockResolvedValueOnce(data as never);
  await save();
  expect(app.request.mock.calls).toEqual([
    [
      "device/service-change",
      {
        device: "A",
        service: "call_service",
        method: "SetSIPAccount",
        arguments: {
          SIPAccount: { ...data.sip_accounts[0], CallerId: "Side door" },
        },
        confirmed: true,
      },
    ],
    ["device/read", { device: "A", name: "call_service" }],
  ]);
  expect(app.state).toMatchObject({
    group: "accounts",
    editing: "",
    drafts: {},
    pending: "",
    outcomes: { SIPAccount: { text: "The account is saved.", failed: false } },
  });
});

test("a login that is tried stays open, and shows what it found", async () => {
  const app = await setup("access");
  app.request.mockResolvedValueOnce(sample["door-probe"]);
  await app.submit("ProbeIPAccessConfiguration");
  expect(app.state).toMatchObject({
    group: "access",
    replies: { ProbeIPAccessConfiguration: sample["door-probe"] },
    outcomes: {
      ProbeIPAccessConfiguration: {
        text: "OK: Everything works",
        failed: false,
      },
    },
  });
  const doors = block("ProbeIPAccessConfiguration").offers!(
    sample["door-probe"],
    "",
  );
  app.request.mockResolvedValueOnce({}).mockResolvedValueOnce(read);
  await app.service.act("A", "intercom", doors, doors.items[0].actions[0]);
  expect(app.request).toHaveBeenCalledWith("device/service-change", {
    ...call("UpdateIPAccessConfiguration", { Id: "option-1" }),
    confirmed: true,
  });
  expect(app.state.outcomes).toEqual({
    doors: { text: "The intercom belongs to Main door.", failed: false },
  });
  expect(app.state.chosen).toBe("door:option-1");
  // Trying another login says nothing about the door that was chosen before, and
  // its doors cannot be chosen when it fails.
  app.request.mockRejectedValueOnce(new Error("No answer."));
  await app.submit("ProbeIPAccessConfiguration");
  expect(app.state).toMatchObject({
    chosen: "",
    outcomes: {
      ProbeIPAccessConfiguration: { text: "No answer.", failed: true },
    },
  });
  expect(app.state.replies).not.toHaveProperty("ProbeIPAccessConfiguration");
});

test.each(["success", "failure"])(
  "the settings are read again after any method that changes something: %s",
  async (outcome) => {
    const app = await setup("json");
    app.service.type("change-method", "method", "UpdateConfiguration");
    app.service.type(
      "change-method",
      "arguments",
      '{"Configuration": {"BeeperGain": 0}}',
    );
    if (outcome === "success") app.request.mockResolvedValueOnce({});
    else app.request.mockRejectedValueOnce(new Error("Unknown outcome."));
    app.request.mockResolvedValueOnce(read);
    await app.submit("change-method", true);
    expect(app.request.mock.calls.map(([type]) => type)).toEqual([
      "device/service-change",
      "device/read",
    ]);
    expect(app.state).toMatchObject({ group: "json", pending: "" });
  },
);

test("the service is followed while its activity is open", async () => {
  const app = await setup("activity");
  expect(app.start).toHaveBeenCalledExactlyOnceWith(
    "A",
    expect.any(Object),
    "intercom",
  );
  const handlers = app.start.mock.calls[0][1] as EventStreamHandlers;
  expect(app.state.following).toBe("connecting");
  handlers.onReady();
  expect(app.state.following).toBe("live");
  handlers.onEvent({ topic: "one", received_at: 1000 });
  handlers.onEvent("not an entry");
  for (let index = 0; index < SERVICE_LOG_LIMIT; index++)
    handlers.onEvent({ method: "SetUiFeedback", arguments: { index } });
  expect(app.state.log).toHaveLength(SERVICE_LOG_LIMIT);
  expect(app.state.log[0].value).toEqual({
    method: "SetUiFeedback",
    arguments: { index: 0 },
  });
  expect(app.state.log.at(-1)!.sequence).toBe(SERVICE_LOG_LIMIT);

  handlers.onError("The connection was lost.");
  expect(app.state).toMatchObject({
    following: "error",
    followError: "The connection was lost.",
  });
  // After a failure it waits for the reader, also when the server is back.
  app.service.connectionChanged(true);
  expect(app.start).toHaveBeenCalledOnce();
  app.service.retry();
  expect(app.start).toHaveBeenCalledTimes(2);
  expect(app.state).toMatchObject({ following: "connecting", followError: "" });
  expect(app.state.log).toHaveLength(SERVICE_LOG_LIMIT);

  app.service.connectionChanged(false);
  expect(app.state.following).toBe("connecting");
  app.service.connectionChanged(true);
  expect(app.start).toHaveBeenCalledTimes(3);

  app.stop.mockClear();
  app.service.close();
  expect(app.stop).toHaveBeenCalledOnce();
  expect(app.state).toMatchObject({ group: "", following: "", log: [] });
  app.service.connectionChanged(true);
  expect(app.start).toHaveBeenCalledTimes(3);
});

test("calls that change take the place of those that were read", async () => {
  const data = calls["device/read"];
  const app = await setup("calls", CALL_SERVICE, data);
  expect(app.start).toHaveBeenCalledExactlyOnceWith(
    "A",
    expect.any(Object),
    "call_service",
  );
  const handlers = app.start.mock.calls[0][1] as EventStreamHandlers;
  handlers.onReady();
  const shown = () => app.service.data("A", "call_service");
  handlers.onEvent({ calls: [{ CallId: "1", CallState: "Calling" }] });
  expect(shown()).toEqual({
    ...data,
    calls: [{ CallId: "1", CallState: "Calling" }],
  });
  expect(app.state.log).toEqual([]);

  // A read takes a while, so what is told meanwhile is newer than its answer.
  const reading = later<unknown>();
  app.request.mockReturnValueOnce(reading.promise as Promise<never>);
  const refreshing = app.service.refresh("A", "call_service");
  handlers.onEvent({ calls: [{ CallId: "1", CallState: "Active" }] });
  reading.resolve({ ...data, audio_codecs: [] });
  await refreshing;
  expect(shown()).toEqual({
    ...data,
    audio_codecs: [],
    calls: [{ CallId: "1", CallState: "Active" }],
  });
  // What another device tells meanwhile is not about this one.
  const slow = later<unknown>();
  app.request.mockReturnValueOnce(slow.promise as Promise<never>);
  const late = app.service.refresh("A", "call_service");
  app.service.open(
    "B",
    "call_service",
    CALL_SERVICE.groups.find((item) => item.id === "calls")!,
  );
  const other = app.start.mock.calls.at(-1)![1] as EventStreamHandlers;
  other.onEvent({ calls: [{ CallId: "2" }] });
  slow.resolve(data);
  await late;
  expect(shown()).toEqual(data);
  // What was told before the next read is not.
  app.request.mockResolvedValueOnce(data as never);
  await app.service.refresh("A", "call_service");
  expect(shown()).toEqual(data);

  app.stop.mockClear();
  app.service.close();
  expect(app.stop).toHaveBeenCalledOnce();
});

test("an event without a time was received now", async () => {
  vi.useFakeTimers({ now: 5000 });
  const app = await setup("activity");
  const handlers = app.start.mock.calls[0][1] as EventStreamHandlers;
  handlers.onEvent({ method: "InjectTag" });
  handlers.onEvent({ topic: "one", received_at: 1000 });
  expect(app.state.log.map((entry) => entry.received)).toEqual([5000, 1000]);
  vi.useRealTimers();
});

test("closing the interface forgets its group, and stops following", async () => {
  const app = await setup("activity");
  app.stop.mockClear();
  app.interfaces.close();
  expect(app.stop).toHaveBeenCalledOnce();
  expect(app.state.group).toBe("");
});
