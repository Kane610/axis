import { css } from "lit";

const theme = css`
  :root {
    color-scheme: light dark;
    --axis-color-background: light-dark(#f5f7fa, #11151c);
    --axis-color-surface: light-dark(#ffffff, #1d2430);
    --axis-color-surface-muted: light-dark(#eaf0f6, #293342);
    --axis-color-text: light-dark(#202630, #edf2f8);
    --axis-color-border: light-dark(#bac5d2, #58677b);
    --axis-color-control-border: light-dark(#7d8a9b, #738399);
    --axis-color-primary: light-dark(#005e9e, #8bcbff);
    --axis-color-on-primary: light-dark(#ffffff, #072c48);
    --axis-color-danger: light-dark(#a00000, #ffb4ab);
    --axis-color-success: light-dark(#006b3c, #85d9a8);
    --axis-color-warning: light-dark(#805000, #ffd08a);
    --axis-color-pending: light-dark(#a94c00, #ffd08a);
    --axis-color-backdrop: rgb(0 0 0 / 55%);
    --axis-font-family: system-ui, sans-serif;
    --axis-font-size-large: 1.125rem;
    --axis-font-size: 1rem;
    --axis-font-size-small: 0.875rem;
    --axis-font-weight-normal: 400;
    --axis-font-weight-medium: 600;
    --axis-line-height: 1.5;
    --axis-space-1: 0.25rem;
    --axis-space-2: 0.5rem;
    --axis-space-3: 0.75rem;
    --axis-space-4: 1rem;
    --axis-space-6: 1.5rem;
    --axis-radius-control: 0.5rem;
    --axis-radius-card: 0.75rem;
    --axis-border-width: 1px;
    --axis-control-height: 2.75rem;
    --axis-content-width: 62.5rem;
    --axis-focus-ring: 2px solid var(--axis-color-primary);
    --axis-focus-ring-offset: 2px;

    --wa-font-family-body: var(--axis-font-family);
    --wa-font-size-m: var(--axis-font-size);
    --wa-color-text-normal: var(--axis-color-text);
    --wa-color-surface-default: var(--axis-color-surface);
    --wa-color-surface-border: var(--axis-color-border);
    --wa-color-neutral-fill-loud: var(--axis-color-text);
    --wa-color-neutral-on-loud: var(--axis-color-surface);
    --wa-color-neutral-fill-normal: var(--axis-color-surface-muted);
    --wa-color-neutral-on-normal: var(--axis-color-text);
    --wa-color-neutral-fill-quiet: var(--axis-color-surface-muted);
    --wa-color-neutral-on-quiet: var(--axis-color-text);
    --wa-color-neutral-border-normal: var(--axis-color-control-border);
    --wa-color-neutral-border-quiet: var(--axis-color-border);
    --wa-color-neutral-border-loud: var(--axis-color-control-border);
    --wa-color-brand-fill-loud: var(--axis-color-primary);
    --wa-color-brand-on-loud: var(--axis-color-on-primary);
    --wa-color-brand-fill-normal: var(--axis-color-surface-muted);
    --wa-color-brand-on-normal: var(--axis-color-primary);
    --wa-color-brand-fill-quiet: var(--axis-color-surface-muted);
    --wa-color-brand-on-quiet: var(--axis-color-primary);
    --wa-color-brand-border-normal: var(--axis-color-primary);
    --wa-color-brand-border-quiet: var(--axis-color-border);
    --wa-color-brand-border-loud: var(--axis-color-primary);
    --wa-color-success-fill-quiet: var(--axis-color-surface-muted);
    --wa-color-success-on-quiet: var(--axis-color-success);
    --wa-color-success-border-loud: var(--axis-color-success);
    --wa-color-danger-fill-quiet: var(--axis-color-surface-muted);
    --wa-color-danger-on-quiet: var(--axis-color-danger);
    --wa-color-danger-border-loud: var(--axis-color-danger);
    --wa-color-mix-hover: var(--axis-color-border) 20%;
    --wa-color-mix-active: var(--axis-color-border) 30%;
    --wa-focus-ring: var(--axis-focus-ring);
    --wa-focus-ring-offset: var(--axis-focus-ring-offset);

    font-family: var(--axis-font-family);
    font-size: var(--axis-font-size);
    line-height: var(--axis-line-height);
    color: var(--axis-color-text);
    background: var(--axis-color-background);
  }

  body {
    margin: 0;
  }

  html:has(axis-app[modal-open]) {
    overflow-y: hidden;
  }
`;

const style = document.createElement("style");
style.textContent = theme.cssText;
document.head.append(style);

export const contentStyles = css`
  /* Long names and values wrap everywhere, instead of widening what holds them. */
  :host {
    display: block;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  /* Headings: h1 the page, h2 a dialog, h3 a section, h4 and h5 an item. */
  h1,
  h2,
  h3,
  h4,
  h5,
  legend {
    font-weight: var(--axis-font-weight-medium);
  }
  h3 {
    font-size: var(--axis-font-size-large);
  }
  h4,
  h5,
  legend {
    font-size: var(--axis-font-size);
  }

  /*
   * One vertical rhythm. Blocks have no margins of their own; the container
   * spaces its children, so no view adds margins to fit its neighbors. The
   * rules have no specificity, so a class can still override them. Write
   * :not(:first-child), never "* + *": with that, every new event makes the
   * browser restyle the whole log.
   */
  :where(h1, h2, h3, h4, h5, p, dl, ul, ol, pre, legend, fieldset) {
    margin: 0;
  }
  :where(
      axis-card,
      section,
      form,
      fieldset,
      details,
      .stack,
      .group:not(.split, .choice, .row-text)
    )
    > :where(:not(:first-child)) {
    margin-block-start: var(--axis-space-3);
  }

  ul,
  ol {
    padding-inline-start: var(--axis-space-6);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2);
  }
  /* A title or text at the start and its controls at the end. */
  .split {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--axis-space-2) var(--axis-space-3);
  }
  .split > .row-text {
    flex: 1 1 14rem;
  }
  /* A name and its supporting lines, as in a list row. */
  .row-text {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .meta {
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-normal);
    opacity: 0.9;
  }
  .error {
    color: var(--axis-color-danger);
  }
  .success {
    color: var(--axis-color-success);
  }
  .warning {
    color: var(--axis-color-warning);
  }
  .warning-mark {
    inline-size: 1.25em;
    block-size: 1.25em;
    vertical-align: -0.25em;
  }
  .group {
    min-inline-size: 0;
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
  }
  .badge {
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-medium);
  }
  .badge[data-kind="success"] {
    color: var(--axis-color-success);
  }
  .badge[data-kind="warning"] {
    color: var(--axis-color-warning);
  }
  axis-confirmation {
    display: block;
  }
  .group .group {
    background: var(--axis-color-surface);
  }
  .group[data-tone="danger"] {
    border-color: var(--axis-color-danger);
  }
  /* A choice that is a whole row: the selected one is marked like a pressed button. */
  .choice {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--axis-space-3);
    max-inline-size: none;
    background: var(--axis-color-surface);
  }
  .choice[data-selected] {
    border-color: var(--axis-color-primary);
    background: var(--axis-color-surface-muted);
  }
  /* Where one file can be dropped or chosen. */
  .drop {
    border-style: dashed;
    border-color: var(--axis-color-control-border);
    background: var(--axis-color-surface);
  }
  .drop[data-dragging] {
    border-color: var(--axis-color-primary);
    background: var(--axis-color-surface-muted);
  }
  .group-list {
    display: grid;
    gap: var(--axis-space-2);
    list-style: none;
    padding: 0;
  }
  dl {
    display: grid;
    grid-template-columns: fit-content(55%) minmax(0, 1fr);
    gap: var(--axis-space-2) var(--axis-space-4);
  }
  dd {
    margin: 0;
  }
  pre {
    overflow-x: auto;
    overflow-y: hidden;
    white-space: pre-wrap;
    background: var(--axis-color-surface-muted);
    padding: var(--axis-space-4);
    border-radius: var(--axis-radius-control);
  }
  fieldset {
    border: 0;
    padding: 0;
    min-inline-size: 0;
  }
  legend {
    padding: 0;
  }
  /* A field: its label above the control. */
  label {
    display: grid;
    gap: var(--axis-space-1);
    max-inline-size: 28rem;
  }
  /* A choice: the checkbox, radio button or switch before its label. */
  label:where(:has(> input:is([type="checkbox"], [type="radio"]))) {
    display: flex;
    align-items: baseline;
    gap: var(--axis-space-2);
  }
  /* A long label takes a second line instead of shrinking the box. */
  label > input:is([type="checkbox"], [type="radio"]) {
    flex: none;
  }
  /* A field and the button that acts on it, side by side. */
  .field-action {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--axis-space-2);
  }
  .field-action > label {
    flex: 1 1 12rem;
  }
  input,
  select,
  textarea {
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
    font: inherit;
    color: inherit;
  }
  input:not([type="checkbox"], [type="radio"], [type="range"]),
  select,
  textarea {
    min-block-size: var(--axis-control-height);
    padding-inline: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-control-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface);
  }
  textarea {
    padding-block: var(--axis-space-2);
    resize: vertical;
  }
  ::placeholder {
    color: color-mix(
      in srgb,
      var(--axis-color-text) 70%,
      var(--axis-color-surface)
    );
    opacity: 1;
  }
  input:is([type="checkbox"], [type="radio"], [type="range"]) {
    accent-color: var(--axis-color-primary);
  }
  input[role="switch"] {
    appearance: none;
    flex: none;
    align-self: center;
    inline-size: 2.75rem;
    block-size: 1.5rem;
    margin: 0;
    border: var(--axis-border-width) solid var(--axis-color-control-border);
    border-radius: 1rem;
    background: var(--axis-color-surface-muted);
    cursor: pointer;
  }
  input[role="switch"]::before {
    content: "";
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    margin: 0.1875rem;
    border-radius: 50%;
    background: var(--axis-color-text);
  }
  input[role="switch"]:checked {
    background: var(--axis-color-primary);
  }
  input[role="switch"]:checked::before {
    transform: translateX(1.25rem);
    background: var(--axis-color-on-primary);
  }
  input[role="switch"]:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  a {
    color: var(--axis-color-primary);
  }
  summary {
    cursor: pointer;
  }
  :focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: var(--axis-focus-ring-offset);
  }
`;
