import { html, nothing, type TemplateResult } from "lit";
import "./axis-button";

/**
 * The frame of an inline confirmation. It takes focus when it appears, so a
 * keyboard or screen-reader user lands on the question, and gives focus back
 * to the button that asked for it when it goes away. Escape answers Cancel
 * before it can close the dialog. Render it with `confirmation()`.
 */
export class AxisConfirmation extends HTMLElement {
  /** The `data-confirms` value of the button that asks for this. */
  confirms = "";
  private root: Document | ShadowRoot | null = null;

  connectedCallback(): void {
    this.root = this.getRootNode() as Document | ShadowRoot;
    this.addEventListener("keydown", this.cancelOnEscape);
    this.focus();
  }

  disconnectedCallback(): void {
    this.removeEventListener("keydown", this.cancelOnEscape);
    const { root, confirms } = this;
    // The button is shown or enabled again by the update that removes this.
    requestAnimationFrame(() => {
      if (!root || root.activeElement) return;
      root
        .querySelector<HTMLElement>(`[data-confirms="${CSS.escape(confirms)}"]`)
        ?.focus();
    });
  }

  private readonly cancelOnEscape = (event: KeyboardEvent): void => {
    const cancel = this.querySelector<HTMLElement>("[data-cancel]");
    if (event.key !== "Escape" || !cancel || cancel.hasAttribute("disabled"))
      return;
    event.preventDefault();
    event.stopPropagation();
    cancel.click();
  };
}

customElements.define("axis-confirmation", AxisConfirmation);

declare global {
  interface HTMLElementTagNameMap {
    "axis-confirmation": AxisConfirmation;
  }
}

export type Confirmation = {
  /**
   * Matches `data-confirms` on the button that asks. It is an explicit pair
   * because that button is disabled while the question shows, and loses focus
   * before this appears.
   */
  id: string;
  /** What is about to happen, ending with a question mark. */
  question: string;
  /**
   * Consequences, findings, or a choice that belongs to the question. A screen
   * reader reads them after the question, when it takes focus.
   */
  details?: TemplateResult | typeof nothing;
  /** The button that goes ahead, such as "Confirm restart". */
  confirm: string;
  /** Destructive actions use "danger", like the button that opened this. */
  variant?: "brand" | "danger";
  /** The button that goes back; "Cancel" unless it returns to a named step. */
  cancel?: string;
  busy?: boolean;
  disabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Ask before an action, in the card or dialog that started it. */
export function confirmation(options: Confirmation) {
  const details = options.details ?? nothing;
  // The id may be a name, and a space would make it two ids.
  const detailsId = `${options.id.replaceAll(/\W+/g, "-")}-details`;
  return html`<axis-confirmation
    class="group"
    role="group"
    tabindex="-1"
    aria-label=${options.question}
    aria-describedby=${details === nothing ? nothing : detailsId}
    .confirms=${options.id}
  >
    <p>${options.question}</p>
    ${details === nothing ? nothing : html`<div class="stack" id=${detailsId}>${details}</div>`}
    <div class="actions">
      <axis-button
        variant=${options.variant ?? "brand"}
        .busy=${options.busy ?? false}
        ?disabled=${options.disabled || options.busy}
        @click=${options.onConfirm}
        >${options.confirm}</axis-button
      >
      <axis-button
        data-cancel
        ?disabled=${options.busy}
        @click=${options.onCancel}
        >${options.cancel ?? "Cancel"}</axis-button
      >
    </div>
  </axis-confirmation>`;
}
