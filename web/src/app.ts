import { LitElement, css, html, nothing } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { AxisConnection, type ConnectionStatus } from "./data/connection";
import {
  configureDevice,
  discoverDevices,
  fetchApis,
  fetchDeviceCache,
  fetchDevices,
  fetchDeviceSettings,
  fetchHealth,
  fetchInterfaces,
  readInterface,
  restartDevice,
  saveDevice,
  type CachedDeviceViews,
  type Device,
  type DeviceConnection,
  type DeviceSettings,
  type DiscoveredDevice,
} from "./data/devices";
import { ServerSettingsController } from "./features/server-settings";
import { ApplicationsController } from "./features/applications";
import {
  ApplicationsView,
  applicationsStyles,
} from "./features/applications-view";
import {
  renderServerSettings,
  renderServerSettingsGroup,
} from "./features/server-settings-view";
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
import {
  DeviceViews,
  type DeviceView,
  type ReadKey,
  type StatusView,
} from "./controllers/device-views";

const DEVICE_VIEWS = ["Health", "Applications", "APIs", "Interfaces"] as const;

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

function documentationUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (
      (url.protocol === "https:" || url.protocol === "http:") &&
      !url.username &&
      !url.password
    )
      return url;
  } catch {
    return null;
  }
  return null;
}

type DeviceCapabilities = {
  firmware: string;
};

type CacheCoordinationMessage =
  | { type: "cache-cleared" }
  | { type: "device-changed"; serial: string }
  | { type: "device-removed"; serial: string };

function isCacheCoordinationMessage(
  value: unknown,
): value is CacheCoordinationMessage {
  if (!value || typeof value !== "object" || !("type" in value)) return false;
  if (value.type === "cache-cleared") return true;
  return (
    (value.type === "device-changed" || value.type === "device-removed") &&
    "serial" in value &&
    typeof value.serial === "string" &&
    value.serial.length > 0
  );
}

class AxisApp extends LitElement {
  static properties = {
    status: { state: true },
    devices: { state: true },
    discovery: { state: true },
    selected: { state: true },
    deviceView: { state: true },
    selectedInterface: { state: true },
    interfaceDetailsOpen: { state: true },
    error: { state: true },
    loading: { state: true },
    registration: { state: true },
    saving: { state: true },
    saveError: { state: true },
    settings: { state: true },
    settingsPending: { state: true },
    settingsError: { state: true },
    connectionEdited: { state: true },
    connectionTest: { state: true },
    discoveryWarning: { state: true },
    restartConfirming: { state: true },
    restartPending: { state: true },
    restartMessage: { state: true },
    restartFailed: { state: true },
  };

  static styles = [
    contentStyles,
    buttonListStyles,
    applicationsStyles,
    css`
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
        margin-block-end: var(--axis-space-4);
      }
      .app-heading h1 {
        margin-block-end: 0;
      }
      .connection-heading {
        display: inline-block;
        min-inline-size: 0;
        max-inline-size: 100%;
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
      .server-settings-trigger:not(:disabled) {
        cursor: pointer;
      }
      .dialog-controls button:not(:disabled):hover,
      .server-settings-trigger:not(:disabled):hover {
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

  private status: ConnectionStatus | "link-required" = "connecting";
  private devices: Device[] = [];
  private discovery: DiscoveryState | null = null;
  private selected = "";
  private deviceView: StatusView = "Health";
  private readonly deviceViews = new DeviceViews(() => {
    this.syncDeviceReadLoading();
    this.requestUpdate();
  });
  private readonly capabilities = new Map<string, DeviceCapabilities>();
  private selectedInterface: string | null = null;
  private interfaceDetailsOpen = false;
  private error = "";
  private loading: "view" | "interface" | null = null;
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
  private restartConfirming = false;
  private restartPending = false;
  private restartMessage = "";
  private restartFailed = false;
  private refreshId = 0;
  private backdropPressed = false;
  private readonly portDrafts = new WeakMap<
    HTMLSelectElement,
    { protocol: string; ports: Map<string, string> }
  >();
  private cacheChannel: BroadcastChannel | null = null;
  private readonly connection = new AxisConnection((status) =>
    this.connectionChanged(status),
  );

  private readonly serverSettings = new ServerSettingsController(
    this,
    this.connection,
    () => this.broadcastCacheMessage({ type: "cache-cleared" }),
  );

  private readonly applications = new ApplicationsController({
    connection: this.connection,
    deviceViews: this.deviceViews,
    capabilities: this.capabilities,
    root: () => this.renderRoot,
    selected: () => this.selected,
    selectedInterface: () => this.selectedInterface,
    setSelectedInterface: (value) => {
      this.selectedInterface = value;
    },
    deviceView: () => this.deviceView,
    viewLoading: () => this.loading,
    connectionStatus: () => this.status,
    requestUpdate: () => this.requestUpdate(),
    updateComplete: () => this.updateComplete,
    clearError: () => {
      this.error = "";
    },
    setLoading: (value) => {
      this.loading = value;
    },
    clearRestartConfirmation: () => {
      this.restartConfirming = false;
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

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("hashchange", this.openAccessLink);
    window.addEventListener("resize", this.alignDeviceDialog);
    window.addEventListener("dragover", this.preventInstallationDrop);
    window.addEventListener("drop", this.preventInstallationDrop);
    if (typeof BroadcastChannel !== "undefined") {
      this.cacheChannel = new BroadcastChannel("axis-device-view-cache");
      this.cacheChannel.addEventListener("message", this.receiveCacheMessage);
    }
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
      this.status = "link-required";
      this.error = "Open the private URL printed when the server starts.";
      return;
    }
    this.connection.connect(token);
  };

  disconnectedCallback(): void {
    window.removeEventListener("hashchange", this.openAccessLink);
    window.removeEventListener("resize", this.alignDeviceDialog);
    window.removeEventListener("dragover", this.preventInstallationDrop);
    window.removeEventListener("drop", this.preventInstallationDrop);
    this.cacheChannel?.removeEventListener("message", this.receiveCacheMessage);
    this.cacheChannel?.close();
    this.cacheChannel = null;
    this.connection.disconnect();
    super.disconnectedCallback();
  }

  private readonly receiveCacheMessage = (
    event: MessageEvent<unknown>,
  ): void => {
    const message = event.data;
    if (!isCacheCoordinationMessage(message)) return;
    if (message.type === "cache-cleared") {
      for (const device of this.devices) {
        this.deviceViews.invalidateCache(device.serial);
        this.markDeviceViewsStale(device.serial);
      }
      if (this.selected) this.refreshActiveDeviceView(this.selected);
      return;
    }
    if (message.type === "device-removed") {
      this.forgetRemovedDevice(message.serial);
      return;
    }
    if (!this.devices.some((device) => device.serial === message.serial))
      return;
    this.deviceViews.invalidateCache(message.serial);
    this.markDeviceViewsStale(message.serial);
    this.refreshActiveDeviceView(message.serial);
  };

  private broadcastCacheMessage(message: CacheCoordinationMessage): void {
    this.cacheChannel?.postMessage(message);
  }

  private markDeviceViewsStale(serial: string): void {
    this.deviceViews.markStale(serial);
    this.applications.markStale(serial);
    this.requestUpdate();
  }

  private refreshActiveDeviceView(serial: string): void {
    if (
      this.selected !== serial ||
      this.status !== "connected" ||
      this.serverSettings.state.open ||
      this.registration ||
      this.applications.applicationPending
    )
      return;
    if (this.applications.applicationsOpen) {
      this.applications.refreshActive(serial);
    } else if (
      this.deviceView === "Interfaces" &&
      this.interfaceDetailsOpen &&
      this.selectedInterface !== null
    ) {
      void this.showInterface(serial, this.selectedInterface, true);
    } else {
      void this.showDeviceView(serial, this.deviceView, true);
    }
  }

  private forgetRemovedDevice(serial: string): void {
    this.devices = this.devices.filter((device) => device.serial !== serial);
    if (this.selected === serial) this.dismissDevice();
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
      this.selected !== "";
    this.toggleAttribute("modal-open", hasView);
    if (hasView) {
      this.alignDeviceDialog();
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
      if (!this.shadowRoot?.activeElement)
        this.renderRoot.querySelector("h1")?.focus();
    }
    this.renderRoot
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.interface-details",
      )
      ?.syncOpen(
        Boolean(
          this.interfaceDetailsOpen &&
          this.selectedInterface &&
          this.deviceView === "Interfaces" &&
          !this.settings &&
          !this.applications.applicationsOpen,
        ),
      );
    this.renderRoot
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.server-settings-group",
      )
      ?.syncOpen(
        this.serverSettings.state.open &&
          this.serverSettings.state.group !== null,
      );
    const installation = this.renderRoot.querySelector<HTMLDialogElement>(
      ".installation-dialog",
    );
    if (installation) {
      if (this.applications.installationOpen && !installation.open)
        installation.showModal();
      else if (!this.applications.installationOpen && installation.open)
        installation.close();
    }
    this.renderRoot
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.package-detail",
      )
      ?.syncOpen(
        Boolean(
          this.applications.installDetail && this.applications.installationOpen,
        ),
      );
    const application = this.renderRoot.querySelector<HTMLDialogElement>(
      ".application-dialog",
    );
    if (application) {
      if (this.applications.selectedApplication && !application.open)
        application.showModal();
      else if (!this.applications.selectedApplication && application.open)
        application.close();
    }
    const update =
      this.renderRoot.querySelector<HTMLDialogElement>(".update-dialog");
    if (update) {
      if (this.applications.updateApp && !update.open) update.showModal();
      else if (!this.applications.updateApp && update.open) update.close();
    }
    const license =
      this.renderRoot.querySelector<HTMLDialogElement>(".license-dialog");
    if (license) {
      if (this.applications.licenseOpen && !license.open) license.showModal();
      else if (!this.applications.licenseOpen && license.open) license.close();
    }
  }

  private dismissDevice(event?: Event): void {
    event?.preventDefault();
    if (
      this.saving ||
      this.settingsPending ||
      this.serverSettings.state.pending ||
      this.restartPending ||
      this.applications.applicationPending
    )
      return;
    const serverWasOpen = this.serverSettings.state.open;
    const serial = this.selected;
    if (serial) {
      this.deviceViews.dismiss(serial, this.capabilities.has(serial));
    }
    this.applications.dismiss();
    this.registration = null;
    this.serverSettings.close();
    this.settings = null;
    this.connectionTest = null;
    this.selected = "";
    this.selectedInterface = null;
    this.interfaceDetailsOpen = false;
    this.loading = null;
    this.error = "";
    this.restartConfirming = false;
    this.restartMessage = "";
    if (serverWasOpen)
      void this.updateComplete.then(() =>
        this.renderRoot
          .querySelector<HTMLButtonElement>(".server-settings-trigger")
          ?.focus(),
      );
  }

  private connectionChanged(status: ConnectionStatus): void {
    if (this.status === status && status === "reconnecting") return;
    const reconnected =
      this.status === "reconnecting" && status === "connected";
    this.status = status;
    this.error =
      status === "denied"
        ? "Open the private URL printed by the running server."
        : "";
    if (status === "connected") {
      void this.refreshDevices(reconnected);
      void this.scanLocalNetwork();
      this.applications.reconnect();
      return;
    }
    this.applications.disconnect(status);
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
      this.selectedInterface = null;
    }
    this.loading = null;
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
      for (const serial of this.capabilities.keys())
        if (!devices.some((device) => device.serial === serial))
          this.capabilities.delete(serial);
      this.deviceViews.retain(new Set(devices.map((device) => device.serial)));
      this.applications.prune(new Set(devices.map((device) => device.serial)));
      this.error = "";
      if (
        this.selected &&
        this.devices.some((device) => device.serial === this.selected)
      ) {
        if (
          !this.applications.applicationPending &&
          !this.applications.applicationsOpen
        ) {
          if (
            reconnected &&
            this.deviceView === "Interfaces" &&
            this.interfaceDetailsOpen &&
            this.selectedInterface !== null
          )
            await this.showInterface(
              this.selected,
              this.selectedInterface,
              true,
            );
          else
            await this.showDeviceView(
              this.selected,
              this.deviceView,
              reconnected &&
                (this.deviceView === "Health" ||
                  this.deviceView === "APIs" ||
                  (this.deviceView === "Interfaces" &&
                    !this.interfaceDetailsOpen)),
            );
        }
      } else if (!this.applications.applicationPending) {
        this.selected = "";
        this.selectedInterface = null;
        this.loading = null;
      }
    } catch (error) {
      if (this.refreshId === refreshId) this.error = (error as Error).message;
    }
  }

  private async scanLocalNetwork(): Promise<void> {
    if (
      this.status !== "connected" ||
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
    this.connectionTest = null;
    this.registration = device;
    this.saveError = "";
    this.selected = "";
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
      this.selected = serial;
      this.deviceView = "Health";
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

  private interfaceResultKey(name: string): ReadKey {
    return `interface:${name}`;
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
    const viewKey = this.deviceViewKey(this.deviceView);
    const interfaceKey =
      !this.interfaceDetailsOpen || this.selectedInterface === null
        ? null
        : this.interfaceResultKey(this.selectedInterface);
    const key = this.deviceViews.pending(this.selected, viewKey)
      ? viewKey
      : interfaceKey && this.deviceViews.pending(this.selected, interfaceKey)
        ? interfaceKey
        : null;
    this.loading = key === null ? null : key === viewKey ? "view" : "interface";
  }

  private async browseDeviceRead<T>(
    serial: string,
    key: ReadKey,
    load: () => Promise<T>,
    apply: (result: T) => void,
  ): Promise<void> {
    this.error = "";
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
    this.interfaceDetailsOpen = false;
    if (view === "Applications")
      return this.applications.openApplications(serial, refresh);
    if (this.applications.applicationsOpen)
      this.applications.closeApplications(false);
    if (this.selected !== serial) {
      this.selected = serial;
      this.selectedInterface = null;
    }
    if (this.deviceView !== view) {
      const content = this.renderRoot.querySelector(".dialog-content");
      if (content) content.scrollTop = 0;
    }
    this.selected = serial;
    this.deviceView = view;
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
            if (this.selected === serial) this.selectedInterface = null;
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
          if (
            this.selected === serial &&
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
          this.selected === serial &&
          this.deviceView === "Interfaces"
        )
          this.selectedInterface = null;
      },
    );
  }

  private async showInterface(
    serial: string,
    name: string,
    forceRefresh = false,
  ): Promise<void> {
    if (name === "applications" || name === "api_discovery") {
      const opening =
        name === "applications"
          ? this.applications.openApplications(serial)
          : this.showDeviceView(serial, "APIs", forceRefresh);
      void this.updateComplete.then(() =>
        this.renderRoot
          .querySelector<HTMLElement>(".device-views axis-button.active")
          ?.focus(),
      );
      return opening;
    }
    if (this.selected !== serial) {
      this.selected = serial;
    }
    const refresh =
      forceRefresh ||
      (this.interfaceDetailsOpen && this.selectedInterface === name);
    this.selectedInterface = name;
    this.interfaceDetailsOpen = true;
    this.deviceView = "Interfaces";
    this.syncDeviceReadLoading();
    const requestKey = this.interfaceResultKey(name);
    if (!refresh && this.deviceViews.pending(serial, requestKey)) {
      this.syncDeviceReadLoading();
      return;
    }
    if (
      !refresh &&
      (this.deviceViews.data(serial).interfaceResults?.has(name) ||
        this.deviceViews.resultRefresh(serial, name)?.error)
    ) {
      this.useCachedView();
      return;
    }
    return this.browseDeviceRead(
      serial,
      requestKey,
      () => readInterface(this.connection, serial, name),
      (result) => {
        const interfaceResults = new Map(
          this.deviceViews.data(serial).interfaceResults,
        );
        interfaceResults.set(name, result);
        this.deviceViews.setData(serial, {
          ...this.deviceViews.data(serial),
          interfaceResults,
        });
      },
    );
  }

  private closeInterfaceDetails(): void {
    const name = this.selectedInterface;
    this.interfaceDetailsOpen = false;
    this.syncDeviceReadLoading();
    void this.updateComplete.then(() =>
      Array.from(
        this.renderRoot.querySelectorAll<HTMLElement>(
          "axis-button[data-interface]",
        ),
      )
        .find((button) => button.dataset.interface === name)
        ?.focus(),
    );
  }

  private renderInterfaceDialog(device: Device, connected: boolean) {
    const name = this.selectedInterface;
    const pending = name
      ? this.deviceViews.pending(device.serial, this.interfaceResultKey(name))
      : false;
    const error = name
      ? this.deviceViews.resultRefresh(device.serial, name)?.error
      : "";
    const results = this.deviceViews.data(device.serial).interfaceResults;
    return html`
      <axis-dialog
        class="interface-details"
        .eventContext=${this}
        .dialogClass=${"interface-details-dialog"}
        .heading=${name ? `Interface: ${name}` : "Interface details"}
        .autofocusClose=${true}
        @axis-close=${this.closeInterfaceDetails}
        @axis-cancel=${this.closeInterfaceDetails}
        .extraControls=${html`
          <axis-button
            .busy=${pending}
            ?disabled=${!connected || pending || !name}
            @click=${() => name && this.showInterface(device.serial, name, true)}
            >Refresh interface</axis-button
          >
        `}
        .content=${html`
          <p>Read-only device interface data.</p>
          ${pending && !(name && results?.has(name)) ? html`<p role="status">Reading interface…</p>` : nothing}
          ${
            error
              ? html`<p class="error" role="alert">${error}</p>
                  <axis-button
                    ?disabled=${!connected || pending}
                    @click=${() => name && this.showInterface(device.serial, name, true)}
                    >Retry ${name}</axis-button
                  >`
              : nothing
          }
          ${name && results?.has(name) ? html`<pre>${JSON.stringify(results.get(name), null, 2)}</pre>` : nothing}
        `}
      ></axis-dialog>
    `;
  }

  private async restart(device: Device): Promise<void> {
    if (this.restartPending || !this.restartConfirming) return;
    this.restartPending = true;
    this.restartMessage = "";
    this.loading = null;
    try {
      await restartDevice(this.connection, device.serial);
      this.restartMessage = "Restart requested.";
      this.restartFailed = false;
    } catch (error) {
      this.restartMessage = (error as Error).message;
      this.restartFailed = true;
    } finally {
      this.applications.invalidateDeviceViews(device.serial);
      this.selectedInterface = null;
      this.restartConfirming = false;
      this.restartPending = false;
    }
  }

  private useCachedView(): void {
    this.error = "";
    this.syncDeviceReadLoading();
  }

  private renderSavedView(device: Device, connected: boolean) {
    if (this.deviceView === "Health") {
      const error = this.deviceViews.refresh(device.serial, "Health")?.error;
      return html`
        ${
          error
            ? html`<p class="error" role="alert">${error}</p>
                <axis-button
                  ?disabled=${!connected || this.loading === "view"}
                  @click=${() => this.showDeviceView(device.serial, "Health", true)}
                  >Retry health</axis-button
                >`
            : nothing
        }
        <axis-device-health
          .device=${device}
          .health=${this.deviceViews.data(device.serial).health ?? null}
          .loading=${this.loading === "view"}
        ></axis-device-health>
      `;
    }
    const { apis, interfaces } = this.deviceViews.data(device.serial);
    return html`
      <axis-card>
        <h3>${this.deviceView}</h3>
        ${
          this.deviceView === "APIs" &&
          this.deviceViews.refresh(device.serial, "APIs")?.error
            ? html`<p class="error" role="alert">
                  ${this.deviceViews.refresh(device.serial, "APIs")?.error}
                </p>
                <axis-button
                  ?disabled=${!connected || this.loading === "view"}
                  @click=${() => this.showDeviceView(device.serial, "APIs", true)}
                  >Retry APIs</axis-button
                >`
            : nothing
        }
        ${this.deviceView === "APIs" && apis?.length === 0 ? html`<p>No APIs reported by the device.</p>` : nothing}
        ${
          this.deviceView === "Interfaces" &&
          this.deviceViews.refresh(device.serial, "Interfaces")?.error
            ? html`<p class="error" role="alert">
                  ${this.deviceViews.refresh(device.serial, "Interfaces")?.error}
                </p>
                <axis-button
                  ?disabled=${!connected || this.loading === "view" || this.restartPending}
                  @click=${() => this.showDeviceView(device.serial, "Interfaces", true)}
                  >Retry interfaces</axis-button
                >`
            : nothing
        }
        ${this.deviceView === "Interfaces" && interfaces?.length === 0 ? html`<p>No interfaces reported by the device.</p>` : nothing}
        ${
          this.deviceView === "Interfaces"
            ? html`
                ${
                  this.restartConfirming
                    ? html`<p>
                          Restart ${deviceName(device)} (${device.serial})?
                        </p>
                        <div class="actions">
                          <axis-button
                            variant="brand"
                            .busy=${this.restartPending}
                            ?disabled=${this.restartPending || !connected}
                            @click=${() => this.restart(device)}
                            >Confirm restart</axis-button
                          >
                          <axis-button
                            ?disabled=${this.restartPending}
                            @click=${() => (this.restartConfirming = false)}
                            >Cancel</axis-button
                          >
                        </div>`
                    : html`<axis-button
                        ?disabled=${!connected || this.restartPending}
                        @click=${() => {
                          this.restartMessage = "";
                          this.restartConfirming = true;
                        }}
                        >Restart device</axis-button
                      >`
                }
                ${
                  this.restartMessage
                    ? html`<p role=${this.restartFailed ? "alert" : "status"}>
                        ${this.restartMessage}
                      </p>`
                    : nothing
                }
              `
            : nothing
        }
        ${
          this.deviceView === "Interfaces" && interfaces?.length
            ? html`<axis-button-list
                .eventContext=${this}
                .label=${"Interfaces"}
                .items=${sortByName(interfaces, (item) => item.name).map(
                  (item) => {
                    const details = [
                      `${item.supported ? "Supported" : "Unsupported"} — API: ${item.api_id || "Not reported"} — Version ${item.api_version || "Unknown"}`,
                      `${item.initialized ? "Initialized" : "Not initialized"} — ${item.items ?? "Unknown"} items — ${item.listed ? "Advertised" : "Not advertised"}`,
                      `${item.name === "applications" ? "Opens Applications" : item.name === "api_discovery" ? "Opens APIs" : "Opens read-only details"} — ${item.probe_attempted ? (item.probe_succeeded ? "Probe succeeded" : "Probe failed") : "Not probed"}`,
                    ];
                    return html`<li>
                      <axis-button
                        data-interface=${item.name}
                        aria-label=${item.name}
                        title=${details.join(". ")}
                        class=${item.name === "applications" ? "application-trigger" : item.name === "api_discovery" ? "api-trigger" : ""}
                        .pressed=${this.selectedInterface === item.name}
                        .busy=${this.deviceViews.pending(device.serial, this.interfaceResultKey(item.name))}
                        ?disabled=${!connected || !item.supported || this.restartPending}
                        @click=${() => this.showInterface(device.serial, item.name)}
                      >
                        <span class="application-info">
                          <span class="view-label">
                            ${item.name}
                            ${
                              item.name === "applications" ||
                              item.name === "api_discovery"
                                ? nothing
                                : html`<axis-view-status
                                    aria-hidden="true"
                                    .state=${this.interfaceResultStatus(item.name)}
                                    .refreshedAt=${this.deviceViews.resultRefresh(device.serial, item.name)?.refreshedAt ?? null}
                                  ></axis-view-status>`
                            }
                          </span>
                          ${details.map((detail) => html`<span class="application-meta">${detail}</span>`)}
                        </span>
                      </axis-button>
                    </li> `;
                  },
                )}
              ></axis-button-list>`
            : nothing
        }
        ${
          this.deviceView === "APIs" && apis
            ? html`<axis-button-list
                .eventContext=${this}
                .label=${"APIs"}
                .items=${sortByName(apis, (api) => api.name || api.id).map(
                  (api) => {
                    const url = documentationUrl(api.doc_link);
                    return html`<li>
                      <axis-button
                        href=${url?.href ?? nothing}
                        target="_blank"
                        rel="noopener noreferrer"
                        ?disabled=${!url}
                      >
                        <span class="application-info">
                          <span>${api.name || api.id}</span>
                          <span class="application-meta">
                            ID: ${api.id} — Version ${api.version || "Unknown"}
                            — Status: ${api.status || "Unknown"}
                          </span>
                          <span class="application-meta">
                            ${url ? api.doc_link : "Documentation unavailable"}
                          </span>
                        </span>
                      </axis-button>
                    </li>`;
                  },
                )}
              ></axis-button-list>`
            : nothing
        }
      </axis-card>
    `;
  }

  private async openSettings(serial: string): Promise<void> {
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
        this.selectedInterface = null;
        void this.showDeviceView(
          target.serial,
          this.applications.applicationsOpen ? "Applications" : this.deviceView,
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
      <span class="connection-status" data-state=${this.status}>
        <span role="status">${label}</span>
      </span>
    `;
  }

  private renderCacheWarnings(serial: string) {
    const view = this.applications.applicationsOpen
      ? "Applications"
      : this.deviceView;
    const warnings = this.deviceViews.warnings(serial, view);
    if (!warnings.length) return nothing;
    return warnings.map(
      (warning) => html`<p class="cache-warning" role="status">${warning}</p>`,
    );
  }

  private interfaceResultStatus(name: string): ViewStatus {
    return this.deviceViews.resultStatus(this.selected, name);
  }

  private viewStatus(view: StatusView, serial: string): ViewStatus {
    return this.deviceViews.status(serial, view);
  }

  protected render() {
    const device = this.devices.find((item) => item.serial === this.selected);
    const connected = this.status === "connected";
    const status = CONNECTION_LABELS[this.status];
    const hasView =
      this.serverSettings.state.open ||
      this.registration !== null ||
      this.selected !== "";
    const error = this.error
      ? html`<p class="error" role="alert">${this.error}</p>`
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
            class="server-settings-trigger"
            ?disabled=${!connected || this.saving}
            @click=${this.serverSettings.open}
          >
            Server settings
          </button>
        </header>
        ${hasView ? nothing : error}
        <axis-device-list
          .devices=${this.devices}
          .discovery=${this.discovery}
          .selected=${this.selected}
          .connected=${connected && !this.saving}
          .warning=${this.discoveryWarning}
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
        .covered=${Boolean((this.interfaceDetailsOpen && this.selectedInterface) || this.serverSettings.state.group || this.applications.installationOpen || this.applications.selectedApplication || this.applications.updateApp || this.applications.licenseOpen)}
        .closeDisabled=${this.saving || this.settingsPending || this.serverSettings.state.pending || this.restartPending || this.applications.applicationPending}
        .autofocusClose=${true}
        .contentClass=${"panels"}
        @axis-close=${this.dismissDevice}
        @pointerdown=${(event: PointerEvent) => {
          const dialog = event.target;
          this.backdropPressed = false;
          if (dialog instanceof HTMLDialogElement) {
            const rect = dialog.getBoundingClientRect();
            this.backdropPressed =
              event.clientX < rect.left ||
              event.clientX >= rect.right ||
              event.clientY < rect.top ||
              event.clientY >= rect.bottom;
          }
        }}
        @pointercancel=${() => {
          this.backdropPressed = false;
        }}
        @click=${(event: MouseEvent) => {
          const dialog = event.target;
          if (this.backdropPressed && dialog instanceof HTMLDialogElement) {
            const rect = dialog.getBoundingClientRect();
            if (
              event.clientX < rect.left ||
              event.clientX >= rect.right ||
              event.clientY < rect.top ||
              event.clientY >= rect.bottom
            )
              this.dismissDevice(event);
          }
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
                ?disabled=${!connected || this.settingsPending || this.restartPending || this.applications.applicationPending}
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
                      class=${!this.settings && (view === "Applications" ? this.applications.applicationsOpen : !this.applications.applicationsOpen && this.deviceView === view) ? "active" : ""}
                      variant="neutral"
                      .pressed=${!this.settings && (view === "Applications" ? this.applications.applicationsOpen : !this.applications.applicationsOpen && this.deviceView === view)}
                      .busy=${view === "Applications" ? this.applications.applicationStatus(device.serial) === "fetching" : this.deviceViews.pending(device.serial, this.deviceViewKey(view))}
                      ?disabled=${!connected || this.settingsPending || this.restartPending || this.applications.applicationPending}
                      @click=${() => {
                        const refresh =
                          !this.settings &&
                          (view === "Applications"
                            ? this.applications.applicationsOpen
                            : !this.applications.applicationsOpen &&
                              this.deviceView === view);
                        this.settings = null;
                        this.connectionTest = null;
                        this.restartConfirming = false;
                        void this.showDeviceView(device.serial, view, refresh);
                      }}
                      >${html`<span class="view-label"
                        >${view}<axis-view-status
                          aria-hidden="true"
                          .state=${view === "Applications" ? this.applications.applicationStatus(device.serial) : this.viewStatus(view, device.serial)}
                          .refreshedAt=${view === "Applications" ? (this.applications.refresh(device.serial)?.refreshedAt ?? null) : (this.deviceViews.refresh(device.serial, view)?.refreshedAt ?? null)}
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
          ${this.settings ? this.renderSettings() : device && this.applications.applicationsOpen ? this.applicationsView.renderApplications(device, connected) : device ? this.renderSavedView(device, connected) : nothing}
        `}
      ></axis-dialog>
      ${device ? this.renderInterfaceDialog(device, connected) : nothing}
      <axis-dialog
        class="server-settings-group"
        .eventContext=${this}
        .dialogClass=${"server-settings-group-dialog"}
        .heading=${this.serverSettings.state.group ?? "Server settings"}
        .closeDisabled=${this.serverSettings.state.pending}
        @axis-close=${this.serverSettings.closeServerSettingsGroup}
        @axis-cancel=${this.serverSettings.closeServerSettingsGroup}
        .content=${this.serverSettings.state.group ? renderServerSettingsGroup(this.serverSettings) : nothing}
      ></axis-dialog>
      ${device && this.applications.applicationsOpen ? this.applicationsView.renderInstallationDialog(device, connected) : nothing}
      ${device && this.applications.applicationsOpen ? this.applicationsView.renderInstallDetail(connected) : nothing}
      ${device && this.applications.applicationsOpen ? this.applicationsView.renderApplicationDialog(device, connected) : nothing}
      ${device && this.applications.applicationsOpen ? this.applicationsView.renderUpdateDialog(device, connected) : nothing}
      ${device && this.applications.applicationsOpen ? this.applicationsView.renderLicenseDialog(device, connected) : nothing}
    `;
  }
}

customElements.define("axis-app", AxisApp);
