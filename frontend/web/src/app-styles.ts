/** Styles for the app shell: navigation, dialogs, settings, and the live event log. */
import { css } from "lit";

export const appStyles = css`
  .live-events {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .live-events li {
    /* Skip layout and paint for rows outside the visible log. */
    content-visibility: auto;
    contain-intrinsic-size: auto 2rem;
    border-block-end: 1px solid var(--axis-color-border);
  }
  .live-events summary {
    cursor: pointer;
    padding-block: var(--axis-space-1);
    overflow-wrap: anywhere;
  }
  .live-events time,
  .event-raw time {
    font-variant-numeric: tabular-nums;
  }
  .live-events pre,
  .event-raw pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    margin-block: var(--axis-space-1) var(--axis-space-2);
  }
  .event-sources .button-list {
    grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  }
  .event-unsupported {
    color: var(--axis-color-warning);
  }
  main {
    max-inline-size: var(--axis-content-width);
    margin-inline: auto;
    padding: var(--axis-space-6);
  }
  header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--axis-space-4);
  }
  .app-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2);
    margin-block-end: var(--axis-space-4);
  }
  .app-heading h1 {
    margin-block-end: 0;
  }
  .connection-heading {
    display: inline-block;
    min-inline-size: 0;
    max-inline-size: 100%;
    margin-inline-end: auto;
  }
  .connection-status {
    display: block;
    block-size: 3px;
    margin-block-start: var(--axis-space-1);
    border-radius: var(--axis-radius-control);
    background-color: var(--axis-color-danger);
  }
  .connection-status[data-state="connected"] {
    background-color: var(--axis-color-success);
  }
  .connection-status:is(
    [data-state="connecting"],
    [data-state="reconnecting"]
  ) {
    background-color: var(--axis-color-pending);
    animation: connection-pulse 1.6s ease-in-out infinite alternate;
  }
  @keyframes connection-pulse {
    to {
      opacity: 0.55;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .connection-status:is(
      [data-state="connecting"],
      [data-state="reconnecting"]
    ) {
      animation: none;
    }
  }
  .panels {
    display: grid;
    gap: var(--axis-space-4);
  }
  dialog {
    box-sizing: border-box;
    inline-size: min(
      var(--axis-content-width),
      calc(100% - var(--axis-space-4))
    );
    max-inline-size: none;
    inset-block: var(--axis-dialog-top) auto;
    margin-block: 0;
    max-block-size: calc(100dvh - var(--axis-dialog-top) - var(--axis-space-2));
    padding: 0;
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-card);
    background: var(--axis-color-background);
    color: var(--axis-color-text);
    overflow: hidden;
  }
  dialog[open] {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
  }
  dialog::backdrop {
    background: var(--axis-color-backdrop);
  }
  dialog.installation-dialog,
  dialog.application-dialog,
  dialog.update-dialog,
  dialog.axis-dialog:not(.device-dialog),
  dialog.license-dialog {
    inline-size: min(36rem, calc(100% - var(--axis-space-4)));
    inset: 0;
    margin: auto;
    max-block-size: calc(100dvh - var(--axis-space-4));
  }
  .folder-browser {
    margin-block: var(--axis-space-3);
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-card);
  }
  .folder-browser p {
    overflow-wrap: anywhere;
  }
  .folder-list {
    display: grid;
    justify-items: start;
    gap: var(--axis-space-1);
  }
  .dialog-header {
    padding: var(--axis-space-4);
    border-block-end: var(--axis-border-width) solid var(--axis-color-border);
  }
  .dialog-heading {
    flex-wrap: nowrap;
    align-items: start;
  }
  .dialog-header h2 {
    margin: 0;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  .dialog-controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--axis-space-2);
  }
  .dialog-controls button:not(:disabled),
  .server-settings-trigger:not(:disabled),
  .updates-trigger:not(:disabled) {
    cursor: pointer;
  }
  .updates-trigger {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .dialog-controls button:not(:disabled):hover,
  .server-settings-trigger:not(:disabled):hover,
  .updates-trigger:not(:disabled):hover {
    background: var(--axis-color-surface-muted);
  }
  .server-interfaces label {
    display: flex;
    align-items: baseline;
    gap: var(--axis-space-2);
  }
  .server-interface-detail {
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-normal);
  }
  .device-views {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: thin;
  }
  .device-views axis-button {
    flex: none;
  }
  .device-views axis-button::part(base) {
    border-color: transparent;
    background: transparent;
  }
  .device-views axis-button.active::part(base) {
    border-color: var(--axis-color-border);
    background: var(--axis-color-surface-muted);
    color: var(--axis-color-primary);
  }
  .view-label {
    position: relative;
    display: inline-block;
  }
  .view-label axis-view-status {
    position: absolute;
    inset-block-start: 100%;
    inset-inline: 0;
  }
  .settings-form input::placeholder {
    color: color-mix(
      in srgb,
      var(--axis-color-text) 70%,
      var(--axis-color-surface)
    );
    opacity: 1;
  }
  .settings-form fieldset + fieldset {
    margin-block-start: var(--axis-space-4);
  }
  .settings-form legend {
    font-weight: var(--axis-font-weight-medium);
    margin-block-end: var(--axis-space-2);
  }
  .dialog-content {
    overflow: auto;
    overscroll-behavior: contain;
    padding: var(--axis-space-4);
  }
  dialog[data-covered] > .dialog-content {
    overflow: hidden;
  }
  .error {
    color: var(--axis-color-danger);
  }
  .cache-warning {
    color: var(--axis-color-warning);
  }
  fieldset {
    display: grid;
    gap: var(--axis-space-3);
    border: 0;
    padding: 0;
    margin: 0;
    min-inline-size: 0;
  }
  label {
    display: grid;
    gap: var(--axis-space-1);
    max-inline-size: 28rem;
  }
  .certificate {
    display: block;
  }
  textarea {
    padding-block: var(--axis-space-2);
    resize: vertical;
  }
  input,
  select,
  textarea,
  button {
    font: inherit;
    color: inherit;
  }
  input:not([type="checkbox"]),
  select,
  textarea,
  button {
    min-block-size: var(--axis-control-height);
    padding-inline: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-control-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface);
  }
  .form-status,
  .connection-status [role="status"] {
    position: absolute;
    clip-path: inset(50%);
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    white-space: nowrap;
  }
`;
