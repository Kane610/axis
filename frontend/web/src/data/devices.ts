import type { AxisConnection } from "./connection";

export type FirmwareStatus = {
  active_firmware_version: string;
  active_firmware_part: string | null;
  inactive_firmware_version: string | null;
  is_committed: boolean | null;
  pending_commit: string | null;
  time_to_rollback: number | null;
  last_upgrade_at: string | null;
};

export type FirmwareReview = Omit<FirmwareStatus, "time_to_rollback">;
export type FirmwareInfo = { status: FirmwareStatus; versions: string[] };
export type FirmwareAction =
  "commit" | "rollback" | "purge" | "stop_auto" | "factory_default";
export type FirmwareOptions = {
  previous: FirmwareReview;
  factory_default_mode: "none" | "soft" | "hard";
  auto_commit: "never" | "boot" | "started" | "default";
  auto_rollback: string;
};
export type FirmwareImage = {
  filename: string;
  digest: string;
  size: number;
  version: string;
  products: { model: string; hardware_id: string }[];
  hardware_ids: string[];
  upgradeable_from: string[];
  source: "archive" | "legacy" | "filename";
};
export type FirmwareMatch = {
  image: FirmwareImage;
  reason: "metadata" | "model" | "hardware" | "filename";
  /** Older images are offered only for a reviewed downgrade, never a batch. */
  comparison: "newer" | "unknown" | "older";
};
export type LastKnownDevice = {
  model: string;
  firmware_version: string;
  hardware_id: string;
  observed_at: string;
  source: "device" | "discovery" | "registry";
  refresh_error: string;
  /** The version the device's update notice is parked at, or "" when not parked. */
  parked: string;
};
export type FirmwareCatalog = {
  folder: string | null;
  images: FirmwareImage[];
  errors: { filename: string; message: string }[];
  error: string;
  matches: Record<string, FirmwareMatch[]>;
  devices: Record<string, LastKnownDevice>;
};
export type UpdateStage =
  | "queued"
  | "checking"
  | "uploading"
  | "removing"
  | "waiting"
  | "responding"
  | "verifying"
  | "updated"
  | "awaiting_commit"
  | "failed"
  | "unknown"
  | "skipped";
/** One update in the batch that the server carries out. */
export type UpdateJob = {
  id: string;
  /** What is updated: the device's firmware, or one of its applications. */
  kind: "firmware" | "application";
  device: string;
  /** The application's shown name; empty for firmware. */
  name: string;
  filename: string;
  version: string;
  previous_version: string | null;
  stage: UpdateStage;
  started_at: number | null;
  finished_at: number | null;
  message: string;
  upload_message: string;
  responded_at: number | null;
  /** What was there was removed first. */
  removed: boolean;
};
export type UpdateProgress = {
  jobs: UpdateJob[];
  concurrency: number;
  server_time: number;
  revision: number;
};
export type FirmwareUpdateSelection = {
  device: string;
  filename: string;
  digest: string;
  previous: FirmwareReview;
};
/** A reviewed package for an application; nothing is sent if it has changed. */
export type ApplicationUpdateSelection = {
  device: string;
  filename: string;
  digest: string;
  version: string;
  status: string;
  vendor: string;
  warnings: string[];
  /** The ones to acknowledge if the application is removed first. */
  install_warnings: string[];
};

export type Discovery = {
  firmware: string;
  host: string;
  last_seen: string;
  link_local_host: string;
  macaddress: string;
  model: string;
  module: string;
  name: string;
  vendor: string;
};

export type DiscoveredDevice = {
  firmware?: string;
  host: string;
  link_local_host?: string;
  macaddress: string;
  model?: string;
  module?: string;
  name: string;
  serial?: string;
  vendor?: string;
};

export type DeviceConnection = {
  host: string;
  username: string;
  password: string;
  port: number;
  web_proto: string;
  verify_ssl: boolean;
};

export type MdnsSdDiscoveredDevice = {
  device_services: { name: string; port: number; txt: string }[];
  friendly_name: string;
  hostname: string;
  interface: string;
  ipv4_address: string[];
  ipv6_address: string[];
};

export type SaveDevice = DeviceConnection & { alias: string };

export type DeviceSettings = { device: Device; username: string };
export type ApplicationAction = "start" | "stop" | "restart" | "remove";
export type Application = {
  id: string;
  name: string;
  nice_name: string;
  status: string;
  version: string;
  vendor: string;
  application_id: string | null;
  configuration_page: string | null;
  license_status: string;
  license_name: string;
  license_expiration_date: string;
  bundled?: string | null;
  signature_status?: string | null;
  resources?: { name?: string; used?: string }[];
  compatible_os_versions?: { Min?: string; Max?: string }[];
};
export type ConfiguredDevice = { device: Device; connection_changed: boolean };

export type ServerSettings = {
  selected: string[] | null;
  acap_folder: string | null;
  firmware_folder: string | null;
  firmware_daily?: boolean;
  interfaces: {
    name: string;
    label: string;
    addresses: string[];
    up: boolean | null;
  }[];
};

export type AcapPackage = {
  filename: string;
  digest: string;
  size: number;
  name: string;
  friendly_name: string;
  version: string;
  architecture: string;
  vendor: string;
  vendor_id: string;
  os_ranges: [string, string][];
  sdk: string;
  signature: "present_unverified" | "not_detected" | "unknown";
  schema_version: string | null;
};

export type AcapCatalog = {
  folder: string | null;
  packages: AcapPackage[];
  errors: { filename: string; message: string }[];
  error: string;
};

/** A newer package that a device may run in place of its application. */
export type PackageChoice = {
  filename: string;
  version: string;
  vendor: string;
  /** Why it takes somebody to choose it, or "" when it is taken by default. */
  caution: string;
};

/** What an application can be updated with, by one rule on the server. */
export type NewerPackages = {
  /** The version of the first choice without a caution, or "". */
  update: string;
  /** Why that is not a newer version still, or "". */
  reason: string;
  /** The packages in the ACAP folder to choose from, the newest first. */
  choices: PackageChoice[];
};

/** One application on one device, with the newer packages for it, if any. */
export type InstalledApplication = NewerPackages & {
  device: string;
  name: string;
  nice_name: string;
  version: string;
  status: string;
};

/** The applications on all saved devices, as they were last read. */
export type ApplicationOverview = {
  /** The server's ACAP folder, or null when none is chosen. */
  folder: string | null;
  /** Why the folder could not be read, or "". */
  error: string;
  /** How many devices a check in progress has yet to read. */
  remaining: number;
  applications: InstalledApplication[];
  /** The newest version in the folder of each application. */
  packages: Record<string, string>;
  devices: Record<
    string,
    {
      /** When its applications were last read, or null for never. */
      read_at: number | null;
      /** Why the last attempt after that failed, or "". */
      error: string;
      /** False when the device has no support for applications. */
      supported: boolean;
    }
  >;
};

export type AcapUpdate = NewerPackages & {
  name: string;
  version: string;
  status: string;
  vendor: string;
  candidates: AcapCandidate[];
};

export type AcapCandidate = {
  package: AcapPackage;
  warnings: string[];
  findings: {
    kind: "incompatible" | "unknown" | "not_checked" | "review";
    message: string;
  }[];
  downgrade: boolean;
  replacement?: {
    warnings: string[];
    findings: AcapCandidate["findings"];
  };
};

export type Device = {
  alias: string;
  discovery: Discovery | null;
  host: string;
  is_companion: boolean;
  model: string;
  port: number;
  serial: string;
  verify_ssl: boolean;
  web_proto: string;
};

export type BasicDeviceInformation = {
  architecture: string;
  brand: string;
  build_date: string;
  firmware_version: string;
  hardware_id: string;
  product_full_name: string;
  product_number: string;
  product_short_name: string;
  product_type: string;
  product_variant: string;
  serial_number: string;
  soc: string;
  soc_serial_number: string;
  web_url: string;
};

export type Health = {
  device_information?: BasicDeviceInformation | null;
  firmware_version: string;
  model: string;
  observed_at: string;
  product: string;
  serial: string;
  target: Device;
};

export type CachedApplicationSummary = {
  name: string;
  nice_name: string;
  signature_status: string | null;
  status: string;
  version: string;
};

export type CachedApplicationUpdate = {
  candidate_versions: string[];
  name: string;
  status: string;
  version: string;
};

export type CachedDeviceViews = {
  firmware_online?: CachedView<
    Omit<OnlineFirmwareResult, "installed" | "comparison" | "download">
  >;
  apis?: CachedView<DeviceApi[]>;
  applications?: CachedView<CachedApplicationSummary[]>;
  health?: CachedView<Omit<Health, "target">>;
  identity?: CachedView<Omit<Health, "target">>;
  interfaces?: CachedView<DeviceInterface[]>;
  policy?: CachedView<boolean>;
  updates?: CachedView<CachedApplicationUpdate[]>;
};

type CachedView<T> = { data: T; refreshed_at: number };
export type DeviceCache = { views: CachedDeviceViews };
export type CacheWarning = (message: string) => void;

export type DeviceApi = {
  doc_link: string;
  id: string;
  interface_name?: string;
  name: string;
  status: string;
  version: string;
};

export type ApplicationSupport = {
  apis: DeviceApi[] | null;
  supported: boolean;
};

export type DeviceInterface = {
  api_id: string;
  api_version: string;
  availability?: "supported" | "unsupported" | "unknown";
  configuration_api_id?: string;
  discovery_error?: "authentication" | "permission" | null;
  initialized: boolean;
  items: number;
  listed: boolean;
  name: string;
  probe_attempted: boolean;
  probe_succeeded: boolean;
  supported: boolean;
};

/**
 * One request the server sent to a device: when it started (seconds since
 * the epoch), the path with its query, the request and response bodies, all
 * with secrets redacted, and the HTTP status, or the error name when no
 * answer came. The response is empty when the reply was not read whole.
 */
export type DeviceRequest = {
  started_at: number;
  method: string;
  path: string;
  body: string;
  status: number | null;
  error: string;
  duration_ms: number;
  response_bytes: number | null;
  response: string;
};

/** The requests recorded for a device, oldest first. */
export const fetchDeviceRequests = (
  connection: AxisConnection,
  device: string,
) => connection.callWS("device/requests", { device });

/** Forget the requests recorded for a device. */
export const clearDeviceRequests = (
  connection: AxisConnection,
  device: string,
) => connection.callWS("device/requests-clear", { device });

export const fetchDevices = (connection: AxisConnection) =>
  connection.callWS("devices/list", {});

export const discoverDevices = (
  connection: AxisConnection,
  onDiscovered: (device: DiscoveredDevice) => void,
  onWarning: (message: string) => void,
) =>
  connection.callWS(
    "devices/discover",
    { stream: true },
    onDiscovered,
    onWarning,
  );

export const saveDevice = (connection: AxisConnection, settings: SaveDevice) =>
  connection.callWS("devices/save", settings);

export const fetchDeviceSettings = (
  connection: AxisConnection,
  device: string,
) => connection.callWS("device/settings", { device });

export const configureDevice = (
  connection: AxisConnection,
  device: string,
  settings: SaveDevice,
) => connection.callWS("device/configure", { device, ...settings });

export const fetchHealth = (
  connection: AxisConnection,
  device: string,
  onWarning?: CacheWarning,
) => connection.callWS("device/health", { device }, undefined, onWarning);

export const fetchDeviceCache = (
  connection: AxisConnection,
  device: string,
  onWarning?: CacheWarning,
) => connection.callWS("device/cache", { device }, undefined, onWarning);

export const fetchArchitecture = (connection: AxisConnection, device: string) =>
  connection.callWS("device/architecture", { device });

export const fetchApis = (
  connection: AxisConnection,
  device: string,
  onWarning?: CacheWarning,
) => connection.callWS("device/apis", { device }, undefined, onWarning);

export const fetchInterfaces = (
  connection: AxisConnection,
  device: string,
  onWarning?: CacheWarning,
) => connection.callWS("device/interfaces", { device }, undefined, onWarning);

export const readInterface = (
  connection: AxisConnection,
  device: string,
  name: string,
) => connection.callWS("device/read", { device, name });

/** A value that a method of an interface takes, named by where it belongs. */
export type MethodValue = {
  name: string;
  /** How its text is read. Several texts are separated by commas. */
  kind: "flag" | "json" | "number" | "password" | "text" | "texts";
  /** The documented values. A device can have others, except for a flag. */
  choices: string[];
  description: string;
};

/** A method of an interface, as the device library describes it. */
export type InterfaceMethod = {
  name: string;
  kind: "read" | "change" | "follow";
  /** Paragraphs with an empty line between them. */
  description: string;
  /** The method that reads what this one changes. */
  current: string | null;
  /** The value that says which one, if `current` reads several by their ID. */
  chosen_by: string | null;
  required: string[];
  values: MethodValue[];
  /** What each object is that holds some of the values. */
  objects: Record<string, string>;
};

/** Values are texts, and the server reads each one as its kind. */
export type MethodCall = {
  interface: string;
  method: string;
  values: Record<string, string>;
};

/** Describe the methods of an interface that can be called, without a device. */
export const describeInterfaceMethods = (
  connection: AxisConnection,
  name: string,
) => connection.callWS("interface/methods", { interface: name });

/** Call a method. One that changes the device needs a confirmation first. */
export const callInterfaceMethod = (
  connection: AxisConnection,
  device: string,
  call: MethodCall,
  confirmed: boolean,
) =>
  confirmed
    ? connection.callWS("device/method-change", {
        device,
        ...call,
        confirmed: true,
      })
    : connection.callWS("device/method-read", { device, ...call });

/** Send one read (a get… method) to a VAPIX JSON API; resolves to the reply. */
export const probeJsonApi = (
  connection: AxisConnection,
  device: string,
  probe: {
    path: string;
    method: string;
    api_version: string;
    params?: Record<string, unknown>;
  },
) => connection.callWS("device/probe", { device, ...probe });

export type ConfigurationResource =
  "rest_api" | "doc" | "model" | "rest_openapi";

export const readConfigurationResource = (
  connection: AxisConnection,
  device: string,
  api_id: string,
  version: string,
  resource: ConfigurationResource,
) =>
  connection.callWS("device/configuration-resource", {
    device,
    api_id,
    version,
    resource,
  });

export const discoverMdnsSd = (
  connection: AxisConnection,
  device: string,
  services: string[],
  scan_seconds: number,
) =>
  connection.callWS("device/mdnssd-discover", {
    device,
    services,
    scan_seconds,
    confirmed: true,
  });

/** Sound the siren with a pattern, or start a stored profile. */
export type SirenStart =
  | {
      pattern: string;
      intensity?: number;
      duration?: number;
      priority?: number;
    }
  | { profile: string };

/** The IDs of what a start began; null for a function it did not use. */
export type SirenStarted = {
  light_id: number | string | null;
  siren_id: number | string | null;
};

/** Stop one operation, what a profile started, or everything. */
export type SirenStop =
  | { siren_id: number | string }
  | { light_id: number | string }
  | { profile: string }
  | { all: true };

export const startSirenAndLight = (
  connection: AxisConnection,
  device: string,
  start: SirenStart,
) =>
  connection.callWS("device/siren-start", {
    device,
    ...start,
    confirmed: true,
  });

export const stopSirenAndLight = (
  connection: AxisConnection,
  device: string,
  stop: SirenStop,
) =>
  connection.callWS("device/siren-stop", { device, ...stop, confirmed: true });

/** A pattern's settings for a start; a missing setting uses the pattern's default. */
export type SirenConfigSettings = {
  intensity?: number;
  priority?: number;
  duration?: { unit: "SECONDS" | "REPETITIONS" | "CONTINUOUS"; value?: number };
};

/** One change through the Siren and light configuration API. */
export type SirenConfigAction =
  | {
      action: "start-pattern";
      function: string;
      pattern: string;
      settings?: SirenConfigSettings;
    }
  | { action: "start-profile"; profile: string }
  | { action: "stop"; stop_all: true }
  | { action: "stop"; function: string; task_id?: string }
  | { action: "stop"; profile: string }
  | { action: "set-default-beam-shape"; function: string; beam_shape: string }
  | {
      action: "change-task";
      function: string;
      task_id: string;
      setting: "intensity" | "beam_shape";
      value: number | string;
    }
  | { action: "health-check"; function: string }
  | { action: "maintenance"; running: boolean }
  | { action: "remove-profile"; profile: string }
  | {
      action: "add-profile";
      profile: string;
      description?: string;
      resume_on_startup: boolean;
    }
  | {
      action: "add-profile-function";
      profile: string;
      function: string;
      pattern: string;
      settings?: SirenConfigSettings;
    }
  | { action: "remove-profile-function"; profile: string; function: string }
  | {
      action: "change-profile-function";
      profile: string;
      function: string;
      setting: "intensity" | "beam_shape_override";
      value: number | string | null;
    };

/** What a change returns: a start's task, a profile's tasks, or a health check. */
export type SirenConfigResult =
  | { task_id: string }
  | { tasks: { function: string; task_id: string }[] }
  | { healthy: boolean }
  | null;

export const changeSirenConfig = (
  connection: AxisConnection,
  device: string,
  change: SirenConfigAction,
) =>
  connection.callWS("device/siren-config", {
    device,
    ...change,
    confirmed: true,
  });

export const restartDevice = (connection: AxisConnection, device: string) =>
  connection.callWS("device/restart", { device, confirmed: true });

export const readFirmware = (connection: AxisConnection, device: string) =>
  connection.callWS("device/firmware", { device });

export const firmwareAction = (
  connection: AxisConnection,
  device: string,
  action: FirmwareAction,
  previous: FirmwareReview,
  mode: "soft" | "hard",
) =>
  connection.callWS("device/firmware-action", {
    device,
    action,
    previous,
    mode,
    confirmed: true,
  });

export const setPirSensitivity = (
  connection: AxisConnection,
  device: string,
  sensor_id: number,
  previous: number,
  sensitivity: number,
) =>
  connection.callWS("device/pir-sensitivity-set", {
    device,
    sensor_id,
    previous,
    sensitivity,
    confirmed: true,
  });

export type MdnsSdSettings = {
  enabled: boolean;
  friendly_name: string;
};

export const setMdnsSdSetting = (
  connection: AxisConnection,
  device: string,
  field: "enabled" | "friendly_name",
  previous: MdnsSdSettings,
  value: boolean | string,
) =>
  connection.callWS("device/mdnssd-setting", {
    device,
    field,
    previous,
    value,
    confirmed: true,
  });

export const setPortConfiguration = (
  connection: AxisConnection,
  device: string,
  port_id: string,
  previous: Record<string, string>,
  configurable: boolean,
  settings: Record<string, string>,
) =>
  connection.callWS("device/port-configuration-set", {
    device,
    port_id,
    previous,
    configurable,
    settings,
    confirmed: true,
  });

export type ManagedPortSnapshot = {
  direction: string;
  name: string;
  normal_state: string;
  state: string;
  usage: string;
  configurable: boolean;
  readonly: boolean;
};

export const setManagedPort = (
  connection: AxisConnection,
  device: string,
  port_id: string,
  previous: ManagedPortSnapshot,
  settings: Record<string, string>,
) =>
  connection.callWS("device/managed-port-set", {
    device,
    port_id,
    previous,
    settings,
    confirmed: true,
  });

export const readPortStates = (connection: AxisConnection, device: string) =>
  connection.callWS("device/port-states", { device });

export const setPortState = (
  connection: AxisConnection,
  device: string,
  port_id: string,
  previous: boolean,
) =>
  connection.callWS("device/port-state-set", {
    device,
    port_id,
    previous,
    active: !previous,
    confirmed: true,
  });

export const fetchApplications = (
  connection: AxisConnection,
  device: string,
  onWarning?: CacheWarning,
) => connection.callWS("device/applications", { device }, undefined, onWarning);

export const fetchApplicationSupport = (
  connection: AxisConnection,
  device: string,
) => connection.callWS("device/application-support", { device });

export const fetchAcapUpdates = (
  connection: AxisConnection,
  device: string,
  onWarning?: CacheWarning,
) => connection.callWS("device/acap-updates", { device }, undefined, onWarning);

export const fetchAcapInstallCandidates = (
  connection: AxisConnection,
  device: string,
) => connection.callWS("device/acap-install-candidates", { device });

export const installCatalogApplication = (
  connection: AxisConnection,
  device: string,
  candidate: AcapCandidate,
) => connection.installCatalogApplication(device, candidate);

export const updateApplication = (
  connection: AxisConnection,
  device: string,
  app: Application,
  candidate: AcapCandidate,
) => connection.updateApplication(device, app, candidate);

export const fetchApplicationSdks = (
  connection: AxisConnection,
  device: string,
) => connection.callWS("device/application-sdks", { device });

export const fetchApplicationPolicy = (
  connection: AxisConnection,
  device: string,
  onWarning?: CacheWarning,
) =>
  connection.callWS(
    "device/application-policy",
    { device },
    undefined,
    onWarning,
  );

export const setApplicationPolicy = (
  connection: AxisConnection,
  device: string,
  previous: boolean,
  value: boolean,
) =>
  connection.callWS("device/application-policy-set", {
    device,
    previous,
    value,
    confirmed: true,
  });

export const removeApplicationLicense = (
  connection: AxisConnection,
  device: string,
  app: Application,
) =>
  connection.callWS("device/application-license-remove", {
    device,
    package: app.name,
    version: app.version,
    status: app.status,
    license_status: app.license_status,
    confirmed: true,
  });

export const uploadApplicationLicense = (
  connection: AxisConnection,
  device: string,
  app: Application,
  file: File,
) => connection.uploadLicense(device, app, file);

export const installApplication = (
  connection: AxisConnection,
  device: string,
  file: File,
) => connection.installApplication(device, file);

export const controlApplication = (
  connection: AxisConnection,
  device: string,
  app: Application,
  action: ApplicationAction,
) =>
  connection.callWS("device/application-action", {
    device,
    action,
    package: app.name,
    version: app.version,
    status: app.status,
    confirmed: true,
  });
export type OnlineFirmwareResult = {
  model: string;
  installed: string;
  version: string;
  url: string;
  checked_at: number | null;
  attempted_at: number | null;
  error: string;
  comparison: "newer" | "not_newer" | "unknown";
  /** The model's release downloads, oldest request first, one per release. */
  downloads: FirmwareDownload[];
};
export type FirmwareDownload = {
  version: string;
  stage: "queued" | "downloading" | "downloaded" | "failed";
  filename: string;
  received: number;
  total: number | null;
  error: string;
};
export type PublishedRelease = { version: string; published: string };
export type FirmwareReleases = {
  device: string;
  model: string;
  url: string;
  releases: PublishedRelease[];
  error: string;
};
export type OnlineFirmwareSnapshot = {
  devices: Record<string, OnlineFirmwareResult>;
  checking: boolean;
  error: string;
  folder: string | null;
};
