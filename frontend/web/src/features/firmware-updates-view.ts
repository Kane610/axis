import { css, html, nothing } from "lit";
import { confirmation } from "../components/axis-confirmation";
import { message } from "../components/messages";
import { deviceAddress, deviceDetails } from "../device-details";
import type { Device, FirmwareUpdateStage } from "../data/devices";
import {
  terminal,
  type FirmwareUpdatesController,
  type ModelGroup,
} from "./firmware-updates";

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
  /* Updates compares devices in rows, so it is wider than other dialogs. */
  .firmware-updates-dialog {
    --axis-dialog-width: 48rem;
  }
  .firmware-update-progress {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) 6ch;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .firmware-update-timer {
    font-variant-numeric: tabular-nums;
    text-align: end;
  }
  .firmware-state {
    display: inline-flex;
    flex: none;
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
  .firmware-state svg {
    inline-size: 100%;
    block-size: 100%;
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
  .firmware-state:is([data-state="attention"], [data-state="unavailable"]) {
    color: var(--axis-color-warning);
  }
  /* The actions have a fixed width, so the images stand in one column. */
  .firmware-device {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto 12rem;
    align-items: center;
    gap: var(--axis-space-2) var(--axis-space-3);
    padding-block: var(--axis-space-2);
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
  .firmware-device-list {
    list-style: none;
    padding: 0;
  }
  .firmware-device-target {
    display: flex;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .firmware-device-installed {
    white-space: nowrap;
  }
  .firmware-device-target select {
    inline-size: 12rem;
  }
  .firmware-device > .actions {
    justify-content: end;
  }
  @media (max-width: 40rem) {
    .firmware-device {
      grid-template-columns: auto minmax(0, 1fr);
    }
    .firmware-device-target,
    .firmware-device > .actions {
      grid-column: 2;
    }
    .firmware-device-target select {
      flex: 1 1 0;
    }
    .firmware-device > .actions {
      justify-content: start;
    }
  }
  .firmware-bulk-bar {
    position: sticky;
    inset-block-end: 0;
  }
  @media (max-width: 40rem) {
    .firmware-bulk-bar {
      position: static;
    }
  }
  .firmware-bulk-limit {
    inline-size: 5rem;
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
      return html`<section class="group" aria-label=${updates.name(job.device)}>
        <h3>${updates.name(job.device)}</h3>
        <p class="meta">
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
            ? html`<div class="actions">
                <axis-button
                  aria-label=${`Exclude queued ${updates.name(job.device)}`}
                  ?disabled=${!updates.connected || updates.pending}
                  @click=${() => updates.skip(job.id)}
                  >Exclude</axis-button
                >
              </div>`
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
          ? html`<div class="actions">
              <axis-button
                ?disabled=${!updates.connected || updates.pending}
                @click=${() => updates.skip(null)}
                >Stop remaining queue</axis-button
              >
            </div>`
          : nothing
        : html`<section class="group" aria-label="Update summary">
            <h3>
              ${updates.count("failed") || updates.canRecheck ? "Updates finished; attention needed" : updates.count("updated") ? "Updates complete" : "Updates finished"}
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
            <div class="actions">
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
            </div>
          </section>`
    }
    <p>
      Updates continue when you close this window. Keep the local server
      running.
    </p>
  `;
}

function renderReview(updates: FirmwareUpdatesController) {
  const review = updates.review ?? [];
  return confirmation({
    id: updates.reviewedFrom,
    question: `Update the firmware of ${review.length} ${review.length === 1 ? "device" : "devices"}?`,
    details: html`<p>
        Devices reboot and may become unavailable. Modern upgrades remove
        previous firmware even if the upgrade fails. No factory reset is
        requested; automatic commit and rollback use device defaults where
        supported.
      </p>
      ${
        updates.reviewConcurrency > 1
          ? html`<p class="warning">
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
        ${review.map((item) => html`<li>${updates.name(item.device)} (${item.device}): ${item.previous.active_firmware_version} → ${item.filename}</li>`)}
      </ul>`,
    confirm: `Confirm updates (${review.length})`,
    cancel: "Back to selection",
    busy: updates.pending,
    disabled: updates.locked,
    onConfirm: () => void updates.confirm(),
    onCancel: () => {
      updates.review = null;
    },
  });
}

/**
 * One model's card: what is published online and whether it is in the firmware
 * folder, with the model's download, releases and release folder.
 */
function renderModel(updates: FirmwareUpdatesController, group: ModelGroup) {
  const online = updates.online;
  const serial = group.devices[0].serial;
  const result = online.result?.devices[serial];
  const latest = result?.version ?? "";
  const inFolder =
    latest !== "" &&
    group.devices.some((device) =>
      (updates.catalog?.matches[device.serial] ?? []).some(
        (match) => match.image.version === latest,
      ),
    );
  const behind = group.devices.some(
    (device) => online.result?.devices[device.serial]?.comparison === "newer",
  );
  const count = group.devices.length;
  return html`<section
    class="group"
    aria-label=${group.model || "Unknown model"}
  >
    <div class="split">
      <div class="row-text">
        <h3>${group.model || "Unknown model"}</h3>
        <p class="meta">
          ${count}
          ${count === 1 ? "device" : "devices"}${
            group.model
              ? latest
                ? ` · latest published ${latest}${inFolder ? " · in firmware folder" : ""}`
                : result?.checked_at == null
                  ? " · not checked online"
                  : ""
              : " · online checks need the model"
          }
        </p>
        ${message("error", checkError(result))}
      </div>
      <div class="actions">
        ${
          group.model && latest && behind && !inFolder
            ? downloadAction(online, serial, latest, updates.connected)
            : nothing
        }
        ${
          group.model
            ? releasesButton(
                online,
                serial,
                group.model,
                group.devices.map((device) => updates.installed(device.serial)),
                updates.connected,
              )
            : nothing
        }
      </div>
    </div>
    <ul class="firmware-device-list" aria-label="Devices">
      ${group.devices.map((device) => renderDevice(updates, device))}
    </ul>
  </section>`;
}

/** One device: include it, choose its image, or update it alone. */
function renderDevice(updates: FirmwareUpdatesController, device: Device) {
  const serial = device.serial;
  const name = updates.name(serial);
  const image = updates.image(serial);
  const matches = updates.matches(serial);
  const disabled = updates.locked;
  return html`<li class="firmware-device" aria-label=${name}>
    <input
      type="checkbox"
      aria-label=${`Include ${name}`}
      .checked=${updates.choices.get(serial)?.included ?? false}
      ?disabled=${disabled || !image}
      @change=${(event: Event) => updates.include(serial, (event.target as HTMLInputElement).checked)}
    />
    <span class="row-text">
      <span>${name}</span>
      <span class="meta">${deviceAddress(device)}</span>
      ${updates.isParked(serial) ? html`<span class="meta">Parked until newer than ${updates.parked(serial)}</span>` : nothing}
    </span>
    <span class="firmware-device-target">
      <span class="firmware-device-installed"
        >${updates.installed(serial) || "Unknown"} →</span
      >
      <select
        aria-label=${`Firmware for ${name}`}
        .value=${image?.filename ?? ""}
        ?disabled=${disabled || !matches.length}
        @change=${(event: Event) => updates.select(serial, (event.target as HTMLSelectElement).value)}
      >
        ${
          !matches.length
            ? html`<option value="">${updates.unavailable(serial)}</option>`
            : !image
              ? html`<option value="" disabled hidden selected>
                  Choose an image
                </option>`
              : nothing
        }
        ${matches.map((match) => html`<option value=${match.image.filename} ?selected=${match.image.filename === image?.filename}>${match.image.version || match.image.filename}</option>`)}
      </select>
    </span>
    <span class="actions">
      ${
        updates.isParked(serial)
          ? html`<axis-button
              aria-label=${`Unpark ${name}`}
              ?disabled=${disabled || !updates.connected}
              @click=${() => updates.park(serial, false)}
              >Unpark</axis-button
            >`
          : updates.needsAttention(serial)
            ? html`<axis-button
                aria-label=${`Park ${name} until newer firmware`}
                ?disabled=${disabled || !updates.connected}
                @click=${() => updates.park(serial, true)}
                >Park</axis-button
              >`
            : nothing
      }
      <axis-button
        data-confirms=${serial}
        aria-label=${`Update ${name}`}
        ?disabled=${disabled || !image}
        @click=${() => updates.prepare([serial])}
        >Update</axis-button
      >
    </span>
  </li>`;
}

function renderSelection(updates: FirmwareUpdatesController) {
  const disabled = updates.locked;
  const failed = Object.values(updates.online.result?.devices ?? {}).filter(
    (device) => device.error,
  ).length;
  return html`
    <div class="split">
      <div class="actions" role="group" aria-label="Show">
        <axis-button
          .pressed=${!updates.showAll}
          @click=${() => {
            updates.showAll = false;
          }}
          >Needs attention</axis-button
        >
        <axis-button
          .pressed=${updates.showAll}
          @click=${() => {
            updates.showAll = true;
          }}
          >All devices</axis-button
        >
      </div>
      <div class="actions">
        <axis-button
          ?disabled=${!updates.connected || updates.pending}
          @click=${updates.refresh}
          >Refresh</axis-button
        >
        <axis-button
          ?disabled=${!updates.connected || updates.online.pending || updates.online.result?.checking}
          @click=${() => updates.online.check()}
          >Check online</axis-button
        >
      </div>
    </div>
    ${updates.online.result?.checking ? html`<p role="status">Checking online…</p>` : nothing}
    ${message("error", updates.online.error || updates.online.result?.error)}
    ${updates.catalog?.error ? html`<p class="error" role="alert">${updates.catalog.error}</p>` : nothing}
    ${!updates.catalog?.folder || (updates.online.result && !updates.online.result.folder) ? html`<p>Configure a firmware folder in Server settings to find and download images.</p>` : nothing}
    ${!updates.showAll && updates.parkedCount ? html`<p class="meta">${updates.parkedCount} parked ${updates.parkedCount === 1 ? "device is" : "devices are"} hidden until newer firmware is known. Show All devices to unpark.</p>` : nothing}
    ${failed && !updates.showAll ? html`<p class="error" role="alert">Online checks failed for ${failed} device${failed === 1 ? "" : "s"}. Show All devices for details.</p>` : nothing}
    ${
      updates.groups.length
        ? updates.groups.map((group) => renderModel(updates, group))
        : html`<p>
            No devices need attention. Show All devices to see every registered
            device.
          </p>`
    }
    <div class="group firmware-bulk-bar">
      <div class="split">
        <span>${updates.selected.length} selected</span>
        <div class="actions">
          <axis-button
            ?disabled=${disabled}
            @click=${() => updates.selectEligible(true)}
            >Select all eligible</axis-button
          >
          <axis-button
            ?disabled=${disabled || !updates.selected.length}
            @click=${() => updates.selectEligible(false)}
            >Clear selection</axis-button
          >
        </div>
      </div>
      <div class="actions">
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
          <option value="sequential">One at a time</option>
          <option value="parallel">In parallel</option>
        </select>
        ${
          updates.mode === "parallel"
            ? html`<select
                  aria-label="Simultaneous updates"
                  .value=${updates.limit === "all" ? "all" : "limit"}
                  ?disabled=${disabled}
                  @change=${(event: Event) => {
                    updates.limit =
                      (event.target as HTMLSelectElement).value === "all"
                        ? "all"
                        : "2";
                  }}
                >
                  <option value="limit">At most…</option>
                  <option value="all">All at once</option>
                </select>
                ${
                  updates.limit !== "all"
                    ? html`<input
                        class="firmware-bulk-limit"
                        type="number"
                        min="1"
                        max="1000"
                        aria-label="Maximum simultaneous updates"
                        .value=${updates.limit}
                        ?disabled=${disabled}
                        @input=${(event: Event) => {
                          updates.limit = (
                            event.target as HTMLInputElement
                          ).value;
                        }}
                      />`
                    : nothing
                }`
            : nothing
        }
        <axis-button
          data-confirms="selected"
          variant="brand"
          ?disabled=${disabled || !updates.selected.length}
          @click=${() => updates.prepare()}
          >Update selected (${updates.selected.length})</axis-button
        >
      </div>
    </div>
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
            ${!updates.connected ? html`<p class="warning" role="alert">Disconnected. Progress may be out of date; reconnect to check the server.</p>` : nothing}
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
  checkError,
  downloadAction,
  releasesButton,
} from "./firmware-online-view";
