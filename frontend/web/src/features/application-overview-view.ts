/** The Applications part of Updates: each application and its devices. */
import { css, html, nothing } from "lit";
import "../components/axis-button";
import { confirmation } from "../components/axis-confirmation";
import { failedRead, message, warningMark } from "../components/messages";
import { deviceAddress } from "../device-details";
import { deviceName } from "../device-name";
import { formatMoment, joinFacts } from "../format";
import type { InstalledApplication, PackageChoice } from "../data/devices";
import { FINDING_LABELS } from "./application-candidates-view";
import {
  choiceLabel,
  rowKey,
  type ApplicationGroup,
  type ApplicationOverviewController,
  type ReviewedApplication,
} from "./application-overview";
import { renderBulkBar, renderLeftOut } from "./update-batch-view";
import type { Review } from "./updates";

export const applicationOverviewStyles = css`
  .other-device {
    grid-template-columns: minmax(0, 1fr) auto;
  }
`;

/** Open a device, and one application on it when it is named. */
export type OpenDevice = (serial: string, application?: string) => void;

function openButton(
  overview: ApplicationOverviewController,
  label: string,
  open: () => void,
) {
  return html`<axis-button
    aria-label=${`Open ${label}`}
    ?disabled=${!overview.updates.connected}
    @click=${open}
    >Open</axis-button
  >`;
}

/** One device: include its update, open the application, or update it alone. */
function renderDevice(
  overview: ApplicationOverviewController,
  row: InstalledApplication,
  open: OpenDevice,
) {
  const device = overview.updates.registered(row.device);
  const name = overview.updates.name(row.device);
  const label = overview.title(row);
  const chosen = overview.packageFor(row);
  const disabled = overview.updates.locked || !chosen;
  const note = chosen?.caution || row.reason;
  const caution = row.choices.some((choice) => choice.caution === note);
  return html`<li class="update-device" aria-label=${label}>
    <input
      type="checkbox"
      aria-label=${`Include ${label}`}
      .checked=${overview.included(row)}
      ?disabled=${disabled}
      @change=${(event: Event) => overview.include(row, (event.target as HTMLInputElement).checked)}
    />
    <span class="row-text">
      <span>${name}</span>
      <span class="meta"
        >${joinFacts(device && deviceAddress(device), row.status)}</span
      >
    </span>
    ${note ? html`<span class=${`update-note meta${caution ? " warning" : ""}`}>${caution ? warningMark : nothing} ${note}</span>` : nothing}
    <span class="update-target">
      <span class="update-installed"
        >${row.version || "Unknown version"}${row.choices.length ? " →" : nothing}</span
      >
      ${row.choices.length ? renderChoices(overview, row, chosen) : nothing}
    </span>
    <span class="actions">
      ${openButton(overview, label, () => open(row.device, row.name))}
      <axis-button
        data-confirms=${rowKey(row)}
        aria-label=${`Update ${label}`}
        ?disabled=${disabled}
        @click=${() => overview.prepare(row)}
        >Update</axis-button
      >
    </span>
  </li>`;
}

/** The newer packages for a row; one from another vendor names it. */
function renderChoices(
  overview: ApplicationOverviewController,
  row: InstalledApplication,
  chosen: PackageChoice | null,
) {
  return html`<select
    aria-label=${`Version of ${overview.title(row)}`}
    .value=${chosen?.filename ?? ""}
    ?disabled=${overview.updates.locked}
    @change=${(event: Event) => overview.choose(row, (event.target as HTMLSelectElement).value)}
  >
    ${
      chosen
        ? nothing
        : html`<option value="" disabled hidden selected>
            Choose a version
          </option>`
    }
    ${row.choices.map((choice) => html`<option value=${choice.filename} ?selected=${choice === chosen}>${choiceLabel(choice)}</option>`)}
  </select>`;
}

/** Choose a release for all devices of an application, when there is a choice. */
function renderGroupChoices(
  overview: ApplicationOverviewController,
  group: ApplicationGroup,
) {
  const choices = overview.groupChoices(group);
  if (!choices.length) return nothing;
  const chosen = overview.groupChoice(group);
  return html`<select
    aria-label=${`Version of ${group.title} on all devices`}
    .value=${chosen}
    ?disabled=${overview.updates.locked}
    @change=${(event: Event) => overview.chooseForAll(group, (event.target as HTMLSelectElement).value)}
  >
    ${
      chosen
        ? nothing
        : html`<option value="" disabled hidden selected>
            Version for all
          </option>`
    }
    ${choices.map(({ key, label }) => html`<option value=${key} ?selected=${key === chosen}>${label}</option>`)}
  </select>`;
}

function renderGroup(
  overview: ApplicationOverviewController,
  group: ApplicationGroup,
  open: OpenDevice,
) {
  const newest = overview.result?.packages[group.name];
  const inFolder = newest
    ? `${newest} in ACAP folder`
    : overview.result?.folder && "not in ACAP folder";
  return html`<section class="group" aria-label=${group.title}>
    <div class="split">
      <div class="row-text">
        <h3>${group.title}</h3>
        <p class="meta">
          ${joinFacts(group.name !== group.title && group.name, inFolder)}
        </p>
      </div>
      ${renderGroupChoices(overview, group)}
    </div>
    <ul class="update-devices" aria-label="Devices">
      ${group.rows.map((row) => renderDevice(overview, row, open))}
    </ul>
  </section>`;
}

/** The devices that the groups leave out, and why. */
function renderOthers(
  overview: ApplicationOverviewController,
  open: OpenDevice,
) {
  const { others } = overview;
  if (!others.length) return nothing;
  return html`<section class="group" aria-label="Other devices">
    <h3>Other devices</h3>
    <ul class="update-devices" aria-label="Devices">
      ${others.map(
        ({ device, text, failed }) =>
          html`<li
            class="update-device other-device"
            aria-label=${deviceName(device)}
          >
            <span class="row-text">
              <span>${deviceName(device)}</span>
              <span class="meta">${deviceAddress(device)}</span>
              ${failed ? message("error", text) : html`<span class="meta">${text}</span>`}
            </span>
            <span class="actions">
              ${openButton(overview, deviceName(device), () => open(device.serial))}
            </span>
          </li>`,
      )}
    </ul>
  </section>`;
}

/** Each finding to look out for once, with the updates that it is about. */
function renderFindings(updates: ReviewedApplication[]) {
  const about = new Map<string, { label: string; titles: string[] }>();
  for (const { title, findings } of updates)
    for (const { kind, message } of findings) {
      if (kind === "not_checked") continue;
      const known = about.get(message);
      if (known) known.titles.push(title);
      else about.set(message, { label: FINDING_LABELS[kind], titles: [title] });
    }
  return [...about].map(([message, { label, titles }]) => {
    const which =
      updates.length === 1
        ? ""
        : ` for ${titles.length === updates.length ? "all of them" : titles.join(", ")}`;
    return html`<p class="warning">${label}${which}: ${message}</p>`;
  });
}

function renderReview(
  overview: ApplicationOverviewController,
  review: Review<ReviewedApplication>,
) {
  const { updates } = overview;
  const count = review.updates.length;
  const devices = new Set(
    review.updates.map(({ selection }) => selection.device),
  ).size;
  return confirmation({
    id: overview.reviewedFrom,
    question: `Update ${count} ${count === 1 ? "application" : "applications"} on ${devices} ${devices === 1 ? "device" : "devices"}?`,
    details: html`<p>
        An interrupted or failed update can remove both versions of an
        application. The devices make the final vendor ID and signature checks.
      </p>
      ${
        devices > 1
          ? html`<p>
              ${review.concurrency > 1 ? `Up to ${review.concurrency} devices are updated at the same time.` : "The devices are updated one at a time."}
            </p>`
          : nothing
      }
      <ul>
        ${review.updates.map(({ title, selection, version }) => html`<li>${title}: ${selection.version || "Unknown version"} → ${version}</li>`)}
      </ul>
      ${renderFindings(review.updates)} ${renderLeftOut(review)}
      <label>
        <input
          type="checkbox"
          .checked=${overview.replace}
          ?disabled=${updates.pending}
          @change=${(event: Event) => {
            overview.replace = (event.target as HTMLInputElement).checked;
          }}
        />
        Remove the old application first if the vendor differs
      </label>
      <p class="meta">
        Devices refuse a package with another vendor ID. Only then is the old
        application removed, with its data and settings.
      </p>`,
    confirm: `Confirm updates (${count})`,
    variant: overview.replace ? "danger" : "brand",
    cancel: "Back to selection",
    busy: updates.pending,
    disabled: updates.locked,
    onConfirm: () => void overview.confirm(),
    onCancel: () => overview.clearReview(),
  });
}

/** Choose the applications to update, or confirm what was chosen. */
export function renderApplicationOverview(
  overview: ApplicationOverviewController,
  open: OpenDevice,
) {
  if (overview.review) return renderReview(overview, overview.review);
  const { groups, result, showAll } = overview;
  const { connected } = overview.updates;
  const failed = failedRead({
    error: overview.error,
    retry: "Retry applications",
    disabled: !connected,
    onRetry: overview.refresh,
  });
  if (!result)
    return overview.error
      ? failed
      : message("status", connected && "Reading applications…");
  const { remaining } = result;
  const unread = overview.others.filter((other) => other.failed).length;
  const oldest = overview.oldestRead;
  return html`
    <div class="split">
      <div class="actions" role="group" aria-label="Show">
        <axis-button
          .pressed=${!showAll}
          @click=${() => {
            overview.chosenAll = false;
          }}
          >Needs attention</axis-button
        >
        <axis-button
          .pressed=${showAll}
          @click=${() => {
            overview.chosenAll = true;
          }}
          >All applications</axis-button
        >
      </div>
      <div class="actions">
        <axis-button
          .busy=${remaining > 0}
          ?disabled=${!connected || remaining > 0}
          @click=${() => overview.check()}
          >Check devices</axis-button
        >
      </div>
    </div>
    ${failed} ${message("error", result.error)}
    ${message("status", remaining > 0 && `Reading devices… ${remaining} left.`)}
    ${result.folder ? nothing : html`<p>Configure an ACAP folder in Server settings to find newer packages.</p>`}
    ${message("error", unread > 0 && !showAll && `Could not read ${unread} device${unread === 1 ? "" : "s"}. Show All applications for details.`)}
    ${groups.map((group) => renderGroup(overview, group, open))}
    ${
      groups.length || remaining
        ? nothing
        : html`<p>
            ${showAll ? "No applications have been read from the devices." : "No application has a newer package that suits its devices. Show All applications to see what is installed."}
          </p>`
    }
    ${showAll && !remaining ? renderOthers(overview, open) : nothing}
    ${oldest === null ? nothing : html`<p class="meta">Read from the devices ${formatMoment(oldest)} or later.</p>`}
    ${renderBulkBar(overview.updates, {
      count: overview.selected.length,
      selectAll: (included) => overview.selectAll(included),
      update: () => void overview.prepare(),
    })}
  `;
}
