import type { AppState } from "../controllers/app-state";
import type { AxisConnection } from "../data/connection";
import {
  readInterface,
  readConfigurationResource,
  discoverMdnsSd,
  readFirmware,
  readPortStates,
  restartDevice,
  firmwareAction,
  setManagedPort,
  setMdnsSdSetting,
  setPirSensitivity,
  setPortConfiguration,
  setPortState,
  type Device,
  type FirmwareAction,
  type FirmwareInfo,
  type FirmwareImage,
  type FirmwareMatch,
  type FirmwareOptions,
  type ManagedPortSnapshot,
  type MdnsSdSettings,
  type ConfigurationResource,
  type MdnsSdDiscoveredDevice,
} from "../data/devices";
import type {
  DeviceViews,
  ReadKey,
  StatusView,
} from "../controllers/device-views";

export function interfaceView(
  name: string,
): "Applications" | StatusView | null {
  if (name === "applications") return "Applications";
  if (name === "api_discovery") return "APIs";
  return name === "basic_device_info" ? "Health" : null;
}

export function configurationApiName(id: string): string {
  if (id === "mdnssd") return "mDNS-SD";
  if (id === "basic-device-info") return "Basic Device Info";
  return (
    id
      .split(/[-_.]+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ") || id
  );
}

export function interfacePresentation(
  name: string,
  configurationApiId?: string,
): { title: string; description?: string; source?: string } {
  if (name === "basic_device_info")
    return {
      title: "Basic Device Info",
      description: "Device information",
      source: "CGI",
    };
  if (name === "device_configuration.basic_device_info")
    return {
      title: "Basic Device Info configuration",
      description: "Anonymous access (read-only)",
      source: "Device Configuration",
    };
  if (name === "device_configuration.mdnssd")
    return { title: "mDNS-SD", source: "Device Configuration" };
  if (name === "device_configuration")
    return { title: "Device Configuration APIs" };
  if (configurationApiId || name.startsWith("device_configuration.")) {
    const id = configurationApiId || name.slice("device_configuration.".length);
    const title = configurationApiName(id);
    return { title: title || name, source: "Device Configuration" };
  }
  return { title: name };
}

export function isFirmwareInfo(value: unknown): value is FirmwareInfo {
  if (
    !value ||
    typeof value !== "object" ||
    !("status" in value) ||
    !("versions" in value) ||
    !Array.isArray(value.versions) ||
    !value.versions.every((version: unknown) => typeof version === "string") ||
    !value.status ||
    typeof value.status !== "object"
  )
    return false;
  const status = value.status as Record<string, unknown>;
  return (
    typeof status.active_firmware_version === "string" &&
    (status.active_firmware_part === null ||
      typeof status.active_firmware_part === "string") &&
    ["inactive_firmware_version", "pending_commit", "last_upgrade_at"].every(
      (key) => status[key] === null || typeof status[key] === "string",
    ) &&
    (status.is_committed === null ||
      typeof status.is_committed === "boolean") &&
    (status.time_to_rollback === null ||
      typeof status.time_to_rollback === "number")
  );
}

export function mdnsSdSettings(value: unknown): MdnsSdSettings | null {
  if (!value || typeof value !== "object" || !("0" in value)) return null;
  const item = value["0"];
  if (
    !item ||
    typeof item !== "object" ||
    !("enabled" in item) ||
    !("friendly_name" in item) ||
    typeof item.enabled !== "boolean" ||
    typeof item.friendly_name !== "string"
  )
    return null;
  return { enabled: item.enabled, friendly_name: item.friendly_name };
}

export function formatPirSensitivity(value: number): string {
  return String(Number(value.toFixed(2)));
}

export const portSettingFields: {
  key: string;
  label: string;
  options?: string[];
  integer?: boolean;
}[] = [
  { key: "direction", label: "Direction", options: ["input", "output"] },
  { key: "usage", label: "Usage" },
  { key: "input_name", label: "Input name" },
  {
    key: "input_trigger",
    label: "Input trigger condition",
    options: ["open", "closed"],
  },
  { key: "output_name", label: "Output name" },
  {
    key: "output_active",
    label: "Active output condition",
    options: ["open", "closed"],
  },
  {
    key: "output_button",
    label: "Output button",
    options: ["none", "pulse", "actinact"],
  },
  { key: "output_delay_time", label: "Output delay (seconds)", integer: true },
  {
    key: "output_mode",
    label: "Output mode",
    options: ["monostable", "bistable"],
  },
  { key: "output_pulse_time", label: "Output pulse time", integer: true },
];

export const managedPortFields = [
  { key: "name", label: "Name" },
  { key: "usage", label: "Usage" },
  { key: "direction", label: "Direction", options: ["input", "output"] },
  {
    key: "normal_state",
    label: "Normal circuit state",
    options: ["open", "closed"],
  },
];

export type PortEdit = {
  serial: string;
  id: string;
  configurable: boolean;
  previous: Record<string, string>;
  values: Record<string, string>;
  managedPrevious?: ManagedPortSnapshot;
};

export function portChanges(edit: PortEdit): Record<string, string> {
  return Object.fromEntries(
    Object.entries(edit.values).filter(
      ([key, value]) => value !== edit.previous[key],
    ),
  );
}

export function validPortChanges(edit: PortEdit): boolean {
  return Object.entries(portChanges(edit)).every(([key, value]) => {
    const field = (
      edit.managedPrevious ? managedPortFields : portSettingFields
    ).find((entry) => entry.key === key);
    return (
      !!field &&
      Object.hasOwn(edit.previous, key) &&
      (edit.configurable ||
        (key !== "direction" && (edit.managedPrevious || key !== "usage"))) &&
      (!field.options || field.options.includes(value)) &&
      (!("integer" in field) || !field.integer || /^-?\d+$/.test(value))
    );
  });
}

type InterfacesState = {
  selected: string | null;
  detailsOpen: boolean;
  eventTopic: string | null;
  eventSearch: string;
  configurationApi: string | null;
  configurationApiPage: boolean;
  showDiscoveryApis: boolean;
  showConfigurationApis: boolean;
  configurationSearch: string;
  configurationRaw: boolean;
  configurationApiRaw: boolean;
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
};

type InterfacesHost = {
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

export class InterfacesController {
  private portActionGeneration = 0;
  private firmwareActionGeneration = 0;
  private configurationResourceGeneration = 0;
  private mdnsScanGeneration = 0;

  readonly state: InterfacesState = {
    selected: null,
    detailsOpen: false,
    eventTopic: null,
    eventSearch: "",
    configurationApi: null,
    configurationApiPage: false,
    showDiscoveryApis: true,
    showConfigurationApis: true,
    configurationSearch: "",
    configurationRaw: false,
    configurationApiRaw: false,
    configurationResource: null,
    restartConfirming: false,
    restartPending: false,
    restartMessage: "",
    restartFailed: false,
    mdnsEdit: null,
    mdnsPending: false,
    mdnsMessage: "",
    mdnsFailed: false,
    mdnsScanServices: "",
    mdnsScanSeconds: "5",
    mdnsScanConfirming: false,
    mdnsScanPending: false,
    mdnsScanSerial: null,
    mdnsScanError: "",
    mdnsScanResults: null,
    pirEdit: null,
    pirPending: false,
    pirMessage: "",
    pirFailed: false,
    portEdit: null,
    portPending: false,
    portMessage: "",
    portFailed: false,
    firmwarePending: false,
    firmwareConfirm: null,
    firmwareMessage: "",
    firmwareFailed: false,
    firmwareFile: null,
    firmwareImage: null,
    firmwareFileError: "",
    firmwareUpgradeOpen: false,
    firmwareDragging: false,
    firmwareMode: "none",
    firmwareCommit: "default",
    firmwareRollback: "default",
  };

  constructor(
    private readonly connection: AxisConnection,
    private readonly views: DeviceViews,
    private readonly host: InterfacesHost,
    readonly firmwareMatches: (serial: string) => FirmwareMatch[] = () => [],
  ) {}

  update(patch: Partial<InterfacesState>): void {
    if (
      patch.detailsOpen === false ||
      ("selected" in patch && patch.selected !== this.state.selected)
    ) {
      this.state.eventTopic = null;
      this.state.eventSearch = "";
      this.state.configurationApi = null;
      this.state.configurationApiPage = false;
      this.state.configurationSearch = "";
      this.state.configurationRaw = false;
      this.state.configurationApiRaw = false;
      this.state.configurationResource = null;
      this.configurationResourceGeneration++;
      this.state.mdnsEdit = null;
      this.state.mdnsMessage = "";
      this.state.mdnsScanServices = "";
      this.state.mdnsScanSeconds = "5";
      this.state.mdnsScanConfirming = false;
      this.state.mdnsScanError = "";
      this.state.mdnsScanResults = null;
      this.mdnsScanGeneration++;
      this.state.pirEdit = null;
      this.state.pirMessage = "";
      this.state.portEdit = null;
      this.state.portMessage = "";
      this.state.firmwareConfirm = null;
      this.state.firmwareFile = null;
      this.state.firmwareImage = null;
      this.state.firmwareFileError = "";
      this.state.firmwareUpgradeOpen = false;
      this.state.firmwareDragging = false;
      this.state.firmwareMessage = "";
      this.firmwareActionGeneration++;
      this.portActionGeneration++;
    }
    Object.assign(this.state, patch);
    this.host.syncLoading();
    this.host.requestUpdate();
  }

  readKey(name: string): ReadKey {
    return `interface:${name}`;
  }

  hide(): void {
    this.update({ detailsOpen: false });
  }

  reset(): void {
    this.update({
      selected: null,
      detailsOpen: false,
      restartConfirming: false,
      restartMessage: "",
    });
  }

  syncDialog(visible: boolean): void {
    const active = Boolean(
      visible &&
      this.state.detailsOpen &&
      this.state.selected &&
      (this.host.state.deviceView === "Interfaces" ||
        this.host.state.deviceView === "APIs"),
    );
    this.host
      .root()
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.interface-details",
      )
      ?.syncOpen(active);
    this.host
      .root()
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.event-instance-details",
      )
      ?.syncOpen(
        active &&
          this.state.selected === "event_instances" &&
          this.state.eventTopic !== null,
      );
    this.host
      .root()
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.configuration-api-details",
      )
      ?.syncOpen(
        Boolean(
          visible &&
          this.state.configurationApi !== null &&
          ((active && this.state.selected === "device_configuration") ||
            (this.host.state.deviceView === "APIs" &&
              this.state.configurationApiPage)),
        ),
      );
    this.host
      .root()
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.firmware-upgrade",
      )
      ?.syncOpen(
        active &&
          this.state.selected === "firmware_management" &&
          this.state.firmwareUpgradeOpen,
      );
  }

  openFirmwareUpgrade = (): void => {
    this.update({
      firmwareUpgradeOpen: true,
      firmwareConfirm: null,
      firmwareMessage: "",
      firmwareFile: null,
      firmwareImage: null,
      firmwareFileError: "",
      firmwareMode: "none",
      firmwareCommit: "default",
      firmwareRollback: "default",
      firmwareDragging: false,
    });
  };

  closeFirmwareUpgrade = (): void => {
    if (this.state.firmwarePending) return;
    this.update({
      firmwareUpgradeOpen: false,
      firmwareConfirm: null,
      firmwareFile: null,
      firmwareImage: null,
      firmwareFileError: "",
      firmwareDragging: false,
    });
    void this.host
      .updateComplete()
      .then(() =>
        this.host
          .root()
          .querySelector<HTMLElement>(".firmware-upgrade-trigger")
          ?.focus(),
      );
  };

  selectFirmwareFile(files: FileList | null): void {
    if (!files || files.length === 0 || this.state.firmwarePending) return;
    const file = files[0];
    if (
      files.length !== 1 ||
      !file.name.toLowerCase().endsWith(".bin") ||
      file.size === 0 ||
      file.size > 1024 * 1024 * 1024
    ) {
      this.update({
        firmwareFile: null,
        firmwareImage: null,
        firmwareFileError:
          "Choose one non-empty .bin file up to 1024 MB (1 GiB).",
      });
      return;
    }
    this.update({
      firmwareFile: file,
      firmwareImage: null,
      firmwareFileError: "",
    });
  }

  openEvent = (topic: string): void => {
    this.update({ eventTopic: topic });
  };

  closeEvent = (): void => {
    const topic = this.state.eventTopic;
    this.update({ eventTopic: null });
    void this.host.updateComplete().then(() => {
      const root = this.host.root();
      const button = Array.from(
        root.querySelectorAll<HTMLElement>("axis-button[data-event-topic]"),
      ).find((item) => item.dataset.eventTopic === topic);
      (
        button ??
        root.querySelector<HTMLElement>(
          "axis-dialog.interface-details axis-button",
        )
      )?.focus();
    });
  };

  openConfigurationApi = (id: string): void => {
    this.configurationResourceGeneration++;
    this.update({
      configurationApi: id,
      configurationApiRaw: false,
      configurationResource: null,
    });
  };

  openConfigurationApiFromPage = (id: string): void => {
    this.openConfigurationApi(id);
    this.update({ configurationApiPage: true });
  };

  closeConfigurationApi = (): void => {
    const id = this.state.configurationApi;
    const fromPage = this.state.configurationApiPage;
    this.configurationResourceGeneration++;
    this.update({
      configurationApi: null,
      configurationApiPage: false,
      configurationApiRaw: false,
      configurationResource: null,
    });
    void this.host.updateComplete().then(() => {
      const root = this.host.root();
      const button = Array.from(
        root.querySelectorAll<HTMLElement>(
          "axis-button[data-configuration-api]",
        ),
      ).find((item) => item.dataset.configurationApi === id);
      (
        button ??
        root.querySelector<HTMLElement>(
          fromPage
            ? ".api-source-filters input"
            : "axis-dialog.interface-details axis-button",
        )
      )?.focus();
    });
  };

  refreshConfigurationCatalog(serial: string): Promise<void> {
    return this.read(serial, "device_configuration");
  }

  async readConfigurationResource(
    serial: string,
    apiId: string,
    version: string,
    kind: ConfigurationResource,
  ): Promise<void> {
    const generation = ++this.configurationResourceGeneration;
    this.update({ configurationResource: { kind, pending: true } });
    try {
      const result = await readConfigurationResource(
        this.connection,
        serial,
        apiId,
        version,
        kind,
      );
      if (generation === this.configurationResourceGeneration)
        this.update({
          configurationResource: { kind, pending: false, result },
        });
    } catch (error) {
      if (generation === this.configurationResourceGeneration)
        this.update({
          configurationResource: {
            kind,
            pending: false,
            error: (error as Error).message,
          },
        });
    }
  }

  show = async (
    serial: string,
    name: string,
    forceRefresh = false,
  ): Promise<void> => {
    const view = interfaceView(name);
    if (view) {
      const opening =
        view === "Applications"
          ? this.host.openApplications(serial)
          : this.host.showView(serial, view, forceRefresh);
      void this.host
        .updateComplete()
        .then(() =>
          this.host
            .root()
            .querySelector<HTMLElement>(".device-views axis-button.active")
            ?.focus(),
        );
      return opening;
    }
    const refresh =
      forceRefresh || (this.state.detailsOpen && this.state.selected === name);
    this.host.state.selected = serial;
    this.host.state.deviceView =
      this.host.state.deviceView === "APIs" ? "APIs" : "Interfaces";
    this.update({ selected: name, detailsOpen: true });
    const key = this.readKey(name);
    if (!refresh && this.views.pending(serial, key)) return;
    if (
      !refresh &&
      (this.views.data(serial).interfaceResults?.has(name) ||
        this.views.resultRefresh(serial, name)?.error)
    ) {
      this.host.state.error = "";
      return;
    }
    this.host.state.error = "";
    await this.read(serial, name);
  };

  private async read(serial: string, name: string): Promise<void> {
    let portStates: Record<string, boolean> | undefined;
    let portStateError = "";
    await this.views.read(
      serial,
      this.readKey(name),
      async () => {
        const result =
          name === "firmware_management"
            ? await readFirmware(this.connection, serial)
            : await readInterface(this.connection, serial, name);
        if (
          name === "port_cgi" &&
          result !== null &&
          typeof result === "object" &&
          !Array.isArray(result) &&
          Object.values(result).some(
            (item) =>
              item !== null &&
              typeof item === "object" &&
              "direction" in item &&
              item.direction === "output",
          )
        ) {
          try {
            const states = await readPortStates(this.connection, serial);
            if (
              states === null ||
              typeof states !== "object" ||
              Array.isArray(states) ||
              Object.values(states).some((state) => typeof state !== "boolean")
            )
              throw new Error("Invalid output state response.");
            portStates = states;
          } catch (error) {
            portStateError = (error as Error).message;
          }
        } else if (name === "port_cgi") {
          portStates = {};
        }
        return result;
      },
      (result) => {
        const interfaceResults = new Map(
          this.views.data(serial).interfaceResults,
        );
        interfaceResults.set(name, result);
        this.views.setData(serial, {
          ...this.views.data(serial),
          interfaceResults,
          ...(name === "port_cgi" ? { portStates, portStateError } : {}),
        });
      },
      () => this.host.exists(serial),
    );
  }

  changeMdns(
    serial: string,
    previous: MdnsSdSettings,
    change:
      | { field: "enabled"; value: boolean }
      | { field: "friendly_name"; value: string },
  ): void {
    const current =
      this.state.mdnsEdit?.serial === serial ? this.state.mdnsEdit : null;
    const snapshot = current?.previous ?? { ...previous };
    const values = {
      ...(current?.values ?? snapshot),
      [change.field]: change.value,
    };
    this.update({
      mdnsEdit:
        values.enabled === snapshot.enabled &&
        values.friendly_name === snapshot.friendly_name
          ? null
          : { serial, previous: snapshot, values, conflict: false },
      mdnsMessage: "",
    });
  }

  cancelMdns = (): void => {
    const edit = this.state.mdnsEdit;
    const field =
      edit && edit.values.enabled !== edit.previous.enabled
        ? "enabled"
        : "friendly_name";
    this.update({ mdnsEdit: null, mdnsMessage: "" });
    void this.host
      .updateComplete()
      .then(() =>
        this.host
          .root()
          .querySelector<HTMLInputElement>(`[data-mdns-field="${field}"]`)
          ?.focus(),
      );
  };

  async saveMdns(field: "enabled" | "friendly_name"): Promise<void> {
    const edit = this.state.mdnsEdit;
    const name = "device_configuration.mdnssd";
    if (
      !edit ||
      edit.conflict ||
      edit.values[field] === edit.previous[field] ||
      this.state.mdnsPending
    )
      return;
    if (this.views.resultStatus(edit.serial, name) !== "fresh") {
      this.update({
        mdnsMessage: "Refresh mDNS-SD settings before saving.",
        mdnsFailed: true,
      });
      return;
    }
    this.update({ mdnsPending: true, mdnsMessage: "" });
    try {
      await setMdnsSdSetting(
        this.connection,
        edit.serial,
        field,
        edit.previous,
        edit.values[field],
      );
      if (this.state.mdnsEdit === edit)
        this.update({
          mdnsMessage: "mDNS-SD change accepted.",
          mdnsFailed: false,
        });
    } catch (error) {
      if (this.state.mdnsEdit === edit)
        this.update({
          mdnsMessage: (error as Error).message,
          mdnsFailed: true,
        });
    } finally {
      this.views.invalidateResult(edit.serial, name);
      await this.read(edit.serial, name);
      if (this.state.mdnsEdit === edit) {
        const other = field === "enabled" ? "friendly_name" : "enabled";
        const otherChanged = edit.values[other] !== edit.previous[other];
        const current = mdnsSdSettings(
          this.views.data(edit.serial).interfaceResults?.get(name),
        );
        if (!otherChanged) {
          this.update({ mdnsEdit: null });
        } else if (
          current &&
          this.views.resultStatus(edit.serial, name) === "fresh" &&
          current[other] === edit.previous[other]
        ) {
          this.update({
            mdnsEdit: {
              serial: edit.serial,
              previous: { ...current },
              values: { ...current, [other]: edit.values[other] },
              conflict: false,
            },
          });
        } else {
          this.update({
            mdnsEdit: {
              ...edit,
              values: current
                ? { ...current, [other]: edit.values[other] }
                : edit.values,
              conflict: true,
            },
            mdnsMessage: `${this.state.mdnsFailed ? `${this.state.mdnsMessage} ` : ""}Another unsaved change needs review. Discard it and review the current settings before editing again.`,
            mdnsFailed: true,
          });
        }
      }
      this.update({ mdnsPending: false });
    }
  }

  async scanMdns(serial: string): Promise<void> {
    const seconds = Number(this.state.mdnsScanSeconds);
    if (
      this.state.mdnsScanPending ||
      !this.state.mdnsScanConfirming ||
      !/^\d+$/.test(this.state.mdnsScanSeconds) ||
      !Number.isInteger(seconds) ||
      seconds < 1 ||
      seconds > 15
    )
      return;
    const services = this.state.mdnsScanServices
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const generation = ++this.mdnsScanGeneration;
    this.update({
      mdnsScanPending: true,
      mdnsScanSerial: serial,
      mdnsScanConfirming: false,
      mdnsScanError: "",
      mdnsScanResults: null,
    });
    try {
      const results = await discoverMdnsSd(
        this.connection,
        serial,
        services,
        seconds,
      );
      if (generation === this.mdnsScanGeneration)
        this.update({ mdnsScanResults: results });
    } catch (error) {
      if (generation === this.mdnsScanGeneration)
        this.update({ mdnsScanError: (error as Error).message });
    } finally {
      this.update({ mdnsScanPending: false, mdnsScanSerial: null });
    }
  }

  editPir(serial: string, id: string, previous: number): void {
    this.update({
      pirEdit: {
        serial,
        id,
        previous,
        value: formatPirSensitivity(previous),
      },
      pirMessage: "",
    });
    void this.host
      .updateComplete()
      .then(() =>
        this.host
          .root()
          .querySelector<HTMLInputElement>("[data-pir-slider]")
          ?.focus(),
      );
  }

  cancelPir(): void {
    const id = this.state.pirEdit?.id;
    this.update({ pirEdit: null, pirMessage: "" });
    void this.host.updateComplete().then(() =>
      Array.from(
        this.host.root().querySelectorAll<HTMLElement>("[data-pir-edit]"),
      )
        .find((button) => button.dataset.pirEdit === id)
        ?.focus(),
    );
  }

  changePir(value: string, rounded = false): void {
    if (!this.state.pirEdit) return;
    this.state.pirEdit.value = value;
    this.update({
      pirMessage: rounded ? "Sensitivity rounded to two decimal places." : "",
      pirFailed: false,
    });
  }

  async savePir(): Promise<void> {
    const edit = this.state.pirEdit;
    if (!edit || this.state.pirPending) return;
    const value = Number(edit.value);
    if (
      !edit.value.trim() ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 1
    ) {
      this.update({
        pirMessage: "Enter a sensitivity from 0 to 1.",
        pirFailed: true,
      });
      return;
    }
    if (
      this.views.resultStatus(edit.serial, "pir_sensor_configuration") !==
      "fresh"
    ) {
      this.update({
        pirMessage: "Refresh the sensor before saving.",
        pirFailed: true,
      });
      return;
    }
    this.update({ pirPending: true, pirMessage: "" });
    try {
      await setPirSensitivity(
        this.connection,
        edit.serial,
        Number(edit.id),
        edit.previous,
        value,
      );
      if (this.state.pirEdit === edit)
        this.update({
          pirEdit: null,
          pirMessage:
            "Sensitivity change accepted. The device may round the value.",
          pirFailed: false,
        });
    } catch (error) {
      if (this.state.pirEdit === edit)
        this.update({
          pirEdit: null,
          pirMessage: (error as Error).message,
          pirFailed: true,
        });
    } finally {
      this.views.invalidateResult(edit.serial, "pir_sensor_configuration");
      await this.read(edit.serial, "pir_sensor_configuration");
      this.update({ pirPending: false });
    }
  }

  editPort(
    serial: string,
    id: string,
    configurable: boolean,
    previous: Record<string, string>,
    managedPrevious?: ManagedPortSnapshot,
  ): void {
    this.update({
      portEdit: {
        serial,
        id,
        configurable,
        previous: { ...previous },
        values: { ...previous },
        managedPrevious,
      },
      portMessage: "",
    });
    void this.host
      .updateComplete()
      .then(() =>
        this.host
          .root()
          .querySelector<HTMLElement>("[data-port-field]")
          ?.focus(),
      );
  }

  cancelPort(): void {
    const id = this.state.portEdit?.id;
    this.update({ portEdit: null, portMessage: "" });
    void this.host.updateComplete().then(() =>
      Array.from(
        this.host.root().querySelectorAll<HTMLElement>("[data-port-edit]"),
      )
        .find((button) => button.dataset.portEdit === id)
        ?.focus(),
    );
  }

  changePort(key: string, value: string): void {
    if (!this.state.portEdit) return;
    this.state.portEdit.values[key] = value;
    this.update({ portMessage: "", portFailed: false });
  }

  async savePort(): Promise<void> {
    const edit = this.state.portEdit;
    if (!edit || this.state.portPending) return;
    const settings = portChanges(edit);
    if (!Object.keys(settings).length || !validPortChanges(edit)) {
      this.update({
        portMessage: "Enter valid port settings.",
        portFailed: true,
      });
      return;
    }
    const name = edit.managedPrevious ? "io_port_management" : "port_cgi";
    if (this.views.resultStatus(edit.serial, name) !== "fresh") {
      this.update({
        portMessage: "Refresh the port before saving.",
        portFailed: true,
      });
      return;
    }
    this.update({ portPending: true, portMessage: "" });
    try {
      if (edit.managedPrevious)
        await setManagedPort(
          this.connection,
          edit.serial,
          edit.id,
          edit.managedPrevious,
          settings,
        );
      else
        await setPortConfiguration(
          this.connection,
          edit.serial,
          edit.id,
          edit.previous,
          edit.configurable,
          settings,
        );
      if (this.state.portEdit === edit)
        this.update({
          portEdit: null,
          portMessage: "Port configuration change accepted.",
          portFailed: false,
        });
    } catch (error) {
      if (this.state.portEdit === edit)
        this.update({
          portEdit: null,
          portMessage: (error as Error).message,
          portFailed: true,
        });
    } finally {
      this.views.invalidateResult(edit.serial, name);
      await this.read(edit.serial, name);
      this.update({ portPending: false });
    }
  }

  async togglePort(
    serial: string,
    id: string,
    previous: boolean,
  ): Promise<void> {
    if (
      this.state.portPending ||
      this.state.portEdit ||
      this.views.resultStatus(serial, "port_cgi") !== "fresh" ||
      this.views.data(serial).portStates?.[id] !== previous
    )
      return;
    const generation = ++this.portActionGeneration;
    this.update({ portPending: true, portMessage: "" });
    try {
      await setPortState(this.connection, serial, id, previous);
      if (this.portActionGeneration === generation)
        this.update({
          portMessage: "Output change accepted.",
          portFailed: false,
        });
    } catch (error) {
      if (this.portActionGeneration === generation)
        this.update({
          portMessage: (error as Error).message,
          portFailed: true,
        });
    } finally {
      this.views.invalidateResult(serial, "port_cgi");
      await this.read(serial, "port_cgi");
      this.update({ portPending: false });
    }
  }

  async toggleManagedPort(
    serial: string,
    id: string,
    previous: ManagedPortSnapshot,
  ): Promise<void> {
    if (
      this.state.portPending ||
      this.state.portEdit ||
      this.views.resultStatus(serial, "io_port_management") !== "fresh" ||
      previous.readonly ||
      previous.direction !== "output" ||
      !["open", "closed"].includes(previous.state) ||
      !["open", "closed"].includes(previous.normal_state)
    )
      return;
    const generation = ++this.portActionGeneration;
    this.update({ portPending: true, portMessage: "" });
    try {
      await setManagedPort(this.connection, serial, id, previous, {
        state: previous.state === "open" ? "closed" : "open",
      });
      if (this.portActionGeneration === generation)
        this.update({
          portMessage: "Output change accepted.",
          portFailed: false,
        });
    } catch (error) {
      if (this.portActionGeneration === generation)
        this.update({
          portMessage: (error as Error).message,
          portFailed: true,
        });
    } finally {
      this.views.invalidateResult(serial, "io_port_management");
      await this.read(serial, "io_port_management");
      this.update({ portPending: false });
    }
  }

  close = (): void => {
    const name = this.state.selected;
    this.hide();
    void this.host.updateComplete().then(() =>
      Array.from(
        this.host
          .root()
          .querySelectorAll<HTMLElement>("axis-button[data-interface]"),
      )
        .find((button) => button.dataset.interface === name)
        ?.focus(),
    );
  };

  restart = async (device: Device): Promise<void> => {
    if (this.state.restartPending || !this.state.restartConfirming) return;
    this.update({ restartPending: true, restartMessage: "" });
    this.host.state.loading = null;
    try {
      await restartDevice(this.connection, device.serial);
      this.update({
        restartMessage: "Restart requested.",
        restartFailed: false,
      });
    } catch (error) {
      this.update({
        restartMessage: (error as Error).message,
        restartFailed: true,
      });
    } finally {
      this.host.invalidate(device.serial);
      this.update({
        selected: null,
        restartConfirming: false,
        restartPending: false,
      });
    }
  };

  firmwareWrite = async (serial: string): Promise<void> => {
    const action = this.state.firmwareConfirm;
    const value = this.views
      .data(serial)
      .interfaceResults?.get("firmware_management");
    if (
      !action ||
      this.state.firmwarePending ||
      !isFirmwareInfo(value) ||
      (action === "upgrade" && value.status.is_committed === false) ||
      this.views.resultStatus(serial, "firmware_management") !== "fresh"
    )
      return;
    const previous = {
      active_firmware_version: value.status.active_firmware_version,
      active_firmware_part: value.status.active_firmware_part,
      inactive_firmware_version: value.status.inactive_firmware_version,
      is_committed: value.status.is_committed,
      pending_commit: value.status.pending_commit,
      last_upgrade_at: value.status.last_upgrade_at,
    };
    const file = this.state.firmwareFile;
    const image = this.state.firmwareImage;
    const generation = this.firmwareActionGeneration;
    if (
      action === "upgrade" &&
      ((!image &&
        (!file ||
          !file.name.toLowerCase().endsWith(".bin") ||
          !file.size ||
          file.size > 1024 * 1024 * 1024)) ||
        !/^(default|never|[0-9]+)$/.test(this.state.firmwareRollback))
    ) {
      this.update({
        firmwareFileError:
          "Choose a non-empty .bin file up to 1 GiB and a valid rollback value.",
      });
      return;
    }
    this.update({ firmwarePending: true, firmwareMessage: "" });
    try {
      if (action === "upgrade" && (file || image)) {
        const options: FirmwareOptions = {
          previous,
          factory_default_mode: this.state.firmwareMode,
          auto_commit: this.state.firmwareCommit,
          auto_rollback: this.state.firmwareRollback,
        };
        if (image)
          await this.connection.upgradeCatalogFirmware(serial, image, options);
        else if (file)
          await this.connection.upgradeFirmware(serial, file, options);
      } else if (action !== "upgrade") {
        await firmwareAction(
          this.connection,
          serial,
          action,
          previous,
          this.state.firmwareMode === "hard" ? "hard" : "soft",
        );
      }
      if (generation === this.firmwareActionGeneration)
        this.update({
          firmwareMessage:
            "Firmware operation requested. Check the device status after it reconnects.",
          firmwareFailed: false,
        });
    } catch (error) {
      if (generation === this.firmwareActionGeneration)
        this.update({
          firmwareMessage: (error as Error).message,
          firmwareFailed: true,
        });
    } finally {
      this.host.invalidate(serial, true);
      this.views.invalidateResult(serial, "firmware_management");
      this.update({
        firmwareConfirm: null,
        firmwareFile: null,
        firmwareImage: null,
        firmwarePending: false,
        firmwareUpgradeOpen: false,
        firmwareDragging: false,
      });
      await this.read(serial, "firmware_management");
      if (action === "upgrade")
        void this.host
          .updateComplete()
          .then(() =>
            this.host
              .root()
              .querySelector<HTMLElement>(".firmware-upgrade-trigger")
              ?.focus(),
          );
    }
  };
}
