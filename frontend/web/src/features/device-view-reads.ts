/**
 * Opens a device's Health, APIs and Interfaces views and reads them.
 *
 * A view shows saved data first and reads the device only when asked to
 * refresh or when nothing fresh is shown. Reading Health also notices a
 * replaced device or changed firmware and drops what was read before.
 */
import type { AppState } from "../controllers/app-state";
import {
  DeviceViews,
  type DeviceView,
  type ReadKey,
  type StatusView,
} from "../controllers/device-views";
import type { AxisConnection, CacheChange } from "../data/connection";
import {
  fetchApis,
  fetchDeviceCache,
  fetchHealth,
  fetchInterfaces,
  type CachedDeviceViews,
  type Device,
} from "../data/devices";
import type { ApplicationsController } from "./applications";
import type { EventsController } from "./events";
import type { InterfacesController } from "./interfaces";
import type { ServerSettingsController } from "./server-settings";

/** What the shell remembers about a device to notice changed firmware. */
export type DeviceCapabilities = {
  firmware: string;
};

export type DeviceViewReadsHost = {
  readonly state: AppState;
  readonly connection: AxisConnection;
  readonly deviceViews: DeviceViews;
  readonly capabilities: Map<string, DeviceCapabilities>;
  readonly events: EventsController;
  readonly applications: ApplicationsController;
  readonly interfaces: InterfacesController;
  readonly serverSettings: ServerSettingsController;
  /** The saved devices. */
  devices(): Device[];
  root(): Pick<ParentNode, "querySelector">;
  requestUpdate(): void;
  broadcastCacheMessage(message: CacheChange): void;
};

export class DeviceViewReadsController {
  constructor(private readonly host: DeviceViewReadsHost) {}

  /** The read key that orders reads of a view. */
  key(view: StatusView): ReadKey {
    return `view:${view}`;
  }

  /** Show what the server saved for the device, once per device. */
  loadCache(serial: string): Promise<void> {
    return this.host.deviceViews.loadCache(
      serial,
      (warning) => fetchDeviceCache(this.host.connection, serial, warning),
      (views) => this.hydrate(serial, views),
      () => this.host.devices().some((device) => device.serial === serial),
    );
  }

  private hydrate(serial: string, cached: CachedDeviceViews): void {
    const device = this.host.devices().find((item) => item.serial === serial);
    if (!device) return;
    const firmwareMatches = this.host.deviceViews.hydrate(device, cached);
    this.host.applications.hydrate(serial, cached, firmwareMatches);
  }

  /** Mark the shell as loading while the shown view or interface reads. */
  syncLoading(): void {
    if (this.host.events.open) {
      this.host.state.loading = null;
      return;
    }
    const viewKey = this.key(this.host.state.deviceView);
    const interfaceKey =
      !this.host.interfaces.state.detailsOpen ||
      this.host.interfaces.state.selected === null
        ? null
        : this.host.interfaces.readKey(this.host.interfaces.state.selected);
    const key = this.host.deviceViews.pending(this.host.state.selected, viewKey)
      ? viewKey
      : interfaceKey &&
          this.host.deviceViews.pending(this.host.state.selected, interfaceKey)
        ? interfaceKey
        : null;
    this.host.state.loading =
      key === null ? null : key === viewKey ? "view" : "interface";
  }

  private async read<T>(
    serial: string,
    key: ReadKey,
    load: () => Promise<T>,
    apply: (result: T) => void,
  ): Promise<void> {
    this.host.state.error = "";
    return this.host.deviceViews.read(serial, key, load, apply, () =>
      this.host.devices().some((device) => device.serial === serial),
    );
  }

  /** Open a device view, reading the device when nothing fresh is shown. */
  async show(serial: string, view: DeviceView, refresh = false): Promise<void> {
    if (this.host.applications.applicationPending) return;
    this.host.interfaces.hide();
    if (view === "Events") {
      if (this.host.applications.applicationsOpen)
        this.host.applications.closeApplications(false);
      this.host.state.selected = serial;
      this.host.state.error = "";
      this.host.state.loading = null;
      this.host.events.show(serial);
      this.host.requestUpdate();
      return;
    }
    this.host.events.close();
    if (view === "Applications")
      return this.host.applications.openApplications(serial, refresh);
    if (this.host.applications.applicationsOpen)
      this.host.applications.closeApplications(false);
    if (this.host.state.selected !== serial) {
      this.host.state.selected = serial;
      this.host.interfaces.update({ selected: null });
    }
    if (this.host.state.deviceView !== view) {
      const content = this.host.root().querySelector(".dialog-content");
      if (content) content.scrollTop = 0;
    }
    this.host.state.selected = serial;
    this.host.state.deviceView = view;
    void this.loadCache(serial);
    const requestKey = this.key(view);
    this.syncLoading();
    if (!refresh && this.host.deviceViews.pending(serial, requestKey)) {
      this.syncLoading();
      return;
    }
    const status = this.host.deviceViews.refresh(serial, view);
    const data = this.host.deviceViews.data(serial);
    const hasViewData =
      view === "Health"
        ? Boolean(data.health)
        : view === "APIs"
          ? Boolean(data.apis)
          : Boolean(data.interfaces);
    if (!refresh && status?.error) {
      this.host.deviceViews.clearPersisted(serial, view);
      this.useCached();
      return;
    }
    if (!refresh && hasViewData && !status?.persisted) {
      if (
        view === "APIs" &&
        data.apis?.some((api) => api.id === "device-config") &&
        !data.interfaceResults?.has("device_configuration") &&
        !this.host.deviceViews.pending(
          serial,
          "interface:device_configuration",
        ) &&
        !this.host.deviceViews.resultRefresh(serial, "device_configuration")
          ?.error
      )
        void this.host.interfaces.refreshConfigurationCatalog(serial);
      this.useCached();
      return;
    }
    if (!refresh && hasViewData && status?.persisted)
      this.host.deviceViews.clearPersisted(serial, view);
    if (view === "Health") {
      return this.read(
        serial,
        requestKey,
        () =>
          this.host.deviceViews.readCached(serial, "Health", (onWarning) =>
            fetchHealth(this.host.connection, serial, onWarning),
          ),
        (health) => {
          const current = this.host.deviceViews.data(serial);
          const previous = current.health;
          const firmware = health.firmware_version.trim();
          const valid =
            health.serial === serial &&
            !!firmware &&
            !["unknown", "<unknown>", "none", "n/a"].includes(
              firmware.toLowerCase(),
            );
          let cached = this.host.capabilities.get(serial);
          const invalidated =
            !valid ||
            (cached && cached.firmware !== health.firmware_version) ||
            (previous &&
              (previous.serial !== health.serial ||
                previous.product !== health.product ||
                previous.model !== health.model ||
                previous.firmware_version !== health.firmware_version));
          if (invalidated) {
            if (
              valid &&
              previous &&
              (previous.serial !== health.serial ||
                previous.product !== health.product ||
                previous.model !== health.model ||
                previous.firmware_version !== health.firmware_version)
            )
              this.host.broadcastCacheMessage({
                type: "device-changed",
                serial,
              });
            this.host.applications.invalidateDeviceReadData(serial, requestKey);
            this.host.capabilities.delete(serial);
            this.host.applications.forget(serial);
            cached = undefined;
            if (this.host.state.selected === serial)
              this.host.interfaces.update({ selected: null });
          }
          if (valid && !cached) {
            cached = { firmware: health.firmware_version };
            this.host.capabilities.set(serial, cached);
          }
          if (
            valid &&
            !invalidated &&
            cached?.firmware === health.firmware_version
          )
            this.host.deviceViews.restoreCapabilities(serial);
          this.host.deviceViews.setData(serial, {
            ...this.host.deviceViews.data(serial),
            health,
          });
          void this.host.serverSettings.loadFirmwareCatalog();
          if (
            this.host.state.selected === serial &&
            this.host.applications.applicationSupported === null
          )
            void this.host.applications.ensureApplicationSupport(serial);
        },
      );
    }
    if (view === "APIs")
      return this.read(
        serial,
        requestKey,
        () =>
          this.host.deviceViews.readCached(serial, "APIs", (onWarning) =>
            fetchApis(this.host.connection, serial, onWarning),
          ),
        (apis) => {
          this.host.deviceViews.setData(serial, {
            ...this.host.deviceViews.data(serial),
            apis,
          });
          if (apis.some((api) => api.id === "device-config"))
            void this.host.interfaces.refreshConfigurationCatalog(serial);
          else
            this.host.deviceViews.invalidateResult(
              serial,
              "device_configuration",
            );
        },
      );
    return this.read(
      serial,
      requestKey,
      () =>
        this.host.deviceViews.readCached(serial, "Interfaces", (onWarning) =>
          fetchInterfaces(this.host.connection, serial, onWarning),
        ),
      (interfaces) => {
        const supported = new Set(
          interfaces
            .filter((item) => item.supported && item.name !== "applications")
            .map((item) => item.name),
        );
        const interfaceResults = new Map(
          this.host.deviceViews.data(serial).interfaceResults,
        );
        for (const name of interfaceResults.keys())
          if (!supported.has(name)) interfaceResults.delete(name);
        this.host.deviceViews.retainResults(serial, supported);
        this.host.deviceViews.setData(serial, {
          ...this.host.deviceViews.data(serial),
          interfaces,
          interfaceResults,
        });
        if (
          refresh &&
          this.host.state.selected === serial &&
          this.host.state.deviceView === "Interfaces"
        )
          this.host.interfaces.update({ selected: null });
      },
    );
  }

  private useCached(): void {
    this.host.state.error = "";
    this.syncLoading();
  }
}
