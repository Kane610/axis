/**
 * Enter in a field presses its form's submit button, when that is enabled. The
 * browser does this only for a native button; it does not see an axis-button
 * as the one that submits. Listen with it on the form: `@keydown=${submitOnEnter}`.
 */
export function submitOnEnter(event: KeyboardEvent): void {
  const { target, currentTarget: form } = event;
  if (
    event.key !== "Enter" ||
    event.isComposing ||
    !(target instanceof HTMLInputElement) ||
    ["checkbox", "radio"].includes(target.type) ||
    !(form instanceof HTMLFormElement)
  )
    return;
  event.preventDefault();
  if (form.querySelector('axis-button[type="submit"]:not([disabled])'))
    form.requestSubmit();
}
