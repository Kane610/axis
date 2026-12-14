type Root = Pick<ParentNode, "querySelector" | "querySelectorAll">;

/** The element to focus after a dialog or editor closes. */
export type FocusTarget = {
  /** Candidate elements, such as the buttons of a list. */
  selector: string;
  /** The attribute that identifies the element that opened what closed. */
  attribute: string;
  /** The identifying value; nothing matches when it is null or undefined. */
  value: string | null | undefined;
  /** Focused instead when no candidate matches. */
  fallback?: string;
};

/**
 * After the next render, return focus to the element that opened a closed
 * dialog or editor, or to a fallback when that element is gone.
 */
export function restoreFocus(
  updated: Promise<unknown>,
  root: () => Root,
  target: FocusTarget,
): void {
  void updated.then(() => {
    const scope = root();
    const match = Array.from(
      scope.querySelectorAll<HTMLElement>(target.selector),
    ).find(
      (element) => element.getAttribute(target.attribute) === target.value,
    );
    (
      match ??
      (target.fallback
        ? scope.querySelector<HTMLElement>(target.fallback)
        : null)
    )?.focus();
  });
}
