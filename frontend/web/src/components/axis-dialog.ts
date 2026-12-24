import { html, nothing, render, type TemplateResult } from "lit";
import "./axis-button";

export class AxisDialog extends HTMLElement {
  private titleText = "";
  private subtitleText = "";
  private body: TemplateResult | typeof nothing = nothing;
  private kind = "";
  private disabled = false;
  private isCovered = false;
  private preventFileDrops = false;
  private controls: TemplateResult | typeof nothing = nothing;
  private header: TemplateResult | typeof nothing = nothing;
  private eventHost: HTMLElement | null = null;

  set eventContext(value: HTMLElement) {
    this.eventHost = value;
    this.renderDialog();
  }

  set heading(value: string) {
    this.titleText = value;
    this.renderDialog();
  }

  /** What the title names, such as its API and version; empty for none. */
  set subheading(value: string) {
    this.subtitleText = value;
    this.renderDialog();
  }

  set content(value: TemplateResult | typeof nothing) {
    this.body = value;
    this.renderDialog();
  }

  set dialogClass(value: string) {
    this.kind = value;
    this.renderDialog();
  }

  set closeDisabled(value: boolean) {
    this.disabled = value;
    this.renderDialog();
  }

  set covered(value: boolean) {
    this.isCovered = value;
    this.renderDialog();
  }

  set preventDrops(value: boolean) {
    this.preventFileDrops = value;
    this.renderDialog();
  }

  set extraControls(value: TemplateResult | typeof nothing) {
    this.controls = value;
    this.renderDialog();
  }

  set extraHeader(value: TemplateResult | typeof nothing) {
    this.header = value;
    this.renderDialog();
  }

  connectedCallback(): void {
    this.renderDialog();
  }

  syncOpen(active: boolean): void {
    const dialog = this.querySelector("dialog");
    if (!dialog) return;
    if (active && !dialog.open) dialog.showModal();
    else if (!active && dialog.open) dialog.close();
  }

  private requestClose = (event: Event): void => {
    event.preventDefault();
    event.stopPropagation();
    this.dispatchEvent(new Event("axis-close"));
  };

  private requestCancel = (event: Event): void => {
    // A file input sends this too, when its picker closes without a choice.
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    event.stopPropagation();
    // An open question is answered first, wherever in the dialog focus is.
    const cancel = this.querySelector<HTMLElement>(
      "axis-confirmation [data-cancel]:not([disabled])",
    );
    if (cancel) cancel.click();
    else this.dispatchEvent(new CustomEvent("axis-cancel", { detail: event }));
  };

  private preventDrop = (event: Event): void => {
    if (this.preventFileDrops) event.preventDefault();
  };

  private renderDialog(): void {
    if (!this.isConnected || !this.eventHost) return;
    render(
      html`
        <dialog
          class="axis-dialog ${this.kind}"
          aria-labelledby=${`${this.kind || "axis-dialog"}-title`}
          aria-describedby=${this.subtitleText ? `${this.kind || "axis-dialog"}-subtitle` : nothing}
          ?data-covered=${this.isCovered}
          @cancel=${this.requestCancel}
          @dragover=${this.preventDrop}
          @drop=${this.preventDrop}
        >
          <div class="dialog-header">
            <header class="dialog-heading">
              <div class="dialog-title">
                <h2 id=${`${this.kind || "axis-dialog"}-title`}>
                  ${this.titleText}
                </h2>
                ${this.subtitleText ? html`<p class="meta" id=${`${this.kind || "axis-dialog"}-subtitle`}>${this.subtitleText}</p>` : nothing}
              </div>
              <div class="dialog-controls">
                ${this.controls}
                <axis-button
                  autofocus
                  ?disabled=${this.disabled}
                  @click=${this.requestClose}
                  >Close</axis-button
                >
              </div>
            </header>
            ${this.header}
          </div>
          <div class="dialog-content">${this.body}</div>
        </dialog>
      `,
      this,
      { host: this.eventHost },
    );
  }
}

customElements.define("axis-dialog", AxisDialog);

declare global {
  interface HTMLElementTagNameMap {
    "axis-dialog": AxisDialog;
  }
}
