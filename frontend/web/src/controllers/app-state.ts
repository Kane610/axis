import type { ConnectionStatus } from "../data/connection";
import type { StatusView } from "./device-views";
import { observeFields } from "./observe-fields";

/** Which kind of device read the open device view is waiting for. */
export type ViewLoading = "view" | "interface" | null;

/**
 * The shell state that features read and change: the connection, the selected
 * device and view, the shared device-view loading flag, and the shell error.
 *
 * Setting a field to a new value re-renders the application, as Lit reactive
 * properties do, so features change it directly instead of through callbacks.
 */
export class AppState {
  /** The connection to the local server, or why there is none. */
  status: ConnectionStatus | "link-required" = "connecting";
  /** The serial of the device whose dialog is open, or "" for none. */
  selected = "";
  /** The device view shown when Applications and Events are closed. */
  deviceView: StatusView = "Health";
  loading: ViewLoading = null;
  /** An error shown above the open view, or "" for none. */
  error = "";

  constructor(changed: () => void) {
    observeFields(
      this,
      ["status", "selected", "deviceView", "loading", "error"],
      changed,
    );
  }
}
