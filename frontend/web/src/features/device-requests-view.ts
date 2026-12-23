/**
 * The collapsed "Device requests" panel at the bottom of the device dialog:
 * the requests the server sent to the device, newest first, each with its
 * status and time, expanding to the bodies sent and received.
 */
import { css, html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { DeviceRequest } from "../data/devices";
import type { DeviceRequestsController } from "./device-requests";
import { formatReceived } from "./events";
import "../components/axis-button";

/** The answer in words: the HTTP status, or the error when none came. */
export function requestOutcome(entry: DeviceRequest): string {
  return entry.status === null ? entry.error : `HTTP ${entry.status}`;
}

/** The device refused or did not answer the request. */
export function requestFailed(entry: DeviceRequest): boolean {
  return entry.status === null || entry.status >= 400;
}

function renderRequest(entry: DeviceRequest) {
  const line = html`<time>${formatReceived(entry.started_at * 1000)}</time>
    <code>${entry.method} ${entry.path}</code> ·
    <span class=${requestFailed(entry) ? "request-failed" : ""}
      >${requestOutcome(entry)}</span
    >
    · ${entry.duration_ms} ms`;
  return html`<li>
    ${
      entry.body || entry.response
        ? html`<details>
            <summary>${line}</summary>
            ${
              entry.body
                ? html`<p>Sent</p>
                    <pre>${entry.body}</pre>`
                : nothing
            }
            ${
              entry.response
                ? html`<p>Received</p>
                    <pre>${entry.response}</pre>`
                : nothing
            }
          </details>`
        : html`<div class="request-line">${line}</div>`
    }
  </li>`;
}

export function renderDeviceRequests(
  requests: DeviceRequestsController,
  serial: string,
  connected: boolean,
) {
  const open = requests.open && requests.serial === serial;
  const entries = open ? requests.entries : [];
  return html`<details
    class="device-requests"
    ?open=${open}
    @toggle=${(event: Event) => {
      const details = event.currentTarget as HTMLDetailsElement;
      if (details.open !== open) requests.toggle(serial, details.open);
    }}
  >
    <summary>Device requests</summary>
    <p>
      The latest requests this server sent to the device, newest first.
      Passwords and tokens are redacted.
    </p>
    ${
      open && requests.error
        ? html`<p class="error" role="alert">${requests.error}</p>`
        : nothing
    }
    ${
      open && !entries.length && !requests.error
        ? html`<p>No requests recorded yet.</p>`
        : nothing
    }
    <ol class="device-request-list">
      ${repeat(
        entries,
        (entry) => `${entry.started_at}:${entry.method}:${entry.path}`,
        renderRequest,
      )}
    </ol>
    <div class="actions">
      <axis-button
        ?disabled=${!connected || !entries.length}
        @click=${() => void requests.clear()}
        >Clear requests</axis-button
      >
    </div>
  </details>`;
}

export const deviceRequestsStyles = css`
  .device-requests {
    margin-block-start: var(--axis-space-4);
    border-block-start: 1px solid var(--axis-color-border);
    padding-block-start: var(--axis-space-2);
  }
  .device-requests > summary {
    cursor: pointer;
    font-weight: var(--axis-font-weight-medium);
  }
  .device-request-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .device-request-list li {
    border-block-end: 1px solid var(--axis-color-border);
  }
  .device-request-list summary,
  .device-request-list .request-line {
    padding-block: var(--axis-space-1);
    overflow-wrap: anywhere;
  }
  .device-request-list summary {
    cursor: pointer;
  }
  .device-request-list time {
    font-variant-numeric: tabular-nums;
  }
  .device-request-list details p {
    margin-block: var(--axis-space-1) 0;
    font-weight: var(--axis-font-weight-medium);
  }
  .device-request-list pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    margin-block: var(--axis-space-1) var(--axis-space-2);
  }
  .request-failed {
    color: var(--axis-color-danger);
  }
`;
