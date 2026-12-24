/** A select for choices that can change while it is on the page. */
import { html } from "lit";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";

export type SelectorOption = { value: string; label: string };

/**
 * A select that always shows `value`, also after the reader picked something
 * that could not be done, or when options were added before the chosen one.
 * Without a value it shows the placeholder, which cannot be picked.
 */
export function selector(props: {
  /** What is chosen, such as "Firmware for Front door". */
  label: string;
  value: string;
  placeholder: string;
  options: SelectorOption[];
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const { value, placeholder } = props;
  const empty = { value: "", label: placeholder };
  return html`<select
    aria-label=${props.label}
    ?disabled=${props.disabled}
    @change=${(event: Event) => props.onChange((event.target as HTMLSelectElement).value)}
  >
    ${repeat(
      value ? props.options : [empty, ...props.options],
      (option) => option.value,
      (option) =>
        html`<option
          value=${option.value}
          ?disabled=${option === empty}
          ?hidden=${option === empty}
          .selected=${live(option.value === value)}
        >
          ${option.label}
        </option>`,
    )}
  </select>`;
}
