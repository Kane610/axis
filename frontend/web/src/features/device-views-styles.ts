/** Styles for the device views: health, APIs, interfaces, and their dialogs. */
import { css } from "lit";

export const deviceViewsStyles = css`
  .device-actions {
    display: block;
    margin-block-start: var(--axis-space-4);
  }
  .event-search,
  .configuration-search {
    display: grid;
    gap: var(--axis-space-1);
    margin-block: var(--axis-space-3);
  }
  .event-search input,
  .configuration-search input {
    box-sizing: border-box;
    inline-size: 100%;
  }
  .event-badges {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-2);
  }
  .event-badge {
    padding: var(--axis-space-1) var(--axis-space-2);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    font-size: var(--axis-font-size-small);
  }
  .event-items {
    padding-inline-start: var(--axis-space-6);
  }
  .event-items > li + li {
    margin-block-start: var(--axis-space-3);
  }
  .event-items dl {
    margin-block: var(--axis-space-1) 0;
  }
  .interface-item-list {
    display: grid;
    gap: var(--axis-space-2);
    list-style: none;
    margin: 0 0 var(--axis-space-4);
    padding: 0;
  }
  .interface-item-list li {
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    overflow-wrap: anywhere;
  }
  .interface-item-list h4 {
    margin: 0;
  }
  .interface-item-list dl {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    margin-block: var(--axis-space-2) 0;
  }
  .interface-item-list .pir-item {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: var(--axis-space-2);
    padding: 0;
    border: 0;
    background: none;
  }
  .pir-values,
  .pir-controls {
    min-inline-size: 0;
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
  }
  .pir-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .port-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .port-toggle {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .port-toggle input {
    appearance: none;
    box-sizing: border-box;
    inline-size: 2.75rem;
    block-size: 1.5rem;
    border: 1px solid var(--axis-color-border);
    border-radius: 1rem;
    background: var(--axis-color-surface-muted);
    cursor: pointer;
  }
  .port-toggle input::before {
    content: "";
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    margin: 0.1875rem;
    border-radius: 50%;
    background: var(--axis-color-text);
  }
  .port-toggle input:checked {
    background: var(--axis-color-primary);
  }
  .port-toggle input:checked::before {
    transform: translateX(1.25rem);
    background: var(--axis-color-on-primary);
  }
  .port-toggle input:focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: 2px;
  }
  .port-toggle input:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  .pir-controls,
  .siren-start {
    display: grid;
    align-content: start;
    gap: var(--axis-space-2);
  }
  .pir-controls p,
  .siren-start p {
    margin: 0;
  }
  .pir-controls label,
  .siren-start label {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .release-list,
  .release-older {
    display: grid;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .release-track {
    border-block-end: var(--axis-border-width) solid var(--axis-color-border);
  }
  .release-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2);
    min-inline-size: 0;
    padding-block: var(--axis-space-2);
    padding-inline-start: var(--axis-space-2);
    border-inline-start: calc(var(--axis-border-width) * 3) solid transparent;
  }
  .release-row > .application-info {
    flex: 1 1 10rem;
  }
  .release-row[data-installed="latest"] {
    border-inline-start-color: var(--axis-color-success);
  }
  .release-row[data-installed="behind"] {
    border-inline-start-color: var(--axis-color-warning);
  }
  .release-older {
    padding-inline-start: var(--axis-space-4);
  }
  .release-older li + li,
  .release-older li:first-child {
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
  .release-progress {
    display: grid;
    flex-shrink: 0;
    gap: var(--axis-space-1);
    justify-items: end;
    min-inline-size: 8rem;
    font-size: var(--axis-font-size-small);
  }
  .release-progress progress {
    inline-size: 100%;
  }
  .siren-start label.siren-check {
    display: flex;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .pir-controls input:not([type="range"]),
  .pir-controls select,
  .siren-start input,
  .siren-start select {
    box-sizing: border-box;
    max-inline-size: 100%;
    min-inline-size: 0;
  }
  .pir-controls input[type="range"] {
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0;
    border: 0;
    background: transparent;
    accent-color: var(--axis-color-primary);
  }
  .pir-control-value input {
    box-sizing: border-box;
    inline-size: min(100%, 10rem);
  }
  .pir-controls input:focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: 2px;
  }
  .pir-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-2);
  }
  .unsupported-interfaces {
    margin-block-start: var(--axis-space-3);
  }
  .api-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--axis-space-2);
  }
  .api-source-filters {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-3);
  }
  .api-source-filters label {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-1);
  }
`;
