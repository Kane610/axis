/** Render the live events panel and the event log dialog for the selected device. */
import { html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { sortByName } from "../components/axis-button-list";
import { restoreFocus } from "../components/focus";
import type { AppState } from "../controllers/app-state";
import {
  formatReceived,
  supportDescription,
  type EventsController,
  type LiveEvent,
} from "./events";
import { eventTopicLabel } from "./device-views-renderers";

type EventsViewHost = {
  /** Shell state: connection, selected device and view, loading, error. */
  readonly state: AppState;
  readonly eventContext: HTMLElement;
  updateComplete(): Promise<unknown>;
  root(): HTMLElement | DocumentFragment;
};

export class EventsView {
  constructor(
    private readonly events: EventsController,
    private readonly host: EventsViewHost,
  ) {}

  renderEvents() {
    return html`
      <section aria-label="Live events">
        <h2>Events</h2>
        <p role=${this.events.state === "error" ? "alert" : "status"}>
          ${this.events.status()}
        </p>
        ${
          this.events.state === "error"
            ? html`<axis-button
                data-event-retry
                ?disabled=${this.host.state.status !== "connected"}
                @click=${() => this.events.start()}
                >Retry</axis-button
              >`
            : nothing
        }
        ${
          this.events.dropped
            ? html`<p class="events-dropped">
                ${this.events.droppedMessage()}
              </p>`
            : nothing
        }
        ${
          this.events.state === "live" && !this.events.entries.length
            ? html`<p>Waiting for events.</p>`
            : nothing
        }
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Event topics"}
          .items=${[
            html`<li>
              <axis-button
                data-event-all
                @click=${() => this.events.select(null)}
                >View all events</axis-button
              >
            </li>`,
            ...sortByName(
              [...this.events.groups],
              (topic) => eventTopicLabel(topic).title,
            ).map((topic) => {
              const { title, subtitle } = eventTopicLabel(topic);
              const sources = this.events.groupSources(topic);
              const latest = sources.reduce<LiveEvent | null>(
                (newest, [, { latest }]) =>
                  !newest || latest.sequence > newest.sequence
                    ? latest
                    : newest,
                null,
              );
              const count = sources.reduce(
                (total, [, summary]) => total + summary.count,
                0,
              );
              const status = this.events.groupStatus(topic);
              return html`<li>
                <axis-button
                  data-live-event-topic=${topic}
                  @click=${() => this.events.select(topic)}
                >
                  <span class="application-info"
                    ><span>${title}</span
                    >${subtitle ? html`<span class="application-meta">${subtitle}</span>` : nothing}${
                      latest
                        ? html`<span class="application-meta"
                            >${count.toLocaleString("en-US")}
                            ${count === 1 ? "event" : "events"}, last at
                            ${formatReceived(latest.received)}</span
                          >`
                        : nothing
                    }${
                      status
                        ? html`<span class="application-meta event-unsupported"
                            >${status}</span
                          >`
                        : nothing
                    }</span
                  >
                </axis-button>
              </li>`;
            }),
          ]}
        ></axis-button-list>
      </section>
    `;
  }

  private readonly closeEventLog = (): void => {
    const selection = this.events.selection;
    this.events.closeSelection();
    if (!selection) return;
    restoreFocus(this.host.updateComplete(), () => this.host.root(), {
      selector: "[data-live-event-topic]",
      attribute: "data-live-event-topic",
      value: selection.topic,
      fallback: selection.topic === null ? "[data-event-all]" : undefined,
    });
  };

  /** One compact log row that expands to the event's JSON. */
  private renderEventRow(entry: LiveEvent, withTopic: boolean) {
    const parts = [
      withTopic ? eventTopicLabel(entry.group).title : "",
      entry.sourceLabel,
      entry.state ? `state "${entry.state}"` : "",
      entry.operation,
      entry.reading,
    ].filter(Boolean);
    return html`<li>
      <details>
        <summary>
          <time>${formatReceived(entry.received)}</time> ${parts.join(" · ")}
        </summary>
        <pre>${entry.text}</pre>
      </details>
    </li>`;
  }

  renderEventLog() {
    const selection = this.events.selection;
    const topic = selection?.topic ?? null;
    return html`
      <axis-dialog
        class="event-log"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-log-dialog"}
        .heading=${topic === null ? "All events" : eventTopicLabel(topic).title}
        .autofocusClose=${true}
        @axis-close=${this.closeEventLog}
        @axis-cancel=${this.closeEventLog}
        .content=${topic === null ? this.renderAllEvents() : this.renderTopicEvents(topic)}
      ></axis-dialog>
    `;
  }

  private renderAllEvents() {
    const events = this.events.newestFirst(null);
    return html`
      ${events.length === 0 ? html`<p>No events received yet.</p>` : nothing}
      <ol class="live-events">
        ${repeat(
          events,
          (entry) => entry.sequence,
          (entry) => this.renderEventRow(entry, true),
        )}
      </ol>
    `;
  }

  private renderTopicEvents(topic: string) {
    const sources = this.events.groupSources(topic);
    const selected = this.events.selectedSource();
    if (!selected) return html`<p>No events received yet.</p>`;
    const [key, { latest }] = selected;
    const earlier = this.events
      .sourceHistory(topic, key)
      .filter((entry) => entry.sequence !== latest.sequence);
    const description = supportDescription(latest.support);
    return html`
      <div class="event-sources">
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Event sources"}
          .items=${sources.map(
            ([source, { latest: event, count }]) =>
              html`<li>
                <axis-button
                  data-event-source=${event.sourceLabel}
                  variant=${source === key ? "brand" : "neutral"}
                  appearance=${source === key ? "accent" : "outlined"}
                  .pressed=${source === key}
                  @click=${() => this.events.selectSource(source)}
                  ><span class="application-info">
                    <span>${event.sourceLabel}</span>
                    ${event.reading ? html`<span class="application-meta">${event.reading}</span>` : nothing}
                    <span class="application-meta"
                      >${[
                        event.state ? `state "${event.state}"` : "",
                        event.operation,
                      ]
                        .filter(Boolean)
                        .join(" · ")}</span
                    >
                    <span class="application-meta"
                      >${formatReceived(event.received)} ·
                      ${count.toLocaleString("en-US")}
                      ${count === 1 ? "event" : "events"}</span
                    >
                  </span></axis-button
                >
              </li>`,
          )}
        ></axis-button-list>
      </div>
      ${description ? html`<p class="event-support">${description}</p>` : nothing}
      <p>Topic: <code>${latest.topic || topic}</code></p>
      <section class="event-raw" aria-label="Latest event">
        <h3>Latest event from ${latest.sourceLabel}</h3>
        <p>Received at <time>${formatReceived(latest.received)}</time></p>
        <pre>${latest.text}</pre>
      </section>
      ${
        earlier.length
          ? html`<section aria-label="Earlier events">
              <h3>Earlier events from ${latest.sourceLabel}</h3>
              <ol class="live-events">
                ${repeat(
                  earlier,
                  (entry) => entry.sequence,
                  (entry) => this.renderEventRow(entry, false),
                )}
              </ol>
            </section>`
          : nothing
      }
    `;
  }
}
