/** Render the mDNS-SD settings of a device and their scan, save, and cancel controls. */
import { html, nothing } from "lit";
import type { Device } from "../data/devices";
import { type DeviceViews } from "../controllers/device-views";
import { mdnsSdSettings } from "./interface-mdnssd";
import { confirmation } from "../components/axis-confirmation";
import { submitOnEnter } from "../components/forms";
import { message } from "../components/messages";
import type { InterfacesController } from "./interfaces";
import type { ViewHost } from "./device-views-view";

export class DeviceMdnsSdView {
  constructor(
    private readonly views: DeviceViews,
    private readonly interfaces: InterfacesController,
    private readonly host: ViewHost,
  ) {}

  renderMdnsSd(device: Device, connected: boolean, value: unknown) {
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
          @change=${(event: Event) => this.interfaces.mdns.change(device.serial, settings, { field: "enabled", value: (event.target as HTMLInputElement).checked })}
        />
        Enable mDNS-SD
      </label>
      ${
        edit && edit.values.enabled !== edit.previous.enabled
          ? html` ${!edit.values.enabled ? html`<p>Disabling mDNS-SD may make this device harder to discover on the network.</p>` : nothing}
              <div class="actions">
                <axis-button
                  variant="brand"
                  ?disabled=${!enabled}
                  @click=${() => this.interfaces.mdns.save("enabled")}
                  >Save enabled state</axis-button
                >
              </div>`
          : nothing
      }
      <form
        @submit=${(event: SubmitEvent) => {
          event.preventDefault();
          void this.interfaces.mdns.save("friendly_name");
        }}
        @keydown=${submitOnEnter}
      >
        <div class="field-action">
          <label>
            Friendly name
            <input
              type="text"
              data-mdns-field="friendly_name"
              .value=${edit && edit.values.friendly_name !== edit.previous.friendly_name ? edit.values.friendly_name : settings.friendly_name}
              ?disabled=${!enabled}
              @input=${(event: Event) => this.interfaces.mdns.change(device.serial, settings, { field: "friendly_name", value: (event.target as HTMLInputElement).value })}
            />
          </label>
          ${
            edit && edit.values.friendly_name !== edit.previous.friendly_name
              ? html`<axis-button
                  type="submit"
                  variant="brand"
                  ?disabled=${!enabled}
                  >Save friendly name</axis-button
                >`
              : nothing
          }
        </div>
      </form>
      ${
        edit
          ? html`<div class="actions">
              <axis-button
                ?disabled=${state.mdnsPending}
                @click=${this.interfaces.mdns.cancel}
                >Discard changes</axis-button
              >
            </div>`
          : nothing
      }
      ${
        changedSinceEdit && !edit?.conflict
          ? message(
              "error",
              "Settings changed since editing. Discard changes and review the latest values before trying again.",
            )
          : nothing
      }
      <section aria-label="mDNS-SD discovery">
        <h3>Discover network services</h3>
        <p>
          The device will scan its network; this does not change its settings.
        </p>
        <form
          @submit=${(event: SubmitEvent) => {
            event.preventDefault();
            this.interfaces.update({
              mdnsScanConfirming: true,
              mdnsScanError: "",
            });
          }}
          @keydown=${submitOnEnter}
        >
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
          ${message("error", !validScan && "Enter a whole number from 1 to 15 seconds.")}
          <div class="actions">
            <axis-button
              type="submit"
              data-confirms="mdns-scan"
              ?disabled=${!connected || state.mdnsPending || state.mdnsScanPending || state.mdnsScanConfirming || !!edit || !validScan}
              >Review scan</axis-button
            >
          </div>
        </form>
        ${
          state.mdnsScanConfirming
            ? confirmation({
                id: "mdns-scan",
                question: `Scan for ${scanSeconds} seconds for ${state.mdnsScanServices.trim() || "an empty service list"}?`,
                confirm: "Confirm scan",
                disabled: !connected || state.mdnsScanPending,
                onConfirm: () => void this.interfaces.mdns.scan(device.serial),
                onCancel: () =>
                  this.interfaces.update({ mdnsScanConfirming: false }),
              })
            : nothing
        }
        ${message("status", state.mdnsScanPending && (state.mdnsScanSerial === device.serial ? "The device is scanning…" : "A scan on another device is still running…"))}
        ${message("error", state.mdnsScanError)}
        ${
          state.mdnsScanResults
            ? state.mdnsScanResults.length
              ? html`<ul class="group-list" role="list">
                  ${state.mdnsScanResults.map(
                    (item) =>
                      html`<li class="group">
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
                            ? html`<ul class="group-list" role="list">
                                ${item.device_services.map(
                                  (service) =>
                                    html`<li class="group">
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
}
