/** Render the live events panel and the event log dialog for the selected device. */
import { html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { sortByName } from "../components/axis-button-list";
import { restoreFocus } from "../components/focus";
import { failedRead, message } from "../components/messages";
import { saveFile } from "../components/save-file";
import type { AppState } from "../controllers/app-state";
import type { Device } from "../data/devices";
import { deviceName } from "../device-name";
import { fileName } from "../format";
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
      <axis-card>
        <h3>Events</h3>
        ${
          this.events.state === "error"
            ? failedRead({
                error: this.events.status(),
                retry: "Retry events",
                disabled: this.host.state.status !== "connected",
                onRetry: () => this.events.start(),
              })
            : message("status", this.events.status())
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
                  <span class="row-text"
                    ><span>${title}</span
                    >${subtitle ? html`<span class="meta">${subtitle}</span>` : nothing}${
                      latest
                        ? html`<span class="meta"
                            >${count.toLocaleString("en-US")}
                            ${count === 1 ? "event" : "events"}, last at
                            ${formatReceived(latest.received)}</span
                          >`
                        : nothing
                    }${
                      status
                        ? html`<span class="meta warning">${status}</span>`
                        : nothing
                    }</span
                  >
                </axis-button>
              </li>`;
            }),
          ]}
        ></axis-button-list>
      </axis-card>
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

  /** Saves what the view has of a topic, or of all topics, as one file. */
  private renderDownload(device: Device, topic: string | null) {
    return html`<div class="actions">
      <axis-button
        @click=${() =>
          saveFile(
            fileName(
              [
                deviceName(device),
                topic === null ? "" : eventTopicLabel(topic).title,
                "events",
              ],
              "json",
            ),
            "application/json",
            this.events.file(topic),
          )}
        >Download events</axis-button
      >
    </div>`;
  }

  renderEventLog(device: Device) {
    const selection = this.events.selection;
    const topic = selection?.topic ?? null;
    return html`
      <axis-dialog
        class="event-log"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-log-dialog"}
        .heading=${topic === null ? "All events" : eventTopicLabel(topic).title}
        .subheading=${"Live events"}
        @axis-close=${this.closeEventLog}
        @axis-cancel=${this.closeEventLog}
        .content=${topic === null ? this.renderAllEvents(device) : this.renderTopicEvents(device, topic)}
      ></axis-dialog>
    `;
  }

  private renderAllEvents(device: Device) {
    const events = this.events.newestFirst(null);
    return html`
      ${
        events.length === 0
          ? html`<p>No events received yet.</p>`
          : this.renderDownload(device, null)
      }
      <ol class="log">
        ${repeat(
          events,
          (entry) => entry.sequence,
          (entry) => this.renderEventRow(entry, true),
        )}
      </ol>
    `;
  }

  private renderTopicEvents(device: Device, topic: string) {
    const sources = this.events.groupSources(topic);
    const selected = this.events.selectedSource();
    if (!selected) return html`<p>No events received yet.</p>`;
    const [key, { latest }] = selected;
    const earlier = this.events
      .sourceHistory(topic, key)
      .filter((entry) => entry.sequence !== latest.sequence);
    const description = supportDescription(latest.support);
    return html`
      ${this.renderDownload(device, topic)}
      <div class="event-sources">
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Event sources"}
          .items=${sources.map(
            ([source, { latest: event, count }]) =>
              html`<li>
                <axis-button
                  data-event-source=${event.sourceLabel}
                  .pressed=${source === key}
                  @click=${() => this.events.selectSource(source)}
                  ><span class="row-text">
                    <span>${event.sourceLabel}</span>
                    ${event.reading ? html`<span class="meta">${event.reading}</span>` : nothing}
                    <span class="meta"
                      >${[
                        event.state ? `state "${event.state}"` : "",
                        event.operation,
                      ]
                        .filter(Boolean)
                        .join(" · ")}</span
                    >
                    <span class="meta"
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
              <ol class="log">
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
