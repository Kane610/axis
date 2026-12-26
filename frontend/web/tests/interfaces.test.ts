import { expect, test, vi } from "vitest";
import { AppState } from "../src/controllers/app-state";
import { DeviceViews } from "../src/controllers/device-views";
import { AxisConnection } from "../src/data/connection";
import {
  InterfacesController,
  configurationApiName,
  interfaceSummary,
} from "../src/features/interfaces";
import wireResults from "./fixtures/websocket.json";

function setup(view: "Interfaces" | "APIs" = "Interfaces") {
  const views = new DeviceViews(vi.fn());
  const connection = new AxisConnection(vi.fn());
  const request = vi.spyOn(connection, "callWS");
  const state = new AppState(vi.fn());
  state.deviceView = view;
  const host = {
    state,
    exists: () => true,
    requestUpdate: vi.fn(),
    updateComplete: () => Promise.resolve(true),
    root: () => ({
      querySelector: vi.fn(),
      querySelectorAll: vi.fn().mockReturnValue([]),
    }),
    syncLoading: vi.fn(),
    openApplications: vi.fn().mockResolvedValue(undefined),
    showView: vi.fn().mockResolvedValue(undefined),
    invalidate: vi.fn(),
  };
  const controller = new InterfacesController(connection, views, host);
  // It asks the server, not the device; interface-methods.test.ts tests it.
  vi.spyOn(controller.methods, "describe").mockResolvedValue();
  return { connection, controller, views, request, host };
}

test("closing a pending result keeps its read and reopening reuses the result", async () => {
  const { controller, views, request } = setup();
  let resolve!: (value: unknown) => void;
  request.mockReturnValueOnce(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const reading = controller.show("A", "light_control");
  controller.close();
  expect(controller.state.detailsOpen).toBe(false);
  expect(views.resultStatus("A", "light_control")).toBe("fetching");
  resolve({ lights: [] });
  await reading;
  expect(controller.state.detailsOpen).toBe(false);
  expect(views.data("A").interfaceResults?.get("light_control")).toEqual({
    lights: [],
  });
  await controller.show("A", "light_control");
  expect(request).toHaveBeenCalledOnce();
  expect(controller.state.detailsOpen).toBe(true);

  request.mockRejectedValueOnce(new Error("Device unavailable"));
  await controller.show("A", "light_control", true);
  expect(views.resultStatus("A", "light_control")).toBe("error");
  expect(views.resultRefresh("A", "light_control")?.error).toBe(
    "Device unavailable",
  );
  expect(views.data("A").interfaceResults?.has("light_control")).toBe(true);
});

test.each(["success", "error"])(
  "an interface result %s remains isolated and reusable after selecting another result",
  async (outcome) => {
    const { controller, views, request } = setup();
    let resolve!: (value: unknown) => void;
    let reject!: (reason: Error) => void;
    request.mockReturnValueOnce(
      new Promise((done, fail) => {
        resolve = done;
        reject = fail;
      }),
    );
    const reading = controller.show("A", "Light");
    controller.close();
    let resolveSensor!: (value: unknown) => void;
    request.mockReturnValueOnce(
      new Promise((done) => {
        resolveSensor = done;
      }),
    );
    const sensorReading = controller.show("A", "Sensor");
    if (outcome === "success") resolve({ old: true });
    else reject(new Error("Old error"));
    await reading;
    expect(controller.state.selected).toBe("Sensor");
    expect(controller.state.detailsOpen).toBe(true);
    expect(views.resultStatus("A", "Sensor")).toBe("fetching");
    expect(views.resultRefresh("A", "Sensor")).toBeUndefined();
    resolveSensor({ level: 2 });
    await sensorReading;
    expect(views.resultStatus("A", "Sensor")).toBe("fresh");
    expect(views.data("A").interfaceResults?.get("Sensor")).toEqual({
      level: 2,
    });

    controller.close();
    await controller.show("A", "Light");
    expect(request).toHaveBeenCalledTimes(2);
    if (outcome === "success") {
      expect(views.resultStatus("A", "Light")).toBe("fresh");
      expect(views.data("A").interfaceResults?.get("Light")).toEqual({
        old: true,
      });
    } else {
      expect(views.resultStatus("A", "Light")).toBe("error");
      expect(views.resultRefresh("A", "Light")?.error).toBe("Old error");
    }

    request.mockResolvedValueOnce({ enabled: true });
    await controller.show("A", "Light", true);
    expect(request).toHaveBeenCalledTimes(3);
    expect(views.resultStatus("A", "Light")).toBe("fresh");
    expect(views.resultRefresh("A", "Light")?.error).toBe("");
    expect(views.data("A").interfaceResults?.get("Light")).toEqual({
      enabled: true,
    });
    expect(views.data("A").interfaceResults?.get("Sensor")).toEqual({
      level: 2,
    });
  },
);

test("shortcut interfaces delegate to their destination without interface reads", async () => {
  const { controller, request, host } = setup();
  await controller.show("A", "applications");
  expect(host.openApplications).toHaveBeenCalledWith("A");
  await controller.show("A", "api_discovery", true);
  expect(host.showView).toHaveBeenCalledWith("A", "APIs", true);
  await controller.show("A", "basic_device_info");
  expect(host.showView).toHaveBeenCalledWith("A", "Health", false);
  await controller.show("A", "basic_device_info", true);
  expect(host.showView).toHaveBeenCalledWith("A", "Health", true);
  expect(request).not.toHaveBeenCalled();
  expect(controller.state.detailsOpen).toBe(false);
});

test("firmware actions require fresh reviewed status and refresh after an uncertain write", async () => {
  const { controller, views, request } = setup();
  const status = {
    active_firmware_version: "12",
    active_firmware_part: "part",
    inactive_firmware_version: "11",
    is_committed: true,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: null,
  };
  request.mockResolvedValueOnce({ status, versions: ["1.4"] });
  await controller.show("A", "firmware_management");
  await controller.firmware.write("A");
  expect(request).toHaveBeenCalledTimes(1);
  controller.update({ firmwareConfirm: "rollback" });
  request
    .mockRejectedValueOnce(new Error("Outcome unknown"))
    .mockRejectedValueOnce(new Error("Offline"));
  await controller.firmware.write("A");
  expect(request).toHaveBeenNthCalledWith(2, "device/firmware-action", {
    device: "A",
    action: "rollback",
    previous: {
      active_firmware_version: "12",
      active_firmware_part: "part",
      inactive_firmware_version: "11",
      is_committed: true,
      pending_commit: null,
      last_upgrade_at: null,
    },
    mode: "soft",
    confirmed: true,
  });
  expect(controller.state.firmwareMessage).toBe("Outcome unknown");
  expect(views.resultStatus("A", "firmware_management")).toBe("error");
  controller.update({ firmwareConfirm: "rollback" });
  await controller.firmware.write("A");
  expect(request).toHaveBeenCalledTimes(3);
});

test("legacy status can be reviewed and uploaded without modern commit metadata", async () => {
  const { controller, connection, request } = setup();
  const info = wireResults["device/firmware"];
  request.mockResolvedValue(info);
  const upload = vi
    .spyOn(connection, "upgradeFirmware")
    .mockRejectedValue(new Error("Legacy result unconfirmed"));
  await controller.show("A", "firmware_management");
  controller.firmware.openUpgrade();
  controller.update({
    firmwareFile: new File(["firmware"], "upgrade.bin"),
    firmwareConfirm: "upgrade",
  });
  await controller.firmware.write("A");
  expect(upload).toHaveBeenCalledOnce();
  expect(upload.mock.calls[0]?.[2]).toMatchObject({
    previous: {
      active_firmware_version: "6.50",
      active_firmware_part: null,
      is_committed: null,
    },
    auto_commit: "default",
    auto_rollback: "default",
    factory_default_mode: "none",
  });
  expect(controller.state.firmwareMessage).toBe("Legacy result unconfirmed");
  expect(controller.state.firmwareFailed).toBe(true);
  controller.close();
});

test("a downgrade selects a hard factory default by default", async () => {
  const { controller, connection, request } = setup();
  const status = {
    active_firmware_version: "12",
    active_firmware_part: "part",
    inactive_firmware_version: "11",
    is_committed: true,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: null,
  };
  request.mockResolvedValue({ status, versions: ["1.4"] });
  const upgrade = vi
    .spyOn(connection, "upgradeCatalogFirmware")
    .mockResolvedValue(undefined);
  await controller.show("A", "firmware_management");
  controller.firmware.openUpgrade();
  const image = {
    filename: "P_11_0.bin",
    digest: "a".repeat(64),
    size: 20,
    version: "11.0",
    products: [],
    hardware_ids: [],
    upgradeable_from: [],
    source: "filename" as const,
  };
  controller.firmware.chooseImage({
    image,
    reason: "filename",
    comparison: "older",
  });
  expect(controller.state).toMatchObject({
    firmwareDowngrade: true,
    firmwareMode: "hard",
  });
  controller.update({ firmwareConfirm: "upgrade" });
  await controller.firmware.write("A");
  expect(upgrade.mock.calls[0]?.[2]).toMatchObject({
    factory_default_mode: "hard",
  });
  // Hard is only the default: a downgrade that keeps settings is sent as chosen.
  await controller.show("A", "firmware_management", true);
  controller.firmware.openUpgrade();
  controller.firmware.chooseImage({
    image,
    reason: "filename",
    comparison: "older",
  });
  controller.update({ firmwareMode: "none", firmwareConfirm: "upgrade" });
  await controller.firmware.write("A");
  expect(upgrade.mock.calls[1]?.[2]).toMatchObject({
    factory_default_mode: "none",
  });

  controller.firmware.openUpgrade();
  controller.firmware.chooseImage({
    image,
    reason: "filename",
    comparison: "older",
  });
  controller.firmware.chooseImage({
    image: { ...image, version: "13.0" },
    reason: "filename",
    comparison: "newer",
  });
  expect(controller.state).toMatchObject({
    firmwareDowngrade: false,
    firmwareMode: "none",
  });
  controller.update({ firmwareMode: "soft" });
  controller.firmware.chooseImage({
    image,
    reason: "filename",
    comparison: "unknown",
  });
  expect(controller.state.firmwareMode).toBe("soft");
  controller.firmware.chooseImage({
    image,
    reason: "filename",
    comparison: "older",
  });
  controller.firmware.selectFile({
    length: 1,
    0: new File(["firmware"], "upgrade.bin"),
  } as unknown as FileList);
  expect(controller.state).toMatchObject({
    firmwareDowngrade: false,
    firmwareMode: "none",
    firmwareImage: null,
  });
  controller.close();
});

test("API entry points keep their parent view and share interface results", async () => {
  const { controller, views, request, host } = setup("APIs");
  request.mockResolvedValueOnce({ enabled: true });
  await controller.show("A", "light_control");
  expect(host.state.selected).toBe("A");
  expect(host.state.deviceView).toBe("APIs");
  expect(views.data("A").interfaceResults?.get("light_control")).toEqual({
    enabled: true,
  });
  controller.close();
  await controller.show("A", "light_control");
  expect(request).toHaveBeenCalledOnce();
});

test("PIR changes validate, write the reviewed value, and refresh after failure or success", async () => {
  const { controller, views, request } = setup();
  const sensors = { "0": { id: "0", sensitivity: 0.5, configurable: true } };
  request.mockResolvedValueOnce(sensors);
  await controller.show("A", "pir_sensor_configuration");
  controller.pir.edit("A", "0", 0.5);
  controller.state.pirEdit!.value = "2";
  await controller.pir.save();
  expect(controller.state.pirMessage).toContain("0 to 1");
  expect(request).toHaveBeenCalledTimes(1);
  controller.state.pirEdit!.value = "0.8";
  request.mockResolvedValueOnce(null).mockResolvedValueOnce({
    "0": { ...sensors["0"], sensitivity: 0.79 },
  });
  await controller.pir.save();
  expect(request).toHaveBeenNthCalledWith(2, "device/pir-sensitivity-set", {
    device: "A",
    sensor_id: 0,
    previous: 0.5,
    sensitivity: 0.8,
    confirmed: true,
  });
  expect(request).toHaveBeenNthCalledWith(3, "device/read", {
    device: "A",
    name: "pir_sensor_configuration",
  });
  expect(
    views.data("A").interfaceResults?.get("pir_sensor_configuration"),
  ).toEqual({
    "0": { ...sensors["0"], sensitivity: 0.79 },
  });
  controller.pir.edit("A", "0", 0.79);
  request
    .mockRejectedValueOnce(new Error("Outcome unknown"))
    .mockRejectedValueOnce(new Error("Read failed"));
  await controller.pir.save();
  expect(controller.state.pirMessage).toBe("Outcome unknown");
  expect(views.resultStatus("A", "pir_sensor_configuration")).toBe("error");
});

test("mDNS-SD changes use the reviewed settings and refresh after failure or success", async () => {
  const { controller, views, request } = setup();
  const name = "device_configuration.mdnssd";
  const settings = { enabled: true, friendly_name: "Camera" };
  request.mockResolvedValueOnce({ "0": { id: "0", ...settings } });
  await controller.show("A", name);
  controller.mdns.change("A", settings, {
    field: "friendly_name",
    value: "Front door",
  });
  request
    .mockResolvedValueOnce(wireResults["device/mdnssd-setting"])
    .mockResolvedValueOnce({
      "0": { id: "0", enabled: true, friendly_name: "Front door" },
    });
  await controller.mdns.save("friendly_name");
  expect(request).toHaveBeenNthCalledWith(2, "device/mdnssd-setting", {
    device: "A",
    field: "friendly_name",
    previous: settings,
    value: "Front door",
    confirmed: true,
  });
  expect(request).toHaveBeenNthCalledWith(3, "device/read", {
    device: "A",
    name,
  });
  const updated = { enabled: true, friendly_name: "Front door" };
  controller.mdns.change("A", updated, { field: "enabled", value: false });
  request
    .mockRejectedValueOnce(new Error("Outcome unknown"))
    .mockRejectedValueOnce(new Error("Offline"));
  await controller.mdns.save("enabled");
  expect(controller.state.mdnsMessage).toBe("Outcome unknown");
  expect(views.resultStatus("A", name)).toBe("error");
  controller.mdns.change("A", updated, { field: "enabled", value: false });
  await controller.mdns.save("enabled");
  expect(controller.state.mdnsMessage).toContain("Refresh");
  expect(request).toHaveBeenCalledTimes(5);
});

test("closing an output action does not show its result in a reopened dialog", async () => {
  const { controller, request } = setup();
  const ports = { "0": { id: "0", direction: "output" } };
  request.mockResolvedValueOnce(ports).mockResolvedValueOnce({ "0": false });
  await controller.show("A", "port_cgi");
  let resolve!: (value: null) => void;
  request.mockReturnValueOnce(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const action = controller.ports.toggle("A", "0", false);
  controller.close();
  await controller.show("A", "port_cgi");
  request.mockResolvedValueOnce(ports).mockResolvedValueOnce({ "0": true });
  resolve(null);
  await action;
  expect(controller.state.portMessage).toBe("");
  expect(controller.state.portPending).toBe(false);
});

test("managed ports save reviewed settings and refresh after an uncertain toggle", async () => {
  const { controller, views, request } = setup();
  const previous = {
    direction: "output",
    name: "Relay",
    normal_state: "closed",
    state: "closed",
    usage: "door",
    configurable: false,
    readonly: false,
  };
  const ports = { relay: { id: "relay", ...previous } };
  request.mockResolvedValueOnce(ports);
  await controller.show("A", "io_port_management");
  controller.ports.edit(
    "A",
    "relay",
    false,
    {
      name: previous.name,
      usage: previous.usage,
      direction: previous.direction,
      normal_state: previous.normal_state,
    },
    previous,
  );
  controller.ports.change("usage", "alarm");
  request.mockResolvedValueOnce(null).mockResolvedValueOnce(ports);
  await controller.ports.save();
  expect(request).toHaveBeenNthCalledWith(2, "device/managed-port-set", {
    device: "A",
    port_id: "relay",
    previous,
    settings: { usage: "alarm" },
    confirmed: true,
  });
  expect(request).toHaveBeenNthCalledWith(3, "device/read", {
    device: "A",
    name: "io_port_management",
  });
  request
    .mockRejectedValueOnce(new Error("Outcome unknown"))
    .mockRejectedValueOnce(new Error("Read failed"));
  await controller.ports.toggleManaged("A", "relay", previous);
  expect(request).toHaveBeenNthCalledWith(4, "device/managed-port-set", {
    device: "A",
    port_id: "relay",
    previous,
    settings: { state: "open" },
    confirmed: true,
  });
  expect(controller.state.portMessage).toBe("Outcome unknown");
  expect(views.resultStatus("A", "io_port_management")).toBe("error");
  await controller.ports.toggleManaged("A", "relay", previous);
  expect(request).toHaveBeenCalledTimes(5);
});

test("selecting another interface discards every editor's unsaved state", async () => {
  const { controller, request } = setup();
  request.mockResolvedValue({});
  await controller.show("A", "pir_sensor_configuration");
  controller.pir.edit("A", "0", 0.5);
  controller.ports.edit("A", "1", true, { usage: "door" });
  controller.mdns.change(
    "A",
    { enabled: true, friendly_name: "Camera" },
    { field: "friendly_name", value: "Door" },
  );
  controller.firmware.openUpgrade();
  controller.siren.change("duration", "10");
  controller.update({
    mdnsScanServices: "_http._tcp",
    mdnsScanResults: [],
    firmwareConfirm: "rollback",
  });

  await controller.show("A", "light_control");

  expect(controller.state).toMatchObject({
    selected: "light_control",
    pirEdit: null,
    portEdit: null,
    mdnsEdit: null,
    mdnsScanServices: "",
    mdnsScanResults: null,
    firmwareConfirm: null,
    firmwareUpgradeOpen: false,
    sirenDraft: { pattern: "", intensity: "", duration: "", priority: "" },
  });
});

test("only the latest configuration resource read is shown", async () => {
  const { controller, request } = setup();
  const pending: ((value: unknown) => void)[] = [];
  request.mockImplementation(
    () => new Promise((resolve) => pending.push(resolve)) as never,
  );
  controller.openConfigurationApi("mdnssd");
  const documentation = controller.readConfigurationResource(
    "A",
    "mdnssd",
    "v2",
    "doc",
  );
  const openApi = controller.readConfigurationResource(
    "A",
    "mdnssd",
    "v2",
    "rest_openapi",
  );
  expect(request).toHaveBeenLastCalledWith(
    "device/configuration-resource",
    expect.objectContaining({ api_id: "mdnssd", resource: "rest_openapi" }),
  );
  pending[1]("new result");
  await openApi;
  pending[0]("stale result");
  await documentation;
  expect(controller.state.configurationResource).toEqual({
    kind: "rest_openapi",
    pending: false,
    result: "new result",
  });

  const rest = controller.readConfigurationResource(
    "A",
    "mdnssd",
    "v2",
    "rest_api",
  );
  controller.closeConfigurationApi();
  controller.openConfigurationApi("other");
  pending[2]({ stale: true });
  await rest;
  expect(controller.state.configurationResource).toBeNull();
});

const item = {
  api_id: "",
  api_version: "",
  initialized: false,
  items: 0,
  listed: false,
  name: "Light",
  probe_attempted: false,
  probe_succeeded: false,
  supported: true,
};

test("an interface row names its API and items, then the library's view in a fixed order", () => {
  expect(
    interfaceSummary({
      ...item,
      api_id: "light-control",
      api_version: "1.2",
      initialized: true,
      items: 2,
      listed: true,
      probe_attempted: true,
      probe_succeeded: true,
    }),
  ).toEqual({
    identity: "light-control v1.2 · 2 items",
    facts: [
      { state: "yes", text: "Initialized" },
      { state: "yes", text: "Advertised" },
      { state: "yes", text: "Probe succeeded" },
    ],
  });
  expect(interfaceSummary({ ...item, items: 1 }).identity).toBe(
    "No API reported · 1 item",
  );
  expect(
    interfaceSummary({ ...item, items: undefined as unknown as number })
      .identity,
  ).toBe("No API reported · items unknown");
  expect(
    interfaceSummary({ ...item, probe_attempted: true }).facts.map(
      (fact) => fact.text,
    ),
  ).toEqual(["Not initialized", "Not advertised", "Probe failed"]);
});

test("an interface row keeps its source and says when availability is unknown", () => {
  expect(
    interfaceSummary({
      ...item,
      name: "device_configuration.basic_device_info",
      configuration_api_id: "basic-device-info",
      api_version: "1",
    }).identity,
  ).toBe(
    "Anonymous access (read-only) · Device Configuration · basic-device-info v1 · 0 items",
  );
  const unknown = interfaceSummary({
    ...item,
    availability: "unknown",
    discovery_error: "authentication",
  });
  expect(unknown.facts.map((fact) => fact.text)).toEqual([
    "Availability unknown; authentication required",
    "Not initialized",
    "Advertisement unknown",
    "Not probed",
  ]);
  expect(
    interfaceSummary({
      ...item,
      name: "firmware_management",
      supported: false,
    }).identity,
  ).toBe(
    "Legacy upgrades available; modern firmware controls are not advertised.",
  );
});

test("device actions open firmware operations only when a fresh status allows them", async () => {
  const status = {
    active_firmware_version: "12",
    active_firmware_part: "part" as string | null,
    inactive_firmware_version: null,
    is_committed: true as boolean | null,
    pending_commit: null,
    time_to_rollback: null,
    last_upgrade_at: null,
  };
  const start = async (
    action: "upgrade" | "factory_default",
    overrides: Partial<typeof status> = {},
  ) => {
    const { controller, host, request } = setup("Interfaces");
    host.state.selected = "A";
    request.mockResolvedValueOnce({
      status: { ...status, ...overrides },
      versions: ["1.4"],
    });
    await controller.firmware.start("A", action);
    expect(host.showView).toHaveBeenCalledWith("A", "Interfaces");
    expect(request).toHaveBeenCalledWith("device/firmware", { device: "A" });
    expect(controller.state.selected).toBe("firmware_management");
    return controller.state;
  };
  expect((await start("upgrade")).firmwareUpgradeOpen).toBe(true);
  expect(
    (await start("upgrade", { is_committed: false })).firmwareUpgradeOpen,
  ).toBe(false);
  expect((await start("factory_default")).firmwareConfirm).toBe(
    "factory_default",
  );
  const legacy = await start("factory_default", { active_firmware_part: null });
  expect(legacy.firmwareConfirm).toBeNull();
  expect(legacy.firmwareMessage).toContain("Factory default needs");

  const { controller, host, request } = setup("Interfaces");
  host.state.selected = "A";
  request.mockRejectedValueOnce(new Error("offline"));
  await controller.firmware.start("A", "upgrade");
  expect(controller.state.firmwareUpgradeOpen).toBe(false);
});

test("device actions open nothing when another device or view was chosen meanwhile", async () => {
  for (const change of [
    (state: { selected: string | null; deviceView: string }) => {
      state.selected = "B";
    },
    (state: { selected: string | null; deviceView: string }) => {
      state.deviceView = "Events";
    },
  ]) {
    const { controller, host, request } = setup("Interfaces");
    host.state.selected = "A";
    vi.mocked(host.showView).mockImplementationOnce(async () => {
      change(host.state);
    });
    await controller.firmware.start("A", "upgrade");
    expect(request).not.toHaveBeenCalledWith("device/firmware", {
      device: "A",
    });
    expect(controller.state.detailsOpen).toBe(false);
    expect(controller.state.firmwareUpgradeOpen).toBe(false);
  }
});

const SIREN_RESULT = {
  capabilities: {
    poe_class: "4",
    patterns: {
      siren: [
        {
          name: "Siren: Evac",
          intensity: { "4": { default: 2, possible: [1, 2, 3] } },
          priority: { default: 3, possible: [1, 2, 3] },
        },
      ],
    },
  },
  profiles: { Alarm: { description: "", signals: { siren: {} } } },
  status: [],
};

test("siren starts and stops send once and read the status again after failure or success", async () => {
  const { controller, views, request } = setup();
  request.mockResolvedValueOnce(SIREN_RESULT);
  await controller.show("A", "siren_and_light");

  await controller.siren.start("A");
  expect(controller.state.sirenMessage).toBe("Choose a pattern.");
  controller.siren.change("pattern", "Siren: Evac");
  controller.siren.change("duration", "1.5");
  await controller.siren.start("A");
  expect(controller.state.sirenMessage).toContain("whole seconds");
  expect(request).toHaveBeenCalledTimes(1);

  controller.siren.change("intensity", "3");
  controller.siren.change("duration", " 10 ");
  request
    .mockResolvedValueOnce(wireResults["device/siren-start"])
    .mockResolvedValueOnce(SIREN_RESULT);
  await controller.siren.start("A");
  expect(request).toHaveBeenNthCalledWith(2, "device/siren-start", {
    device: "A",
    pattern: "Siren: Evac",
    intensity: 3,
    duration: 10,
    confirmed: true,
  });
  expect(request).toHaveBeenNthCalledWith(3, "device/read", {
    device: "A",
    name: "siren_and_light",
  });
  expect(controller.state).toMatchObject({
    sirenMessage: "Started.",
    sirenFailed: false,
    sirenPending: false,
  });

  request.mockResolvedValueOnce(null).mockResolvedValueOnce(SIREN_RESULT);
  await controller.siren.startProfile("A", "Alarm");
  expect(request).toHaveBeenNthCalledWith(4, "device/siren-start", {
    device: "A",
    profile: "Alarm",
    confirmed: true,
  });
  expect(controller.state.sirenMessage).toBe("Started profile Alarm.");

  request
    .mockRejectedValueOnce(new Error("Stop outcome is unknown."))
    .mockRejectedValueOnce(new Error("Read failed"));
  await controller.siren.stop("A", { all: true }, "Stopped everything");
  expect(request).toHaveBeenNthCalledWith(6, "device/siren-stop", {
    device: "A",
    all: true,
    confirmed: true,
  });
  expect(controller.state).toMatchObject({
    sirenMessage: "Stop outcome is unknown.",
    sirenFailed: true,
  });
  expect(views.resultStatus("A", "siren_and_light")).toBe("error");

  await controller.siren.stop("A", { siren_id: 1 }, "Stopped");
  expect(controller.state.sirenMessage).toContain("Refresh the status");
  expect(request).toHaveBeenCalledTimes(7);
});

test("changing the siren pattern resets the settings that depend on it", () => {
  const { controller } = setup();
  controller.siren.change("intensity", "3");
  controller.siren.change("priority", "2");
  controller.siren.change("duration", "5");
  controller.siren.change("pattern", "Siren: Evac");
  expect(controller.state.sirenDraft).toEqual({
    pattern: "Siren: Evac",
    intensity: "",
    duration: "5",
    priority: "",
  });
});

const SIREN_CONFIG_RESULT = {
  0: {
    id: "0",
    functions: {
      Siren: {
        name: "Siren",
        function_class: "SIREN",
        health_check_supported: true,
        patterns: {
          Evac: { name: "Evac", intensities: [1, 2], priorities: [1, 2] },
        },
        tasks: {},
      },
    },
    maintenance_mode: { running: false, supported: true },
    profiles: {},
  },
};

test("siren configuration changes send once and read the configuration again", async () => {
  const { controller, views, request } = setup();
  request.mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.show("A", "device_configuration.siren_and_light");

  await controller.sirenConfig.start("A");
  expect(controller.state.sirenConfigMessage).toBe(
    "Choose a function and pattern.",
  );
  controller.sirenConfig.change("function", "Siren");
  controller.sirenConfig.change("pattern", "Evac");
  controller.sirenConfig.change("duration", "0");
  await controller.sirenConfig.start("A");
  expect(controller.state.sirenConfigMessage).toContain("whole seconds");
  expect(request).toHaveBeenCalledTimes(1);

  controller.sirenConfig.change("intensity", "2");
  controller.sirenConfig.change("duration", " 30 ");
  request
    .mockResolvedValueOnce(wireResults["device/siren-config"])
    .mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.sirenConfig.start("A");
  expect(request).toHaveBeenNthCalledWith(2, "device/siren-config", {
    device: "A",
    action: "start-pattern",
    function: "Siren",
    pattern: "Evac",
    settings: { intensity: 2, duration: { unit: "SECONDS", value: 30 } },
    confirmed: true,
  });
  expect(request).toHaveBeenNthCalledWith(3, "device/read", {
    device: "A",
    name: "device_configuration.siren_and_light",
  });
  expect(controller.state).toMatchObject({
    sirenConfigMessage: "Started.",
    sirenConfigFailed: false,
    sirenConfigPending: false,
  });

  request
    .mockResolvedValueOnce({ healthy: false })
    .mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.sirenConfig.send(
    "A",
    { action: "health-check", function: "Siren" },
    "Siren health check",
  );
  expect(controller.state.sirenConfigMessage).toBe(
    "Siren health check: the function reports a problem.",
  );
  request
    .mockResolvedValueOnce({ healthy: true })
    .mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.sirenConfig.send(
    "A",
    { action: "health-check", function: "Siren" },
    "Siren health check",
  );
  expect(controller.state.sirenConfigMessage).toBe(
    "Siren health check: healthy.",
  );

  request
    .mockRejectedValueOnce(
      new Error("Siren and light change outcome is unknown."),
    )
    .mockRejectedValueOnce(new Error("Read failed"));
  await controller.sirenConfig.send(
    "A",
    { action: "stop", stop_all: true },
    "Stopped every task",
  );
  expect(request).toHaveBeenNthCalledWith(8, "device/siren-config", {
    device: "A",
    action: "stop",
    stop_all: true,
    confirmed: true,
  });
  expect(controller.state).toMatchObject({
    sirenConfigMessage: "Siren and light change outcome is unknown.",
    sirenConfigFailed: true,
  });
  expect(views.resultStatus("A", "device_configuration.siren_and_light")).toBe(
    "error",
  );

  await controller.sirenConfig.send(
    "A",
    { action: "stop", profile: "Alarm" },
    "Stopped",
  );
  expect(controller.state.sirenConfigMessage).toContain(
    "Refresh the configuration",
  );
  expect(request).toHaveBeenCalledTimes(9);
});

test("changing the siren configuration function resets what depends on it", () => {
  const { controller } = setup();
  controller.sirenConfig.change("function", "Light");
  controller.sirenConfig.change("pattern", "Pulse");
  controller.sirenConfig.change("intensity", "3");
  controller.sirenConfig.change("priority", "2");
  controller.sirenConfig.change("duration", "5");
  controller.sirenConfig.change("function", "Siren");
  expect(controller.state.sirenConfigDraft).toEqual({
    function: "Siren",
    pattern: "",
    intensity: "",
    priority: "",
    duration: "5",
  });
});

test("a setting chosen in the siren configuration is sent by Change and then forgotten", async () => {
  const { controller, request } = setup();
  request.mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.show("A", "device_configuration.siren_and_light");
  expect(controller.sirenConfig.value("task:Siren:3:intensity", "1")).toBe("1");
  controller.sirenConfig.edit("task:Siren:3:intensity", "2");
  expect(controller.sirenConfig.value("task:Siren:3:intensity", "1")).toBe("2");
  expect(controller.sirenConfig.value("beam:Light", "Wide")).toBe("Wide");

  request
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.sirenConfig.send(
    "A",
    {
      action: "change-task",
      function: "Siren",
      task_id: "3",
      setting: "intensity",
      value: 2,
    },
    "Changed intensity of Siren task 3",
  );
  expect(request).toHaveBeenNthCalledWith(2, "device/siren-config", {
    device: "A",
    action: "change-task",
    function: "Siren",
    task_id: "3",
    setting: "intensity",
    value: 2,
    confirmed: true,
  });
  expect(controller.state).toMatchObject({
    sirenConfigSetting: null,
    sirenConfigMessage: "Changed intensity of Siren task 3.",
  });

  controller.sirenConfig.edit("beam:Light", "Narrow");
  await controller.show("A", "light_control");
  expect(controller.state.sirenConfigSetting).toBeNull();
});

test("siren configuration profiles are added, extended and removed through confirmed forms", async () => {
  const { controller, request } = setup();
  request.mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.show("A", "device_configuration.siren_and_light");

  await controller.sirenConfig.addProfile("A");
  expect(controller.state.sirenConfigMessage).toBe("Enter a profile name.");
  controller.sirenConfig.changeProfile("name", "Night");
  controller.sirenConfig.changeProfile("resumeOnStartup", true);
  request
    .mockRejectedValueOnce(new Error("The device refused to add the profile."))
    .mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.sirenConfig.addProfile("A");
  expect(controller.state.sirenConfigProfileDraft.name).toBe("Night");
  request
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.sirenConfig.addProfile("A");
  expect(request).toHaveBeenNthCalledWith(4, "device/siren-config", {
    device: "A",
    action: "add-profile",
    profile: "Night",
    resume_on_startup: true,
    confirmed: true,
  });
  expect(controller.state).toMatchObject({
    sirenConfigMessage: "Added profile Night.",
    sirenConfigProfileDraft: {
      name: "",
      description: "",
      resumeOnStartup: false,
    },
  });

  controller.sirenConfig.openFunctionForm("Night");
  await controller.sirenConfig.addProfileFunction("A");
  expect(controller.state.sirenConfigMessage).toBe(
    "Choose a function and pattern.",
  );
  controller.sirenConfig.changeFunction("function", "Siren");
  controller.sirenConfig.changeFunction("pattern", "Evac");
  controller.sirenConfig.changeFunction("priority", "1");
  controller.sirenConfig.changeFunction("function", "Siren");
  expect(controller.state.sirenConfigFunctionDraft).toEqual({
    profile: "Night",
    function: "Siren",
    pattern: "",
    intensity: "",
    priority: "",
  });
  controller.sirenConfig.changeFunction("pattern", "Evac");
  controller.sirenConfig.changeFunction("intensity", "2");
  request
    .mockRejectedValueOnce(new Error("Refused"))
    .mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.sirenConfig.addProfileFunction("A");
  expect(controller.state.sirenConfigFunctionDraft.profile).toBe("Night");
  request
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.sirenConfig.addProfileFunction("A");
  expect(request).toHaveBeenNthCalledWith(8, "device/siren-config", {
    device: "A",
    action: "add-profile-function",
    profile: "Night",
    function: "Siren",
    pattern: "Evac",
    settings: { intensity: 2 },
    confirmed: true,
  });
  expect(controller.state.sirenConfigMessage).toBe(
    "Added Siren to profile Night.",
  );
  expect(controller.state.sirenConfigFunctionDraft.profile).toBe("");

  controller.sirenConfig.confirmRemove("profile:Night");
  expect(controller.state.sirenConfigRemoving).toBe("profile:Night");
  controller.sirenConfig.confirmRemove(null);
  expect(controller.state.sirenConfigRemoving).toBeNull();
  controller.sirenConfig.confirmRemove("profile:Night");
  request
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce(SIREN_CONFIG_RESULT);
  await controller.sirenConfig.send(
    "A",
    { action: "remove-profile", profile: "Night" },
    "Removed profile Night",
  );
  expect(controller.state.sirenConfigRemoving).toBeNull();

  controller.sirenConfig.openFunctionForm("Night");
  controller.sirenConfig.changeProfile("name", "Draft");
  await controller.show("A", "light_control");
  expect(controller.state).toMatchObject({
    sirenConfigFunctionDraft: { profile: "" },
    sirenConfigProfileDraft: { name: "" },
  });
});

test("an API's ID becomes a readable name", () => {
  for (const [id, name] of [
    ["siren-and-light", "Siren and Light"],
    ["basic-device-info", "Basic Device Info"],
    ["mdnssd", "mDNS-SD"],
    ["some_new.api", "Some New Api"],
    ["--", "--"],
  ])
    expect(configurationApiName(id)).toBe(name);
});
