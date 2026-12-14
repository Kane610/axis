import { expect, test, vi } from "vitest";

import type { AxisConnection } from "../src/data/connection";
import { ApplicationsController } from "../src/features/applications";
import { AppState } from "../src/controllers/app-state";
import { DeviceViews } from "../src/controllers/device-views";

function controller(state: AppState) {
  const host = {
    connection: {} as AxisConnection,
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
