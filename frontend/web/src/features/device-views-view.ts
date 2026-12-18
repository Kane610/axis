import type { AppState } from "../controllers/app-state";
import { html, nothing } from "lit";
import type {
  Device,
  DeviceInterface,
  ManagedPortSnapshot,
} from "../data/devices";
import { deviceName } from "../device-name";
import { sortByName } from "../components/axis-button-list";
import {
  deviceViewLabel,
  type DeviceViews,
  type StatusView,
} from "../controllers/device-views";
import {
  configurationApiName,
  interfaceView,
  interfacePresentation,
  type InterfacesController,
} from "./interfaces";
import { renderInterfaceItems } from "./interface-item-views";
import type { OnlineFirmwareController } from "./firmware-online";
import { DeviceFirmwareView } from "./device-firmware-view";
import { DeviceMdnsSdView } from "./device-mdnssd-view";
import {
  eventTopicLabel,
  renderEventInstances,
  isConfigurationApi,
  renderConfigurationApis,
  renderConfigurationApiDetails,
  renderEventDefinition,
  renderTemperatureControl,
  documentationUrl,
  outcome,
} from "./device-views-renderers";

/** What the interface details dialog needs to render one result. */
type InterfaceContext = {
  device: Device;
  connected: boolean;
  pending: boolean;
  name: string;
  result: unknown;
};

/**
 * How the interface details dialog presents one interface. Interfaces without
 * an entry use DEFAULT_INTERFACE: a read-only description, then the reported
 * fields or JSON.
 */
type InterfaceDefinition = {
  /** Shown first in the details dialog. */
  description: string;
  /** What selecting the interface button does, in its description. */
  opens: string;
  /** Write outcomes and read errors shown above the result. */
  notices?(device: Device): unknown;
  /** A child dialog is open over the details dialog. */
  covered?(): boolean;
  /** The result, once read; defaults to the reported fields or JSON. */
  render?(context: InterfaceContext): unknown;
};

const DEFAULT_INTERFACE: InterfaceDefinition = {
  description: "Read-only device interface data.",
  opens: "Opens read-only details",
};

export type ViewHost = {
  online: OnlineFirmwareController;
  /** Shell state: connection, selected device and view, loading, error. */
  readonly state: AppState;
  showView(serial: string, view: StatusView, refresh?: boolean): Promise<void>;
  readonly eventContext: HTMLElement;
};

export class DeviceViewsView {
  constructor(
    private readonly views: DeviceViews,
    private readonly interfaces: InterfacesController,
    private readonly host: ViewHost,
  ) {}

  private readonly mdnsSd = new DeviceMdnsSdView(
    this.views,
    this.interfaces,
    this.host,
  );
  private readonly firmware = new DeviceFirmwareView(
    this.views,
    this.interfaces,
    this.host,
  );

  /** The presentation of an interface, or the read-only default. */
  private definition(name: string): InterfaceDefinition {
    return Object.hasOwn(this.definitions, name)
      ? this.definitions[name]
      : DEFAULT_INTERFACE;
  }

  /** Reported fields, with the editors an interface offers, or JSON. */
  private readonly renderItems = (
    { name, result }: InterfaceContext,
    editors: {
      pir?: Parameters<typeof renderInterfaceItems>[2];
      ports?: Parameters<typeof renderInterfaceItems>[3];
    } = {},
  ) =>
    renderInterfaceItems(name, result, editors.pir, editors.ports) ??
    html`<pre>${JSON.stringify(result, null, 2)}</pre>`;

  /** Whether edits can start: connected, idle, and read this session. */
  private editable(
    { device, connected, pending, name }: InterfaceContext,
    busy: boolean,
  ): boolean {
    return (
      connected &&
      !pending &&
      !busy &&
      this.views.resultStatus(device.serial, name) === "fresh"
    );
  }

  private portControls(context: InterfaceContext) {
    const { device } = context;
    return {
      states: this.views.data(device.serial).portStates,
      enabled: this.editable(context, this.interfaces.state.portPending),
      edit:
        this.interfaces.state.portEdit?.serial === device.serial
          ? this.interfaces.state.portEdit
          : null,
      start: (
        id: string,
        configurable: boolean,
        previous: Record<string, string>,
        managedPrevious?: ManagedPortSnapshot,
      ) =>
        this.interfaces.ports.edit(
          device.serial,
          id,
          configurable,
          previous,
          managedPrevious,
        ),
      change: (key: string, value: string) =>
        this.interfaces.ports.change(key, value),
      save: () => void this.interfaces.ports.save(),
      cancel: () => this.interfaces.ports.cancel(),
      toggle: (id: string, previous: boolean) =>
        void this.interfaces.ports.toggle(device.serial, id, previous),
      toggleManaged: (id: string, previous: ManagedPortSnapshot) =>
        void this.interfaces.ports.toggleManaged(device.serial, id, previous),
    };
  }

  private readonly portDefinition: InterfaceDefinition = {
    description:
      "Configure I/O ports and control outputs. Output state is shown as last read; refresh to check for external changes.",
    opens: "Opens read-only details",
    notices: () =>
      outcome(
        this.interfaces.state.portMessage,
        this.interfaces.state.portFailed,
      ),
    render: (context) =>
      this.renderItems(context, { ports: this.portControls(context) }),
  };

  /** Interfaces whose dialog differs from the read-only default. */
  private readonly definitions: Record<string, InterfaceDefinition> = {
    device_configuration: {
      ...DEFAULT_INTERFACE,
      covered: () => this.interfaces.state.configurationApi !== null,
      render: ({ result }) =>
        renderConfigurationApis(
          result,
          this.interfaces.state.configurationApi,
          this.interfaces.state.configurationRaw,
          this.interfaces.state.configurationSearch,
          this.interfaces.openConfigurationApi,
          () =>
            this.interfaces.update({
              configurationRaw: !this.interfaces.state.configurationRaw,
            }),
          (value) => this.interfaces.update({ configurationSearch: value }),
          this.host.eventContext,
        ),
    },
    "device_configuration.mdnssd": {
      description: "View and configure mDNS-SD settings.",
      opens: "Opens mDNS-SD settings",
      notices: () =>
        outcome(
          this.interfaces.state.mdnsMessage,
          this.interfaces.state.mdnsFailed,
        ),
      render: ({ device, connected, result }) =>
        this.mdnsSd.renderMdnsSd(device, connected, result),
    },
    event_instances: {
      description: "Read-only event definitions, not live events.",
      opens: "Opens read-only details",
      covered: () => this.interfaces.state.eventTopic !== null,
      render: ({ result }) =>
        renderEventInstances(
          result,
          this.interfaces.openEvent,
          this.interfaces.state.eventTopic,
          this.host.eventContext,
          this.interfaces.state.eventSearch,
          (value) => this.interfaces.update({ eventSearch: value }),
        ),
    },
    firmware_management: {
      description: "Read and manage the device firmware.",
      opens: "Opens firmware upgrades",
      notices: () =>
        outcome(
          this.interfaces.state.firmwareMessage,
          this.interfaces.state.firmwareFailed,
        ),
      covered: () => this.interfaces.state.firmwareUpgradeOpen,
      render: ({ device, connected, result }) =>
        this.firmware.renderFirmware(device, connected, result),
    },
    io_port_management: {
      ...this.portDefinition,
      opens: "Opens port controls",
    },
    pir_sensor_configuration: {
      description: "View and configure PIR sensor sensitivity.",
      opens: "Opens read-only details",
      notices: () =>
        outcome(
          this.interfaces.state.pirMessage,
          this.interfaces.state.pirFailed,
        ),
      render: (context) =>
        this.renderItems(context, {
          pir: {
            enabled: this.editable(context, this.interfaces.state.pirPending),
            edit:
              this.interfaces.state.pirEdit?.serial === context.device.serial
                ? this.interfaces.state.pirEdit
                : null,
            start: (id: string, previous: number) =>
              this.interfaces.pir.edit(context.device.serial, id, previous),
            change: (value: string, rounded?: boolean) =>
              this.interfaces.pir.change(value, rounded),
            save: () => void this.interfaces.pir.save(),
            cancel: () => this.interfaces.pir.cancel(),
          },
        }),
    },
    port_cgi: {
      ...this.portDefinition,
      notices: (device) => {
        const error = this.views.data(device.serial).portStateError;
        return html`${
          error
            ? html`<p class="error" role="alert">
                Could not read output states: ${error}
              </p>`
            : nothing
        }${this.portDefinition.notices?.(device)}`;
      },
    },
    temperature_control: {
      ...DEFAULT_INTERFACE,
      render: ({ result }) => renderTemperatureControl(result),
    },
  };

  renderInterfaceDialog(device: Device, connected: boolean) {
    const name = this.interfaces.state.selected;
    const interfaceItem = this.views
      .data(device.serial)
      .interfaces?.find((item) => item.name === name);
    const displayName = name
      ? interfacePresentation(name, interfaceItem?.configuration_api_id).title
      : "";
    const pending = name
      ? this.views.pending(device.serial, this.interfaces.readKey(name))
      : false;
    const error = name
      ? this.views.resultRefresh(device.serial, name)?.error
      : "";
    const results = this.views.data(device.serial).interfaceResults;
    const eventTopic = this.interfaces.state.eventTopic;
    const events = results?.get("event_instances");
    const eventFound =
      eventTopic !== null &&
      events !== null &&
      typeof events === "object" &&
      !Array.isArray(events) &&
      Object.hasOwn(events, eventTopic);
    const event = eventFound
      ? Object.entries(events).find(([topic]) => topic === eventTopic)?.[1]
      : undefined;
    const eventLabel = eventTopic !== null ? eventTopicLabel(eventTopic) : null;
    const configurationId = this.interfaces.state.configurationApi;
    const catalog = results?.get("device_configuration");
    const configurationValue =
      configurationId !== null &&
      catalog &&
      typeof catalog === "object" &&
      !Array.isArray(catalog)
        ? Object.entries(catalog).find(([id]) => id === configurationId)?.[1]
        : undefined;
    const configurationEntry = isConfigurationApi(configurationValue)
      ? configurationValue
      : null;
    const definition = name ? this.definition(name) : DEFAULT_INTERFACE;
    return html`
      <axis-dialog
        class="interface-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"interface-details-dialog"}
        .heading=${name ? `Interface: ${displayName}` : "Interface details"}
        .covered=${definition.covered?.() ?? false}
        .autofocusClose=${true}
        .closeDisabled=${this.interfaces.state.firmwarePending}
        @axis-close=${this.interfaces.close}
        @axis-cancel=${this.interfaces.close}
        .extraControls=${html`
          <axis-button
            .busy=${pending}
            ?disabled=${!connected || pending || !name || this.interfaces.state.mdnsPending || this.interfaces.state.mdnsScanPending || this.interfaces.state.pirPending || this.interfaces.state.portPending || this.interfaces.state.firmwarePending}
            @click=${() => name && this.interfaces.show(device.serial, name, true)}
            >Refresh interface</axis-button
          >
        `}
        .content=${html`
          <p>${definition.description}</p>
          ${definition.notices?.(device) ?? nothing}
          ${pending && !(name && results?.has(name)) ? html`<p role="status">Reading interface…</p>` : nothing}
          ${
            error
              ? html`<p class="error" role="alert">${error}</p>
                  <axis-button
                    ?disabled=${!connected || pending}
                    @click=${() => name && this.interfaces.show(device.serial, name, true)}
                    >Retry ${displayName}</axis-button
                  >`
              : nothing
          }
          ${
            name && results?.has(name)
              ? (definition.render ?? this.renderItems)({
                  device,
                  connected,
                  pending,
                  name,
                  result: results.get(name),
                })
              : nothing
          }
        `}
      ></axis-dialog>
      <axis-dialog
        class="configuration-api-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"configuration-api-details-dialog"}
        .heading=${configurationEntry ? `API: ${configurationApiName(configurationEntry.api_id)} (${configurationEntry.major_version})` : "API details"}
        .autofocusClose=${true}
        @axis-close=${this.interfaces.closeConfigurationApi}
        @axis-cancel=${this.interfaces.closeConfigurationApi}
        .content=${
          configurationEntry
            ? renderConfigurationApiDetails(
                configurationEntry,
                this.interfaces.state.configurationApiRaw,
                () =>
                  this.interfaces.update({
                    configurationApiRaw:
                      !this.interfaces.state.configurationApiRaw,
                  }),
                connected,
                this.interfaces.state.configurationResource,
                (kind) =>
                  void this.interfaces.readConfigurationResource(
                    device.serial,
                    configurationEntry.api_id,
                    configurationEntry.major_version,
                    kind,
                  ),
              )
            : html`<p>This API is no longer reported.</p>`
        }
      ></axis-dialog>
      ${this.firmware.renderFirmwareUpgrade(device, connected)}
      <axis-dialog
        class="event-instance-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-instance-details-dialog"}
        .heading=${eventLabel ? `Event: ${eventLabel.title}` : "Event details"}
        .extraHeader=${
          eventLabel?.subtitle
            ? html`<p class="application-meta">${eventLabel.subtitle}</p>`
            : nothing
        }
        .autofocusClose=${true}
        @axis-close=${this.interfaces.closeEvent}
        @axis-cancel=${this.interfaces.closeEvent}
        .content=${
          eventFound
            ? html`<p>Read-only event definition, not a live event.</p>
                ${renderEventDefinition(event)}`
            : html`<p>This event is no longer reported.</p>`
        }
      ></axis-dialog>
    `;
  }

  renderSavedView(device: Device, connected: boolean) {
    if (this.host.state.deviceView === "Health") {
      const error = this.views.refresh(device.serial, "Health")?.error;
      return html`
        ${
          error
            ? html`<p class="error" role="alert">${error}</p>
                <axis-button
                  ?disabled=${!connected || this.host.state.loading === "view"}
                  @click=${() => this.host.showView(device.serial, "Health", true)}
                  >Retry device information</axis-button
                >`
            : nothing
        }
        <axis-device-health
          .device=${device}
          .health=${this.views.data(device.serial).health ?? null}
          .loading=${this.host.state.loading === "view"}
        ></axis-device-health>
      `;
    }
    const { apis, interfaces } = this.views.data(device.serial);
    const configurationAdvertised = apis?.some(
      (api) => api.id === "device-config",
    );
    const configurationCatalog = this.views
      .data(device.serial)
      .interfaceResults?.get("device_configuration");
    const configurationEntries =
      configurationAdvertised &&
      configurationCatalog &&
      typeof configurationCatalog === "object" &&
      !Array.isArray(configurationCatalog)
        ? Object.entries(configurationCatalog)
        : [];
    const configurationError = this.views.resultRefresh(
      device.serial,
      "device_configuration",
    )?.error;
    const apiRows = [
      ...(this.interfaces.state.showDiscoveryApis
        ? (apis ?? []).map((api) => ({
            source: "discovery" as const,
            name: api.name || api.id,
            api,
          }))
        : []),
      ...(this.interfaces.state.showConfigurationApis
        ? configurationEntries.flatMap(([id, api]) =>
            isConfigurationApi(api)
              ? [
                  {
                    source: "configuration" as const,
                    name: configurationApiName(api.api_id),
                    id,
                    api,
                  },
                ]
              : [],
          )
        : []),
    ];
    const sortedInterfaces = sortByName(
      interfaces ?? [],
      (item) =>
        interfacePresentation(item.name, item.configuration_api_id).title,
    );
    const availableInterfaces = sortedInterfaces.filter(
      (item) =>
        item.supported ||
        item.availability === "unknown" ||
        item.name === "firmware_management",
    );
    const unsupportedInterfaces = sortedInterfaces.filter(
      (item) =>
        !item.supported &&
        item.availability !== "unknown" &&
        item.name !== "firmware_management",
    );
    const renderInterface = (item: DeviceInterface) => {
      const presentation = interfacePresentation(
        item.name,
        item.configuration_api_id,
      );
      const destination = interfaceView(item.name);
      const unknown = item.availability === "unknown";
      const availability = unknown
        ? item.discovery_error === "authentication"
          ? "Availability unknown; authentication required"
          : item.discovery_error === "permission"
            ? "Availability unknown; discovery permission denied"
            : "Availability unknown"
        : item.supported
          ? "Supported"
          : "Unsupported";
      const details = [
        item.name === "firmware_management" && !item.supported
          ? "Legacy upgrades available; modern firmware controls are not advertised."
          : presentation.source
            ? [
                presentation.description,
                presentation.source,
                item.api_version ? `v${item.api_version}` : "",
                availability,
                `API: ${item.configuration_api_id || item.api_id || "Not reported"}`,
              ]
                .filter(Boolean)
                .join(" · ")
            : `${availability} — API: ${item.api_id || "Not reported"} — Version ${item.api_version || "Unknown"}`,
        `${item.initialized ? "Initialized" : "Not initialized"} — ${item.items ?? "Unknown"} items — ${unknown ? "Advertisement unknown" : item.listed ? "Advertised" : "Not advertised"}`,
        `${destination ? `Opens ${deviceViewLabel(destination)}` : this.definition(item.name).opens} — ${item.probe_attempted ? (item.probe_succeeded ? "Probe succeeded" : "Probe failed") : "Not probed"}`,
      ];
      return html`<li>
        <axis-button
          data-interface=${item.name}
          aria-label=${presentation.title}
          title=${details.join(". ")}
          class=${item.name === "applications" ? "application-trigger" : item.name === "api_discovery" ? "api-trigger" : ""}
          .pressed=${this.interfaces.state.selected === item.name}
          .busy=${this.views.pending(device.serial, this.interfaces.readKey(item.name))}
          ?disabled=${!connected || (!item.supported && !unknown && item.name !== "firmware_management") || this.interfaces.state.restartPending}
          @click=${() => this.interfaces.show(device.serial, item.name)}
        >
          <span class="application-info">
            <span class="view-label">
              ${presentation.title}
              ${
                destination
                  ? nothing
                  : html`<axis-view-status
                      aria-hidden="true"
                      .state=${this.views.resultStatus(device.serial, item.name)}
                      .refreshedAt=${this.views.resultRefresh(device.serial, item.name)?.refreshedAt ?? null}
                    ></axis-view-status>`
              }
            </span>
            ${details.map((detail) => html`<span class="application-meta">${detail}</span>`)}
          </span>
        </axis-button>
      </li>`;
    };
    return html`
      <axis-card>
        ${
          this.host.state.deviceView === "APIs"
            ? html`<div class="api-heading">
                <h3>APIs</h3>
                <div
                  class="api-source-filters"
                  role="group"
                  aria-label="API sources"
                >
                  <label
                    ><input
                      type="checkbox"
                      .checked=${this.interfaces.state.showDiscoveryApis}
                      @change=${(event: Event) => this.interfaces.update({ showDiscoveryApis: (event.target as HTMLInputElement).checked })}
                    />
                    API Discovery</label
                  >
                  <label
                    ><input
                      type="checkbox"
                      .checked=${this.interfaces.state.showConfigurationApis}
                      @change=${(event: Event) => this.interfaces.update({ showConfigurationApis: (event.target as HTMLInputElement).checked })}
                    />
                    Device Configuration</label
                  >
                </div>
              </div>`
            : html`<h3>${this.host.state.deviceView}</h3>`
        }
        ${
          this.host.state.deviceView === "APIs" &&
          this.views.refresh(device.serial, "APIs")?.error
            ? html`<p class="error" role="alert">
                  ${this.views.refresh(device.serial, "APIs")?.error}
                </p>
                <axis-button
                  ?disabled=${!connected || this.host.state.loading === "view"}
                  @click=${() => this.host.showView(device.serial, "APIs", true)}
                  >Retry APIs</axis-button
                >`
            : nothing
        }
        ${this.host.state.deviceView === "APIs" && apis?.length === 0 ? html`<p>No APIs reported by the device.</p>` : nothing}
        ${
          this.host.state.deviceView === "APIs" &&
          !this.interfaces.state.showDiscoveryApis &&
          !this.interfaces.state.showConfigurationApis
            ? html`<p>Enable a source to see its APIs.</p>`
            : nothing
        }
        ${
          this.host.state.deviceView === "APIs" &&
          configurationAdvertised &&
          configurationError
            ? html`<p class="error" role="alert">
                  Device Configuration discovery failed: ${configurationError}
                </p>
                <axis-button
                  ?disabled=${!connected || this.views.pending(device.serial, this.interfaces.readKey("device_configuration"))}
                  @click=${() => this.interfaces.refreshConfigurationCatalog(device.serial)}
                  >Retry Device Configuration</axis-button
                >`
            : nothing
        }
        ${
          this.host.state.deviceView === "APIs" &&
          configurationAdvertised &&
          this.views.pending(
            device.serial,
            this.interfaces.readKey("device_configuration"),
          )
            ? html`<p role="status">Reading Device Configuration APIs…</p>`
            : nothing
        }
        ${
          this.host.state.deviceView === "APIs" &&
          configurationAdvertised &&
          configurationCatalog !== undefined &&
          (!configurationCatalog ||
            typeof configurationCatalog !== "object" ||
            Array.isArray(configurationCatalog) ||
            configurationEntries.some(([, api]) => !isConfigurationApi(api)))
            ? html`<p>
                Some Device Configuration API data could not be displayed. Open
                Device Configuration APIs in Interfaces to inspect the raw data.
              </p>`
            : nothing
        }
        ${
          this.host.state.deviceView === "Interfaces" &&
          this.views.refresh(device.serial, "Interfaces")?.error
            ? html`<p class="error" role="alert">
                  ${this.views.refresh(device.serial, "Interfaces")?.error}
                </p>
                <axis-button
                  ?disabled=${!connected || this.host.state.loading === "view" || this.interfaces.state.restartPending}
                  @click=${() => this.host.showView(device.serial, "Interfaces", true)}
                  >Retry interfaces</axis-button
                >`
            : nothing
        }
        ${this.host.state.deviceView === "Interfaces" && interfaces?.length === 0 ? html`<p>No interfaces reported by the device.</p>` : nothing}
        ${
          this.host.state.deviceView === "Interfaces"
            ? html`
                ${
                  this.interfaces.state.restartConfirming
                    ? html`<p>
                          Restart ${deviceName(device)} (${device.serial})?
                        </p>
                        <div class="actions">
                          <axis-button
                            variant="brand"
                            .busy=${this.interfaces.state.restartPending}
                            ?disabled=${this.interfaces.state.restartPending || !connected}
                            @click=${() => this.interfaces.restart(device)}
                            >Confirm restart</axis-button
                          >
                          <axis-button
                            ?disabled=${this.interfaces.state.restartPending}
                            @click=${() => this.interfaces.update({ restartConfirming: false })}
                            >Cancel</axis-button
                          >
                        </div>`
                    : html`<axis-button
                        ?disabled=${!connected || this.interfaces.state.restartPending}
                        @click=${() => {
                          this.interfaces.update({ restartMessage: "" });
                          this.interfaces.update({ restartConfirming: true });
                        }}
                        >Restart device</axis-button
                      >`
                }
                ${
                  this.interfaces.state.restartMessage
                    ? html`<p
                        role=${this.interfaces.state.restartFailed ? "alert" : "status"}
                      >
                        ${this.interfaces.state.restartMessage}
                      </p>`
                    : nothing
                }
              `
            : nothing
        }
        ${
          this.host.state.deviceView === "Interfaces" &&
          availableInterfaces.length
            ? html`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"Interfaces"}
                .items=${availableInterfaces.map(renderInterface)}
              ></axis-button-list>`
            : nothing
        }
        ${
          this.host.state.deviceView === "Interfaces" &&
          unsupportedInterfaces.length
            ? html`<details class="unsupported-interfaces">
                <summary>
                  Unsupported interfaces (${unsupportedInterfaces.length})
                </summary>
                <axis-button-list
                  .eventContext=${this.host.eventContext}
                  .label=${"Unsupported interfaces"}
                  .items=${unsupportedInterfaces.map(renderInterface)}
                ></axis-button-list>
              </details>`
            : nothing
        }
        ${
          this.host.state.deviceView === "APIs" && apis
            ? html`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"APIs"}
                .items=${sortByName(apiRows, (row) => row.name).map((row) => {
                  if (row.source === "configuration") {
                    const { api, id } = row;
                    return html`<li>
                      <axis-button
                        data-configuration-api=${id}
                        @click=${() => this.interfaces.openConfigurationApiFromPage(id)}
                      >
                        <span class="application-info">
                          <span>${row.name}</span>
                          <span class="application-meta">
                            Device Configuration · ID: ${api.api_id} — Version
                            ${typeof api.version === "string" && api.version ? api.version : api.major_version}
                            — Status:
                            ${typeof api.state === "string" && api.state ? api.state : "Unknown"}
                          </span>
                          <span class="application-meta"
                            >Opens discovery details</span
                          >
                        </span>
                      </axis-button>
                    </li>`;
                  }
                  const { api } = row;
                  const name =
                    api.interface_name ||
                    (api.id
                      ? interfaces?.find(
                          (item) => item.api_id === api.id && item.supported,
                        )?.name
                      : undefined);
                  const destination = name ? interfaceView(name) : null;
                  const url = documentationUrl(api.doc_link);
                  const action = name
                    ? destination
                      ? `Opens ${deviceViewLabel(destination)}`
                      : name === "io_port_management"
                        ? `Opens port controls: ${name}`
                        : `Opens read-only details: ${name}`
                    : url
                      ? api.doc_link
                      : "Documentation unavailable";
                  return html`<li>
                    <axis-button
                      data-interface=${name ?? nothing}
                      aria-label=${name ? api.name || api.id : nothing}
                      title=${name ? action : nothing}
                      href=${!name && url ? url.href : nothing}
                      target=${!name && url ? "_blank" : nothing}
                      rel=${!name && url ? "noopener noreferrer" : nothing}
                      .busy=${Boolean(name && this.views.pending(device.serial, this.interfaces.readKey(name)))}
                      ?disabled=${name ? !connected || this.interfaces.state.restartPending : !url}
                      @click=${() => name && this.interfaces.show(device.serial, name)}
                    >
                      <span class="application-info">
                        <span class="view-label">
                          ${api.name || api.id}
                          ${
                            name && !destination
                              ? html`<axis-view-status
                                  aria-hidden="true"
                                  .state=${this.views.resultStatus(device.serial, name)}
                                  .refreshedAt=${this.views.resultRefresh(device.serial, name)?.refreshedAt ?? null}
                                ></axis-view-status>`
                              : nothing
                          }
                        </span>
                        <span class="application-meta">
                          API Discovery · ID: ${api.id} — Version
                          ${api.version || "Unknown"} — Status:
                          ${api.status || "Unknown"}
                        </span>
                        <span class="application-meta"> ${action} </span>
                      </span>
                    </axis-button>
                  </li>`;
                })}
              ></axis-button-list>`
            : nothing
        }
      </axis-card>
    `;
  }
}
