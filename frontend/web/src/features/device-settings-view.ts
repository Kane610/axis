/** Render the form that saves a discovered device and the saved-device settings form. */
import { html, nothing } from "lit";
import { keyed } from "lit/directives/keyed.js";
import type { DiscoveryState } from "../components/axis-device-list";
import type { DeviceSettings, DiscoveredDevice } from "../data/devices";
import { message } from "../components/messages";
import { deviceName } from "../device-name";
import { defaultPort, type DeviceSettingsController } from "./device-settings";

export type DeviceSettingsViewHost = {
  discovery(): DiscoveryState | null;
  /** Close the device dialog, as its close button does. */
  dismissDevice(event?: Event): void;
};

export class DeviceSettingsView {
  constructor(
    private readonly controller: DeviceSettingsController,
    private readonly host: DeviceSettingsViewHost,
  ) {}

  renderSettings() {
    const value = this.controller.settings?.value;
    return html`
      <axis-card>
        <h3>Device settings</h3>
        <p>These settings affect how Axis connects, not the device itself.</p>
        ${!value && this.controller.settingsError ? html`<p class="error" role="alert">${this.controller.settingsError}</p>` : nothing}
        ${
          value
            ? this.renderSettingsForm(value)
            : this.controller.settingsError
              ? html`<div class="actions">
                  <axis-button @click=${() => this.controller.closeSettings()}
                    >Back</axis-button
                  >
                </div>`
              : html`<p role="status">Reading settings…</p>`
        }
      </axis-card>
    `;
  }

  renderRegistration(target: DiscoveredDevice) {
    const blocked = this.controller.registrationBlock(target);
    return keyed(
      target.host,
      html`
        <axis-card>
          <h3>Save discovered device</h3>
          <p>
            ${
              blocked && this.host.discovery()?.status !== "scanning"
                ? blocked
                : "Enter the device credentials to read its identity and save it locally."
            }
          </p>
          ${this.renderSettingsForm(target, blocked)}
        </axis-card>
      `,
    );
  }

  /** What the connection test says, or that one is needed before saving. */
  private connectionStatus(mustTest: boolean): string {
    const test = this.controller.connectionTest;
    if (test?.pending) return "Testing the connection…";
    if (test?.failed) return "";
    if (test?.draft) return test.message ?? "";
    return mustTest ? "Test the connection before saving." : "";
  }

  private renderSettingsForm(
    target: DeviceSettings | DiscoveredDevice,
    blocked = "",
  ) {
    const registering = !("device" in target);
    const pending = registering
      ? this.controller.saving
      : this.controller.settingsPending;
    const testing = this.controller.connectionTest?.pending ?? false;
    const saveLabel = registering ? "Save device" : "Save settings";
    const test = this.controller.connectionTest;
    const mustTest =
      (registering || this.controller.connectionEdited) && !test?.draft;
    const saveError = registering
      ? this.controller.saveError
      : this.controller.settingsError;
    const defaultName = registering
      ? target.name.trim() || target.host
      : deviceName({ ...target.device, alias: "" });
    const protocol = registering ? "https" : target.device.web_proto;
    const port =
      (registering ? 0 : target.device.port) || defaultPort(protocol);
    return html`
      <form
        class="settings-form"
        method="post"
        @submit=${(event: SubmitEvent) =>
          registering
            ? this.controller.submitRegistration(event)
            : this.controller.submitSettings(event)}
        @input=${(event: Event) => this.controller.updateConnectionTest(event)}
        @change=${(event: Event) => this.controller.updateConnectionTest(event)}
        @keydown=${(event: KeyboardEvent) => {
          if (
            event.key !== "Enter" ||
            event.isComposing ||
            !(event.target instanceof HTMLInputElement) ||
            event.target.type === "checkbox"
          )
            return;
          event.preventDefault();
          if (
            !pending &&
            !testing &&
            !blocked &&
            !mustTest &&
            event.currentTarget instanceof HTMLFormElement
          )
            event.currentTarget.requestSubmit();
        }}
      >
        <fieldset ?disabled=${pending || testing}>
          <legend>General</legend>
          <label>
            Alias
            <input
              name="alias"
              .value=${registering ? "" : target.device.alias}
              placeholder=${defaultName}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${pending || testing}>
          <legend>Connection</legend>
          <label>
            Address
            <input
              name="host"
              .value=${registering ? target.host : target.device.host}
              ?readonly=${registering}
              required
            />
          </label>
          <label>
            Port
            <input
              name="port"
              type="number"
              min="1"
              max="65535"
              .value=${String(port)}
              required
            />
          </label>
          <label>
            Username
            <input
              name="username"
              autocomplete="username"
              .value=${registering ? "" : target.username}
              required
            />
          </label>
          <label>
            ${registering ? "Password" : "New password"}
            <input
              name="password"
              type="password"
              autocomplete=${registering ? "current-password" : "new-password"}
              placeholder=${registering ? nothing : "Keep current password"}
              ?required=${registering}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${pending || testing}>
          <legend>Advanced</legend>
          <label>
            Protocol
            <select
              name="web_proto"
              @change=${(event: Event) => this.controller.switchPortProtocol(event, protocol)}
            >
              <option value="https" ?selected=${protocol === "https"}>
                HTTPS
              </option>
              <option value="http" ?selected=${protocol === "http"}>
                HTTP
              </option>
            </select>
          </label>
          <label>
            <input
              name="verify_ssl"
              type="checkbox"
              .checked=${!registering && target.device.verify_ssl}
            />
            Verify HTTPS certificates
          </label>
          ${
            registering
              ? html`<p class="meta warning">
                  Turning verification off allows self-signed certificates but
                  skips certificate checks. HTTP is not encrypted. Verify the
                  address and only continue if you trust the device and network.
                </p>`
              : html`<p class="meta">
                  Use HTTPS with certificate verification when possible. HTTP is
                  not encrypted.
                </p>`
          }
        </fieldset>
        <div class="actions">
          <axis-button
            type="submit"
            variant="brand"
            .busy=${pending}
            ?disabled=${pending || testing || mustTest || Boolean(blocked)}
          >
            ${saveLabel}
          </axis-button>
          <axis-button
            type="button"
            .busy=${testing}
            ?disabled=${pending || testing || Boolean(blocked)}
            @click=${(event: Event) => this.controller.testConnection(event)}
          >
            Test connection
          </axis-button>
          <axis-button
            type="button"
            ?disabled=${pending}
            @click=${(event: Event) =>
              registering
                ? this.host.dismissDevice(event)
                : this.controller.closeSettings()}
          >
            Cancel
          </axis-button>
        </div>
        ${message("error", saveError || (test?.failed ? test.message : ""))}
        ${message("status", blocked || this.connectionStatus(mustTest))}
      </form>
    `;
  }
}
