/** Styles for the Applications view and its dialogs. */
import { css } from "lit";

export const applicationsStyles = css`
  .license-dialog select {
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  .installation-drop {
    display: grid;
    justify-items: center;
    gap: var(--axis-space-3);
    padding: var(--axis-space-4);
    border: 2px dashed var(--axis-color-border);
    border-radius: var(--axis-radius-card);
    background: var(--axis-color-surface);
    text-align: center;
  }
  .installation-drop[data-dragging] {
    border-color: var(--axis-color-primary);
    background: var(--axis-color-surface-muted);
  }
  .installation-drop p {
    margin: 0;
    overflow-wrap: anywhere;
  }
  .installation-selection {
    box-sizing: border-box;
    inline-size: 100%;
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    text-align: start;
  }
  .installation-selection p + p {
    margin-block-start: var(--axis-space-2);
  }
  .firmware-upgrade-device,
  .firmware-choice-meta {
    margin: 0;
    font-size: var(--axis-font-size-small);
    overflow-wrap: anywhere;
  }
  .firmware-step {
    display: grid;
    gap: var(--axis-space-2);
    margin: 0;
    padding: 0;
    border: 0;
    min-inline-size: 0;
  }
  .firmware-step legend,
  .firmware-summary h3,
  .firmware-options h3 {
    margin: 0 0 var(--axis-space-2);
    padding: 0;
    font-weight: var(--axis-font-weight-medium);
  }
  .firmware-choice {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--axis-space-3);
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface);
    max-inline-size: none;
  }
  .firmware-choice[data-selected] {
    border-color: var(--axis-color-primary);
    background: var(--axis-color-surface-muted);
  }
  .firmware-upload {
    grid-template-columns: minmax(0, 1fr) auto;
    border-style: dashed;
  }
  .firmware-upload[data-dragging] {
    border-color: var(--axis-color-primary);
  }
  .firmware-choice-text {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .firmware-badge {
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-medium);
  }
  .firmware-badge[data-kind="success"] {
    color: var(--axis-color-success);
  }
  .firmware-badge[data-kind="warning"] {
    color: var(--axis-color-warning);
  }
  .firmware-summary,
  .firmware-option-grid {
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-card);
    background: var(--axis-color-surface);
  }
  .firmware-summary ul {
    margin: 0;
    padding-inline-start: var(--axis-space-4);
  }
  .firmware-transition {
    margin: 0 0 var(--axis-space-2);
    font-size: var(--axis-font-size);
    font-weight: var(--axis-font-weight-medium);
  }
  .firmware-options-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--axis-space-2);
  }
  .firmware-options-header > div {
    flex: 1 1 16rem;
  }
  .firmware-upgrade-device,
  .firmware-step,
  .firmware-summary,
  .firmware-options {
    margin-block-end: var(--axis-space-4);
  }
  .firmware-options-header h3 {
    margin-block-end: var(--axis-space-1);
  }
  .firmware-option-grid {
    display: grid;
    grid-template-columns: minmax(8rem, max-content) minmax(0, 1fr);
    align-items: center;
    gap: var(--axis-space-2) var(--axis-space-3);
    margin-block-start: var(--axis-space-2);
  }
  .firmware-rollback {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-2);
  }
  .firmware-rollback input {
    inline-size: 6rem;
  }
  .firmware-upgrade-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--axis-space-2);
  }
  .api-method {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--axis-font-size-x-small);
  }
  .firmware-status,
  .firmware-actions {
    display: grid;
    gap: var(--axis-space-2);
    margin-block: var(--axis-space-3);
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-card);
    background: var(--axis-color-surface);
    min-inline-size: 0;
  }
  .firmware-actions h3,
  .firmware-running,
  .firmware-facts {
    margin: 0;
  }
  .firmware-danger {
    border-color: var(--axis-color-danger);
  }
  .firmware-status-head,
  .firmware-online-line,
  .firmware-action {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2) var(--axis-space-3);
  }
  .firmware-running {
    font-weight: var(--axis-font-weight-medium);
  }
  .firmware-facts {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: var(--axis-space-1) var(--axis-space-3);
  }
  .firmware-facts dd {
    margin: 0;
  }
  .firmware-online-line > .application-meta,
  .firmware-action > .application-info {
    flex: 1 1 14rem;
    min-inline-size: 0;
  }
  .firmware-confirm {
    display: grid;
    gap: var(--axis-space-2);
  }
  .application-info {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .install-versions {
    margin-block-start: var(--axis-space-2);
    margin-inline-start: var(--axis-space-3);
    padding-inline-start: var(--axis-space-3);
    border-inline-start: 2px solid var(--axis-color-primary);
  }
  .application-meta {
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-normal);
    opacity: 0.9;
  }
  .application-update {
    color: var(--axis-color-success);
  }
  .application-heading {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--axis-space-3);
  }
  .application-heading h4 {
    margin: 0;
    overflow-wrap: anywhere;
  }
  .policy-toggle {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .policy-toggle input {
    appearance: none;
    box-sizing: border-box;
    inline-size: 2.75rem;
    block-size: 1.5rem;
    border: 1px solid var(--axis-color-border);
    border-radius: 1rem;
    background: var(--axis-color-surface-muted);
    cursor: pointer;
  }
  .policy-toggle input::before {
    content: "";
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    margin: 0.1875rem;
    border-radius: 50%;
    background: var(--axis-color-text);
  }
  .policy-toggle input:checked {
    background: var(--axis-color-primary);
  }
  .policy-toggle input:checked::before {
    transform: translateX(1.25rem);
    background: var(--axis-color-on-primary);
  }
  .policy-toggle input:focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: 2px;
  }
  .policy-toggle input:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  .application-status {
    font-weight: var(--axis-font-weight-medium);
    color: var(--axis-color-warning);
  }
  .application-status[data-status="Running"] {
    color: var(--axis-color-success);
  }
  .update-warning {
    color: var(--axis-color-warning);
  }
  .application-dialog dl {
    margin-block: var(--axis-space-2);
  }
`;
