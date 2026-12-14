import type { ConnectionStatus } from "../data/connection";
import type { StatusView } from "./device-views";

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
  #status: ConnectionStatus | "link-required" = "connecting";
  #selected = "";
  #deviceView: StatusView = "Health";
  #loading: ViewLoading = null;
  #error = "";

  constructor(private readonly changed: () => void) {}

  /** The connection to the local server, or why there is none. */
  get status(): ConnectionStatus | "link-required" {
    return this.#status;
  }
  set status(value: ConnectionStatus | "link-required") {
    if (value === this.#status) return;
    this.#status = value;
    this.changed();
  }

  /** The serial of the device whose dialog is open, or "" for none. */
  get selected(): string {
    return this.#selected;
  }
  set selected(value: string) {
    if (value === this.#selected) return;
    this.#selected = value;
    this.changed();
  }

  /** The device view shown when Applications and Events are closed. */
  get deviceView(): StatusView {
    return this.#deviceView;
  }
  set deviceView(value: StatusView) {
    if (value === this.#deviceView) return;
    this.#deviceView = value;
    this.changed();
  }

  get loading(): ViewLoading {
    return this.#loading;
  }
  set loading(value: ViewLoading) {
    if (value === this.#loading) return;
    this.#loading = value;
    this.changed();
  }

  /** An error shown above the open view, or "" for none. */
  get error(): string {
    return this.#error;
  }
  set error(value: string) {
    if (value === this.#error) return;
    this.#error = value;
    this.changed();
  }
}
