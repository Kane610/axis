/**
 * The live events panel and the event log dialog as elements of their own.
 *
 * Events can arrive 50 times a second. The elements subscribe to the events
 * controller, so each batch of new events redraws only them, not the whole
 * application. They render into the application's root (no shadow root of
 * their own), so its styles and focus targets still apply.
 */
import { LitElement, type PropertyValues } from "lit";
import type { EventsController } from "./events";
import type { EventsView } from "./events-view";

abstract class EventsElement extends LitElement {
  static properties = {
    events: { attribute: false },
    view: { attribute: false },
    connected: { attribute: false },
  };

  events!: EventsController;
  view!: EventsView;
  /** Redraws the element when the server connection changes. */
  connected = false;
  private unsubscribe: (() => void) | null = null;

  protected createRenderRoot(): HTMLElement {
    return this;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "contents";
    this.subscribe();
  }

  disconnectedCallback(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;
    super.disconnectedCallback();
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("events")) this.subscribe();
  }

  private subscribe(): void {
    this.unsubscribe?.();
    this.unsubscribe =
      this.isConnected && this.events
        ? this.events.subscribe(() => this.requestUpdate())
        : null;
  }
}

export class AxisEventsPanel extends EventsElement {
  protected render() {
    return this.view.renderEvents();
  }
}

export class AxisEventLog extends EventsElement {
  static properties = {
    ...EventsElement.properties,
    active: { attribute: false },
  };

  /** The log may open: the Events view is showing, not device settings. */
  active = false;

  protected render() {
    return this.view.renderEventLog();
  }

  // The log renders after the application, so it opens its own dialog.
  protected updated(): void {
    this.querySelector<HTMLElementTagNameMap["axis-dialog"]>(
      "axis-dialog.event-log",
    )?.syncOpen(this.active && this.events.selection !== null);
  }
}

customElements.define("axis-events-panel", AxisEventsPanel);
customElements.define("axis-event-log", AxisEventLog);

declare global {
  interface HTMLElementTagNameMap {
    "axis-events-panel": AxisEventsPanel;
    "axis-event-log": AxisEventLog;
  }
}
