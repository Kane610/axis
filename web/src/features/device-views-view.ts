import type { AppState } from "../controllers/app-state";
import { css, html, nothing } from "lit";
import type { Device, DeviceInterface } from "../data/devices";
import { deviceName } from "../device-name";
import { sortByName } from "../components/axis-button-list";
import {
  deviceViewLabel,
  type DeviceViews,
  type StatusView,
} from "../controllers/device-views";
import type { ConfigurationResource } from "../data/devices";
import {
  configurationApiName,
  interfaceView,
  interfacePresentation,
  isFirmwareInfo,
  mdnsSdSettings,
  type InterfacesController,
} from "./interfaces";
import type { FirmwareAction } from "../data/devices";
import { renderInterfaceItems } from "./interface-item-views";
import type { OnlineFirmwareController } from "./firmware-online";
import { renderOnlineFirmware } from "./firmware-online-view";

export const deviceViewsStyles = css`
  .event-search,
  .configuration-search {
    display: grid;
    gap: var(--axis-space-1);
    margin-block: var(--axis-space-3);
  }
  .event-search input,
  .configuration-search input {
    box-sizing: border-box;
    inline-size: 100%;
  }
  .event-badges {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-2);
  }
  .event-badge {
    padding: var(--axis-space-1) var(--axis-space-2);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    font-size: 0.875rem;
  }
  .event-items {
    padding-inline-start: var(--axis-space-6);
  }
  .event-items > li + li {
    margin-block-start: var(--axis-space-3);
  }
  .event-items dl {
    margin-block: var(--axis-space-1) 0;
  }
  .interface-item-list {
    display: grid;
    gap: var(--axis-space-2);
    list-style: none;
    margin: 0 0 var(--axis-space-4);
    padding: 0;
  }
  .interface-item-list li {
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    overflow-wrap: anywhere;
  }
  .interface-item-list h4 {
    margin: 0;
  }
  .interface-item-list dl {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    margin-block: var(--axis-space-2) 0;
  }
  .interface-item-list .pir-item {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: var(--axis-space-2);
    padding: 0;
    border: 0;
    background: none;
  }
  .pir-values,
  .pir-controls {
    min-inline-size: 0;
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
  }
  .pir-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .port-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .port-toggle {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .port-toggle input {
    appearance: none;
    box-sizing: border-box;
    inline-size: 2.75rem;
    block-size: 1.5rem;
    border: 1px solid var(--axis-color-border);
    border-radius: 1rem;
    background: var(--axis-color-surface-muted);
    cursor: pointer;
  }
  .port-toggle input::before {
    content: "";
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    margin: 0.1875rem;
    border-radius: 50%;
    background: var(--axis-color-text);
  }
  .port-toggle input:checked {
    background: var(--axis-color-primary);
  }
  .port-toggle input:checked::before {
    transform: translateX(1.25rem);
    background: var(--axis-color-on-primary);
  }
  .port-toggle input:focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: 2px;
  }
  .port-toggle input:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  .pir-controls {
    display: grid;
    align-content: start;
    gap: var(--axis-space-2);
  }
  .pir-controls p {
    margin: 0;
  }
  .pir-controls label {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .pir-controls input:not([type="range"]),
  .pir-controls select {
    box-sizing: border-box;
    max-inline-size: 100%;
    min-inline-size: 0;
  }
  .pir-controls input[type="range"] {
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0;
    border: 0;
    background: transparent;
    accent-color: var(--axis-color-primary);
  }
  .pir-control-value input {
    box-sizing: border-box;
    inline-size: min(100%, 10rem);
  }
  .pir-controls input:focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: 2px;
  }
  .pir-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-2);
  }
  .unsupported-interfaces {
    margin-block-start: var(--axis-space-3);
  }
  .api-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--axis-space-2);
  }
  .api-source-filters {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-3);
  }
  .api-source-filters label {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-1);
  }
`;

export function eventTopicLabel(topic: string): {
  title: string;
  subtitle: string;
} {
  const axis = topic.indexOf("tnsaxis:");
  const onvif = topic.indexOf("tns1:");
  const readable = (part: string) =>
    part
      .replace(/\b(?:tnsaxis|tns1):/g, "")
      .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/\//g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const title = readable(
    axis >= 0
      ? topic.slice(axis + "tnsaxis:".length)
      : onvif >= 0
        ? topic.slice(onvif + "tns1:".length)
        : topic,
  );
  const subtitle =
    axis >= 0 && onvif >= 0
      ? readable(
          topic.slice(onvif + "tns1:".length, axis > onvif ? axis : undefined),
        )
      : "";
  return { title: title || topic, subtitle };
}

function renderEventInstances(
  value: unknown,
  openEvent: (topic: string) => void,
  selected: string | null,
  eventContext: HTMLElement,
  search: string,
  setSearch: (value: string) => void,
) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
  }
  const entries: [string, unknown][] = Object.entries(value);
  if (!entries.length) return html`<p>No event instances reported.</p>`;
  const query = search.trim().toLocaleLowerCase();
  const matches = entries.filter(([topic, data]) => {
    const { title, subtitle } = eventTopicLabel(topic);
    const name = eventName(data);
    return [topic, title, subtitle, name].some((text) =>
      text.toLocaleLowerCase().includes(query),
    );
  });
  return html`
    <p>Select a topic to see its event definition.</p>
    <label class="event-search">
      Search events
      <input
        type="search"
        .value=${search}
        @input=${(event: Event) => setSearch((event.target as HTMLInputElement).value)}
      />
    </label>
    ${matches.length === 0 ? html`<p>No matching event topics.</p>` : nothing}
    <axis-button-list
      .eventContext=${eventContext}
      .label=${"Event topics"}
      .items=${sortByName(
        matches,
        ([topic]) => eventTopicLabel(topic).title,
      ).map(([topic, data]) => {
        const { title, subtitle } = eventTopicLabel(topic);
        const name = eventName(data);
        return html`<li>
          <axis-button
            data-event-topic=${topic}
            .pressed=${selected === topic}
            @click=${() => openEvent(topic)}
            ><span class="application-info">
              <span>${title}</span>
              ${subtitle ? html`<span class="application-meta">${subtitle}</span>` : nothing}
              ${name ? html`<span class="application-meta">${name}</span>` : nothing}
            </span></axis-button
          >
        </li>`;
      })}
    ></axis-button-list>
  `;
}

function isConfigurationApi(value: unknown): value is Record<
  string,
  unknown
> & {
  api_id: string;
  major_version: string;
} {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    "api_id" in value &&
    typeof value.api_id === "string" &&
    "major_version" in value &&
    typeof value.major_version === "string"
  );
}

function renderConfigurationApis(
  value: unknown,
  selected: string | null,
  showRaw: boolean,
  search: string,
  open: (id: string) => void,
  toggleRaw: () => void,
  setSearch: (value: string) => void,
  eventContext: HTMLElement,
) {
  const record =
    value && typeof value === "object" && !Array.isArray(value) ? value : null;
  const entries = record ? Object.entries(record) : [];
  const valid = entries.flatMap(([id, api]) =>
    isConfigurationApi(api) ? [{ id, api }] : [],
  );
  const query = search.trim().toLocaleLowerCase();
  const matches = valid.filter(({ api }) =>
    [
      api.api_id,
      configurationApiName(api.api_id),
      api.major_version,
      api.version,
      api.state,
    ].some(
      (value) =>
        typeof value === "string" && value.toLocaleLowerCase().includes(query),
    ),
  );
  return html`
    <p>Select an API to see its discovery details.</p>
    ${
      valid.length
        ? html`<label class="configuration-search">
            Search APIs
            <input
              type="search"
              .value=${search}
              @input=${(event: Event) => setSearch((event.target as HTMLInputElement).value)}
            />
          </label>`
        : nothing
    }
    ${
      !record || valid.length !== entries.length
        ? html`<p>
            Some API data could not be displayed; inspect the raw data.
          </p>`
        : nothing
    }
    ${
      record && !entries.length
        ? html`<p>No Device Configuration APIs reported.</p>`
        : nothing
    }
    ${
      valid.length && !matches.length ? html`<p>No matching APIs.</p>` : nothing
    }
    ${
      matches.length
        ? html`<axis-button-list
            .eventContext=${eventContext}
            .label=${"Device Configuration APIs"}
            .items=${sortByName(matches, ({ api }) =>
              configurationApiName(api.api_id),
            ).map(
              ({ id, api }) =>
                html`<li>
                  <axis-button
                    data-configuration-api=${id}
                    .pressed=${selected === id}
                    @click=${() => open(id)}
                  >
                    <span class="application-info">
                      <span>${configurationApiName(api.api_id)}</span>
                      <span class="application-meta">
                        ${api.major_version}${typeof api.version === "string" && api.version ? ` · ${api.version}` : ""}${typeof api.state === "string" && api.state ? ` · ${api.state}` : ""}
                      </span>
                    </span>
                  </axis-button>
                </li>`,
            )}
          ></axis-button-list>`
        : nothing
    }
    <div class="actions">
      <axis-button .expanded=${showRaw} @click=${toggleRaw}
        >${showRaw ? "Hide raw data" : "Show raw data"}</axis-button
      >
    </div>
    ${
      showRaw
        ? html`<p>Raw library result; sensitive fields may be omitted.</p>
            <pre>${JSON.stringify(value, null, 2)}</pre>`
        : nothing
    }
  `;
}

function renderConfigurationApiDetails(
  value: Record<string, unknown>,
  showRaw: boolean,
  toggleRaw: () => void,
  connected: boolean,
  resource: {
    kind: ConfigurationResource;
    pending: boolean;
    result?: unknown;
    error?: string;
  } | null,
  read: (kind: ConfigurationResource) => void,
) {
  const fields: [string, string, ConfigurationResource?][] = [
    ["API ID", "api_id"],
    ["Major version", "major_version"],
    ["Version", "version"],
    ["State", "state"],
    ["REST API", "rest_api", "rest_api"],
    ["Documentation", "doc", "doc"],
    ["Model", "model", "model"],
    ["OpenAPI", "rest_openapi", "rest_openapi"],
  ];
  return html`
    <p>
      Discovery details from the last catalog read. Fetching checks the device's
      current advertised paths.
    </p>
    <dl>
      ${fields.map(
        ([label, key, kind]) =>
          html`<dt>${label}</dt>
            <dd>
              ${typeof value[key] === "string" && value[key] ? value[key] : "Not reported"}
              ${
                kind && typeof value[key] === "string" && value[key]
                  ? html`<div>
                      <axis-button
                        ?disabled=${!connected}
                        .busy=${resource?.pending && resource.kind === kind}
                        @click=${() => read(kind)}
                        >Fetch ${label}</axis-button
                      >
                    </div>`
                  : nothing
              }
            </dd>`,
      )}
    </dl>
    ${
      resource
        ? html`<section aria-label="Fetched resource">
            <h3>${fields.find(([, , kind]) => kind === resource.kind)?.[0]}</h3>
            ${
              resource.pending
                ? html`<p role="status">Reading from device…</p>`
                : resource.error
                  ? html`<p class="error" role="alert">${resource.error}</p>`
                  : html`
                      ${
                        resource.kind === "rest_api"
                          ? html`<p>
                              Last fetched REST data; sensitive fields may be
                              omitted.
                            </p>`
                          : nothing
                      }
                      <pre>
${typeof resource.result === "string" ? resource.result : JSON.stringify(resource.result, null, 2)}</pre>
                    `
            }
          </section>`
        : nothing
    }
    <div class="actions">
      <axis-button .expanded=${showRaw} @click=${toggleRaw}
        >${showRaw ? "Hide raw data" : "Show raw data"}</axis-button
      >
    </div>
    ${
      showRaw
        ? html`<p>Raw library result; sensitive fields may be omitted.</p>
            <pre>${JSON.stringify(value, null, 2)}</pre>`
        : nothing
    }
  `;
}

function eventName(value: unknown): string {
  return value &&
    typeof value === "object" &&
    "name" in value &&
    typeof value.name === "string"
    ? value.name
    : "";
}

function renderEventItems(label: string, value: unknown) {
  if (value == null)
    return html`<section>
      <h3>${label}</h3>
      <p>Not reported.</p>
    </section>`;
  if (
    typeof value !== "object" ||
    !("items" in value) ||
    !Array.isArray(value.items)
  )
    return html`<section>
      <h3>${label}</h3>
      <p>Unexpected format; see the raw event definition.</p>
    </section>`;
  if (!value.items.length)
    return html`<section>
      <h3>${label}</h3>
      <p>None reported.</p>
    </section>`;
  return html`
    <section>
      <h3>${label}</h3>
      <ul class="event-items">
        ${value.items.map((item: unknown) => {
          if (!item || typeof item !== "object" || Array.isArray(item))
            return html`<li>
              Unexpected item format; see the raw event definition.
            </li>`;
          const fields: Record<string, unknown> = Object.fromEntries(
            Object.entries(item),
          );
          const text = (value: unknown) =>
            typeof value === "string" && value ? value : "Not reported";
          const values = fields.values;
          return html`<li>
            <strong>${text(fields.nice_name || fields.name)}</strong>
            <dl>
              <dt>Name</dt>
              <dd>${text(fields.name)}</dd>
              <dt>Type</dt>
              <dd>${text(fields.value_type)}</dd>
              <dt>Values</dt>
              <dd>
                ${
                  Array.isArray(values) &&
                  values.every((entry) => typeof entry === "string")
                    ? values.length
                      ? html`<ul>
                          ${values.map((entry) => html`<li>${entry}</li>`)}
                        </ul>`
                      : "None reported"
                    : values == null
                      ? "Not reported"
                      : "Unexpected format; see the raw event definition."
                }
              </dd>
              <dt>Property state</dt>
              <dd>
                ${typeof fields.is_property_state === "boolean" ? (fields.is_property_state ? "Yes" : "No") : "Not reported"}
              </dd>
            </dl>
          </li>`;
        })}
      </ul>
    </section>
  `;
}

function renderEventDefinition(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
  }
  const fields: Record<string, unknown> = Object.fromEntries(
    Object.entries(value),
  );
  const text = (value: unknown) =>
    typeof value === "string" && value ? value : "Not reported";
  const yesNo = (value: unknown) =>
    typeof value === "boolean" ? (value ? "Yes" : "No") : "Not reported";
  return html`
    <div class="event-badges" aria-label="Event status">
      <span class="event-badge">Available: ${yesNo(fields.is_available)}</span>
      <span class="event-badge">Stateful: ${yesNo(fields.stateful)}</span>
      <span class="event-badge">Stateless: ${yesNo(fields.stateless)}</span>
    </div>
    <dl>
      <dt>Name</dt>
      <dd>${text(fields.name)}</dd>
      <dt>Topic</dt>
      <dd>${text(fields.topic)}</dd>
      <dt>Topic filter</dt>
      <dd>${text(fields.topic_filter)}</dd>
      <dt>Application data</dt>
      <dd>${yesNo(fields.is_application_data)}</dd>
    </dl>
    ${renderEventItems("Sources", fields.source)}
    ${renderEventItems("Data", fields.data)}
    <details>
      <summary>Raw event definition</summary>
      <pre>${JSON.stringify(value, null, 2)}</pre>
    </details>
  `;
}

function renderTemperatureControl(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
  }
  const entries: [string, unknown][] = Object.entries(value);
  if (
    entries.some(([id, item]) => {
      const sensor = id.startsWith("Sensor.");
      if (
        (!sensor && !/^(Heater|Fan)\./.test(id)) ||
        !item ||
        typeof item !== "object" ||
        Array.isArray(item)
      )
        return true;
      const types: Record<string, string> = sensor
        ? {
            id: "string",
            name: "string",
            celsius: "number",
            fahrenheit: "number",
          }
        : {
            id: "string",
            status: "string",
            status_raw: "string",
            intensity: "number",
            time_until_stop: "number",
          };
      return Object.entries(item).some(
        ([key, field]) =>
          !Object.hasOwn(types, key) ||
          (field !== null && typeof field !== types[key]),
      );
    })
  ) {
    return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
  }
  if (!entries.length) return html`<p>No temperature devices reported.</p>`;

  const groups = [
    ["Sensor", "Sensors"],
    ["Heater", "Heaters"],
    ["Fan", "Fans"],
  ] as const;
  const text = (value: unknown) =>
    typeof value === "string" && value ? value : "Not reported";
  const number = (value: unknown, unit: string) =>
    typeof value === "number" && Number.isFinite(value)
      ? `${value} ${unit}`
      : "Not reported";

  return html`${groups.map(([prefix, label]) => {
    const items = sortByName(
      entries.filter(([id]) => id.startsWith(`${prefix}.`)),
      ([id, item]) => {
        if (
          prefix === "Sensor" &&
          item &&
          typeof item === "object" &&
          "name" in item &&
          typeof item.name === "string" &&
          item.name
        )
          return item.name;
        return id;
      },
    );
    if (!items.length) return nothing;
    return html`
      <section>
        <h3>${label}</h3>
        <ul class="interface-item-list" role="list" aria-label=${label}>
          ${items.map(([id, item]) => {
            const fields = item as Record<string, unknown>;
            return html`<li>
              <h4>
                ${prefix === "Sensor" && fields.name ? text(fields.name) : id}
              </h4>
              <dl>
                ${
                  prefix === "Sensor"
                    ? html`
                        <dt>ID</dt>
                        <dd>${id}</dd>
                        <dt>Celsius</dt>
                        <dd>${number(fields.celsius, "°C")}</dd>
                        <dt>Fahrenheit</dt>
                        <dd>${number(fields.fahrenheit, "°F")}</dd>
                      `
                    : html`
                        <dt>Status</dt>
                        <dd>${text(fields.status_raw || fields.status)}</dd>
                        <dt>Time until stop after manual activation</dt>
                        <dd>${number(fields.time_until_stop, "seconds")}</dd>
                      `
                }
              </dl>
            </li>`;
          })}
        </ul>
      </section>
    `;
  })}`;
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

type ViewHost = {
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

  private renderMdnsSd(device: Device, connected: boolean, value: unknown) {
    const settings = mdnsSdSettings(value);
    if (!settings) return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
    const state = this.interfaces.state;
    const edit =
      state.mdnsEdit?.serial === device.serial ? state.mdnsEdit : null;
    const changedSinceEdit =
      edit &&
      !state.mdnsPending &&
      (settings.enabled !== edit.previous.enabled ||
        settings.friendly_name !== edit.previous.friendly_name);
    const enabled =
      connected &&
      !state.mdnsPending &&
      !state.mdnsScanPending &&
      !state.mdnsScanConfirming &&
      !edit?.conflict &&
      !changedSinceEdit &&
      this.views.resultStatus(device.serial, "device_configuration.mdnssd") ===
        "fresh";
    const scanSeconds = Number(state.mdnsScanSeconds);
    const validScan =
      /^\d+$/.test(state.mdnsScanSeconds) &&
      scanSeconds >= 1 &&
      scanSeconds <= 15;
    return html`
      <p>
        Settings from the last interface read. Changes are not sent until saved.
      </p>
      <label>
        <input
          type="checkbox"
          data-mdns-field="enabled"
          .checked=${edit && edit.values.enabled !== edit.previous.enabled ? edit.values.enabled : settings.enabled}
          ?disabled=${!enabled}
          @change=${(event: Event) => this.interfaces.changeMdns(device.serial, settings, { field: "enabled", value: (event.target as HTMLInputElement).checked })}
        />
        Enable mDNS-SD
      </label>
      ${
        edit && edit.values.enabled !== edit.previous.enabled
          ? html` ${!edit.values.enabled ? html`<p>Disabling mDNS-SD may make this device harder to discover on the network.</p>` : nothing}
              <axis-button
                ?disabled=${!enabled}
                @click=${() => this.interfaces.saveMdns("enabled")}
                >Save enabled state</axis-button
              >`
          : nothing
      }
      <label>
        Friendly name
        <input
          type="text"
          data-mdns-field="friendly_name"
          .value=${edit && edit.values.friendly_name !== edit.previous.friendly_name ? edit.values.friendly_name : settings.friendly_name}
          ?disabled=${!enabled}
          @input=${(event: Event) => this.interfaces.changeMdns(device.serial, settings, { field: "friendly_name", value: (event.target as HTMLInputElement).value })}
        />
      </label>
      ${
        edit && edit.values.friendly_name !== edit.previous.friendly_name
          ? html`<axis-button
              ?disabled=${!enabled}
              @click=${() => this.interfaces.saveMdns("friendly_name")}
              >Save friendly name</axis-button
            >`
          : nothing
      }
      ${
        edit
          ? html`<axis-button
              ?disabled=${state.mdnsPending}
              @click=${this.interfaces.cancelMdns}
              >Discard changes</axis-button
            >`
          : nothing
      }
      ${
        changedSinceEdit && !edit?.conflict
          ? html`<p class="error" role="alert">
              Settings changed since editing. Discard changes and review the
              latest values before trying again.
            </p>`
          : nothing
      }
      <section aria-label="mDNS-SD discovery">
        <h3>Discover network services</h3>
        <p>
          The device will scan its network; this does not change its settings.
        </p>
        <label>
          Service types (comma-separated)
          <input
            type="text"
            placeholder="_axis-video._tcp"
            .value=${state.mdnsScanServices}
            ?disabled=${state.mdnsScanPending || state.mdnsScanConfirming}
            @input=${(event: Event) => this.interfaces.update({ mdnsScanServices: (event.target as HTMLInputElement).value })}
          />
        </label>
        <p>Leave blank to send an empty service list to the device.</p>
        <label>
          Scan duration (seconds)
          <input
            type="number"
            min="1"
            max="15"
            step="1"
            .value=${state.mdnsScanSeconds}
            ?disabled=${state.mdnsScanPending || state.mdnsScanConfirming}
            @input=${(event: Event) => this.interfaces.update({ mdnsScanSeconds: (event.target as HTMLInputElement).value })}
          />
        </label>
        ${
          !validScan
            ? html`<p>Enter a whole number from 1 to 15 seconds.</p>`
            : nothing
        }
        ${
          state.mdnsScanConfirming
            ? html`<p>
                  Confirm a ${scanSeconds}-second scan for
                  ${state.mdnsScanServices.trim() || "an empty service list"}.
                </p>
                <div class="actions">
                  <axis-button
                    ?disabled=${!connected || state.mdnsScanPending}
                    @click=${() => this.interfaces.scanMdns(device.serial)}
                    >Confirm scan</axis-button
                  >
                  <axis-button
                    @click=${() => this.interfaces.update({ mdnsScanConfirming: false })}
                    >Cancel scan</axis-button
                  >
                </div>`
            : html`<axis-button
                ?disabled=${!connected || state.mdnsPending || state.mdnsScanPending || !!edit || !validScan}
                @click=${() => this.interfaces.update({ mdnsScanConfirming: true, mdnsScanError: "" })}
                >Review scan</axis-button
              >`
        }
        ${
          state.mdnsScanPending
            ? html`<p role="status">
                ${state.mdnsScanSerial === device.serial ? "The device is scanning…" : "A scan on another device is still running…"}
              </p>`
            : nothing
        }
        ${
          state.mdnsScanError
            ? html`<p class="error" role="alert">${state.mdnsScanError}</p>`
            : nothing
        }
        ${
          state.mdnsScanResults
            ? state.mdnsScanResults.length
              ? html`<ul>
                  ${state.mdnsScanResults.map(
                    (item) =>
                      html`<li>
                        <h4>
                          ${item.friendly_name || item.hostname || "Unnamed device"}
                        </h4>
                        <dl>
                          <dt>Friendly name</dt>
                          <dd>${item.friendly_name}</dd>
                          <dt>Hostname</dt>
                          <dd>${item.hostname}</dd>
                          <dt>Interface</dt>
                          <dd>${item.interface}</dd>
                          <dt>IPv4 addresses</dt>
                          <dd>${item.ipv4_address.join(", ") || "None"}</dd>
                          <dt>IPv6 addresses</dt>
                          <dd>${item.ipv6_address.join(", ") || "None"}</dd>
                        </dl>
                        <h5>Services</h5>
                        ${
                          item.device_services.length
                            ? html`<ul>
                                ${item.device_services.map(
                                  (service) =>
                                    html`<li>
                                      <dl>
                                        <dt>Name</dt>
                                        <dd>${service.name}</dd>
                                        <dt>Port</dt>
                                        <dd>${service.port}</dd>
                                        <dt>TXT</dt>
                                        <dd>${service.txt}</dd>
                                      </dl>
                                    </li>`,
                                )}
                              </ul>`
                            : html`<p>No services reported.</p>`
                        }
                      </li>`,
                  )}
                </ul>`
              : html`<p>No devices found.</p>`
            : nothing
        }
      </section>
    `;
  }

  private renderFirmware(device: Device, connected: boolean, value: unknown) {
    if (!isFirmwareInfo(value))
      return html`<p class="error" role="alert">
        Invalid firmware status response.
      </p>`;
    const state = this.interfaces.state;
    const status = value.status;
    const legacy = status.active_firmware_part === null;
    const enabled =
      connected &&
      !state.firmwarePending &&
      this.views.resultStatus(device.serial, "firmware_management") === "fresh";
    const action = (label: string, value: FirmwareAction, available: boolean) =>
      html`<axis-button
        ?disabled=${!enabled || !available}
        @click=${() => this.interfaces.update({ firmwareConfirm: value, firmwareMessage: "" })}
        >${label}</axis-button
      >`;
    return html`
      <dl>
        <dt>Active firmware</dt>
        <dd>${status.active_firmware_version}</dd>
        ${
          !legacy
            ? html`
                <dt>Active part</dt>
                <dd>${status.active_firmware_part}</dd>
                <dt>Previous firmware</dt>
                <dd>${status.inactive_firmware_version ?? "Not reported"}</dd>
                <dt>Committed</dt>
                <dd>
                  ${status.is_committed === null ? "Not reported" : status.is_committed ? "Yes" : "No"}
                </dd>
                <dt>Pending commit</dt>
                <dd>${status.pending_commit ?? "Not reported"}</dd>
                <dt>Rollback time at last read</dt>
                <dd>
                  ${status.time_to_rollback === null ? "Not reported" : `${status.time_to_rollback} seconds`}
                </dd>
                <dt>Last upgrade</dt>
                <dd>${status.last_upgrade_at ?? "Not reported"}</dd>
                <dt>Supported API versions</dt>
                <dd>${value.versions.join(", ") || "None reported"}</dd>
              `
            : nothing
        }
      </dl>
      ${renderOnlineFirmware(this.host.online, device.serial, connected)}
      <p>
        Firmware actions require administrator access. Refresh status before
        making changes.
      </p>
      ${
        !legacy
          ? html`<div class="actions">
              ${action("Commit firmware", "commit", status.is_committed === false)}
              ${action("Rollback firmware", "rollback", status.inactive_firmware_version !== null)}
              ${action("Purge previous firmware", "purge", status.inactive_firmware_version !== null && status.is_committed === true)}
              ${action("Stop automatic rollback", "stop_auto", status.time_to_rollback !== null)}
              ${action("Factory default", "factory_default", true)}
            </div>`
          : nothing
      }
      <axis-button
        class="firmware-upgrade-trigger"
        ?disabled=${!enabled || status.is_committed === false}
        @click=${this.interfaces.openFirmwareUpgrade}
        >Upgrade firmware</axis-button
      >
      ${status.is_committed === false ? html`<p>Commit the active firmware before upgrading.</p>` : nothing}
      ${
        state.firmwareConfirm && state.firmwareConfirm !== "upgrade"
          ? html`
              <p role="alert">
                Confirm ${state.firmwareConfirm.replace("_", " ")} for
                ${deviceName(device)} (${device.serial}).
                ${state.firmwareConfirm === "rollback" ? "The device reboots and restores the previous configuration; application data is not rolled back." : ""}
                ${state.firmwareConfirm === "purge" ? "The previous firmware is removed and rollback will no longer be possible." : ""}
                ${state.firmwareConfirm === "stop_auto" ? "Stopping the timer does not commit the firmware." : ""}
                ${state.firmwareConfirm === "factory_default" ? "The device reboots and removes or resets applications. Hard reset also resets the network address." : ""}
              </p>
              ${
                state.firmwareConfirm === "factory_default"
                  ? html`<label
                      >Reset mode
                      <select
                        .value=${state.firmwareMode === "hard" ? "hard" : "soft"}
                        ?disabled=${state.firmwarePending}
                        @change=${(event: Event) => this.interfaces.update({ firmwareMode: (event.currentTarget as HTMLSelectElement).value === "hard" ? "hard" : "soft" })}
                      >
                        <option value="soft">Soft</option>
                        <option value="hard">Hard</option>
                      </select></label
                    >`
                  : nothing
              }
              <axis-button
                variant="brand"
                .busy=${state.firmwarePending}
                ?disabled=${!enabled}
                @click=${() => this.interfaces.firmwareWrite(device.serial)}
                >Confirm</axis-button
              >
              <axis-button
                ?disabled=${state.firmwarePending}
                @click=${() => this.interfaces.update({ firmwareConfirm: null })}
                >Cancel</axis-button
              >
            `
          : nothing
      }
    `;
  }

  private renderFirmwareUpgrade(device: Device, connected: boolean) {
    const state = this.interfaces.state;
    const info = this.views
      .data(device.serial)
      .interfaceResults?.get("firmware_management");
    const legacy =
      isFirmwareInfo(info) && info.status.active_firmware_part === null;
    const enabled =
      connected &&
      !state.firmwarePending &&
      isFirmwareInfo(info) &&
      info.status.is_committed !== false &&
      this.views.resultStatus(device.serial, "firmware_management") === "fresh";
    return html`
      <axis-dialog
        class="firmware-upgrade"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"firmware-upgrade-dialog"}
        .heading=${"Upgrade firmware"}
        .closeDisabled=${state.firmwarePending}
        .preventDrops=${true}
        @axis-close=${this.interfaces.closeFirmwareUpgrade}
        @axis-cancel=${this.interfaces.closeFirmwareUpgrade}
        .content=${html`
          <p>
            Choose a server image or upload a firmware .bin file up to 1024 MB
            (1 GiB) for ${deviceName(device)} (${device.serial}). Administrator
            credentials are required.
          </p>
          <p role="alert">
            ${
              legacy
                ? "The device reboots after upgrading. A hard reset also resets network settings and applications."
                : html`Starting an upgrade removes the previous firmware even if
                  the upgrade fails. The device reboots. Downgrades require a
                  hard factory default. Soft and hard resets remove or reset
                  applications; a hard reset also resets network settings.`
            }
          </p>
          ${!enabled && !state.firmwarePending ? html`<p class="error" role="alert">Firmware status is not fresh, the device is disconnected, or the active firmware needs to be committed. Close this dialog and refresh the interface before upgrading.</p>` : nothing}
          <h3>Suggested server images</h3>
          <p>
            These suggestions use saved device information and unverified image
            metadata. Signatures and compatibility are not verified; the device
            must validate the image.
          </p>
          ${
            this.interfaces.firmwareMatches(device.serial).length
              ? this.interfaces
                  .firmwareMatches(device.serial)
                  .map(
                    ({ image, reason, comparison }) => html`
                      <axis-button
                        ?disabled=${!enabled}
                        @click=${() => this.interfaces.update({ firmwareImage: image, firmwareFile: null, firmwareFileError: "" })}
                        >Select ${image.filename} —
                        ${image.version || "unknown version"} (${reason} hint;
                        ${comparison === "newer" ? "newer than last known" : "version comparison unknown"})</axis-button
                      >
                    `,
                  )
              : html`<p>
                  No unverified suggestions available. Configure or scan a
                  firmware folder in server settings.
                </p>`
          }
          <h3>Choose a firmware file</h3>
          <div
            class="installation-drop"
            role="region"
            aria-label="Firmware file drop area"
            ?data-dragging=${state.firmwareDragging}
            @dragover=${(event: DragEvent) => {
              event.preventDefault();
              if (enabled && event.dataTransfer?.types.includes("Files")) {
                event.dataTransfer.dropEffect = "copy";
                this.interfaces.update({ firmwareDragging: true });
              }
            }}
            @dragleave=${(event: DragEvent) => {
              if (
                !(event.relatedTarget instanceof Node) ||
                !(event.currentTarget as HTMLElement).contains(
                  event.relatedTarget,
                )
              )
                this.interfaces.update({ firmwareDragging: false });
            }}
            @drop=${(event: DragEvent) => {
              event.preventDefault();
              this.interfaces.update({ firmwareDragging: false });
              if (!enabled) return;
              if (!event.dataTransfer?.files.length) {
                this.interfaces.update({
                  firmwareFile: null,
                  firmwareImage: null,
                  firmwareFileError: "Drop one firmware file.",
                });
                return;
              }
              this.interfaces.selectFirmwareFile(event.dataTransfer.files);
            }}
          >
            <p>Drag and drop a firmware file here</p>
            <span>or</span>
            <axis-button
              class="firmware-choose-file"
              ?disabled=${!enabled}
              @click=${(event: Event) => (event.currentTarget as HTMLElement).closest("axis-dialog")?.querySelector<HTMLInputElement>(".firmware-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="firmware-file"
              type="file"
              accept=".bin"
              hidden
              ?disabled=${!enabled}
              @change=${(event: Event) => {
                const input = event.currentTarget as HTMLInputElement;
                this.interfaces.selectFirmwareFile(input.files);
                input.value = "";
              }}
            />
          </div>
          <section class="firmware-selection" aria-label="Selected firmware">
            <h3>Selected firmware</h3>
            <p role="status">
              ${state.firmwareImage ? html`<strong>Selected:</strong> ${state.firmwareImage.filename} — ${state.firmwareImage.version || "unknown version"}` : state.firmwareFile ? html`<strong>Selected:</strong> ${state.firmwareFile.name}` : "No firmware file selected."}
            </p>
            ${
              state.firmwareFile || state.firmwareImage
                ? html`<p>
                      Source:
                      ${state.firmwareImage ? "Server folder; match and signature are unverified." : "Uploaded file."}
                      The device checks the firmware file and compatibility.
                    </p>
                    <axis-button
                      ?disabled=${!enabled}
                      @click=${() => this.interfaces.update({ firmwareFile: null, firmwareImage: null, firmwareFileError: "" })}
                      >Change selection</axis-button
                    >`
                : nothing
            }
          </section>
          <h3>Upgrade options</h3>
          <label
            >Factory default mode
            <select
              ?disabled=${!enabled}
              .value=${state.firmwareMode}
              @change=${(event: Event) => {
                const value = (event.currentTarget as HTMLSelectElement).value;
                if (value === "none" || value === "soft" || value === "hard")
                  this.interfaces.update({ firmwareMode: value });
              }}
            >
              <option value="none">Preserve settings</option>
              <option value="soft" ?disabled=${legacy}>Soft reset</option>
              <option value="hard">Hard reset</option>
            </select>
          </label>
          ${
            !legacy
              ? html`<label
                    >Automatic commit
                    <select
                      ?disabled=${!enabled}
                      .value=${state.firmwareCommit}
                      @change=${(event: Event) => {
                        const value = (event.currentTarget as HTMLSelectElement)
                          .value;
                        if (
                          value === "default" ||
                          value === "never" ||
                          value === "boot" ||
                          value === "started"
                        )
                          this.interfaces.update({ firmwareCommit: value });
                      }}
                    >
                      <option value="default">Default</option>
                      <option value="never">Never</option>
                      <option value="boot">On boot</option>
                      <option value="started">After startup</option>
                    </select>
                  </label>
                  <label
                    >Automatic rollback (default, never, or minutes)
                    <input
                      type="text"
                      .value=${state.firmwareRollback}
                      ?disabled=${!enabled}
                      @input=${(event: Event) => this.interfaces.update({ firmwareRollback: (event.currentTarget as HTMLInputElement).value, firmwareFileError: "" })}
                    />
                  </label>`
              : nothing
          }
          ${state.firmwareFileError ? html`<p class="error" role="alert">${state.firmwareFileError}</p>` : nothing}
          ${state.firmwarePending ? html`<p role="status">Uploading firmware and requesting upgrade…</p>` : nothing}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${state.firmwarePending}
              ?disabled=${!enabled || (!state.firmwareFile && !state.firmwareImage)}
              @click=${() => {
                this.interfaces.update({ firmwareConfirm: "upgrade" });
                void this.interfaces.firmwareWrite(device.serial);
              }}
              >Confirm upgrade</axis-button
            >
            <axis-button
              ?disabled=${state.firmwarePending}
              @click=${this.interfaces.closeFirmwareUpgrade}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `;
  }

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
    return html`
      <axis-dialog
        class="interface-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"interface-details-dialog"}
        .heading=${name ? `Interface: ${displayName}` : "Interface details"}
        .covered=${(eventTopic !== null && name === "event_instances") || (configurationId !== null && name === "device_configuration") || (this.interfaces.state.firmwareUpgradeOpen && name === "firmware_management")}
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
          <p>
            ${name === "firmware_management" ? "Read and manage the device firmware." : name === "event_instances" ? "Read-only event definitions, not live events." : name === "device_configuration.mdnssd" ? "View and configure mDNS-SD settings." : name === "pir_sensor_configuration" ? "View and configure PIR sensor sensitivity." : name === "port_cgi" || name === "io_port_management" ? "Configure I/O ports and control outputs. Output state is shown as last read; refresh to check for external changes." : "Read-only device interface data."}
          </p>
          ${
            name === "device_configuration.mdnssd" &&
            this.interfaces.state.mdnsMessage
              ? html`<p
                  class=${this.interfaces.state.mdnsFailed ? "error" : ""}
                  role=${this.interfaces.state.mdnsFailed ? "alert" : "status"}
                >
                  ${this.interfaces.state.mdnsMessage}
                </p>`
              : nothing
          }
          ${
            name === "firmware_management" &&
            this.interfaces.state.firmwareMessage
              ? html`<p
                  class=${this.interfaces.state.firmwareFailed ? "error" : ""}
                  role=${this.interfaces.state.firmwareFailed ? "alert" : "status"}
                >
                  ${this.interfaces.state.firmwareMessage}
                </p>`
              : nothing
          }
          ${
            name === "pir_sensor_configuration" &&
            this.interfaces.state.pirMessage
              ? html`<p
                  class=${this.interfaces.state.pirFailed ? "error" : ""}
                  role=${this.interfaces.state.pirFailed ? "alert" : "status"}
                >
                  ${this.interfaces.state.pirMessage}
                </p>`
              : nothing
          }
          ${
            name === "port_cgi" && this.views.data(device.serial).portStateError
              ? html`<p class="error" role="alert">
                  Could not read output states:
                  ${this.views.data(device.serial).portStateError}
                </p>`
              : nothing
          }
          ${
            (name === "port_cgi" || name === "io_port_management") &&
            this.interfaces.state.portMessage
              ? html`<p
                  class=${this.interfaces.state.portFailed ? "error" : ""}
                  role=${this.interfaces.state.portFailed ? "alert" : "status"}
                >
                  ${this.interfaces.state.portMessage}
                </p>`
              : nothing
          }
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
            name === "device_configuration" && results?.has(name)
              ? renderConfigurationApis(
                  results.get(name),
                  configurationId,
                  this.interfaces.state.configurationRaw,
                  this.interfaces.state.configurationSearch,
                  this.interfaces.openConfigurationApi,
                  () =>
                    this.interfaces.update({
                      configurationRaw: !this.interfaces.state.configurationRaw,
                    }),
                  (value) =>
                    this.interfaces.update({ configurationSearch: value }),
                  this.host.eventContext,
                )
              : nothing
          }
          ${
            name && name !== "device_configuration" && results?.has(name)
              ? name === "firmware_management"
                ? this.renderFirmware(device, connected, results.get(name))
                : name === "device_configuration.mdnssd"
                  ? this.renderMdnsSd(device, connected, results.get(name))
                  : name === "temperature_control"
                    ? renderTemperatureControl(results.get(name))
                    : name === "event_instances"
                      ? renderEventInstances(
                          results.get(name),
                          this.interfaces.openEvent,
                          eventTopic,
                          this.host.eventContext,
                          this.interfaces.state.eventSearch,
                          (value) =>
                            this.interfaces.update({ eventSearch: value }),
                        )
                      : (renderInterfaceItems(
                          name,
                          results.get(name),
                          name === "pir_sensor_configuration"
                            ? {
                                enabled:
                                  connected &&
                                  !pending &&
                                  !this.interfaces.state.pirPending &&
                                  this.views.resultStatus(
                                    device.serial,
                                    name,
                                  ) === "fresh",
                                edit:
                                  this.interfaces.state.pirEdit?.serial ===
                                  device.serial
                                    ? this.interfaces.state.pirEdit
                                    : null,
                                start: (id: string, previous: number) =>
                                  this.interfaces.editPir(
                                    device.serial,
                                    id,
                                    previous,
                                  ),
                                change: (value: string, rounded?: boolean) =>
                                  this.interfaces.changePir(value, rounded),
                                save: () => void this.interfaces.savePir(),
                                cancel: () => this.interfaces.cancelPir(),
                              }
                            : undefined,
                          name === "port_cgi" || name === "io_port_management"
                            ? {
                                states: this.views.data(device.serial)
                                  .portStates,
                                enabled:
                                  connected &&
                                  !pending &&
                                  !this.interfaces.state.portPending &&
                                  this.views.resultStatus(
                                    device.serial,
                                    name,
                                  ) === "fresh",
                                edit:
                                  this.interfaces.state.portEdit?.serial ===
                                  device.serial
                                    ? this.interfaces.state.portEdit
                                    : null,
                                start: (
                                  id,
                                  configurable,
                                  previous,
                                  managedPrevious,
                                ) =>
                                  this.interfaces.editPort(
                                    device.serial,
                                    id,
                                    configurable,
                                    previous,
                                    managedPrevious,
                                  ),
                                change: (key, value) =>
                                  this.interfaces.changePort(key, value),
                                save: () => void this.interfaces.savePort(),
                                cancel: () => this.interfaces.cancelPort(),
                                toggle: (id, previous) =>
                                  void this.interfaces.togglePort(
                                    device.serial,
                                    id,
                                    previous,
                                  ),
                                toggleManaged: (id, previous) =>
                                  void this.interfaces.toggleManagedPort(
                                    device.serial,
                                    id,
                                    previous,
                                  ),
                              }
                            : undefined,
                        ) ??
                        html`<pre>
${JSON.stringify(results.get(name), null, 2)}</pre>`)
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
      ${this.renderFirmwareUpgrade(device, connected)}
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
        `${destination ? `Opens ${deviceViewLabel(destination)}` : item.name === "firmware_management" ? "Opens firmware upgrades" : item.name === "io_port_management" ? "Opens port controls" : item.name === "device_configuration.mdnssd" ? "Opens mDNS-SD settings" : "Opens read-only details"} — ${item.probe_attempted ? (item.probe_succeeded ? "Probe succeeded" : "Probe failed") : "Not probed"}`,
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
