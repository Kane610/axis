import { expect, test, vi } from "vitest";
import { restoreFocus } from "../src/components/focus";

function element(value: string | null) {
  return { getAttribute: () => value, focus: vi.fn() };
}

function root(items: ReturnType<typeof element>[], fallback = element(null)) {
  return {
    querySelectorAll: vi.fn(() => items),
    querySelector: vi.fn(() => fallback),
  } as unknown as ParentNode & { querySelector: ReturnType<typeof vi.fn> };
}

const target = { selector: "[data-id]", attribute: "data-id" };

test("focuses the matching element after the render", async () => {
  const items = [element("a"), element("b")];
  const updated = Promise.resolve(true);
  restoreFocus(updated, () => root(items), { ...target, value: "b" });
  expect(items[1].focus).not.toHaveBeenCalled();
  await updated;
  expect(items[0].focus).not.toHaveBeenCalled();
  expect(items[1].focus).toHaveBeenCalledOnce();
});

test("uses the fallback only when nothing matches", async () => {
  const fallback = element(null);
  const scope = root([element("a")], fallback);
  const updated = Promise.resolve(true);
  restoreFocus(updated, () => scope, {
    ...target,
    value: null,
    fallback: ".fallback",
  });
  await updated;
  expect(scope.querySelector).toHaveBeenCalledWith(".fallback");
  expect(fallback.focus).toHaveBeenCalledOnce();

  const without = root([element("a")]);
  restoreFocus(updated, () => without, { ...target, value: undefined });
  await updated;
  await Promise.resolve();
  expect(without.querySelector).not.toHaveBeenCalled();
});

test("after work that takes time, focus stays with what the reader chose", async () => {
  for (const [chosen, calls] of [
    [{}, 0],
    [null, 1],
  ] as const) {
    const focus = vi.fn();
    const scope = {
      querySelector: (selector: string) =>
        selector === ":focus-within" ? chosen : { focus },
    } as unknown as ParentNode;
    const updated = Promise.resolve();
    restoreFocus(updated, () => scope, ".edit", { onlyIfLost: true });
    await updated;
    expect(focus).toHaveBeenCalledTimes(calls);
  }
});

test("a selector string focuses the element that is there once", async () => {
  const focus = vi.fn();
  const querySelector = vi.fn(() => ({ focus }));
  restoreFocus(
    Promise.resolve(),
    () => ({ querySelector }) as unknown as ParentNode,
    ".license-trigger",
  );
  await vi.waitFor(() => expect(focus).toHaveBeenCalledOnce());
  expect(querySelector).toHaveBeenCalledWith(".license-trigger");
});
