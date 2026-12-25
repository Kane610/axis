import { expect, test, vi } from "vitest";
import { AppState } from "../src/controllers/app-state";
import { DeviceViews } from "../src/controllers/device-views";
import {
  AxisConnection,
  type EventStreamHandlers,
} from "../src/data/connection";
import type { InterfaceMethod } from "../src/data/devices";
import {
  currentTexts,
  FOLLOWED_LIMIT,
} from "../src/features/interface-methods";
import { InterfacesController } from "../src/features/interfaces";
import wireResults from "./fixtures/websocket.json";

const METHODS = wireResults["interface/methods"] as InterfaceMethod[];
const SETTINGS = wireResults["device/method-read"];
const CHANGE = "device/method-change";
const READ = "device/method-read";
const PIN = "configuration.card_reader_configuration.pin_configuration";
const LOGIN = "configuration.card_reader_configuration.ip_access_configuration";

function method(name: string): InterfaceMethod {
  return METHODS.find((item) => item.name === name)!;
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

/** The open intercom interface, with a server that answers as the examples do. */
async function setup() {
  const connection = new AxisConnection(vi.fn());
  const answers: Record<string, () => unknown> = {
    "interface/methods": () => METHODS,
    "device/read": () => ({ 0: SETTINGS }),
    [READ]: () => SETTINGS,
    [CHANGE]: () => wireResults[CHANGE],
  };
  const request = vi
    .spyOn(connection, "callWS")
    .mockImplementation((type) => Promise.resolve(answers[type]()) as never);
  const focus = vi.fn();
  const state = new AppState(vi.fn());
  state.deviceView = "Interfaces";
  const controller = new InterfacesController(
    connection,
    new DeviceViews(vi.fn()),
    {
      state,
      exists: () => true,
      requestUpdate: vi.fn(),
      updateComplete: () => Promise.resolve(true),
      root: () => ({
        querySelector: () => ({ focus }) as never,
        querySelectorAll: () => [] as never,
      }),
      syncLoading: vi.fn(),
      openApplications: vi.fn(),
      showView: vi.fn(),
      invalidate: vi.fn(),
    },
  );
  await controller.show("A", "intercom");
  request.mockClear();
  const calls = (type: string) =>
    request.mock.calls
      .filter(([sent]) => sent === type)
      .map(([, args]) => args);
  return {
    methods: controller.methods,
    controller,
    connection,
    answers,
    calls,
    focus,
    request,
  };
}

test("the server is asked once which methods an interface has", async () => {
  const { methods, controller, answers, calls } = await setup();
  expect(methods.known.intercom).toEqual(METHODS);
  await methods.describe("intercom");
  expect(calls("interface/methods")).toEqual([]);

  answers["interface/methods"] = () => Promise.reject(new Error("lost"));
  await controller.show("A", "light_control");
  expect(methods.known.light_control).toBeUndefined();
  answers["interface/methods"] = () => [];
  await controller.show("A", "light_control");
  expect(methods.known.light_control).toEqual([]);
});

test("a result is shown as texts that can be typed", () => {
  const texts = currentTexts(method("update_configuration"), SETTINGS);
  expect(texts).toMatchObject({
    "configuration.default_name_format": "FirstNameFirst",
    "configuration.feedback_enabled": "true",
    "configuration.outgoing_ringtone": "",
    "configuration.presence_timeout": "12",
    [`${PIN}.pin_length`]: "4",
    [`${LOGIN}.password`]: "[redacted]",
    "configuration.card_reader_configuration.registered_reader_configuration.reader_ids":
      "Internal, door-app",
  });
  expect(JSON.parse(texts["configuration.call_button_configurations"])).toEqual(
    SETTINGS.call_button_configurations,
  );
  expect(
    Object.values(currentTexts(method("update_configuration"), null)).join(""),
  ).toBe("");
});

test("only what was read has a current value", () => {
  const value = (name: string, kind: "flag" | "json") => ({
    name,
    kind,
    choices: [],
    description: "",
  });
  // An argument beside the object, as the Call service has.
  const beside = {
    ...method("update_configuration"),
    values: [value("configuration.enabled", "flag"), value("keep", "flag")],
  };
  expect(currentTexts(beside, { enabled: true })).toEqual({
    "configuration.enabled": "true",
  });
  const list = { ...beside, values: [value("codecs", "json")] };
  expect(currentTexts(list, [{ name: "a" }]).codecs).toContain('"name": "a"');
});

test("a read is called at once and shows its result", async () => {
  const { methods, answers, calls, focus } = await setup();
  answers[READ] = () => ({ tag_uid: "AB" });
  methods.open("A", method("get_last_tag"));
  expect(calls(READ)).toEqual([]);
  methods.type("reader_id", "Internal");
  methods.submit("A");
  expect(methods.running).toBe(true);
  expect(methods.writing).toBe(false);
  methods.submit("A");
  await vi.waitFor(() =>
    expect(methods.reply).toEqual({ value: { tag_uid: "AB" } }),
  );
  expect(calls(READ)).toEqual([
    {
      device: "A",
      interface: "intercom",
      method: "get_last_tag",
      values: { reader_id: "Internal" },
    },
  ]);

  answers[READ] = () => Promise.reject(new Error("Not found."));
  methods.submit("A");
  await vi.waitFor(() => expect(methods.error).toBe("Not found."));
  expect(methods.reply).toBeNull();
  methods.close();
  await vi.waitFor(() => expect(focus).toHaveBeenCalled());
  expect(methods).toMatchObject({ method: null, typed: {}, error: "" });
});

test("a change starts from what the device has, and sends what is changed", async () => {
  const { methods, answers, calls } = await setup();
  methods.open("A", method("update_configuration"));
  await vi.waitFor(() => expect(methods.current).not.toBeNull());
  expect(calls(READ)).toMatchObject([
    { method: "get_configuration", values: {} },
  ]);
  expect(methods.text("configuration.presence_timeout")).toBe("12");
  expect(methods.hidden(`${LOGIN}.password`)).toBe(true);
  expect(methods.text(`${LOGIN}.password`)).toBe("");

  methods.type("configuration.presence_timeout", "20");
  methods.type("configuration.feedback_enabled", "false");
  methods.type("configuration.feedback_enabled", "true");
  methods.type(`${LOGIN}.password`, "a");
  methods.type(`${LOGIN}.password`, "");
  expect(methods.values).toEqual({ "configuration.presence_timeout": "20" });

  methods.submit("A");
  expect(methods.confirming).toBe(true);
  // What was asked about is not what would be sent any more.
  methods.type(`${PIN}.pin_length`, "6");
  expect(methods.confirming).toBe(false);
  methods.submit("A");
  expect(calls(CHANGE)).toEqual([]);

  const sent = deferred<null>();
  answers[CHANGE] = () => sent.promise;
  const calling = methods.call("A");
  expect(methods.writing).toBe(true);
  methods.close();
  expect(methods.method).not.toBeNull();
  answers[READ] = () => ({ ...SETTINGS, presence_timeout: 20 });
  sent.resolve(null);
  await calling;
  expect(calls(CHANGE)).toEqual([
    {
      device: "A",
      confirmed: true,
      interface: "intercom",
      method: "update_configuration",
      values: {
        "configuration.presence_timeout": "20",
        [`${PIN}.pin_length`]: "6",
      },
    },
  ]);
  expect(methods).toMatchObject({ reply: { value: null }, typed: {} });
  expect(methods.text("configuration.presence_timeout")).toBe("20");
  expect(calls("device/read")).toHaveLength(1);
});

test("a change can start from one of several, or make a new one", async () => {
  const { methods, answers, calls } = await setup();
  const account: InterfaceMethod = {
    ...method("update_configuration"),
    name: "set_sip_account",
    current: "get_sip_accounts",
    chosen_by: "account.id",
    required: ["account"],
    values: ["account.id", "account.caller_id"].map((name) => ({
      name,
      kind: "text",
      choices: [],
      description: "",
    })),
    objects: { account: "" },
  };
  answers[READ] = () => ({ a: { id: "a", caller_id: "Door" } });
  methods.open("A", account);
  await vi.waitFor(() => expect(methods.reading).toBe(false));
  expect(methods.current).toBeNull();
  methods.type("account.caller_id", "Gate");
  expect(methods.values).toEqual({ "account.caller_id": "Gate" });

  methods.choose("a");
  expect(methods.text("account.caller_id")).toBe("Door");
  methods.type("account.caller_id", "Gate");
  expect(methods.values).toEqual({
    "account.id": "a",
    "account.caller_id": "Gate",
  });
  answers[READ] = () => ({ a: { id: "a", caller_id: "Gate" } });
  await methods.call("A");
  expect(calls(CHANGE)).toMatchObject([{ values: { "account.id": "a" } }]);
  // The same one is still chosen, with what it has now.
  expect(methods).toMatchObject({ chosen: "a", typed: {} });
  expect(methods.text("account.caller_id")).toBe("Gate");

  answers[READ] = () => ({});
  await methods.readCurrent("A");
  expect(methods.current).toBeNull();
  methods.choose("");
  expect(methods.values).toEqual({});
});

test("a refused change keeps what was typed and reads the device again", async () => {
  const { methods, answers, calls } = await setup();
  answers[READ] = () => Promise.reject(new Error("No answer."));
  methods.open("A", method("update_configuration"));
  await vi.waitFor(() => expect(methods.readError).toBe("No answer."));
  // It can still be called, also when the current values are not known.
  methods.type("configuration.presence_timeout", "1");
  answers[CHANGE] = () => Promise.reject(new Error("Too short."));
  answers[READ] = () => SETTINGS;
  methods.submit("A");
  await methods.call("A");
  expect(methods).toMatchObject({ error: "Too short.", readError: "" });
  expect(methods.text("configuration.presence_timeout")).toBe("1");
  expect(calls("device/read")).toHaveLength(1);

  // Without a method that reads it, only the interface is read again.
  answers[CHANGE] = () => 60;
  methods.open("A", method("register_reader"));
  methods.type("reader_id", "app");
  await methods.call("A");
  expect(methods.reply).toEqual({ value: 60 });
  expect(methods.text("reader_id")).toBe("app");
});

test("closing drops what is still on its way", async () => {
  const { methods, controller, answers } = await setup();
  const late = deferred<unknown>();
  answers[READ] = () => late.promise;
  methods.open("A", method("update_configuration"));
  methods.close();
  methods.open("A", method("get_last_tag"));
  const calling = methods.call("A");
  controller.close();
  late.reject(new Error("late"));
  await calling;
  expect(methods).toMatchObject({
    method: null,
    current: null,
    reading: false,
    readError: "",
    running: false,
    error: "",
  });
});

test("a method is followed until it is stopped or the server is gone", async () => {
  const { methods, connection } = await setup();
  let stream!: EventStreamHandlers;
  const start = vi
    .spyOn(connection, "startEvents")
    .mockImplementation((_device, handlers) => {
      stream = handlers;
    });
  const stop = vi.spyOn(connection, "stopEvents").mockReturnValue();
  methods.open("A", method("subscribe_websocket"));
  methods.type("functions", "SetUiFeedback");
  methods.submit("A");
  expect(start.mock.calls[0]).toMatchObject([
    "A",
    {},
    {
      interface: "intercom",
      method: "subscribe_websocket",
      values: { functions: "SetUiFeedback" },
    },
  ]);
  expect(methods.following).toBe("connecting");
  stream.onReady();
  expect(methods.following).toBe("live");
  for (let count = 0; count < FOLLOWED_LIMIT + 5; count++)
    stream.onEvent({ count });
  expect(methods.followed).toHaveLength(FOLLOWED_LIMIT);
  expect(methods.followed[0].item).toEqual({ count: FOLLOWED_LIMIT + 4 });

  methods.stop();
  expect(stop).toHaveBeenCalledOnce();
  methods.interrupted();
  expect(methods.error).toBe("");

  methods.submit("A");
  expect(methods.followed).toEqual([]);
  methods.interrupted();
  expect(methods).toMatchObject({
    following: "",
    error: "Connection lost. Follow again once reconnected.",
  });

  methods.submit("A");
  stream.onError("The device closed the connection.");
  expect(methods).toMatchObject({
    following: "",
    error: "The device closed the connection.",
  });
  methods.submit("A");
  methods.close();
  expect(stop).toHaveBeenCalledTimes(2);
});
