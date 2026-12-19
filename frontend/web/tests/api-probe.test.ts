import { expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import { ApiProbeController, probeParams } from "../src/features/api-probe";
import wireResults from "./fixtures/websocket.json";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

function setup() {
  const connection = new AxisConnection(vi.fn());
  const request = vi.spyOn(connection, "callWS");
  const focus = vi.fn();
  const host = {
    requestUpdate: vi.fn(),
    updateComplete: () => Promise.resolve(true),
    root: () => ({ querySelector: () => ({ focus }) }) as unknown as ParentNode,
  };
  const probe = new ApiProbeController(connection, host);
  probe.path = " /axis-cgi/siren_and_light.cgi ";
  return { probe, request, focus };
}

test("parameters must be empty or a JSON object", () => {
  expect(probeParams(" ")).toEqual({});
  expect(probeParams('{"id": 1}')).toEqual({ params: { id: 1 } });
  for (const text of ["[1]", "1", "null", "{"])
    expect(probeParams(text)).toBe(
      "Parameters must be a JSON object, such as {}.",
    );
});

test("sends the probe and keeps the device's reply as it is", async () => {
  const { probe, request } = setup();
  request.mockResolvedValueOnce(wireResults["device/probe"]);
  await probe.send("SERIAL");
  expect(request).toHaveBeenCalledWith("device/probe", {
    device: "SERIAL",
    path: "/axis-cgi/siren_and_light.cgi",
    method: "getSupportedVersions",
    api_version: "1.0",
  });
  expect(probe.reply).toEqual({ value: wireResults["device/probe"] });
  expect(probe.pending).toBe(false);
});

test("invalid parameters stop the probe before the server is asked", async () => {
  const { probe, request } = setup();
  probe.params = "[1]";
  await probe.send("SERIAL");
  expect(request).not.toHaveBeenCalled();
  expect(probe.error).toBe("Parameters must be a JSON object, such as {}.");
});

test("a newer probe or closing drops an older reply", async () => {
  const { probe, request, focus } = setup();
  const first = deferred<unknown>();
  request.mockReturnValueOnce(first.promise as Promise<never>);
  const older = probe.send("SERIAL");
  request.mockResolvedValueOnce({ data: "newer" });
  await probe.send("SERIAL");
  first.resolve({ data: "older" });
  await older;
  expect(probe.reply).toEqual({ value: { data: "newer" } });

  const late = deferred<unknown>();
  request.mockReturnValueOnce(late.promise as Promise<never>);
  probe.show();
  const closing = probe.send("SERIAL");
  expect(probe.pending).toBe(true);
  probe.close();
  late.reject(new Error("Connection lost."));
  await closing;
  expect(probe).toMatchObject({
    open: false,
    pending: false,
    error: "",
    reply: null,
  });
  expect(probe.path).toBe(" /axis-cgi/siren_and_light.cgi ");
  await Promise.resolve();
  expect(focus).toHaveBeenCalledOnce();
});

test("a failed probe shows its error", async () => {
  const { probe, request } = setup();
  request.mockRejectedValueOnce(
    new Error("The device did not answer with JSON."),
  );
  await probe.send("SERIAL");
  expect(probe).toMatchObject({
    error: "The device did not answer with JSON.",
    reply: null,
    pending: false,
  });
});
