import { css, html, nothing } from "lit";
import { deviceDetails } from "../device-details";
import type { FirmwareUpdateStage } from "../data/devices";
import { terminal, type FirmwareUpdatesController } from "./firmware-updates";

const stages: Record<FirmwareUpdateStage, string> = {
  queued: "Queued",
  checking: "Checking device",
  uploading: "Uploading firmware",
  waiting: "Waiting for device",
  responding: "Device responding",
  verifying: "Verifying firmware",
  updated: "Updated",
  awaiting_commit: "Awaiting commit",
  failed: "Update failed",
  unknown: "Could not verify",
  skipped: "Skipped",
};

export function updateGraphic(state: FirmwareUpdatesController["indicator"]) {
  const path =
    state === "completed"
      ? "m5 12 4 4 10-10"
      : state === "failed"
        ? "m7 7 10 10M17 7 7 17"
        : state === "attention" || state === "unavailable"
          ? "M12 6v7m0 4h.01"
          : state === "skipped"
            ? "M6 12h12"
            : "";
  return html`<span
    class="firmware-state"
    data-state=${state}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <path d=${path}></path>
    </svg>
  </span>`;
}

export const firmwareUpdatesStyles = css`
  .firmware-updates-dialog {
    width: min(64rem, calc(100vw - 2rem));
  }
  .firmware-update-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: end;
  }
  .firmware-update-row {
    padding: 1rem 0;
    border-top: 1px solid var(--axis-color-border);
    min-width: 0;
  }
  .firmware-update-row h3 {
    margin: 0 0 0.5rem;
  }
  .firmware-update-row label {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
  }
  .firmware-update-row select {
    max-width: 100%;
    min-width: 0;
  }
  .firmware-update-row p,
  .firmware-update-row details {
    overflow-wrap: anywhere;
  }
  .firmware-update-progress {
    display: grid;
    grid-template-columns: 1.5rem minmax(0, 1fr) 6ch;
    gap: 0.5rem;
    align-items: center;
  }
  .firmware-update-timer {
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .firmware-state {
    display: inline-flex;
    width: 1.25rem;
    height: 1.25rem;
    flex: 0 0 1.25rem;
    vertical-align: middle;
  }
  .firmware-state svg {
    width: 100%;
    height: 100%;
  }
  .firmware-state[data-state="running"] svg {
    stroke-dasharray: 30 12;
    animation: firmware-spin 1.2s linear infinite;
  }
  .firmware-state[data-state="completed"] {
    color: var(--axis-color-success);
  }
  .firmware-state[data-state="failed"] {
    color: var(--axis-color-danger);
  }
  .firmware-state[data-state="attention"],
  .firmware-state[data-state="unavailable"] {
    color: var(--axis-color-warning);
  }
  .firmware-update-summary {
    border-top: 1px solid var(--axis-color-border);
    padding-top: 1rem;
  }
  @keyframes firmware-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .firmware-state[data-state="running"] svg {
      animation: none;
    }
  }
`;

function renderBatch(updates: FirmwareUpdatesController) {
  const jobs = updates.progress?.jobs ?? [];
  return html`
    <p role="status">${updates.finished} of ${jobs.length} finished</p>
    ${jobs.map((job) => {
      const device = updates.registered(job.device);
      const graphic = !terminal.has(job.stage)
        ? job.stage === "queued"
          ? "idle"
          : "running"
        : job.stage === "updated"
          ? "completed"
          : job.stage === "failed"
            ? "failed"
            : job.stage === "skipped"
              ? "skipped"
              : "attention";
      return html`<section
        class="firmware-update-row"
        aria-label=${updates.name(job.device)}
      >
        <h3>${updates.name(job.device)}</h3>
        <p>
          ${device ? deviceDetails(device, job.stage === "updated" || job.stage === "awaiting_commit" ? job.version : (job.previous_version ?? undefined), updates.catalog?.devices[job.device]?.model) : job.device}
        </p>
        <p>
          ${job.previous_version ?? "Unknown version"} →
          ${job.version || "Unknown version"}
        </p>
        <div class="firmware-update-progress" role="status">
          ${updateGraphic(graphic)}
          <span>${stages[job.stage]}</span>
          <span
            class="firmware-update-timer"
            role="timer"
            aria-live="off"
            aria-label="Elapsed execution time"
            >${!terminal.has(job.stage) && job.started_at !== null ? updates.elapsed(job) : nothing}</span
          >
        </div>
        ${
          job.stage === "queued"
            ? html`<axis-button
                ?disabled=${!updates.connected || updates.pending}
                @click=${() => updates.skip(job.id)}
                >Exclude queued ${updates.name(job.device)}</axis-button
              >`
            : nothing
        }
        <details>
          <summary>Details</summary>
          <p>${job.filename}</p>
          ${job.message ? html`<p>${job.message}</p>` : nothing}
          ${job.upload_message ? html`<p>${job.upload_message}</p>` : nothing}
          ${job.responded_at !== null ? html`<p>Last response: ${new Date(job.responded_at).toLocaleTimeString()}</p>` : nothing}
          ${job.started_at !== null && terminal.has(job.stage) ? html`<p>Elapsed time: ${updates.elapsed(job)}</p>` : nothing}
        </details>
      </section>`;
    })}
    ${
      updates.running
        ? jobs.some((job) => job.stage === "queued")
          ? html`<axis-button
              ?disabled=${!updates.connected || updates.pending}
              @click=${() => updates.skip(null)}
              >Stop remaining queue</axis-button
            >`
          : nothing
        : html`<section
            class="firmware-update-summary"
            aria-label="Update summary"
          >
            <h3>
              ${updates.count("failed") || updates.canRecheck ? "Updates finished — attention needed" : updates.count("updated") ? "Updates complete" : "Updates finished"}
            </h3>
            <p>
              ${(
                [
                  "updated",
                  "awaiting_commit",
                  "failed",
                  "unknown",
                  "skipped",
                ] as const
              )
                .filter((stage) => updates.count(stage))
                .map(
                  (stage) =>
                    `${updates.count(stage)} ${stages[stage].toLowerCase()}`,
                )
                .join(" · ")}
            </p>
            <p>Total elapsed time: ${updates.duration}</p>
            ${
              updates.canRecheck
                ? html`<axis-button
                    ?disabled=${!updates.connected || updates.pending || updates.progressError !== ""}
                    @click=${updates.recheck}
                    >Check unresolved devices</axis-button
                  >`
                : nothing
            }
            <axis-button
              ?disabled=${!updates.connected || updates.pending}
              @click=${updates.back}
              >Back to available updates</axis-button
            >
          </section>`
    }
    <p>
      Updates continue when you close this window. Keep the local server
      running.
    </p>
  `;
}

function renderReview(updates: FirmwareUpdatesController) {
  return html`<section aria-label="Review firmware updates">
    <h3>Confirm firmware updates</h3>
    <p role="alert">
      Devices reboot and may become unavailable. Modern upgrades remove previous
      firmware even if the upgrade fails. No factory reset is requested;
      automatic commit and rollback use device defaults where supported.
    </p>
    ${
      updates.reviewConcurrency > 1
        ? html`<p role="alert">
            Up to ${updates.reviewConcurrency} devices will update
            simultaneously and may all become unavailable together.
          </p>`
        : html`<p>Devices will update sequentially, one at a time.</p>`
    }
    <p>
      Compatibility and signatures are not verified; each device validates its
      image.
    </p>
    <ul>
      ${updates.review?.map((item) => html`<li>${updates.name(item.device)} (${item.device}): ${item.previous.active_firmware_version} → ${item.filename}</li>`)}
    </ul>
    <axis-button ?disabled=${updates.locked} @click=${updates.confirm}
      >Confirm updates (${updates.review?.length})</axis-button
    >
    <axis-button
      ?disabled=${updates.pending}
      @click=${() => {
        updates.review = null;
      }}
      >Back to selection</axis-button
    >
  </section>`;
}

function renderSelection(updates: FirmwareUpdatesController) {
  const disabled = updates.locked;
  const failed = Object.values(updates.online.result?.devices ?? {}).filter(
    (device) => device.error,
  ).length;
  return html`
    <p>
      Update registered devices from the server firmware folder. Administrator
      credentials are required.
    </p>
    ${updates.catalog?.error ? html`<p class="error" role="alert">${updates.catalog.error}</p>` : nothing}
    ${!updates.catalog?.folder ? html`<p>Configure a firmware folder in Server settings to find available images.</p>` : nothing}
    ${failed ? html`<p role="alert">Online checks failed for ${failed} device${failed === 1 ? "" : "s"}. Enable Show all devices for details.</p>` : nothing}
    <div class="firmware-update-controls">
      <label
        ><input
          type="checkbox"
          .checked=${updates.showAll}
          @change=${(event: Event) => {
            updates.showAll = (event.target as HTMLInputElement).checked;
          }}
        />Show all devices</label
      >
      <axis-button
        ?disabled=${!updates.connected || updates.pending}
        @click=${updates.refresh}
        >Refresh updates</axis-button
      >
      <axis-button
        ?disabled=${!updates.connected || updates.online.pending || updates.online.result?.checking}
        @click=${() => updates.online.check()}
        >Check online</axis-button
      >
      ${updates.online.result?.checking ? html`<p role="status">Checking online…</p>` : nothing}
      ${updates.online.error || updates.online.result?.error ? html`<p role="alert">${updates.online.error || updates.online.result?.error}</p>` : nothing}
      <axis-button
        ?disabled=${disabled}
        @click=${() => updates.selectEligible(true)}
        >Select all eligible</axis-button
      >
      <axis-button
        ?disabled=${disabled}
        @click=${() => updates.selectEligible(false)}
        >Clear selection</axis-button
      >
    </div>
    <div class="firmware-update-controls">
      <label
        >Update mode
        <select
          aria-label="Update mode"
          .value=${updates.mode}
          ?disabled=${disabled}
          @change=${(event: Event) => {
            updates.mode =
              (event.target as HTMLSelectElement).value === "parallel"
                ? "parallel"
                : "sequential";
          }}
        >
          <option value="sequential">Sequential</option>
          <option value="parallel">Parallel</option>
        </select>
      </label>
      ${
        updates.mode === "parallel"
          ? html`
              <label
                ><input
                  type="checkbox"
                  .checked=${updates.limit === "all"}
                  ?disabled=${disabled}
                  @change=${(event: Event) => {
                    updates.limit = (event.target as HTMLInputElement).checked
                      ? "all"
                      : "2";
                  }}
                />All selected devices at once</label
              >
              ${
                updates.limit !== "all"
                  ? html`<label
                      >Maximum simultaneous updates
                      <input
                        type="number"
                        min="1"
                        max="1000"
                        .value=${updates.limit}
                        ?disabled=${disabled}
                        @input=${(event: Event) => {
                          updates.limit = (
                            event.target as HTMLInputElement
                          ).value;
                        }}
                    /></label>`
                  : nothing
              }
            `
          : nothing
      }
      <axis-button
        ?disabled=${disabled || !updates.selected.length}
        @click=${() => updates.prepare()}
        >Update selected (${updates.selected.length})</axis-button
      >
    </div>
    ${
      updates.devices.length
        ? updates.devices.map((device) => {
            const serial = device.serial;
            const image = updates.image(serial);
            return html`<section
              class="firmware-update-row"
              aria-label=${updates.name(serial)}
            >
              <h3>${updates.name(serial)}</h3>
              <p>
                ${deviceDetails(device, updates.catalog?.devices[serial]?.firmware_version, updates.catalog?.devices[serial]?.model)}
              </p>
              ${renderOnlineFirmware(updates.online, serial, updates.connected)}
              ${renderPublishedReleases(
                updates.online,
                serial,
                updates.catalog?.devices[serial]?.firmware_version ||
                  updates.online.result?.devices[serial]?.installed ||
                  "",
                updates.connected,
              )}
              <div class="firmware-update-controls">
                <label
                  ><input
                    type="checkbox"
                    aria-label=${`Include ${updates.name(serial)}`}
                    .checked=${updates.choices.get(serial)?.included ?? false}
                    ?disabled=${disabled || !image}
                    @change=${(event: Event) => updates.include(serial, (event.target as HTMLInputElement).checked)}
                  />Include in selected updates</label
                >
                <label
                  >Firmware for ${updates.name(serial)}
                  <select
                    .value=${image?.filename ?? ""}
                    ?disabled=${disabled || !updates.matches(serial).length}
                    @change=${(event: Event) => updates.select(serial, (event.target as HTMLSelectElement).value)}
                  >
                    <option value="">Choose firmware</option>
                    ${updates.matches(serial).map((match) => html`<option value=${match.image.filename}>${match.image.filename} — ${match.image.version || "unknown version"} (${match.comparison === "newer" ? "newer" : "comparison unknown"})</option>`)}
                  </select>
                </label>
                <axis-button
                  ?disabled=${disabled || !image}
                  @click=${() => updates.prepare([serial])}
                  >Update ${updates.name(serial)}</axis-button
                >
              </div>
              ${!updates.matches(serial).length ? html`<p>No matching local firmware image is available.</p>` : nothing}
            </section>`;
          })
        : html`<p>
            No devices with newer firmware available. Enable Show all devices to
            inspect other registered devices.
          </p>`
    }
  `;
}

export function renderFirmwareUpdates(
  updates: FirmwareUpdatesController,
  host: HTMLElement,
) {
  return html`<axis-dialog
    class="firmware-updates"
    .eventContext=${host}
    .dialogClass=${"firmware-updates-dialog"}
    .heading=${"Updates"}
    .closeDisabled=${updates.pending}
    @axis-close=${updates.close}
    @axis-cancel=${updates.close}
    .content=${
      updates.open
        ? html`
            ${!updates.connected ? html`<p role="alert">Disconnected. Progress may be out of date; reconnect to check the server.</p>` : nothing}
            ${updates.error ? html`<p class="error" role="alert">${updates.error}</p>` : nothing}
            ${updates.progressError ? html`<p class="error" role="alert">Could not refresh update progress: ${updates.progressError}</p>` : nothing}
            ${updates.pending ? html`<p role="status">Preparing request…</p>` : nothing}
            ${updates.batchView ? renderBatch(updates) : updates.review ? renderReview(updates) : renderSelection(updates)}
          `
        : nothing
    }
  ></axis-dialog>`;
}
import {
  renderOnlineFirmware,
  renderPublishedReleases,
} from "./firmware-online-view";
