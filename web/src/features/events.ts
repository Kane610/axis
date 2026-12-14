import type { AxisConnection, EventTransport } from "../data/connection";

export function eventGroup(event: unknown): string {
  if (event && typeof event === "object" && !Array.isArray(event)) {
    if (
      "topic_base" in event &&
      typeof event.topic_base === "string" &&
      event.topic_base &&
      event.topic_base !== "unknown"
    )
      return event.topic_base;
    if ("topic" in event && typeof event.topic === "string" && event.topic)
      return event.topic;
  }
  return "Unknown topic";
}

/** Owns the active device's transient live event history. */
export class EventsController {
  open = false;
  serial = "";
  state: "connecting" | "live" | "error" = "connecting";
  error = "";
  events: unknown[] = [];
  groups = new Set<string>();
  selection: { topic: string | null } | null = null;
  received = false;
  transport: EventTransport | null = null;
  /** True after WebSocket failed and the stream fell back to RTSP. */
  fellBack = false;
  dropped = 0;
  private active = false;

  constructor(
    private readonly connection: AxisConnection,
    private readonly changed: () => void,
  ) {}

  show(serial: string): void {
    if (this.open && this.serial === serial) {
      if (!this.active) this.start();
      return;
    }
    this.close();
    this.open = true;
    this.serial = serial;
    this.start();
  }

  start(): void {
    if (!this.open) return;
    this.state = "connecting";
    this.error = "";
    this.received = false;
    this.transport = null;
    this.fellBack = false;
    this.dropped = 0;
    this.active = true;
    this.changed();
    this.connection.startEvents(this.serial, {
      onEvent: (event) => {
        this.events = [...this.events.slice(-999), event];
        this.groups.add(eventGroup(event));
        this.received = true;
        this.changed();
      },
      onReady: () => {
        this.state = "live";
        this.changed();
      },
      onError: (message) => {
        this.active = false;
        this.state = "error";
        this.error = message;
        this.changed();
      },
      onReconnecting: () => {
        this.state = "connecting";
        this.received = false;
        this.fellBack = true;
        this.changed();
      },
      onTransport: (transport) => {
        this.transport = transport;
        this.changed();
      },
      onDropped: (count) => {
        this.dropped = count;
        this.changed();
      },
    });
  }

  /** Explain how many events the server discarded, or "" when none were. */
  droppedMessage(): string {
    if (!this.dropped) return "";
    const count = this.dropped.toLocaleString("en-US");
    const subject = this.dropped === 1 ? "event was" : "events were";
    return `${count} ${subject} dropped because events arrived faster than they could be shown.`;
  }

  /** Describe the connection, including which transport delivers events. */
  status(): string {
    if (this.state === "error") return this.error;
    const via =
      this.transport === "websocket"
        ? " via WebSocket"
        : this.transport === "rtsp"
          ? this.fellBack
            ? " via RTSP (WebSocket failed)"
            : " via RTSP"
          : "";
    return this.state === "connecting"
      ? `Connecting to event stream${via}…`
      : `Live events${via} (latest 1,000)`;
  }

  select(topic: string | null): void {
    this.selection = { topic };
    this.changed();
  }

  closeSelection(): void {
    this.selection = null;
    this.changed();
  }

  suspend(): void {
    this.connection.stopEvents();
    this.active = false;
    this.received = false;
    if (this.open) {
      this.state = "connecting";
      this.changed();
    }
  }

  close(): void {
    const wasOpen = this.open;
    this.connection.stopEvents();
    this.open = false;
    this.active = false;
    this.serial = "";
    this.events = [];
    this.groups.clear();
    this.selection = null;
    this.error = "";
    this.received = false;
    if (wasOpen) this.changed();
  }
}
