/**
 * Renders the application license dialog.
 */
import { html, nothing } from "lit";
import { type Device } from "../data/devices";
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
              ? this.applications.license.selection === app
                ? html`<p>
                      Remove the license for ${app.nice_name || app.name}?
                    </p>
                    <div class="actions">
                      <axis-button
                        variant="danger"
                        .busy=${this.applications.applicationPending}
                        ?disabled=${!connected || this.applications.applicationPending}
                        @click=${() => this.applications.license.apply(device)}
                        >Confirm license removal</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applications.applicationPending}
                        @click=${() => (this.applications.license.selection = null)}
                        >Cancel removal</axis-button
                      >
                    </div>`
                : html`<axis-button
                    variant="danger"
                    ?disabled=${!connected || this.applications.applicationPending}
                    @click=${() => (this.applications.license.selection = app)}
                    >Remove license</axis-button
                  >`
              : nothing
          }
          <div
            class="installation-drop"
            role="region"
            aria-label="License file drop area"
            ?data-dragging=${this.applications.license.dragging}
            @dragover=${(event: DragEvent) => {
              event.preventDefault();
              if (
                !connected ||
                this.applications.applicationPending ||
                this.applications.license.selection
              )
                return;
              if (event.dataTransfer?.types.includes("Files")) {
                event.dataTransfer.dropEffect = "copy";
                this.applications.license.dragging = true;
              }
            }}
            @dragleave=${(event: DragEvent) => {
              if (
                !(event.relatedTarget instanceof Node) ||
                !(event.currentTarget as HTMLElement).contains(
                  event.relatedTarget,
                )
              )
                this.applications.license.dragging = false;
            }}
            @drop=${(event: DragEvent) => {
              event.preventDefault();
              this.applications.license.dragging = false;
              if (
                !connected ||
                this.applications.applicationPending ||
                this.applications.license.selection
              )
                return;
              if (!event.dataTransfer?.files.length) {
                this.applications.license.file = null;
                this.applications.license.error = "Drop one license file.";
                return;
              }
              this.applications.license.selectFile(event.dataTransfer.files);
            }}
          >
            <p>Drag and drop a license file here</p>
            <span>or</span>
            <axis-button
              ?disabled=${!connected || this.applications.applicationPending || this.applications.license.selection !== null}
              @click=${() => this.host.root().querySelector<HTMLInputElement>(".license-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="license-file"
              type="file"
              accept=".xml"
              hidden
              ?disabled=${!connected || this.applications.applicationPending || this.applications.license.selection !== null}
              @change=${(event: Event) => {
                const input = event.target as HTMLInputElement;
                this.applications.license.selectFile(input.files);
                input.value = "";
              }}
            />
            ${this.applications.license.file ? html`<p>Selected: ${this.applications.license.file.name}</p>` : nothing}
          </div>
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
