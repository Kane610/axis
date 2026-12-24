/** Messages about the view they are shown in, with one look per kind. */
import { html, nothing } from "lit";
import "./axis-button";

/**
 * One message, or nothing when there is no text. An error says what failed and
 * interrupts a screen reader. A warning says what to look out for, and a status
 * what goes on, such as "Reading interface…"; both wait until it is idle.
 */
export function message(kind: "status" | "warning" | "error", text: unknown) {
  if (!text) return nothing;
  return html`<p class=${kind} role=${kind === "error" ? "alert" : "status"}>
    ${text}
  </p>`;
}

/** A triangle before a text that says what to be careful about. */
export const warningMark = html`<svg
  class="warning-mark"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="M12 3 2 21h20zM12 10v5m0 3h.01"></path>
</svg>`;

/** A failed read and the button that repeats it. */
export function failedRead(options: {
  error: string | undefined;
  /** Names what is read again, such as "Retry APIs". */
  retry: string;
  disabled: boolean;
  onRetry: () => void;
}) {
  if (!options.error) return nothing;
  return html`${message("error", options.error)}
    <div class="actions">
      <axis-button ?disabled=${options.disabled} @click=${options.onRetry}
        >${options.retry}</axis-button
      >
    </div>`;
}
