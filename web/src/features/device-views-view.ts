import { css, html, nothing } from "lit";
import type { Device } from "../data/devices";
import { deviceName } from "../device-name";
import { sortByName } from "../components/axis-button-list";
import {
  deviceViewLabel,
  type DeviceViews,
  type StatusView,
} from "../controllers/device-views";
import { interfaceView, type InterfacesController } from "./interfaces";

export const deviceViewsStyles = css`
  .temperature-list {
    display: grid;
    gap: var(--axis-space-2);
    list-style: none;
    margin: 0 0 var(--axis-space-4);
    padding: 0;
  }
  .temperature-list li {
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    overflow-wrap: anywhere;
  }
  .temperature-list h4 {
    margin: 0;
  }
  .temperature-list dl {
    margin-block: var(--axis-space-2) 0;
  }
`;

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
        <ul class="temperature-list" role="list" aria-label=${label}>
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
    return html`
      <axis-dialog
        class="interface-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"interface-details-dialog"}
        .heading=${name ? `Interface: ${name}` : "Interface details"}
        .autofocusClose=${true}
        @axis-close=${this.interfaces.close}
        @axis-cancel=${this.interfaces.close}
        .extraControls=${html`
          <axis-button
            .busy=${pending}
            ?disabled=${!connected || pending || !name}
            @click=${() => name && this.interfaces.show(device.serial, name, true)}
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
                    @click=${() => name && this.interfaces.show(device.serial, name, true)}
                    >Retry ${name}</axis-button
                  >`
              : nothing
          }
          ${
            name && results?.has(name)
              ? name === "temperature_control"
                ? renderTemperatureControl(results.get(name))
                : html`<pre>${JSON.stringify(results.get(name), null, 2)}</pre>`
              : nothing
          }
        `}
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
          this.host.view() === "Interfaces" && interfaces?.length
            ? html`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"Interfaces"}
                .items=${sortByName(interfaces, (item) => item.name).map(
                  (item) => {
                    const destination = interfaceView(item.name);
                    const details = [
                      `${item.supported ? "Supported" : "Unsupported"} — API: ${item.api_id || "Not reported"} — Version ${item.api_version || "Unknown"}`,
                      `${item.initialized ? "Initialized" : "Not initialized"} — ${item.items ?? "Unknown"} items — ${item.listed ? "Advertised" : "Not advertised"}`,
                      `${destination ? `Opens ${deviceViewLabel(destination)}` : "Opens read-only details"} — ${item.probe_attempted ? (item.probe_succeeded ? "Probe succeeded" : "Probe failed") : "Not probed"}`,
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
                    </li> `;
                  },
                )}
              ></axis-button-list>`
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
