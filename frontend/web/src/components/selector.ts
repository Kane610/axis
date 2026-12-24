/** A select, which always shows what the app has chosen. */
import { html, nothing } from "lit";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";

export type SelectorOption<T extends string = string> = {
  value: T;
  label: string;
  disabled?: boolean;
};

/**
 * A select that shows `value` whatever the reader did before: also after a
 * choice that could not be made, or when the options changed. A native select
 * keeps what was picked in it, so it can show something else than the app has.
 */
export function selector<T extends string>(props: {
  /** Its name where no `label` stands around it, as in a row. */
  label?: string;
  value: T;
  options: SelectorOption<T>[];
  /** Shown when the value is none of the options, instead of the value. */
  placeholder?: string;
  disabled?: boolean;
  onChange: (value: T) => void;
}) {
  const { value, options } = props;
  // What is not an option can be seen, but not picked.
  const other = { value, label: props.placeholder ?? value, disabled: true };
  const listed = options.some((option) => option.value === value);
  return html`<select
    aria-label=${props.label ?? nothing}
    ?disabled=${props.disabled}
    @change=${(event: Event) => props.onChange((event.target as HTMLSelectElement).value as T)}
  >
    ${repeat(
      listed ? options : [other, ...options],
      (option) => option.value,
      (option) =>
        html`<option
          value=${option.value}
          ?disabled=${option.disabled}
          ?hidden=${option === other}
          .selected=${live(option.value === value)}
        >
          ${option.label}
        </option>`,
    )}
  </select>`;
}

/** Options that are named by their value. */
export function plainOptions<T extends string>(
  values: readonly T[],
): SelectorOption<T>[] {
  return values.map((value) => ({ value, label: value }));
}
