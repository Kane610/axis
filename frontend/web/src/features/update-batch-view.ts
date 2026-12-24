/** What the parts of Updates share: the search, the bar and the batch. */
import { css, html, nothing } from "lit";
import "../components/axis-button";
import { message } from "../components/messages";
import { searchField } from "../components/search-field";
import type { UpdateJob, UpdateStage } from "../data/devices";
import {
  leftOutText,
  terminal,
  type Review,
  type UpdateKind,
  type UpdatesController,
} from "./updates";

const STAGES: Record<UpdateStage, string> = {
  queued: "Queued",
  checking: "Checking device",
  uploading: "Uploading firmware",
  removing: "Removing old application",
  waiting: "Waiting for device",
  responding: "Device responding",
  verifying: "Verifying firmware",
  updated: "Updated",
  awaiting_commit: "Awaiting commit",
  failed: "Update failed",
  unknown: "Could not verify",
  skipped: "Skipped",
};
/** The stages that are worded in another way for an application. */
const APPLICATION_STAGES: Partial<Record<UpdateStage, string>> = {
  uploading: "Uploading package",
  verifying: "Checking version",
};

export const updateBatchStyles = css`
  .update-progress {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) 6ch;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .update-timer {
    font-variant-numeric: tabular-nums;
    text-align: end;
  }
  .update-state {
    display: inline-flex;
    flex: none;
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
  .update-state svg {
    inline-size: 100%;
    block-size: 100%;
  }
  .update-state[data-state="running"] svg {
    stroke-dasharray: 30 12;
    animation: update-spin 1.2s linear infinite;
  }
  .update-state[data-state="completed"] {
    color: var(--axis-color-success);
  }
  .update-state[data-state="failed"] {
    color: var(--axis-color-danger);
  }
  .update-state:is([data-state="attention"], [data-state="unavailable"]) {
    color: var(--axis-color-warning);
  }
  .update-bulk-bar {
    position: sticky;
    inset-block-end: 0;
  }
  @media (max-width: 40rem) {
    .update-bulk-bar {
      position: static;
    }
  }
  .update-bulk-limit {
    inline-size: 5rem;
  }
  @keyframes update-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .update-state[data-state="running"] svg {
      animation: none;
    }
  }
`;

export function updateGraphic(state: UpdatesController["indicator"]) {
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
  return html`<span class="update-state" data-state=${state} aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <path d=${path}></path>
    </svg>
  </span>`;
}

/** The field above a part's list, unless there is nothing to search in. */
export function renderSearch(
  updates: UpdatesController,
  label: string,
  listed: boolean,
) {
  if (!listed && !updates.search) return nothing;
  return searchField({
    label,
    value: updates.search,
    onSearch: (text) => {
      updates.search = text;
    },
  });
}

/** What is chosen in a part of Updates, and how the bar changes that. */
export type BulkSelection = {
  count: number;
  /** Choose everything that can be updated, or nothing. */
  selectAll(include: boolean): void;
  /** Ask before updating what is chosen. */
  update(): void;
};

/** The bar at the end of a part: what is chosen, and how to update it. */
export function renderBulkBar(
  updates: UpdatesController,
  { count, selectAll, update }: BulkSelection,
) {
  const disabled = updates.locked;
  return html`<div class="group update-bulk-bar">
    <div class="split">
      <span>${count} selected</span>
      <div class="actions">
        <axis-button ?disabled=${disabled} @click=${() => selectAll(true)}
          >Select all eligible</axis-button
        >
        <axis-button
          ?disabled=${disabled || !count}
          @click=${() => selectAll(false)}
          >Clear selection</axis-button
        >
      </div>
    </div>
    <div class="actions">
      <select
        aria-label="Update mode"
        .value=${updates.pace.mode}
        ?disabled=${disabled}
        @change=${(event: Event) =>
          updates.setPace({
            mode:
              (event.target as HTMLSelectElement).value === "parallel"
                ? "parallel"
                : "sequential",
          })}
      >
        <option value="sequential">One at a time</option>
        <option value="parallel">In parallel</option>
      </select>
      ${updates.pace.mode === "parallel" ? renderLimit(updates) : nothing}
      <axis-button
        data-confirms="selected"
        variant="brand"
        ?disabled=${disabled || !count}
        @click=${update}
        >Update selected (${count})</axis-button
      >
    </div>
  </div>`;
}

/** How many devices are updated at the same time. */
function renderLimit(updates: UpdatesController) {
  const disabled = updates.locked;
  const { limit } = updates.pace;
  return html`<select
      aria-label="Simultaneous updates"
      .value=${limit === "all" ? "all" : "limit"}
      ?disabled=${disabled}
      @change=${(event: Event) =>
        updates.setPace({
          limit:
            (event.target as HTMLSelectElement).value === "all" ? "all" : "2",
        })}
    >
      <option value="limit">At most…</option>
      <option value="all">All at once</option>
    </select>
    ${
      limit !== "all"
        ? html`<input
            class="update-bulk-limit"
            type="number"
            min="1"
            max="1000"
            aria-label="Maximum simultaneous updates"
            .value=${limit}
            ?disabled=${disabled}
            @input=${(event: Event) =>
              updates.setPace({
                limit: (event.target as HTMLInputElement).value,
              })}
          />`
        : nothing
    }`;
}

/** What was selected but is not included in a review. */
export function renderLeftOut({ leftOut }: Review<unknown>) {
  return leftOut.map(
    (item) => html`<p class="warning">Left out ${leftOutText(item)}</p>`,
  );
}

/** Why nothing can be started in a part, when the other part's batch runs. */
export function renderOtherBatch(updates: UpdatesController) {
  const words: Record<UpdateKind, string> = {
    firmware: "Firmware is",
    application: "Applications are",
  };
  return message(
    "status",
    updates.running &&
      !updates.batchView &&
      updates.batchKind &&
      `${words[updates.batchKind]} being updated. Other updates can start when that is finished.`,
  );
}

function jobGraphic(job: UpdateJob) {
  if (job.stage === "queued") return updateGraphic("idle");
  if (!terminal.has(job.stage)) return updateGraphic("running");
  if (job.stage === "updated") return updateGraphic("completed");
  if (job.stage === "failed" || job.stage === "skipped")
    return updateGraphic(job.stage);
  return updateGraphic("attention");
}

function stageText(job: UpdateJob): string {
  return (
    (job.kind === "application" && APPLICATION_STAGES[job.stage]) ||
    STAGES[job.stage]
  );
}

function renderJob(
  updates: UpdatesController,
  job: UpdateJob,
  details: (job: UpdateJob) => string,
) {
  const over = terminal.has(job.stage);
  const notable =
    job.stage === "failed" || job.stage === "unknown" || (over && job.removed);
  const texts = [job.upload_message, job.message].filter(Boolean);
  const device = updates.name(job.device);
  const title = job.name ? `${job.name} on ${device}` : device;
  return html`<section class="group" aria-label=${title}>
    <h3>${title}</h3>
    <p class="meta">${details(job)}</p>
    <p>
      ${job.previous_version ?? "Unknown version"} →
      ${job.version || "Unknown version"}
    </p>
    <div class="update-progress" role="status">
      ${jobGraphic(job)}
      <span>${stageText(job)}</span>
      <span
        class="update-timer"
        role="timer"
        aria-live="off"
        aria-label="Elapsed execution time"
        >${!over && job.started_at !== null ? updates.elapsed(job) : nothing}</span
      >
    </div>
    ${notable ? message(job.stage === "failed" ? "error" : "warning", texts.join(" ")) : nothing}
    ${
      job.stage === "queued"
        ? html`<div class="actions">
            <axis-button
              aria-label=${`Exclude queued ${title}`}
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
      ${notable ? nothing : texts.map((text) => html`<p>${text}</p>`)}
      ${job.responded_at !== null ? html`<p>Last response: ${new Date(job.responded_at).toLocaleTimeString()}</p>` : nothing}
      ${job.started_at !== null && over ? html`<p>Elapsed time: ${updates.elapsed(job)}</p>` : nothing}
    </details>
  </section>`;
}

/** How a finished batch ended, and what can be done about it. */
function renderSummary(updates: UpdatesController) {
  const ended = [...terminal].filter((stage) => updates.count(stage));
  return html`<section class="group" aria-label="Update summary">
    <h3>
      ${updates.count("failed") || updates.canRecheck ? "Updates finished; attention needed" : updates.count("updated") ? "Updates complete" : "Updates finished"}
    </h3>
    <p>
      ${ended.map((stage) => `${updates.count(stage)} ${STAGES[stage].toLowerCase()}`).join(" · ")}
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
  </section>`;
}

/** The batch that runs, or how the last one ended. */
export function renderBatch(
  updates: UpdatesController,
  /** The line that identifies a job's device. */
  details: (job: UpdateJob) => string,
) {
  const jobs = updates.progress?.jobs ?? [];
  return html`
    ${message("status", `${updates.finished} of ${jobs.length} finished`)}
    ${jobs.map((job) => renderJob(updates, job, details))}
    ${
      !updates.running
        ? renderSummary(updates)
        : jobs.some((job) => job.stage === "queued")
          ? html`<div class="actions">
              <axis-button
                ?disabled=${!updates.connected || updates.pending}
                @click=${() => updates.skip(null)}
                >Stop remaining queue</axis-button
              >
            </div>`
          : nothing
    }
    <p>
      Updates continue when you close this window. Keep the local server
      running.
    </p>
  `;
}
