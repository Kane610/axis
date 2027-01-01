import { expect, test } from "vitest";
import type { Device, Discovery } from "../src/data/devices";
import { deviceDetails, discoveredDetails } from "../src/device-details";

const discovery: Discovery = {
  firmware: "11.0",
  host: "192.0.2.10",
  last_seen: "",
  link_local_host: "",
  macaddress: "AC:CC:8E:12:34:56",
  model: "Discovered model",
  module: "",
  name: "",
  vendor: "",
};

const device = (overrides: Partial<Device> = {}): Device => ({
  alias: "Camera A",
  discovery: null,
  host: "192.0.2.10",
  is_companion: false,
  model: "",
  port: 443,
  serial: "ACCC8E123456",
  verify_ssl: true,
  web_proto: "https",
  ...overrides,
});

test("saved device details lead with the best known model", () => {
  expect(deviceDetails(device(), "12.0", "M3106-L Mk II")).toBe(
    "M3106-L Mk II · 12.0 · 192.0.2.10 · ac:cc:8e:12:34:56",
  );
  expect(deviceDetails(device({ model: "Saved model", discovery }))).toBe(
    "Saved model · 11.0 · 192.0.2.10 · AC:CC:8E:12:34:56",
  );
  expect(deviceDetails(device({ discovery }))).toBe(
    "Discovered model · 11.0 · 192.0.2.10 · AC:CC:8E:12:34:56",
  );
  expect(deviceDetails(device({ serial: "A" }))).toBe("192.0.2.10 · A");
});

test("the model is left out when it is already the device's name", () => {
  expect(deviceDetails(device({ alias: "", model: "M3106" }), "12.0")).toBe(
    "12.0 · 192.0.2.10 · ac:cc:8e:12:34:56",
  );
});

test("discovered device details follow the saved order", () => {
  expect(
    discoveredDetails({
      firmware: "11.0",
      host: "192.0.2.12",
      macaddress: "AC:CC:8E:65:43:21",
      model: "M3106-L Mk II",
      name: "Entrance",
    }),
  ).toBe("M3106-L Mk II · 11.0 · 192.0.2.12 · AC:CC:8E:65:43:21");
  expect(
    discoveredDetails({
      host: "192.0.2.12",
      macaddress: "AC:CC:8E:65:43:21",
      name: "",
    }),
  ).toBe("AC:CC:8E:65:43:21");
});
