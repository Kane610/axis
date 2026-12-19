import { LitElement, html, nothing } from "lit";
import {
  AxisConnection,
  type CacheChange,
  type ConnectionStatus,
} from "./data/connection";
import {
  discoverDevices,
  fetchApis,
  fetchDeviceCache,
  fetchDevices,
  fetchHealth,
  fetchInterfaces,
  type CachedDeviceViews,
  type Device,
  type DiscoveredDevice,
} from "./data/devices";
import { ServerSettingsController } from "./features/server-settings";
import { FirmwareUpdatesController } from "./features/firmware-updates";
import {
  firmwareUpdatesStyles,
  renderFirmwareUpdates,
  updateGraphic,
} from "./features/firmware-updates-view";
import { ApplicationsController } from "./features/applications";
import { ApplicationsView } from "./features/applications-view";
import { applicationsStyles } from "./features/applications-styles";
import {
  renderServerSettings,
  renderServerSettingsDialog,
} from "./features/server-settings-view";
import { InterfacesController } from "./features/interfaces";
import { EventsController } from "./features/events";
import { DeviceViewsView } from "./features/device-views-view";
import { deviceViewsStyles } from "./features/device-views-styles";
import { deviceName } from "./device-name";
import { appStyles } from "./app-styles";
import { EventsView } from "./features/events-view";
import { DeviceSettingsController } from "./features/device-settings";
import { DeviceSettingsView } from "./features/device-settings-view";
import { contentStyles } from "./resources/theme";
import "./components/axis-button";
import { buttonListStyles } from "./components/axis-button-list";
import "./components/axis-card";
import "./components/axis-device-health";
import "./components/axis-dialog";
import { type DiscoveryState } from "./components/axis-device-list";
import "./components/axis-view-status";
import type { ViewStatus } from "./components/axis-view-status";
import { AppState } from "./controllers/app-state";
import { LatestRequest } from "./controllers/latest-request";
import {
  DeviceViews,
  deviceViewLabel,
  type DeviceView,
  type ReadKey,
  type StatusView,
} from "./controllers/device-views";

const DEVICE_VIEWS = [
  "Health",
  "Applications",
  "APIs",
  "Interfaces",
  "Events",
] as const;

type DeviceNavigation = (typeof DEVICE_VIEWS)[number];

/** Whether a pointer event happened outside an element, on its backdrop. */
function outside(element: Element, event: MouseEvent): boolean {
  const rect = element.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX >= rect.right ||
    event.clientY < rect.top ||
    event.clientY >= rect.bottom
  );
}

const CONNECTION_LABELS = {
  connecting: "Connecting to Axis…",
  connected: "Connected to Axis",
  reconnecting: "Reconnecting to Axis…",
  denied: "Access link rejected",
  "link-required": "Access link required",
} as const;

type DeviceCapabilities = {
  firmware: string;
};

class AxisApp extends LitElement {
  static properties = {
    devices: { state: true },
    discovery: { state: true },
    discoveryWarning: { state: true },
  };

  static styles = [
    contentStyles,
    buttonListStyles,
    applicationsStyles,
    deviceViewsStyles,
    firmwareUpdatesStyles,
    appStyles,
  ];

  private readonly state = new AppState(() => this.requestUpdate());
  private devices: Device[] = [];
  private discovery: DiscoveryState | null = null;
  private readonly deviceViews = new DeviceViews(() => {
    this.syncDeviceReadLoading();
    this.requestUpdate();
  });
  private readonly capabilities = new Map<string, DeviceCapabilities>();
  private discoveryWarning = "";
  private readonly devicesRequest = new LatestRequest();
  private backdropPressed = false;
  private identityUpdateTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly connection = new AxisConnection(
    (status) => this.connectionChanged(status),
    () => {
      clearTimeout(this.identityUpdateTimer);
      this.identityUpdateTimer = setTimeout(() => {
        void this.serverSettings.loadFirmwareCatalog();
        void this.firmwareUpdates.online.load();
      }, 150);
    },
    (progress) => this.firmwareUpdates.progressChanged(progress),
    (change) => this.receiveCacheChange(change),
  );
  private readonly events = new EventsController(this.connection, () =>
    this.requestUpdate(),
  );
  private readonly eventsView = new EventsView(this.events, {
    state: this.state,
    eventContext: this,
    updateComplete: () => this.updateComplete,
    root: () => this.renderRoot,
  });
  private readonly deviceSettings = new DeviceSettingsController({
    connection: this.connection,
    state: this.state,
    events: this.events,
    requestUpdate: () => this.requestUpdate(),
    updateComplete: () => this.updateComplete,
    root: () => this.renderRoot,
    discovery: () => this.discovery,
    refreshDevices: () => this.refreshDevices(),
    replaceDevice: (serial, changed) => {
      this.devices = this.devices.map((device) =>
        device.serial === serial ? changed : device,
      );
    },
    connectionChanged: (serial) => {
      this.applications.invalidateDeviceViews(serial);
      this.applications.forget(serial);
      this.interfaces.update({ selected: null });
      if (this.events.open) this.events.start();
      else
        void this.showDeviceView(
          serial,
          this.applications.applicationsOpen
            ? "Applications"
            : this.state.deviceView,
          true,
        );
    },
  });
  private readonly deviceSettingsView = new DeviceSettingsView(
    this.deviceSettings,
    {
      discovery: () => this.discovery,
      dismissDevice: (event) => this.dismissDevice(event),
    },
  );

  private readonly serverSettings = new ServerSettingsController(
    this,
    this.connection,
    () => {
      this.firmwareUpdates.online.clear();
      this.broadcastCacheMessage({ type: "cache-cleared" });
      void this.serverSettings.loadFirmwareCatalog();
    },
  );
  private readonly firmwareUpdates = new FirmwareUpdatesController(
    {
      requestUpdate: () => this.requestUpdate(),
      devices: () => this.devices,
      catalog: () => this.serverSettings.state.firmwareCatalog,
      refreshCatalog: () => this.serverSettings.loadFirmwareCatalog(),
      focusTrigger: () => {
        void this.updateComplete.then(() =>
          this.renderRoot
            .querySelector<HTMLButtonElement>(".updates-trigger")
            ?.focus(),
        );
      },
    },
    this.connection,
  );

  private readonly applications: ApplicationsController =
    new ApplicationsController({
      connection: this.connection,
      deviceViews: this.deviceViews,
      capabilities: this.capabilities,
      state: this.state,
      root: () => this.renderRoot,
      selectedInterface: () => this.interfaces.state.selected,
      setSelectedInterface: (value) => {
        this.interfaces.update({ selected: value });
      },
      requestUpdate: () => this.requestUpdate(),
      updateComplete: () => this.updateComplete,
      clearRestartConfirmation: () => {
        this.interfaces.update({ restartConfirming: false });
      },
      broadcastCacheMessage: (message) => this.broadcastCacheMessage(message),
      loadDeviceCache: (serial) => this.loadDeviceCache(serial),
      showDeviceView: (serial, view, refresh) =>
        this.showDeviceView(serial, view, refresh),
    });
  private readonly applicationsView = new ApplicationsView(this.applications, {
    root: () => this.renderRoot,
    eventContext: this,
    updateComplete: () => this.updateComplete,
  });

  private readonly interfaces: InterfacesController = new InterfacesController(
    this.connection,
    this.deviceViews,
    {
      state: this.state,
      exists: (serial) =>
        this.devices.some((device) => device.serial === serial),
      requestUpdate: () => this.requestUpdate(),
      updateComplete: () => this.updateComplete,
      root: () => this.renderRoot,
      syncLoading: () => this.syncDeviceReadLoading(),
      openApplications: (serial) => this.applications.openApplications(serial),
      showView: (serial, view, refresh) =>
        this.showDeviceView(serial, view, refresh),
      invalidate: (serial, keepSelectedInterface) =>
        this.applications.invalidateDeviceViews(serial, keepSelectedInterface),
    },
    (serial) =>
      this.serverSettings.state.firmwareCatalog?.matches[serial] ?? [],
  );
  private readonly deviceViewsView = new DeviceViewsView(
    this.deviceViews,
    this.interfaces,
    {
      online: this.firmwareUpdates.online,
      state: this.state,
      showView: (serial, view, refresh) =>
        this.showDeviceView(serial, view, refresh),
      eventContext: this,
    },
  );
  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("hashchange", this.openAccessLink);
    window.addEventListener("resize", this.alignDeviceDialog);
    window.addEventListener("dragover", this.preventInstallationDrop);
    window.addEventListener("drop", this.preventInstallationDrop);
    this.openAccessLink();
  }

  private preventInstallationDrop = (event: DragEvent): void => {
    if (this.applications.preventsFileDrop()) event.preventDefault();
  };

  private openAccessLink = (): void => {
    const token =
      location.hash.slice(1) || sessionStorage.getItem("axis-token") || "";
    if (location.hash) {
      sessionStorage.setItem("axis-token", token);
      history.replaceState(null, "", location.pathname);
    }
    if (!token) {
      this.connection.disconnect();
      this.state.status = "link-required";
      this.state.error = "Open the private URL printed when the server starts.";
      return;
    }
    this.connection.connect(token);
  };

  disconnectedCallback(): void {
    this.events.close();
    this.firmwareUpdates.dispose();
    window.removeEventListener("hashchange", this.openAccessLink);
    window.removeEventListener("resize", this.alignDeviceDialog);
    window.removeEventListener("dragover", this.preventInstallationDrop);
    window.removeEventListener("drop", this.preventInstallationDrop);
    this.connection.disconnect();
    super.disconnectedCallback();
  }

  private receiveCacheChange(message: CacheChange): void {
    if (message.type === "cache-cleared") {
      this.firmwareUpdates.online.clear();
      void this.serverSettings.loadFirmwareCatalog();
      for (const device of this.devices) {
        this.deviceViews.invalidateCache(device.serial);
        this.markDeviceViewsStale(device.serial);
      }
      if (this.state.selected)
        this.refreshActiveDeviceView(this.state.selected);
      return;
    }
    if (message.type === "device-removed") {
      this.forgetRemovedDevice(message.serial);
      return;
    }
    if (!this.devices.some((device) => device.serial === message.serial))
      return;
    void this.serverSettings.loadFirmwareCatalog();
    this.deviceViews.invalidateCache(message.serial);
    this.markDeviceViewsStale(message.serial);
    this.refreshActiveDeviceView(message.serial);
  }

  private broadcastCacheMessage(message: CacheChange): void {
    this.connection.notifyCache(message);
  }

  private markDeviceViewsStale(serial: string): void {
    this.deviceViews.markStale(serial);
    this.applications.markStale(serial);
    this.requestUpdate();
  }

  private refreshActiveDeviceView(serial: string): void {
    if (
      this.state.selected !== serial ||
      this.state.status !== "connected" ||
      this.serverSettings.state.open ||
      this.deviceSettings.registration ||
      this.applications.applicationPending ||
      this.events.open
    )
      return;
    if (this.applications.applicationsOpen) {
      this.applications.refreshActive(serial);
    } else if (
      this.interfaces.state.detailsOpen &&
      this.interfaces.state.selected !== null
    ) {
      void this.interfaces.show(serial, this.interfaces.state.selected, true);
    } else {
      void this.showDeviceView(serial, this.state.deviceView, true);
    }
  }

  private forgetRemovedDevice(serial: string): void {
    this.devices = this.devices.filter((device) => device.serial !== serial);
    if (this.state.selected === serial) this.dismissDevice();
    this.applications.forget(serial);
    this.deviceViews.remove(serial);
    this.requestUpdate();
  }

  private alignDeviceDialog = (): void => {
    const dialog = this.renderRoot.querySelector("dialog");
    const list = this.renderRoot.querySelector("axis-device-list");
    if (dialog && list) {
      const top = list.getBoundingClientRect().top + window.scrollY;
      dialog.style.setProperty("--axis-dialog-top", `${top}px`);
    }
  };

  protected updated(): void {
    const dialog = this.renderRoot.querySelector("dialog");
    if (!dialog) return;
    const hasView =
      this.serverSettings.state.open ||
      this.deviceSettings.registration !== null ||
      this.state.selected !== "";
    this.toggleAttribute("modal-open", hasView || this.firmwareUpdates.open);
    if (hasView) {
      this.alignDeviceDialog();
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
      if (!this.shadowRoot?.activeElement)
        this.renderRoot.querySelector("h1")?.focus();
    }
    this.interfaces.syncDialog(
      !this.deviceSettings.settings && !this.applications.applicationsOpen,
    );
    this.serverSettings.syncDialog();
    this.applicationsView.syncDialogs();
    this.renderRoot
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.event-log",
      )
      ?.syncOpen(
        this.events.open &&
          !this.deviceSettings.settings &&
          this.events.selection !== null,
      );
    this.renderRoot
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.firmware-updates",
      )
      ?.syncOpen(this.firmwareUpdates.open);
  }

  private dismissDevice(event?: Event): void {
    event?.preventDefault();
    if (
      this.deviceSettings.saving ||
      this.deviceSettings.settingsPending ||
      this.serverSettings.state.pending ||
      this.interfaces.state.restartPending ||
      this.interfaces.state.firmwarePending ||
      this.applications.applicationPending
    )
      return;
    const serverWasOpen = this.serverSettings.state.open;
    this.events.close();
    const serial = this.state.selected;
    if (serial) {
      this.deviceViews.dismiss(serial, this.capabilities.has(serial));
    }
    this.applications.dismiss();
    this.deviceSettings.registration = null;
    this.serverSettings.close();
    this.deviceSettings.settings = null;
    this.deviceSettings.connectionTest = null;
    this.state.selected = "";
    this.interfaces.reset();
    this.state.loading = null;
    this.state.error = "";
    if (serverWasOpen)
      void this.updateComplete.then(() =>
        this.renderRoot
          .querySelector<HTMLButtonElement>(".server-settings-trigger")
          ?.focus(),
      );
  }

  private connectionChanged(status: ConnectionStatus): void {
    if (this.state.status === status && status === "reconnecting") return;
    const reconnected =
      this.state.status === "reconnecting" && status === "connected";
    this.state.status = status;
    this.firmwareUpdates.connectionChanged(status === "connected");
    this.state.error =
      status === "denied"
        ? "Open the private URL printed by the running server."
        : "";
    if (status === "connected") {
      if (this.events.open) this.events.start();
      void this.refreshDevices(reconnected);
      void this.scanLocalNetwork();
      this.applications.reconnect();
      return;
    }
    this.events.suspend();
    this.applications.disconnect(status);
    clearTimeout(this.identityUpdateTimer);
    this.serverSettings.clearFirmwareCatalog();
    this.devicesRequest.cancel();
    this.deviceViews.markStale();
    this.capabilities.clear();
    if (this.discovery)
      this.discovery = {
        status: "interrupted",
        devices: this.discovery.devices,
      };
    this.deviceSettings.registration = null;
    this.serverSettings.close();
    this.deviceSettings.settings = null;
    this.deviceSettings.connectionTest = null;
    this.deviceSettings.settingsPending = false;
    this.deviceSettings.saving = false;
    this.deviceSettings.saveError = "";
    if (status !== "reconnecting") {
      this.deviceViews.clear();
      this.interfaces.update({ selected: null });
    }
    this.state.loading = null;
  }

  private async refreshDevices(reconnected = false): Promise<void> {
    const current = this.devicesRequest.start();
    try {
      const devices = await fetchDevices(this.connection);
      if (!current()) return;
      for (const removed of this.devices.filter(
        (device) =>
          !devices.some((current) => current.serial === device.serial),
      ))
        this.broadcastCacheMessage({
          type: "device-removed",
          serial: removed.serial,
        });
      this.devices = devices;
      void this.serverSettings.loadFirmwareCatalog();
      for (const serial of this.capabilities.keys())
        if (!devices.some((device) => device.serial === serial))
          this.capabilities.delete(serial);
      this.deviceViews.retain(new Set(devices.map((device) => device.serial)));
      this.applications.prune(new Set(devices.map((device) => device.serial)));
      this.state.error = "";
      if (
        this.state.selected &&
        this.devices.some((device) => device.serial === this.state.selected)
      ) {
        if (
          !this.events.open &&
          !this.applications.applicationPending &&
          !this.applications.applicationsOpen
        ) {
          if (
            reconnected &&
            this.interfaces.state.detailsOpen &&
            this.interfaces.state.selected !== null
          )
            await this.interfaces.show(
              this.state.selected,
              this.interfaces.state.selected,
              true,
            );
          else
            await this.showDeviceView(
              this.state.selected,
              this.state.deviceView,
              reconnected &&
                (this.state.deviceView === "Health" ||
                  this.state.deviceView === "APIs" ||
                  (this.state.deviceView === "Interfaces" &&
                    !this.interfaces.state.detailsOpen)),
            );
        }
      } else if (!this.applications.applicationPending) {
        this.events.close();
        this.state.selected = "";
        this.interfaces.update({ selected: null });
        this.state.loading = null;
      }
    } catch (error) {
      if (current()) this.state.error = (error as Error).message;
    }
  }

  private async scanLocalNetwork(): Promise<void> {
    if (
      this.state.status !== "connected" ||
      this.deviceSettings.saving ||
      this.discovery?.status === "scanning"
    )
      return;
    this.deviceSettings.registration = null;
    let scan = {
      status: "scanning",
      devices: this.discovery?.devices ?? [],
    } as const;
    this.discovery = scan;
    this.discoveryWarning = "";
    try {
      const devices = await discoverDevices(
        this.connection,
        (device) => {
          if (this.discovery !== scan) return;
          const byHost = new Map(scan.devices.map((item) => [item.host, item]));
          byHost.set(device.host, device);
          scan = { status: "scanning", devices: [...byHost.values()] };
          this.discovery = scan;
        },
        (warning) => {
          if (this.discovery === scan) this.discoveryWarning = warning;
        },
      );
      if (this.discovery === scan) {
        const final = new Map(devices.map((device) => [device.host, device]));
        const ordered = scan.devices.flatMap(({ host }) => {
          const device = final.get(host);
          final.delete(host);
          return device ? [device] : [];
        });
        this.discovery = {
          status: "complete",
          devices: [...ordered, ...final.values()],
        };
      }
    } catch (error) {
      if (this.discovery === scan)
        this.discovery = {
          status: "error",
          devices: scan.devices,
          message: (error as Error).message,
        };
    }
  }

  private deviceViewKey(view: StatusView): ReadKey {
    return `view:${view}`;
  }

  private loadDeviceCache(serial: string): Promise<void> {
    return this.deviceViews.loadCache(
      serial,
      (warning) => fetchDeviceCache(this.connection, serial, warning),
      (views) => this.hydrateDeviceViews(serial, views),
      () => this.devices.some((device) => device.serial === serial),
    );
  }

  private hydrateDeviceViews(serial: string, cached: CachedDeviceViews): void {
    const device = this.devices.find((item) => item.serial === serial);
    if (!device) return;
    const firmwareMatches = this.deviceViews.hydrate(device, cached);
    this.applications.hydrate(serial, cached, firmwareMatches);
  }

  private syncDeviceReadLoading(): void {
    if (this.events.open) {
      this.state.loading = null;
      return;
    }
    const viewKey = this.deviceViewKey(this.state.deviceView);
    const interfaceKey =
      !this.interfaces.state.detailsOpen ||
      this.interfaces.state.selected === null
        ? null
        : this.interfaces.readKey(this.interfaces.state.selected);
    const key = this.deviceViews.pending(this.state.selected, viewKey)
      ? viewKey
      : interfaceKey &&
          this.deviceViews.pending(this.state.selected, interfaceKey)
        ? interfaceKey
        : null;
    this.state.loading =
      key === null ? null : key === viewKey ? "view" : "interface";
  }

  private async browseDeviceRead<T>(
    serial: string,
    key: ReadKey,
    load: () => Promise<T>,
    apply: (result: T) => void,
  ): Promise<void> {
    this.state.error = "";
    return this.deviceViews.read(serial, key, load, apply, () =>
      this.devices.some((device) => device.serial === serial),
    );
  }

  private async showDeviceView(
    serial: string,
    view: DeviceView,
    refresh = false,
  ): Promise<void> {
    if (this.applications.applicationPending) return;
    this.interfaces.hide();
    if (view === "Events") {
      if (this.applications.applicationsOpen)
        this.applications.closeApplications(false);
      this.state.selected = serial;
      this.state.error = "";
      this.state.loading = null;
      this.events.show(serial);
      this.requestUpdate();
      return;
    }
    this.events.close();
    if (view === "Applications")
      return this.applications.openApplications(serial, refresh);
    if (this.applications.applicationsOpen)
      this.applications.closeApplications(false);
    if (this.state.selected !== serial) {
      this.state.selected = serial;
      this.interfaces.update({ selected: null });
    }
    if (this.state.deviceView !== view) {
      const content = this.renderRoot.querySelector(".dialog-content");
      if (content) content.scrollTop = 0;
    }
    this.state.selected = serial;
    this.state.deviceView = view;
    void this.loadDeviceCache(serial);
    const requestKey = this.deviceViewKey(view);
    this.syncDeviceReadLoading();
    if (!refresh && this.deviceViews.pending(serial, requestKey)) {
      this.syncDeviceReadLoading();
      return;
    }
    const status = this.deviceViews.refresh(serial, view);
    const data = this.deviceViews.data(serial);
    const hasViewData =
      view === "Health"
        ? Boolean(data.health)
        : view === "APIs"
          ? Boolean(data.apis)
          : Boolean(data.interfaces);
    if (!refresh && status?.error) {
      status.persisted = false;
      this.useCachedView();
      return;
    }
    if (!refresh && hasViewData && !status?.persisted) {
      if (
        view === "APIs" &&
        data.apis?.some((api) => api.id === "device-config") &&
        !data.interfaceResults?.has("device_configuration") &&
        !this.deviceViews.pending(serial, "interface:device_configuration") &&
        !this.deviceViews.resultRefresh(serial, "device_configuration")?.error
      )
        void this.interfaces.refreshConfigurationCatalog(serial);
      this.useCachedView();
      return;
    }
    if (!refresh && hasViewData && status?.persisted) status.persisted = false;
    if (view === "Health") {
      return this.browseDeviceRead(
        serial,
        requestKey,
        () =>
          this.deviceViews.readCached(serial, "Health", (onWarning) =>
            fetchHealth(this.connection, serial, onWarning),
          ),
        (health) => {
          const current = this.deviceViews.data(serial);
          const previous = current.health;
          const firmware = health.firmware_version.trim();
          const valid =
            health.serial === serial &&
            !!firmware &&
            !["unknown", "<unknown>", "none", "n/a"].includes(
              firmware.toLowerCase(),
            );
          let cached = this.capabilities.get(serial);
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
              this.broadcastCacheMessage({
                type: "device-changed",
                serial,
              });
            this.applications.invalidateDeviceReadData(serial, requestKey);
            this.capabilities.delete(serial);
            this.applications.forget(serial);
            cached = undefined;
            if (this.state.selected === serial)
              this.interfaces.update({ selected: null });
          }
          if (valid && !cached) {
            cached = { firmware: health.firmware_version };
            this.capabilities.set(serial, cached);
          }
          if (
            valid &&
            !invalidated &&
            cached?.firmware === health.firmware_version
          )
            this.deviceViews.restoreCapabilities(serial);
          this.deviceViews.setData(serial, {
            ...this.deviceViews.data(serial),
            health,
          });
          void this.serverSettings.loadFirmwareCatalog();
          if (
            this.state.selected === serial &&
            this.applications.applicationSupported === null
          )
            void this.applications.ensureApplicationSupport(serial);
        },
      );
    }
    if (view === "APIs")
      return this.browseDeviceRead(
        serial,
        requestKey,
        () =>
          this.deviceViews.readCached(serial, "APIs", (onWarning) =>
            fetchApis(this.connection, serial, onWarning),
          ),
        (apis) => {
          this.deviceViews.setData(serial, {
            ...this.deviceViews.data(serial),
            apis,
          });
          if (apis.some((api) => api.id === "device-config"))
            void this.interfaces.refreshConfigurationCatalog(serial);
          else
            this.deviceViews.invalidateResult(serial, "device_configuration");
        },
      );
    return this.browseDeviceRead(
      serial,
      requestKey,
      () =>
        this.deviceViews.readCached(serial, "Interfaces", (onWarning) =>
          fetchInterfaces(this.connection, serial, onWarning),
        ),
      (interfaces) => {
        const supported = new Set(
          interfaces
            .filter((item) => item.supported && item.name !== "applications")
            .map((item) => item.name),
        );
        const interfaceResults = new Map(
          this.deviceViews.data(serial).interfaceResults,
        );
        for (const name of interfaceResults.keys())
          if (!supported.has(name)) interfaceResults.delete(name);
        this.deviceViews.retainResults(serial, supported);
        this.deviceViews.setData(serial, {
          ...this.deviceViews.data(serial),
          interfaces,
          interfaceResults,
        });
        if (
          refresh &&
          this.state.selected === serial &&
          this.state.deviceView === "Interfaces"
        )
          this.interfaces.update({ selected: null });
      },
    );
  }

  private useCachedView(): void {
    this.state.error = "";
    this.syncDeviceReadLoading();
  }

  private renderConnectionStatus(label: string) {
    return html`
      <span class="connection-status" data-state=${this.state.status}>
        <span role="status">${label}</span>
      </span>
    `;
  }

  private renderCacheWarnings(serial: string) {
    if (this.events.open) return nothing;
    const view = this.applications.applicationsOpen
      ? "Applications"
      : this.state.deviceView;
    const warnings = this.deviceViews.warnings(serial, view);
    if (!warnings.length) return nothing;
    return warnings.map(
      (warning) => html`<p class="cache-warning" role="status">${warning}</p>`,
    );
  }

  private viewStatus(view: StatusView, serial: string): ViewStatus {
    return this.deviceViews.status(serial, view);
  }

  /** A device write or settings change is in progress; navigation waits. */
  private get deviceWritePending(): boolean {
    return (
      this.deviceSettings.settingsPending ||
      this.interfaces.state.restartPending ||
      this.interfaces.state.firmwarePending ||
      this.applications.applicationPending
    );
  }

  /** A child dialog is open over the device dialog. */
  private get deviceDialogCovered(): boolean {
    return Boolean(
      (this.events.open &&
        !this.deviceSettings.settings &&
        this.events.selection) ||
      (this.interfaces.state.detailsOpen && this.interfaces.state.selected) ||
      this.serverSettings.state.group ||
      this.applications.installation.open ||
      this.applications.selectedApplication ||
      this.applications.updates.app ||
      this.applications.license.open,
    );
  }

  /** The view is shown, so selecting its navigation button refreshes it. */
  private viewOpen(view: DeviceNavigation): boolean {
    if (this.deviceSettings.settings) return false;
    if (view === "Events") return this.events.open;
    if (this.events.open) return false;
    if (view === "Applications") return this.applications.applicationsOpen;
    return (
      !this.applications.applicationsOpen && this.state.deviceView === view
    );
  }

  /**
   * Selecting this navigation button refreshes its view instead of opening
   * it. Unlike viewOpen, Applications counts even while Events covers it.
   */
  private refreshOnSelect(view: DeviceNavigation): boolean {
    if (this.deviceSettings.settings) return false;
    if (view === "Events") return this.events.open;
    if (view === "Applications") return this.applications.applicationsOpen;
    return (
      !this.events.open &&
      !this.applications.applicationsOpen &&
      this.state.deviceView === view
    );
  }

  /** The navigation button's view is waiting for a read or stream. */
  private viewBusy(view: DeviceNavigation, serial: string): boolean {
    if (view === "Events")
      return this.events.open && this.events.state === "connecting";
    if (view === "Applications")
      return this.applications.applicationStatus(serial) === "fetching";
    return this.deviceViews.pending(serial, this.deviceViewKey(view));
  }

  /** The freshness shown on a navigation button's status line. */
  private navigationStatus(view: DeviceNavigation, serial: string): ViewStatus {
    if (view === "Events")
      return this.events.open &&
        this.events.state === "live" &&
        this.events.received
        ? "fresh"
        : "cached";
    if (view === "Applications")
      return this.applications.applicationStatus(serial);
    return this.viewStatus(view, serial);
  }

  /** When the navigation button's view last refreshed, if it has. */
  private navigationRefreshedAt(
    view: DeviceNavigation,
    serial: string,
  ): number | null {
    if (view === "Events") return null;
    if (view === "Applications")
      return this.applications.refresh(serial)?.refreshedAt ?? null;
    return this.deviceViews.refresh(serial, view)?.refreshedAt ?? null;
  }

  protected render() {
    const device = this.devices.find(
      (item) => item.serial === this.state.selected,
    );
    const connected = this.state.status === "connected";
    const status = CONNECTION_LABELS[this.state.status];
    const hasView =
      this.serverSettings.state.open ||
      this.deviceSettings.registration !== null ||
      this.state.selected !== "";
    const error = this.state.error
      ? html`<p class="error" role="alert">${this.state.error}</p>`
      : nothing;
    return html`
      <main>
        <header class="app-heading">
          <div class="connection-heading" title=${status}>
            <h1 tabindex="-1">Axis devices</h1>
            ${this.renderConnectionStatus(status)}
          </div>
          <button
            type="button"
            class="updates-trigger"
            aria-label="Updates"
            aria-description=${this.firmwareUpdates.progressLabel}
            title=${this.firmwareUpdates.progressLabel}
            ?disabled=${!connected || this.deviceSettings.saving}
            @click=${this.firmwareUpdates.show}
          >
            ${updateGraphic(this.firmwareUpdates.indicator)} Updates
          </button>
          <button
            type="button"
            class="server-settings-trigger"
            ?disabled=${!connected || this.deviceSettings.saving}
            @click=${() => {
              this.events.close();
              void this.serverSettings.open();
            }}
          >
            Server settings
          </button>
        </header>
        ${hasView ? nothing : error}
        <axis-device-list
          .devices=${this.devices}
          .discovery=${this.discovery}
          .selected=${this.state.selected}
          .connected=${connected && !this.deviceSettings.saving}
          .warning=${this.discoveryWarning}
          .firmwareCatalog=${this.serverSettings.state.firmwareCatalog}
          .firmwareCatalogError=${this.serverSettings.state.firmwareCatalogError}
          @axis-scan=${this.scanLocalNetwork}
          @axis-select=${(event: CustomEvent<string>) => {
            this.deviceSettings.registration = null;
            void this.showDeviceView(event.detail, "Health");
          }}
          @axis-register=${(event: CustomEvent<DiscoveredDevice>) => this.deviceSettings.openRegistration(event.detail)}
        >
        </axis-device-list>
      </main>
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"device-dialog"}
        .heading=${this.serverSettings.state.open ? "Server settings" : this.deviceSettings.registration ? this.deviceSettings.registration.name.trim() || this.deviceSettings.registration.host : device ? deviceName(device) : "Device details"}
        .covered=${this.deviceDialogCovered}
        .closeDisabled=${this.deviceSettings.saving || this.serverSettings.state.pending || this.deviceWritePending}
        .autofocusClose=${true}
        .contentClass=${"panels"}
        @axis-close=${this.dismissDevice}
        @pointerdown=${(event: PointerEvent) => {
          const dialog = event.target;
          this.backdropPressed = false;
          if (dialog instanceof HTMLDialogElement)
            this.backdropPressed = outside(dialog, event);
        }}
        @pointercancel=${() => {
          this.backdropPressed = false;
        }}
        @click=${(event: MouseEvent) => {
          const dialog = event.target;
          if (
            this.backdropPressed &&
            dialog instanceof HTMLDialogElement &&
            outside(dialog, event)
          )
            this.dismissDevice(event);
          this.backdropPressed = false;
        }}
        @axis-cancel=${(request: CustomEvent<Event>) => {
          const event = request.detail;
          if (this.deviceSettings.settings) {
            event.preventDefault();
            if (!this.deviceSettings.settingsPending)
              void this.deviceSettings.closeSettings();
            return;
          }
          if (this.applications.applicationsOpen) {
            event.preventDefault();
            this.applications.closeApplications();
            return;
          }
          this.dismissDevice(event);
        }}
        .extraControls=${
          device
            ? html`<button
                type="button"
                class="settings-trigger"
                aria-pressed=${String(this.deviceSettings.settings !== null)}
                ?disabled=${!connected || this.deviceWritePending}
                @click=${() => (this.deviceSettings.settings ? this.deviceSettings.closeSettings() : this.deviceSettings.openSettings(device.serial))}
              >
                Settings
              </button>`
            : nothing
        }
        .extraHeader=${
          device
            ? html`<nav class="actions device-views" aria-label="Device views">
                ${DEVICE_VIEWS.map(
                  (view) => html`
                    <axis-button
                      class=${this.viewOpen(view) ? "active" : ""}
                      variant="neutral"
                      .pressed=${this.viewOpen(view)}
                      .busy=${this.viewBusy(view, device.serial)}
                      ?disabled=${!connected || this.deviceWritePending}
                      @click=${() => {
                        const refresh = this.refreshOnSelect(view);
                        this.deviceSettings.settings = null;
                        this.deviceSettings.connectionTest = null;
                        this.interfaces.update({ restartConfirming: false });
                        void this.showDeviceView(device.serial, view, refresh);
                      }}
                      >${html`<span class="view-label"
                        >${deviceViewLabel(view)}<axis-view-status
                          aria-hidden="true"
                          .state=${this.navigationStatus(view, device.serial)}
                          .refreshedAt=${this.navigationRefreshedAt(view, device.serial)}
                        ></axis-view-status
                      ></span>`}</axis-button
                    >
                  `,
                )}
              </nav>`
            : nothing
        }
        .content=${html`
          ${hasView ? error : nothing}
          ${device && !this.deviceSettings.settings ? this.renderCacheWarnings(device.serial) : nothing}
          ${this.serverSettings.state.open ? renderServerSettings(this.serverSettings) : nothing}
          ${this.deviceSettings.registration ? this.deviceSettingsView.renderRegistration(this.deviceSettings.registration) : nothing}
          ${this.deviceSettings.settings ? this.deviceSettingsView.renderSettings() : device && this.events.open ? this.eventsView.renderEvents() : device && this.applications.applicationsOpen ? this.applicationsView.renderApplications(device, connected) : device ? this.deviceViewsView.renderSavedView(device, connected) : nothing}
        `}
      ></axis-dialog>
      ${device ? this.deviceViewsView.renderInterfaceDialog(device, connected) : nothing}
      ${device && this.events.open ? this.eventsView.renderEventLog() : nothing}
      ${renderServerSettingsDialog(this.serverSettings)}
      ${renderFirmwareUpdates(this.firmwareUpdates, this)}
      ${device && this.applications.applicationsOpen ? this.applicationsView.renderDialogs(device, connected) : nothing}
    `;
  }
}

customElements.define("axis-app", AxisApp);
