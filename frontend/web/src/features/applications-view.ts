import { html, nothing } from "lit";
import { type Application, type Device } from "../data/devices";
import { sortByName } from "../components/axis-button-list";
import { confirmation } from "../components/axis-confirmation";
import { restoreFocus } from "../components/focus";
import { message } from "../components/messages";
import { joinFacts } from "../format";
import { outcome } from "./device-views-renderers";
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
            ? message("error", this.applications.applicationSupportError)
            : this.applications.applicationSupported === false
              ? html`<p>Applications are not supported by this device.</p>`
              : message("status", "Checking application support…")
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
                data-application=${app.name}
                ?disabled=${controlsDisabled}
                @click=${() => {
                  this.applications.applicationMessage = "";
                  this.applications.selectedApplication = app;
                }}
              >
                <span class="row-text">
                  <span>${app.nice_name || app.name}</span>
                  <span class="meta">
                    ${joinFacts(app.status || "Status unknown", `Version ${app.version || "unknown"}`, `Signature ${(app.signature_status || "unknown").toLowerCase()}`)}
                  </span>
                  ${
                    upgrade
                      ? html`<span
                          class="meta ${incomplete ? "warning" : "success"}"
                          >${incomplete ? "Update candidate" : "Update available"}:
                          ${upgrade.package.version}${incomplete ? " · verification incomplete" : ""}</span
                        >`
                      : savedUpdate?.candidate_versions.length
                        ? html`<span class="meta warning"
                            >Saved update candidates:
                            ${savedUpdate.candidate_versions.join(", ")} ·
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
                <span class="row-text">
                  <span>${app.nice_name || app.name}</span>
                  <span class="meta">
                    ${joinFacts(app.status || "Status unknown", `Version ${app.version || "unknown"}`, `Signature ${(app.signature_status || "unknown").toLowerCase()}`)}
                  </span>
                  ${
                    update?.candidate_versions.length
                      ? html`<span class="meta warning"
                          >Saved update candidates:
                          ${update.candidate_versions.join(", ")} · refresh to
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
            ? html`${this.applications.applicationSupportError ? message("error", this.applications.applicationSupportError) : message("status", "Application support must be checked before making changes.")}
                <div class="actions">
                  <axis-button
                    ?disabled=${!connected || this.applications.applicationSupportPending !== null}
                    @click=${() => this.applications.openApplications(device.serial, true)}
                    >Retry support check</axis-button
                  >
                </div>`
            : nothing
        }
        <div class="split">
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
            ? message(
                "status",
                cachedApplications?.length
                  ? "Saved application summary. Details and actions require a live refresh."
                  : "Saved summary reports no installed applications. Refresh to confirm current state.",
              )
            : nothing
        }
        <div class="stack">
          <label>
            <input
              type="checkbox"
              role="switch"
              data-confirms="policy"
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
              ? confirmation({
                  id: "policy",
                  question: this.applications.policyConfirmation
                    ? "Disallow unsigned applications on this device?"
                    : "Allow unsigned applications on this device?",
                  details: this.applications.policyConfirmation
                    ? nothing
                    : html`<p>This weakens application security.</p>`,
                  confirm: "Confirm policy change",
                  variant: this.applications.policyConfirmation
                    ? "brand"
                    : "danger",
                  disabled:
                    !connected ||
                    this.applications.applicationsStale ||
                    this.applications.applicationPending ||
                    this.applications.applicationPolicy === null ||
                    this.applications.applicationPolicyStale,
                  onConfirm: () => void this.applications.applyPolicy(device),
                  onCancel: () => (this.applications.policyConfirmation = null),
                })
              : nothing
          }
          ${
            this.applications.applicationPolicy === null ||
            this.applications.applicationPolicyStale
              ? html`${message(this.applications.applicationPolicyError ? "error" : "status", `Policy: ${this.applications.applicationPolicyError || "Refresh required."}`)}
                  <div class="actions">
                    <axis-button
                      ?disabled=${!connected || this.applications.applicationSupported !== true || this.applications.applicationPending || this.applications.installation.open || this.applications.license.open}
                      @click=${() => this.applications.loadApplicationInfo(device.serial)}
                      >Refresh application information</axis-button
                    >
                  </div>`
              : nothing
          }
        </div>
        ${
          this.applications.applicationMessage
            ? html`${message(
                this.applications.applicationFailed ||
                  this.applications.applicationListError
                  ? "error"
                  : "status",
                html`${this.applications.applicationMessage}
                ${this.applications.applicationListError ? `Refresh failed: ${this.applications.applicationListError}` : nothing}`,
              )}
              ${
                !this.applications.applicationFailed && stopped
                  ? html`<div class="actions">
                      <axis-button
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
                      >
                    </div>`
                  : nothing
              }`
            : nothing
        }
        ${
          this.applications.applicationsStale ||
          this.applications.applicationListError ||
          (this.applications.applicationFailed &&
            this.applications.applications !== null)
            ? html`${this.applications.applicationListError && !this.applications.applicationMessage ? message("error", this.applications.applicationListError) : nothing}
                ${message("status", this.applications.applicationsStale && "Application list may be out of date.")}
                <div class="actions">
                  <axis-button
                    ?disabled=${!connected || this.applications.applicationSupported !== true || this.applications.applicationLoading || this.applications.applicationPending || this.applications.updates.app !== null}
                    @click=${() => this.applications.loadApplications(device.serial)}
                    >Refresh applications</axis-button
                  >
                </div>`
            : nothing
        }
        ${this.applications.applications?.length === 0 ? html`<p>No applications installed.</p>` : nothing}
        ${
          this.applications.applicationUpdatesError ||
          this.applications.applicationUpdatesStale
            ? html`${
                  this.applications.applicationUpdatesError
                    ? message(
                        "error",
                        `Update check failed: ${this.applications.applicationUpdatesError}`,
                      )
                    : message(
                        "status",
                        "Update information may be out of date.",
                      )
                }
                <div class="actions">
                  <axis-button
                    ?disabled=${!connected || this.applications.applicationSupported !== true || this.applications.applicationUpdatesLoading || this.applications.applicationPending}
                    @click=${() => this.applications.loadAcapUpdates(device.serial)}
                    >Retry update check</axis-button
                  >
                </div>`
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
    const name = this.applications.selectedApplication?.name;
    this.applications.selectedApplication = null;
    this.applications.applicationConfirmation = null;
    restoreFocus(this.host.updateComplete(), () => this.host.root(), {
      selector: "[data-application]",
      attribute: "data-application",
      value: name,
    });
  }

  renderApplicationDialog(device: Device, connected: boolean) {
    const app = this.applications.selectedApplication;
    const pendingQuestion = this.applications.applicationConfirmation;
    const asking = app && pendingQuestion?.app === app ? pendingQuestion : null;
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
                  <p
                    class="badge"
                    data-kind=${app.status === "Running" ? "success" : "warning"}
                  >
                    ${app.status}
                  </p>
                  ${this.applications.applicationMessage ? html`${outcome(this.applications.applicationMessage, this.applications.applicationFailed)}` : nothing}
                  ${
                    this.applications.applicationsStale
                      ? html`${message("status", "Application details may be out of date.")}
                          <div class="actions">
                            <axis-button
                              ?disabled=${!connected || this.applications.applicationLoading || this.applications.applicationPending || this.applications.updates.app !== null}
                              @click=${() => this.applications.loadApplications(device.serial)}
                              >Refresh applications</axis-button
                            >
                          </div>`
                      : nothing
                  }
                  ${message("error", this.applications.applicationSupportError ? `${this.applications.applicationSupportError} Close this dialog to retry the support check.` : this.applications.applicationSupported === false && "Applications are not supported by this device. Close this dialog to retry the support check.")}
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
                  <div class="actions">
                    ${
                      app.status === "Running" || app.status === "Stopped"
                        ? html`<axis-button
                            .busy=${this.applications.applicationPending && !asking}
                            ?disabled=${controlsDisabled || asking !== null}
                            @click=${() => {
                              this.applications.applicationMessage = "";
                              void this.applications.applyApplicationAction(
                                device,
                                {
                                  app,
                                  action:
                                    app.status === "Running" ? "stop" : "start",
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
                            data-confirms="application-restart"
                            ?disabled=${controlsDisabled || asking !== null}
                            @click=${() => {
                              this.applications.applicationMessage = "";
                              this.applications.applicationConfirmation = {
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
                          ? html`<span>Configuration link unavailable</span>`
                          : nothing
                    }
                    ${
                      update
                        ? html`<axis-button
                            class="versions-trigger"
                            ?disabled=${controlsDisabled || asking !== null || this.applications.applicationUpdatesLoading || this.applications.applicationUpdatesStale || !!this.applications.applicationUpdatesError}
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
                    <axis-button
                      data-confirms="application-remove"
                      variant="danger"
                      ?disabled=${controlsDisabled || asking !== null}
                      @click=${() => {
                        this.applications.applicationMessage = "";
                        this.applications.applicationConfirmation = {
                          app,
                          action: "remove",
                        };
                      }}
                      >Uninstall</axis-button
                    >
                  </div>
                  ${
                    asking
                      ? confirmation({
                          id: `application-${asking.action}`,
                          question:
                            asking.action === "remove"
                              ? `Uninstall ${app.nice_name || app.name} and remove its data?`
                              : `Restart ${app.nice_name || app.name}?`,
                          confirm:
                            asking.action === "remove"
                              ? "Confirm uninstall"
                              : "Confirm restart",
                          variant:
                            asking.action === "remove" ? "danger" : "brand",
                          busy: this.applications.applicationPending,
                          disabled: controlsDisabled,
                          onConfirm: () =>
                            void this.applications.applyApplicationAction(
                              device,
                            ),
                          onCancel: () =>
                            (this.applications.applicationConfirmation = null),
                        })
                      : nothing
                  }
                `
              : nothing
          }
        `}
      ></axis-dialog>
    `;
  }
}
