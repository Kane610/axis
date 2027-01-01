import { LitElement, css } from "lit";

/**
 * How current a view's data is: not read yet, its latest read failed, saved
 * but not confirmed now, being read, or read now. Only a failed read is red.
 */
export type ViewStatus = "none" | "error" | "cached" | "fetching" | "fresh";

export class AxisViewStatus extends LitElement {
  static properties = {
    state: { reflect: true },
    refreshedAt: { attribute: false },
  };

  static styles = css`
    :host {
      display: block;
      block-size: 3px;
      border-radius: var(--axis-radius-control);
      background: var(--axis-color-border);
    }
    :host([state="error"]) {
      background: var(--axis-color-danger);
    }
    :host([state="cached"]),
    :host([state="fetching"]) {
      background: var(--axis-color-warning);
    }
    :host([state="fetching"]) {
      animation: pulse 1.6s ease-in-out infinite alternate;
    }
    :host([state="fresh"]) {
      background: var(--axis-color-success);
    }
    @keyframes pulse {
      to {
        opacity: 0.55;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host([state="fetching"]) {
        animation: none;
      }
    }
  `;

  state: ViewStatus = "none";
  refreshedAt: number | null = null;

  protected updated(): void {
    if (this.refreshedAt === null) this.removeAttribute("title");
    else
      this.title = `Last refreshed: ${new Date(this.refreshedAt).toLocaleString()}`;
  }
}

customElements.define("axis-view-status", AxisViewStatus);

declare global {
  interface HTMLElementTagNameMap {
    "axis-view-status": AxisViewStatus;
  }
}
