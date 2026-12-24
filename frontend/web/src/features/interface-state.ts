/**
 * State and context shared by the interfaces controller and the editors in its
 * details dialog (mDNS-SD, PIR sensors, I/O ports, sirens, device services and
 * firmware). Each editor
 * keeps its fields in the one interfaces state, so the dialog renders from one
 * object, and reads results through the controller's cache.
 */
import type { AppState } from "../controllers/app-state";
import type { DeviceViews, StatusView } from "../controllers/device-views";
import type { AxisConnection } from "../data/connection";
import type {
  FirmwareAction,
  FirmwareImage,
  MdnsSdDiscoveredDevice,
  MdnsSdSettings,
  ConfigurationResource,
} from "../data/devices";
import type { PortEdit } from "./interface-ports";
import type { ServiceState } from "./interface-service";
import type { SirenDraft } from "./interface-siren";
import type {
  SirenConfigDraft,
  SirenConfigFunctionDraft,
  SirenConfigProfileDraft,
  SirenConfigSetting,
} from "./interface-siren-config";

export type InterfacesState = {
  selected: string | null;
  detailsOpen: boolean;
  eventTopic: string | null;
  eventSearch: string;
  configurationApi: string | null;
  configurationApiPage: boolean;
  showDiscoveryApis: boolean;
  showConfigurationApis: boolean;
  /** What was typed over the APIs and Interfaces lists of the open device. */
  apiSearch: string;
  interfaceSearch: string;
  configurationSearch: string;
  configurationResource: {
    kind: ConfigurationResource;
    pending: boolean;
    result?: unknown;
    error?: string;
  } | null;
  restartConfirming: boolean;
  restartPending: boolean;
  restartMessage: string;
  restartFailed: boolean;
  mdnsEdit: {
    serial: string;
    previous: MdnsSdSettings;
    values: MdnsSdSettings;
    conflict: boolean;
  } | null;
  mdnsPending: boolean;
  mdnsMessage: string;
  mdnsFailed: boolean;
  mdnsScanServices: string;
  mdnsScanSeconds: string;
  mdnsScanConfirming: boolean;
  mdnsScanPending: boolean;
  mdnsScanSerial: string | null;
  mdnsScanError: string;
  mdnsScanResults: MdnsSdDiscoveredDevice[] | null;
  pirEdit: {
    serial: string;
    id: string;
    previous: number;
    value: string;
  } | null;
  pirPending: boolean;
  pirMessage: string;
  pirFailed: boolean;
  portEdit: PortEdit | null;
  portPending: boolean;
  portMessage: string;
  portFailed: boolean;
  sirenDraft: SirenDraft;
  sirenPending: boolean;
  sirenMessage: string;
  sirenFailed: boolean;
  sirenConfigDraft: SirenConfigDraft;
  sirenConfigSetting: SirenConfigSetting | null;
  sirenConfigProfileDraft: SirenConfigProfileDraft;
  sirenConfigFunctionDraft: SirenConfigFunctionDraft;
  /** What waits for a confirmed removal, such as profile:Alarm. */
  sirenConfigRemoving: string | null;
  sirenConfigPending: boolean;
  sirenConfigMessage: string;
  sirenConfigFailed: boolean;
  service: ServiceState;
  firmwarePending: boolean;
  firmwareConfirm: FirmwareAction | "upgrade" | null;
  firmwareMessage: string;
  firmwareFailed: boolean;
  firmwareFile: File | null;
  firmwareImage: FirmwareImage | null;
  firmwareFileError: string;
  firmwareUpgradeOpen: boolean;
  firmwareDragging: boolean;
  firmwareMode: "none" | "soft" | "hard";
  firmwareCommit: "never" | "boot" | "started" | "default";
  firmwareRollback: string;
  /** The chosen server image is older than the running firmware. */
  firmwareDowngrade: boolean;
  firmwareOptionsOpen: boolean;
};

export type InterfacesHost = {
  /** Shell state: connection, selected device and view, loading, error. */
  readonly state: AppState;
  exists(serial: string): boolean;
  requestUpdate(): void;
  updateComplete(): Promise<boolean>;
  root(): Pick<ParentNode, "querySelector" | "querySelectorAll">;
  syncLoading(): void;
  openApplications(serial: string): Promise<void>;
  showView(serial: string, view: StatusView, refresh?: boolean): Promise<void>;
  invalidate(serial: string, keepSelectedInterface?: boolean): void;
};

/** What an editor needs from the interfaces controller that owns it. */
export type InterfaceContext = {
  readonly state: InterfacesState;
  readonly connection: AxisConnection;
  readonly views: DeviceViews;
  readonly host: InterfacesHost;
  update(patch: Partial<InterfacesState>): void;
  read(serial: string, name: string): Promise<void>;
  show(serial: string, name: string, forceRefresh?: boolean): Promise<void>;
};
