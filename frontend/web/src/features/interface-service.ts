/**
 * Calls a device service from its interface dialog: keeps what is typed in its
 * forms, sends one call at a time, shows what each of them led to, and follows
 * what happens in the service while its Activity is open.
 */
import { restoreFocus } from "../components/focus";
import { LatestRequest } from "../controllers/latest-request";
import { changeService, readService } from "../data/devices";
import type { InterfaceContext, InterfacesState } from "./interface-state";
import {
  callArguments,
  isObject,
  type Draft,
  type JsonObject,
  type ServiceAction,
  type ServiceBlock,
  type ServiceCall,
  type ServiceDefinition,
  type ServiceGroup,
  type ServiceList,
  type ServiceQuestion,
} from "./service-forms";

/** The newest entries that are kept while the service is followed. */
export const SERVICE_LOG_LIMIT = 200;

/** An event of the service, or a call that somebody made to it. */
export type ServiceEntry = {
  /** Increases with each entry; identifies its rendered row. */
  sequence: number;
  received: number;
  value: JsonObject;
};

export type ServiceOutcome = { text: string; failed: boolean };

export type ServiceState = {
  /** The open group, or "" for none. */
  group: string;
  /** What was typed, by form and field. A field that is not here is unchanged. */
  drafts: Record<string, Draft>;
  /** What is asked before a change, and the form or button that asks it. */
  question: (ServiceQuestion & { id: string }) | null;
  /** The form or button whose call runs, or "". */
  pending: string;
  /** A change runs, so its dialog stays open. */
  writing: boolean;
  /** What each form, and the buttons of each list, led to. */
  outcomes: Record<string, ServiceOutcome>;
  /** The last answer to each form. */
  replies: Record<string, unknown>;
  /** The button in a list that worked last, since a form was sent. */
  chosen: string;
  /** What was saved in the group that was open last. */
  saved: string;
  following: "" | "connecting" | "live" | "error";
  followError: string;
  /** Oldest first, at most SERVICE_LOG_LIMIT entries. */
  log: ServiceEntry[];
};

export const EMPTY_SERVICE: ServiceState = {
  group: "",
  drafts: {},
  question: null,
  pending: "",
  writing: false,
  outcomes: {},
  replies: {},
  chosen: "",
  saved: "",
  following: "",
  followError: "",
  log: [],
};

const without = <T>(
  record: Record<string, T>,
  key: string,
): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([name]) => name !== key));

type Call = ServiceCall & {
  /** The form or button that sends it. */
  id: string;
  /** The form, or the list of the button, that shows what it led to. */
  place: string;
  /** It is a button in a list, and not a form. */
  button?: boolean;
  changes: boolean;
  rereads?: boolean;
  /** The form has settings, so it is done when they are saved. */
  saves?: boolean;
  done: (reply: unknown) => string;
};

export class ServiceController {
  private readonly calls = new LatestRequest();
  private sequence = 0;
  /** The device that is followed, or "". */
  private followed = "";

  constructor(private readonly context: InterfaceContext) {}

  private get state(): ServiceState {
    return this.context.state.service;
  }

  private set(patch: Partial<ServiceState>): void {
    this.context.update({ service: { ...this.state, ...patch } });
  }

  /** Forget everything; returns the state that resets it. */
  discard(): Partial<InterfacesState> {
    this.calls.cancel();
    this.unfollow();
    return { service: EMPTY_SERVICE };
  }

  /** What the device had when the service was read last. */
  data(serial: string, service: string): JsonObject {
    const value = this.context.views
      .data(serial)
      .interfaceResults?.get(service);
    return isObject(value) ? value : {};
  }

  open(serial: string, group: ServiceGroup): void {
    this.context.update(this.discard());
    this.set({ group: group.id });
    if (group.follow) this.follow(serial);
  }

  close = (): void => {
    const { group } = this.state;
    this.context.update(this.discard());
    this.focus("interface-details", "data-service-group", group);
  };

  /** Keep what is typed. A question about what it was before goes away. */
  type(block: string, path: string, text: string): void {
    this.set({
      drafts: {
        ...this.state.drafts,
        [block]: { ...this.state.drafts[block], [path]: text },
      },
      outcomes: without(this.state.outcomes, block),
      question: null,
    });
  }

  /** Send a form, or show what has to be answered first. */
  submit = async (
    serial: string,
    definition: ServiceDefinition,
    block: ServiceBlock,
    confirmed = false,
  ): Promise<void> => {
    let sent: JsonObject;
    try {
      sent = callArguments(
        definition,
        block,
        this.data(serial, definition.name),
        this.state.drafts[block.id] ?? {},
      );
    } catch (error) {
      this.settle(block.id, (error as Error).message, true);
      return;
    }
    const question = block.question?.(sent, this.data(serial, definition.name));
    if (question && !confirmed) {
      this.set({ question: { ...question, id: block.id } });
      return;
    }
    await this.send(serial, definition.name, {
      ...(block.call?.(sent) ?? { method: block.method, arguments: sent }),
      id: block.id,
      place: block.id,
      changes: block.changes,
      rereads: block.rereads,
      saves: Boolean(block.settings && block.rereads),
      done: block.done ?? (() => (block.changes ? "Done." : "")),
    });
  };

  /** Make the change of a button in a list, or show what to answer first. */
  act = async (
    serial: string,
    service: string,
    list: ServiceList,
    action: ServiceAction,
    confirmed = false,
  ): Promise<void> => {
    if (action.question && !confirmed) {
      this.set({ question: { ...action.question, id: action.id } });
      return;
    }
    await this.send(serial, service, {
      id: action.id,
      place: list.id,
      button: true,
      method: action.method,
      arguments: action.arguments,
      changes: true,
      rereads: action.rereads,
      done: () => action.done,
    });
  };

  cancelQuestion = (): void => this.set({ question: null });

  private settle(place: string, text: string, failed: boolean): void {
    this.set({
      outcomes: { ...this.state.outcomes, [place]: { text, failed } },
      question: null,
    });
  }

  private async send(
    serial: string,
    service: string,
    call: Call,
  ): Promise<void> {
    if (this.state.pending) return;
    const current = this.calls.start();
    this.set({
      pending: call.id,
      writing: call.changes,
      question: null,
      // Only the last call says what it led to. What an earlier one said about
      // a door or a reader may not be true any more.
      outcomes: {},
      // The last answer is not about this attempt, nor what was chosen in it.
      replies: without(this.state.replies, call.id),
      ...(call.button ? {} : { chosen: "" }),
    });
    let reply: unknown;
    let failure: Error | undefined;
    try {
      reply = await (call.changes ? changeService : readService)(
        this.context.connection,
        serial,
        service,
        call.method,
        call.arguments,
      );
    } catch (error) {
      failure = error as Error;
    }
    if (!current()) return;
    if (failure) this.settle(call.place, failure.message, true);
    else if (call.saves) {
      this.close();
      this.set({ saved: call.done(reply) });
    } else {
      this.settle(call.place, call.done(reply), false);
      this.set(
        call.button
          ? { chosen: call.id }
          : { replies: { ...this.state.replies, [call.id]: reply } },
      );
    }
    if (call.rereads) {
      // After a failure too: a lost answer does not tell what the device has.
      this.context.views.invalidateResult(serial, service);
      await this.context.read(serial, service);
    }
    if (!current()) return;
    this.set({ pending: "", writing: false });
    this.focus("service-group", "data-confirms", call.id, true);
  }

  /** Give focus back to a button, or to its dialog when the button is gone. */
  private focus(
    dialog: "service-group" | "interface-details",
    attribute: string,
    value: string,
    onlyIfLost = false,
  ): void {
    restoreFocus(
      this.context.host.updateComplete(),
      () => this.context.host.root(),
      {
        selector: `axis-dialog.${dialog} [${attribute}]`,
        attribute,
        value,
        fallback: `axis-dialog.${dialog} axis-button`,
      },
      { onlyIfLost },
    );
  }

  private follow(serial: string): void {
    this.followed = serial;
    this.set({ following: "connecting", followError: "" });
    this.context.connection.startEvents(
      serial,
      {
        onReady: () => this.set({ following: "live" }),
        onEvent: (event) => {
          if (isObject(event)) this.add(event);
        },
        onError: (message) => {
          this.followed = "";
          this.set({ following: "error", followError: message });
        },
      },
      "intercom",
    );
  }

  /** Follow again after a failure, keeping what has been seen. */
  retry = (serial: string): void => this.follow(serial);

  /** Follow again when the server is back. */
  connectionChanged(connected: boolean): void {
    if (this.followed && connected) this.follow(this.followed);
    else if (this.followed) this.set({ following: "connecting" });
  }

  private unfollow(): void {
    if (!this.followed) return;
    this.followed = "";
    this.context.connection.stopEvents();
  }

  private add(value: JsonObject): void {
    const received =
      typeof value.received_at === "number" ? value.received_at : Date.now();
    this.set({
      log: [
        ...this.state.log.slice(1 - SERVICE_LOG_LIMIT),
        { sequence: this.sequence++, received, value },
      ],
    });
  }
}
