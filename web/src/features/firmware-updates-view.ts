import { css, html, nothing } from "lit";
import type { FirmwareUpdateStage } from "../data/devices";
import type { FirmwareUpdatesController } from "./firmware-updates";

const stages: Record<FirmwareUpdateStage, string> = {
  queued: "Queued",
  checking: "Checking",
  uploading: "Uploading",
  waiting: "Waiting for device",
  verifying: "Verifying",
  updated: "Updated",
  awaiting_commit: "Awaiting commit",
  failed: "Failed",
  unknown: "Outcome unknown",
  skipped: "Skipped",
};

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
  .firmware-update-row p {
    overflow-wrap: anywhere;
  }
  .firmware-update-progress {
    font-variant-numeric: tabular-nums;
  }
`;

export function renderFirmwareUpdates(
  updates: FirmwareUpdatesController,
  host: HTMLElement,
) {
  const disabled = updates.locked || updates.review !== null;
  return html`
    <axis-dialog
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
              <p>
                Update registered devices from the server firmware folder.
                Matches and signatures are unverified; each device validates its
                image. Administrator credentials are required.
              </p>
              <p>
                Jobs continue if you close this window or reconnect. Keep the
                local server running: restarting it loses job history and does
                not resume updates.
              </p>
              ${!updates.connected ? html`<p role="alert">Disconnected. Progress may be out of date; reconnect to check the server.</p>` : nothing}
              ${updates.error ? html`<p class="error" role="alert">${updates.error}</p>` : nothing}
              ${updates.progressError ? html`<p class="error" role="alert">Could not refresh update progress: ${updates.progressError}</p>` : nothing}
              ${updates.catalog?.error ? html`<p class="error" role="alert">${updates.catalog.error}</p>` : nothing}
              ${!updates.catalog?.folder ? html`<p>Configure a firmware folder in Server settings to find available images.</p>` : nothing}
              <div class="firmware-update-controls">
                <label
                  ><input
                    type="checkbox"
                    .checked=${updates.showAll}
                    @change=${(event: Event) => {
                      updates.showAll = (
                        event.target as HTMLInputElement
                      ).checked;
                      updates.change();
                    }}
                  />Show all devices</label
                >
                <axis-button
                  ?disabled=${!updates.connected || updates.pending}
                  @click=${updates.refresh}
                  >Refresh updates</axis-button
                >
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
              ${
                updates.review
                  ? html`
                      <section aria-label="Review firmware updates">
                        <h3>Confirm firmware updates</h3>
                        <p role="alert">
                          Starting an upgrade removes previous firmware even if
                          it fails. Devices reboot and may become unavailable.
                          No factory reset is requested; automatic commit and
                          rollback use device defaults.
                        </p>
                        ${updates.reviewConcurrency > 1 ? html`<p role="alert">Up to ${updates.reviewConcurrency} devices will update simultaneously and may all become unavailable together.</p>` : html`<p>Devices will update sequentially, one at a time.</p>`}
                        <p>
                          Unknown version comparisons require particular care.
                          Compatibility and signatures are not verified.
                        </p>
                        <ul>
                          ${updates.review.map((item) => html`<li>${updates.name(item.device)} (${item.device}): ${item.previous.active_firmware_version} → ${item.filename}</li>`)}
                        </ul>
                        <axis-button
                          ?disabled=${updates.locked}
                          @click=${updates.confirm}
                          >Confirm updates
                          (${updates.review.length})</axis-button
                        >
                        <axis-button
                          ?disabled=${updates.pending}
                          @click=${() => {
                            updates.review = null;
                            updates.change();
                          }}
                          >Back to selection</axis-button
                        >
                      </section>
                    `
                  : html`
                      <div class="firmware-update-controls">
                        <label
                          >Update mode
                          <select
                            aria-label="Update mode"
                            .value=${updates.mode}
                            ?disabled=${disabled}
                            @change=${(event: Event) => {
                              updates.mode =
                                (event.target as HTMLSelectElement).value ===
                                "parallel"
                                  ? "parallel"
                                  : "sequential";
                              updates.change();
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
                                      updates.limit = (
                                        event.target as HTMLInputElement
                                      ).checked
                                        ? "all"
                                        : "2";
                                      updates.change();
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
                                            updates.change();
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
                          >Update selected
                          (${updates.selected.length})</axis-button
                        >
                      </div>
                    `
              }
              ${
                updates.running
                  ? html`
                      <p>
                        Running with up to ${updates.progress?.concurrency}
                        simultaneous updates. Only queued devices can be
                        excluded; started upgrades cannot be cancelled.
                      </p>
                      <axis-button
                        ?disabled=${!updates.connected || updates.pending}
                        @click=${() => updates.skip(null)}
                        >Stop remaining queue</axis-button
                      >
                    `
                  : nothing
              }
              ${updates.pending ? html`<p role="status">Preparing request…</p>` : nothing}
              ${
                updates.devices.length
                  ? updates.devices.map((device) => {
                      const serial = device.serial;
                      const image = updates.image(serial);
                      const job = updates.job(serial);
                      const saved = updates.catalog?.devices[serial];
                      return html`
                        <section
                          class="firmware-update-row"
                          aria-label=${updates.name(serial)}
                        >
                          <h3>${updates.name(serial)}</h3>
                          <p>${serial} — ${device.host}</p>
                          <p>
                            Last known firmware:
                            ${saved?.firmware_version || "Not reported"}${saved?.model ? ` — ${saved.model}` : ""}${saved?.hardware_id ? ` — hardware ${saved.hardware_id}` : ""}.
                            Saved information may be out of date.
                          </p>
                          ${saved?.refresh_error ? html`<p role="status">${saved.refresh_error}</p>` : nothing}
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
                          ${!updates.matches(serial).length ? html`<p>No newer or unknown-comparison matching firmware is available.</p>` : nothing}
                          ${
                            job
                              ? html`<p
                                    class="firmware-update-progress"
                                    role="status"
                                  >
                                    ${stages[job.stage]} ·
                                    ${updates.elapsed(job)} · ${job.filename}
                                  </p>
                                  ${job.message ? html`<p>${job.message}</p>` : nothing}
                                  ${
                                    job.stage === "queued"
                                      ? html`<axis-button
                                          ?disabled=${!updates.connected || updates.pending}
                                          @click=${() => updates.skip(job.id)}
                                          >Exclude queued
                                          ${updates.name(serial)}</axis-button
                                        >`
                                      : nothing
                                  } `
                              : nothing
                          }
                        </section>
                      `;
                    })
                  : html`<p>
                      No devices with newer firmware available. Enable Show all
                      devices to inspect other registered devices.
                    </p>`
              }
            `
          : nothing
      }
    ></axis-dialog>
  `;
}
