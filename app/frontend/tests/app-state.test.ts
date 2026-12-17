import { expect, test, vi } from "vitest";
import { AppState } from "../src/controllers/app-state";

test("re-renders only when a shell field changes", () => {
  const changed = vi.fn();
  const state = new AppState(changed);
  expect(state).toMatchObject({
    status: "connecting",
    selected: "",
    deviceView: "Health",
    loading: null,
    error: "",
  });

  state.status = "connected";
  state.selected = "A";
  state.deviceView = "APIs";
  state.loading = "view";
  state.error = "Failed";
  expect(changed).toHaveBeenCalledTimes(5);

  state.status = "connected";
  state.selected = "A";
  state.deviceView = "APIs";
  state.loading = "view";
  state.error = "Failed";
  expect(changed).toHaveBeenCalledTimes(5);

  state.loading = null;
  state.error = "";
  expect(changed).toHaveBeenCalledTimes(7);
  expect(state).toMatchObject({ loading: null, error: "" });
});
