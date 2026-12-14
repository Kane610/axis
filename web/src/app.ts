import { LitElement, css, html, nothing } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { repeat } from "lit/directives/repeat.js";
import { restoreFocus } from "./components/focus";
import {
  AxisConnection,
  type CacheChange,
  type ConnectionStatus,
} from "./data/connection";
import {
  configureDevice,
  discoverDevices,
  fetchApis,
  fetchDeviceCache,
  fetchDevices,
  fetchDeviceSettings,
  fetchHealth,
  fetchInterfaces,
  saveDevice,
  type CachedDeviceViews,
  type Device,
  type DeviceConnection,
  type DeviceSettings,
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
import {
  ApplicationsView,
  applicationsStyles,
} from "./features/applications-view";
import {
  renderServerSettings,
  renderServerSettingsDialog,
} from "./features/server-settings-view";
import { InterfacesController } from "./features/interfaces";
import {
  EventsController,
  formatReceived,
  type LiveEvent,
  supportDescription,
} from "./features/events";
import {
  DeviceViewsView,
  deviceViewsStyles,
  eventTopicLabel,
} from "./features/device-views-view";
import { deviceName } from "./device-name";
import { contentStyles } from "./resources/theme";
import "./components/axis-button";
import { buttonListStyles, sortByName } from "./components/axis-button-list";
import "./components/axis-card";
import "./components/axis-device-health";
import "./components/axis-dialog";
import { macKey, type DiscoveryState } from "./components/axis-device-list";
import "./components/axis-view-status";
import type { ViewStatus } from "./components/axis-view-status";
import { AppState } from "./controllers/app-state";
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

const defaultPort = (protocol: string): number =>
  protocol === "https" ? 443 : 80;

function submittedPort(values: FormData, original?: Device): number {
  const port = Number(values.get("port"));
  const protocol = String(values.get("web_proto") ?? "");
  if (original?.web_proto === protocol && original.port === port) return port;
  return port === defaultPort(protocol) ? 0 : port;
}

function connectionDraft(
  values: FormData,
  original?: Device,
): DeviceConnection {
  const text = (name: string) => String(values.get(name) ?? "");
  return {
    host: text("host"),
    port: submittedPort(values, original),
    username: text("username"),
    password: text("password"),
    web_proto: text("web_proto"),
    verify_ssl: values.has("verify_ssl"),
  };
}

type DeviceCapabilities = {
  firmware: string;
};

class AxisApp extends LitElement {
  static properties = {
    devices: { state: true },
    discovery: { state: true },
    registration: { state: true },
    saving: { state: true },
    saveError: { state: true },
    settings: { state: true },
    settingsPending: { state: true },
    settingsError: { state: true },
    connectionEdited: { state: true },
    connectionTest: { state: true },
    discoveryWarning: { state: true },
  };

  static styles = [
    contentStyles,
    buttonListStyles,
    applicationsStyles,
    deviceViewsStyles,
    firmwareUpdatesStyles,
    css`
      .live-events {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .live-events li {
        /* Skip layout and paint for rows outside the visible log. */
        content-visibility: auto;
        contain-intrinsic-size: auto 2rem;
        border-block-end: 1px solid var(--axis-color-border);
      }
      .live-events summary {
        cursor: pointer;
        padding-block: var(--axis-space-1);
        overflow-wrap: anywhere;
      }
      .live-events time,
      .event-raw time {
        font-variant-numeric: tabular-nums;
      }
      .live-events pre,
      .event-raw pre {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        margin-block: var(--axis-space-1) var(--axis-space-2);
      }
      .event-sources .button-list {
        grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
      }
      .event-unsupported {
        color: var(--axis-color-warning);
      }
      main {
        max-inline-size: var(--axis-content-width);
        margin-inline: auto;
        padding: var(--axis-space-6);
      }
      header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: baseline;
        gap: var(--axis-space-4);
      }
      .app-heading {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--axis-space-2);
        margin-block-end: var(--axis-space-4);
      }
      .app-heading h1 {
        margin-block-end: 0;
      }
      .connection-heading {
        display: inline-block;
        min-inline-size: 0;
        max-inline-size: 100%;
        margin-inline-end: auto;
      }
      .connection-status {
        display: block;
        block-size: 3px;
        margin-block-start: var(--axis-space-1);
        border-radius: var(--axis-radius-control);
        background-color: var(--axis-color-danger);
      }
      .connection-status[data-state="connected"] {
        background-color: var(--axis-color-success);
      }
      .connection-status:is(
        [data-state="connecting"],
        [data-state="reconnecting"]
      ) {
        background-color: light-dark(#a94c00, #ffd08a);
        animation: connection-pulse 1.6s ease-in-out infinite alternate;
      }
      @keyframes connection-pulse {
        to {
          opacity: 0.55;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .connection-status:is(
          [data-state="connecting"],
          [data-state="reconnecting"]
        ) {
          animation: none;
        }
      }
      .panels {
        display: grid;
        gap: var(--axis-space-4);
      }
      dialog {
        box-sizing: border-box;
        inline-size: min(
          var(--axis-content-width),
          calc(100% - var(--axis-space-4))
        );
        max-inline-size: none;
        inset-block: var(--axis-dialog-top) auto;
        margin-block: 0;
        max-block-size: calc(
          100dvh - var(--axis-dialog-top) - var(--axis-space-2)
        );
        padding: 0;
        border: var(--axis-border-width) solid var(--axis-color-border);
        border-radius: var(--axis-radius-card);
        background: var(--axis-color-background);
        color: var(--axis-color-text);
        overflow: hidden;
      }
      dialog[open] {
        display: grid;
        grid-template-rows: auto minmax(0, 1fr);
      }
      dialog::backdrop {
        background: rgb(0 0 0 / 55%);
      }
      dialog.installation-dialog,
      dialog.application-dialog,
      dialog.update-dialog,
      dialog.axis-dialog:not(.device-dialog),
      dialog.license-dialog {
        inline-size: min(36rem, calc(100% - var(--axis-space-4)));
        inset: 0;
        margin: auto;
        max-block-size: calc(100dvh - var(--axis-space-4));
      }
      .folder-browser {
        margin-block: var(--axis-space-3);
        padding: var(--axis-space-3);
        border: var(--axis-border-width) solid var(--axis-color-border);
        border-radius: var(--axis-radius-card);
      }
      .folder-browser p {
        overflow-wrap: anywhere;
      }
      .folder-list {
        display: grid;
        justify-items: start;
        gap: var(--axis-space-1);
      }
      .dialog-header {
        padding: var(--axis-space-4);
        border-block-end: var(--axis-border-width) solid
          var(--axis-color-border);
      }
      .dialog-heading {
        flex-wrap: nowrap;
        align-items: start;
      }
      .dialog-header h2 {
        margin: 0;
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }
      .dialog-controls {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: var(--axis-space-2);
      }
      .dialog-controls button:not(:disabled),
      .server-settings-trigger:not(:disabled),
      .updates-trigger:not(:disabled) {
        cursor: pointer;
      }
      .updates-trigger {
        display: inline-flex;
        align-items: center;
        gap: var(--axis-space-2);
      }
      .dialog-controls button:not(:disabled):hover,
      .server-settings-trigger:not(:disabled):hover,
      .updates-trigger:not(:disabled):hover {
        background: var(--axis-color-surface-muted);
      }
      .server-interfaces label {
        display: flex;
        align-items: baseline;
        gap: var(--axis-space-2);
      }
      .server-interface-detail {
        font-size: 0.875rem;
        font-weight: 400;
      }
      .device-views axis-button::part(base) {
        border-color: transparent;
        background: transparent;
      }
      .device-views axis-button.active::part(base) {
        border-color: var(--axis-color-border);
        background: var(--axis-color-surface-muted);
        color: var(--axis-color-primary);
      }
      .view-label {
        position: relative;
        display: inline-block;
      }
      .view-label axis-view-status {
        position: absolute;
        inset-block-start: 100%;
        inset-inline: 0;
      }
      .settings-form input::placeholder {
        color: color-mix(
          in srgb,
          var(--axis-color-text) 70%,
          var(--axis-color-surface)
        );
        opacity: 1;
      }
      .settings-form fieldset + fieldset {
        margin-block-start: var(--axis-space-4);
      }
      .settings-form legend {
        font-weight: var(--axis-font-weight-medium);
        margin-block-end: var(--axis-space-2);
      }
      .dialog-content {
        overflow: auto;
        overscroll-behavior: contain;
        padding: var(--axis-space-4);
      }
      dialog[data-covered] > .dialog-content {
        overflow: hidden;
      }
      .error {
        color: var(--axis-color-danger);
      }
      .cache-warning {
        color: var(--axis-color-warning);
      }
      fieldset {
        display: grid;
        gap: var(--axis-space-3);
        border: 0;
        padding: 0;
        margin: 0;
        min-inline-size: 0;
      }
      label {
        display: grid;
        gap: var(--axis-space-1);
        max-inline-size: 28rem;
      }
      .certificate {
        display: block;
      }
      input,
      select,
      button {
        font: inherit;
        color: inherit;
      }
      input:not([type="checkbox"]),
      select,
      button {
        min-block-size: var(--axis-control-height);
        padding-inline: var(--axis-space-3);
        border: var(--axis-border-width) solid var(--axis-color-border);
        border-radius: var(--axis-radius-control);
        background: var(--axis-color-surface);
      }
      .form-status,
      .connection-status [role="status"] {
        position: absolute;
        clip-path: inset(50%);
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        white-space: nowrap;
      }
    `,
  ];

  private readonly state = new AppState(() => this.requestUpdate());
  private devices: Device[] = [];
  private discovery: DiscoveryState | null = null;
  private readonly deviceViews = new DeviceViews(() => {
    this.syncDeviceReadLoading();
    this.requestUpdate();
  });
  private readonly capabilities = new Map<string, DeviceCapabilities>();
  private registration: DiscoveredDevice | null = null;
  private saving = false;
  private saveError = "";
  private settings: { serial: string; value?: DeviceSettings } | null = null;
  private settingsPending = false;
  private settingsError = "";
  private connectionEdited = false;
  private connectionTest: {
    pending: boolean;
    message?: string;
    failed?: boolean;
    draft?: DeviceConnection;
  } | null = null;
  private discoveryWarning = "";
  private refreshId = 0;
  private backdropPressed = false;
  private readonly portDrafts = new WeakMap<
    HTMLSelectElement,
    { protocol: string; ports: Map<string, string> }
  >();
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
      this.registration ||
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
      this.registration !== null ||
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
      !this.settings && !this.applications.applicationsOpen,
    );
    this.serverSettings.syncDialog();
    this.applicationsView.syncDialogs();
    this.renderRoot
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.event-log",
      )
      ?.syncOpen(
        this.events.open && !this.settings && this.events.selection !== null,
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
      this.saving ||
      this.settingsPending ||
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
    this.registration = null;
    this.serverSettings.close();
    this.settings = null;
    this.connectionTest = null;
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
    ++this.refreshId;
    this.deviceViews.markStale();
    this.capabilities.clear();
    if (this.discovery)
      this.discovery = {
        status: "interrupted",
        devices: this.discovery.devices,
      };
    this.registration = null;
    this.serverSettings.close();
    this.settings = null;
    this.connectionTest = null;
    this.settingsPending = false;
    this.saving = false;
    this.saveError = "";
    if (status !== "reconnecting") {
      this.deviceViews.clear();
      this.interfaces.update({ selected: null });
    }
    this.state.loading = null;
  }

  private async refreshDevices(reconnected = false): Promise<void> {
    const refreshId = ++this.refreshId;
    try {
      const devices = await fetchDevices(this.connection);
      if (this.refreshId !== refreshId) return;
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
      if (this.refreshId === refreshId)
        this.state.error = (error as Error).message;
    }
  }

  private async scanLocalNetwork(): Promise<void> {
    if (
      this.state.status !== "connected" ||
      this.saving ||
      this.discovery?.status === "scanning"
    )
      return;
    this.registration = null;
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

  private openRegistration(device: DiscoveredDevice): void {
    this.events.close();
    this.connectionTest = null;
    this.registration = device;
    this.saveError = "";
    this.state.selected = "";
  }

  private registrationBlock(target: DiscoveredDevice): string {
    if (this.discovery?.status === "scanning")
      return "Wait for discovery to finish before testing the connection.";
    const mac = macKey(target.macaddress) ?? target.macaddress;
    const confirmed =
      this.discovery?.status === "complete" &&
      this.discovery.devices.some(
        (device) =>
          device.host === target.host &&
          (macKey(device.macaddress) ?? device.macaddress) === mac,
      );
    return confirmed
      ? ""
      : "This device was not confirmed. Close this form and run discovery again.";
  }

  private async submitRegistration(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const form = event.currentTarget;
    const target = this.registration;
    if (
      !(form instanceof HTMLFormElement) ||
      !target ||
      this.registrationBlock(target) ||
      this.saving ||
      this.connectionTest?.pending
    )
      return;
    const values = new FormData(form);
    const draft = connectionDraft(values);
    if (!this.connectionVerified(draft)) return;
    const password = form.querySelector<HTMLInputElement>(
      'input[name="password"]',
    );
    if (password) password.value = "";
    this.connectionTest = null;
    this.saving = true;
    this.saveError = "";
    try {
      const serial = await saveDevice(this.connection, {
        ...draft,
        host: target.host,
        alias: String(values.get("alias") ?? ""),
      });
      if (this.registration !== target) return;
      this.registration = null;
      this.saving = false;
      this.state.selected = serial;
      this.state.deviceView = "Health";
      const content = this.renderRoot.querySelector(".dialog-content");
      if (content) content.scrollTop = 0;
      await this.refreshDevices();
    } catch (error) {
      if (this.registration === target)
        this.saveError = (error as Error).message;
    } finally {
      if (this.registration === target) this.saving = false;
    }
  }

  private renderRegistration(target: DiscoveredDevice) {
    const blocked = this.registrationBlock(target);
    return keyed(
      target.host,
      html`
        <axis-card>
          <h3>Save discovered device</h3>
          <p>
            ${
              blocked && this.discovery?.status !== "scanning"
                ? blocked
                : "Enter the device credentials to read its identity and save it locally."
            }
          </p>
          ${this.renderSettingsForm(target, blocked)}
        </axis-card>
      `,
    );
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

  private async openSettings(serial: string): Promise<void> {
    if (this.events.selection) this.events.closeSelection();
    this.events.suspend();
    this.connectionTest = null;
    this.connectionEdited = false;
    const request = { serial };
    this.settingsError = "";
    this.settings = request;
    try {
      const value = await fetchDeviceSettings(this.connection, serial);
      if (this.settings !== request) return;
      this.settings = { serial, value };
      await this.updateComplete;
      this.renderRoot
        .querySelector<HTMLInputElement>(".settings-form input")
        ?.focus();
    } catch (error) {
      if (this.settings === request)
        this.settingsError = (error as Error).message;
    }
  }

  private async closeSettings(): Promise<void> {
    this.settings = null;
    this.connectionTest = null;
    if (this.events.open && this.state.status === "connected")
      this.events.start();
    await this.updateComplete;
    this.renderRoot
      .querySelector<HTMLButtonElement>(".settings-trigger")
      ?.focus();
  }

  private async submitSettings(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const target = this.settings;
    const form = event.currentTarget;
    if (
      !target?.value ||
      this.settingsPending ||
      this.connectionTest?.pending ||
      !(form instanceof HTMLFormElement)
    )
      return;
    const values = new FormData(form);
    const draft = connectionDraft(values, target.value.device);
    if (
      this.needsConnectionTest(draft, target.value) &&
      !this.connectionVerified(draft)
    )
      return;
    this.settingsError = "";
    this.settingsPending = true;
    try {
      const result = await configureDevice(this.connection, target.serial, {
        ...draft,
        alias: String(values.get("alias") ?? ""),
      });
      if (this.settings !== target) return;
      this.devices = this.devices.map((device) =>
        device.serial === target.serial ? result.device : device,
      );
      this.settingsPending = false;
      void this.closeSettings();
      if (result.connection_changed) {
        this.applications.invalidateDeviceViews(target.serial);
        this.applications.forget(target.serial);
        this.interfaces.update({ selected: null });
        if (this.events.open) this.events.start();
        else
          void this.showDeviceView(
            target.serial,
            this.applications.applicationsOpen
              ? "Applications"
              : this.state.deviceView,
            true,
          );
      }
    } catch (error) {
      if (this.settings === target)
        this.settingsError = (error as Error).message;
    } finally {
      if (this.settings === target) this.settingsPending = false;
    }
  }

  private renderSettings() {
    const value = this.settings?.value;
    return html`
      <axis-card>
        <h3>Device settings</h3>
        <p>These settings affect how Axis connects, not the device itself.</p>
        ${!value && this.settingsError ? html`<p class="error" role="alert">${this.settingsError}</p>` : nothing}
        ${
          value
            ? this.renderSettingsForm(value)
            : this.settingsError
              ? html`<button type="button" @click=${this.closeSettings}>
                  Back
                </button>`
              : html`<p role="status">Loading settings…</p>`
        }
      </axis-card>
    `;
  }

  private async testConnection(event: Event): Promise<void> {
    const button = event.currentTarget;
    const form = button instanceof HTMLElement ? button.closest("form") : null;
    if (!form || this.connectionTest?.pending || !form.reportValidity()) return;
    const registration = this.registration;
    const saved = this.settings?.value?.device;
    if (!registration && !saved) return;
    if (registration && this.registrationBlock(registration)) return;
    const draft = connectionDraft(new FormData(form), saved);
    const request = { pending: true };
    this.connectionTest = request;
    this.settingsError = "";
    this.saveError = "";
    try {
      const serial = saved
        ? await this.connection.callWS("device/test-connection", {
            ...draft,
            device: saved.serial,
          })
        : await this.connection.callWS("devices/test-connection", draft);
      if (this.connectionTest === request) {
        this.connectionTest = {
          pending: false,
          draft,
          message: `Connection successful (serial: ${serial}).`,
        };
      }
    } catch (error) {
      if (this.connectionTest === request) {
        this.connectionTest = {
          pending: false,
          failed: true,
          message: (error as Error).message,
        };
      }
    }
  }

  private connectionVerified(draft: DeviceConnection): boolean {
    const verified = this.connectionTest?.draft;
    return (
      verified !== undefined &&
      JSON.stringify(verified) === JSON.stringify(draft)
    );
  }

  private needsConnectionTest(
    draft: DeviceConnection,
    original: DeviceSettings,
  ): boolean {
    const { device, username } = original;
    return (
      draft.host.trim() !== device.host ||
      draft.port !== device.port ||
      draft.web_proto !== device.web_proto ||
      draft.verify_ssl !== device.verify_ssl ||
      draft.username.trim() !== username ||
      draft.password !== ""
    );
  }

  private updateConnectionTest(event: Event): void {
    if (
      this.connectionTest?.pending ||
      !(
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement
      ) ||
      event.target.name === "alias" ||
      !(event.currentTarget instanceof HTMLFormElement)
    )
      return;
    // The protocol change handler restores the port before this event reaches the form.
    if (event.type === "input" && event.target instanceof HTMLSelectElement)
      return;
    this.connectionTest = null;
    this.saveError = "";
    this.settingsError = "";
    const saved = this.settings?.value;
    if (saved) {
      this.connectionEdited = this.needsConnectionTest(
        connectionDraft(new FormData(event.currentTarget), saved.device),
        saved,
      );
    }
  }

  private switchPortProtocol(event: Event, initialProtocol: string): void {
    const select = event.currentTarget;
    if (!(select instanceof HTMLSelectElement)) return;
    const port = select.form?.elements.namedItem("port");
    if (!(port instanceof HTMLInputElement)) return;
    const draft = this.portDrafts.get(select) ?? {
      protocol: initialProtocol,
      ports: new Map<string, string>(),
    };
    draft.ports.set(draft.protocol, port.value);
    draft.protocol = select.value;
    port.value =
      draft.ports.get(draft.protocol) ?? String(defaultPort(draft.protocol));
    this.portDrafts.set(select, draft);
  }

  private renderSettingsForm(
    target: DeviceSettings | DiscoveredDevice,
    blocked = "",
  ) {
    const registering = !("device" in target);
    const pending = registering ? this.saving : this.settingsPending;
    const testing = this.connectionTest?.pending ?? false;
    const saveLabel = registering ? "Save device" : "Save settings";
    const test = this.connectionTest;
    const mustTest = (registering || this.connectionEdited) && !test?.draft;
    const saveError = registering ? this.saveError : this.settingsError;
    const defaultName = registering
      ? target.name.trim() || target.host
      : deviceName({ ...target.device, alias: "" });
    const protocol = registering ? "https" : target.device.web_proto;
    const port =
      (registering ? 0 : target.device.port) || defaultPort(protocol);
    return html`
      <form
        class="settings-form"
        method="post"
        @submit=${registering ? this.submitRegistration : this.submitSettings}
        @input=${this.updateConnectionTest}
        @change=${this.updateConnectionTest}
        @keydown=${(event: KeyboardEvent) => {
          if (
            event.key !== "Enter" ||
            event.isComposing ||
            !(event.target instanceof HTMLInputElement) ||
            event.target.type === "checkbox"
          )
            return;
          event.preventDefault();
          if (
            !pending &&
            !testing &&
            !blocked &&
            !mustTest &&
            event.currentTarget instanceof HTMLFormElement
          )
            event.currentTarget.requestSubmit();
        }}
      >
        <fieldset ?disabled=${pending || testing}>
          <legend>General</legend>
          <label>
            Alias
            <input
              name="alias"
              .value=${registering ? "" : target.device.alias}
              placeholder=${defaultName}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${pending || testing}>
          <legend>Connection</legend>
          <label>
            Address
            <input
              name="host"
              .value=${registering ? target.host : target.device.host}
              ?readonly=${registering}
              required
            />
          </label>
          <label>
            Port
            <input
              name="port"
              type="number"
              min="1"
              max="65535"
              .value=${String(port)}
              required
            />
          </label>
          <label>
            Username
            <input
              name="username"
              autocomplete="username"
              .value=${registering ? "" : target.username}
              required
            />
          </label>
          <label>
            ${registering ? "Password" : "New password"}
            <input
              name="password"
              type="password"
              autocomplete=${registering ? "current-password" : "new-password"}
              placeholder=${registering ? nothing : "Keep current password"}
              ?required=${registering}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${pending || testing}>
          <legend>Advanced</legend>
          <label>
            Protocol
            <select
              name="web_proto"
              @change=${(event: Event) => this.switchPortProtocol(event, protocol)}
            >
              <option value="https" ?selected=${protocol === "https"}>
                HTTPS
              </option>
              <option value="http" ?selected=${protocol === "http"}>
                HTTP
              </option>
            </select>
          </label>
          <label class="certificate">
            <input
              name="verify_ssl"
              type="checkbox"
              .checked=${!registering && target.device.verify_ssl}
            />
            Verify HTTPS certificates
          </label>
          ${
            registering
              ? html`<small class="warning">
                  Turning verification off allows self-signed certificates but
                  skips certificate checks. HTTP is not encrypted. Verify the
                  address and only continue if you trust the device and network.
                </small>`
              : html`<small>
                  Use HTTPS with certificate verification when possible. HTTP is
                  not encrypted.
                </small>`
          }
        </fieldset>
        <div class="actions">
          <axis-button
            type="submit"
            variant=${saveError ? "danger" : "brand"}
            .busy=${pending}
            ?disabled=${pending || testing || mustTest || Boolean(blocked)}
            title=${blocked || saveError || (mustTest ? "Test the connection before saving." : "")}
          >
            ${saveLabel}
          </axis-button>
          <axis-button
            type="button"
            variant=${test?.failed ? "danger" : test?.draft ? "success" : "neutral"}
            .busy=${testing}
            ?disabled=${pending || testing || Boolean(blocked)}
            title=${blocked || test?.message || ""}
            @click=${this.testConnection}
          >
            Test connection
          </axis-button>
          <axis-button
            type="button"
            ?disabled=${pending}
            @click=${registering ? this.dismissDevice : this.closeSettings}
          >
            Cancel
          </axis-button>
        </div>
        <div class="form-status" role="status">
          ${blocked || (test?.draft ? test.message : "")}
        </div>
        <div class="form-status" role="alert">
          ${saveError || (test?.failed ? test.message : "")}
        </div>
      </form>
    `;
  }

  private renderConnectionStatus(label: string) {
    return html`
      <span class="connection-status" data-state=${this.state.status}>
        <span role="status">${label}</span>
      </span>
    `;
  }

  private renderEvents() {
    return html`
      <section aria-label="Live events">
        <h2>Events</h2>
        <p role=${this.events.state === "error" ? "alert" : "status"}>
          ${this.events.status()}
        </p>
        ${
          this.events.state === "error"
            ? html`<axis-button
                data-event-retry
                ?disabled=${this.state.status !== "connected"}
                @click=${() => this.events.start()}
                >Retry</axis-button
              >`
            : nothing
        }
        ${
          this.events.dropped
            ? html`<p class="events-dropped">
                ${this.events.droppedMessage()}
              </p>`
            : nothing
        }
        ${
          this.events.state === "live" && !this.events.entries.length
            ? html`<p>Waiting for events.</p>`
            : nothing
        }
        <axis-button-list
          .eventContext=${this}
          .label=${"Event topics"}
          .items=${[
            html`<li>
              <axis-button
                data-event-all
                @click=${() => this.events.select(null)}
                >View all events</axis-button
              >
            </li>`,
            ...sortByName(
              [...this.events.groups],
              (topic) => eventTopicLabel(topic).title,
            ).map((topic) => {
              const { title, subtitle } = eventTopicLabel(topic);
              const sources = this.events.groupSources(topic);
              const latest = sources.reduce<LiveEvent | null>(
                (newest, [, { latest }]) =>
                  !newest || latest.sequence > newest.sequence
                    ? latest
                    : newest,
                null,
              );
              const count = sources.reduce(
                (total, [, summary]) => total + summary.count,
                0,
              );
              const status = this.events.groupStatus(topic);
              return html`<li>
                <axis-button
                  data-live-event-topic=${topic}
                  @click=${() => this.events.select(topic)}
                >
                  <span class="application-info"
                    ><span>${title}</span
                    >${subtitle ? html`<span class="application-meta">${subtitle}</span>` : nothing}${
                      latest
                        ? html`<span class="application-meta"
                            >${count.toLocaleString("en-US")}
                            ${count === 1 ? "event" : "events"}, last at
                            ${formatReceived(latest.received)}</span
                          >`
                        : nothing
                    }${
                      status
                        ? html`<span class="application-meta event-unsupported"
                            >${status}</span
                          >`
                        : nothing
                    }</span
                  >
                </axis-button>
              </li>`;
            }),
          ]}
        ></axis-button-list>
      </section>
    `;
  }

  private closeEventLog(): void {
    const selection = this.events.selection;
    this.events.closeSelection();
    if (!selection) return;
    restoreFocus(this.updateComplete, () => this.renderRoot, {
      selector: "[data-live-event-topic]",
      attribute: "data-live-event-topic",
      value: selection.topic,
      fallback: selection.topic === null ? "[data-event-all]" : undefined,
    });
  }

  /** One compact log row that expands to the event's JSON. */
  private renderEventRow(entry: LiveEvent, withTopic: boolean) {
    const parts = [
      withTopic ? eventTopicLabel(entry.group).title : "",
      entry.sourceLabel,
      entry.state ? `state "${entry.state}"` : "",
      entry.operation,
      entry.reading,
    ].filter(Boolean);
    return html`<li>
      <details>
        <summary>
          <time>${formatReceived(entry.received)}</time> ${parts.join(" · ")}
        </summary>
        <pre>${entry.text}</pre>
      </details>
    </li>`;
  }

  private renderEventLog() {
    const selection = this.events.selection;
    const topic = selection?.topic ?? null;
    return html`
      <axis-dialog
        class="event-log"
        .eventContext=${this}
        .dialogClass=${"event-log-dialog"}
        .heading=${topic === null ? "All events" : eventTopicLabel(topic).title}
        .autofocusClose=${true}
        @axis-close=${this.closeEventLog}
        @axis-cancel=${this.closeEventLog}
        .content=${topic === null ? this.renderAllEvents() : this.renderTopicEvents(topic)}
      ></axis-dialog>
    `;
  }

  private renderAllEvents() {
    const events = this.events.newestFirst(null);
    return html`
      <p>
        Showing the latest 1,000 events received while this view is open. Select
        an event to see its raw data.
      </p>
      ${events.length === 0 ? html`<p>No events in the current history.</p>` : nothing}
      <ol class="live-events">
        ${repeat(
          events,
          (entry) => entry.sequence,
          (entry) => this.renderEventRow(entry, true),
        )}
      </ol>
    `;
  }

  private renderTopicEvents(topic: string) {
    const sources = this.events.groupSources(topic);
    const selected = this.events.selectedSource();
    if (!selected) return html`<p>No events in the current history.</p>`;
    const [key, { latest, count: total }] = selected;
    const earlier = this.events
      .sourceHistory(topic, key)
      .filter((entry) => entry.sequence !== latest.sequence);
    const evicted = total - 1 - earlier.length;
    const description = supportDescription(latest.support);
    return html`
      <div class="event-sources">
        <axis-button-list
          .eventContext=${this}
          .label=${"Event sources"}
          .items=${sources.map(
            ([source, { latest: event, count }]) =>
              html`<li>
                <axis-button
                  data-event-source=${event.sourceLabel}
                  variant=${source === key ? "brand" : "neutral"}
                  appearance=${source === key ? "accent" : "outlined"}
                  .pressed=${source === key}
                  @click=${() => this.events.selectSource(source)}
                  ><span class="application-info">
                    <span>${event.sourceLabel}</span>
                    ${event.reading ? html`<span class="application-meta">${event.reading}</span>` : nothing}
                    <span class="application-meta"
                      >${[
                        event.state ? `state "${event.state}"` : "",
                        event.operation,
                      ]
                        .filter(Boolean)
                        .join(" · ")}</span
                    >
                    <span class="application-meta"
                      >${formatReceived(event.received)} ·
                      ${count.toLocaleString("en-US")}
                      ${count === 1 ? "event" : "events"}</span
                    >
                  </span></axis-button
                >
              </li>`,
          )}
        ></axis-button-list>
      </div>
      ${description ? html`<p class="event-support">${description}</p>` : nothing}
      <p>Topic: <code>${latest.topic || topic}</code></p>
      <section class="event-raw" aria-label="Latest event">
        <h3>Latest event from ${latest.sourceLabel}</h3>
        <p>Received at <time>${formatReceived(latest.received)}</time></p>
        <pre>${latest.text}</pre>
      </section>
      ${
        earlier.length || evicted
          ? html`<section aria-label="Earlier events">
              <h3>Earlier events from ${latest.sourceLabel}</h3>
              ${
                evicted
                  ? html`<p class="events-evicted">
                      ${evicted.toLocaleString("en-US")} earlier
                      ${evicted === 1 ? "event is" : "events are"} no longer in
                      the 1,000-event history.
                    </p>`
                  : nothing
              }
              <ol class="live-events">
                ${repeat(
                  earlier,
                  (entry) => entry.sequence,
                  (entry) => this.renderEventRow(entry, false),
                )}
              </ol>
            </section>`
          : nothing
      }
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
      this.settingsPending ||
      this.interfaces.state.restartPending ||
      this.interfaces.state.firmwarePending ||
      this.applications.applicationPending
    );
  }

  /** A child dialog is open over the device dialog. */
  private get deviceDialogCovered(): boolean {
    return Boolean(
      (this.events.open && !this.settings && this.events.selection) ||
      (this.interfaces.state.detailsOpen && this.interfaces.state.selected) ||
      this.serverSettings.state.group ||
      this.applications.installationOpen ||
      this.applications.selectedApplication ||
      this.applications.updateApp ||
      this.applications.licenseOpen,
    );
  }

  /** The view is shown, so selecting its navigation button refreshes it. */
  private viewOpen(view: DeviceNavigation): boolean {
    if (this.settings) return false;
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
    if (this.settings) return false;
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
      this.registration !== null ||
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
            ?disabled=${!connected || this.saving}
            @click=${this.firmwareUpdates.show}
          >
            ${updateGraphic(this.firmwareUpdates.indicator)} Updates
          </button>
          <button
            type="button"
            class="server-settings-trigger"
            ?disabled=${!connected || this.saving}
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
          .connected=${connected && !this.saving}
          .warning=${this.discoveryWarning}
          .firmwareCatalog=${this.serverSettings.state.firmwareCatalog}
          .firmwareCatalogError=${this.serverSettings.state.firmwareCatalogError}
          @axis-scan=${this.scanLocalNetwork}
          @axis-select=${(event: CustomEvent<string>) => {
            this.registration = null;
            void this.showDeviceView(event.detail, "Health");
          }}
          @axis-register=${(event: CustomEvent<DiscoveredDevice>) => this.openRegistration(event.detail)}
        >
        </axis-device-list>
      </main>
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"device-dialog"}
        .heading=${this.serverSettings.state.open ? "Server settings" : this.registration ? this.registration.name.trim() || this.registration.host : device ? deviceName(device) : "Device details"}
        .covered=${this.deviceDialogCovered}
        .closeDisabled=${this.saving || this.serverSettings.state.pending || this.deviceWritePending}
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
          if (this.settings) {
            event.preventDefault();
            if (!this.settingsPending) void this.closeSettings();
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
                aria-pressed=${String(this.settings !== null)}
                ?disabled=${!connected || this.deviceWritePending}
                @click=${() => (this.settings ? this.closeSettings() : this.openSettings(device.serial))}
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
                        this.settings = null;
                        this.connectionTest = null;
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
          ${device && !this.settings ? this.renderCacheWarnings(device.serial) : nothing}
          ${this.serverSettings.state.open ? renderServerSettings(this.serverSettings) : nothing}
          ${this.registration ? this.renderRegistration(this.registration) : nothing}
          ${this.settings ? this.renderSettings() : device && this.events.open ? this.renderEvents() : device && this.applications.applicationsOpen ? this.applicationsView.renderApplications(device, connected) : device ? this.deviceViewsView.renderSavedView(device, connected) : nothing}
        `}
      ></axis-dialog>
      ${device ? this.deviceViewsView.renderInterfaceDialog(device, connected) : nothing}
      ${device && this.events.open ? this.renderEventLog() : nothing}
      ${renderServerSettingsDialog(this.serverSettings)}
      ${renderFirmwareUpdates(this.firmwareUpdates, this)}
      ${device && this.applications.applicationsOpen ? this.applicationsView.renderDialogs(device, connected) : nothing}
    `;
  }
}

customElements.define("axis-app", AxisApp);
