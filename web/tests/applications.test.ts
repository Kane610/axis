import { expect, test, vi } from "vitest";

import type { AxisConnection } from "../src/data/connection";
import { ApplicationsController } from "../src/features/applications";
import { DeviceViews } from "../src/controllers/device-views";

function controller(selected: { value: string }) {
  const host = {
    connection: {} as AxisConnection,
    deviceViews: new DeviceViews(vi.fn()),
    capabilities: new Map<string, { firmware: string }>(),
    root: () => document,
    selected: () => selected.value,
    selectedInterface: () => null,
    setSelectedInterface: vi.fn(),
    deviceView: () => "Health" as const,
    viewLoading: () => null,
    connectionStatus: () => "connected" as const,
    requestUpdate: vi.fn(),
    updateComplete: () => Promise.resolve(true),
    clearError: vi.fn(),
    setLoading: vi.fn(),
    broadcastCacheMessage: vi.fn(),
    loadDeviceCache: vi.fn(() => Promise.resolve()),
    showDeviceView: vi.fn(() => Promise.resolve()),
    clearRestartConfirmation: vi.fn(),
  };
  return new ApplicationsController(host);
}

test("keeps live application records separate for each selected device", () => {
  const selected = { value: "A" };
  const applications = controller(selected);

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

  selected.value = "B";
  expect(applications.applications).toBeNull();
  expect(applications.applicationPolicy).toBeNull();
  applications.applications = [];
  applications.applicationPolicy = false;

  selected.value = "A";
  expect(applications.applications?.[0]?.name).toBe("camera");
  expect(applications.applicationPolicy).toBe(true);
  selected.value = "B";
  expect(applications.applications).toEqual([]);
  expect(applications.applicationPolicy).toBe(false);
});

test("restores cached summaries as stale read-only state without fabricating live details", () => {
  const selected = { value: "A" };
  const applications = controller(selected);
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
