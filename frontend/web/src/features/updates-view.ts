/** The Updates dialog: firmware and applications on all saved devices. */
import { css, html, nothing } from "lit";
import "../components/axis-button";
import "../components/axis-dialog";
import { message } from "../components/messages";
import type { UpdateJob } from "../data/devices";
import { deviceDetails } from "../device-details";
import type { ApplicationOverviewController } from "./application-overview";
import {
  renderApplicationOverview,
  type OpenDevice,
} from "./application-overview-view";
import type { FirmwareUpdatesController } from "./firmware-updates";
import { renderFirmwareUpdates } from "./firmware-updates-view";
import { renderBatch, renderOtherBatch } from "./update-batch-view";
import type { UpdatesController } from "./updates";

const PARTS = [
  { part: "firmware", label: "Firmware" },
  { part: "application", label: "Applications" },
] as const;

export const updatesStyles = css`
  /* Updates compares devices in rows, so it is wider than other dialogs. */
  .updates-dialog {
    --axis-dialog-width: 48rem;
  }
  .update-devices {
    list-style: none;
    padding: 0;
  }
  /*
   * One device: a checkbox, what it is, its version and the one to install, and
   * what to do with it. The actions and the choice have a fixed width, so they
   * stand in columns. A note about the choice has a line of its own.
   */
  .update-device {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto 12rem;
    align-items: center;
    gap: var(--axis-space-2) var(--axis-space-3);
    padding-block: var(--axis-space-2);
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
  .update-device > .actions {
    justify-content: end;
  }
  /*
   * The choice keeps its place in a row that has none. A long version takes
   * more lines, so that the device's name keeps its room.
   */
  .update-target {
    display: grid;
    grid-template-columns: fit-content(10rem) 12rem;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .update-note {
    grid-area: 2 / 2 / auto / -1;
  }
  @media (max-width: 40rem) {
    .update-device {
      grid-template-columns: auto minmax(0, 1fr);
    }
    .update-device > :is(.update-target, .update-note, .actions) {
      grid-area: auto / 2;
    }
    .update-device > .actions {
      justify-content: start;
    }
    .update-target {
      grid-template-columns: fit-content(50%) minmax(0, 1fr);
    }
  }
`;

export type UpdatesDialog = {
  updates: UpdatesController;
  firmware: FirmwareUpdatesController;
  overview: ApplicationOverviewController;
  host: HTMLElement;
  /** A device's dialog is open over this one. */
  covered: boolean;
  open: OpenDevice;
};

/** The line that identifies a job's device, with the firmware it has now. */
function jobDetails(firmware: FirmwareUpdatesController, job: UpdateJob) {
  const device = firmware.updates.registered(job.device);
  if (!device) return job.device;
  const installed =
    job.kind !== "firmware"
      ? firmware.installed(job.device)
      : job.stage === "updated" || job.stage === "awaiting_commit"
        ? job.version
        : job.previous_version;
  return deviceDetails(
    device,
    installed ?? undefined,
    firmware.catalog?.devices[job.device]?.model,
  );
}

function renderPart({ updates, firmware, overview, open }: UpdatesDialog) {
  return html`
    ${message("warning", !updates.connected && "Disconnected. This may be out of date; reconnect to check the server.")}
    ${message("error", updates.error)}
    ${message("error", updates.progressError && `Could not refresh update progress: ${updates.progressError}`)}
    ${message("status", updates.pending && "Sending to the server…")}
    ${message("status", updates.reading && "Reading the devices before the update…")}
    ${renderOtherBatch(updates)}
    ${
      updates.batchView
        ? renderBatch(updates, (job) => jobDetails(firmware, job))
        : updates.part === "application"
          ? renderApplicationOverview(overview, open)
          : renderFirmwareUpdates(firmware)
    }
  `;
}

export function renderUpdates(dialog: UpdatesDialog) {
  const { updates, host, covered } = dialog;
  return html`<axis-dialog
    class="updates"
    .eventContext=${host}
    .dialogClass=${"updates-dialog"}
    .heading=${"Updates"}
    .covered=${covered}
    .closeDisabled=${updates.pending}
    @axis-close=${updates.close}
    @axis-cancel=${updates.close}
    .extraHeader=${html`<nav class="actions view-tabs" aria-label="Software">
      ${PARTS.map(
        ({ part, label }) =>
          html`<axis-button
            class=${updates.part === part ? "active" : ""}
            variant="neutral"
            .pressed=${updates.part === part}
            @click=${() => updates.choose(part)}
            >${label}</axis-button
          >`,
      )}
    </nav>`}
    .content=${updates.open ? renderPart(dialog) : nothing}
  ></axis-dialog>`;
}
