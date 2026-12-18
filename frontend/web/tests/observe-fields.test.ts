import { expect, test, vi } from "vitest";
import { observeFields } from "../src/controllers/observe-fields";

test("observed fields re-render only when their value changes", () => {
  const changed = vi.fn();
  const owner = { open: false, name: "", untouched: 0 };
  observeFields(owner, ["open", "name"], changed);

  owner.open = false;
  expect(changed).not.toHaveBeenCalled();
  owner.open = true;
  owner.name = "Camera";
  owner.untouched = 1;
  expect(changed).toHaveBeenCalledTimes(2);
  expect(owner).toEqual({ open: true, name: "Camera", untouched: 1 });
});
