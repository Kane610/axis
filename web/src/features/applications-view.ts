import { css, html, nothing } from "lit";
import {
  type AcapCandidate,
  type Application,
  type Device,
} from "../data/devices";
import { isApplicationVersion } from "../application-versions";
import { sortByName } from "../components/axis-button-list";
import { ApplicationsController } from "./applications";

export const applicationsStyles = css`
  .license-dialog select {
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  .installation-drop {
    display: grid;
    justify-items: center;
    gap: var(--axis-space-3);
    padding: var(--axis-space-4);
    border: 2px dashed var(--axis-color-border);
    border-radius: var(--axis-radius-card);
    background: var(--axis-color-surface);
    text-align: center;
  }
  .installation-drop[data-dragging] {
    border-color: var(--axis-color-primary);
    background: var(--axis-color-surface-muted);
  }
  .installation-drop p {
    margin: 0;
    overflow-wrap: anywhere;
  }
  .installation-selection,
  .firmware-selection {
    box-sizing: border-box;
    inline-size: 100%;
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    text-align: start;
  }
  .installation-selection p + p,
  .firmware-selection p + p {
    margin-block-start: var(--axis-space-2);
  }
  .application-info {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .install-versions {
    margin-block-start: var(--axis-space-2);
    margin-inline-start: var(--axis-space-3);
    padding-inline-start: var(--axis-space-3);
    border-inline-start: 2px solid var(--axis-color-primary);
  }
  .application-meta {
    font-size: 0.875rem;
    font-weight: 400;
    opacity: 0.9;
  }
  .application-update {
    color: var(--axis-color-success);
  }
  .application-heading {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--axis-space-3);
  }
  .application-heading h4 {
    margin: 0;
    overflow-wrap: anywhere;
  }
  .policy-toggle {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .policy-toggle input {
    appearance: none;
    box-sizing: border-box;
    inline-size: 2.75rem;
    block-size: 1.5rem;
    border: 1px solid var(--axis-color-border);
    border-radius: 1rem;
    background: var(--axis-color-surface-muted);
    cursor: pointer;
  }
  .policy-toggle input::before {
    content: "";
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    margin: 0.1875rem;
    border-radius: 50%;
    background: var(--axis-color-text);
  }
  .policy-toggle input:checked {
    background: var(--axis-color-primary);
  }
  .policy-toggle input:checked::before {
    transform: translateX(1.25rem);
    background: var(--axis-color-on-primary);
  }
  .policy-toggle input:focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: 2px;
  }
  .policy-toggle input:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  .application-status {
    font-weight: var(--axis-font-weight-medium);
    color: var(--axis-color-warning);
  }
  .application-status[data-status="Running"] {
    color: var(--axis-color-success);
  }
  .update-warning {
    color: var(--axis-color-warning);
  }
  .application-dialog dl {
    margin-block: var(--axis-space-2);
  }
`;

export type ApplicationsViewHost = {
  root(): Pick<ParentNode, "querySelector" | "querySelectorAll">;
  readonly eventContext: HTMLElement;
  updateComplete(): Promise<boolean>;
};

export class ApplicationsView {
  constructor(
    private readonly applications: ApplicationsController,
    private readonly host: ApplicationsViewHost,
  ) {}

  syncDialogs(): void {
    const root = this.host.root();
    const sync = (selector: string, open: boolean) => {
      const dialog = root.querySelector<HTMLDialogElement>(selector);
      if (!dialog) return;
      if (open && !dialog.open) dialog.showModal();
      else if (!open && dialog.open) dialog.close();
    };
    sync(".installation-dialog", this.applications.installationOpen);
    root
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.package-detail",
      )
      ?.syncOpen(
        Boolean(
          this.applications.installDetail && this.applications.installationOpen,
        ),
      );
    sync(".application-dialog", this.applications.selectedApplication !== null);
    sync(".update-dialog", this.applications.updateApp !== null);
    sync(".license-dialog", this.applications.licenseOpen);
  }

  renderDialogs(device: Device, connected: boolean) {
    return html`
      ${this.renderInstallationDialog(device, connected)}
      ${this.renderInstallDetail(connected)}
      ${this.renderApplicationDialog(device, connected)}
      ${this.renderUpdateDialog(device, connected)}
      ${this.renderLicenseDialog(device, connected)}
    `;
  }

  applicationUrl(device: Device, app: Application): string | null {
    const path = app.configuration_page;
    if (!path || path.includes("\\") || !/^\/?local\//.test(path)) return null;
    try {
      const port = device.port ? `:${device.port}` : "";
      const origin = new URL(`${device.web_proto}://${device.host}${port}`);
      if (
        (origin.protocol !== "http:" && origin.protocol !== "https:") ||
        origin.username ||
        origin.password
      )
        return null;
      const url = new URL(path.startsWith("/") ? path : `/${path}`, origin);
      return url.origin === origin.origin && url.pathname.startsWith("/local/")
        ? url.href
        : null;
    } catch {
      return null;
    }
  }

  renderApplications(device: Device, connected: boolean) {
    const cachedApplications = this.applications.summary(device.serial);
    const cachedUpdates = this.applications.savedUpdates(device.serial);
    if (
      this.applications.applicationSupported === false ||
      (this.applications.applicationSupported === null &&
        this.applications.applications === null &&
        this.applications.applicationPolicy === null &&
        cachedApplications === undefined)
    )
      return html`<axis-card>
        <h3>Installed applications</h3>
        ${
          this.applications.applicationSupportError
            ? html`<p role="alert">
                ${this.applications.applicationSupportError}
              </p>`
            : this.applications.applicationSupported === false
              ? html`<p>Applications are not supported by this device.</p>`
              : html`<p role="status">Checking application support…</p>`
        }
        ${
          this.applications.applicationSupportError ||
          this.applications.applicationSupported === false
            ? html`<axis-button
                ?disabled=${!connected || this.applications.applicationSupportPending !== null}
                @click=${() => this.applications.openApplications(device.serial, true)}
                >Retry support check</axis-button
              >`
            : nothing
        }
      </axis-card>`;
    const controlsDisabled =
      !connected ||
      this.applications.applicationsStale ||
      (this.applications.applicationLoading &&
        this.applications.applications === null) ||
      this.applications.applicationPending ||
      this.applications.policyConfirmation !== null ||
      this.applications.applicationConfirmation !== null ||
      this.applications.updateApp !== null ||
      this.applications.updateConfirmation !== null ||
      this.applications.licenseSelection !== null ||
      this.applications.installationOpen ||
      this.applications.licenseOpen ||
      this.applications.applicationSupported !== true;
    const result = this.applications.applicationResult;
    const stopped =
      result &&
      this.applications.applications?.find(
        (app) =>
          app.name === result.name &&
          app.version === result.version &&
          app.vendor === result.vendor &&
          app.status === "Stopped",
      );
    const applicationItems = this.applications.applications
      ? sortByName(
          this.applications.applications,
          (app) => app.nice_name || app.name,
        ).map((app) => {
          const update = this.applications.applicationUpdates.find(
            (item) =>
              item.name === app.name &&
              item.version === app.version &&
              item.status === app.status,
          );
          const upgrade = update?.candidates.find(
            (candidate) =>
              !candidate.downgrade && candidate.warnings.length === 0,
          );
          const incomplete = upgrade?.findings.some(
            (finding) => finding.kind === "not_checked",
          );
          const savedUpdate = cachedUpdates?.find(
            (item) =>
              item.name === app.name &&
              item.version === app.version &&
              item.status === app.status,
          );
          return html`
            <li>
              <axis-button
                ?disabled=${controlsDisabled}
                @click=${() => {
                  this.applications.applicationMessage = "";
                  this.applications.selectedApplication = app;
                }}
              >
                <span class="application-info">
                  <span>${app.nice_name || app.name}</span>
                  <span class="application-meta">
                    ${app.status || "Unknown"} — Version
                    ${app.version || "Unknown"} — Signature:
                    ${app.signature_status || "Unknown"}
                  </span>
                  ${
                    upgrade
                      ? html`<span
                          class="application-meta ${incomplete ? "update-warning" : "application-update"}"
                          >${incomplete ? "Update candidate" : "Update available"}:
                          ${upgrade.package.version}${incomplete ? " — verification incomplete" : ""}</span
                        >`
                      : savedUpdate?.candidate_versions.length
                        ? html`<span class="application-meta update-warning"
                            >Saved update candidates:
                            ${savedUpdate.candidate_versions.join(", ")} —
                            refresh to review</span
                          >`
                        : nothing
                  }
                </span>
              </axis-button>
            </li>
          `;
        })
      : sortByName(
          cachedApplications ?? [],
          (app) => app.nice_name || app.name,
        ).map((app) => {
          const update = cachedUpdates?.find(
            (item) =>
              item.name === app.name &&
              item.version === app.version &&
              item.status === app.status,
          );
          return html`
            <li>
              <axis-button disabled>
                <span class="application-info">
                  <span>${app.nice_name || app.name}</span>
                  <span class="application-meta">
                    ${app.status || "Unknown"} — Version
                    ${app.version || "Unknown"} — Signature:
                    ${app.signature_status || "Unknown"}
                  </span>
                  ${
                    update?.candidate_versions.length
                      ? html`<span class="application-meta update-warning"
                          >Saved update candidates:
                          ${update.candidate_versions.join(", ")} — refresh to
                          review</span
                        >`
                      : nothing
                  }
                </span>
              </axis-button>
            </li>
          `;
        });
    return html`
      <axis-card>
        ${
          this.applications.applicationSupported !== true
            ? html`<p
                  role=${this.applications.applicationSupportError ? "alert" : "status"}
                >
                  ${this.applications.applicationSupportError || "Application support must be checked before making changes."}
                </p>
                <axis-button
                  ?disabled=${!connected || this.applications.applicationSupportPending !== null}
                  @click=${() => this.applications.openApplications(device.serial, true)}
                  >Retry support check</axis-button
                >`
            : nothing
        }
        <div class="application-heading">
          <h3>Installed applications</h3>
          <div class="actions">
            <axis-button
              class="installation-trigger"
              variant="brand"
              ?disabled=${controlsDisabled}
              @click=${() => this.applications.openInstallation(device.serial)}
              >Install application</axis-button
            >
            <axis-button
              class="license-trigger"
              ?disabled=${controlsDisabled || !this.applications.applications?.length}
              @click=${() => {
                this.applications.applicationMessage = "";
                this.applications.licenseError = "";
                this.applications.licenseOpen = true;
              }}
              >Manage licenses</axis-button
            >
          </div>
        </div>
        ${
          !this.applications.applications && cachedApplications !== undefined
            ? html`<p role="status">
                ${
                  cachedApplications?.length
                    ? "Saved application summary. Details and actions require a live refresh."
                    : "Saved summary reports no installed applications. Refresh to confirm current state."
                }
              </p>`
            : nothing
        }
        <div>
          <label class="policy-toggle">
            <input
              type="checkbox"
              role="switch"
              .checked=${this.applications.applicationPolicy === true}
              ?disabled=${controlsDisabled || this.applications.applicationPolicy === null || this.applications.applicationPolicyStale}
              @change=${(event: Event) => {
                const input = event.currentTarget as HTMLInputElement;
                input.checked = this.applications.applicationPolicy === true;
                this.applications.policyConfirmation =
                  this.applications.applicationPolicy;
              }}
            />
            Allow unsigned applications (AllowUnsigned)
          </label>
          ${
            this.applications.policyConfirmation !== null
              ? html`
                  <p>
                    ${this.applications.policyConfirmation ? "Disallow unsigned applications on this device?" : "Allow unsigned applications on this device? This weakens application security."}
                  </p>
                  <div class="actions">
                    <axis-button
                      variant=${this.applications.policyConfirmation ? "brand" : "danger"}
                      ?disabled=${!connected || this.applications.applicationsStale || this.applications.applicationPending || this.applications.applicationPolicy === null || this.applications.applicationPolicyStale}
                      @click=${() => this.applications.applyPolicy(device)}
                      >Confirm policy change</axis-button
                    >
                    <axis-button
                      @click=${() => (this.applications.policyConfirmation = null)}
                      >Cancel policy change</axis-button
                    >
                  </div>
                `
              : nothing
          }
          ${
            this.applications.applicationPolicy === null ||
            this.applications.applicationPolicyStale
              ? html`<p role="status">
                    Policy:
                    ${this.applications.applicationPolicyError || "Refresh required."}
                  </p>
                  <axis-button
                    ?disabled=${!connected || this.applications.applicationSupported !== true || this.applications.applicationPending || this.applications.installationOpen || this.applications.licenseOpen}
                    @click=${() => this.applications.loadApplicationInfo(device.serial)}
                    >Refresh application information</axis-button
                  >`
              : nothing
          }
        </div>
        ${
          this.applications.applicationMessage
            ? html`<p
                  role=${this.applications.applicationFailed || this.applications.applicationListError ? "alert" : "status"}
                >
                  ${this.applications.applicationMessage}
                  ${this.applications.applicationListError ? `Refresh failed: ${this.applications.applicationListError}` : nothing}
                </p>
                ${
                  !this.applications.applicationFailed && stopped
                    ? html`<axis-button
                        .busy=${this.applications.applicationPending}
                        ?disabled=${controlsDisabled}
                        @click=${() => {
                          this.applications.selectedApplication = stopped;
                          void this.applications.applyApplicationAction(
                            device,
                            {
                              app: stopped,
                              action: "start",
                            },
                          );
                        }}
                        >Start ${stopped.nice_name || stopped.name}</axis-button
                      >`
                    : nothing
                }`
            : nothing
        }
        ${
          this.applications.applicationsStale ||
          this.applications.applicationListError ||
          (this.applications.applicationFailed &&
            this.applications.applications !== null)
            ? html`${this.applications.applicationListError && !this.applications.applicationMessage ? html`<p role="alert">${this.applications.applicationListError}</p>` : nothing}
                ${this.applications.applicationsStale ? html`<p role="status">Application list may be out of date.</p>` : nothing}
                <axis-button
                  ?disabled=${!connected || this.applications.applicationSupported !== true || this.applications.applicationLoading || this.applications.applicationPending || this.applications.updateApp !== null}
                  @click=${() => this.applications.loadApplications(device.serial)}
                  >Refresh applications</axis-button
                >`
            : nothing
        }
        ${this.applications.applications?.length === 0 ? html`<p>No applications installed.</p>` : nothing}
        ${
          this.applications.applicationUpdatesError ||
          this.applications.applicationUpdatesStale
            ? html`${
                  this.applications.applicationUpdatesError
                    ? html`<p role="alert">
                        Update check failed:
                        ${this.applications.applicationUpdatesError}
                      </p>`
                    : html`<p role="status">
                        Update information may be out of date.
                      </p>`
                }
                <axis-button
                  ?disabled=${!connected || this.applications.applicationSupported !== true || this.applications.applicationUpdatesLoading || this.applications.applicationPending}
                  @click=${() => this.applications.loadAcapUpdates(device.serial)}
                  >Retry update check</axis-button
                >`
            : nothing
        }
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Applications"}
          .items=${applicationItems}
        ></axis-button-list>
      </axis-card>
    `;
  }

  closeApplicationDialog(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applications.applicationPending) return;
    this.applications.selectedApplication = null;
    this.applications.applicationConfirmation = null;
  }

  renderApplicationDialog(device: Device, connected: boolean) {
    const app = this.applications.selectedApplication;
    const confirmation = this.applications.applicationConfirmation;
    const update = this.applications.applicationUpdates.find(
      (item) =>
        item.name === app?.name &&
        item.version === app.version &&
        item.status === app.status,
    );
    const controlsDisabled =
      !connected ||
      this.applications.applicationsStale ||
      this.applications.applicationSupported !== true ||
      (this.applications.applicationLoading &&
        this.applications.applications === null) ||
      this.applications.applicationPending ||
      this.applications.updateApp !== null;
    const url = app ? this.applicationUrl(device, app) : null;
    const canOpenConfiguration = app?.status === "Running" && !controlsDisabled;
    return html`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"application-dialog"}
        .heading=${app?.nice_name || app?.name || ""}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${this.applications.updateApp !== null}
        @axis-close=${this.closeApplicationDialog.bind(this)}
        @axis-cancel=${(event: CustomEvent<Event>) => this.closeApplicationDialog(event.detail)}
        .content=${html`
          ${
            app
              ? html`
                  <span class="application-status" data-status=${app.status}
                    >${app.status}</span
                  >
                  ${this.applications.applicationMessage ? html`<p role=${this.applications.applicationFailed ? "alert" : "status"}>${this.applications.applicationMessage}</p>` : nothing}
                  ${
                    this.applications.applicationsStale
                      ? html`<p role="status">
                            Application details may be out of date.
                          </p>
                          <axis-button
                            ?disabled=${!connected || this.applications.applicationLoading || this.applications.applicationPending || this.applications.updateApp !== null}
                            @click=${() => this.applications.loadApplications(device.serial)}
                            >Refresh applications</axis-button
                          >`
                      : nothing
                  }
                  ${this.applications.applicationSupportError ? html`<p role="alert">${this.applications.applicationSupportError} Close this dialog to retry the support check.</p>` : this.applications.applicationSupported === false ? html`<p role="alert">Applications are not supported by this device. Close this dialog to retry the support check.</p>` : nothing}
                  <dl>
                    <dt>Package</dt>
                    <dd>${app.name}</dd>
                    <dt>Version</dt>
                    <dd>${app.version || "Unknown"}</dd>
                    <dt>Vendor</dt>
                    <dd>${app.vendor || "Unknown"}</dd>
                    <dt>License</dt>
                    <dd>${app.license_status}</dd>
                    ${
                      app.bundled
                        ? html`<dt>Bundled</dt>
                            <dd>${app.bundled}</dd>`
                        : nothing
                    }
                    ${
                      app.signature_status
                        ? html`<dt>Signature</dt>
                            <dd>${app.signature_status}</dd>`
                        : nothing
                    }
                    ${
                      app.resources?.length
                        ? html`<dt>Resources</dt>
                            <dd>
                              ${app.resources.map((resource) => `${resource.name || "Unknown"}: ${resource.used || "Unknown"}`).join(", ")}
                            </dd>`
                        : nothing
                    }
                    ${
                      app.compatible_os_versions?.length
                        ? html`<dt>Compatible OS versions</dt>
                            <dd>
                              ${app.compatible_os_versions.map((range) => `${range.Min || "Any"} – ${range.Max || "Any"}`).join(", ")}
                            </dd>`
                        : nothing
                    }
                    ${
                      app.application_id
                        ? html`<dt>Application ID</dt>
                            <dd>${app.application_id}</dd>`
                        : nothing
                    }
                    ${
                      app.license_expiration_date
                        ? html`<dt>License expires</dt>
                            <dd>${app.license_expiration_date}</dd>`
                        : nothing
                    }
                  </dl>
                  ${
                    update
                      ? html`<axis-button
                          ?disabled=${controlsDisabled || this.applications.applicationUpdatesLoading || this.applications.applicationUpdatesStale || !!this.applications.applicationUpdatesError}
                          @click=${() => {
                            this.applications.applicationMessage = "";
                            this.applications.updateApp = app;
                            this.applications.expandedUpdates = false;
                          }}
                          >View versions
                          (${update.candidates.length})</axis-button
                        >`
                      : nothing
                  }
                  ${
                    confirmation?.app === app
                      ? html` <p>
                            ${
                              confirmation.action === "remove"
                                ? `Uninstall ${app.nice_name || app.name} and remove its data?`
                                : `${confirmation.action === "start" ? "Start" : confirmation.action === "restart" ? "Restart" : "Stop"} ${app.nice_name || app.name}?`
                            }
                          </p>
                          <div class="actions">
                            <axis-button
                              variant=${confirmation.action === "remove" ? "danger" : "brand"}
                              .busy=${this.applications.applicationPending}
                              ?disabled=${controlsDisabled}
                              @click=${() => this.applications.applyApplicationAction(device)}
                              >Confirm
                              ${confirmation.action === "remove" ? "uninstall" : confirmation.action}</axis-button
                            >
                            <axis-button
                              ?disabled=${this.applications.applicationPending}
                              @click=${() => (this.applications.applicationConfirmation = null)}
                              >Cancel</axis-button
                            >
                          </div>`
                      : html` <div class="actions">
                          ${
                            app.status === "Running" || app.status === "Stopped"
                              ? html`<axis-button
                                  .busy=${this.applications.applicationPending}
                                  ?disabled=${controlsDisabled}
                                  @click=${() => {
                                    this.applications.applicationMessage = "";
                                    void this.applications.applyApplicationAction(
                                      device,
                                      {
                                        app,
                                        action:
                                          app.status === "Running"
                                            ? "stop"
                                            : "start",
                                      },
                                    );
                                  }}
                                  >${app.status === "Running" ? "Stop" : "Start"}</axis-button
                                >`
                              : nothing
                          }
                          ${
                            app.status === "Running"
                              ? html`<axis-button
                                  ?disabled=${controlsDisabled}
                                  @click=${() => {
                                    this.applications.applicationMessage = "";
                                    this.applications.applicationConfirmation =
                                      {
                                        app,
                                        action: "restart",
                                      };
                                  }}
                                  >Restart</axis-button
                                >`
                              : nothing
                          }
                          ${
                            url
                              ? html`<axis-button
                                  href=${canOpenConfiguration ? url : nothing}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  ?disabled=${!canOpenConfiguration}
                                  >Open configuration</axis-button
                                >`
                              : app.configuration_page
                                ? html`<span
                                    >Configuration link unavailable</span
                                  >`
                                : nothing
                          }
                          <axis-button
                            variant="danger"
                            ?disabled=${controlsDisabled}
                            @click=${() => {
                              this.applications.applicationMessage = "";
                              this.applications.applicationConfirmation = {
                                app,
                                action: "remove",
                              };
                            }}
                            >Uninstall</axis-button
                          >
                        </div>`
                  }
                `
              : nothing
          }
        `}
      ></axis-dialog>
    `;
  }

  renderAcapFindings(candidate: AcapCandidate) {
    const labels = {
      incompatible: "Incompatible",
      unknown: "Unknown",
      not_checked: "Not checked",
      review: "Review",
    };
    return candidate.findings.map(
      (finding) =>
        html`<p class=${finding.kind === "not_checked" ? "" : "update-warning"}>
          ${labels[finding.kind]}: ${finding.message}
        </p>`,
    );
  }

  renderAcapCandidates(
    candidates: AcapCandidate[],
    expanded: boolean,
    disabled: boolean,
    mode: "update" | "install",
    select: (candidate: AcapCandidate) => void,
    toggle: () => void,
    selected?: AcapCandidate | null,
  ) {
    return html`
      <axis-button-list
        .eventContext=${this.host.eventContext}
        .label=${"Package versions"}
        .items=${(expanded ? candidates : candidates.slice(0, 5)).map(
          (candidate) =>
            html`<li>
              <axis-button
                data-package-file=${candidate.package.filename}
                ?disabled=${disabled}
                .pressed=${mode === "install" ? candidate === selected : undefined}
                @click=${() => select(candidate)}
              >
                <span class="application-info">
                  <span>Version ${candidate.package.version || "Unknown"}</span>
                  <span class="application-meta"
                    >${candidate.package.vendor || "Unknown vendor"} —
                    Signature:
                    ${candidate.package.signature === "present_unverified" ? "present, not verified" : candidate.package.signature === "not_detected" ? "not detected" : "unknown"}</span
                  >
                  ${candidate === selected ? html`<span class="application-meta">Selected</span>` : nothing}
                  ${this.renderCandidateBadges(candidate, candidate === candidates[0])}
                </span>
              </axis-button>
            </li>`,
        )}
      ></axis-button-list>
      ${candidates.length > 5 ? html`<axis-button ?disabled=${disabled} .expanded=${expanded} @click=${toggle}>${expanded ? "Show fewer versions" : `Show ${candidates.length - 5} more ${candidates.length === 6 ? "version" : "versions"}`}</axis-button>` : nothing}
    `;
  }

  closeInstallDetail(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.applications.installDetail = null;
  }

  renderCandidateBadges(candidate: AcapCandidate, newest = false) {
    const incompatible = candidate.findings.some(
      (finding) => finding.kind === "incompatible",
    );
    const unknown = candidate.findings.some(
      (finding) => finding.kind === "unknown",
    );
    return html`
      ${newest && isApplicationVersion(candidate.package.version) ? html`<span class="application-meta">Newest</span>` : nothing}
      ${candidate.downgrade ? html`<span class="application-meta update-warning">Downgrade</span>` : nothing}
      ${incompatible ? html`<span class="application-meta update-warning">Declared incompatibility</span>` : nothing}
      ${unknown ? html`<span class="application-meta update-warning">Verification incomplete</span>` : nothing}
      ${candidate.warnings.length && !incompatible && !unknown && !candidate.downgrade ? html`<span class="application-meta update-warning">Review needed</span>` : nothing}
    `;
  }

  renderPackageDetails(candidate: AcapCandidate) {
    const packageFile = candidate.package;
    return html`
      <dl>
        <dt>Application</dt>
        <dd>${packageFile.friendly_name || packageFile.name || "Unknown"}</dd>
        <dt>Version</dt>
        <dd>${packageFile.version || "Unknown"}</dd>
        <dt>Source</dt>
        <dd>Server catalog</dd>
        <dt>Vendor</dt>
        <dd>${packageFile.vendor || "Unknown"}</dd>
        <dt>Signature</dt>
        <dd>
          ${packageFile.signature === "present_unverified" ? "Present, not verified" : packageFile.signature === "not_detected" ? "Not detected" : "Unknown"}
        </dd>
        <dt>Compatible AXIS OS</dt>
        <dd>
          ${packageFile.os_ranges?.length ? packageFile.os_ranges.map(([min, max]) => `${min || "?"}–${max || "?"}`).join(", ") : "Unknown"}
        </dd>
      </dl>
      ${this.renderAcapFindings(candidate)}
      <details>
        <summary>Technical details</summary>
        <dl>
          <dt>File</dt>
          <dd>${packageFile.filename}</dd>
          <dt>Vendor ID</dt>
          <dd>${packageFile.vendor_id || "Unknown"}</dd>
          <dt>Architecture</dt>
          <dd>${packageFile.architecture || "Unknown"}</dd>
          <dt>SDK</dt>
          <dd>${packageFile.sdk || "Unknown"}</dd>
          <dt>Size</dt>
          <dd>
            ${packageFile.size === undefined ? "Unknown" : `${packageFile.size} bytes`}
          </dd>
        </dl>
      </details>
    `;
  }

  renderInstallDetail(connected: boolean) {
    const candidate = this.applications.installDetail;
    const packageFile = candidate?.package;
    return html`<axis-dialog
      .eventContext=${this.host.eventContext}
      class="package-detail"
      .dialogClass=${"package-dialog"}
      .heading=${`${packageFile?.friendly_name || packageFile?.name || "Package"} — ${packageFile?.version || "Unknown version"}`}
      @axis-close=${this.closeInstallDetail.bind(this)}
      @axis-cancel=${(event: CustomEvent<Event>) => this.closeInstallDetail(event.detail)}
      .content=${
        candidate && packageFile
          ? html`
              ${this.renderPackageDetails(candidate)}
              <axis-button
                variant="brand"
                ?disabled=${!connected || this.applications.applicationPending || !this.applications.installCandidates?.includes(candidate)}
                @click=${() => {
                  this.applications.installCandidate = candidate;
                  this.applications.installationFile = null;
                  this.applications.installationError = "";
                  this.applications.installDetail = null;
                  void this.host
                    .updateComplete()
                    .then(() =>
                      this.host
                        .root()
                        .querySelector<HTMLElement>(".installation-selection")
                        ?.focus(),
                    );
                }}
                >Select package</axis-button
              >
            `
          : nothing
      }
    ></axis-dialog>`;
  }

  renderUpdateDialog(device: Device, connected: boolean) {
    const app = this.applications.updateApp;
    const selection = this.applications.updateConfirmation;
    const recovery = this.applications.updateRecovery;
    const update = this.applications.applicationUpdates.find(
      (item) =>
        item.name === app?.name &&
        item.version === app.version &&
        item.status === app.status,
    );
    return html`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"update-dialog"}
        .heading=${`Application versions: ${app?.nice_name || app?.name || ""}`}
        .closeDisabled=${this.applications.applicationPending}
        @axis-close=${this.applications.closeUpdateDialog.bind(this.applications)}
        @axis-cancel=${(event: CustomEvent<Event>) => this.applications.closeUpdateDialog(event.detail)}
        .content=${html`
          ${
            recovery
              ? html`
                  <p role="alert">${recovery.message}</p>
                  <p>
                    Package: ${recovery.candidate.package.filename}
                    (${recovery.candidate.package.version || "unknown version"})
                  </p>
                  ${
                    recovery.status === "checking"
                      ? html`<p role="status">
                          Checking installed applications…
                        </p>`
                      : recovery.status === "unavailable"
                        ? html`<p role="alert">
                              Could not check installed
                              applications${recovery.refreshError ? `: ${recovery.refreshError}` : "."}
                            </p>
                            <axis-button
                              ?disabled=${!connected || this.applications.applicationPending}
                              @click=${() => this.applications.refreshUpdateRecovery(device.serial)}
                              >Check applications</axis-button
                            >`
                        : recovery.status === "changed"
                          ? html`<p role="alert">
                              The application changed. Close this dialog and
                              review its current state before continuing.
                            </p>`
                          : recovery.status === "missing"
                            ? html`<p>
                                The application is no longer installed.
                              </p>`
                            : html`<p>The application is still installed.</p>`
                  }
                  ${
                    recovery.eligible &&
                    recovery.candidate.replacement &&
                    (recovery.status === "installed" ||
                      recovery.status === "missing")
                      ? recovery.confirming
                        ? html` <p>
                              ${recovery.status === "installed" ? `Remove ${recovery.app.nice_name || recovery.app.name} ${recovery.app.version || "unknown version"} and install ${recovery.candidate.package.version || "unknown version"}? Removal deletes the application's data and settings. The new installation may fail.` : `Install ${recovery.candidate.package.version || "unknown version"}? The device will make the final compatibility and signature checks.`}
                            </p>
                            ${this.renderAcapFindings({ ...recovery.candidate, ...recovery.candidate.replacement })}
                            <div class="actions">
                              <axis-button
                                variant=${recovery.status === "installed" ? "danger" : "brand"}
                                .busy=${this.applications.applicationPending}
                                ?disabled=${!connected || this.applications.applicationPending}
                                @click=${() => this.applications.applyApplicationReplacement(device)}
                                >Confirm
                                ${recovery.status === "installed" ? "remove and install" : "install"}</axis-button
                              >
                              <axis-button
                                ?disabled=${this.applications.applicationPending}
                                @click=${() => (this.applications.updateRecovery = { ...recovery, confirming: false })}
                                >Cancel</axis-button
                              >
                            </div>`
                        : html` <p>
                              ${recovery.status === "installed" ? "The device rejected this upgrade because the vendor IDs differ. Removing the existing application allows you to try installing this package instead." : "You can install the reviewed package now that the application is absent."}
                            </p>
                            <axis-button
                              variant=${recovery.status === "installed" ? "danger" : "brand"}
                              ?disabled=${!connected || this.applications.applicationPending}
                              @click=${() => (this.applications.updateRecovery = { ...recovery, confirming: true })}
                              >${recovery.status === "installed" ? "Remove and install" : "Install"}</axis-button
                            >`
                      : nothing
                  }
                `
              : selection && app
                ? html`
                    ${this.renderPackageDetails(selection.candidate)}
                    <p>
                      Change ${app.nice_name || app.name} from
                      ${app.version || "unknown version"} to
                      ${selection.candidate.package.version || "unknown version"}
                      using ${selection.candidate.package.filename}? An
                      interrupted or failed upgrade can remove both versions.
                      Signature status:
                      ${selection.candidate.package.signature === "present_unverified" ? "present, not verified" : selection.candidate.package.signature === "not_detected" ? "not detected" : "unknown"}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${selection.candidate.warnings.length ? html`<p>Confirming acknowledges these findings; the device may still reject the package.</p>` : nothing}
                    <div class="actions">
                      <axis-button
                        variant="brand"
                        .busy=${this.applications.applicationPending}
                        ?disabled=${!connected || this.applications.applicationPending || this.applications.applicationUpdatesLoading || this.applications.applicationUpdatesStale || !!this.applications.applicationUpdatesError}
                        @click=${() => this.applications.applyApplicationUpdate(device)}
                        >Confirm
                        ${selection.candidate.downgrade ? "downgrade" : "update"}</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applications.applicationPending}
                        @click=${() => this.applications.backToUpdateVersions()}
                        >Back to versions</axis-button
                      >
                    </div>
                  `
                : update && app
                  ? this.renderAcapCandidates(
                      update.candidates,
                      this.applications.expandedUpdates,
                      !connected ||
                        this.applications.applicationPending ||
                        this.applications.applicationUpdatesLoading ||
                        this.applications.applicationUpdatesStale ||
                        !!this.applications.applicationUpdatesError,
                      "update",
                      (candidate) =>
                        (this.applications.updateConfirmation = {
                          app,
                          candidate,
                        }),
                      () =>
                        (this.applications.expandedUpdates =
                          !this.applications.expandedUpdates),
                    )
                  : html`<p>
                      Versions are no longer available. Close and refresh the
                      application list.
                    </p>`
          }
        `}
      ></axis-dialog>
    `;
  }

  renderInstallationDialog(device: Device, connected: boolean) {
    const groups = new Map<string, AcapCandidate[]>();
    for (const candidate of this.applications.installCandidates ?? []) {
      const name = candidate.package.name;
      const group = groups.get(name);
      if (group) group.push(candidate);
      else groups.set(name, [candidate]);
    }
    const apps = sortByName(
      [...groups.entries()],
      ([, candidates]) =>
        candidates[0].package.friendly_name || candidates[0].package.name,
    );
    return html`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"installation-dialog"}
        .heading=${"Install application"}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${Boolean(this.applications.installDetail && this.applications.installationOpen)}
        .preventDrops=${true}
        @axis-close=${this.applications.closeInstallation.bind(this.applications)}
        @axis-cancel=${(event: CustomEvent<Event>) => this.applications.closeInstallation(event.detail)}
        .content=${html`
          <p>
            Choose a server package or upload an .eap file up to 1024 MB (1
            GiB). Administrator credentials are required.
          </p>
          <details>
            <summary>Device requirements</summary>
            <p>
              Hardware architecture:
              ${this.applications.applicationArchitecture}
            </p>
            <p>Supported SDKs: ${this.applications.applicationSdks}</p>
            <p>
              Unsigned applications:
              ${this.applications.applicationPolicy === null ? this.applications.applicationPolicyError : this.applications.applicationPolicy ? "Allowed" : "Not allowed"}
            </p>
            <p>
              Signed packages may temporarily require approximately twice their
              size in available device RAM during installation.
            </p>
          </details>
          <h3>Available server packages</h3>
          ${this.applications.installCandidatesLoading ? html`<p role="status">Checking server packages…</p>` : nothing}
          ${this.applications.installCandidatesError ? html`<p class="error" role="alert">${this.applications.installCandidatesError}</p>` : nothing}
          ${this.applications.installCandidates?.length === 0 ? html`<p>No new applications found in the server catalog.</p>` : nothing}
          <axis-button-list
            .eventContext=${this.host.eventContext}
            .label=${"Suggested applications"}
            .items=${(this.applications.installAppsExpanded
              ? apps
              : apps.slice(0, 5)
            ).map(([name, candidates]) => {
              const candidate = candidates[0];
              const friendly = candidate.package.friendly_name || name;
              const label = friendly === name ? name : `${friendly} (${name})`;
              return html`
                <li>
                  <axis-button
                    ?disabled=${!connected || this.applications.applicationPending}
                    .expanded=${this.applications.installExpandedApp === name}
                    variant=${this.applications.installExpandedApp === name ? "brand" : "neutral"}
                    @click=${() => {
                      this.applications.installExpandedApp =
                        this.applications.installExpandedApp === name
                          ? ""
                          : name;
                      this.applications.installCandidatesExpanded = false;
                    }}
                  >
                    <span class="application-info">
                      <span>${label}</span>
                      <span class="application-meta">
                        ${candidate.package.vendor || "Unknown vendor"} —
                        Version ${candidate.package.version || "Unknown"} —
                        Signature:
                        ${candidate.package.signature === "present_unverified" ? "present, not verified" : candidate.package.signature === "not_detected" ? "not detected" : "unknown"}
                      </span>
                      <span class="application-meta">
                        ${candidates.length}
                        ${candidates.length === 1 ? "version" : "versions"}
                        available
                      </span>
                      ${this.renderCandidateBadges(candidate)}
                    </span>
                  </axis-button>
                  ${
                    this.applications.installExpandedApp === name
                      ? html`<section
                          class="install-versions"
                          aria-label=${`Versions of ${label}`}
                        >
                          <p>Choose a version of ${friendly}</p>
                          ${this.renderAcapCandidates(
                            candidates,
                            this.applications.installCandidatesExpanded,
                            !connected || this.applications.applicationPending,
                            "install",
                            (candidate) => {
                              this.applications.installDetail = candidate;
                            },
                            () =>
                              (this.applications.installCandidatesExpanded =
                                !this.applications.installCandidatesExpanded),
                            this.applications.installCandidate,
                          )}
                        </section>`
                      : nothing
                  }
                </li>
              `;
            })}
          ></axis-button-list>
          ${
            apps.length > 5
              ? html`
                  <div class="actions">
                    <axis-button
                      ?disabled=${!connected || this.applications.applicationPending}
                      @click=${() => (this.applications.installAppsExpanded = !this.applications.installAppsExpanded)}
                      >${this.applications.installAppsExpanded ? "Show fewer applications" : `Show ${apps.length - 5} more ${apps.length === 6 ? "application" : "applications"}`}</axis-button
                    >
                  </div>
                `
              : nothing
          }
          <h3>Choose a package file</h3>
          <div
            class="installation-drop"
            role="region"
            aria-label="Application package drop area"
            ?data-dragging=${this.applications.installationDragging}
            @dragover=${(event: DragEvent) => {
              event.preventDefault();
              if (!connected || this.applications.applicationPending) return;
              if (event.dataTransfer?.types.includes("Files")) {
                event.dataTransfer.dropEffect = "copy";
                this.applications.installationDragging = true;
              }
            }}
            @dragleave=${(event: DragEvent) => {
              if (
                !(event.relatedTarget instanceof Node) ||
                !(event.currentTarget as HTMLElement).contains(
                  event.relatedTarget,
                )
              )
                this.applications.installationDragging = false;
            }}
            @drop=${(event: DragEvent) => {
              event.preventDefault();
              this.applications.installationDragging = false;
              if (!connected || this.applications.applicationPending) return;
              if (!event.dataTransfer?.files.length) {
                this.applications.installationFile = null;
                this.applications.installCandidate = null;
                this.applications.installationError =
                  "Drop one application package.";
                return;
              }
              this.applications.selectInstallationFile(
                event.dataTransfer.files,
              );
            }}
          >
            <p>Drag and drop an application package here</p>
            <span>or</span>
            <axis-button
              class="choose-file"
              ?disabled=${!connected || this.applications.applicationPending}
              .expanded=${this.applications.installAppsExpanded}
              @click=${() =>
                this.host
                  .root()
                  .querySelector<HTMLInputElement>(".installation-file")
                  ?.click()}
              >Choose file</axis-button
            >
            <input
              class="installation-file"
              type="file"
              accept=".eap"
              hidden
              ?disabled=${!connected || this.applications.applicationPending}
              @change=${(event: Event) => {
                const input = event.target as HTMLInputElement;
                this.applications.selectInstallationFile(input.files);
                input.value = "";
              }}
            />
          </div>
          <section
            class="installation-selection"
            aria-label="Selected application"
            tabindex="-1"
          >
            <h3>Selected application</h3>
            ${
              this.applications.installCandidate ||
              this.applications.installationFile
                ? html`
                    <p>New applications are not started automatically.</p>
                    ${this.applications.installationFile ? html`<p>A matching application may be upgraded or downgraded. If an upgrade fails or is interrupted, both versions may be removed. A running application restarts after an upgrade.</p>` : nothing}
                  `
                : nothing
            }
            <p role="status">
              ${
                this.applications.installCandidate
                  ? html`<strong>Selected server package:</strong>
                      ${this.applications.installCandidate.package.friendly_name || this.applications.installCandidate.package.name},
                      ${this.applications.installCandidate.package.version || "unknown version"}
                      (${this.applications.installCandidate.package.filename})`
                  : this.applications.installationFile
                    ? html`<strong>Selected:</strong>
                        ${this.applications.installationFile.name}`
                    : "No application package selected."
              }
            </p>
            ${
              this.applications.installCandidate ||
              this.applications.installationFile
                ? html`
                    <p>
                      Source:
                      ${this.applications.installCandidate ? "Server catalog" : "Uploaded file"}
                    </p>
                    ${this.applications.installationFile ? html`<p>Package metadata and compatibility have not been checked locally. The device validates the uploaded package.</p>` : nothing}
                    <axis-button
                      ?disabled=${!connected || this.applications.applicationPending}
                      @click=${() => {
                        const filename =
                          this.applications.installCandidate?.package.filename;
                        this.applications.installCandidate = null;
                        this.applications.installationFile = null;
                        this.applications.installationError = "";
                        void this.host.updateComplete().then(() => {
                          const row = Array.from(
                            this.host
                              .root()
                              .querySelectorAll<HTMLElement>(
                                ".installation-dialog axis-button[data-package-file]",
                              ),
                          ).find(
                            (item) =>
                              item.getAttribute("data-package-file") ===
                              filename,
                          );
                          (
                            row ??
                            this.host
                              .root()
                              .querySelector<HTMLElement>(
                                ".installation-dialog .choose-file",
                              )
                          )?.focus();
                        });
                      }}
                      >Change selection</axis-button
                    >
                  `
                : nothing
            }
            ${
              this.applications.installCandidate
                ? html`
                    <p>
                      Signature:
                      ${this.applications.installCandidate.package.signature === "present_unverified" ? "present, not verified" : this.applications.installCandidate.package.signature === "not_detected" ? "not detected" : "unknown"}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${this.renderAcapFindings(this.applications.installCandidate)}
                    ${this.applications.installCandidate.warnings.length ? html`<p>Confirming acknowledges these findings; the device may still reject the package.</p>` : nothing}
                  `
                : nothing
            }
          </section>
          ${
            this.applications.installationError
              ? html`<p class="error" role="alert">
                  ${this.applications.installationError}
                </p>`
              : nothing
          }
          ${
            this.applications.applicationPending
              ? html`<p role="status">Uploading and installing application…</p>`
              : nothing
          }
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applications.applicationPending}
              ?disabled=${!connected || this.applications.applicationPending || (this.applications.installationFile === null && this.applications.installCandidate === null)}
              @click=${() => this.applications.applyInstallation(device)}
              >Confirm installation</axis-button
            >
            <axis-button
              ?disabled=${this.applications.applicationPending}
              @click=${this.applications.closeInstallation.bind(this.applications)}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `;
  }

  renderLicenseDialog(device: Device, connected: boolean) {
    const app = this.applications.applications?.find(
      (item) => item.name === this.applications.licenseAppName,
    );
    return html`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"license-dialog"}
        .heading=${"Manage licenses"}
        .closeDisabled=${this.applications.applicationPending}
        .preventDrops=${true}
        @axis-close=${this.applications.closeLicense.bind(this.applications)}
        @axis-cancel=${(event: CustomEvent<Event>) => this.applications.closeLicense(event.detail)}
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
              .value=${this.applications.licenseAppName}
              ?disabled=${!connected || this.applications.applicationPending}
              @change=${(event: Event) => {
                this.applications.licenseAppName = (
                  event.currentTarget as HTMLSelectElement
                ).value;
                this.applications.licenseSelection = null;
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
              ? this.applications.licenseSelection === app
                ? html`<p>
                      Remove the license for ${app.nice_name || app.name}?
                    </p>
                    <div class="actions">
                      <axis-button
                        variant="danger"
                        .busy=${this.applications.applicationPending}
                        ?disabled=${!connected || this.applications.applicationPending}
                        @click=${() => this.applications.applyLicense(device)}
                        >Confirm license removal</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applications.applicationPending}
                        @click=${() => (this.applications.licenseSelection = null)}
                        >Cancel removal</axis-button
                      >
                    </div>`
                : html`<axis-button
                    variant="danger"
                    ?disabled=${!connected || this.applications.applicationPending}
                    @click=${() => (this.applications.licenseSelection = app)}
                    >Remove license</axis-button
                  >`
              : nothing
          }
          <div
            class="installation-drop"
            role="region"
            aria-label="License file drop area"
            ?data-dragging=${this.applications.licenseDragging}
            @dragover=${(event: DragEvent) => {
              event.preventDefault();
              if (
                !connected ||
                this.applications.applicationPending ||
                this.applications.licenseSelection
              )
                return;
              if (event.dataTransfer?.types.includes("Files")) {
                event.dataTransfer.dropEffect = "copy";
                this.applications.licenseDragging = true;
              }
            }}
            @dragleave=${(event: DragEvent) => {
              if (
                !(event.relatedTarget instanceof Node) ||
                !(event.currentTarget as HTMLElement).contains(
                  event.relatedTarget,
                )
              )
                this.applications.licenseDragging = false;
            }}
            @drop=${(event: DragEvent) => {
              event.preventDefault();
              this.applications.licenseDragging = false;
              if (
                !connected ||
                this.applications.applicationPending ||
                this.applications.licenseSelection
              )
                return;
              if (!event.dataTransfer?.files.length) {
                this.applications.licenseFile = null;
                this.applications.licenseError = "Drop one license file.";
                return;
              }
              this.applications.selectLicenseFile(event.dataTransfer.files);
            }}
          >
            <p>Drag and drop a license file here</p>
            <span>or</span>
            <axis-button
              ?disabled=${!connected || this.applications.applicationPending || this.applications.licenseSelection !== null}
              @click=${() => this.host.root().querySelector<HTMLInputElement>(".license-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="license-file"
              type="file"
              accept=".xml"
              hidden
              ?disabled=${!connected || this.applications.applicationPending || this.applications.licenseSelection !== null}
              @change=${(event: Event) => {
                const input = event.target as HTMLInputElement;
                this.applications.selectLicenseFile(input.files);
                input.value = "";
              }}
            />
            ${this.applications.licenseFile ? html`<p>Selected: ${this.applications.licenseFile.name}</p>` : nothing}
          </div>
          ${this.applications.licenseError ? html`<p class="error" role="alert">${this.applications.licenseError}</p>` : nothing}
          ${this.applications.applicationPending ? html`<p role="status">${this.applications.licenseSelection ? "Removing license…" : "Uploading license file…"}</p>` : nothing}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applications.applicationPending}
              ?disabled=${!connected || this.applications.applicationPending || this.applications.licenseSelection !== null || !this.applications.licenseAppName || this.applications.licenseFile === null}
              @click=${() => this.applications.uploadLicense(device)}
              >Confirm license upload</axis-button
            >
            <axis-button
              ?disabled=${this.applications.applicationPending}
              @click=${this.applications.closeLicense.bind(this.applications)}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `;
  }
}
