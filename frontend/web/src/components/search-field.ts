/** A field that narrows the list under it, and the rule for what it keeps. */
import { html } from "lit";

export function searchField(options: {
  /** Says what is searched, such as "Search APIs". */
  label: string;
  value: string;
  onSearch: (text: string) => void;
}) {
  return html`<label>
    ${options.label}
    <input
      type="search"
      .value=${options.value}
      @input=${(event: Event) =>
        options.onSearch((event.target as HTMLInputElement).value)}
    />
  </label>`;
}

/**
 * Whether one of an item's texts contains what was typed, whatever its case.
 * Texts that are missing do not match; an empty search keeps every item.
 */
export function matchesSearch(search: string, ...texts: unknown[]): boolean {
  const query = search.trim().toLocaleLowerCase();
  return (
    !query ||
    texts.some(
      (text) =>
        typeof text === "string" && text.toLocaleLowerCase().includes(query),
    )
  );
}
