/** Styles for the app shell: navigation, dialogs, settings, and the live event log. */
import { css } from "lit";

export const appStyles = css`
  /* A log: one compact row per entry, which may expand to its details. */
  .log {
    list-style: none;
    padding: 0;
  }
  .log > li {
    /* Skip layout and paint for rows outside the visible log. */
    content-visibility: auto;
    contain-intrinsic-size: auto 2rem;
    padding-block: var(--axis-space-1);
    border-block-end: var(--axis-border-width) solid var(--axis-color-border);
  }
  time {
    font-variant-numeric: tabular-nums;
  }
  .event-sources .button-list {
    grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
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
  .updates-label {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-2);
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
  /* A dialog over the device dialog is a surface of its own, like a card. */
  dialog.axis-dialog:not(.device-dialog) {
    inline-size: min(
      var(--axis-dialog-width, 36rem),
      calc(100% - var(--axis-space-4))
    );
    inset: 0;
    margin: auto;
    max-block-size: calc(100dvh - var(--axis-space-4));
    background: var(--axis-color-surface);
  }
  .dialog-header {
    padding: var(--axis-space-4);
    border-block-end: var(--axis-border-width) solid var(--axis-color-border);
  }
  .dialog-header > :where(:not(:first-child)) {
    margin-block-start: var(--axis-space-2);
  }
  /*
   * The controls stay in the corner and the title wraps between words beside
   * them. It takes the whole row only when one word is too long for that.
   */
  .dialog-heading {
    align-items: start;
    gap: var(--axis-space-2);
  }
  .dialog-title {
    flex: 1 1 min-content;
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  .dialog-title > h2 {
    overflow-wrap: break-word;
  }
  /* Only the title decides whether the controls fit beside it. */
  .dialog-title > p {
    contain: inline-size;
  }
  .dialog-controls {
    display: flex;
    flex: none;
    gap: var(--axis-space-2);
    margin-inline-start: auto;
  }
  .view-tabs {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: thin;
  }
  .view-tabs axis-button {
    flex: none;
  }
  .view-tabs axis-button::part(base) {
    border-color: transparent;
    background: transparent;
  }
  .view-tabs axis-button.active::part(base) {
    border-color: var(--axis-color-border);
    background: var(--axis-color-surface-muted);
    color: var(--axis-color-primary);
  }
  /* The status line is as wide as the name above it. */
  .view-label {
    position: relative;
    display: inline-block;
    justify-self: start;
  }
  .view-label axis-view-status {
    position: absolute;
    inset-block-start: 100%;
    inset-inline: 0;
  }
  .dialog-content {
    overflow: auto;
    overscroll-behavior: contain;
    padding: var(--axis-space-4);
  }
  .dialog-content > :where(:not(:first-child)) {
    margin-block-start: var(--axis-space-4);
  }
  dialog[data-covered] > .dialog-content {
    overflow: hidden;
  }
  .connection-status [role="status"] {
    position: absolute;
    clip-path: inset(50%);
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    white-space: nowrap;
  }
`;
