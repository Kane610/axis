/** Styles for the device views: health, APIs, interfaces, and their dialogs. */
import { css } from "lit";

export const deviceViewsStyles = css`
  /* An item and its editor: side by side, or stacked on narrow screens. */
  .edit-pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: var(--axis-space-2);
  }
  .release-list,
  .release-older {
    display: grid;
    list-style: none;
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
  .release-row > .row-text {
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
  .release-older li {
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
  .download-progress {
    display: grid;
    gap: var(--axis-space-1);
    inline-size: 9rem;
  }
  .download-progress progress {
    inline-size: 100%;
    accent-color: var(--axis-color-primary);
  }
`;
