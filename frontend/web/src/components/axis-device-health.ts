import { LitElement, html, nothing } from "lit";
import type { BasicDeviceInformation, Device, Health } from "../data/devices";
import { contentStyles } from "../resources/theme";
import "./axis-card";

const additionalFields: [keyof BasicDeviceInformation, string][] = [
  ["architecture", "Architecture"],
  ["brand", "Brand"],
  ["build_date", "Build date"],
  ["hardware_id", "Hardware ID"],
  ["product_short_name", "Product short name"],
  ["product_type", "Product type"],
  ["product_variant", "Product variant"],
  ["soc", "SoC"],
  ["soc_serial_number", "SoC serial number"],
  ["web_url", "Web URL"],
];

export class AxisDeviceHealth extends LitElement {
  static properties = {
    device: { attribute: false },
    health: { attribute: false },
    loading: { type: Boolean },
  };

  static styles = contentStyles;

  device: Device | null = null;
  health: Health | null = null;
  loading = false;

  protected render() {
    if (!this.device) return nothing;
    const matches = this.health?.serial === this.device.serial;
    const information = this.health?.device_information;
    return html`
      <axis-card>
        <h3>Device information</h3>
        ${!this.loading && !this.health ? html`<p>No live device information available. Check the connection and select Device information again to retry.</p>` : nothing}
        ${
          this.health
            ? html`
                ${!matches ? html`<p class="warning">Warning: the connected device serial does not match the saved target.</p>` : nothing}
                <dl>
                  ${
                    matches
                      ? html`<dt>Serial</dt>
                          <dd>${this.health.serial || "Not reported"}</dd>`
                      : html`<dt>Saved serial</dt>
                          <dd>${this.device.serial}</dd>
                          <dt>Reported serial</dt>
                          <dd>${this.health.serial || "Not reported"}</dd>`
                  }
                  <dt>Product</dt>
                  <dd>${this.health.product || "Not reported"}</dd>
                  <dt>Model</dt>
                  <dd>${this.health.model || "Not reported"}</dd>
                  <dt>Firmware</dt>
                  <dd>${this.health.firmware_version || "Not reported"}</dd>
                  ${
                    information
                      ? additionalFields.map(
                          ([key, label]) => html`
                            <dt>${label}</dt>
                            <dd>${information[key] || "Not reported"}</dd>
                          `,
                        )
                      : nothing
                  }
                  <dt>Read at</dt>
                  <dd>${this.health.observed_at}</dd>
                </dl>
              `
            : nothing
        }
      </axis-card>
    `;
  }
}

customElements.define("axis-device-health", AxisDeviceHealth);

declare global {
  interface HTMLElementTagNameMap {
    "axis-device-health": AxisDeviceHealth;
  }
}
