/**
 * Renders the application license dialog.
 */
import { html, nothing } from "lit";
import { type Device } from "../data/devices";
import { confirmation } from "../components/axis-confirmation";
import { fileDrop } from "../components/file-drop";
import { ApplicationsController } from "./applications";
import type { ApplicationsViewHost } from "./applications-view";

export class ApplicationLicenseView {
  constructor(
    private readonly applications: ApplicationsController,
    private readonly host: ApplicationsViewHost,
  ) {}

  render(device: Device, connected: boolean) {
    const app = this.applications.applications?.find(
      (item) => item.name === this.applications.license.appName,
    );
    return html`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"license-dialog"}
        .heading=${"Manage licenses"}
        .closeDisabled=${this.applications.applicationPending}
        .preventDrops=${true}
        @axis-close=${this.applications.license.close.bind(this.applications.license)}
        @axis-cancel=${(event: CustomEvent<Event>) => this.applications.license.close(event.detail)}
        .content=${html`
          <p>
            Choose an application and a license file up to 1 MiB. Administrator
            credentials are required. Uploading a license may replace an
            existing key.
          </p>
          <label>
            Application
            <select
              aria-label="Application"
              .value=${this.applications.license.appName}
              ?disabled=${!connected || this.applications.applicationPending}
              @change=${(event: Event) => {
                this.applications.license.appName = (
                  event.currentTarget as HTMLSelectElement
                ).value;
                this.applications.license.selection = null;
              }}
            >
              <option value="">Select an application</option>
              ${this.applications.applications?.map((app) => html`<option value=${app.name}>${app.nice_name || app.name} (${app.name})</option>`)}
            </select>
          </label>
          ${app ? html`<p>License status: ${app.license_status}</p>` : nothing}
          ${
            app &&
            (app.license_status === "Valid" || app.license_status === "Invalid")
              ? html`<div class="actions">
                    <axis-button
                      data-confirms="license"
                      variant="danger"
                      ?disabled=${!connected || this.applications.applicationPending || this.applications.license.selection === app}
                      @click=${() => (this.applications.license.selection = app)}
                      >Remove license</axis-button
                    >
                  </div>
                  ${
                    this.applications.license.selection === app
                      ? confirmation({
                          id: "license",
                          question: `Remove the license for ${app.nice_name || app.name}?`,
                          confirm: "Confirm license removal",
                          variant: "danger",
                          busy: this.applications.applicationPending,
                          disabled: !connected,
                          onConfirm: () =>
                            void this.applications.license.apply(device),
                          onCancel: () =>
                            (this.applications.license.selection = null),
                        })
                      : nothing
                  }`
              : nothing
          }
          ${fileDrop({
            label: "License file drop area",
            title:
              this.applications.license.file?.name ?? "Upload an .xml file",
            hint: "Drop a file here or choose one · up to 1 MiB",
            accept: ".xml",
            disabled:
              !connected ||
              this.applications.applicationPending ||
              this.applications.license.selection !== null,
            dragging: this.applications.license.dragging,
            selected: this.applications.license.file !== null,
            onDragging: (dragging) => {
              this.applications.license.dragging = dragging;
            },
            onFiles: (files) => this.applications.license.selectFile(files),
            onOther: () => {
              this.applications.license.file = null;
              this.applications.license.error = "Drop one license file.";
            },
          })}
          ${this.applications.license.error ? html`<p class="error" role="alert">${this.applications.license.error}</p>` : nothing}
          ${this.applications.applicationPending ? html`<p role="status">${this.applications.license.selection ? "Removing license…" : "Uploading license file…"}</p>` : nothing}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applications.applicationPending}
              ?disabled=${!connected || this.applications.applicationPending || this.applications.license.selection !== null || !this.applications.license.appName || this.applications.license.file === null}
              @click=${() => this.applications.license.upload(device)}
              >Confirm license upload</axis-button
            >
            <axis-button
              ?disabled=${this.applications.applicationPending}
              @click=${this.applications.license.close.bind(this.applications.license)}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `;
  }
}
