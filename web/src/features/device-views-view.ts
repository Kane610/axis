import { css, html, nothing } from "lit";
import type { Device, DeviceInterface } from "../data/devices";
import { deviceName } from "../device-name";
import { sortByName } from "../components/axis-button-list";
import {
  deviceViewLabel,
  type DeviceViews,
  type StatusView,
} from "../controllers/device-views";
import { interfaceView, type InterfacesController } from "./interfaces";
import { renderInterfaceItems } from "./interface-item-views";

export const deviceViewsStyles = css`
  .event-search {
    display: grid;
    gap: var(--axis-space-1);
    margin-block: var(--axis-space-3);
  }
  .event-search input {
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
`;

function eventTopicLabel(topic: string): { title: string; subtitle: string } {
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
  view(): StatusView;
  loading(): "view" | "interface" | null;
  showView(serial: string, view: StatusView, refresh?: boolean): Promise<void>;
  readonly eventContext: HTMLElement;
};

export class DeviceViewsView {
  constructor(
    private readonly views: DeviceViews,
    private readonly interfaces: InterfacesController,
    private readonly host: ViewHost,
  ) {}

  renderInterfaceDialog(device: Device, connected: boolean) {
    const name = this.interfaces.state.selected;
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
    return html`
      <axis-dialog
        class="interface-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"interface-details-dialog"}
        .heading=${name ? `Interface: ${name}` : "Interface details"}
        .covered=${eventTopic !== null && name === "event_instances"}
        .autofocusClose=${true}
        @axis-close=${this.interfaces.close}
        @axis-cancel=${this.interfaces.close}
        .extraControls=${html`
          <axis-button
            .busy=${pending}
            ?disabled=${!connected || pending || !name || this.interfaces.state.pirPending || this.interfaces.state.portPending}
            @click=${() => name && this.interfaces.show(device.serial, name, true)}
            >Refresh interface</axis-button
          >
        `}
        .content=${html`
          <p>
            ${name === "event_instances" ? "Read-only event definitions, not live events." : name === "pir_sensor_configuration" ? "View and configure PIR sensor sensitivity." : name === "port_cgi" || name === "io_port_management" ? "Configure I/O ports and control outputs. Output state is shown as last read; refresh to check for external changes." : "Read-only device interface data."}
          </p>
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
                    >Retry ${name}</axis-button
                  >`
              : nothing
          }
          ${
            name && results?.has(name)
              ? name === "temperature_control"
                ? renderTemperatureControl(results.get(name))
                : name === "event_instances"
                  ? renderEventInstances(
                      results.get(name),
                      this.interfaces.openEvent,
                      eventTopic,
                      this.host.eventContext,
                      this.interfaces.state.eventSearch,
                      (value) => this.interfaces.update({ eventSearch: value }),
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
                              this.views.resultStatus(device.serial, name) ===
                                "fresh",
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
                            states: this.views.data(device.serial).portStates,
                            enabled:
                              connected &&
                              !pending &&
                              !this.interfaces.state.portPending &&
                              this.views.resultStatus(device.serial, name) ===
                                "fresh",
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
    if (this.host.view() === "Health") {
      const error = this.views.refresh(device.serial, "Health")?.error;
      return html`
        ${
          error
            ? html`<p class="error" role="alert">${error}</p>
                <axis-button
                  ?disabled=${!connected || this.host.loading() === "view"}
                  @click=${() => this.host.showView(device.serial, "Health", true)}
                  >Retry device information</axis-button
                >`
            : nothing
        }
        <axis-device-health
          .device=${device}
          .health=${this.views.data(device.serial).health ?? null}
          .loading=${this.host.loading() === "view"}
        ></axis-device-health>
      `;
    }
    const { apis, interfaces } = this.views.data(device.serial);
    const sortedInterfaces = sortByName(interfaces ?? [], (item) => item.name);
    const supportedInterfaces = sortedInterfaces.filter(
      (item) => item.supported,
    );
    const unsupportedInterfaces = sortedInterfaces.filter(
      (item) => !item.supported,
    );
    const renderInterface = (item: DeviceInterface) => {
      const destination = interfaceView(item.name);
      const details = [
        `${item.supported ? "Supported" : "Unsupported"} — API: ${item.api_id || "Not reported"} — Version ${item.api_version || "Unknown"}`,
        `${item.initialized ? "Initialized" : "Not initialized"} — ${item.items ?? "Unknown"} items — ${item.listed ? "Advertised" : "Not advertised"}`,
        `${destination ? `Opens ${deviceViewLabel(destination)}` : item.name === "io_port_management" ? "Opens port controls" : "Opens read-only details"} — ${item.probe_attempted ? (item.probe_succeeded ? "Probe succeeded" : "Probe failed") : "Not probed"}`,
      ];
      return html`<li>
        <axis-button
          data-interface=${item.name}
          aria-label=${item.name}
          title=${details.join(". ")}
          class=${item.name === "applications" ? "application-trigger" : item.name === "api_discovery" ? "api-trigger" : ""}
          .pressed=${this.interfaces.state.selected === item.name}
          .busy=${this.views.pending(device.serial, this.interfaces.readKey(item.name))}
          ?disabled=${!connected || !item.supported || this.interfaces.state.restartPending}
          @click=${() => this.interfaces.show(device.serial, item.name)}
        >
          <span class="application-info">
            <span class="view-label">
              ${item.name}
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
        <h3>${this.host.view()}</h3>
        ${
          this.host.view() === "APIs" &&
          this.views.refresh(device.serial, "APIs")?.error
            ? html`<p class="error" role="alert">
                  ${this.views.refresh(device.serial, "APIs")?.error}
                </p>
                <axis-button
                  ?disabled=${!connected || this.host.loading() === "view"}
                  @click=${() => this.host.showView(device.serial, "APIs", true)}
                  >Retry APIs</axis-button
                >`
            : nothing
        }
        ${this.host.view() === "APIs" && apis?.length === 0 ? html`<p>No APIs reported by the device.</p>` : nothing}
        ${
          this.host.view() === "Interfaces" &&
          this.views.refresh(device.serial, "Interfaces")?.error
            ? html`<p class="error" role="alert">
                  ${this.views.refresh(device.serial, "Interfaces")?.error}
                </p>
                <axis-button
                  ?disabled=${!connected || this.host.loading() === "view" || this.interfaces.state.restartPending}
                  @click=${() => this.host.showView(device.serial, "Interfaces", true)}
                  >Retry interfaces</axis-button
                >`
            : nothing
        }
        ${this.host.view() === "Interfaces" && interfaces?.length === 0 ? html`<p>No interfaces reported by the device.</p>` : nothing}
        ${
          this.host.view() === "Interfaces"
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
          this.host.view() === "Interfaces" && supportedInterfaces.length
            ? html`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"Interfaces"}
                .items=${supportedInterfaces.map(renderInterface)}
              ></axis-button-list>`
            : nothing
        }
        ${
          this.host.view() === "Interfaces" && unsupportedInterfaces.length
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
          this.host.view() === "APIs" && apis
            ? html`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"APIs"}
                .items=${sortByName(apis, (api) => api.name || api.id).map(
                  (api) => {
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
                            ID: ${api.id} — Version ${api.version || "Unknown"}
                            — Status: ${api.status || "Unknown"}
                          </span>
                          <span class="application-meta"> ${action} </span>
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
}
