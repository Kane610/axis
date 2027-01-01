import { LitElement, css, html, nothing } from "lit";
import { macKey } from "../mac-key";
import type {
  Device,
  DiscoveredDevice,
  FirmwareCatalog,
} from "../data/devices";
import { deviceDetails, discoveredDetails } from "../device-details";
import { deviceName } from "../device-name";
import { contentStyles } from "../resources/theme";
import "./axis-button";
import { buttonListStyles, sortByName } from "./axis-button-list";
import "./axis-card";
import { message } from "./messages";
import { matchesSearch, searchField } from "./search-field";

export type DiscoveryState =
  | { status: "scanning"; devices: DiscoveredDevice[] }
  | { status: "complete"; devices: DiscoveredDevice[] }
  | { status: "interrupted"; devices: DiscoveredDevice[] }
  | { status: "error"; devices: DiscoveredDevice[]; message: string };

function deviceLabel(
  name: string,
  host: string,
  details: string,
  discovered = false,
) {
  return html`
    <span class="row-text">
      <span class="device-heading">
        <span class="device-name">${name || host}</span>
        ${discovered ? html`<span class="badge" data-kind="warning">Discovered</span>` : nothing}
      </span>
      ${details ? html`<span class="meta">${details}</span>` : nothing}
    </span>
  `;
}

function isSavedDevice(
  announcement: DiscoveredDevice,
  devices: Device[],
): boolean {
  const mac = macKey(announcement.macaddress);
  return devices.some(
    (device) =>
      device.serial === announcement.serial ||
      (mac !== undefined &&
        (mac === macKey(device.serial) ||
          mac === macKey(device.discovery?.macaddress))),
  );
}

export class AxisDeviceList extends LitElement {
  static properties = {
    devices: { attribute: false },
    discovery: { attribute: false },
    selected: {},
    connected: { type: Boolean },
    warning: {},
    firmwareCatalog: { attribute: false },
    firmwareCatalogError: {},
    search: { state: true },
  };

  static styles = [
    contentStyles,
    buttonListStyles,
    css`
      .device-heading {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--axis-space-2);
      }
      .discovered {
        --wa-color-neutral-border-quiet: var(--axis-color-warning);
      }
      .discovered::part(base) {
        border-color: var(--axis-color-warning);
      }
      .scan-control {
        position: relative;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: var(--axis-space-2);
      }
      .scan-control .failed::part(base) {
        border-color: var(--axis-color-danger);
      }
      .scan-status {
        font-size: var(--axis-font-size-small);
      }
      .scan-status.failed {
        color: var(--axis-color-danger);
      }
    `,
  ];

  devices: Device[] = [];
  discovery: DiscoveryState | null = null;
  selected = "";
  connected = false;
  warning = "";
  firmwareCatalog: FirmwareCatalog | null = null;
  firmwareCatalogError = "";
  private search = "";

  /** A saved device's second line, which the search also looks in. */
  private details(device: Device): string {
    const known = this.firmwareCatalog?.devices[device.serial];
    return deviceDetails(device, known?.firmware_version, known?.model);
  }

  protected render() {
    const discovery = this.discovery;
    const announcements = discovery?.devices ?? [];
    const discovered = announcements.filter(
      (device) => !isSavedDevice(device, this.devices),
    );
    const saved = this.devices.filter((device) =>
      matchesSearch(
        this.search,
        deviceName(device),
        this.details(device),
        device.serial,
      ),
    );
    const announced = discovered.filter((device) =>
      matchesSearch(
        this.search,
        device.name,
        device.host,
        discoveredDetails(device),
        device.serial,
      ),
    );
    const scanning = discovery?.status === "scanning";
    const failed = discovery?.status === "error";
    const scanLabel = scanning
      ? "Discovering devices…"
      : failed
        ? "Retry discovery"
        : "Discover devices";
    const scanStatus = failed
      ? discovery.message
      : scanning
        ? "Looking for Axis devices on the local network…"
        : discovery?.status === "interrupted"
          ? "Discovery was interrupted."
          : discovery?.status === "complete"
            ? discovered.length
              ? `${discovered.length} new ${discovered.length === 1 ? "device" : "devices"} found.`
              : announcements.length
                ? "All discovered devices are already saved."
                : "No Axis devices found."
            : "";
    return html`
      <axis-card>
        ${
          this.devices.length || discovered.length
            ? html`
                ${searchField({
                  label: "Search devices",
                  value: this.search,
                  onSearch: (text) => {
                    this.search = text;
                  },
                })}
                ${saved.length || announced.length ? nothing : html`<p>No matching devices.</p>`}
                <axis-button-list
                  .eventContext=${this}
                  .label=${"Devices"}
                  .items=${[
                    ...sortByName(saved, deviceName).map(
                      (device) => html`
                        <li>
                          <axis-button
                            .pressed=${device.serial === this.selected}
                            ?disabled=${!this.connected}
                            @click=${() => this.dispatchEvent(new CustomEvent("axis-select", { detail: device.serial }))}
                          >
                            ${deviceLabel(
                              deviceName(device),
                              device.host,
                              this.details(device),
                            )}
                          </axis-button>
                        </li>
                      `,
                    ),
                    ...sortByName(
                      announced,
                      (device) => device.name || device.host,
                    ).map(
                      (device) => html`
                        <li>
                          <axis-button
                            class="discovered"
                            ?disabled=${!this.connected}
                            @click=${() => this.dispatchEvent(new CustomEvent("axis-register", { detail: device }))}
                          >
                            ${deviceLabel(device.name, device.host, discoveredDetails(device), true)}
                          </axis-button>
                        </li>
                      `,
                    ),
                  ]}
                ></axis-button-list>
              `
            : nothing
        }
        <div class="scan-control">
          <span class="scan-status ${failed ? "failed" : ""}" role="status"
            >${scanStatus}</span
          >
          <axis-button
            class=${failed ? "failed" : ""}
            .busy=${scanning}
            ?disabled=${!this.connected}
            aria-disabled=${scanning ? "true" : "false"}
            @click=${() => {
              if (!this.connected || scanning) return;
              // What the scan finds must show.
              this.search = "";
              this.dispatchEvent(new Event("axis-scan"));
            }}
            >${scanLabel}</axis-button
          >
        </div>
        ${message("warning", this.warning)}
        ${message("error", this.firmwareCatalogError && `Firmware catalog: ${this.firmwareCatalogError}`)}
        ${this.devices.length === 0 ? html`<p>No saved devices. Use Discover devices to find devices on the local network.</p>` : ""}
      </axis-card>
    `;
  }
}

customElements.define("axis-device-list", AxisDeviceList);

declare global {
  interface HTMLElementTagNameMap {
    "axis-device-list": AxisDeviceList;
  }
}
