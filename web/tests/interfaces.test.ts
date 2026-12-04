import { expect, test, vi } from "vitest";
import { DeviceViews } from "../src/controllers/device-views";
import { AxisConnection } from "../src/data/connection";
import { InterfacesController } from "../src/features/interfaces";

function setup() {
  const views = new DeviceViews(vi.fn());
  const connection = new AxisConnection(vi.fn());
  const request = vi.spyOn(connection, "callWS");
  const host = {
    select: vi.fn(),
    view: () => "Interfaces" as const,
    exists: () => true,
    requestUpdate: vi.fn(),
    updateComplete: () => Promise.resolve(true),
    root: () => ({
      querySelector: vi.fn(),
      querySelectorAll: vi.fn().mockReturnValue([]),
    }),
    clearError: vi.fn(),
    clearLoading: vi.fn(),
    syncLoading: vi.fn(),
    openApplications: vi.fn().mockResolvedValue(undefined),
    showView: vi.fn().mockResolvedValue(undefined),
    invalidate: vi.fn(),
  };
  const controller = new InterfacesController(connection, views, host);
  return { controller, views, request, host };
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
  expect(views.resultStatus("A", "light_control")).toBe("cached");
  expect(views.resultRefresh("A", "light_control")?.error).toBe(
    "Device unavailable",
  );
  expect(views.data("A").interfaceResults?.has("light_control")).toBe(true);
});

test("shortcut interfaces delegate to their destination without interface reads", async () => {
  const { controller, request, host } = setup();
  await controller.show("A", "applications");
  expect(host.openApplications).toHaveBeenCalledWith("A");
  await controller.show("A", "api_discovery", true);
  expect(host.showView).toHaveBeenCalledWith("A", "APIs", true);
  expect(request).not.toHaveBeenCalled();
  expect(controller.state.detailsOpen).toBe(false);
});
