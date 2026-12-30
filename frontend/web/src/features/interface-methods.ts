/**
 * Calls the methods of an interface of the device library, such as the
 * intercom's. The server describes them from the library, so nothing here knows
 * an interface. Values are typed as text; the server reads them, and says what
 * is wrong with them.
 */
import { restoreFocus } from "../components/focus";
import { LatestRequest } from "../controllers/latest-request";
import { observeFields } from "../controllers/observe-fields";
import {
  callInterfaceMethod,
  describeInterfaceMethods,
  type InterfaceMethod,
  type MethodValue,
} from "../data/devices";
import type { InterfaceContext } from "./interface-state";

/** What the server shows instead of a password. */
const HIDDEN = "[redacted]";
/** The newest items kept while a method is followed. */
export const FOLLOWED_LIMIT = 200;

/** Something that a followed method told, and when it came. */
export type Followed = { sequence: number; received: number; item: unknown };

/** A value from a result as the text of its field, or "" when there is none. */
function fieldText(kind: MethodValue["kind"], value: unknown): string {
  if (value === undefined || value === null) return "";
  if (kind === "texts" && Array.isArray(value)) return value.join(", ");
  return kind === "json" ? JSON.stringify(value, null, 2) : String(value);
}

/**
 * What a device has now, as texts for the values of the method that changes it.
 * An argument beside the object that was read is left out, as nothing tells it.
 */
export function currentTexts(
  method: InterfaceMethod,
  result: unknown,
): Record<string, string> {
  const texts: Record<string, string> = {};
  for (const { name, kind } of method.values) {
    // The first part names the argument, which is what the result is.
    const [, ...parts] = name.split(".");
    if (!parts.length && !Array.isArray(result)) continue;
    const value = parts.reduce<unknown>(
      (place, part) =>
        place && typeof place === "object"
          ? (place as Record<string, unknown>)[part]
          : undefined,
      result,
    );
    texts[name] = fieldText(kind, value);
  }
  return texts;
}

export class InterfaceMethodsController {
  /** The methods of each interface that was opened, as the server describes them. */
  known: Record<string, InterfaceMethod[]> = {};
  search = "";
  /** The method whose dialog is open. */
  method: InterfaceMethod | null = null;
  /** What was typed, by the name of the value. */
  typed: Record<string, string> = {};
  /** What the device has now, for a method that changes it; null until it is read. */
  current: Record<string, string> | null = null;
  /** The things that the device has by their ID, when the method changes one. */
  several: Record<string, unknown> = {};
  /** The ID of the one that is changed, or "" for a new one. */
  chosen = "";
  reading = false;
  readError = "";
  confirming = false;
  running = false;
  error = "";
  /** What the method returned, wrapped so that nothing is an answer too. */
  reply: { value: unknown } | null = null;
  following: "" | "connecting" | "live" = "";
  followed: Followed[] = [];
  private sequence = 0;
  private readonly request = new LatestRequest();
  private readonly currentRequest = new LatestRequest();

  constructor(private readonly context: InterfaceContext) {
    observeFields(
      this,
      [
        "known",
        "search",
        "method",
        "typed",
        "current",
        "several",
        "chosen",
        "reading",
        "readError",
        "confirming",
        "running",
        "error",
        "reply",
        "following",
        "followed",
      ],
      () => context.host.requestUpdate(),
    );
  }

  /** A change is on its way to the device, so its dialog stays open. */
  get writing(): boolean {
    return this.running && this.method?.kind === "change";
  }

  /** Learn the methods of an interface, which has none if they cannot be called. */
  async describe(name: string): Promise<void> {
    if (this.known[name]) return;
    try {
      const methods = await describeInterfaceMethods(
        this.context.connection,
        name,
      );
      this.known = { ...this.known, [name]: methods };
    } catch {
      // The interface itself still shows, and opening it again asks again.
    }
  }

  open = (serial: string, method: InterfaceMethod): void => {
    this.reset();
    this.method = method;
    if (method.current) void this.readCurrent(serial);
  };

  close = (): void => {
    if (this.writing) return;
    const name = this.method?.name;
    this.reset();
    restoreFocus(this.context.host.updateComplete(), this.context.host.root, {
      selector: "axis-button[data-interface-method]",
      attribute: "data-interface-method",
      value: name,
      fallback: "axis-dialog.interface-details axis-button",
    });
  };

  /** Close without moving focus, as when the interface's dialog closes. */
  reset(): void {
    this.request.cancel();
    this.currentRequest.cancel();
    this.stop();
    this.method = null;
    this.typed = {};
    this.current = null;
    this.several = {};
    this.chosen = "";
    this.reading = false;
    this.readError = "";
    this.confirming = false;
    this.running = false;
    this.error = "";
    this.reply = null;
    this.followed = [];
  }

  /** The device has a password that it does not show. */
  hidden(name: string): boolean {
    return this.current?.[name] === HIDDEN;
  }

  /** The text in a field: what was typed, or what the device has. */
  text(name: string): string {
    return (
      this.typed[name] ??
      (this.hidden(name) ? "" : (this.current?.[name] ?? ""))
    );
  }

  type(name: string, text: string): void {
    this.typed = { ...this.typed, [name]: text };
    this.confirming = false;
  }

  /** Start from one of the things that the device has, or from nothing. */
  choose = (id: string): void => {
    this.chosen = id;
    this.typed = {};
    this.confirming = false;
    this.showCurrent();
  };

  private showCurrent(): void {
    const { method, several, chosen } = this;
    this.current =
      method && Object.hasOwn(several, chosen)
        ? currentTexts(method, several[chosen])
        : null;
  }

  /** What is sent: only what differs from what the device has, and which one it is. */
  get values(): Record<string, string> {
    const { typed, method, chosen } = this;
    const which =
      method?.chosen_by && chosen ? { [method.chosen_by]: chosen } : {};
    const changed = Object.entries(typed).filter(
      ([name, text]) =>
        text !== (this.hidden(name) ? "" : (this.current?.[name] ?? "")),
    );
    return { ...which, ...Object.fromEntries(changed) };
  }

  /** Call the method, or ask first when it changes the device. */
  submit = (serial: string): void => {
    if (this.running || !this.method) return;
    this.error = "";
    this.reply = null;
    if (this.method.kind === "change") this.confirming = true;
    else if (this.method.kind === "follow") this.follow(serial);
    else void this.call(serial);
  };

  async call(serial: string): Promise<void> {
    const { method } = this;
    const name = this.context.state.selected;
    if (!method || !name || this.running) return;
    const current = this.request.start();
    const changes = method.kind === "change";
    this.confirming = false;
    this.running = true;
    try {
      const value = await callInterfaceMethod(
        this.context.connection,
        serial,
        { interface: name, method: method.name, values: this.values },
        changes,
      );
      if (current()) {
        this.reply = { value };
        if (method.current) this.typed = {};
      }
    } catch (error) {
      if (current()) this.error = (error as Error).message;
    } finally {
      if (current()) this.running = false;
    }
    if (!changes) return;
    // Also after a failure, since a lost answer says nothing about the device.
    void this.context.read(serial, name);
    if (current() && method.current) await this.readCurrent(serial);
  }

  async readCurrent(serial: string): Promise<void> {
    const { method } = this;
    const name = this.context.state.selected;
    if (!method?.current || !name) return;
    const current = this.currentRequest.start();
    this.reading = true;
    this.readError = "";
    try {
      const result = await callInterfaceMethod(
        this.context.connection,
        serial,
        { interface: name, method: method.current, values: {} },
        false,
      );
      if (!current()) return;
      if (method.chosen_by) {
        this.several = (result ?? {}) as Record<string, unknown>;
        this.showCurrent();
      } else this.current = currentTexts(method, result);
    } catch (error) {
      if (current()) this.readError = (error as Error).message;
    } finally {
      if (current()) this.reading = false;
    }
  }

  private follow(serial: string): void {
    const { method } = this;
    const name = this.context.state.selected;
    if (!method || !name) return;
    this.followed = [];
    this.following = "connecting";
    this.context.connection.startEvents(
      serial,
      {
        onReady: () => {
          this.following = "live";
        },
        onEvent: (item) => {
          this.followed = [
            { sequence: ++this.sequence, received: Date.now(), item },
            ...this.followed,
          ].slice(0, FOLLOWED_LIMIT);
        },
        onError: (message) => {
          this.following = "";
          this.error = message;
        },
      },
      { interface: name, method: method.name, values: this.values },
    );
  }

  stop = (): void => {
    if (this.following) this.context.connection.stopEvents();
    this.following = "";
  };

  /** The server is gone, and with it what it followed. */
  interrupted(): void {
    if (!this.following) return;
    this.following = "";
    this.error = "Connection lost. Follow again once reconnected.";
  }
}
