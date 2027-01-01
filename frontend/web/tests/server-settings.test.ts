import { expect, test, vi } from "vitest";
import { AxisConnection } from "../src/data/connection";
import type {
  AcapCatalog,
  FirmwareCatalog,
  ServerSettings,
} from "../src/data/devices";
import { ServerSettingsController } from "../src/features/server-settings";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => (resolve = done));
  return { promise, resolve };
}

function setup() {
  const connection = new AxisConnection(vi.fn());
  const request = vi.spyOn(connection, "callWS");
  const host = {
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
    renderRoot: { querySelector: vi.fn(), querySelectorAll: vi.fn() },
  };
  const controller = new ServerSettingsController(host, connection, vi.fn());
  return { controller, request };
}

const settings: ServerSettings = {
  selected: null,
  interfaces: [],
  acap_folder: null,
  firmware_folder: null,
};
const catalog: AcapCatalog = {
  folder: "/new",
  packages: [],
  errors: [],
  error: "",
};

test("an older catalogue response cannot replace a newer scan", async () => {
  const { controller, request } = setup();
  request.mockResolvedValueOnce(settings);
  await controller.open();
  const old = deferred<AcapCatalog>();
  request.mockReturnValueOnce(old.promise);
  const olderRead = controller.loadAcapCatalog();
  request.mockResolvedValueOnce(catalog);
  await controller.loadAcapCatalog(true);
  old.resolve({ ...catalog, folder: "/old", error: "Obsolete error" });
  await olderRead;
  expect(controller.state.catalog).toEqual(catalog);
  expect(controller.state.catalogError).toBe("");
});

test("closed settings cannot accept an old catalogue after reopening", async () => {
  const { controller, request } = setup();
  request.mockResolvedValueOnce(settings);
  await controller.open();
  const old = deferred<AcapCatalog>();
  request.mockReturnValueOnce(old.promise);
  const olderRead = controller.loadAcapCatalog();
  controller.close();
  request.mockResolvedValueOnce(settings);
  await controller.open();
  old.resolve(catalog);
  await olderRead;
  expect(controller.state.open).toBe(true);
  expect(controller.state.catalog).toBeNull();
});

test("a failed catalogue read reports its error without discarding existing data", async () => {
  const { controller, request } = setup();
  request.mockResolvedValueOnce(settings);
  await controller.open();
  request.mockResolvedValueOnce(catalog);
  await controller.loadAcapCatalog();
  request.mockRejectedValueOnce(new Error("Cannot scan folder"));
  await controller.loadAcapCatalog(true);
  expect(controller.state.catalog).toEqual(catalog);
  expect(controller.state.catalogError).toBe("Cannot scan folder");
});

test("firmware catalog ignores stale replies and clears on disconnect", async () => {
  const { controller, request } = setup();
  const old = deferred<FirmwareCatalog>();
  const catalog: FirmwareCatalog = {
    folder: "/firmware",
    images: [],
    errors: [],
    error: "",
    matches: {},
    devices: {},
  };
  request.mockReturnValueOnce(old.promise);
  const pending = controller.loadFirmwareCatalog();
  request.mockResolvedValueOnce(catalog);
  await controller.loadFirmwareCatalog(true);
  old.resolve({ ...catalog, folder: "/old" });
  await pending;
  expect(controller.state.firmwareCatalog).toEqual(catalog);
  controller.clearFirmwareCatalog();
  expect(controller.state.firmwareCatalog).toBeNull();
});

test("a folder listing from a cancelled browse cannot replace a newer one", async () => {
  const { controller, request } = setup();
  const older = deferred<unknown>();
  const newer = deferred<unknown>();
  request
    .mockReturnValueOnce(older.promise as never)
    .mockReturnValueOnce(newer.promise as never);
  controller.update({ open: true });
  const first = controller.browseFolders(null);
  controller.closeFolderBrowser();
  const second = controller.browseFolders(null);
  newer.resolve({ path: "/new", parent: "/", directories: [] });
  await second;
  older.resolve({ path: "/old", parent: "/", directories: [] });
  await first;
  expect(controller.state.folderBrowser).toMatchObject({ path: "/new" });
  expect(controller.state.folderBrowserPending).toBe(false);
});

test("loading settings never blocks closing, and a late response is ignored", async () => {
  const { controller, request } = setup();
  const read = deferred<ServerSettings>();
  request.mockReturnValueOnce(read.promise);
  const opening = controller.open();
  expect(controller.state).toMatchObject({ loading: true, pending: false });
  controller.close();
  read.resolve(settings);
  await opening;
  expect(controller.state).toMatchObject({
    open: false,
    loading: false,
    settings: null,
  });
});
