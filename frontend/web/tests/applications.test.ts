import { expect, test, vi } from "vitest";

import { AxisConnection } from "../src/data/connection";
import type { Device } from "../src/data/devices";
import { ApplicationsController } from "../src/features/applications";
import { AppState } from "../src/controllers/app-state";
import { DeviceViews } from "../src/controllers/device-views";

function controller(state: AppState, connection = {} as AxisConnection) {
  const host = {
    connection,
    deviceViews: new DeviceViews(vi.fn()),
    capabilities: new Map<string, { firmware: string }>(),
    state,
    root: () => document,
    selectedInterface: () => null,
    setSelectedInterface: vi.fn(),
    requestUpdate: vi.fn(),
    updateComplete: () => Promise.resolve(true),
    broadcastCacheMessage: vi.fn(),
    loadDeviceCache: vi.fn(() => Promise.resolve()),
    showDeviceView: vi.fn(() => Promise.resolve()),
    clearRestartConfirmation: vi.fn(),
  };
  return new ApplicationsController(host);
}

function connectedState(selected: string): AppState {
  const state = new AppState(vi.fn());
  state.status = "connected";
  state.selected = selected;
  return state;
}

test("keeps live application records separate for each selected device", () => {
  const state = connectedState("A");
  const applications = controller(state);

  applications.applications = [
    {
      id: "camera",
      name: "camera",
      nice_name: "Camera",
      status: "Running",
      version: "1.0",
      vendor: "Vendor",
      application_id: null,
      configuration_page: null,
      license_status: "None",
      license_name: "",
      license_expiration_date: "",
      signature_status: "Signed",
    },
  ];
  applications.applicationPolicy = true;

  state.selected = "B";
  expect(applications.applications).toBeNull();
  expect(applications.applicationPolicy).toBeNull();
  applications.applications = [];
  applications.applicationPolicy = false;

  state.selected = "A";
  expect(applications.applications?.[0]?.name).toBe("camera");
  expect(applications.applicationPolicy).toBe(true);
  state.selected = "B";
  expect(applications.applications).toEqual([]);
  expect(applications.applicationPolicy).toBe(false);
});

test("restores cached summaries as stale read-only state without fabricating live details", () => {
  const state = connectedState("A");
  const applications = controller(state);
  const summary = [
    {
      name: "camera",
      nice_name: "Camera",
      status: "Running",
      version: "1.0",
      signature_status: "Signed",
    },
  ];

  applications.hydrate(
    "A",
    {
      applications: { refreshed_at: 20, data: summary },
      policy: { refreshed_at: 20, data: false },
      updates: {
        refreshed_at: 20,
        data: [
          {
            name: "camera",
            status: "Running",
            version: "1.0",
            candidate_versions: ["2.0"],
          },
        ],
      },
    },
    true,
  );

  expect(applications.summary("A")).toEqual(summary);
  expect(applications.savedUpdates("A")?.[0]?.candidate_versions).toEqual([
    "2.0",
  ]);
  expect(applications.applications).toBeNull();
  expect(applications.applicationPolicy).toBe(false);
  expect(applications.applicationPolicyStale).toBe(true);
  expect(applications.applicationStatus("A")).toBe("cached");
  expect(applications.applicationStatus("A")).not.toBe("fresh");
});

type PendingRequest = {
  type: string;
  params: unknown;
  resolve(value: unknown): void;
  reject(error: Error): void;
};

/** Holds every WebSocket request until the test answers it. */
function liveController() {
  const state = connectedState("A");
  const connection = new AxisConnection(vi.fn());
  const requests: PendingRequest[] = [];
  vi.spyOn(connection, "callWS").mockImplementation(
    (type: string, params: unknown) =>
      new Promise((resolve, reject) =>
        requests.push({ type, params, resolve, reject }),
      ) as never,
  );
  const applications = controller(state, connection);
  const settle = () => new Promise((resolve) => setTimeout(resolve));
  const take = async (type: string) => {
    await settle();
    const index = requests.findIndex((request) => request.type === type);
    expect(index, `${type} request`).toBeGreaterThanOrEqual(0);
    return requests.splice(index, 1)[0];
  };
  return { applications, requests, settle, take };
}

test("an older unsigned-policy read does not undo a confirmed policy change", async () => {
  const { applications, settle, take } = liveController();
  const opening = applications.openApplications("A");
  (await take("device/application-support")).resolve({
    apis: null,
    supported: true,
  });
  const olderPolicy = await take("device/application-policy");
  (await take("device/applications")).resolve([]);
  await opening;

  void applications.loadApplicationInfo("A");
  (await take("device/application-policy")).resolve(false);
  await settle();
  expect(applications.applicationPolicy).toBe(false);

  applications.policyConfirmation = false;
  const changing = applications.applyPolicy({ serial: "A" } as Device);
  const change = await take("device/application-policy-set");
  expect(change.params).toMatchObject({ previous: false, value: true });
  change.resolve(null);
  await changing;
  olderPolicy.resolve(false);
  await settle();

  expect(applications.applicationPolicy).toBe(true);
  expect(applications.applicationPolicyStale).toBe(false);
});

test("late support discovery does not replace a refreshed API list", async () => {
  const { applications, take } = liveController();
  const deviceViews = applications.host.deviceViews;
  const support = applications.ensureApplicationSupport("A");
  const discovery = await take("device/application-support");
  deviceViews.setData("A", {
    ...deviceViews.data("A"),
    apis: [{ id: "fresh-api" }] as never,
  });
  discovery.resolve({ apis: [{ id: "older-api" }], supported: true });
  await support;

  expect(applications.applicationSupported).toBe(true);
  expect(deviceViews.data("A").apis).toEqual([{ id: "fresh-api" }]);
});

test("late support discovery does not fill in an APIs read still in flight", async () => {
  const { applications, take } = liveController();
  const deviceViews = applications.host.deviceViews;
  let failRead!: (error: Error) => void;
  const read = deviceViews.read(
    "A",
    "view:APIs",
    () => new Promise((_, reject) => (failRead = reject)),
    vi.fn(),
    () => true,
  );
  // The shell marks the shown APIs view as loading while its read runs.
  applications.host.state.deviceView = "APIs";
  applications.host.state.loading = "view";
  const support = applications.ensureApplicationSupport("A");
  (await take("device/application-support")).resolve({
    apis: [{ id: "older-api" }],
    supported: true,
  });
  await support;
  expect(deviceViews.data("A").apis).toBeUndefined();

  failRead(new Error("API read failed"));
  await read;
  expect(deviceViews.data("A").apis).toBeUndefined();
  expect(deviceViews.refresh("A", "APIs")?.error).toBe("API read failed");
});

test("the overview stays fetching until the latest update check answers", async () => {
  const { applications, take } = liveController();
  const catalog = {
    folder: "/catalog",
    packages: [{ name: "example", version: "2.0", filename: "example.eap" }],
    errors: [],
    error: "",
  };
  const opening = applications.openApplications("A");
  (await take("device/application-support")).resolve({
    apis: null,
    supported: true,
  });
  (await take("device/application-policy")).resolve(false);
  (await take("device/applications")).resolve([]);
  await opening;
  (await take("acap/catalog")).resolve(catalog);
  const olderUpdates = await take("device/acap-updates");
  expect(applications.applicationStatus("A")).toBe("fetching");

  const refreshing = applications.refreshApplications("A");
  (await take("device/application-support")).resolve({
    apis: null,
    supported: true,
  });
  (await take("device/application-policy")).resolve(false);
  const list = await take("device/applications");
  olderUpdates.resolve([{ name: "example", candidates: [] }]);
  await new Promise((resolve) => setTimeout(resolve));
  expect(applications.applicationStatus("A")).toBe("fetching");
  expect(applications.applicationUpdates).toEqual([]);

  list.resolve([]);
  await refreshing;
  (await take("acap/catalog")).resolve(catalog);
  (await take("device/acap-updates")).resolve([]);
  await new Promise((resolve) => setTimeout(resolve));
  expect(applications.applicationStatus("A")).toBe("fresh");
});
