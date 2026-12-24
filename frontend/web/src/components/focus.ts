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
 * dialog or editor, or to a fallback when that element is gone. A string is
 * the selector of an element that is there once, such as a view's button.
 */
export function restoreFocus(
  updated: Promise<unknown>,
  root: () => Root,
  target: FocusTarget | string,
): void {
  void updated.then(() => {
    const scope = root();
    if (typeof target === "string") {
      scope.querySelector<HTMLElement>(target)?.focus();
      return;
    }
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
