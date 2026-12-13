import type { AxisConnection } from "../data/connection";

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
    this.active = true;
    this.changed();
    this.connection.startEvents(
      this.serial,
      (event) => {
        this.events = [...this.events.slice(-999), event];
        this.groups.add(eventGroup(event));
        this.received = true;
        this.changed();
      },
      () => {
        this.state = "live";
        this.changed();
      },
      (message) => {
        this.active = false;
        this.state = "error";
        this.error = message;
        this.changed();
      },
      () => {
        this.state = "connecting";
        this.received = false;
        this.changed();
      },
    );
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
