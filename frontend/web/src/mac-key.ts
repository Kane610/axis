/** Compare MAC addresses written with or without separators and in any case. */

/** The 12 lowercase hex digits of a MAC address, or undefined if it is not one. */
export function macKey(value: string | undefined): string | undefined {
  const key = value
    ?.trim()
    .toLowerCase()
    .replace(/\*+$/, "")
    .replace(/[:-]/g, "");
  return key && /^[0-9a-f]{12}$/.test(key) ? key : undefined;
}
