import { html, nothing, render, type TemplateResult } from "lit";

export class AxisDialog extends HTMLElement {
  private titleText = "";
  private body: TemplateResult | typeof nothing = nothing;
  private kind = "";
  private disabled = false;
  private isCovered = false;
  private preventFileDrops = false;
  private controls: TemplateResult | typeof nothing = nothing;
  private header: TemplateResult | typeof nothing = nothing;
  private bodyClass = "";
  private focusClose = false;
  private eventHost: HTMLElement | null = null;

  set eventContext(value: HTMLElement) {
    this.eventHost = value;
    this.renderDialog();
  }

  set heading(value: string) {
    this.titleText = value;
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

  set contentClass(value: string) {
    this.bodyClass = value;
    this.renderDialog();
  }

  set autofocusClose(value: boolean) {
    this.focusClose = value;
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
    event.preventDefault();
    event.stopPropagation();
    this.dispatchEvent(new CustomEvent("axis-cancel", { detail: event }));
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
          ?data-covered=${this.isCovered}
          @cancel=${this.requestCancel}
          @dragover=${this.preventDrop}
          @drop=${this.preventDrop}
        >
          <div class="dialog-header">
            <header class="dialog-heading">
              <h2 id=${`${this.kind || "axis-dialog"}-title`}>
                ${this.titleText}
              </h2>
              <div class="dialog-controls">
                ${this.controls}
                <button
                  type="button"
                  ?autofocus=${this.focusClose}
                  ?disabled=${this.disabled}
                  @click=${this.requestClose}
                >
                  Close
                </button>
              </div>
            </header>
            ${this.header}
          </div>
          <div class="dialog-content ${this.bodyClass}">${this.body}</div>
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
