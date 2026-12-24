/** The Updates dialog: firmware and applications on all saved devices. */
import { css, html, nothing } from "lit";
import "../components/axis-button";
import "../components/axis-dialog";
import type { ApplicationOverviewController } from "./application-overview";
import {
  renderApplicationOverview,
  type OpenDevice,
} from "./application-overview-view";
import type { FirmwareUpdatesController } from "./firmware-updates";
import { renderFirmwareUpdates } from "./firmware-updates-view";

const PARTS = [
  { part: "firmware", label: "Firmware" },
  { part: "applications", label: "Applications" },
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
  /* One device: what it is, its version, and what to do with it. */
  .update-device {
    display: grid;
    align-items: center;
    gap: var(--axis-space-2) var(--axis-space-3);
    padding-block: var(--axis-space-2);
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
`;

export function renderUpdates(
  updates: FirmwareUpdatesController,
  overview: ApplicationOverviewController,
  host: HTMLElement,
  /** A device's dialog is open over this one. */
  covered: boolean,
  open: OpenDevice,
) {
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
            @click=${() => {
              updates.part = part;
            }}
            >${label}</axis-button
          >`,
      )}
    </nav>`}
    .content=${
      !updates.open
        ? nothing
        : updates.part === "applications"
          ? renderApplicationOverview(overview, open)
          : renderFirmwareUpdates(updates)
    }
  ></axis-dialog>`;
}
