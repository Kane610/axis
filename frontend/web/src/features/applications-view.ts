import { html, nothing } from "lit";
import { type Application, type Device } from "../data/devices";
import { sortByName } from "../components/axis-button-list";
import { ApplicationsController } from "./applications";
import { AcapCandidatesView } from "./application-candidates-view";
import { ApplicationInstallationView } from "./application-installation-view";
import { ApplicationLicenseView } from "./application-license-view";
import { ApplicationUpdatesView } from "./application-updates-view";

export type ApplicationsViewHost = {
  root(): Pick<ParentNode, "querySelector" | "querySelectorAll">;
  readonly eventContext: HTMLElement;
  updateComplete(): Promise<boolean>;
};

export class ApplicationsView {
  private readonly candidates: AcapCandidatesView;
  private readonly installation: ApplicationInstallationView;
  private readonly updates: ApplicationUpdatesView;
  private readonly license: ApplicationLicenseView;

  constructor(
    private readonly applications: ApplicationsController,
    private readonly host: ApplicationsViewHost,
  ) {
    this.candidates = new AcapCandidatesView(host);
    this.installation = new ApplicationInstallationView(
      applications,
      host,
      this.candidates,
    );
    this.updates = new ApplicationUpdatesView(
      applications,
      host,
      this.candidates,
    );
    this.license = new ApplicationLicenseView(applications, host);
  }

  syncDialogs(): void {
    const root = this.host.root();
    const sync = (selector: string, open: boolean) => {
      const dialog = root.querySelector<HTMLDialogElement>(selector);
      if (!dialog) return;
      if (open && !dialog.open) dialog.showModal();
      else if (!open && dialog.open) dialog.close();
    };
    sync(".installation-dialog", this.applications.installation.open);
    root
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.package-detail",
      )
      ?.syncOpen(
        Boolean(
          this.applications.installation.detail &&
          this.applications.installation.open,
        ),
      );
    sync(".application-dialog", this.applications.selectedApplication !== null);
    sync(".update-dialog", this.applications.updates.app !== null);
    sync(".license-dialog", this.applications.license.open);
  }

  renderDialogs(device: Device, connected: boolean) {
    return html`
      ${this.installation.render(device, connected)}
      ${this.installation.renderDetail(connected)}
      ${this.renderApplicationDialog(device, connected)}
      ${this.updates.render(device, connected)}
      ${this.license.render(device, connected)}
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
      this.applications.updates.app !== null ||
      this.applications.updates.confirmation !== null ||
      this.applications.license.selection !== null ||
      this.applications.installation.open ||
      this.applications.license.open ||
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
              @click=${() => this.applications.installation.show(device.serial)}
              >Install application</axis-button
            >
            <axis-button
              class="license-trigger"
              ?disabled=${controlsDisabled || !this.applications.applications?.length}
              @click=${() => {
                this.applications.applicationMessage = "";
                this.applications.license.error = "";
                this.applications.license.open = true;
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
                    ?disabled=${!connected || this.applications.applicationSupported !== true || this.applications.applicationPending || this.applications.installation.open || this.applications.license.open}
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
                  ?disabled=${!connected || this.applications.applicationSupported !== true || this.applications.applicationLoading || this.applications.applicationPending || this.applications.updates.app !== null}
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
      this.applications.updates.app !== null;
    const url = app ? this.applicationUrl(device, app) : null;
    const canOpenConfiguration = app?.status === "Running" && !controlsDisabled;
    return html`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"application-dialog"}
        .heading=${app?.nice_name || app?.name || ""}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${this.applications.updates.app !== null}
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
                            ?disabled=${!connected || this.applications.applicationLoading || this.applications.applicationPending || this.applications.updates.app !== null}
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
                            this.applications.updates.app = app;
                            this.applications.updates.expanded = false;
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
}
