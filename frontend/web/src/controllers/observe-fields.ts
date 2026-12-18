/**
 * Turns plain controller fields into properties that re-render the page when
 * their value changes, as Lit's reactive state does for an element.
 */
export function observeFields<T extends object>(
  owner: T,
  keys: readonly (keyof T)[],
  changed: () => void,
): void {
  for (const key of keys) {
    let value = owner[key];
    Object.defineProperty(owner, key, {
      configurable: true,
      enumerable: true,
      get: () => value,
      set: (next: T[typeof key]) => {
        if (Object.is(value, next)) return;
        value = next;
        changed();
      },
    });
  }
}
