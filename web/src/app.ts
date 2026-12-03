import { LitElement, css, html, nothing } from "lit";
import { keyed } from "lit/directives/keyed.js";
import {
  ApplicationWriteError,
  AxisConnection,
  type ConnectionStatus,
} from "./data/connection";
import {
  configureDevice,
  controlApplication,
  discoverDevices,
  fetchArchitecture,
  fetchApis,
  fetchApplications,
  fetchAcapInstallCandidates,
  fetchAcapUpdates,
  fetchDeviceCache,
  fetchApplicationPolicy,
  fetchApplicationSdks,
  fetchApplicationSupport,
  fetchDevices,
  fetchDeviceSettings,
  fetchHealth,
  fetchInterfaces,
  installApplication,
  installCatalogApplication,
  readInterface,
  removeApplicationLicense,
  restartDevice,
  saveDevice,
  setApplicationPolicy,
  uploadApplicationLicense,
  updateApplication,
  type AcapCandidate,
  type AcapCatalog,
  type AcapUpdate,
  type CacheWarning,
  type CachedApplicationSummary,
  type CachedApplicationUpdate,
  type CachedDeviceViews,
  type Device,
  type Application,
  type ApplicationAction,
  type DeviceApi,
  type DeviceConnection,
  type DeviceInterface,
  type DeviceSettings,
  type DiscoveredDevice,
  type Health,
  type ServerSettings,
} from "./data/devices";
import { deviceName } from "./device-name";
import {
  compareApplicationVersions,
  isApplicationVersion,
} from "./application-versions";
import { contentStyles } from "./resources/theme";
import "./components/axis-button";
import { buttonListStyles, sortByName } from "./components/axis-button-list";
import "./components/axis-card";
import "./components/axis-device-health";
import "./components/axis-dialog";
import { macKey, type DiscoveryState } from "./components/axis-device-list";
import "./components/axis-view-status";
import type { ViewStatus } from "./components/axis-view-status";

const DEVICE_VIEWS = ["Health", "Applications", "APIs", "Interfaces"] as const;
type DeviceView = (typeof DEVICE_VIEWS)[number];
type StatusView = Exclude<DeviceView, "Applications">;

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

type DeviceViewData = {
  health?: Health;
  apis?: DeviceApi[];
  interfaces?: DeviceInterface[];
  interfaceResults?: ReadonlyMap<string, unknown>;
};

type DeviceCapabilities = {
  firmware: string;
  apis?: DeviceApi[];
  applicationSupported?: boolean;
  interfaces?: DeviceInterface[];
};

type ViewRefresh = {
  refreshedAt: number | null;
  stale: boolean;
  error: string;
  persisted?: boolean;
};

type ApplicationPart = "support" | "list" | "policy" | "updates";
type PartStatus = "missing" | "pending" | "fresh" | "stale" | "failed";
type ApplicationRefresh = {
  parts: Record<ApplicationPart, PartStatus>;
  supported: boolean | null;
  hasData: boolean;
  refreshedAt: number | null;
  persisted?: boolean;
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
    viewData: { state: true },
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
    serverSettingsOpen: { state: true },
    serverSettingsGroup: { state: true },
    serverSettings: { state: true },
    serverPending: { state: true },
    serverError: { state: true },
    cacheClearConfirming: { state: true },
    cacheClearSucceeded: { state: true },
    serverAutomatic: { state: true },
    serverSelection: { state: true },
    acapFolder: { state: true },
    folderBrowserOpen: { state: true },
    folderBrowser: { state: true },
    folderBrowserPending: { state: true },
    folderBrowserError: { state: true },
    acapCatalog: { state: true },
    acapCatalogError: { state: true },
    discoveryWarning: { state: true },
    restartConfirming: { state: true },
    restartPending: { state: true },
    restartMessage: { state: true },
    restartFailed: { state: true },
    applicationsOpen: { state: true },
    applicationSupported: { state: true },
    applicationSupportError: { state: true },
    applications: { state: true },
    applicationsStale: { state: true },
    applicationListError: { state: true },
    selectedApplication: { state: true },
    applicationLoading: { state: true },
    applicationPending: { state: true },
    applicationConfirmation: { state: true },
    applicationUpdates: { state: true },
    applicationUpdatesError: { state: true },
    applicationUpdatesLoading: { state: true },
    applicationUpdatesStale: { state: true },
    updateApp: { state: true },
    expandedUpdates: { state: true },
    updateConfirmation: { state: true },
    updateRecovery: { state: true },
    installationOpen: { state: true },
    installationFile: { state: true },
    installationError: { state: true },
    installationDragging: { state: true },
    installCandidates: { state: true },
    installCandidatesLoading: { state: true },
    installCandidatesError: { state: true },
    installAppsExpanded: { state: true },
    installExpandedApp: { state: true },
    installCandidatesExpanded: { state: true },
    installCandidate: { state: true },
    installDetail: { state: true },
    applicationMessage: { state: true },
    applicationResult: { state: true },
    applicationFailed: { state: true },
    applicationArchitecture: { state: true },
    applicationSdks: { state: true },
    applicationPolicy: { state: true },
    applicationPolicyStale: { state: true },
    policyConfirmation: { state: true },
    applicationPolicyError: { state: true },
    licenseSelection: { state: true },
    licenseOpen: { state: true },
    licenseAppName: { state: true },
    licenseFile: { state: true },
    licenseError: { state: true },
    licenseDragging: { state: true },
  };

  static styles = [
    contentStyles,
    buttonListStyles,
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
      .license-dialog select {
        box-sizing: border-box;
        inline-size: 100%;
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      .installation-drop {
        display: grid;
        justify-items: center;
        gap: var(--axis-space-3);
        padding: var(--axis-space-4);
        border: 2px dashed var(--axis-color-border);
        border-radius: var(--axis-radius-card);
        background: var(--axis-color-surface);
        text-align: center;
      }
      .installation-drop[data-dragging] {
        border-color: var(--axis-color-primary);
        background: var(--axis-color-surface-muted);
      }
      .installation-drop p {
        margin: 0;
        overflow-wrap: anywhere;
      }
      .installation-selection {
        box-sizing: border-box;
        inline-size: 100%;
        padding: var(--axis-space-3);
        border: var(--axis-border-width) solid var(--axis-color-border);
        border-radius: var(--axis-radius-control);
        background: var(--axis-color-surface-muted);
        text-align: start;
      }
      .installation-selection p + p {
        margin-block-start: var(--axis-space-2);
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
      .application-info {
        display: grid;
        gap: var(--axis-space-1);
        min-inline-size: 0;
      }
      .install-versions {
        margin-block-start: var(--axis-space-2);
        margin-inline-start: var(--axis-space-3);
        padding-inline-start: var(--axis-space-3);
        border-inline-start: 2px solid var(--axis-color-primary);
      }
      .application-meta {
        font-size: 0.875rem;
        font-weight: 400;
        opacity: 0.9;
      }
      .application-update {
        color: var(--axis-color-success);
      }
      .application-heading {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: baseline;
        gap: var(--axis-space-3);
      }
      .application-heading h4 {
        margin: 0;
        overflow-wrap: anywhere;
      }
      .policy-toggle {
        display: inline-flex;
        align-items: center;
        gap: var(--axis-space-2);
      }
      .policy-toggle input {
        appearance: none;
        box-sizing: border-box;
        inline-size: 2.75rem;
        block-size: 1.5rem;
        border: 1px solid var(--axis-color-border);
        border-radius: 1rem;
        background: var(--axis-color-surface-muted);
        cursor: pointer;
      }
      .policy-toggle input::before {
        content: "";
        display: block;
        inline-size: 1rem;
        block-size: 1rem;
        margin: 0.1875rem;
        border-radius: 50%;
        background: var(--axis-color-text);
      }
      .policy-toggle input:checked {
        background: var(--axis-color-primary);
      }
      .policy-toggle input:checked::before {
        transform: translateX(1.25rem);
        background: var(--axis-color-on-primary);
      }
      .policy-toggle input:focus-visible {
        outline: var(--axis-focus-ring);
        outline-offset: 2px;
      }
      .policy-toggle input:disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }
      .application-status {
        font-weight: var(--axis-font-weight-medium);
        color: var(--axis-color-warning);
      }
      .application-status[data-status="Running"] {
        color: var(--axis-color-success);
      }
      .update-warning {
        color: var(--axis-color-warning);
      }
      .application-dialog dl {
        margin-block: var(--axis-space-2);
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
  private deviceView: DeviceView = "Health";
  private viewData: DeviceViewData = {};
  private readonly viewDataBySerial = new Map<string, DeviceViewData>();
  private readonly deviceReadRequests = new Map<string, number>();
  private readonly pendingDeviceReads = new Set<string>();
  private loadingRequestKey: string | null = null;
  private readonly healthStatuses = new Map<string, ViewRefresh>();
  private readonly apiStatuses = new Map<string, ViewRefresh>();
  private readonly interfaceStatuses = new Map<string, ViewRefresh>();
  private readonly interfaceResultStatuses = new Map<string, ViewRefresh>();
  private readonly loadedDeviceCaches = new Set<string>();
  private readonly deviceCacheLoads = new Map<
    string,
    { request: number; promise: Promise<void> }
  >();
  private readonly deviceCacheRequests = new Map<string, number>();
  private readonly cacheWarnings = new Map<string, string>();
  private readonly applicationStatuses = new Map<string, ApplicationRefresh>();
  private readonly cachedApplicationSummaries = new Map<
    string,
    CachedApplicationSummary[]
  >();
  private readonly cachedApplicationPolicies = new Map<string, boolean>();
  private readonly cachedApplicationUpdates = new Map<
    string,
    CachedApplicationUpdate[]
  >();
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
  private serverSettingsOpen = false;
  private serverSettingsGroup:
    | "Discovery network interfaces"
    | "ACAP packages"
    | "Saved device-view data"
    | null = null;
  private serverSettings: ServerSettings | null = null;
  private serverPending = false;
  private serverError = "";
  private cacheClearConfirming = false;
  private cacheClearSucceeded = false;
  private serverAutomatic = true;
  private serverSelection: string[] = [];
  private acapFolder = "";
  private folderBrowserOpen = false;
  private folderBrowser: {
    path: string;
    parent: string | null;
    directories: { name: string; path: string }[];
  } | null = null;
  private folderBrowserPending = false;
  private folderBrowserError = "";
  private folderBrowserRequest = 0;
  private acapCatalog: AcapCatalog | null = null;
  private acapCatalogError = "";
  private discoveryWarning = "";
  private restartConfirming = false;
  private restartPending = false;
  private restartMessage = "";
  private restartFailed = false;
  private applicationsOpen = false;
  private applicationSupported: boolean | null = null;
  private applicationSupportError = "";
  private applicationSupportRequest = 0;
  private applicationSupportPending: {
    serial: string;
    promise: Promise<void>;
  } | null = null;
  private applications: Application[] | null = null;
  private applicationContextSerial = "";
  private applicationRefreshRequest = 0;
  private applicationListRequest = 0;
  private readonly applicationViews = new Map<
    string,
    {
      applications: Application[];
      applicationsStale: boolean;
      listError: string;
      updates: AcapUpdate[];
      updatesError: string;
      updatesStale: boolean;
      policy: boolean | null;
      policyError: string;
      policyStale: boolean;
    }
  >();
  private applicationsStale = false;
  private applicationListError = "";
  private selectedApplication: Application | null = null;
  private applicationLoading = false;
  private applicationPending = false;
  private applicationConfirmation: {
    app: Application;
    action: ApplicationAction;
  } | null = null;
  private applicationUpdates: AcapUpdate[] = [];
  private applicationUpdatesError = "";
  private applicationUpdatesLoading = false;
  private applicationUpdatesStale = false;
  private updateApp: Application | null = null;
  private expandedUpdates = false;
  private updateConfirmation: {
    app: Application;
    candidate: AcapCandidate;
  } | null = null;
  private updateRecovery: {
    app: Application;
    candidate: AcapCandidate;
    message: string;
    eligible: boolean;
    status: "checking" | "installed" | "missing" | "changed" | "unavailable";
    confirming: boolean;
    refreshError: string;
  } | null = null;
  private updatesRequest = 0;
  private installationOpen = false;
  private installationFile: File | null = null;
  private installationError = "";
  private installationDragging = false;
  private installCandidates: AcapCandidate[] | null = null;
  private installCandidatesLoading = false;
  private installCandidatesError = "";
  private installAppsExpanded = false;
  private installExpandedApp = "";
  private installCandidatesExpanded = false;
  private installCandidate: AcapCandidate | null = null;
  private installDetail: AcapCandidate | null = null;
  private installCandidatesRequest = 0;
  private applicationMessage = "";
  private applicationResult: Application | null = null;
  private applicationFailed = false;
  private applicationArchitecture = "";
  private applicationSdks = "";
  private applicationPolicy: boolean | null = null;
  private applicationPolicyStale = false;
  private policyConfirmation: boolean | null = null;
  private applicationPolicyError = "";
  private licenseSelection: Application | null = null;
  private licenseOpen = false;
  private licenseAppName = "";
  private licenseFile: File | null = null;
  private licenseError = "";
  private licenseDragging = false;
  private architectureRequest = 0;
  private applicationInfoRequest = 0;
  private applicationPolicyRequest = 0;
  private operation = 0;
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
    if (this.installationOpen || this.licenseOpen) event.preventDefault();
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
        this.invalidateDeviceCacheLoad(device.serial);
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
    this.invalidateDeviceCacheLoad(message.serial);
    this.markDeviceViewsStale(message.serial);
    this.refreshActiveDeviceView(message.serial);
  };

  private broadcastCacheMessage(message: CacheCoordinationMessage): void {
    this.cacheChannel?.postMessage(message);
  }

  private markDeviceViewsStale(serial: string): void {
    this.cancelDeviceReads(serial);
    for (const statuses of [
      this.healthStatuses,
      this.apiStatuses,
      this.interfaceStatuses,
    ]) {
      const status = statuses.get(serial);
      if (status) status.stale = true;
    }
    for (const [key, status] of this.interfaceResultStatuses)
      if (key.startsWith(`${serial}:`)) status.stale = true;
    this.staleApplicationRefresh(serial);
    const applicationView = this.applicationViews.get(serial);
    if (applicationView) {
      applicationView.applicationsStale = true;
      applicationView.policyStale = true;
      applicationView.updatesStale = true;
    }
    this.capabilities.delete(serial);
    if (this.selected === serial) {
      this.applicationsStale =
        this.applications !== null ||
        this.cachedApplicationSummaries.has(serial);
      this.applicationPolicyStale =
        this.applicationPolicy !== null ||
        this.cachedApplicationPolicies.has(serial);
      this.applicationUpdatesStale = true;
    }
    this.requestUpdate();
  }

  private refreshActiveDeviceView(serial: string): void {
    if (
      this.selected !== serial ||
      this.status !== "connected" ||
      this.serverSettingsOpen ||
      this.registration ||
      this.applicationPending
    )
      return;
    if (this.applicationsOpen) {
      if (this.updateRecovery) {
        void this.refreshUpdateRecovery(serial);
        return;
      }
      void this.refreshApplications(serial);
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
    this.viewDataBySerial.delete(serial);
    this.invalidateDeviceCacheLoad(serial);
    this.clearCachedApplicationViews(serial);
    this.capabilities.delete(serial);
    this.applicationViews.delete(serial);
    this.applicationStatuses.delete(serial);
    this.healthStatuses.delete(serial);
    this.apiStatuses.delete(serial);
    this.interfaceStatuses.delete(serial);
    for (const key of this.interfaceResultStatuses.keys())
      if (key.startsWith(`${serial}:`))
        this.interfaceResultStatuses.delete(key);
    if (this.selected === serial) this.dismissDevice();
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
      this.serverSettingsOpen ||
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
          !this.applicationsOpen,
        ),
      );
    this.renderRoot
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.server-settings-group",
      )
      ?.syncOpen(this.serverSettingsOpen && this.serverSettingsGroup !== null);
    const installation = this.renderRoot.querySelector<HTMLDialogElement>(
      ".installation-dialog",
    );
    if (installation) {
      if (this.installationOpen && !installation.open) installation.showModal();
      else if (!this.installationOpen && installation.open)
        installation.close();
    }
    this.renderRoot
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.package-detail",
      )
      ?.syncOpen(Boolean(this.installDetail && this.installationOpen));
    const application = this.renderRoot.querySelector<HTMLDialogElement>(
      ".application-dialog",
    );
    if (application) {
      if (this.selectedApplication && !application.open)
        application.showModal();
      else if (!this.selectedApplication && application.open)
        application.close();
    }
    const update =
      this.renderRoot.querySelector<HTMLDialogElement>(".update-dialog");
    if (update) {
      if (this.updateApp && !update.open) update.showModal();
      else if (!this.updateApp && update.open) update.close();
    }
    const license =
      this.renderRoot.querySelector<HTMLDialogElement>(".license-dialog");
    if (license) {
      if (this.licenseOpen && !license.open) license.showModal();
      else if (!this.licenseOpen && license.open) license.close();
    }
  }

  private dismissDevice(event?: Event): void {
    event?.preventDefault();
    if (
      this.saving ||
      this.settingsPending ||
      this.serverPending ||
      this.restartPending ||
      this.applicationPending
    )
      return;
    const serverWasOpen = this.serverSettingsOpen;
    const serial = this.selected;
    ++this.operation;
    if (serial) {
      this.invalidateDeviceCacheLoad(serial);
      this.clearCachedApplicationViews(serial);
    }
    this.cancelDeviceReads(serial);
    this.viewDataBySerial.delete(serial);
    ++this.applicationRefreshRequest;
    ++this.applicationListRequest;
    this.healthStatuses.delete(this.selected);
    if (!this.capabilities.get(this.selected)?.apis)
      this.apiStatuses.delete(this.selected);
    if (!this.capabilities.get(this.selected)?.interfaces)
      this.interfaceStatuses.delete(this.selected);
    if (!this.applicationViews.has(this.selected))
      this.applicationStatuses.delete(this.selected);
    else this.stopApplicationRefresh(this.selected);
    for (const key of this.interfaceResultStatuses.keys())
      if (key.startsWith(`${serial}:`))
        this.interfaceResultStatuses.delete(key);
    this.registration = null;
    this.serverSettingsOpen = false;
    this.serverSettingsGroup = null;
    this.closeFolderBrowser();
    this.settings = null;
    this.connectionTest = null;
    this.selected = "";
    this.viewData = {};
    this.selectedInterface = null;
    this.interfaceDetailsOpen = false;
    this.loading = null;
    this.applicationLoading = false;
    this.error = "";
    this.restartConfirming = false;
    this.restartMessage = "";
    this.applicationsOpen = false;
    this.resetApplicationSupport();
    this.applications = null;
    this.applicationContextSerial = "";
    this.applicationsStale = false;
    this.applicationListError = "";
    this.selectedApplication = null;
    this.clearApplicationUpdates();
    ++this.architectureRequest;
    ++this.applicationInfoRequest;
    ++this.applicationPolicyRequest;
    this.applicationArchitecture = "";
    this.applicationSdks = "";
    this.applicationPolicy = null;
    this.licenseSelection = null;
    this.licenseOpen = false;
    this.licenseAppName = "";
    this.licenseFile = null;
    this.licenseError = "";
    this.licenseDragging = false;
    this.applicationConfirmation = null;
    this.installationOpen = false;
    this.installationFile = null;
    this.installationError = "";
    this.installationDragging = false;
    this.applicationMessage = "";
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
      if (this.applicationsOpen && this.selected) {
        const serial = this.selected;
        const refresh = ++this.applicationRefreshRequest;
        this.beginApplicationRefresh(serial);
        const support = this.ensureApplicationSupport(serial);
        const request = this.applicationSupportRequest;
        void support.then(() => {
          if (
            request !== this.applicationSupportRequest ||
            refresh !== this.applicationRefreshRequest
          )
            return;
          this.finishApplicationSupport(serial);
          if (this.selected !== serial || this.applicationSupported !== true)
            return;
          if (this.applicationPending) {
            this.stopApplicationRefresh(serial);
            return;
          }
          void this.loadApplicationInfo(serial);
          if (this.updateRecovery) void this.refreshUpdateRecovery(serial);
          else void this.loadApplications(serial);
          if (this.installationOpen) {
            void this.loadArchitecture(serial);
            void this.loadApplicationSdks(serial);
            void this.loadInstallCandidates(serial);
          }
        });
      }
      return;
    }
    ++this.operation;
    ++this.applicationRefreshRequest;
    ++this.applicationListRequest;
    ++this.refreshId;
    this.cancelDeviceReads();
    for (const health of this.healthStatuses.values()) health.stale = true;
    for (const apis of this.apiStatuses.values()) apis.stale = true;
    for (const interfaces of this.interfaceStatuses.values())
      interfaces.stale = true;
    for (const result of this.interfaceResultStatuses.values())
      result.stale = true;
    for (const serial of this.applicationStatuses.keys())
      this.staleApplicationRefresh(serial);
    this.capabilities.clear();
    if (status === "reconnecting") {
      for (const cached of this.applicationViews.values()) {
        cached.applicationsStale = true;
        cached.policyStale = true;
        cached.updatesStale = true;
      }
    } else {
      this.applicationViews.clear();
      this.applicationStatuses.clear();
    }
    this.applicationsStale = this.applications !== null;
    this.applicationPolicyStale = this.applicationPolicy !== null;
    this.applicationUpdatesStale = true;
    this.resetApplicationSupport();
    if (this.discovery)
      this.discovery = {
        status: "interrupted",
        devices: this.discovery.devices,
      };
    this.registration = null;
    this.serverSettingsOpen = false;
    this.serverSettingsGroup = null;
    this.closeFolderBrowser();
    this.serverPending = false;
    this.settings = null;
    this.connectionTest = null;
    this.settingsPending = false;
    this.saving = false;
    this.saveError = "";
    if (status !== "reconnecting") {
      this.viewData = {};
      this.viewDataBySerial.clear();
      this.healthStatuses.clear();
      this.apiStatuses.clear();
      this.interfaceStatuses.clear();
      this.interfaceResultStatuses.clear();
      this.selectedInterface = null;
    }
    this.loading = null;
    this.applicationLoading = false;
    this.applicationConfirmation = null;
    this.policyConfirmation = null;
    ++this.architectureRequest;
    ++this.applicationInfoRequest;
    ++this.applicationPolicyRequest;
    if (this.updateRecovery) {
      this.applicationsStale = true;
      this.updateRecovery = {
        ...this.updateRecovery,
        status: "unavailable",
        confirming: false,
      };
    } else if (!this.applicationPending || !this.updateConfirmation)
      this.clearApplicationUpdates(true);
    ++this.installCandidatesRequest;
    this.installDetail = null;
    this.installCandidatesLoading = false;
    this.installCandidate = null;
    if (this.installationOpen)
      this.installCandidatesError =
        "Connection lost. Reconnect to check catalog packages.";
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
      for (const serial of this.viewDataBySerial.keys())
        if (!devices.some((device) => device.serial === serial)) {
          this.viewDataBySerial.delete(serial);
          this.cancelDeviceReads(serial);
        }
      for (const serial of this.loadedDeviceCaches)
        if (!devices.some((device) => device.serial === serial))
          this.invalidateDeviceCacheLoad(serial);
      for (const serial of this.deviceCacheLoads.keys())
        if (!devices.some((device) => device.serial === serial))
          this.invalidateDeviceCacheLoad(serial);
      for (const key of this.deviceReadRequests.keys()) {
        const serial = key.slice(0, key.indexOf(":"));
        if (!devices.some((device) => device.serial === serial))
          this.cancelDeviceReads(serial);
      }
      for (const serial of this.applicationViews.keys())
        if (!devices.some((device) => device.serial === serial))
          this.applicationViews.delete(serial);
      for (const serial of new Set([
        ...this.cachedApplicationSummaries.keys(),
        ...this.cachedApplicationPolicies.keys(),
        ...this.cachedApplicationUpdates.keys(),
      ]))
        if (!devices.some((device) => device.serial === serial))
          this.clearCachedApplicationViews(serial);
      for (const serial of this.applicationStatuses.keys())
        if (!devices.some((device) => device.serial === serial))
          this.applicationStatuses.delete(serial);
      for (const serial of this.healthStatuses.keys())
        if (!devices.some((device) => device.serial === serial))
          this.healthStatuses.delete(serial);
      for (const serial of this.apiStatuses.keys())
        if (!devices.some((device) => device.serial === serial))
          this.apiStatuses.delete(serial);
      for (const serial of this.interfaceStatuses.keys())
        if (!devices.some((device) => device.serial === serial))
          this.interfaceStatuses.delete(serial);
      for (const key of this.interfaceResultStatuses.keys()) {
        const serial = key.slice(0, key.indexOf(":"));
        if (!devices.some((device) => device.serial === serial))
          this.interfaceResultStatuses.delete(key);
      }
      this.error = "";
      if (
        this.selected &&
        this.devices.some((device) => device.serial === this.selected)
      ) {
        if (!this.applicationPending && !this.applicationsOpen) {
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
      } else if (!this.applicationPending) {
        ++this.operation;
        this.cancelDeviceReads(this.selected);
        this.viewDataBySerial.delete(this.selected);
        this.selected = "";
        this.viewData = {};
        this.loadingRequestKey = null;
        this.interfaceResultStatuses.clear();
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
    ++this.operation;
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

  private deviceViewKey(serial: string, view: DeviceView): string {
    return `${serial}:view:${view}`;
  }

  private interfaceResultKey(serial: string, name: string): string {
    return `${serial}:interface:${name}`;
  }

  private deviceViewData(serial: string): DeviceViewData {
    return serial === this.selected
      ? this.viewData
      : (this.viewDataBySerial.get(serial) ?? {});
  }

  private setDeviceViewData(serial: string, data: DeviceViewData): void {
    this.viewDataBySerial.set(serial, data);
    if (serial === this.selected) this.viewData = data;
  }

  private cacheWarningKey(serial: string, view: string): string {
    return `${serial}:${view}`;
  }

  private setCacheWarning(serial: string, view: string, warning: string): void {
    this.cacheWarnings.set(this.cacheWarningKey(serial, view), warning);
    this.requestUpdate();
  }

  private async readCachedView<T>(
    serial: string,
    view: DeviceView,
    load: (onWarning: CacheWarning) => Promise<T>,
    part = "",
  ): Promise<T> {
    const warningKey = this.cacheWarningKey(
      serial,
      part ? `${view}:${part}` : view,
    );
    let warned = false;
    const result = await load((warning) => {
      warned = true;
      this.cacheWarnings.set(warningKey, warning);
      this.requestUpdate();
    });
    if (!warned) this.cacheWarnings.delete(warningKey);
    return result;
  }

  private loadDeviceCache(serial: string): Promise<void> {
    if (this.loadedDeviceCaches.has(serial)) return Promise.resolve();
    const pending = this.deviceCacheLoads.get(serial);
    if (pending) return pending.promise;
    const request = (this.deviceCacheRequests.get(serial) ?? 0) + 1;
    this.deviceCacheRequests.set(serial, request);
    let warned = false;
    const promise = fetchDeviceCache(this.connection, serial, (warning) => {
      warned = true;
      this.setCacheWarning(serial, "cache", warning);
    })
      .then(({ views }) => {
        if (
          this.deviceCacheRequests.get(serial) !== request ||
          !this.devices.some((device) => device.serial === serial)
        )
          return;
        this.loadedDeviceCaches.add(serial);
        if (!warned)
          this.cacheWarnings.delete(this.cacheWarningKey(serial, "cache"));
        this.hydrateDeviceViews(serial, views);
      })
      .catch((error: Error) => {
        if (this.deviceCacheRequests.get(serial) === request)
          this.setCacheWarning(
            serial,
            "cache",
            `Saved view data is unavailable: ${error.message}`,
          );
      })
      .finally(() => {
        if (this.deviceCacheRequests.get(serial) === request)
          this.deviceCacheLoads.delete(serial);
      });
    this.deviceCacheLoads.set(serial, { request, promise });
    return promise;
  }

  private invalidateDeviceCacheLoad(serial: string): void {
    this.deviceCacheRequests.set(
      serial,
      (this.deviceCacheRequests.get(serial) ?? 0) + 1,
    );
    this.deviceCacheLoads.delete(serial);
    this.loadedDeviceCaches.delete(serial);
    for (const key of this.cacheWarnings.keys())
      if (key.startsWith(`${serial}:`)) this.cacheWarnings.delete(key);
  }

  private clearCachedApplicationViews(serial: string): void {
    this.cachedApplicationSummaries.delete(serial);
    this.cachedApplicationPolicies.delete(serial);
    this.cachedApplicationUpdates.delete(serial);
  }

  private hydrateDeviceViews(serial: string, cached: CachedDeviceViews): void {
    const device = this.devices.find((item) => item.serial === serial);
    if (!device) return;
    const data = this.deviceViewData(serial);
    const hydrated: DeviceViewData = { ...data };
    const savedHealth = cached.health?.data;
    const firmwareMatches =
      !data.health ||
      !savedHealth ||
      (savedHealth.serial === serial &&
        savedHealth.firmware_version === data.health.firmware_version);
    if (cached.health && !hydrated.health) {
      hydrated.health = { ...cached.health.data, target: device };
      this.healthStatuses.set(serial, {
        refreshedAt: cached.health.refreshed_at,
        stale: true,
        error: this.healthStatuses.get(serial)?.error ?? "",
        persisted: true,
      });
    }
    if (firmwareMatches && cached.apis && !hydrated.apis) {
      hydrated.apis = cached.apis.data;
      this.apiStatuses.set(serial, {
        refreshedAt: cached.apis.refreshed_at,
        stale: true,
        error: this.apiStatuses.get(serial)?.error ?? "",
        persisted: true,
      });
    }
    if (firmwareMatches && cached.interfaces && !hydrated.interfaces) {
      hydrated.interfaces = cached.interfaces.data;
      this.interfaceStatuses.set(serial, {
        refreshedAt: cached.interfaces.refreshed_at,
        stale: true,
        error: this.interfaceStatuses.get(serial)?.error ?? "",
        persisted: true,
      });
    }
    const applicationView = this.applicationViews.get(serial);
    const activeApplicationView = this.applicationContextSerial === serial;
    const previousApplicationStatus = this.applicationStatuses.get(serial);
    const appliedParts: { part: ApplicationPart; refreshedAt: number }[] = [];
    if (
      firmwareMatches &&
      cached.applications &&
      !applicationView &&
      !(activeApplicationView && this.applications !== null)
    ) {
      this.cachedApplicationSummaries.set(serial, cached.applications.data);
      if (activeApplicationView) this.applicationsStale = true;
      appliedParts.push({
        part: "list",
        refreshedAt: cached.applications.refreshed_at,
      });
    }
    if (
      firmwareMatches &&
      cached.policy &&
      (applicationView?.policy === null ||
        applicationView?.policy === undefined) &&
      !(activeApplicationView && this.applicationPolicy !== null)
    ) {
      this.cachedApplicationPolicies.set(serial, cached.policy.data);
      if (activeApplicationView) {
        this.applicationPolicy = cached.policy.data;
        this.applicationPolicyStale = true;
      }
      appliedParts.push({
        part: "policy",
        refreshedAt: cached.policy.refreshed_at,
      });
    }
    if (
      firmwareMatches &&
      cached.updates &&
      !applicationView &&
      previousApplicationStatus?.parts.updates !== "fresh"
    ) {
      this.cachedApplicationUpdates.set(serial, cached.updates.data);
      if (activeApplicationView) this.applicationUpdatesStale = true;
      appliedParts.push({
        part: "updates",
        refreshedAt: cached.updates.refreshed_at,
      });
    }
    if (appliedParts.length) {
      const parts: ApplicationRefresh["parts"] = {
        ...(previousApplicationStatus?.parts ?? {
          support: "missing",
          list: "missing",
          policy: "missing",
          updates: "missing",
        }),
      };
      for (const { part } of appliedParts)
        if (parts[part] === "missing") parts[part] = "stale";
      this.applicationStatuses.set(serial, {
        parts,
        supported: previousApplicationStatus?.supported ?? null,
        hasData: true,
        refreshedAt:
          previousApplicationStatus?.refreshedAt ??
          Math.min(...appliedParts.map(({ refreshedAt }) => refreshedAt)),
        persisted: !Object.values(parts).includes("pending"),
      });
    }
    this.setDeviceViewData(serial, hydrated);
  }

  private cancelDeviceReads(serial?: string, exceptKey?: string): void {
    const prefix = serial === undefined ? "" : `${serial}:`;
    for (const key of this.deviceReadRequests.keys()) {
      if ((!serial || key.startsWith(prefix)) && key !== exceptKey)
        this.deviceReadRequests.set(
          key,
          (this.deviceReadRequests.get(key) ?? 0) + 1,
        );
    }
    for (const key of this.pendingDeviceReads)
      if ((!serial || key.startsWith(prefix)) && key !== exceptKey)
        this.pendingDeviceReads.delete(key);
    if (!exceptKey || this.loadingRequestKey !== exceptKey) {
      this.syncDeviceReadLoading();
    }
  }

  private syncDeviceReadLoading(): void {
    const viewKey = this.deviceViewKey(this.selected, this.deviceView);
    const interfaceKey =
      !this.interfaceDetailsOpen || this.selectedInterface === null
        ? ""
        : this.interfaceResultKey(this.selected, this.selectedInterface);
    const key = this.pendingDeviceReads.has(viewKey)
      ? viewKey
      : interfaceKey && this.pendingDeviceReads.has(interfaceKey)
        ? interfaceKey
        : null;
    this.loadingRequestKey = key;
    this.loading = key === null ? null : key === viewKey ? "view" : "interface";
  }

  private async browseDeviceRead<T>(
    serial: string,
    key: string,
    load: () => Promise<T>,
    apply: (result: T) => void,
    onError: (error: Error) => void,
  ): Promise<void> {
    const request = (this.deviceReadRequests.get(key) ?? 0) + 1;
    this.deviceReadRequests.set(key, request);
    this.pendingDeviceReads.add(key);
    this.error = "";
    if (this.selected === serial) this.syncDeviceReadLoading();
    this.requestUpdate();
    try {
      const result = await load();
      if (
        this.deviceReadRequests.get(key) !== request ||
        !this.devices.some((device) => device.serial === serial)
      )
        return;
      apply(result);
    } catch (error) {
      if (
        this.deviceReadRequests.get(key) === request &&
        this.devices.some((device) => device.serial === serial)
      )
        onError(error as Error);
    } finally {
      if (this.deviceReadRequests.get(key) === request) {
        this.pendingDeviceReads.delete(key);
        if (this.selected === serial) this.syncDeviceReadLoading();
        this.requestUpdate();
      }
    }
  }

  private async showDeviceView(
    serial: string,
    view: DeviceView,
    refresh = false,
  ): Promise<void> {
    if (this.applicationPending) return;
    this.interfaceDetailsOpen = false;
    if (view === "Applications") return this.openApplications(serial, refresh);
    if (this.applicationsOpen) this.closeApplications(false);
    if (this.selected !== serial) {
      this.selected = serial;
      this.viewData = this.viewDataBySerial.get(serial) ?? {};
      this.selectedInterface = null;
    } else {
      this.viewData = this.deviceViewData(serial);
    }
    if (this.deviceView !== view) {
      const content = this.renderRoot.querySelector(".dialog-content");
      if (content) content.scrollTop = 0;
    }
    this.selected = serial;
    this.deviceView = view;
    void this.loadDeviceCache(serial);
    const requestKey = this.deviceViewKey(serial, view);
    this.syncDeviceReadLoading();
    if (!refresh && this.pendingDeviceReads.has(requestKey)) {
      this.syncDeviceReadLoading();
      return;
    }
    const status = this.viewStatuses(view).get(serial);
    const hasViewData =
      view === "Health"
        ? Boolean(this.viewData.health)
        : view === "APIs"
          ? Boolean(this.viewData.apis)
          : Boolean(this.viewData.interfaces);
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
          this.readCachedView(serial, "Health", (onWarning) =>
            fetchHealth(this.connection, serial, onWarning),
          ),
        (health) => {
          const current = this.deviceViewData(serial);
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
            this.invalidateDeviceReadData(serial, requestKey);
            this.capabilities.delete(serial);
            this.applicationViews.delete(serial);
            this.applicationStatuses.delete(serial);
            this.clearCachedApplicationViews(serial);
            if (this.applicationContextSerial === serial) {
              this.applicationContextSerial = "";
              ++this.applicationRefreshRequest;
              ++this.applicationListRequest;
              ++this.applicationPolicyRequest;
              ++this.updatesRequest;
              this.applicationLoading = false;
              this.applicationUpdatesLoading = false;
            }
            cached = undefined;
            if (this.selected === serial) this.resetApplicationSupport();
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
          ) {
            if (current.apis) cached.apis = current.apis;
            if (current.interfaces) cached.interfaces = current.interfaces;
          }
          if (this.selected === serial) {
            if (cached?.applicationSupported !== undefined)
              this.applicationSupported = cached.applicationSupported;
            else if (cached && this.applicationSupported !== null)
              cached.applicationSupported = this.applicationSupported;
          }
          this.setDeviceViewData(serial, {
            ...this.deviceViewData(serial),
            health,
            ...(!this.deviceViewData(serial).apis && cached?.apis
              ? { apis: cached.apis }
              : {}),
            ...(!this.deviceViewData(serial).interfaces && cached?.interfaces
              ? { interfaces: cached.interfaces }
              : {}),
          });
          this.healthStatuses.set(serial, {
            refreshedAt: Date.now(),
            stale: false,
            error: "",
            persisted: false,
          });
          if (this.selected === serial && this.applicationSupported === null)
            void this.ensureApplicationSupport(serial);
        },
        (error) => {
          this.healthStatuses.set(serial, {
            refreshedAt: this.healthStatuses.get(serial)?.refreshedAt ?? null,
            stale: true,
            error: error.message,
            persisted: false,
          });
        },
      );
    }
    if (view === "APIs")
      return this.browseDeviceRead(
        serial,
        requestKey,
        () =>
          this.readCachedView(serial, "APIs", (onWarning) =>
            fetchApis(this.connection, serial, onWarning),
          ),
        (apis) => {
          this.setDeviceViewData(serial, {
            ...this.deviceViewData(serial),
            apis,
          });
          this.apiStatuses.set(serial, {
            refreshedAt: Date.now(),
            stale: false,
            error: "",
            persisted: false,
          });
          const cached = this.capabilities.get(serial);
          if (
            cached &&
            this.deviceViewData(serial).health?.serial === serial &&
            this.deviceViewData(serial).health?.firmware_version ===
              cached.firmware
          )
            cached.apis = apis;
          else if (cached) delete cached.apis;
        },
        (error) => {
          this.apiStatuses.set(serial, {
            refreshedAt: this.apiStatuses.get(serial)?.refreshedAt ?? null,
            stale: true,
            error: error.message,
            persisted: false,
          });
        },
      );
    return this.browseDeviceRead(
      serial,
      requestKey,
      () =>
        this.readCachedView(serial, "Interfaces", (onWarning) =>
          fetchInterfaces(this.connection, serial, onWarning),
        ),
      (interfaces) => {
        const supported = new Set(
          interfaces
            .filter((item) => item.supported && item.name !== "applications")
            .map((item) => item.name),
        );
        const interfaceResults = new Map(
          this.deviceViewData(serial).interfaceResults,
        );
        for (const name of interfaceResults.keys())
          if (!supported.has(name)) interfaceResults.delete(name);
        for (const key of this.interfaceResultStatuses.keys())
          if (
            key.startsWith(`${serial}:`) &&
            !supported.has(key.slice(`${serial}:interface:`.length))
          )
            this.interfaceResultStatuses.delete(key);
        this.setDeviceViewData(serial, {
          ...this.deviceViewData(serial),
          interfaces,
          interfaceResults,
        });
        this.interfaceStatuses.set(serial, {
          refreshedAt: Date.now(),
          stale: false,
          error: "",
          persisted: false,
        });
        const cached = this.capabilities.get(serial);
        if (
          cached &&
          this.deviceViewData(serial).health?.serial === serial &&
          this.deviceViewData(serial).health?.firmware_version ===
            cached.firmware
        )
          cached.interfaces = interfaces;
        else if (cached) delete cached.interfaces;
        if (
          refresh &&
          this.selected === serial &&
          this.deviceView === "Interfaces"
        )
          this.selectedInterface = null;
      },
      (error) => {
        this.interfaceStatuses.set(serial, {
          refreshedAt: this.interfaceStatuses.get(serial)?.refreshedAt ?? null,
          stale: true,
          error: error.message,
          persisted: false,
        });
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
          ? this.openApplications(serial)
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
      this.viewData = this.viewDataBySerial.get(serial) ?? {};
    } else {
      this.viewData = this.deviceViewData(serial);
    }
    const refresh =
      forceRefresh ||
      (this.interfaceDetailsOpen && this.selectedInterface === name);
    this.selectedInterface = name;
    this.interfaceDetailsOpen = true;
    this.deviceView = "Interfaces";
    this.syncDeviceReadLoading();
    const requestKey = this.interfaceResultKey(serial, name);
    if (!refresh && this.pendingDeviceReads.has(requestKey)) {
      this.syncDeviceReadLoading();
      return;
    }
    if (
      !refresh &&
      (this.viewData.interfaceResults?.has(name) ||
        this.interfaceResultStatuses.get(requestKey)?.error)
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
          this.deviceViewData(serial).interfaceResults,
        );
        interfaceResults.set(name, result);
        this.setDeviceViewData(serial, {
          ...this.deviceViewData(serial),
          interfaceResults,
        });
        this.interfaceResultStatuses.set(requestKey, {
          refreshedAt: Date.now(),
          stale: false,
          error: "",
        });
      },
      (error) => {
        this.interfaceResultStatuses.set(requestKey, {
          refreshedAt:
            this.interfaceResultStatuses.get(requestKey)?.refreshedAt ?? null,
          stale: true,
          error: error.message,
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
    const key = name ? this.interfaceResultKey(device.serial, name) : "";
    const pending = this.pendingDeviceReads.has(key);
    const error = this.interfaceResultStatuses.get(key)?.error;
    const results = this.viewData.interfaceResults;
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

  private resetApplicationSupport(): void {
    ++this.applicationSupportRequest;
    this.applicationSupportPending = null;
    this.applicationSupported = null;
    this.applicationSupportError = "";
  }

  private async ensureApplicationSupport(serial: string): Promise<void> {
    if (this.applicationSupported !== null) return;
    if (this.applicationSupportPending?.serial === serial)
      return this.applicationSupportPending.promise;
    const request = ++this.applicationSupportRequest;
    this.applicationSupportError = "";
    const promise = fetchApplicationSupport(this.connection, serial)
      .then(
        ({ apis, supported }) => {
          if (
            request !== this.applicationSupportRequest ||
            this.selected !== serial
          )
            return;
          this.applicationSupported = supported;
          const useApis =
            apis !== null &&
            !this.viewData.apis &&
            !this.apiStatuses.has(serial) &&
            !(this.deviceView === "APIs" && this.loading === "view");
          if (apis && useApis) {
            this.apiStatuses.set(serial, {
              refreshedAt: Date.now(),
              stale: false,
              error: "",
            });
            this.setDeviceViewData(serial, {
              ...this.deviceViewData(serial),
              apis,
            });
          }
          const cached = this.capabilities.get(serial);
          if (
            cached &&
            this.viewData.health?.serial === serial &&
            this.viewData.health.firmware_version === cached.firmware
          ) {
            cached.applicationSupported = supported;
            if (apis && useApis && !cached.apis) cached.apis = apis;
          }
        },
        (error: Error) => {
          if (
            request === this.applicationSupportRequest &&
            this.selected === serial
          )
            this.applicationSupportError = error.message;
        },
      )
      .finally(() => {
        if (request === this.applicationSupportRequest) {
          this.applicationSupportPending = null;
          this.requestUpdate();
        }
      });
    this.applicationSupportPending = { serial, promise };
    return promise;
  }

  private applicationStatus(serial: string): ViewStatus {
    const refresh = this.applicationStatuses.get(serial);
    if (!refresh) return "unavailable";
    if (Object.values(refresh.parts).includes("pending")) return "fetching";
    if (
      refresh.parts.support === "fresh" &&
      (refresh.supported === false ||
        Object.values(refresh.parts).every((part) => part === "fresh"))
    )
      return "fresh";
    return refresh.hasData ? "cached" : "unavailable";
  }

  private setApplicationPart(
    serial: string,
    part: ApplicationPart,
    value: PartStatus,
    hasData = false,
  ): void {
    const refresh = this.applicationStatuses.get(serial);
    if (!refresh) return;
    const previous = this.applicationStatus(serial);
    refresh.parts[part] = value;
    if (value === "pending" || value === "fresh") refresh.persisted = false;
    refresh.hasData ||= hasData;
    if (previous !== "fresh" && this.applicationStatus(serial) === "fresh")
      refresh.refreshedAt = Date.now();
    this.requestUpdate();
  }

  private beginApplicationRefresh(serial: string): void {
    const previous = this.applicationStatuses.get(serial);
    this.applicationStatuses.set(serial, {
      parts: {
        support: "pending",
        list: "pending",
        policy: "pending",
        updates: "pending",
      },
      supported: previous?.supported ?? null,
      hasData: previous?.hasData ?? this.applications !== null,
      refreshedAt: previous?.refreshedAt ?? null,
      persisted: false,
    });
    this.requestUpdate();
  }

  private finishApplicationSupport(serial: string): void {
    const refresh = this.applicationStatuses.get(serial);
    if (!refresh || this.selected !== serial) return;
    refresh.supported = this.applicationSupported;
    if (this.applicationSupported !== true) {
      refresh.parts.list = "stale";
      refresh.parts.policy = "stale";
      refresh.parts.updates = "stale";
    }
    this.setApplicationPart(
      serial,
      "support",
      this.applicationSupported === null ? "failed" : "fresh",
      this.applicationSupported === false,
    );
  }

  private staleApplicationRefresh(serial: string): void {
    const refresh = this.applicationStatuses.get(serial);
    if (!refresh) return;
    for (const part of Object.keys(refresh.parts) as ApplicationPart[])
      if (refresh.parts[part] === "fresh" || refresh.parts[part] === "pending")
        refresh.parts[part] = "stale";
    this.requestUpdate();
  }

  private stopApplicationRefresh(serial: string): void {
    const refresh = this.applicationStatuses.get(serial);
    if (!refresh) return;
    for (const part of Object.keys(refresh.parts) as ApplicationPart[])
      if (refresh.parts[part] === "pending") refresh.parts[part] = "stale";
    this.requestUpdate();
  }

  private async openApplications(
    serial: string,
    refresh = false,
  ): Promise<void> {
    if (this.applicationPending) return;
    void this.loadDeviceCache(serial);
    ++this.operation;
    this.loading = null;
    this.applicationsOpen = true;
    this.restartConfirming = false;
    if (this.applicationContextSerial !== serial) {
      const cached = this.applicationViews.get(serial);
      const cachedPolicy = this.cachedApplicationPolicies.get(serial);
      this.applicationContextSerial = serial;
      this.applications = cached?.applications ?? null;
      this.applicationUpdates = cached?.updates ?? [];
      this.applicationUpdatesError = cached?.updatesError ?? "";
      this.applicationUpdatesStale =
        cached?.updatesStale ?? this.cachedApplicationUpdates.has(serial);
      this.applicationPolicy = cached?.policy ?? cachedPolicy ?? null;
      this.applicationPolicyError = cached?.policyError ?? "";
      this.applicationPolicyStale =
        cached?.policyStale ?? cachedPolicy !== undefined;
      this.applicationsStale =
        cached?.applicationsStale ??
        this.cachedApplicationSummaries.has(serial);
      this.applicationListError = cached?.listError ?? "";
      const support = this.applicationStatuses.get(serial);
      if (support?.parts.support === "fresh")
        this.applicationSupported = support.supported;
    }
    this.selectedApplication = null;
    this.error = "";
    this.applicationMessage = "";
    this.applicationConfirmation = null;
    this.policyConfirmation = null;
    this.installationOpen = false;
    this.installationFile = null;
    this.installationError = "";
    const applicationStatus = this.applicationStatuses.get(serial);
    if (!refresh && applicationStatus && !applicationStatus.persisted) return;
    if (applicationStatus?.persisted) applicationStatus.persisted = false;
    const request = ++this.applicationRefreshRequest;
    ++this.applicationListRequest;
    ++this.applicationPolicyRequest;
    ++this.updatesRequest;
    this.applicationLoading = false;
    this.applicationUpdatesLoading = false;
    this.beginApplicationRefresh(serial);
    if (refresh && this.applicationSupported !== true)
      this.resetApplicationSupport();
    await this.ensureApplicationSupport(serial);
    if (this.applicationRefreshRequest !== request || this.selected !== serial)
      return;
    this.finishApplicationSupport(serial);
    if (this.applicationSupported !== true) return;
    void this.loadApplicationInfo(serial);
    await this.loadApplications(serial);
  }

  private async refreshApplications(serial: string): Promise<void> {
    if (
      this.applicationPending ||
      this.selected !== serial ||
      !this.applicationsOpen
    )
      return;
    const request = ++this.applicationRefreshRequest;
    ++this.applicationListRequest;
    ++this.applicationPolicyRequest;
    ++this.updatesRequest;
    this.applicationConfirmation = null;
    this.policyConfirmation = null;
    this.updateConfirmation = null;
    this.applicationLoading = true;
    this.applicationUpdatesLoading = false;
    this.staleApplicationRefresh(serial);
    this.beginApplicationRefresh(serial);
    this.resetApplicationSupport();
    await this.ensureApplicationSupport(serial);
    if (this.applicationRefreshRequest !== request || this.selected !== serial)
      return;
    this.finishApplicationSupport(serial);
    if (this.applicationSupported !== true) {
      this.applicationLoading = false;
      return;
    }
    void this.loadApplicationInfo(serial);
    await this.loadApplications(serial);
  }

  private invalidateDeviceViews(serial: string): void {
    this.broadcastCacheMessage({ type: "device-changed", serial });
    this.applicationResult = null;
    this.cancelDeviceReads(serial);
    this.viewDataBySerial.delete(serial);
    this.applicationViews.delete(serial);
    this.clearCachedApplicationViews(serial);
    ++this.applicationRefreshRequest;
    ++this.applicationListRequest;
    ++this.applicationPolicyRequest;
    ++this.updatesRequest;
    this.applicationLoading = false;
    this.applicationUpdatesLoading = false;
    this.staleApplicationRefresh(serial);
    this.capabilities.delete(serial);
    this.healthStatuses.delete(serial);
    this.apiStatuses.delete(serial);
    this.interfaceStatuses.delete(serial);
    for (const key of this.interfaceResultStatuses.keys())
      if (key.startsWith(`${serial}:`))
        this.interfaceResultStatuses.delete(key);
    if (this.selected === serial) {
      this.viewData = {};
      this.selectedInterface = null;
    }
  }

  private invalidateDeviceReadData(serial: string, exceptKey: string): void {
    this.cancelDeviceReads(serial, exceptKey);
    this.viewDataBySerial.delete(serial);
    this.apiStatuses.delete(serial);
    this.interfaceStatuses.delete(serial);
    for (const key of this.interfaceResultStatuses.keys())
      if (key.startsWith(`${serial}:`))
        this.interfaceResultStatuses.delete(key);
    if (this.selected === serial) this.viewData = {};
  }

  private async loadApplications(
    serial: string,
  ): Promise<Application[] | null> {
    const request = ++this.applicationListRequest;
    const afterWrite = this.applicationPending;
    ++this.updatesRequest;
    this.applicationUpdatesLoading = false;
    this.setApplicationPart(serial, "list", "pending");
    this.setApplicationPart(serial, "updates", "pending");
    this.applicationLoading = true;
    try {
      const applications = await this.readCachedView(
        serial,
        "Applications",
        (onWarning) => fetchApplications(this.connection, serial, onWarning),
        "list",
      );
      if (
        this.applicationListRequest === request &&
        this.selected === serial &&
        (!this.applicationPending || afterWrite)
      ) {
        this.applications = applications;
        this.cachedApplicationSummaries.delete(serial);
        this.applicationViews.set(serial, {
          applications,
          applicationsStale: false,
          listError: "",
          updates: this.applicationUpdates,
          updatesError: this.applicationUpdatesError,
          updatesStale: this.applicationUpdatesStale,
          policy: this.applicationPolicy,
          policyError: this.applicationPolicyError,
          policyStale: this.applicationPolicyStale,
        });
        this.applicationsStale = false;
        this.applicationListError = "";
        if (this.selectedApplication)
          this.selectedApplication =
            applications.find(
              (app) => app.name === this.selectedApplication?.name,
            ) ?? null;
        this.setApplicationPart(serial, "list", "fresh", true);
        void this.loadAcapUpdates(serial);
        return applications;
      }
    } catch (error) {
      if (
        this.applicationListRequest === request &&
        this.selected === serial &&
        (!this.applicationPending || afterWrite)
      ) {
        this.applicationsStale =
          this.applications !== null ||
          this.cachedApplicationSummaries.has(serial);
        this.applicationListError = (error as Error).message;
        const cached = this.applicationViews.get(serial);
        if (cached) {
          cached.applicationsStale = this.applicationsStale;
          cached.listError = this.applicationListError;
        }
        this.selectedApplication = null;
        this.setApplicationPart(serial, "list", "failed");
        this.setApplicationPart(serial, "updates", "stale");
      }
    } finally {
      if (this.applicationListRequest === request)
        this.applicationLoading = false;
    }
    return null;
  }

  private async verifyApplicationWrite(
    device: Device,
    action: "Installed" | "Updated",
    candidate: AcapCandidate | null,
    before: Application[] = [],
  ): Promise<void> {
    this.applicationFailed = false;
    this.applicationMessage =
      "Upload accepted; outcome not yet verified. Checking device applications…";
    this.invalidateDeviceViews(device.serial);
    const applications = await this.loadApplications(device.serial);
    if (!applications) return;
    const app = candidate
      ? applications.find((item) => item.name === candidate.package.name)
      : null;
    if (candidate) {
      if (!app || app.version !== candidate.package.version) {
        this.applicationFailed = true;
        this.applicationMessage = `Upload accepted, but the requested version could not be verified. ${app ? `The device reports ${app.nice_name || app.name} ${app.version || "unknown version"} — ${app.status || "Unknown"}.` : "The device does not report this application installed."} Refresh and review device state before trying again.`;
        return;
      }
      this.applicationResult = app;
      this.applicationMessage = `${action} ${app.nice_name || app.name} ${app.version} — ${app.status || "Unknown"}.`;
    } else {
      const changed = applications.filter(
        (item) =>
          !before.some(
            (old) => old.name === item.name && old.version === item.version,
          ),
      );
      this.applicationResult = changed.length === 1 ? changed[0] : null;
      this.applicationMessage = changed.length
        ? `Upload accepted. Device now reports: ${changed.map((item) => `${item.nice_name || item.name} ${item.version || "unknown version"} — ${item.status || "Unknown"}`).join("; ")}.`
        : "Upload accepted. Application list refreshed; verify the uploaded package's version and status below.";
    }
  }

  private clearApplicationUpdates(keepData = false): void {
    ++this.updatesRequest;
    if (!keepData) {
      this.applicationUpdates = [];
      this.applicationUpdatesError = "";
      this.applicationUpdatesStale = false;
    }
    this.applicationUpdatesLoading = false;
    this.updateApp = null;
    this.expandedUpdates = false;
    this.updateConfirmation = null;
    this.updateRecovery = null;
  }

  private async loadAcapUpdates(serial: string): Promise<void> {
    const request = ++this.updatesRequest;
    this.setApplicationPart(serial, "updates", "pending");
    this.applicationUpdatesLoading = true;
    try {
      const catalog = await this.connection.callWS("acap/catalog", {});
      if (catalog.error) throw new Error(catalog.error);
      const updates =
        catalog.folder && catalog.packages.length
          ? await this.readCachedView(
              serial,
              "Applications",
              (onWarning) =>
                fetchAcapUpdates(this.connection, serial, onWarning),
              "updates",
            )
          : [];
      if (request === this.updatesRequest && this.selected === serial) {
        const ordered = updates.map((update) => ({
          ...update,
          candidates: [...update.candidates].sort((a, b) =>
            compareApplicationVersions(a.package.version, b.package.version),
          ),
        }));
        this.applicationUpdates = ordered;
        this.cachedApplicationUpdates.delete(serial);
        this.applicationUpdatesStale = false;
        const cached = this.applicationViews.get(serial);
        if (cached) {
          cached.updates = ordered;
          cached.updatesError = "";
          cached.updatesStale = false;
        }
        this.applicationUpdatesError = "";
        this.setApplicationPart(serial, "updates", "fresh", true);
      }
    } catch (error) {
      if (request === this.updatesRequest && this.selected === serial) {
        const cached = this.applicationViews.get(serial);
        this.applicationUpdatesError = (error as Error).message;
        this.applicationUpdatesStale = true;
        if (cached) {
          cached.updatesError = this.applicationUpdatesError;
          cached.updatesStale = true;
        }
        this.setApplicationPart(serial, "updates", "failed");
      }
    } finally {
      if (request === this.updatesRequest)
        this.applicationUpdatesLoading = false;
    }
  }

  private async loadArchitecture(serial: string): Promise<void> {
    const request = ++this.architectureRequest;
    this.applicationArchitecture = "Loading…";
    try {
      const architecture = await fetchArchitecture(this.connection, serial);
      if (request === this.architectureRequest && this.applicationsOpen)
        this.applicationArchitecture = architecture;
    } catch (error) {
      if (request === this.architectureRequest && this.applicationsOpen)
        this.applicationArchitecture = `Unavailable: ${(error as Error).message}`;
    }
  }

  private async loadApplicationInfo(serial: string): Promise<void> {
    const policyRequest = ++this.applicationPolicyRequest;
    this.setApplicationPart(serial, "policy", "pending");
    if (this.applicationPolicy === null)
      this.applicationPolicyError = "Loading…";
    try {
      const policy = await this.readCachedView(
        serial,
        "Applications",
        (onWarning) =>
          fetchApplicationPolicy(this.connection, serial, onWarning),
        "policy",
      );
      if (
        policyRequest === this.applicationPolicyRequest &&
        this.selected === serial
      ) {
        if (policy !== this.applicationPolicy) this.policyConfirmation = null;
        this.applicationPolicy = policy;
        this.cachedApplicationPolicies.delete(serial);
        this.applicationPolicyStale = false;
        const cached = this.applicationViews.get(serial);
        if (cached) {
          cached.policy = policy;
          cached.policyError = "";
          cached.policyStale = false;
        }
        this.applicationPolicyError = "";
        this.setApplicationPart(serial, "policy", "fresh", true);
      }
    } catch (error) {
      if (
        policyRequest === this.applicationPolicyRequest &&
        this.selected === serial
      ) {
        this.applicationPolicyStale = true;
        this.policyConfirmation = null;
        this.applicationPolicyError = `Unavailable: ${(error as Error).message}`;
        const cached = this.applicationViews.get(serial);
        if (cached) {
          cached.policyError = this.applicationPolicyError;
          cached.policyStale = true;
        }
        this.setApplicationPart(serial, "policy", "failed");
      }
    }
  }

  private async loadApplicationSdks(serial: string): Promise<void> {
    const request = ++this.applicationInfoRequest;
    this.applicationSdks = "Loading…";
    try {
      const sdks = await fetchApplicationSdks(this.connection, serial);
      if (request === this.applicationInfoRequest && this.installationOpen)
        this.applicationSdks = sdks.length ? sdks.join(", ") : "None reported";
    } catch (error) {
      if (request === this.applicationInfoRequest && this.installationOpen)
        this.applicationSdks = `Unavailable: ${(error as Error).message}`;
    }
  }

  private async applyPolicy(device: Device): Promise<void> {
    const previous = this.policyConfirmation;
    if (
      previous === null ||
      this.applicationPolicy !== previous ||
      this.applicationPolicyStale ||
      this.applicationsStale ||
      this.applicationSupported !== true ||
      this.applicationPending ||
      this.status !== "connected"
    )
      return;
    ++this.applicationPolicyRequest;
    this.setApplicationPart(device.serial, "policy", "stale");
    this.applicationPending = true;
    this.policyConfirmation = null;
    try {
      await setApplicationPolicy(
        this.connection,
        device.serial,
        previous,
        !previous,
      );
      this.applicationPolicy = !previous;
      this.applicationPolicyStale = false;
      this.applicationPolicyError = "";
      this.setApplicationPart(device.serial, "policy", "fresh", true);
    } catch (error) {
      this.applicationPolicy = null;
      this.applicationPolicyStale = true;
      this.applicationPolicyError = (error as Error).message;
      this.setApplicationPart(device.serial, "policy", "failed");
    } finally {
      const cached = this.applicationViews.get(device.serial);
      if (cached) {
        cached.policy = this.applicationPolicy;
        cached.policyError = this.applicationPolicyError;
        cached.policyStale = this.applicationPolicyStale;
      }
      this.broadcastCacheMessage({
        type: "device-changed",
        serial: device.serial,
      });
      this.applicationPending = false;
    }
  }

  private async applyLicense(device: Device): Promise<void> {
    const selection = this.licenseSelection;
    if (
      !selection ||
      this.licenseAppName !== selection.name ||
      !this.applications?.includes(selection) ||
      this.applicationPending ||
      this.status !== "connected"
    )
      return;
    this.applicationPending = true;
    this.applicationMessage = "";
    this.licenseError = "";
    try {
      await removeApplicationLicense(this.connection, device.serial, selection);
      this.licenseSelection = null;
      this.licenseOpen = false;
      this.licenseAppName = "";
      this.licenseFile = null;
      this.applicationFailed = false;
      this.applicationMessage = "License change accepted.";
      this.invalidateDeviceViews(device.serial);
      await this.loadApplications(device.serial);
    } catch (error) {
      this.licenseSelection = null;
      this.licenseAppName = "";
      this.licenseFile = null;
      this.licenseError = (error as Error).message;
      this.applicationFailed = true;
      this.applicationMessage = (error as Error).message;
      this.applications = null;
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
      if (!this.licenseOpen)
        void this.updateComplete.then(() =>
          this.renderRoot
            .querySelector<HTMLElement>(".license-trigger")
            ?.focus(),
        );
    }
  }

  private closeLicense(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applicationPending) return;
    this.licenseOpen = false;
    this.licenseSelection = null;
    this.licenseAppName = "";
    this.licenseFile = null;
    this.licenseError = "";
    this.licenseDragging = false;
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>(".license-trigger")?.focus(),
    );
  }

  private selectLicenseFile(files: FileList | null): void {
    if (!files || files.length === 0 || this.applicationPending) return;
    this.licenseFile = null;
    this.licenseError = "";
    if (files.length !== 1) {
      this.licenseError = "Choose one license file.";
      return;
    }
    const file = files[0];
    if (!file.size || file.size > 1024 * 1024) {
      this.licenseError = "Choose a non-empty license file up to 1 MiB.";
      return;
    }
    this.licenseFile = file;
  }

  private async uploadLicense(device: Device): Promise<void> {
    const file = this.licenseFile;
    const app = this.applications?.find(
      (item) => item.name === this.licenseAppName,
    );
    if (
      !file ||
      !app ||
      this.licenseSelection ||
      this.applicationPending ||
      this.status !== "connected"
    )
      return;
    this.applicationPending = true;
    this.applicationMessage = "";
    this.licenseError = "";
    try {
      await uploadApplicationLicense(this.connection, device.serial, app, file);
      this.licenseOpen = false;
      this.licenseFile = null;
      this.licenseAppName = "";
      this.applicationFailed = false;
      this.applicationMessage = "License change accepted.";
      this.invalidateDeviceViews(device.serial);
      await this.loadApplications(device.serial);
    } catch (error) {
      this.licenseFile = null;
      this.licenseAppName = "";
      this.licenseError = (error as Error).message;
      this.applicationFailed = true;
      this.applicationMessage = (error as Error).message;
      this.applications = null;
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
      if (!this.licenseOpen)
        void this.updateComplete.then(() =>
          this.renderRoot
            .querySelector<HTMLElement>(".license-trigger")
            ?.focus(),
        );
    }
  }

  private closeApplications(restore = true): void {
    if (this.applicationPending) return;
    ++this.operation;
    this.applicationsOpen = false;
    this.updateApp = null;
    this.expandedUpdates = false;
    this.updateConfirmation = null;
    this.updateRecovery = null;
    ++this.architectureRequest;
    ++this.applicationInfoRequest;
    this.applicationArchitecture = "";
    this.applicationSdks = "";
    this.licenseSelection = null;
    this.licenseOpen = false;
    this.licenseAppName = "";
    this.licenseFile = null;
    this.licenseError = "";
    this.licenseDragging = false;
    this.selectedApplication = null;
    this.applicationConfirmation = null;
    this.installationOpen = false;
    this.installationFile = null;
    this.installationError = "";
    this.installationDragging = false;
    this.applicationMessage = "";
    if (restore) {
      void this.updateComplete.then(() =>
        (
          this.renderRoot.querySelector<HTMLElement>(".application-trigger") ??
          this.renderRoot.querySelector<HTMLElement>(
            ".device-views axis-button.active",
          )
        )?.focus(),
      );
      if (this.selected && this.status === "connected")
        void this.showDeviceView(this.selected, this.deviceView);
    }
  }

  private async applyApplicationAction(
    device: Device,
    selection = this.applicationConfirmation,
  ): Promise<void> {
    if (
      !selection ||
      !this.applications?.includes(selection.app) ||
      this.applicationsStale ||
      this.applicationSupported !== true ||
      this.status !== "connected" ||
      this.selected !== device.serial ||
      this.applicationPending
    )
      return;
    this.applicationPending = true;
    this.applicationFailed = false;
    this.applicationMessage = `${{ start: "Starting", stop: "Stopping", restart: "Restarting", remove: "Uninstalling" }[selection.action]} ${selection.app.nice_name || selection.app.name}…`;
    try {
      await controlApplication(
        this.connection,
        device.serial,
        selection.app,
        selection.action,
      );
      this.applicationConfirmation = null;
      this.applicationFailed = false;
      this.applicationMessage =
        "Application action accepted; outcome not yet verified. Checking device applications…";
      this.invalidateDeviceViews(device.serial);
      const applications = await this.loadApplications(device.serial);
      if (applications) {
        const app = applications.find(
          (item) => item.name === selection.app.name,
        );
        const expected = selection.action === "stop" ? "Stopped" : "Running";
        const verified =
          selection.action === "remove"
            ? !app
            : app?.status === expected &&
              app.version === selection.app.version &&
              app.vendor === selection.app.vendor;
        this.applicationFailed = !verified;
        this.applicationMessage =
          selection.action === "remove" && verified
            ? `Uninstalled ${selection.app.nice_name || selection.app.name}.`
            : `${verified ? "Device reports" : "Action accepted, but the expected state was not observed:"} ${app ? `${app.nice_name || app.name} ${app.version || "unknown version"} — ${app.status || "Unknown"}.` : "The application is not reported installed."}`;
      }
    } catch (error) {
      this.applicationConfirmation = null;
      this.applicationFailed = true;
      this.applicationMessage = (error as Error).message;
      this.applicationsStale = true;
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
    }
  }

  private async applyApplicationUpdate(device: Device): Promise<void> {
    const selection = this.updateConfirmation;
    if (
      !selection ||
      !this.applications?.includes(selection.app) ||
      this.applicationsStale ||
      this.applicationSupported !== true ||
      this.applicationUpdatesLoading ||
      this.applicationUpdatesStale ||
      !!this.applicationUpdatesError ||
      !this.applicationUpdates.some(
        (update) =>
          update.name === selection.app.name &&
          update.version === selection.app.version &&
          update.status === selection.app.status &&
          update.candidates.includes(selection.candidate),
      ) ||
      this.applicationPending ||
      this.status !== "connected"
    )
      return;
    this.applicationPending = true;
    this.applicationMessage = "";
    try {
      await updateApplication(
        this.connection,
        device.serial,
        selection.app,
        selection.candidate,
      );
      this.updateConfirmation = null;
      this.updateApp = null;
      await this.verifyApplicationWrite(device, "Updated", selection.candidate);
    } catch (error) {
      this.updateConfirmation = null;
      this.applicationsStale = true;
      this.updateRecovery = {
        ...selection,
        message: (error as Error).message,
        eligible:
          error instanceof ApplicationWriteError && error.deviceCode === 27,
        status: this.status === "connected" ? "checking" : "unavailable",
        confirming: false,
        refreshError: "",
      };
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
    }
    if (this.updateRecovery) await this.refreshUpdateRecovery(device.serial);
  }

  private async refreshUpdateRecovery(serial: string): Promise<void> {
    if (!this.updateRecovery || this.status !== "connected") return;
    this.applicationsStale = true;
    const recovery = (this.updateRecovery = {
      ...this.updateRecovery,
      status: "checking",
      confirming: false,
      refreshError: "",
    });
    const operation = ++this.operation;
    this.applicationLoading = true;
    try {
      const applications = await fetchApplications(this.connection, serial);
      if (this.operation !== operation || this.updateRecovery !== recovery)
        return;
      const app = applications.find((item) => item.name === recovery.app.name);
      this.applications = applications;
      this.applicationsStale = false;
      this.updateRecovery = {
        ...recovery,
        status: !app
          ? "missing"
          : app.version === recovery.app.version &&
              app.status === recovery.app.status &&
              app.vendor === recovery.app.vendor
            ? "installed"
            : "changed",
      };
    } catch (error) {
      if (this.operation === operation && this.updateRecovery === recovery)
        this.updateRecovery = {
          ...recovery,
          status: "unavailable",
          refreshError: (error as Error).message,
        };
    } finally {
      if (this.operation === operation) this.applicationLoading = false;
    }
  }

  private async applyApplicationReplacement(device: Device): Promise<void> {
    const recovery = this.updateRecovery;
    if (
      !recovery ||
      !recovery.confirming ||
      !recovery.eligible ||
      !recovery.candidate.replacement ||
      !["installed", "missing"].includes(recovery.status) ||
      this.applicationPending ||
      this.status !== "connected" ||
      this.applicationsStale
    )
      return;
    this.applicationPending = true;
    try {
      await this.connection.replaceApplication(
        device.serial,
        recovery.app,
        recovery.candidate,
        recovery.status === "installed",
      );
      this.updateRecovery = null;
      this.updateApp = null;
      await this.verifyApplicationWrite(
        device,
        "Installed",
        recovery.candidate,
      );
    } catch (error) {
      this.updateRecovery = {
        ...recovery,
        message: (error as Error).message,
        status: this.status === "connected" ? "checking" : "unavailable",
        confirming: false,
        refreshError: "",
      };
      this.applicationsStale = true;
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
    }
    if (this.updateRecovery) await this.refreshUpdateRecovery(device.serial);
  }

  private closeUpdateDialog(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applicationPending) return;
    if (event?.type === "cancel" && this.updateConfirmation) {
      this.backToUpdateVersions();
      return;
    }
    if (
      this.updateRecovery &&
      !this.applicationsStale &&
      !this.applications?.some(
        (app) => app.name === this.updateRecovery?.app.name,
      )
    )
      this.selectedApplication = null;
    else if (this.updateRecovery && !this.applicationsStale)
      this.selectedApplication =
        this.applications?.find(
          (app) => app.name === this.updateRecovery?.app.name,
        ) ?? null;
    this.updateRecovery = null;
    this.updateApp = null;
    this.updateConfirmation = null;
    this.expandedUpdates = false;
  }

  private backToUpdateVersions(): void {
    const filename = this.updateConfirmation?.candidate.package.filename;
    this.updateConfirmation = null;
    void this.updateComplete.then(() =>
      Array.from(
        this.renderRoot.querySelectorAll<HTMLElement>(
          ".update-dialog axis-button[data-package-file]",
        ),
      )
        .find((row) => row.getAttribute("data-package-file") === filename)
        ?.focus(),
    );
  }

  private async loadInstallCandidates(serial: string): Promise<void> {
    this.installDetail = null;
    const request = ++this.installCandidatesRequest;
    this.installCandidatesLoading = true;
    this.installCandidates = null;
    this.installCandidatesError = "";
    this.installCandidate = null;
    try {
      const catalog = await this.connection.callWS("acap/catalog", {});
      if (catalog.error) throw new Error(catalog.error);
      const candidates =
        catalog.folder && catalog.packages.length
          ? await fetchAcapInstallCandidates(this.connection, serial)
          : [];
      if (
        request === this.installCandidatesRequest &&
        this.installationOpen &&
        this.selected === serial
      ) {
        this.installCandidates = [...candidates].sort((a, b) =>
          compareApplicationVersions(a.package.version, b.package.version),
        );
        if (catalog.errors.length)
          this.installCandidatesError =
            "Some packages could not be inspected. Check Server settings.";
      }
    } catch (error) {
      if (request === this.installCandidatesRequest && this.installationOpen)
        this.installCandidatesError = (error as Error).message;
    } finally {
      if (request === this.installCandidatesRequest)
        this.installCandidatesLoading = false;
    }
  }

  private openInstallation(serial: string): void {
    this.applicationMessage = "";
    this.installationError = "";
    this.installationOpen = true;
    this.installAppsExpanded = false;
    this.installExpandedApp = "";
    this.installCandidatesExpanded = false;
    void this.loadArchitecture(serial);
    void this.loadApplicationSdks(serial);
    void this.loadInstallCandidates(serial);
  }

  private closeInstallation(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applicationPending) return;
    this.installDetail = null;
    ++this.architectureRequest;
    ++this.applicationInfoRequest;
    this.installationOpen = false;
    this.installationFile = null;
    ++this.installCandidatesRequest;
    this.installCandidates = null;
    this.installCandidatesLoading = false;
    this.installCandidatesError = "";
    this.installCandidate = null;
    this.installationError = "";
    this.installationDragging = false;
    void this.updateComplete.then(() =>
      this.renderRoot
        .querySelector<HTMLElement>(".installation-trigger")
        ?.focus(),
    );
  }

  private selectInstallationFile(files: FileList | null): void {
    if (!files || files.length === 0 || this.applicationPending) return;
    this.installationFile = null;
    this.installCandidate = null;
    this.installationError = "";
    if (files.length !== 1) {
      this.installationError = "Choose one application package.";
      return;
    }
    const file = files[0];
    if (
      !file.name.toLowerCase().endsWith(".eap") ||
      file.size === 0 ||
      file.size > 1024 * 1024 * 1024
    ) {
      this.installationError =
        "Choose a non-empty .eap file up to 1024 MB (1 GiB).";
      return;
    }
    this.installationFile = file;
  }

  private async applyInstallation(device: Device): Promise<void> {
    const file = this.installationFile;
    const candidate = this.installCandidate;
    const before = this.applications ?? [];
    if (
      (!file && !candidate) ||
      this.applicationPending ||
      this.status !== "connected"
    )
      return;
    this.applicationPending = true;
    this.applicationMessage = "";
    this.installationError = "";
    try {
      if (candidate)
        await installCatalogApplication(
          this.connection,
          device.serial,
          candidate,
        );
      else if (file)
        await installApplication(this.connection, device.serial, file);
      this.installationOpen = false;
      this.installationFile = null;
      this.installCandidate = null;
      ++this.installCandidatesRequest;
      await this.verifyApplicationWrite(device, "Installed", candidate, before);
    } catch (error) {
      this.installationFile = null;
      this.installCandidate = null;
      this.applicationFailed = true;
      this.applicationMessage = (error as Error).message;
      this.installationError = (error as Error).message;
      this.applications = null;
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
      if (!this.installationOpen)
        void this.updateComplete.then(() =>
          this.renderRoot
            .querySelector<HTMLElement>(".installation-trigger")
            ?.focus(),
        );
    }
  }

  private applicationUrl(device: Device, app: Application): string | null {
    const path = app.configuration_page;
    if (!path || path.includes("\\") || !/^\/?local\//.test(path)) return null;
    try {
      const port = device.port ? `:${device.port}` : "";
      const origin = new URL(`${device.web_proto}://${device.host}${port}`);
      if (
        (origin.protocol !== "http:" && origin.protocol !== "https:") ||
        origin.username ||
        origin.password
      )
        return null;
      const url = new URL(path.startsWith("/") ? path : `/${path}`, origin);
      return url.origin === origin.origin && url.pathname.startsWith("/local/")
        ? url.href
        : null;
    } catch {
      return null;
    }
  }

  private renderApplications(device: Device, connected: boolean) {
    const cachedApplications = this.cachedApplicationSummaries.get(
      device.serial,
    );
    const cachedUpdates = this.cachedApplicationUpdates.get(device.serial);
    if (
      this.applicationSupported === false ||
      (this.applicationSupported === null &&
        this.applications === null &&
        this.applicationPolicy === null &&
        !this.cachedApplicationSummaries.has(device.serial))
    )
      return html`<axis-card>
        <h3>Installed applications</h3>
        ${
          this.applicationSupportError
            ? html`<p role="alert">${this.applicationSupportError}</p>`
            : this.applicationSupported === false
              ? html`<p>Applications are not supported by this device.</p>`
              : html`<p role="status">Checking application support…</p>`
        }
        ${
          this.applicationSupportError || this.applicationSupported === false
            ? html`<axis-button
                ?disabled=${!connected || this.applicationSupportPending !== null}
                @click=${() => this.openApplications(device.serial, true)}
                >Retry support check</axis-button
              >`
            : nothing
        }
      </axis-card>`;
    const controlsDisabled =
      !connected ||
      this.applicationsStale ||
      (this.applicationLoading && this.applications === null) ||
      this.applicationPending ||
      this.policyConfirmation !== null ||
      this.applicationConfirmation !== null ||
      this.updateApp !== null ||
      this.updateConfirmation !== null ||
      this.licenseSelection !== null ||
      this.installationOpen ||
      this.licenseOpen ||
      this.applicationSupported !== true;
    const result = this.applicationResult;
    const stopped =
      result &&
      this.applications?.find(
        (app) =>
          app.name === result.name &&
          app.version === result.version &&
          app.vendor === result.vendor &&
          app.status === "Stopped",
      );
    const applicationItems = this.applications
      ? sortByName(this.applications, (app) => app.nice_name || app.name).map(
          (app) => {
            const update = this.applicationUpdates.find(
              (item) =>
                item.name === app.name &&
                item.version === app.version &&
                item.status === app.status,
            );
            const upgrade = update?.candidates.find(
              (candidate) =>
                !candidate.downgrade && candidate.warnings.length === 0,
            );
            const incomplete = upgrade?.findings.some(
              (finding) => finding.kind === "not_checked",
            );
            const savedUpdate = cachedUpdates?.find(
              (item) =>
                item.name === app.name &&
                item.version === app.version &&
                item.status === app.status,
            );
            return html`
              <li>
                <axis-button
                  ?disabled=${controlsDisabled}
                  @click=${() => {
                    this.applicationMessage = "";
                    this.selectedApplication = app;
                  }}
                >
                  <span class="application-info">
                    <span>${app.nice_name || app.name}</span>
                    <span class="application-meta">
                      ${app.status || "Unknown"} — Version
                      ${app.version || "Unknown"} — Signature:
                      ${app.signature_status || "Unknown"}
                    </span>
                    ${
                      upgrade
                        ? html`<span
                            class="application-meta ${incomplete ? "update-warning" : "application-update"}"
                            >${incomplete ? "Update candidate" : "Update available"}:
                            ${upgrade.package.version}${incomplete ? " — verification incomplete" : ""}</span
                          >`
                        : savedUpdate?.candidate_versions.length
                          ? html`<span class="application-meta update-warning"
                              >Saved update candidates:
                              ${savedUpdate.candidate_versions.join(", ")} —
                              refresh to review</span
                            >`
                          : nothing
                    }
                  </span>
                </axis-button>
              </li>
            `;
          },
        )
      : sortByName(
          cachedApplications ?? [],
          (app) => app.nice_name || app.name,
        ).map((app) => {
          const update = cachedUpdates?.find(
            (item) =>
              item.name === app.name &&
              item.version === app.version &&
              item.status === app.status,
          );
          return html`
            <li>
              <axis-button disabled>
                <span class="application-info">
                  <span>${app.nice_name || app.name}</span>
                  <span class="application-meta">
                    ${app.status || "Unknown"} — Version
                    ${app.version || "Unknown"} — Signature:
                    ${app.signature_status || "Unknown"}
                  </span>
                  ${
                    update?.candidate_versions.length
                      ? html`<span class="application-meta update-warning"
                          >Saved update candidates:
                          ${update.candidate_versions.join(", ")} — refresh to
                          review</span
                        >`
                      : nothing
                  }
                </span>
              </axis-button>
            </li>
          `;
        });
    return html`
      <axis-card>
        ${
          this.applicationSupported !== true
            ? html`<p role=${this.applicationSupportError ? "alert" : "status"}>
                  ${this.applicationSupportError || "Application support must be checked before making changes."}
                </p>
                <axis-button
                  ?disabled=${!connected || this.applicationSupportPending !== null}
                  @click=${() => this.openApplications(device.serial, true)}
                  >Retry support check</axis-button
                >`
            : nothing
        }
        <div class="application-heading">
          <h3>Installed applications</h3>
          <div class="actions">
            <axis-button
              class="installation-trigger"
              variant="brand"
              ?disabled=${controlsDisabled}
              @click=${() => this.openInstallation(device.serial)}
              >Install application</axis-button
            >
            <axis-button
              class="license-trigger"
              ?disabled=${controlsDisabled || !this.applications?.length}
              @click=${() => {
                this.applicationMessage = "";
                this.licenseError = "";
                this.licenseOpen = true;
              }}
              >Manage licenses</axis-button
            >
          </div>
        </div>
        ${
          !this.applications &&
          this.cachedApplicationSummaries.has(device.serial)
            ? html`<p role="status">
                ${
                  cachedApplications?.length
                    ? "Saved application summary. Details and actions require a live refresh."
                    : "Saved summary reports no installed applications. Refresh to confirm current state."
                }
              </p>`
            : nothing
        }
        <div>
          <label class="policy-toggle">
            <input
              type="checkbox"
              role="switch"
              .checked=${this.applicationPolicy === true}
              ?disabled=${controlsDisabled || this.applicationPolicy === null || this.applicationPolicyStale}
              @change=${(event: Event) => {
                const input = event.currentTarget as HTMLInputElement;
                input.checked = this.applicationPolicy === true;
                this.policyConfirmation = this.applicationPolicy;
              }}
            />
            Allow unsigned applications (AllowUnsigned)
          </label>
          ${
            this.policyConfirmation !== null
              ? html`
                  <p>
                    ${this.policyConfirmation ? "Disallow unsigned applications on this device?" : "Allow unsigned applications on this device? This weakens application security."}
                  </p>
                  <div class="actions">
                    <axis-button
                      variant=${this.policyConfirmation ? "brand" : "danger"}
                      ?disabled=${!connected || this.applicationsStale || this.applicationPending || this.applicationPolicy === null || this.applicationPolicyStale}
                      @click=${() => this.applyPolicy(device)}
                      >Confirm policy change</axis-button
                    >
                    <axis-button
                      @click=${() => (this.policyConfirmation = null)}
                      >Cancel policy change</axis-button
                    >
                  </div>
                `
              : nothing
          }
          ${
            this.applicationPolicy === null || this.applicationPolicyStale
              ? html`<p role="status">
                    Policy:
                    ${this.applicationPolicyError || "Refresh required."}
                  </p>
                  <axis-button
                    ?disabled=${!connected || this.applicationSupported !== true || this.applicationPending || this.installationOpen || this.licenseOpen}
                    @click=${() => this.loadApplicationInfo(device.serial)}
                    >Refresh application information</axis-button
                  >`
              : nothing
          }
        </div>
        ${
          this.applicationMessage
            ? html`<p
                  role=${this.applicationFailed || this.applicationListError ? "alert" : "status"}
                >
                  ${this.applicationMessage}
                  ${this.applicationListError ? `Refresh failed: ${this.applicationListError}` : nothing}
                </p>
                ${
                  !this.applicationFailed && stopped
                    ? html`<axis-button
                        .busy=${this.applicationPending}
                        ?disabled=${controlsDisabled}
                        @click=${() => {
                          this.selectedApplication = stopped;
                          void this.applyApplicationAction(device, {
                            app: stopped,
                            action: "start",
                          });
                        }}
                        >Start ${stopped.nice_name || stopped.name}</axis-button
                      >`
                    : nothing
                }`
            : nothing
        }
        ${
          this.applicationsStale ||
          this.applicationListError ||
          (this.applicationFailed && this.applications !== null)
            ? html`${this.applicationListError && !this.applicationMessage ? html`<p role="alert">${this.applicationListError}</p>` : nothing}
                ${this.applicationsStale ? html`<p role="status">Application list may be out of date.</p>` : nothing}
                <axis-button
                  ?disabled=${!connected || this.applicationSupported !== true || this.applicationLoading || this.applicationPending || this.updateApp !== null}
                  @click=${() => this.loadApplications(device.serial)}
                  >Refresh applications</axis-button
                >`
            : nothing
        }
        ${this.applications?.length === 0 ? html`<p>No applications installed.</p>` : nothing}
        ${
          this.applicationUpdatesError || this.applicationUpdatesStale
            ? html`${
                  this.applicationUpdatesError
                    ? html`<p role="alert">
                        Update check failed: ${this.applicationUpdatesError}
                      </p>`
                    : html`<p role="status">
                        Update information may be out of date.
                      </p>`
                }
                <axis-button
                  ?disabled=${!connected || this.applicationSupported !== true || this.applicationUpdatesLoading || this.applicationPending}
                  @click=${() => this.loadAcapUpdates(device.serial)}
                  >Retry update check</axis-button
                >`
            : nothing
        }
        <axis-button-list
          .eventContext=${this}
          .label=${"Applications"}
          .items=${applicationItems}
        ></axis-button-list>
      </axis-card>
    `;
  }

  private closeApplicationDialog(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applicationPending) return;
    this.selectedApplication = null;
    this.applicationConfirmation = null;
  }

  private renderApplicationDialog(device: Device, connected: boolean) {
    const app = this.selectedApplication;
    const confirmation = this.applicationConfirmation;
    const update = this.applicationUpdates.find(
      (item) =>
        item.name === app?.name &&
        item.version === app.version &&
        item.status === app.status,
    );
    const controlsDisabled =
      !connected ||
      this.applicationsStale ||
      this.applicationSupported !== true ||
      (this.applicationLoading && this.applications === null) ||
      this.applicationPending ||
      this.updateApp !== null;
    const url = app ? this.applicationUrl(device, app) : null;
    const canOpenConfiguration = app?.status === "Running" && !controlsDisabled;
    return html`
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"application-dialog"}
        .heading=${app?.nice_name || app?.name || ""}
        .closeDisabled=${this.applicationPending}
        .covered=${this.updateApp !== null}
        @axis-close=${this.closeApplicationDialog}
        @axis-cancel=${(event: CustomEvent<Event>) => this.closeApplicationDialog(event.detail)}
        .content=${html`
          ${
            app
              ? html`
                  <span class="application-status" data-status=${app.status}
                    >${app.status}</span
                  >
                  ${this.applicationMessage ? html`<p role=${this.applicationFailed ? "alert" : "status"}>${this.applicationMessage}</p>` : nothing}
                  ${
                    this.applicationsStale
                      ? html`<p role="status">
                            Application details may be out of date.
                          </p>
                          <axis-button
                            ?disabled=${!connected || this.applicationLoading || this.applicationPending || this.updateApp !== null}
                            @click=${() => this.loadApplications(device.serial)}
                            >Refresh applications</axis-button
                          >`
                      : nothing
                  }
                  ${this.applicationSupportError ? html`<p role="alert">${this.applicationSupportError} Close this dialog to retry the support check.</p>` : this.applicationSupported === false ? html`<p role="alert">Applications are not supported by this device. Close this dialog to retry the support check.</p>` : nothing}
                  <dl>
                    <dt>Package</dt>
                    <dd>${app.name}</dd>
                    <dt>Version</dt>
                    <dd>${app.version || "Unknown"}</dd>
                    <dt>Vendor</dt>
                    <dd>${app.vendor || "Unknown"}</dd>
                    <dt>License</dt>
                    <dd>${app.license_status}</dd>
                    ${
                      app.bundled
                        ? html`<dt>Bundled</dt>
                            <dd>${app.bundled}</dd>`
                        : nothing
                    }
                    ${
                      app.signature_status
                        ? html`<dt>Signature</dt>
                            <dd>${app.signature_status}</dd>`
                        : nothing
                    }
                    ${
                      app.resources?.length
                        ? html`<dt>Resources</dt>
                            <dd>
                              ${app.resources.map((resource) => `${resource.name || "Unknown"}: ${resource.used || "Unknown"}`).join(", ")}
                            </dd>`
                        : nothing
                    }
                    ${
                      app.compatible_os_versions?.length
                        ? html`<dt>Compatible OS versions</dt>
                            <dd>
                              ${app.compatible_os_versions.map((range) => `${range.Min || "Any"} – ${range.Max || "Any"}`).join(", ")}
                            </dd>`
                        : nothing
                    }
                    ${
                      app.application_id
                        ? html`<dt>Application ID</dt>
                            <dd>${app.application_id}</dd>`
                        : nothing
                    }
                    ${
                      app.license_expiration_date
                        ? html`<dt>License expires</dt>
                            <dd>${app.license_expiration_date}</dd>`
                        : nothing
                    }
                  </dl>
                  ${
                    update
                      ? html`<axis-button
                          ?disabled=${controlsDisabled || this.applicationUpdatesLoading || this.applicationUpdatesStale || !!this.applicationUpdatesError}
                          @click=${() => {
                            this.applicationMessage = "";
                            this.updateApp = app;
                            this.expandedUpdates = false;
                          }}
                          >View versions
                          (${update.candidates.length})</axis-button
                        >`
                      : nothing
                  }
                  ${
                    confirmation?.app === app
                      ? html` <p>
                            ${
                              confirmation.action === "remove"
                                ? `Uninstall ${app.nice_name || app.name} and remove its data?`
                                : `${confirmation.action === "start" ? "Start" : confirmation.action === "restart" ? "Restart" : "Stop"} ${app.nice_name || app.name}?`
                            }
                          </p>
                          <div class="actions">
                            <axis-button
                              variant=${confirmation.action === "remove" ? "danger" : "brand"}
                              .busy=${this.applicationPending}
                              ?disabled=${controlsDisabled}
                              @click=${() => this.applyApplicationAction(device)}
                              >Confirm
                              ${confirmation.action === "remove" ? "uninstall" : confirmation.action}</axis-button
                            >
                            <axis-button
                              ?disabled=${this.applicationPending}
                              @click=${() => (this.applicationConfirmation = null)}
                              >Cancel</axis-button
                            >
                          </div>`
                      : html` <div class="actions">
                          ${
                            app.status === "Running" || app.status === "Stopped"
                              ? html`<axis-button
                                  .busy=${this.applicationPending}
                                  ?disabled=${controlsDisabled}
                                  @click=${() => {
                                    this.applicationMessage = "";
                                    void this.applyApplicationAction(device, {
                                      app,
                                      action:
                                        app.status === "Running"
                                          ? "stop"
                                          : "start",
                                    });
                                  }}
                                  >${app.status === "Running" ? "Stop" : "Start"}</axis-button
                                >`
                              : nothing
                          }
                          ${
                            app.status === "Running"
                              ? html`<axis-button
                                  ?disabled=${controlsDisabled}
                                  @click=${() => {
                                    this.applicationMessage = "";
                                    this.applicationConfirmation = {
                                      app,
                                      action: "restart",
                                    };
                                  }}
                                  >Restart</axis-button
                                >`
                              : nothing
                          }
                          ${
                            url
                              ? html`<axis-button
                                  href=${canOpenConfiguration ? url : nothing}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  ?disabled=${!canOpenConfiguration}
                                  >Open configuration</axis-button
                                >`
                              : app.configuration_page
                                ? html`<span
                                    >Configuration link unavailable</span
                                  >`
                                : nothing
                          }
                          <axis-button
                            variant="danger"
                            ?disabled=${controlsDisabled}
                            @click=${() => {
                              this.applicationMessage = "";
                              this.applicationConfirmation = {
                                app,
                                action: "remove",
                              };
                            }}
                            >Uninstall</axis-button
                          >
                        </div>`
                  }
                `
              : nothing
          }
        `}
      ></axis-dialog>
    `;
  }

  private renderAcapFindings(candidate: AcapCandidate) {
    const labels = {
      incompatible: "Incompatible",
      unknown: "Unknown",
      not_checked: "Not checked",
      review: "Review",
    };
    return candidate.findings.map(
      (finding) =>
        html`<p class=${finding.kind === "not_checked" ? "" : "update-warning"}>
          ${labels[finding.kind]}: ${finding.message}
        </p>`,
    );
  }

  private renderAcapCandidates(
    candidates: AcapCandidate[],
    expanded: boolean,
    disabled: boolean,
    mode: "update" | "install",
    select: (candidate: AcapCandidate) => void,
    toggle: () => void,
    selected?: AcapCandidate | null,
  ) {
    return html`
      <axis-button-list
        .eventContext=${this}
        .label=${"Package versions"}
        .items=${(expanded ? candidates : candidates.slice(0, 5)).map(
          (candidate) =>
            html`<li>
              <axis-button
                data-package-file=${candidate.package.filename}
                ?disabled=${disabled}
                .pressed=${mode === "install" ? candidate === selected : undefined}
                @click=${() => select(candidate)}
              >
                <span class="application-info">
                  <span>Version ${candidate.package.version || "Unknown"}</span>
                  <span class="application-meta"
                    >${candidate.package.vendor || "Unknown vendor"} —
                    Signature:
                    ${candidate.package.signature === "present_unverified" ? "present, not verified" : candidate.package.signature === "not_detected" ? "not detected" : "unknown"}</span
                  >
                  ${candidate === selected ? html`<span class="application-meta">Selected</span>` : nothing}
                  ${this.renderCandidateBadges(candidate, candidate === candidates[0])}
                </span>
              </axis-button>
            </li>`,
        )}
      ></axis-button-list>
      ${candidates.length > 5 ? html`<axis-button ?disabled=${disabled} .expanded=${expanded} @click=${toggle}>${expanded ? "Show fewer versions" : `Show ${candidates.length - 5} more ${candidates.length === 6 ? "version" : "versions"}`}</axis-button>` : nothing}
    `;
  }

  private closeInstallDetail(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.installDetail = null;
  }

  private renderCandidateBadges(candidate: AcapCandidate, newest = false) {
    const incompatible = candidate.findings.some(
      (finding) => finding.kind === "incompatible",
    );
    const unknown = candidate.findings.some(
      (finding) => finding.kind === "unknown",
    );
    return html`
      ${newest && isApplicationVersion(candidate.package.version) ? html`<span class="application-meta">Newest</span>` : nothing}
      ${candidate.downgrade ? html`<span class="application-meta update-warning">Downgrade</span>` : nothing}
      ${incompatible ? html`<span class="application-meta update-warning">Declared incompatibility</span>` : nothing}
      ${unknown ? html`<span class="application-meta update-warning">Verification incomplete</span>` : nothing}
      ${candidate.warnings.length && !incompatible && !unknown && !candidate.downgrade ? html`<span class="application-meta update-warning">Review needed</span>` : nothing}
    `;
  }

  private renderPackageDetails(candidate: AcapCandidate) {
    const packageFile = candidate.package;
    return html`
      <dl>
        <dt>Application</dt>
        <dd>${packageFile.friendly_name || packageFile.name || "Unknown"}</dd>
        <dt>Version</dt>
        <dd>${packageFile.version || "Unknown"}</dd>
        <dt>Source</dt>
        <dd>Server catalog</dd>
        <dt>Vendor</dt>
        <dd>${packageFile.vendor || "Unknown"}</dd>
        <dt>Signature</dt>
        <dd>
          ${packageFile.signature === "present_unverified" ? "Present, not verified" : packageFile.signature === "not_detected" ? "Not detected" : "Unknown"}
        </dd>
        <dt>Compatible AXIS OS</dt>
        <dd>
          ${packageFile.os_ranges?.length ? packageFile.os_ranges.map(([min, max]) => `${min || "?"}–${max || "?"}`).join(", ") : "Unknown"}
        </dd>
      </dl>
      ${this.renderAcapFindings(candidate)}
      <details>
        <summary>Technical details</summary>
        <dl>
          <dt>File</dt>
          <dd>${packageFile.filename}</dd>
          <dt>Vendor ID</dt>
          <dd>${packageFile.vendor_id || "Unknown"}</dd>
          <dt>Architecture</dt>
          <dd>${packageFile.architecture || "Unknown"}</dd>
          <dt>SDK</dt>
          <dd>${packageFile.sdk || "Unknown"}</dd>
          <dt>Size</dt>
          <dd>
            ${packageFile.size === undefined ? "Unknown" : `${packageFile.size} bytes`}
          </dd>
        </dl>
      </details>
    `;
  }

  private renderInstallDetail(connected: boolean) {
    const candidate = this.installDetail;
    const packageFile = candidate?.package;
    return html`<axis-dialog
      .eventContext=${this}
      class="package-detail"
      .dialogClass=${"package-dialog"}
      .heading=${`${packageFile?.friendly_name || packageFile?.name || "Package"} — ${packageFile?.version || "Unknown version"}`}
      @axis-close=${this.closeInstallDetail}
      @axis-cancel=${(event: CustomEvent<Event>) => this.closeInstallDetail(event.detail)}
      .content=${
        candidate && packageFile
          ? html`
              ${this.renderPackageDetails(candidate)}
              <axis-button
                variant="brand"
                ?disabled=${!connected || this.applicationPending || !this.installCandidates?.includes(candidate)}
                @click=${() => {
                  this.installCandidate = candidate;
                  this.installationFile = null;
                  this.installationError = "";
                  this.installDetail = null;
                  void this.updateComplete.then(() =>
                    this.renderRoot
                      .querySelector<HTMLElement>(".installation-selection")
                      ?.focus(),
                  );
                }}
                >Select package</axis-button
              >
            `
          : nothing
      }
    ></axis-dialog>`;
  }

  private renderUpdateDialog(device: Device, connected: boolean) {
    const app = this.updateApp;
    const selection = this.updateConfirmation;
    const recovery = this.updateRecovery;
    const update = this.applicationUpdates.find(
      (item) =>
        item.name === app?.name &&
        item.version === app.version &&
        item.status === app.status,
    );
    return html`
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"update-dialog"}
        .heading=${`Application versions: ${app?.nice_name || app?.name || ""}`}
        .closeDisabled=${this.applicationPending}
        @axis-close=${this.closeUpdateDialog}
        @axis-cancel=${(event: CustomEvent<Event>) => this.closeUpdateDialog(event.detail)}
        .content=${html`
          ${
            recovery
              ? html`
                  <p role="alert">${recovery.message}</p>
                  <p>
                    Package: ${recovery.candidate.package.filename}
                    (${recovery.candidate.package.version || "unknown version"})
                  </p>
                  ${
                    recovery.status === "checking"
                      ? html`<p role="status">
                          Checking installed applications…
                        </p>`
                      : recovery.status === "unavailable"
                        ? html`<p role="alert">
                              Could not check installed
                              applications${recovery.refreshError ? `: ${recovery.refreshError}` : "."}
                            </p>
                            <axis-button
                              ?disabled=${!connected || this.applicationPending}
                              @click=${() => this.refreshUpdateRecovery(device.serial)}
                              >Check applications</axis-button
                            >`
                        : recovery.status === "changed"
                          ? html`<p role="alert">
                              The application changed. Close this dialog and
                              review its current state before continuing.
                            </p>`
                          : recovery.status === "missing"
                            ? html`<p>
                                The application is no longer installed.
                              </p>`
                            : html`<p>The application is still installed.</p>`
                  }
                  ${
                    recovery.eligible &&
                    recovery.candidate.replacement &&
                    (recovery.status === "installed" ||
                      recovery.status === "missing")
                      ? recovery.confirming
                        ? html` <p>
                              ${recovery.status === "installed" ? `Remove ${recovery.app.nice_name || recovery.app.name} ${recovery.app.version || "unknown version"} and install ${recovery.candidate.package.version || "unknown version"}? Removal deletes the application's data and settings. The new installation may fail.` : `Install ${recovery.candidate.package.version || "unknown version"}? The device will make the final compatibility and signature checks.`}
                            </p>
                            ${this.renderAcapFindings({ ...recovery.candidate, ...recovery.candidate.replacement })}
                            <div class="actions">
                              <axis-button
                                variant=${recovery.status === "installed" ? "danger" : "brand"}
                                .busy=${this.applicationPending}
                                ?disabled=${!connected || this.applicationPending}
                                @click=${() => this.applyApplicationReplacement(device)}
                                >Confirm
                                ${recovery.status === "installed" ? "remove and install" : "install"}</axis-button
                              >
                              <axis-button
                                ?disabled=${this.applicationPending}
                                @click=${() => (this.updateRecovery = { ...recovery, confirming: false })}
                                >Cancel</axis-button
                              >
                            </div>`
                        : html` <p>
                              ${recovery.status === "installed" ? "The device rejected this upgrade because the vendor IDs differ. Removing the existing application allows you to try installing this package instead." : "You can install the reviewed package now that the application is absent."}
                            </p>
                            <axis-button
                              variant=${recovery.status === "installed" ? "danger" : "brand"}
                              ?disabled=${!connected || this.applicationPending}
                              @click=${() => (this.updateRecovery = { ...recovery, confirming: true })}
                              >${recovery.status === "installed" ? "Remove and install" : "Install"}</axis-button
                            >`
                      : nothing
                  }
                `
              : selection && app
                ? html`
                    ${this.renderPackageDetails(selection.candidate)}
                    <p>
                      Change ${app.nice_name || app.name} from
                      ${app.version || "unknown version"} to
                      ${selection.candidate.package.version || "unknown version"}
                      using ${selection.candidate.package.filename}? An
                      interrupted or failed upgrade can remove both versions.
                      Signature status:
                      ${selection.candidate.package.signature === "present_unverified" ? "present, not verified" : selection.candidate.package.signature === "not_detected" ? "not detected" : "unknown"}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${selection.candidate.warnings.length ? html`<p>Confirming acknowledges these findings; the device may still reject the package.</p>` : nothing}
                    <div class="actions">
                      <axis-button
                        variant="brand"
                        .busy=${this.applicationPending}
                        ?disabled=${!connected || this.applicationPending || this.applicationUpdatesLoading || this.applicationUpdatesStale || !!this.applicationUpdatesError}
                        @click=${() => this.applyApplicationUpdate(device)}
                        >Confirm
                        ${selection.candidate.downgrade ? "downgrade" : "update"}</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applicationPending}
                        @click=${() => this.backToUpdateVersions()}
                        >Back to versions</axis-button
                      >
                    </div>
                  `
                : update && app
                  ? this.renderAcapCandidates(
                      update.candidates,
                      this.expandedUpdates,
                      !connected ||
                        this.applicationPending ||
                        this.applicationUpdatesLoading ||
                        this.applicationUpdatesStale ||
                        !!this.applicationUpdatesError,
                      "update",
                      (candidate) =>
                        (this.updateConfirmation = { app, candidate }),
                      () => (this.expandedUpdates = !this.expandedUpdates),
                    )
                  : html`<p>
                      Versions are no longer available. Close and refresh the
                      application list.
                    </p>`
          }
        `}
      ></axis-dialog>
    `;
  }

  private renderInstallationDialog(device: Device, connected: boolean) {
    const groups = new Map<string, AcapCandidate[]>();
    for (const candidate of this.installCandidates ?? []) {
      const name = candidate.package.name;
      const group = groups.get(name);
      if (group) group.push(candidate);
      else groups.set(name, [candidate]);
    }
    const apps = sortByName(
      [...groups.entries()],
      ([, candidates]) =>
        candidates[0].package.friendly_name || candidates[0].package.name,
    );
    return html`
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"installation-dialog"}
        .heading=${"Install application"}
        .closeDisabled=${this.applicationPending}
        .covered=${Boolean(this.installDetail && this.installationOpen)}
        .preventDrops=${true}
        @axis-close=${this.closeInstallation}
        @axis-cancel=${(event: CustomEvent<Event>) => this.closeInstallation(event.detail)}
        .content=${html`
          <p>
            Choose a server package or upload an .eap file up to 1024 MB (1
            GiB). Administrator credentials are required.
          </p>
          <details>
            <summary>Device requirements</summary>
            <p>Hardware architecture: ${this.applicationArchitecture}</p>
            <p>Supported SDKs: ${this.applicationSdks}</p>
            <p>
              Unsigned applications:
              ${this.applicationPolicy === null ? this.applicationPolicyError : this.applicationPolicy ? "Allowed" : "Not allowed"}
            </p>
            <p>
              Signed packages may temporarily require approximately twice their
              size in available device RAM during installation.
            </p>
          </details>
          <h3>Available server packages</h3>
          ${this.installCandidatesLoading ? html`<p role="status">Checking server packages…</p>` : nothing}
          ${this.installCandidatesError ? html`<p class="error" role="alert">${this.installCandidatesError}</p>` : nothing}
          ${this.installCandidates?.length === 0 ? html`<p>No new applications found in the server catalog.</p>` : nothing}
          <axis-button-list
            .eventContext=${this}
            .label=${"Suggested applications"}
            .items=${(this.installAppsExpanded ? apps : apps.slice(0, 5)).map(
              ([name, candidates]) => {
                const candidate = candidates[0];
                const friendly = candidate.package.friendly_name || name;
                const label =
                  friendly === name ? name : `${friendly} (${name})`;
                return html`
                  <li>
                    <axis-button
                      ?disabled=${!connected || this.applicationPending}
                      .expanded=${this.installExpandedApp === name}
                      variant=${this.installExpandedApp === name ? "brand" : "neutral"}
                      @click=${() => {
                        this.installExpandedApp =
                          this.installExpandedApp === name ? "" : name;
                        this.installCandidatesExpanded = false;
                      }}
                    >
                      <span class="application-info">
                        <span>${label}</span>
                        <span class="application-meta">
                          ${candidate.package.vendor || "Unknown vendor"} —
                          Version ${candidate.package.version || "Unknown"} —
                          Signature:
                          ${candidate.package.signature === "present_unverified" ? "present, not verified" : candidate.package.signature === "not_detected" ? "not detected" : "unknown"}
                        </span>
                        <span class="application-meta">
                          ${candidates.length}
                          ${candidates.length === 1 ? "version" : "versions"}
                          available
                        </span>
                        ${this.renderCandidateBadges(candidate)}
                      </span>
                    </axis-button>
                    ${
                      this.installExpandedApp === name
                        ? html`<section
                            class="install-versions"
                            aria-label=${`Versions of ${label}`}
                          >
                            <p>Choose a version of ${friendly}</p>
                            ${this.renderAcapCandidates(
                              candidates,
                              this.installCandidatesExpanded,
                              !connected || this.applicationPending,
                              "install",
                              (candidate) => {
                                this.installDetail = candidate;
                              },
                              () =>
                                (this.installCandidatesExpanded =
                                  !this.installCandidatesExpanded),
                              this.installCandidate,
                            )}
                          </section>`
                        : nothing
                    }
                  </li>
                `;
              },
            )}
          ></axis-button-list>
          ${
            apps.length > 5
              ? html`
                  <div class="actions">
                    <axis-button
                      ?disabled=${!connected || this.applicationPending}
                      @click=${() => (this.installAppsExpanded = !this.installAppsExpanded)}
                      >${this.installAppsExpanded ? "Show fewer applications" : `Show ${apps.length - 5} more ${apps.length === 6 ? "application" : "applications"}`}</axis-button
                    >
                  </div>
                `
              : nothing
          }
          <h3>Choose a package file</h3>
          <div
            class="installation-drop"
            role="region"
            aria-label="Application package drop area"
            ?data-dragging=${this.installationDragging}
            @dragover=${(event: DragEvent) => {
              event.preventDefault();
              if (!connected || this.applicationPending) return;
              if (event.dataTransfer?.types.includes("Files")) {
                event.dataTransfer.dropEffect = "copy";
                this.installationDragging = true;
              }
            }}
            @dragleave=${(event: DragEvent) => {
              if (
                !(event.relatedTarget instanceof Node) ||
                !(event.currentTarget as HTMLElement).contains(
                  event.relatedTarget,
                )
              )
                this.installationDragging = false;
            }}
            @drop=${(event: DragEvent) => {
              event.preventDefault();
              this.installationDragging = false;
              if (!connected || this.applicationPending) return;
              if (!event.dataTransfer?.files.length) {
                this.installationFile = null;
                this.installCandidate = null;
                this.installationError = "Drop one application package.";
                return;
              }
              this.selectInstallationFile(event.dataTransfer.files);
            }}
          >
            <p>Drag and drop an application package here</p>
            <span>or</span>
            <axis-button
              class="choose-file"
              ?disabled=${!connected || this.applicationPending}
              .expanded=${this.installAppsExpanded}
              @click=${() =>
                this.renderRoot
                  .querySelector<HTMLInputElement>(".installation-file")
                  ?.click()}
              >Choose file</axis-button
            >
            <input
              class="installation-file"
              type="file"
              accept=".eap"
              hidden
              ?disabled=${!connected || this.applicationPending}
              @change=${(event: Event) => {
                const input = event.target as HTMLInputElement;
                this.selectInstallationFile(input.files);
                input.value = "";
              }}
            />
          </div>
          <section
            class="installation-selection"
            aria-label="Selected application"
            tabindex="-1"
          >
            <h3>Selected application</h3>
            ${
              this.installCandidate || this.installationFile
                ? html`
                    <p>New applications are not started automatically.</p>
                    ${this.installationFile ? html`<p>A matching application may be upgraded or downgraded. If an upgrade fails or is interrupted, both versions may be removed. A running application restarts after an upgrade.</p>` : nothing}
                  `
                : nothing
            }
            <p role="status">
              ${
                this.installCandidate
                  ? html`<strong>Selected server package:</strong>
                      ${this.installCandidate.package.friendly_name || this.installCandidate.package.name},
                      ${this.installCandidate.package.version || "unknown version"}
                      (${this.installCandidate.package.filename})`
                  : this.installationFile
                    ? html`<strong>Selected:</strong>
                        ${this.installationFile.name}`
                    : "No application package selected."
              }
            </p>
            ${
              this.installCandidate || this.installationFile
                ? html`
                    <p>
                      Source:
                      ${this.installCandidate ? "Server catalog" : "Uploaded file"}
                    </p>
                    ${this.installationFile ? html`<p>Package metadata and compatibility have not been checked locally. The device validates the uploaded package.</p>` : nothing}
                    <axis-button
                      ?disabled=${!connected || this.applicationPending}
                      @click=${() => {
                        const filename =
                          this.installCandidate?.package.filename;
                        this.installCandidate = null;
                        this.installationFile = null;
                        this.installationError = "";
                        void this.updateComplete.then(() => {
                          const row = Array.from(
                            this.renderRoot.querySelectorAll<HTMLElement>(
                              ".installation-dialog axis-button[data-package-file]",
                            ),
                          ).find(
                            (item) =>
                              item.getAttribute("data-package-file") ===
                              filename,
                          );
                          (
                            row ??
                            this.renderRoot.querySelector<HTMLElement>(
                              ".installation-dialog .choose-file",
                            )
                          )?.focus();
                        });
                      }}
                      >Change selection</axis-button
                    >
                  `
                : nothing
            }
            ${
              this.installCandidate
                ? html`
                    <p>
                      Signature:
                      ${this.installCandidate.package.signature === "present_unverified" ? "present, not verified" : this.installCandidate.package.signature === "not_detected" ? "not detected" : "unknown"}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${this.renderAcapFindings(this.installCandidate)}
                    ${this.installCandidate.warnings.length ? html`<p>Confirming acknowledges these findings; the device may still reject the package.</p>` : nothing}
                  `
                : nothing
            }
          </section>
          ${
            this.installationError
              ? html`<p class="error" role="alert">
                  ${this.installationError}
                </p>`
              : nothing
          }
          ${
            this.applicationPending
              ? html`<p role="status">Uploading and installing application…</p>`
              : nothing
          }
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applicationPending}
              ?disabled=${!connected || this.applicationPending || (this.installationFile === null && this.installCandidate === null)}
              @click=${() => this.applyInstallation(device)}
              >Confirm installation</axis-button
            >
            <axis-button
              ?disabled=${this.applicationPending}
              @click=${this.closeInstallation}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `;
  }

  private renderLicenseDialog(device: Device, connected: boolean) {
    const app = this.applications?.find(
      (item) => item.name === this.licenseAppName,
    );
    return html`
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"license-dialog"}
        .heading=${"Manage licenses"}
        .closeDisabled=${this.applicationPending}
        .preventDrops=${true}
        @axis-close=${this.closeLicense}
        @axis-cancel=${(event: CustomEvent<Event>) => this.closeLicense(event.detail)}
        .content=${html`
          <p>
            Choose an application and a license file up to 1 MiB. Administrator
            credentials are required. Uploading a license may replace an
            existing key.
          </p>
          <label>
            Application
            <select
              aria-label="Application"
              .value=${this.licenseAppName}
              ?disabled=${!connected || this.applicationPending}
              @change=${(event: Event) => {
                this.licenseAppName = (
                  event.currentTarget as HTMLSelectElement
                ).value;
                this.licenseSelection = null;
              }}
            >
              <option value="">Select an application</option>
              ${this.applications?.map((app) => html`<option value=${app.name}>${app.nice_name || app.name} (${app.name})</option>`)}
            </select>
          </label>
          ${app ? html`<p>License status: ${app.license_status}</p>` : nothing}
          ${
            app &&
            (app.license_status === "Valid" || app.license_status === "Invalid")
              ? this.licenseSelection === app
                ? html`<p>
                      Remove the license for ${app.nice_name || app.name}?
                    </p>
                    <div class="actions">
                      <axis-button
                        variant="danger"
                        .busy=${this.applicationPending}
                        ?disabled=${!connected || this.applicationPending}
                        @click=${() => this.applyLicense(device)}
                        >Confirm license removal</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applicationPending}
                        @click=${() => (this.licenseSelection = null)}
                        >Cancel removal</axis-button
                      >
                    </div>`
                : html`<axis-button
                    variant="danger"
                    ?disabled=${!connected || this.applicationPending}
                    @click=${() => (this.licenseSelection = app)}
                    >Remove license</axis-button
                  >`
              : nothing
          }
          <div
            class="installation-drop"
            role="region"
            aria-label="License file drop area"
            ?data-dragging=${this.licenseDragging}
            @dragover=${(event: DragEvent) => {
              event.preventDefault();
              if (
                !connected ||
                this.applicationPending ||
                this.licenseSelection
              )
                return;
              if (event.dataTransfer?.types.includes("Files")) {
                event.dataTransfer.dropEffect = "copy";
                this.licenseDragging = true;
              }
            }}
            @dragleave=${(event: DragEvent) => {
              if (
                !(event.relatedTarget instanceof Node) ||
                !(event.currentTarget as HTMLElement).contains(
                  event.relatedTarget,
                )
              )
                this.licenseDragging = false;
            }}
            @drop=${(event: DragEvent) => {
              event.preventDefault();
              this.licenseDragging = false;
              if (
                !connected ||
                this.applicationPending ||
                this.licenseSelection
              )
                return;
              if (!event.dataTransfer?.files.length) {
                this.licenseFile = null;
                this.licenseError = "Drop one license file.";
                return;
              }
              this.selectLicenseFile(event.dataTransfer.files);
            }}
          >
            <p>Drag and drop a license file here</p>
            <span>or</span>
            <axis-button
              ?disabled=${!connected || this.applicationPending || this.licenseSelection !== null}
              @click=${() => this.renderRoot.querySelector<HTMLInputElement>(".license-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="license-file"
              type="file"
              accept=".xml"
              hidden
              ?disabled=${!connected || this.applicationPending || this.licenseSelection !== null}
              @change=${(event: Event) => {
                const input = event.target as HTMLInputElement;
                this.selectLicenseFile(input.files);
                input.value = "";
              }}
            />
            ${this.licenseFile ? html`<p>Selected: ${this.licenseFile.name}</p>` : nothing}
          </div>
          ${this.licenseError ? html`<p class="error" role="alert">${this.licenseError}</p>` : nothing}
          ${this.applicationPending ? html`<p role="status">${this.licenseSelection ? "Removing license…" : "Uploading license file…"}</p>` : nothing}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applicationPending}
              ?disabled=${!connected || this.applicationPending || this.licenseSelection !== null || !this.licenseAppName || this.licenseFile === null}
              @click=${() => this.uploadLicense(device)}
              >Confirm license upload</axis-button
            >
            <axis-button
              ?disabled=${this.applicationPending}
              @click=${this.closeLicense}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `;
  }

  private async restart(device: Device): Promise<void> {
    if (this.restartPending || !this.restartConfirming) return;
    this.restartPending = true;
    this.restartMessage = "";
    ++this.operation;
    this.loading = null;
    try {
      await restartDevice(this.connection, device.serial);
      this.restartMessage = "Restart requested.";
      this.restartFailed = false;
    } catch (error) {
      this.restartMessage = (error as Error).message;
      this.restartFailed = true;
    } finally {
      this.invalidateDeviceViews(device.serial);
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
      const error = this.healthStatuses.get(device.serial)?.error;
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
          .health=${this.viewData.health ?? null}
          .loading=${this.loading === "view"}
        ></axis-device-health>
      `;
    }
    const { apis, interfaces } = this.viewData;
    return html`
      <axis-card>
        <h3>${this.deviceView}</h3>
        ${
          this.deviceView === "APIs" &&
          this.apiStatuses.get(device.serial)?.error
            ? html`<p class="error" role="alert">
                  ${this.apiStatuses.get(device.serial)?.error}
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
          this.interfaceStatuses.get(device.serial)?.error
            ? html`<p class="error" role="alert">
                  ${this.interfaceStatuses.get(device.serial)?.error}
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
                        .busy=${this.pendingDeviceReads.has(this.interfaceResultKey(device.serial, item.name))}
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
                                    .refreshedAt=${this.interfaceResultStatuses.get(this.interfaceResultKey(device.serial, item.name))?.refreshedAt ?? null}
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
        this.invalidateDeviceViews(target.serial);
        this.applicationStatuses.delete(target.serial);
        this.applicationContextSerial = "";
        this.resetApplicationSupport();
        this.selectedInterface = null;
        void this.showDeviceView(
          target.serial,
          this.applicationsOpen ? "Applications" : this.deviceView,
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

  private async openServerSettings(): Promise<void> {
    this.serverSettingsOpen = true;
    this.serverSettingsGroup = null;
    this.closeFolderBrowser();
    this.serverSettings = null;
    this.acapCatalog = null;
    this.acapCatalogError = "";
    this.serverError = "";
    this.cacheClearConfirming = false;
    this.cacheClearSucceeded = false;
    this.serverPending = true;
    try {
      const settings = await this.connection.callWS("server/settings", {});
      if (!this.serverSettingsOpen) return;
      this.serverSettings = settings;
      this.acapFolder = settings.acap_folder ?? "";
      this.serverAutomatic = settings.selected === null;
      this.serverSelection =
        settings.selected ??
        settings.interfaces
          .filter((item) => item.up && item.addresses.length)
          .map((item) => item.name);
      if (settings.acap_folder) void this.loadAcapCatalog();
    } catch (error) {
      if (this.serverSettingsOpen) this.serverError = (error as Error).message;
    } finally {
      this.serverPending = false;
    }
  }

  private openServerSettingsGroup(
    group: NonNullable<AxisApp["serverSettingsGroup"]>,
  ): void {
    if (!this.serverSettings || this.serverPending) return;
    this.serverSettingsGroup = group;
    this.serverError = "";
    this.cacheClearConfirming = false;
    this.cacheClearSucceeded = false;
    this.acapFolder = this.serverSettings.acap_folder ?? "";
    this.serverAutomatic = this.serverSettings.selected === null;
    this.serverSelection =
      this.serverSettings.selected ??
      this.serverSettings.interfaces
        .filter((item) => item.up && item.addresses.length)
        .map((item) => item.name);
  }

  private closeServerSettingsGroup(): void {
    if (this.serverPending) return;
    const group = this.serverSettingsGroup;
    this.serverSettingsGroup = null;
    this.serverError = "";
    this.closeFolderBrowser();
    void this.updateComplete.then(() =>
      [
        ...this.renderRoot.querySelectorAll<HTMLElement>(
          ".server-setting-trigger",
        ),
      ]
        .find((button) => button.textContent?.trim() === group)
        ?.focus(),
    );
  }

  private closeFolderBrowser(): void {
    ++this.folderBrowserRequest;
    this.folderBrowserOpen = false;
    this.folderBrowser = null;
    this.folderBrowserPending = false;
    this.folderBrowserError = "";
  }

  private async browseFolders(path: string | null): Promise<void> {
    const request = ++this.folderBrowserRequest;
    this.folderBrowserOpen = true;
    this.folderBrowserPending = true;
    this.folderBrowserError = "";
    try {
      const result = await this.connection.callWS("server/browse-folders", {
        path,
      });
      if (request === this.folderBrowserRequest && this.serverSettingsOpen)
        this.folderBrowser = result;
    } catch (error) {
      if (request === this.folderBrowserRequest && this.serverSettingsOpen)
        this.folderBrowserError = (error as Error).message;
    } finally {
      if (request === this.folderBrowserRequest)
        this.folderBrowserPending = false;
    }
  }

  private async loadAcapCatalog(rescan = false): Promise<void> {
    this.acapCatalogError = "";
    try {
      const catalog = await this.connection.callWS(
        rescan ? "acap/scan" : "acap/catalog",
        {},
      );
      if (this.serverSettingsOpen) {
        this.acapCatalog = catalog;
        this.acapCatalogError = catalog.error;
      }
    } catch (error) {
      if (this.serverSettingsOpen)
        this.acapCatalogError = (error as Error).message;
    }
  }

  private async saveServerSettings(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const group = this.serverSettingsGroup;
    const settings = this.serverSettings;
    if (
      this.serverPending ||
      this.folderBrowserOpen ||
      !settings ||
      (group !== "Discovery network interfaces" && group !== "ACAP packages")
    )
      return;
    if (
      group === "Discovery network interfaces" &&
      !this.serverAutomatic &&
      !this.serverSelection.length
    ) {
      this.serverError =
        "Select at least one interface, or use automatic discovery.";
      return;
    }
    this.serverPending = true;
    this.serverError = "";
    try {
      this.serverSettings = await this.connection.callWS("server/configure", {
        interfaces:
          group === "Discovery network interfaces"
            ? this.serverAutomatic
              ? null
              : this.serverSelection
            : settings.selected,
        ...(group === "ACAP packages"
          ? { acap_folder: this.acapFolder.trim() || null }
          : {}),
      });
      this.serverPending = false;
      this.closeServerSettingsGroup();
      if (group === "ACAP packages") void this.loadAcapCatalog();
    } catch (error) {
      if (this.serverSettingsOpen) this.serverError = (error as Error).message;
    } finally {
      this.serverPending = false;
    }
  }

  private async clearCachedData(): Promise<void> {
    if (!this.cacheClearConfirming || this.serverPending) return;
    this.serverPending = true;
    this.serverError = "";
    this.cacheClearSucceeded = false;
    try {
      await this.connection.callWS("server/cache-clear", { confirmed: true });
      this.cacheClearConfirming = false;
      this.cacheClearSucceeded = true;
      this.broadcastCacheMessage({ type: "cache-cleared" });
    } catch (error) {
      if (this.serverSettingsOpen) this.serverError = (error as Error).message;
    } finally {
      this.serverPending = false;
    }
  }

  private renderServerSettings() {
    return html`
      ${this.serverError && !this.serverSettingsGroup ? html`<p role="alert">${this.serverError}</p>` : nothing}
      ${this.serverPending && !this.serverSettings ? html`<p role="status">Loading server settings…</p>` : nothing}
      <axis-button-list
        .eventContext=${this}
        .label=${"Server settings"}
        .items=${sortByName(
          [
            "Discovery network interfaces",
            "ACAP packages",
            "Saved device-view data",
          ] as const,
          (group) => group,
        ).map(
          (group) => html`
            <li>
              <axis-button
                class="server-setting-trigger"
                ?disabled=${!this.serverSettings || this.serverPending}
                @click=${() => this.openServerSettingsGroup(group)}
                >${group}</axis-button
              >
            </li>
          `,
        )}
      ></axis-button-list>
    `;
  }

  private renderServerSettingsGroup() {
    const settings = this.serverSettings;
    return html`
      <axis-card>
        ${this.serverError ? html`<p class="error" role="alert">${this.serverError}</p>` : nothing}
        ${
          settings
            ? html`
                <form @submit=${this.saveServerSettings}>
                  ${
                    this.serverSettingsGroup === "Discovery network interfaces"
                      ? html`
                          <p>Changes apply to the next web discovery scan.</p>
                          <fieldset
                            class="server-interfaces"
                            ?disabled=${this.serverPending}
                          >
                            <label>
                              <input
                                type="radio"
                                name="mode"
                                .checked=${this.serverAutomatic}
                                @change=${() => (this.serverAutomatic = true)}
                              />
                              Use all interfaces automatically
                            </label>
                            <label>
                              <input
                                type="radio"
                                name="mode"
                                .checked=${!this.serverAutomatic}
                                @change=${() => (this.serverAutomatic = false)}
                              />
                              Use selected interfaces
                            </label>
                            ${settings.interfaces.map(
                              (item) => html`
                                <label>
                                  <input
                                    type="checkbox"
                                    .checked=${this.serverSelection.includes(item.name)}
                                    ?disabled=${this.serverAutomatic}
                                    @change=${(event: Event) => {
                                      const checked = (
                                        event.target as HTMLInputElement
                                      ).checked;
                                      this.serverSelection = checked
                                        ? [...this.serverSelection, item.name]
                                        : this.serverSelection.filter(
                                            (name) => name !== item.name,
                                          );
                                    }}
                                  />
                                  <span>
                                    ${item.label}${item.label !== item.name ? ` (${item.name})` : ""}
                                    <span class="server-interface-detail">
                                      —
                                      ${
                                        item.up === false
                                          ? "Down"
                                          : item.up === null
                                            ? "Unavailable"
                                            : item.addresses.join(", ") ||
                                              "No IPv4 address"
                                      }
                                    </span>
                                  </span>
                                </label>
                              `,
                            )}
                          </fieldset>
                        `
                      : nothing
                  }
                  ${
                    this.serverSettingsGroup === "ACAP packages"
                      ? html`
                          <h3>ACAP package folder</h3>
                          <p>
                            Browse or enter an absolute folder path on the
                            server. Packages are scanned automatically; updates
                            always require confirmation.
                          </p>
                          <label>
                            Server folder
                            <input
                              type="text"
                              .value=${this.acapFolder}
                              ?disabled=${this.serverPending}
                              @input=${(event: Event) => {
                                this.acapFolder = (
                                  event.currentTarget as HTMLInputElement
                                ).value;
                              }}
                            />
                          </label>
                          <axis-button
                            type="button"
                            ?disabled=${this.serverPending || this.folderBrowserOpen}
                            @click=${() => this.browseFolders(this.acapFolder.trim() || null)}
                            >Browse folders</axis-button
                          >
                          ${
                            this.folderBrowserOpen
                              ? html`
                                  <section
                                    class="folder-browser"
                                    aria-label="Browse server folders"
                                  >
                                    <h4>Browse server folders</h4>
                                    ${this.folderBrowser ? html`<p>Current folder: ${this.folderBrowser.path}</p>` : nothing}
                                    ${this.folderBrowserPending ? html`<p role="status">Loading folders…</p>` : nothing}
                                    ${this.folderBrowserError ? html`<p class="error" role="alert">${this.folderBrowserError}</p>` : nothing}
                                    <div class="actions">
                                      <axis-button
                                        type="button"
                                        ?disabled=${this.folderBrowserPending}
                                        @click=${() => this.browseFolders(null)}
                                        >Home</axis-button
                                      >
                                      <axis-button
                                        type="button"
                                        ?disabled=${this.folderBrowserPending || !this.folderBrowser?.parent}
                                        @click=${() => this.folderBrowser?.parent && this.browseFolders(this.folderBrowser.parent)}
                                        >Parent folder</axis-button
                                      >
                                    </div>
                                    <div class="folder-list">
                                      ${sortByName(
                                        this.folderBrowser?.directories ?? [],
                                        (directory) => directory.name,
                                      ).map(
                                        (directory) => html`
                                          <axis-button
                                            type="button"
                                            ?disabled=${this.folderBrowserPending}
                                            @click=${() => this.browseFolders(directory.path)}
                                            >Open ${directory.name}</axis-button
                                          >
                                        `,
                                      )}
                                    </div>
                                    ${this.folderBrowser && !this.folderBrowserPending && !this.folderBrowser.directories.length ? html`<p>No subfolders.</p>` : nothing}
                                    <div class="actions">
                                      <axis-button
                                        type="button"
                                        variant="brand"
                                        ?disabled=${this.folderBrowserPending || !this.folderBrowser}
                                        @click=${() => {
                                          if (this.folderBrowser)
                                            this.acapFolder =
                                              this.folderBrowser.path;
                                          this.closeFolderBrowser();
                                        }}
                                        >Select this folder</axis-button
                                      >
                                      <axis-button
                                        type="button"
                                        @click=${this.closeFolderBrowser}
                                        >Cancel browsing</axis-button
                                      >
                                    </div>
                                  </section>
                                `
                              : nothing
                          }
                          ${
                            settings.acap_folder
                              ? html`
                                  <p>Catalog for ${settings.acap_folder}</p>
                                  <axis-button
                                    type="button"
                                    ?disabled=${this.serverPending}
                                    @click=${() => this.loadAcapCatalog(true)}
                                    >Scan ACAP folder</axis-button
                                  >
                                  ${this.acapCatalogError ? html`<p role="alert">${this.acapCatalogError}</p>` : nothing}
                                  ${this.acapCatalog?.errors.map((error) => html`<p role="alert">${error.filename}: ${error.message}</p>`)}
                                  ${
                                    this.acapCatalog
                                      ? html`<p>
                                            ${this.acapCatalog.packages.length}
                                            packages found.
                                          </p>
                                          ${this.acapCatalog.packages.map(
                                            (item) =>
                                              html`<p>
                                                ${item.friendly_name || item.name || item.filename}
                                                (${item.name || "Unknown"}),
                                                version
                                                ${item.version || "Unknown"},
                                                architecture
                                                ${item.architecture || "Unknown"},
                                                vendor
                                                ${item.vendor || "Unknown"},
                                                vendor ID
                                                ${item.vendor_id || "Unknown"},
                                                SDK ${item.sdk || "Unknown"},
                                                size ${item.size} bytes, AXIS OS
                                                ${item.os_ranges.length ? item.os_ranges.map(([min, max]) => `${min || "?"}–${max || "?"}`).join(", ") : "Unknown"},
                                                signature
                                                ${item.signature === "present_unverified" ? "present, not verified" : item.signature === "not_detected" ? "not detected" : "unknown"}.
                                                The device must verify the
                                                signature, vendor ID, and other
                                                installation requirements.
                                              </p>`,
                                          )}`
                                      : nothing
                                  }
                                `
                              : nothing
                          }
                        `
                      : nothing
                  }
                  ${
                    this.serverSettingsGroup === "Saved device-view data"
                      ? html`
                          <p>
                            Clear persisted view data for all devices. This does
                            not remove saved devices, credentials, or ACAP
                            package files. Views already open may keep their
                            in-memory content.
                          </p>
                          ${
                            this.cacheClearSucceeded
                              ? html`<p role="status">
                                  Saved device-view data has been cleared.
                                </p>`
                              : nothing
                          }
                          ${
                            this.cacheClearConfirming
                              ? html`
                                  <p role="status">
                                    Clear all saved device-view data? This
                                    cannot be undone.
                                  </p>
                                  <div class="actions">
                                    <axis-button
                                      type="button"
                                      variant="danger"
                                      .busy=${this.serverPending}
                                      ?disabled=${this.serverPending}
                                      @click=${this.clearCachedData}
                                      >Confirm clear cached data</axis-button
                                    >
                                    <axis-button
                                      type="button"
                                      ?disabled=${this.serverPending}
                                      @click=${() => (this.cacheClearConfirming = false)}
                                      >Keep cached data</axis-button
                                    >
                                  </div>
                                `
                              : html`
                                  <axis-button
                                    type="button"
                                    variant="danger"
                                    ?disabled=${this.serverPending}
                                    @click=${() => {
                                      this.cacheClearSucceeded = false;
                                      this.serverError = "";
                                      this.cacheClearConfirming = true;
                                    }}
                                    >Clear cached data</axis-button
                                  >
                                `
                          }
                        `
                      : nothing
                  }
                  <div class="actions">
                    ${
                      this.serverSettingsGroup !== "Saved device-view data"
                        ? html`
                            <axis-button
                              type="submit"
                              variant="brand"
                              .busy=${this.serverPending}
                              ?disabled=${this.serverPending || this.folderBrowserOpen}
                              >Save settings</axis-button
                            >
                          `
                        : nothing
                    }
                    <axis-button
                      type="button"
                      ?disabled=${this.serverPending}
                      @click=${this.closeServerSettingsGroup}
                      >${this.serverSettingsGroup === "Saved device-view data" ? "Done" : "Cancel"}</axis-button
                    >
                  </div>
                </form>
              `
            : nothing
        }
      </axis-card>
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
    const view = this.applicationsOpen ? "Applications" : this.deviceView;
    const cacheKey = this.cacheWarningKey(serial, "cache");
    const viewKey = this.cacheWarningKey(serial, view);
    const warnings = [
      ...[...this.cacheWarnings.entries()]
        .filter(
          ([key]) =>
            key === cacheKey ||
            key === viewKey ||
            key.startsWith(`${viewKey}:`),
        )
        .map(([, warning]) => warning),
    ];
    if (!warnings.length) return nothing;
    return warnings.map(
      (warning) => html`<p class="cache-warning" role="status">${warning}</p>`,
    );
  }

  private viewStatuses(view: StatusView): Map<string, ViewRefresh> {
    if (view === "Health") return this.healthStatuses;
    if (view === "APIs") return this.apiStatuses;
    return this.interfaceStatuses;
  }

  private interfaceResultStatus(name: string): ViewStatus {
    const key = this.interfaceResultKey(this.selected, name);
    if (this.pendingDeviceReads.has(key)) return "fetching";
    if (!this.deviceViewData(this.selected).interfaceResults?.has(name))
      return "unavailable";
    const refresh = this.interfaceResultStatuses.get(key);
    return refresh && !refresh.stale ? "fresh" : "cached";
  }

  private viewStatus(view: StatusView, serial: string): ViewStatus {
    if (this.pendingDeviceReads.has(this.deviceViewKey(serial, view)))
      return "fetching";
    const data = this.deviceViewData(serial);
    const value =
      view === "Health"
        ? data.health
        : view === "APIs"
          ? data.apis
          : data.interfaces;
    if (!value) return "unavailable";
    const refresh = this.viewStatuses(view).get(serial);
    return refresh && !refresh.stale ? "fresh" : "cached";
  }

  protected render() {
    const device = this.devices.find((item) => item.serial === this.selected);
    const connected = this.status === "connected";
    const status = CONNECTION_LABELS[this.status];
    const hasView =
      this.serverSettingsOpen ||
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
            @click=${this.openServerSettings}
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
        .heading=${this.serverSettingsOpen ? "Server settings" : this.registration ? this.registration.name.trim() || this.registration.host : device ? deviceName(device) : "Device details"}
        .covered=${Boolean((this.interfaceDetailsOpen && this.selectedInterface) || this.serverSettingsGroup || this.installationOpen || this.selectedApplication || this.updateApp || this.licenseOpen)}
        .closeDisabled=${this.saving || this.settingsPending || this.serverPending || this.restartPending || this.applicationPending}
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
          if (this.applicationsOpen) {
            event.preventDefault();
            this.closeApplications();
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
                ?disabled=${!connected || this.settingsPending || this.restartPending || this.applicationPending}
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
                      class=${!this.settings && (view === "Applications" ? this.applicationsOpen : !this.applicationsOpen && this.deviceView === view) ? "active" : ""}
                      variant="neutral"
                      .pressed=${!this.settings && (view === "Applications" ? this.applicationsOpen : !this.applicationsOpen && this.deviceView === view)}
                      .busy=${view === "Applications" ? this.applicationStatus(device.serial) === "fetching" : this.pendingDeviceReads.has(this.deviceViewKey(device.serial, view))}
                      ?disabled=${!connected || this.settingsPending || this.restartPending || this.applicationPending}
                      @click=${() => {
                        const refresh =
                          !this.settings &&
                          (view === "Applications"
                            ? this.applicationsOpen
                            : !this.applicationsOpen &&
                              this.deviceView === view);
                        this.settings = null;
                        this.connectionTest = null;
                        this.restartConfirming = false;
                        void this.showDeviceView(device.serial, view, refresh);
                      }}
                      >${html`<span class="view-label"
                        >${view}<axis-view-status
                          aria-hidden="true"
                          .state=${view === "Applications" ? this.applicationStatus(device.serial) : this.viewStatus(view, device.serial)}
                          .refreshedAt=${view === "Applications" ? (this.applicationStatuses.get(device.serial)?.refreshedAt ?? null) : (this.viewStatuses(view).get(device.serial)?.refreshedAt ?? null)}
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
          ${this.serverSettingsOpen ? this.renderServerSettings() : nothing}
          ${this.registration ? this.renderRegistration(this.registration) : nothing}
          ${this.settings ? this.renderSettings() : device && this.applicationsOpen ? this.renderApplications(device, connected) : device ? this.renderSavedView(device, connected) : nothing}
        `}
      ></axis-dialog>
      ${device ? this.renderInterfaceDialog(device, connected) : nothing}
      <axis-dialog
        class="server-settings-group"
        .eventContext=${this}
        .dialogClass=${"server-settings-group-dialog"}
        .heading=${this.serverSettingsGroup ?? "Server settings"}
        .closeDisabled=${this.serverPending}
        @axis-close=${this.closeServerSettingsGroup}
        @axis-cancel=${this.closeServerSettingsGroup}
        .content=${this.serverSettingsGroup ? this.renderServerSettingsGroup() : nothing}
      ></axis-dialog>
      ${device && this.applicationsOpen ? this.renderInstallationDialog(device, connected) : nothing}
      ${device && this.applicationsOpen ? this.renderInstallDetail(connected) : nothing}
      ${device && this.applicationsOpen ? this.renderApplicationDialog(device, connected) : nothing}
      ${device && this.applicationsOpen ? this.renderUpdateDialog(device, connected) : nothing}
      ${device && this.applicationsOpen ? this.renderLicenseDialog(device, connected) : nothing}
    `;
  }
}

customElements.define("axis-app", AxisApp);
