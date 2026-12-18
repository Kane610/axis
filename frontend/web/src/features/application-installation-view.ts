/**
 * Renders the application installation dialog and the catalog package details
 * dialog opened from it.
 */
import { html, nothing } from "lit";
import { restoreFocus } from "../components/focus";
import { type AcapCandidate, type Device } from "../data/devices";
import { sortByName } from "../components/axis-button-list";
import { ApplicationsController } from "./applications";
import type { AcapCandidatesView } from "./application-candidates-view";
import type { ApplicationsViewHost } from "./applications-view";

export class ApplicationInstallationView {
  constructor(
    private readonly applications: ApplicationsController,
    private readonly host: ApplicationsViewHost,
    private readonly candidates: AcapCandidatesView,
  ) {}

  render(device: Device, connected: boolean) {
    const groups = new Map<string, AcapCandidate[]>();
    for (const candidate of this.applications.installation.candidates ?? []) {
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
        .covered=${Boolean(this.applications.installation.detail && this.applications.installation.open)}
        .preventDrops=${true}
        @axis-close=${this.applications.installation.close.bind(this.applications.installation)}
        @axis-cancel=${(event: CustomEvent<Event>) => this.applications.installation.close(event.detail)}
        .content=${html`
          <p>
            Choose a server package or upload an .eap file up to 1024 MB (1
            GiB). Administrator credentials are required.
          </p>
          <details>
            <summary>Device requirements</summary>
            <p>
              Hardware architecture:
              ${this.applications.installation.architecture}
            </p>
            <p>Supported SDKs: ${this.applications.installation.sdks}</p>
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
          ${this.applications.installation.candidatesLoading ? html`<p role="status">Checking server packages…</p>` : nothing}
          ${this.applications.installation.candidatesError ? html`<p class="error" role="alert">${this.applications.installation.candidatesError}</p>` : nothing}
          ${this.applications.installation.candidates?.length === 0 ? html`<p>No new applications found in the server catalog.</p>` : nothing}
          <axis-button-list
            .eventContext=${this.host.eventContext}
            .label=${"Suggested applications"}
            .items=${(this.applications.installation.appsExpanded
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
                    .expanded=${this.applications.installation.expandedApp === name}
                    variant=${this.applications.installation.expandedApp === name ? "brand" : "neutral"}
                    @click=${() => {
                      this.applications.installation.expandedApp =
                        this.applications.installation.expandedApp === name
                          ? ""
                          : name;
                      this.applications.installation.candidatesExpanded = false;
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
                      ${this.candidates.renderCandidateBadges(candidate)}
                    </span>
                  </axis-button>
                  ${
                    this.applications.installation.expandedApp === name
                      ? html`<section
                          class="install-versions"
                          aria-label=${`Versions of ${label}`}
                        >
                          <p>Choose a version of ${friendly}</p>
                          ${this.candidates.renderAcapCandidates(
                            candidates,
                            this.applications.installation.candidatesExpanded,
                            !connected || this.applications.applicationPending,
                            "install",
                            (candidate) => {
                              this.applications.installation.detail = candidate;
                            },
                            () =>
                              (this.applications.installation.candidatesExpanded =
                                !this.applications.installation
                                  .candidatesExpanded),
                            this.applications.installation.candidate,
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
                      @click=${() => (this.applications.installation.appsExpanded = !this.applications.installation.appsExpanded)}
                      >${this.applications.installation.appsExpanded ? "Show fewer applications" : `Show ${apps.length - 5} more ${apps.length === 6 ? "application" : "applications"}`}</axis-button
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
            ?data-dragging=${this.applications.installation.dragging}
            @dragover=${(event: DragEvent) => {
              event.preventDefault();
              if (!connected || this.applications.applicationPending) return;
              if (event.dataTransfer?.types.includes("Files")) {
                event.dataTransfer.dropEffect = "copy";
                this.applications.installation.dragging = true;
              }
            }}
            @dragleave=${(event: DragEvent) => {
              if (
                !(event.relatedTarget instanceof Node) ||
                !(event.currentTarget as HTMLElement).contains(
                  event.relatedTarget,
                )
              )
                this.applications.installation.dragging = false;
            }}
            @drop=${(event: DragEvent) => {
              event.preventDefault();
              this.applications.installation.dragging = false;
              if (!connected || this.applications.applicationPending) return;
              if (!event.dataTransfer?.files.length) {
                this.applications.installation.file = null;
                this.applications.installation.candidate = null;
                this.applications.installation.error =
                  "Drop one application package.";
                return;
              }
              this.applications.installation.selectFile(
                event.dataTransfer.files,
              );
            }}
          >
            <p>Drag and drop an application package here</p>
            <span>or</span>
            <axis-button
              class="choose-file"
              ?disabled=${!connected || this.applications.applicationPending}
              .expanded=${this.applications.installation.appsExpanded}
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
                this.applications.installation.selectFile(input.files);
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
              this.applications.installation.candidate ||
              this.applications.installation.file
                ? html`
                    <p>New applications are not started automatically.</p>
                    ${this.applications.installation.file ? html`<p>A matching application may be upgraded or downgraded. If an upgrade fails or is interrupted, both versions may be removed. A running application restarts after an upgrade.</p>` : nothing}
                  `
                : nothing
            }
            <p role="status">
              ${
                this.applications.installation.candidate
                  ? html`<strong>Selected server package:</strong>
                      ${this.applications.installation.candidate.package.friendly_name || this.applications.installation.candidate.package.name},
                      ${this.applications.installation.candidate.package.version || "unknown version"}
                      (${this.applications.installation.candidate.package.filename})`
                  : this.applications.installation.file
                    ? html`<strong>Selected:</strong>
                        ${this.applications.installation.file.name}`
                    : "No application package selected."
              }
            </p>
            ${
              this.applications.installation.candidate ||
              this.applications.installation.file
                ? html`
                    <p>
                      Source:
                      ${this.applications.installation.candidate ? "Server catalog" : "Uploaded file"}
                    </p>
                    ${this.applications.installation.file ? html`<p>Package metadata and compatibility have not been checked locally. The device validates the uploaded package.</p>` : nothing}
                    <axis-button
                      ?disabled=${!connected || this.applications.applicationPending}
                      @click=${() => {
                        const filename =
                          this.applications.installation.candidate?.package
                            .filename;
                        this.applications.installation.candidate = null;
                        this.applications.installation.file = null;
                        this.applications.installation.error = "";
                        restoreFocus(
                          this.host.updateComplete(),
                          () => this.host.root(),
                          {
                            selector:
                              ".installation-dialog axis-button[data-package-file]",
                            attribute: "data-package-file",
                            value: filename,
                            fallback: ".installation-dialog .choose-file",
                          },
                        );
                      }}
                      >Change selection</axis-button
                    >
                  `
                : nothing
            }
            ${
              this.applications.installation.candidate
                ? html`
                    <p>
                      Signature:
                      ${this.applications.installation.candidate.package.signature === "present_unverified" ? "present, not verified" : this.applications.installation.candidate.package.signature === "not_detected" ? "not detected" : "unknown"}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${this.candidates.renderAcapFindings(this.applications.installation.candidate)}
                    ${this.applications.installation.candidate.warnings.length ? html`<p>Confirming acknowledges these findings; the device may still reject the package.</p>` : nothing}
                  `
                : nothing
            }
          </section>
          ${
            this.applications.installation.error
              ? html`<p class="error" role="alert">
                  ${this.applications.installation.error}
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
              ?disabled=${!connected || this.applications.applicationPending || (this.applications.installation.file === null && this.applications.installation.candidate === null)}
              @click=${() => this.applications.installation.apply(device)}
              >Confirm installation</axis-button
            >
            <axis-button
              ?disabled=${this.applications.applicationPending}
              @click=${this.applications.installation.close.bind(this.applications.installation)}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `;
  }

  closeInstallDetail(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.applications.installation.detail = null;
  }

  renderDetail(connected: boolean) {
    const candidate = this.applications.installation.detail;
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
              ${this.candidates.renderPackageDetails(candidate)}
              <axis-button
                variant="brand"
                ?disabled=${!connected || this.applications.applicationPending || !this.applications.installation.candidates?.includes(candidate)}
                @click=${() => {
                  this.applications.installation.candidate = candidate;
                  this.applications.installation.file = null;
                  this.applications.installation.error = "";
                  this.applications.installation.detail = null;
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
}
