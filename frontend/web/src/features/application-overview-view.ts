/** The Applications part of Updates: each application and its devices. */
import { css, html, nothing } from "lit";
import "../components/axis-button";
import { failedRead, message } from "../components/messages";
import { deviceAddress } from "../device-details";
import { deviceName } from "../device-name";
import { formatMoment, joinFacts } from "../format";
import type { InstalledApplication } from "../data/devices";
import type {
  ApplicationGroup,
  ApplicationOverviewController,
} from "./application-overview";

export const applicationOverviewStyles = css`
  /* The version has a fixed width, so all of them stand in one column. */
  .application-device {
    grid-template-columns: minmax(0, 1fr) 12rem auto;
  }
  .other-device {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  @media (max-width: 40rem) {
    .application-device {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .application-device > .actions {
      grid-area: 1 / 2 / span 2;
    }
  }
`;

/** Open a device, and one application on it when it is named. */
export type OpenDevice = (serial: string, application?: string) => void;

function openButton(
  overview: ApplicationOverviewController,
  label: string,
  open: () => void,
) {
  return html`<span class="actions">
    <axis-button
      aria-label=${`Open ${label}`}
      ?disabled=${!overview.connected}
      @click=${open}
      >Open</axis-button
    >
  </span>`;
}

function renderDevice(
  overview: ApplicationOverviewController,
  group: ApplicationGroup,
  row: InstalledApplication,
  open: OpenDevice,
) {
  const device = overview.registered(row.device);
  const name = device ? deviceName(device) : row.device;
  const label = `${group.title} on ${name}`;
  return html`<li class="update-device application-device" aria-label=${label}>
    <span class="row-text">
      <span>${name}</span>
      <span class="meta"
        >${joinFacts(device && deviceAddress(device), row.status)}</span
      >
      ${row.reason ? html`<span class="meta">${row.reason}</span>` : nothing}
    </span>
    <span
      >${row.version || "Unknown version"}${row.update ? ` → ${row.update}` : nothing}</span
    >
    ${openButton(overview, label, () => open(row.device, row.name))}
  </li>`;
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
    <div class="row-text">
      <h3>${group.title}</h3>
      <p class="meta">
        ${joinFacts(group.name !== group.title && group.name, inFolder)}
      </p>
    </div>
    <ul class="update-devices" aria-label="Devices">
      ${group.rows.map((row) => renderDevice(overview, group, row, open))}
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
            ${openButton(overview, deviceName(device), () => open(device.serial))}
          </li>`,
      )}
    </ul>
  </section>`;
}

export function renderApplicationOverview(
  overview: ApplicationOverviewController,
  open: OpenDevice,
) {
  const { connected, groups, result, showAll } = overview;
  const failed = failedRead({
    error: overview.error,
    retry: "Retry applications",
    disabled: !connected,
    onRetry: () => void overview.load(),
  });
  const disconnected = message(
    "warning",
    !connected &&
      "Disconnected. The list may be out of date; reconnect to read it again.",
  );
  if (!result)
    return html`${disconnected}
    ${overview.error ? failed : message("status", connected && "Reading applications…")}`;
  const { remaining } = result;
  const unread = overview.others.filter((other) => other.failed).length;
  const oldest = overview.oldestRead;
  return html`
    ${disconnected}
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
          @click=${overview.check}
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
  `;
}
