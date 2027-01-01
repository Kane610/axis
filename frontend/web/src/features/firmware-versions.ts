/** Order and group firmware versions such as 11.11.245 or 10.12.363.1. */

/** A version's numeric parts, or null when it is not dotted whole numbers. */
function parts(version: string): bigint[] | null {
  return /^\d+(\.\d+)*$/.test(version) ? version.split(".").map(BigInt) : null;
}

/**
 * Sort firmware versions newest first. Versions that are not dotted whole
 * numbers cannot be ordered and come last, by name.
 */
export function newerFirst(a: string, b: string): number {
  const left = parts(a);
  const right = parts(b);
  if (!left || !right)
    return left
      ? -1
      : right
        ? 1
        : a.localeCompare(b, undefined, { numeric: true });
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (right[i] ?? 0n) - (left[i] ?? 0n);
    if (difference) return difference > 0n ? 1 : -1;
  }
  return 0;
}

/** The release track a version belongs to: its major and minor number. */
export function releaseTrack(version: string): string {
  return version.split(".").slice(0, 2).join(".");
}
