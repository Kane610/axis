/** Styles for the Applications view and its dialogs. */
import { css } from "lit";

export const applicationsStyles = css`
  .application-info {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .application-meta {
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-normal);
    opacity: 0.9;
  }
  .install-versions {
    padding-inline-start: var(--axis-space-3);
    border-inline-start: 2px solid var(--axis-color-primary);
  }
`;
