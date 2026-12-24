import { css, html, render, type TemplateResult } from "lit";

export function sortByName<T>(
  items: readonly T[],
  name: (item: T) => string,
): T[] {
  return [...items].sort((a, b) =>
    name(a).localeCompare(name(b), undefined, { numeric: true }),
  );
}

export const buttonListStyles = css`
  axis-button-list {
    display: block;
  }
  .button-list {
    display: grid;
    gap: var(--axis-space-2);
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .button-list li {
    min-inline-size: 0;
  }
  .button-list axis-button {
    display: block;
    inline-size: 100%;
  }
  .button-list axis-button::part(base) {
    justify-content: flex-start;
    text-align: start;
  }
`;

export class AxisButtonList extends HTMLElement {
  private rows: TemplateResult[] = [];
  private listLabel = "";
  private eventHost: HTMLElement | null = null;

  set eventContext(value: HTMLElement) {
    this.eventHost = value;
    this.renderList();
  }

  set items(value: TemplateResult[]) {
    this.rows = value;
    this.renderList();
  }

  set label(value: string) {
    this.listLabel = value;
    this.renderList();
  }

  connectedCallback(): void {
    this.renderList();
  }

  private renderList(): void {
    if (!this.isConnected || !this.eventHost) return;
    render(
      html`<ul class="button-list" role="list" aria-label=${this.listLabel}>
        ${this.rows}
      </ul>`,
      this,
      { host: this.eventHost },
    );
  }
}

customElements.define("axis-button-list", AxisButtonList);

declare global {
  interface HTMLElementTagNameMap {
    "axis-button-list": AxisButtonList;
  }
}
