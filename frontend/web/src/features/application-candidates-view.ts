/**
 * Renders ACAP catalog candidates, their badges, review findings and package
 * details, shared by the installation and update dialogs.
 */
import { html, nothing } from "lit";
import { type AcapCandidate } from "../data/devices";
import { isApplicationVersion } from "../application-versions";
import { capitalize, joinFacts, signatureLabel } from "../format";
import type { ApplicationsViewHost } from "./applications-view";

/** What is known to speak against a package, or has not been checked. */
export function renderFindings(findings: AcapCandidate["findings"]) {
  const labels = {
    incompatible: "Incompatible",
    unknown: "Unknown",
    not_checked: "Not checked",
    review: "Review",
  };
  return findings.map(
    (finding) =>
      html`<p class=${finding.kind === "not_checked" ? "" : "warning"}>
        ${labels[finding.kind]}: ${finding.message}
      </p>`,
  );
}

export class AcapCandidatesView {
  constructor(private readonly host: ApplicationsViewHost) {}

  renderAcapFindings(candidate: AcapCandidate) {
    return renderFindings(candidate.findings);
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
                <span class="row-text">
                  <span>Version ${candidate.package.version || "Unknown"}</span>
                  <span class="meta"
                    >${joinFacts(candidate.package.vendor || "Unknown vendor", `Signature ${signatureLabel(candidate.package.signature)}`)}</span
                  >
                  ${candidate === selected ? html`<span class="meta">Selected</span>` : nothing}
                  ${this.renderCandidateBadges(candidate, candidate === candidates[0])}
                </span>
              </axis-button>
            </li>`,
        )}
      ></axis-button-list>
      ${
        candidates.length > 5
          ? html`<div class="actions">
              <axis-button
                ?disabled=${disabled}
                .expanded=${expanded}
                @click=${toggle}
                >${expanded ? "Show fewer versions" : `Show ${candidates.length - 5} more ${candidates.length === 6 ? "version" : "versions"}`}</axis-button
              >
            </div>`
          : nothing
      }
    `;
  }

  renderCandidateBadges(candidate: AcapCandidate, newest = false) {
    const incompatible = candidate.findings.some(
      (finding) => finding.kind === "incompatible",
    );
    const unknown = candidate.findings.some(
      (finding) => finding.kind === "unknown",
    );
    return html`
      ${newest && isApplicationVersion(candidate.package.version) ? html`<span class="meta">Newest</span>` : nothing}
      ${candidate.downgrade ? html`<span class="meta warning">Downgrade</span>` : nothing}
      ${incompatible ? html`<span class="meta warning">Declared incompatibility</span>` : nothing}
      ${unknown ? html`<span class="meta warning">Verification incomplete</span>` : nothing}
      ${candidate.warnings.length && !incompatible && !unknown && !candidate.downgrade ? html`<span class="meta warning">Review needed</span>` : nothing}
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
        <dd>${capitalize(signatureLabel(packageFile.signature))}</dd>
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
}
