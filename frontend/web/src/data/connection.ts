import type {
  OnlineFirmwareSnapshot,
  FirmwareReleases,
  ConfiguredDevice,
  Application,
  ApplicationAction,
  ApplicationOverview,
  ApplicationSupport,
  ApplicationUpdateSelection,
  AcapCandidate,
  AcapCatalog,
  AcapUpdate,
  CachedDeviceViews,
  Device,
  DeviceApi,
  DeviceRequest,
  DeviceConnection,
  DeviceInterface,
  DeviceSettings,
  DiscoveredDevice,
  Health,
  FirmwareAction,
  FirmwareCatalog,
  FirmwareImage,
  FirmwareInfo,
  FirmwareOptions,
  FirmwareReview,
  UpdateProgress,
  FirmwareUpdateSelection,
  SaveDevice,
  ServerSettings,
  ConfigurationResource,
  MdnsSdDiscoveredDevice,
  SirenConfigAction,
  SirenConfigResult,
  SirenStart,
  SirenStarted,
  SirenStop,
} from "./devices";

export class ApplicationWriteError extends Error {
  constructor(
    message: string,
    readonly deviceCode: number | null,
    readonly outcomeUnknown: boolean,
  ) {
    super(message);
  }
}

type Commands = {
  "devices/list": { args: Record<string, never>; result: Device[] };
  "devices/discover": {
    args: { stream: true };
    result: DiscoveredDevice[];
  };
  "server/settings": { args: Record<string, never>; result: ServerSettings };
  "server/cache-clear": {
    args: { confirmed: true };
    result: null;
  };
  "server/browse-folders": {
    args: { path: string | null };
    result: {
      path: string;
      parent: string | null;
      directories: { name: string; path: string }[];
    };
  };
  "server/configure": {
    args: {
      interfaces?: string[] | null;
      acap_folder?: string | null;
      firmware_folder?: string | null;
      firmware_daily?: boolean;
    };
    result: ServerSettings;
  };
  "acap/catalog": { args: Record<string, never>; result: AcapCatalog };
  "acap/scan": { args: Record<string, never>; result: AcapCatalog };
  "applications/check": {
    args: { device?: string };
    result: ApplicationOverview;
  };
  "applications/overview": {
    args: Record<string, never>;
    result: ApplicationOverview;
  };
  "firmware/catalog": { args: Record<string, never>; result: FirmwareCatalog };
  "firmware/online": {
    args: Record<string, never>;
    result: OnlineFirmwareSnapshot;
  };
  "firmware/check-online": {
    args: { device?: string };
    result: OnlineFirmwareSnapshot;
  };
  "firmware/download": {
    args: { device: string; version: string };
    result: OnlineFirmwareSnapshot;
  };
  "firmware/park": {
    args: { device: string; version: string };
    result: FirmwareCatalog;
  };
  "firmware/releases": {
    args: { device: string };
    result: FirmwareReleases;
  };
  "firmware/scan": { args: Record<string, never>; result: FirmwareCatalog };
  "updates/progress": {
    args: Record<string, never>;
    result: UpdateProgress;
  };
  "updates/start-applications": {
    args: {
      updates: ApplicationUpdateSelection[];
      concurrency: number;
      /** Remove an application first if the device refuses its new vendor. */
      replace: boolean;
      confirmed: true;
    };
    result: UpdateProgress;
  };
  "updates/start-firmware": {
    args: {
      updates: FirmwareUpdateSelection[];
      concurrency: number;
      confirmed: true;
    };
    result: UpdateProgress;
  };
  "updates/skip": {
    args: { job: string | null };
    result: UpdateProgress;
  };
  "updates/recheck": {
    args: Record<string, never>;
    result: UpdateProgress;
  };
  "devices/save": { args: SaveDevice; result: string };
  "devices/test-connection": { args: DeviceConnection; result: string };
  "device/test-connection": {
    args: DeviceConnection & { device: string };
    result: string;
  };
  "device/settings": { args: { device: string }; result: DeviceSettings };
  "device/configure": {
    args: SaveDevice & { device: string };
    result: ConfiguredDevice;
  };
  "device/health": { args: { device: string }; result: Health };
  "device/cache": {
    args: { device: string };
    result: { views: CachedDeviceViews };
  };
  "device/architecture": { args: { device: string }; result: string };
  "device/apis": { args: { device: string }; result: DeviceApi[] };
  "device/interfaces": { args: { device: string }; result: DeviceInterface[] };
  "device/read": { args: { device: string; name: string }; result: unknown };
  "device/requests": { args: { device: string }; result: DeviceRequest[] };
  "device/requests-clear": { args: { device: string }; result: null };
  "device/probe": {
    args: {
      device: string;
      path: string;
      method: string;
      api_version: string;
      params?: Record<string, unknown>;
    };
    result: unknown;
  };
  "device/configuration-resource": {
    args: {
      device: string;
      api_id: string;
      version: string;
      resource: ConfigurationResource;
    };
    result: unknown;
  };
  "device/mdnssd-setting": {
    args: {
      device: string;
      field: "enabled" | "friendly_name";
      previous: { enabled: boolean; friendly_name: string };
      value: boolean | string;
      confirmed: true;
    };
    result: null;
  };
  "device/mdnssd-discover": {
    args: {
      device: string;
      services: string[];
      scan_seconds: number;
      confirmed: true;
    };
    result: MdnsSdDiscoveredDevice[];
  };
  "device/pir-sensitivity-set": {
    args: {
      device: string;
      sensor_id: number;
      previous: number;
      sensitivity: number;
      confirmed: true;
    };
    result: null;
  };
  "device/port-configuration-set": {
    args: {
      device: string;
      port_id: string;
      previous: Record<string, string>;
      configurable: boolean;
      settings: Record<string, string>;
      confirmed: true;
    };
    result: null;
  };
  "device/port-states": {
    args: { device: string };
    result: Record<string, boolean>;
  };
  "device/port-state-set": {
    args: {
      device: string;
      port_id: string;
      previous: boolean;
      active: boolean;
      confirmed: true;
    };
    result: null;
  };
  "device/managed-port-set": {
    args: {
      device: string;
      port_id: string;
      previous: Record<string, string | boolean>;
      settings: Record<string, string>;
      confirmed: true;
    };
    result: null;
  };
  "device/restart": { args: { device: string; confirmed: true }; result: null };
  "device/service-read": {
    args: {
      device: string;
      service: string;
      method: string;
      arguments: Record<string, unknown>;
    };
    result: unknown;
  };
  "device/service-change": {
    args: {
      device: string;
      service: string;
      method: string;
      arguments: Record<string, unknown>;
      confirmed: true;
    };
    result: unknown;
  };
  "device/siren-start": {
    args: { device: string; confirmed: true } & SirenStart;
    result: SirenStarted;
  };
  "device/siren-config": {
    args: { device: string; confirmed: true } & SirenConfigAction;
    result: SirenConfigResult;
  };
  "device/siren-stop": {
    args: { device: string; confirmed: true } & SirenStop;
    result: null;
  };
  "device/firmware": { args: { device: string }; result: FirmwareInfo };
  "device/firmware-action": {
    args: {
      device: string;
      action: FirmwareAction;
      previous: FirmwareReview;
      mode: "soft" | "hard";
      confirmed: true;
    };
    result: null;
  };
  "device/applications": { args: { device: string }; result: Application[] };
  "device/application-support": {
    args: { device: string };
    result: ApplicationSupport;
  };
  "device/acap-updates": { args: { device: string }; result: AcapUpdate[] };
  "device/acap-install-candidates": {
    args: { device: string };
    result: AcapCandidate[];
  };
  "device/application-sdks": { args: { device: string }; result: string[] };
  "device/application-policy": { args: { device: string }; result: boolean };
  "device/application-policy-set": {
    args: {
      device: string;
      previous: boolean;
      value: boolean;
      confirmed: true;
    };
    result: null;
  };
  "device/application-license-remove": {
    args: {
      device: string;
      package: string;
      version: string;
      status: string;
      license_status: string;
      confirmed: true;
    };
    result: null;
  };
  "device/application-action": {
    args: {
      device: string;
      action: ApplicationAction;
      package: string;
      version: string;
      status: string;
      confirmed: true;
    };
    result: null;
  };
};

type Response = {
  id?: number;
  type?: string;
  build?: string;
  result?: unknown;
  device?: DiscoveredDevice;
  message?: string;
  error?: { code: string; message: string };
  cache_warning?: string;
};

type Pending = {
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
  onDiscovered?: (device: DiscoveredDevice) => void;
  onWarning?: (message: string) => void;
  unknownMessage?: string;
};

export type EventTransport = "websocket" | "rtsp";

/** The device services, by the names of their interfaces. */
export type ServiceName = "call_service" | "intercom";

export type EventStreamHandlers = {
  onEvent: (event: unknown) => void;
  onReady: () => void;
  onError: (message: string) => void;
  /** WebSocket failed; the server is retrying over RTSP. */
  onReconnecting?: () => void;
  onTransport?: (transport: EventTransport) => void;
  /** Running total of events the server discarded because they arrived too quickly. */
  onDropped?: (count: number) => void;
};

type EventStream = EventStreamHandlers & { id: number };

const RESTART_UNKNOWN =
  "Restart outcome is unknown. Check the device before trying again.";
const FIRMWARE_UNKNOWN =
  "Firmware operation outcome is unknown. Check the device before trying again.";
const APPLICATION_UNKNOWN =
  "Application action outcome is unknown. Check the application before trying again.";
const INSTALL_UNKNOWN =
  "Installation outcome is unknown. Check applications before trying again.";
const POLICY_UNKNOWN =
  "Policy change outcome is unknown. Check the policy before trying again.";
const LICENSE_UNKNOWN =
  "License change outcome is unknown. Check the application before trying again.";
const PIR_UNKNOWN =
  "PIR sensitivity change outcome is unknown. Refresh before trying again.";

/** A change one browser saw that every other browser must act on. */
export type CacheChange =
  | { type: "cache-cleared" }
  | { type: "device-changed"; serial: string }
  | { type: "device-removed"; serial: string };

export function isCacheChange(value: unknown): value is CacheChange {
  if (!value || typeof value !== "object" || !("type" in value)) return false;
  if (value.type === "cache-cleared") return true;
  return (
    (value.type === "device-changed" || value.type === "device-removed") &&
    "serial" in value &&
    typeof value.serial === "string" &&
    value.serial.length > 0
  );
}

export type ConnectionStatus =
  "connecting" | "connected" | "reconnecting" | "denied";

export class AxisConnection {
  private socket: WebSocket | null = null;
  private connected = false;
  private token = "";
  private nextId = 0;
  private pending = new Map<number, Pending>();
  private eventStream: EventStream | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  /** The web client the server served when this page first connected. */
  private build: string | undefined;

  constructor(
    private readonly onStatus: (status: ConnectionStatus) => void,
    private readonly onIdentityUpdated: () => void = () => {},
    private readonly onUpdates: (progress: UpdateProgress) => void = () => {},
    private readonly onCacheChanged: (change: CacheChange) => void = () => {},
  ) {}

  connect(token: string): void {
    this.disconnect();
    this.onStatus("connecting");
    this.openSocket(token);
  }

  private openSocket(token: string): void {
    this.token = token;
    const scheme = location.protocol === "https:" ? "wss" : "ws";
    const socket = new WebSocket(`${scheme}://${location.host}/api/websocket`);
    this.socket = socket;
    socket.onopen = () => {
      if (this.socket === socket) socket.send(JSON.stringify({ token }));
    };
    socket.onmessage = (event: MessageEvent<string>) => {
      if (this.socket !== socket) return;
      const message = JSON.parse(event.data) as Response;
      if (message.type === "ready") {
        // A restarted server with a new bundle: this page is outdated.
        if (this.build && message.build && message.build !== this.build) {
          location.reload();
          return;
        }
        this.build ??= message.build;
        this.connected = true;
        this.onStatus("connected");
        return;
      }
      if (message.type === "device/identity-updated") {
        this.onIdentityUpdated();
        return;
      }
      if (message.type === "updates/changed") {
        this.onUpdates(message.result as UpdateProgress);
        return;
      }
      if (message.type === "cache/changed") {
        if (isCacheChange(message.result)) this.onCacheChanged(message.result);
        return;
      }
      if (message.id === undefined) return;
      if (message.id === this.eventStream?.id) {
        if (message.type === "events/event")
          this.eventStream.onEvent(message.result);
        else if (message.type === "events/ready") this.eventStream.onReady();
        else if (message.type === "events/reconnecting")
          this.eventStream.onReconnecting?.();
        else if (message.type === "events/transport") {
          if (message.result === "websocket" || message.result === "rtsp")
            this.eventStream.onTransport?.(message.result);
        } else if (message.type === "events/dropped") {
          if (typeof message.result === "number")
            this.eventStream.onDropped?.(message.result);
        } else if (message.error) {
          const stream = this.eventStream;
          this.eventStream = null;
          stream.onError(message.error.message);
        }
        return;
      }
      const pending = this.pending.get(message.id);
      if (!pending) return;
      if (message.type === "discovery/device") {
        if (message.device) pending.onDiscovered?.(message.device);
        return;
      }
      if (message.type === "discovery/warning") {
        if (message.message) pending.onWarning?.(message.message);
        return;
      }
      clearTimeout(pending.timer);
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(message.error.message));
      else {
        if (message.cache_warning) pending.onWarning?.(message.cache_warning);
        pending.resolve(message.result);
      }
    };
    socket.onclose = (event) => {
      if (this.socket !== socket) return;
      this.disconnect();
      if (event.code === 1008) {
        this.onStatus("denied");
        return;
      }
      this.onStatus("reconnecting");
      this.reconnectTimer = setTimeout(() => this.openSocket(token), 2000);
    };
  }

  disconnect(): void {
    clearTimeout(this.reconnectTimer);
    const socket = this.socket;
    this.socket = null;
    this.connected = false;
    this.eventStream = null;
    this.token = "";
    socket?.close();
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(
        new Error(
          pending.unknownMessage ??
            "Connection lost. Try again once reconnected.",
        ),
      );
    }
    this.pending.clear();
  }

  /** Follow a device's events, or what happens in one of its services. */
  startEvents(
    device: string,
    handlers: EventStreamHandlers,
    service?: ServiceName,
  ): void {
    this.stopEvents();
    const socket = this.socket;
    if (socket?.readyState !== WebSocket.OPEN || !this.connected) {
      handlers.onError("Not connected.");
      return;
    }
    const id = ++this.nextId;
    this.eventStream = { ...handlers, id };
    socket.send(
      JSON.stringify({
        id,
        type: "device/events-start",
        device,
        ...(service ? { service } : {}),
      }),
    );
  }

  stopEvents(): void {
    const stream = this.eventStream;
    this.eventStream = null;
    if (stream && this.socket?.readyState === WebSocket.OPEN && this.connected)
      this.socket.send(
        JSON.stringify({
          id: ++this.nextId,
          type: "device/events-stop",
          stream: stream.id,
        }),
      );
  }

  /** Tell the other connected browsers about a change; nothing waits for the reply. */
  notifyCache(change: CacheChange): void {
    if (this.socket?.readyState === WebSocket.OPEN && this.connected)
      this.socket.send(
        JSON.stringify({ id: ++this.nextId, type: "cache/notify", change }),
      );
  }

  async installApplication(device: string, file: File): Promise<void> {
    return this.uploadFile(
      "/api/application-upload",
      device,
      file,
      {
        "X-Axis-Filename": encodeURIComponent(file.name),
      },
      INSTALL_UNKNOWN,
    );
  }

  async upgradeFirmware(
    device: string,
    file: File,
    options: FirmwareOptions,
  ): Promise<void> {
    return this.uploadFile(
      "/api/firmware-upload",
      device,
      file,
      {
        "X-Axis-Filename": encodeURIComponent(file.name),
        "X-Axis-Firmware-Options": encodeURIComponent(JSON.stringify(options)),
      },
      FIRMWARE_UNKNOWN,
    );
  }

  async upgradeCatalogFirmware(
    device: string,
    image: FirmwareImage,
    options: FirmwareOptions,
  ): Promise<void> {
    return this.requestWrite(
      "/api/firmware-catalog-upgrade",
      { "Content-Type": "application/json" },
      JSON.stringify({
        device,
        filename: image.filename,
        digest: image.digest,
        options,
        confirmed: true,
      }),
      FIRMWARE_UNKNOWN,
    );
  }

  async uploadLicense(
    device: string,
    app: Application,
    file: File,
  ): Promise<void> {
    return this.uploadFile(
      "/api/application-license",
      device,
      file,
      {
        "X-Axis-Package": encodeURIComponent(app.name),
        "X-Axis-Version": encodeURIComponent(app.version),
        "X-Axis-Status": encodeURIComponent(app.status),
        "X-Axis-License-Status": encodeURIComponent(app.license_status),
      },
      LICENSE_UNKNOWN,
    );
  }

  async updateApplication(
    device: string,
    app: Application,
    candidate: AcapCandidate,
  ): Promise<void> {
    return this.requestWrite(
      "/api/application-update",
      { "Content-Type": "application/json" },
      JSON.stringify({
        device,
        filename: candidate.package.filename,
        digest: candidate.package.digest,
        version: app.version,
        status: app.status,
        vendor: app.vendor,
        warnings: candidate.warnings,
        confirmed: true,
      }),
      INSTALL_UNKNOWN,
    );
  }

  async replaceApplication(
    device: string,
    app: Application,
    candidate: AcapCandidate,
    remove: boolean,
  ): Promise<void> {
    if (!candidate.replacement)
      throw new Error("Installation review is unavailable.");
    return this.requestWrite(
      "/api/application-replace",
      { "Content-Type": "application/json" },
      JSON.stringify({
        device,
        filename: candidate.package.filename,
        digest: candidate.package.digest,
        version: app.version,
        status: app.status,
        vendor: app.vendor,
        warnings: candidate.warnings,
        install_warnings: candidate.replacement.warnings,
        remove,
        confirmed: true,
      }),
      INSTALL_UNKNOWN,
    );
  }

  async installCatalogApplication(
    device: string,
    candidate: AcapCandidate,
  ): Promise<void> {
    return this.requestWrite(
      "/api/application-catalog-install",
      { "Content-Type": "application/json" },
      JSON.stringify({
        device,
        filename: candidate.package.filename,
        digest: candidate.package.digest,
        warnings: candidate.warnings,
        confirmed: true,
      }),
      INSTALL_UNKNOWN,
    );
  }

  private async uploadFile(
    path: string,
    device: string,
    file: File,
    extraHeaders: Record<string, string>,
    unknownMessage: string,
  ): Promise<void> {
    return this.requestWrite(
      path,
      {
        "X-Axis-Device": encodeURIComponent(device),
        ...extraHeaders,
        "X-Axis-Confirmed": "true",
        "Content-Type": "application/octet-stream",
      },
      file,
      unknownMessage,
    );
  }

  private async requestWrite(
    path: string,
    headers: Record<string, string>,
    body: BodyInit,
    unknownMessage: string,
  ): Promise<void> {
    if (!this.connected || !this.token) throw new Error("Not connected.");
    let response: globalThis.Response;
    try {
      response = await fetch(path, {
        method: "POST",
        redirect: "error",
        headers: {
          "X-Axis-Token": this.token,
          ...headers,
        },
        body,
      });
    } catch {
      throw new Error(unknownMessage);
    }
    let payload: {
      result?: unknown;
      error?: {
        message?: unknown;
        device_code?: unknown;
        outcome_unknown?: unknown;
      };
    };
    try {
      payload = (await response.json()) as typeof payload;
    } catch {
      throw new Error(unknownMessage);
    }
    if (!response.ok) {
      const message = payload?.error?.message;
      throw new ApplicationWriteError(
        typeof message === "string" ? message : unknownMessage,
        typeof payload.error?.device_code === "number"
          ? payload.error.device_code
          : null,
        payload.error?.outcome_unknown === true,
      );
    }
    if (payload?.result !== null) throw new Error(unknownMessage);
  }

  callWS<T extends keyof Commands>(
    type: T,
    args: Commands[T]["args"],
    onDiscovered?: (device: DiscoveredDevice) => void,
    onWarning?: (message: string) => void,
  ): Promise<Commands[T]["result"]> {
    const socket = this.socket;
    if (socket?.readyState !== WebSocket.OPEN || !this.connected) {
      return Promise.reject(new Error("Not connected."));
    }
    const id = ++this.nextId;
    const unknownMessage =
      type === "device/restart"
        ? RESTART_UNKNOWN
        : type === "device/firmware-action"
          ? FIRMWARE_UNKNOWN
          : type === "device/mdnssd-setting"
            ? "mDNS-SD change outcome is unknown. Refresh before trying again."
            : type === "device/mdnssd-discover"
              ? "mDNS-SD discovery outcome is unknown. Check the device before retrying."
              : type === "device/pir-sensitivity-set"
                ? PIR_UNKNOWN
                : type === "device/port-configuration-set"
                  ? "Port configuration outcome is unknown. Refresh before trying again."
                  : type === "device/port-state-set"
                    ? "Output change outcome is unknown. Refresh before trying again."
                    : type === "device/managed-port-set"
                      ? "I/O port change outcome is unknown. Refresh before trying again."
                      : type === "device/application-action"
                        ? APPLICATION_UNKNOWN
                        : type === "device/application-policy-set"
                          ? POLICY_UNKNOWN
                          : type === "device/application-license-remove"
                            ? LICENSE_UNKNOWN
                            : type === "device/siren-start"
                              ? "Start outcome is unknown. Refresh the siren status before trying again."
                              : type === "device/siren-stop"
                                ? "Stop outcome is unknown. Refresh the siren status before trying again."
                                : type === "device/siren-config"
                                  ? "Siren and light change outcome is unknown. Refresh the configuration before trying again."
                                  : type === "device/service-change"
                                    ? "The outcome of the change is unknown. Refresh before trying again."
                                    : undefined;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(unknownMessage ?? "Request timed out."));
      }, 65000);
      this.pending.set(id, {
        resolve: (value) => resolve(value as Commands[T]["result"]),
        reject,
        timer,
        onDiscovered,
        onWarning,
        unknownMessage,
      });
      socket.send(JSON.stringify({ id, type, ...args }));
    });
  }
}
