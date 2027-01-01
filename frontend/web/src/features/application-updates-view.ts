/**
 * Renders the application update dialog: catalog versions, confirmation, and
 * the check of an update whose outcome is unknown.
 */
import { html, nothing } from "lit";
import { type Device } from "../data/devices";
import { confirmation } from "../components/axis-confirmation";
import { failedRead, message } from "../components/messages";
import { ApplicationsController } from "./applications";
import { joinFacts, signatureLabel } from "../format";
import type { AcapCandidatesView } from "./application-candidates-view";
import type { ApplicationsViewHost } from "./applications-view";

export class ApplicationUpdatesView {
  constructor(
    private readonly applications: ApplicationsController,
    private readonly host: ApplicationsViewHost,
    private readonly candidates: AcapCandidatesView,
  ) {}

  render(device: Device, connected: boolean) {
    const app = this.applications.updates.app;
    const selection = this.applications.updates.confirmation;
    const recovery = this.applications.updates.recovery;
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
        .heading=${"Application versions"}
        .subheading=${joinFacts(app?.nice_name || app?.name, app?.version && `installed ${app.version}`)}
        .closeDisabled=${this.applications.applicationPending}
        @axis-close=${this.applications.updates.close.bind(this.applications.updates)}
        @axis-cancel=${(event: CustomEvent<Event>) => this.applications.updates.close(event.detail)}
        .content=${html`
          ${
            recovery
              ? html`
                  ${message("error", recovery.message)}
                  <p>
                    Package: ${recovery.candidate.package.filename}
                    (${recovery.candidate.package.version || "unknown version"})
                  </p>
                  ${
                    recovery.status === "checking"
                      ? message("status", "Checking installed applications…")
                      : recovery.status === "unavailable"
                        ? failedRead({
                            error: `Could not check installed applications${recovery.refreshError ? `: ${recovery.refreshError}` : "."}`,
                            retry: "Check applications",
                            disabled:
                              !connected ||
                              this.applications.applicationPending,
                            onRetry: () =>
                              void this.applications.updates.refreshRecovery(
                                device.serial,
                              ),
                          })
                        : recovery.status === "changed"
                          ? message(
                              "error",
                              "The application changed. Close this dialog and review its current state before continuing.",
                            )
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
                      ? html`<p>
                            ${recovery.status === "installed" ? "The device rejected this upgrade because the vendor IDs differ. Removing the existing application allows you to try installing this package instead." : "You can install the reviewed package now that the application is absent."}
                          </p>
                          <div class="actions">
                            <axis-button
                              data-confirms="replacement"
                              variant=${recovery.status === "installed" ? "danger" : "brand"}
                              ?disabled=${!connected || this.applications.applicationPending || recovery.confirming}
                              @click=${() => (this.applications.updates.recovery = { ...recovery, confirming: true })}
                              >${recovery.status === "installed" ? "Remove and install" : "Install"}</axis-button
                            >
                          </div>
                          ${
                            recovery.confirming
                              ? confirmation({
                                  id: "replacement",
                                  question:
                                    recovery.status === "installed"
                                      ? `Remove ${recovery.app.nice_name || recovery.app.name} ${recovery.app.version || "unknown version"} and install ${recovery.candidate.package.version || "unknown version"}?`
                                      : `Install ${recovery.candidate.package.version || "unknown version"}?`,
                                  details: html`<p>
                                      ${recovery.status === "installed" ? "Removal deletes the application's data and settings. The new installation may fail." : "The device will make the final compatibility and signature checks."}
                                    </p>
                                    ${this.candidates.renderAcapFindings({ ...recovery.candidate, ...recovery.candidate.replacement })}`,
                                  confirm: `Confirm ${recovery.status === "installed" ? "remove and install" : "install"}`,
                                  variant:
                                    recovery.status === "installed"
                                      ? "danger"
                                      : "brand",
                                  busy: this.applications.applicationPending,
                                  disabled: !connected,
                                  onConfirm: () =>
                                    void this.applications.updates.applyReplacement(
                                      device,
                                    ),
                                  onCancel: () =>
                                    (this.applications.updates.recovery = {
                                      ...recovery,
                                      confirming: false,
                                    }),
                                })
                              : nothing
                          }`
                      : nothing
                  }
                `
              : selection && app
                ? html`
                    ${this.candidates.renderPackageDetails(selection.candidate)}
                    <p>
                      Change ${app.nice_name || app.name} from
                      ${app.version || "unknown version"} to
                      ${selection.candidate.package.version || "unknown version"}
                      using ${selection.candidate.package.filename}? An
                      interrupted or failed upgrade can remove both versions.
                      Signature status:
                      ${signatureLabel(selection.candidate.package.signature)}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${selection.candidate.warnings.length ? html`<p>Confirming acknowledges these findings; the device may still reject the package.</p>` : nothing}
                    <div class="actions">
                      <axis-button
                        variant="brand"
                        .busy=${this.applications.applicationPending}
                        ?disabled=${!connected || this.applications.applicationPending || this.applications.applicationUpdatesLoading || this.applications.applicationUpdatesStale || !!this.applications.applicationUpdatesError}
                        @click=${() => this.applications.updates.apply(device)}
                        >Confirm
                        ${selection.candidate.downgrade ? "downgrade" : "update"}</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applications.applicationPending}
                        @click=${() => this.applications.updates.backToVersions()}
                        >Back to versions</axis-button
                      >
                    </div>
                  `
                : update && app
                  ? this.candidates.renderAcapCandidates(
                      update.candidates,
                      this.applications.updates.expanded,
                      !connected ||
                        this.applications.applicationPending ||
                        this.applications.applicationUpdatesLoading ||
                        this.applications.applicationUpdatesStale ||
                        !!this.applications.applicationUpdatesError,
                      "update",
                      (candidate) =>
                        (this.applications.updates.confirmation = {
                          app,
                          candidate,
                        }),
                      () =>
                        (this.applications.updates.expanded =
                          !this.applications.updates.expanded),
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
}
