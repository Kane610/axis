import { observeFields } from "../controllers/observe-fields";
import { LatestRequest } from "../controllers/latest-request";
import { restoreFocus } from "../components/focus";
import { capitalize } from "../format";
import type { AxisConnection } from "../data/connection";
import {
  readInterface,
  readConfigurationResource,
  readFirmware,
  readPortStates,
  restartDevice,
  type Device,
  type DeviceInterface,
  type FirmwareMatch,
  type ConfigurationResource,
} from "../data/devices";
import type {
  DeviceViews,
  ReadKey,
  StatusView,
} from "../controllers/device-views";
import type {
  InterfaceContext,
  InterfacesHost,
  InterfacesState,
} from "./interface-state";
import { FirmwareController } from "./interface-firmware";
import { InterfaceMethodsController } from "./interface-methods";
import { MdnsSdController } from "./interface-mdnssd";
import { PirController } from "./interface-pir";
import { EMPTY_SIREN_DRAFT, SirenController } from "./interface-siren";
import {
  EMPTY_SIREN_CONFIG_DRAFT,
  EMPTY_SIREN_CONFIG_FUNCTION_DRAFT,
  EMPTY_SIREN_CONFIG_PROFILE_DRAFT,
  SirenConfigController,
} from "./interface-siren-config";
import { PortController } from "./interface-ports";

export function interfaceView(
  name: string,
): "Applications" | StatusView | null {
  if (name === "applications") return "Applications";
  if (name === "api_discovery") return "APIs";
  return name === "basic_device_info" ? "Health" : null;
}

/** A readable name for an API's ID, such as "Siren and Light". */
export function configurationApiName(id: string): string {
  if (id === "mdnssd") return "mDNS-SD";
  return (
    id
      .split(/[-_.]+/)
      .filter(Boolean)
      .map((word) => (word === "and" ? word : capitalize(word)))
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
  if (name === "device_configuration.siren_and_light")
    return {
      title: "Siren and light configuration",
      source: "Device Configuration",
    };
  if (name === "device_configuration")
    return { title: "Device Configuration APIs" };
  if (configurationApiId || name.startsWith("device_configuration.")) {
    const id = configurationApiId || name.slice("device_configuration.".length);
    const title = configurationApiName(id);
    return { title: title || name, source: "Device Configuration" };
  }
  return { title: name };
}

/** One fact about how the library sees an interface, for its list row. */
export type InterfaceFact = {
  state: "yes" | "no" | "failed" | "unknown";
  text: string;
};

/** What an interface is: its source, API and version, without the item count. */
export function interfaceIdentity(item: DeviceInterface): string {
  const presentation = interfacePresentation(
    item.name,
    item.configuration_api_id,
  );
  const id = item.configuration_api_id || item.api_id;
  const version = item.api_version ? `v${item.api_version}` : "";
  return [
    presentation.description,
    presentation.source,
    [id, version].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * An interface list row's two lines: what the interface is (source, API and
 * version, item count), then the library's view of it in a fixed order
 * (availability when unknown, initialized, advertised, probed).
 */
export function interfaceSummary(item: DeviceInterface): {
  identity: string;
  facts: InterfaceFact[];
} {
  const presentation = interfacePresentation(
    item.name,
    item.configuration_api_id,
  );
  const id = item.configuration_api_id || item.api_id;
  const version = item.api_version ? `v${item.api_version}` : "";
  const api = id
    ? [id, version].filter(Boolean).join(" ")
    : ["No API reported", version].filter(Boolean).join(" · ");
  const items =
    item.items === null || item.items === undefined
      ? "items unknown"
      : `${item.items} ${item.items === 1 ? "item" : "items"}`;
  const identity =
    item.name === "firmware_management" && !item.supported
      ? "Legacy upgrades available; modern firmware controls are not advertised."
      : [presentation.description, presentation.source, api, items]
          .filter(Boolean)
          .join(" · ");
  const unknown = item.availability === "unknown";
  const facts: InterfaceFact[] = [];
  if (unknown)
    facts.push({
      state: "unknown",
      text:
        item.discovery_error === "authentication"
          ? "Availability unknown; authentication required"
          : item.discovery_error === "permission"
            ? "Availability unknown; discovery permission denied"
            : "Availability unknown",
    });
  facts.push(
    item.initialized
      ? { state: "yes", text: "Initialized" }
      : { state: "no", text: "Not initialized" },
    unknown
      ? { state: "unknown", text: "Advertisement unknown" }
      : item.listed
        ? { state: "yes", text: "Advertised" }
        : { state: "no", text: "Not advertised" },
    !item.probe_attempted
      ? { state: "no", text: "Not probed" }
      : item.probe_succeeded
        ? { state: "yes", text: "Probe succeeded" }
        : { state: "failed", text: "Probe failed" },
  );
  return { identity, facts };
}

/** Owns interface state; its editors use it as their InterfaceContext. */
export class InterfacesController implements InterfaceContext {
  private readonly configurationResourceRequest = new LatestRequest();
  readonly mdns: MdnsSdController;
  readonly pir: PirController;
  readonly ports: PortController;
  readonly siren: SirenController;
  readonly sirenConfig: SirenConfigController;
  readonly firmware: FirmwareController;
  readonly methods: InterfaceMethodsController;

  /** Replaced, never changed in place, so assigning it re-renders. */
  state: InterfacesState = {
    selected: null,
    detailsOpen: false,
    eventTopic: null,
    eventSearch: "",
    configurationApi: null,
    configurationApiPage: false,
    showDiscoveryApis: true,
    showConfigurationApis: true,
    apiSearch: "",
    interfaceSearch: "",
    configurationSearch: "",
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
    sirenDraft: EMPTY_SIREN_DRAFT,
    sirenPending: false,
    sirenMessage: "",
    sirenFailed: false,
    sirenConfigDraft: EMPTY_SIREN_CONFIG_DRAFT,
    sirenConfigSetting: null,
    sirenConfigProfileDraft: EMPTY_SIREN_CONFIG_PROFILE_DRAFT,
    sirenConfigFunctionDraft: EMPTY_SIREN_CONFIG_FUNCTION_DRAFT,
    sirenConfigRemoving: null,
    sirenConfigPending: false,
    sirenConfigMessage: "",
    sirenConfigFailed: false,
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
    firmwareDowngrade: false,
    firmwareOptionsOpen: false,
  };

  constructor(
    readonly connection: AxisConnection,
    readonly views: DeviceViews,
    readonly host: InterfacesHost,
    readonly firmwareMatches: (serial: string) => FirmwareMatch[] = () => [],
  ) {
    observeFields(this, ["state"], () => host.requestUpdate());
    this.mdns = new MdnsSdController(this);
    this.pir = new PirController(this);
    this.ports = new PortController(this);
    this.siren = new SirenController(this);
    this.sirenConfig = new SirenConfigController(this);
    this.firmware = new FirmwareController(this);
    this.methods = new InterfaceMethodsController(this);
  }

  update(patch: Partial<InterfacesState>): void {
    let reset: Partial<InterfacesState> = {};
    if (
      patch.detailsOpen === false ||
      ("selected" in patch && patch.selected !== this.state.selected)
    ) {
      this.configurationResourceRequest.cancel();
      this.methods.reset();
      this.methods.search = "";
      reset = {
        eventTopic: null,
        eventSearch: "",
        configurationApi: null,
        configurationApiPage: false,
        configurationSearch: "",
        configurationResource: null,
        ...this.mdns.discard(),
        ...this.pir.discard(),
        ...this.ports.discard(),
        ...this.siren.discard(),
        ...this.sirenConfig.discard(),
        ...this.firmware.discard(),
      };
    }
    this.state = { ...this.state, ...reset, ...patch };
    this.host.syncLoading();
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
      apiSearch: "",
      interfaceSearch: "",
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
        "axis-dialog.interface-method",
      )
      ?.syncOpen(active && this.methods.method !== null);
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

  openEvent = (topic: string): void => {
    this.update({ eventTopic: topic });
  };

  closeEvent = (): void => {
    const topic = this.state.eventTopic;
    this.update({ eventTopic: null });
    restoreFocus(this.host.updateComplete(), () => this.host.root(), {
      selector: "axis-button[data-event-topic]",
      attribute: "data-event-topic",
      value: topic,
      fallback: "axis-dialog.interface-details axis-button",
    });
  };

  openConfigurationApi = (id: string): void => {
    this.configurationResourceRequest.cancel();
    this.update({
      configurationApi: id,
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
    this.configurationResourceRequest.cancel();
    this.update({
      configurationApi: null,
      configurationApiPage: false,
      configurationResource: null,
    });
    restoreFocus(this.host.updateComplete(), () => this.host.root(), {
      selector: "axis-button[data-configuration-api]",
      attribute: "data-configuration-api",
      value: id,
      fallback: fromPage
        ? ".api-source-filters input"
        : "axis-dialog.interface-details axis-button",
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
    const generation = this.configurationResourceRequest.start();
    this.update({ configurationResource: { kind, pending: true } });
    try {
      const result = await readConfigurationResource(
        this.connection,
        serial,
        apiId,
        version,
        kind,
      );
      if (generation())
        this.update({
          configurationResource: { kind, pending: false, result },
        });
    } catch (error) {
      if (generation())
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
      restoreFocus(
        this.host.updateComplete(),
        () => this.host.root(),
        ".device-dialog .view-tabs axis-button.active",
      );
      return opening;
    }
    const refresh =
      forceRefresh || (this.state.detailsOpen && this.state.selected === name);
    this.host.state.selected = serial;
    this.host.state.deviceView =
      this.host.state.deviceView === "APIs" ? "APIs" : "Interfaces";
    this.update({ selected: name, detailsOpen: true });
    void this.methods.describe(name);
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

  /** Read an interface result for the editors and the details view. */
  async read(serial: string, name: string): Promise<void> {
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

  close = (): void => {
    const name = this.state.selected;
    this.hide();
    restoreFocus(this.host.updateComplete(), () => this.host.root(), {
      selector: "axis-button[data-interface]",
      attribute: "data-interface",
      value: name,
    });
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
}
