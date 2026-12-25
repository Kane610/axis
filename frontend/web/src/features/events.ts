import { observeFields } from "../controllers/observe-fields";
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

/** The newest events kept in memory while the Events view is open. */
export const EVENT_HISTORY_LIMIT = 1000;

/** How the library treats an event's topic, as the server reports it. */
export type LibrarySupport = "supported" | "unsupported" | "filtered" | "";

/** A received event, with what the views need computed once on arrival. */
export type LiveEvent = {
  /** Increases with each event in a session; identifies its rendered row. */
  sequence: number;
  group: string;
  /** Identifies the event's source within its group. */
  source: string;
  /** Readable source name, such as "Port 1". */
  sourceLabel: string;
  /** The event's full topic, which can differ from its group's topic base. */
  topic: string;
  /** Milliseconds since the epoch when the server received the event. */
  received: number;
  /** The event's state or value, or "" when it is hidden or absent. */
  state: string;
  operation: string;
  support: LibrarySupport;
  /** The library's reading, such as "Active (from value)", or "". */
  reading: string;
  text: string;
  event: unknown;
};

/** The latest event from one source and how many it has sent. */
export type SourceSummary = {
  latest: LiveEvent;
  count: number;
};

function field(event: unknown, name: string): unknown {
  return event && typeof event === "object" && !Array.isArray(event)
    ? (event as Record<string, unknown>)[name]
    : undefined;
}

function text(value: unknown): string {
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : "";
}

function capitalize(value: string): string {
  return value.charAt(0).toLocaleUpperCase() + value.slice(1);
}

/** Name an event's source from its source type and index. */
export function eventSourceLabel(event: unknown): string {
  const source = text(field(event, "source"));
  const id = text(field(event, "id"));
  if (id) return `${source ? capitalize(source) : "Source"} ${id}`;
  return source ? capitalize(source) : "No source";
}

/** Describe the library's reading of an event for library developers. */
export function libraryReading(event: unknown): {
  support: LibrarySupport;
  reading: string;
} {
  const library = field(event, "library");
  const support = field(library, "support");
  if (support === "unsupported")
    return { support, reading: "Not supported by the library" };
  if (support === "filtered")
    return { support, reading: "Filtered by the library" };
  if (support !== "supported") return { support: "", reading: "" };
  const active = field(library, "active");
  if (typeof active !== "boolean")
    return { support, reading: "Library reading hidden" };
  const rule =
    field(library, "rule") === "topic" ? "topic mapping" : "from value";
  return {
    support,
    reading: `Library: ${active ? "active" : "inactive"} (${rule})`,
  };
}

/** Explain what the library does with a topic's events. */
export function supportDescription(support: LibrarySupport): string {
  switch (support) {
    case "supported":
      return "Supported: the library passes these events to subscribers whose topic filters match, such as the Home Assistant integration.";
    case "unsupported":
      return "Not supported: the library does not recognise this topic and drops its events, so integrations never receive them.";
    case "filtered":
      return "Filtered: the library recognises this topic but drops its events on purpose.";
    default:
      return "";
  }
}

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

/** Format an arrival time as local hours, minutes, seconds and milliseconds. */
export function formatReceived(received: number): string {
  const time = new Date(received);
  return `${pad(time.getHours())}:${pad(time.getMinutes())}:${pad(time.getSeconds())}.${pad(time.getMilliseconds(), 3)}`;
}

type Schedule = (callback: () => void) => void;

const nextFrame: Schedule = (callback) =>
  typeof requestAnimationFrame === "function"
    ? requestAnimationFrame(() => callback())
    : setTimeout(callback, 16);

/**
 * Owns the active device's transient live event history.
 *
 * Every shown field is observed. The history fields change with each event,
 * which can arrive faster than the screen refreshes, so they render once a
 * frame; the connection and selection fields render at once.
 */
export class EventsController {
  open = false;
  serial = "";
  state: "connecting" | "live" | "error" = "connecting";
  error = "";
  /** Oldest first, at most EVENT_HISTORY_LIMIT entries. */
  entries: LiveEvent[] = [];
  groups = new Set<string>();
  /** Per group, the latest event and count of each source, in arrival order. */
  sources = new Map<string, Map<string, SourceSummary>>();
  selection: { topic: string | null; source: string | null } | null = null;
  received = false;
  transport: EventTransport | null = null;
  /** True after WebSocket failed and the stream fell back to RTSP. */
  fellBack = false;
  dropped = 0;
  private active = false;
  private sequence = 0;
  private frameRequested = false;

  constructor(
    private readonly connection: AxisConnection,
    private readonly changed: () => void,
    private readonly schedule: Schedule = nextFrame,
  ) {
    observeFields(
      this,
      [
        "open",
        "serial",
        "state",
        "error",
        "selection",
        "transport",
        "fellBack",
        "dropped",
      ],
      changed,
    );
    observeFields(this, ["entries", "groups", "sources", "received"], () =>
      this.renderNextFrame(),
    );
  }

  /** The retained events, oldest first. */
  get events(): unknown[] {
    return this.entries.map((entry) => entry.event);
  }

  /** Retained entries in a topic group, or all of them, newest first. */
  newestFirst(group: string | null): LiveEvent[] {
    const result: LiveEvent[] = [];
    for (let index = this.entries.length - 1; index >= 0; index--) {
      const entry = this.entries[index];
      if (group === null || entry.group === group) result.push(entry);
    }
    return result;
  }

  /** A group's sources in arrival order, each with its latest event. */
  groupSources(group: string): [string, SourceSummary][] {
    return [...(this.sources.get(group) ?? [])];
  }

  /** Flag a group whose sources the library does not all deliver, or "". */
  groupStatus(group: string): string {
    const supports = new Set(
      [...(this.sources.get(group)?.values() ?? [])].map(
        (summary) => summary.latest.support,
      ),
    );
    if (supports.size === 1 && supports.has("unsupported"))
      return "Not supported by the library";
    if (supports.size === 1 && supports.has("filtered"))
      return "Filtered by the library";
    if (supports.has("unsupported") || supports.has("filtered"))
      return "Some sources are not delivered by the library";
    return "";
  }

  /** The selected source in the open topic, defaulting to its first source. */
  selectedSource(): [string, SourceSummary] | null {
    const { topic = null, source = null } = this.selection ?? {};
    const sources = topic === null ? undefined : this.sources.get(topic);
    if (!sources?.size) return null;
    const summary = source === null ? undefined : sources.get(source);
    if (source !== null && summary) return [source, summary];
    return sources.entries().next().value ?? null;
  }

  /** Retained events from one source of a group, newest first. */
  sourceHistory(group: string, source: string): LiveEvent[] {
    return this.newestFirst(group).filter((entry) => entry.source === source);
  }

  /**
   * What the view still has of a topic group, or of all of them, as a JSON
   * file: a list with one event on each line, oldest first. It holds the log,
   * and the latest event from each source, which outlives the log.
   */
  file(group: string | null): string {
    const sources =
      group === null
        ? [...this.sources.values()].flatMap((found) => [...found.values()])
        : this.groupSources(group).map(([, summary]) => summary);
    const events = new Set([
      ...sources.map(({ latest }) => latest),
      ...this.newestFirst(group),
    ]);
    const lines = [...events]
      .sort((one, other) => one.sequence - other.sequence)
      .map(({ event }) => JSON.stringify(event));
    return `[\n${lines.join(",\n")}\n]\n`;
  }

  private add(event: unknown): void {
    const group = eventGroup(event);
    const source = `${text(field(event, "topic"))}\u0000${text(field(event, "id"))}`;
    const received = field(event, "received_at");
    const entry: LiveEvent = {
      sequence: this.sequence++,
      group,
      source,
      sourceLabel: eventSourceLabel(event),
      topic: text(field(event, "topic")),
      received: typeof received === "number" ? received : Date.now(),
      state: text(field(event, "state")),
      operation: text(field(event, "operation")),
      ...libraryReading(event),
      text: JSON.stringify(event, null, 2),
      event,
    };
    const excess = this.entries.length + 1 - EVENT_HISTORY_LIMIT;
    this.entries = [
      ...(excess > 0 ? this.entries.slice(excess) : this.entries),
      entry,
    ];
    if (!this.groups.has(group)) this.groups = new Set(this.groups).add(group);
    const sources = new Map(this.sources.get(group));
    const count = sources.get(source)?.count ?? 0;
    sources.set(source, { latest: entry, count: count + 1 });
    this.sources = new Map(this.sources).set(group, sources);
    this.received = true;
  }

  /** Render the history at the next frame, however many events arrive first. */
  private renderNextFrame(): void {
    if (this.frameRequested) return;
    this.frameRequested = true;
    this.schedule(() => {
      this.frameRequested = false;
      this.changed();
    });
  }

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
    this.connection.startEvents(this.serial, {
      onEvent: (event) => this.add(event),
      onReady: () => {
        this.state = "live";
      },
      onError: (message) => {
        this.active = false;
        this.state = "error";
        this.error = message;
      },
      onReconnecting: () => {
        this.state = "connecting";
        this.received = false;
        this.fellBack = true;
      },
      onTransport: (transport) => {
        this.transport = transport;
      },
      onDropped: (count) => {
        this.dropped = count;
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
      : `Live events${via}`;
  }

  select(topic: string | null): void {
    this.selection = { topic, source: null };
  }

  selectSource(source: string): void {
    if (!this.selection) return;
    this.selection = { ...this.selection, source };
  }

  closeSelection(): void {
    this.selection = null;
  }

  /** Stop this view's stream, but not one that another view has started. */
  private stop(): void {
    if (this.active) this.connection.stopEvents();
    this.active = false;
    this.received = false;
  }

  suspend(): void {
    this.stop();
    if (this.open) this.state = "connecting";
  }

  close(): void {
    this.stop();
    this.open = false;
    this.serial = "";
    if (this.entries.length) this.entries = [];
    if (this.groups.size) this.groups = new Set();
    if (this.sources.size) this.sources = new Map();
    this.selection = null;
    this.error = "";
  }
}
