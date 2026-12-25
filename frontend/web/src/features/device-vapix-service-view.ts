/**
 * Render a VAPIX service from its table: what the device has, a list of groups
 * of settings and functions, and the forms of the open group in a dialog of
 * its own.
 */
import { html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { sortByName } from "../components/axis-button-list";
import { confirmation } from "../components/axis-confirmation";
import { submitOnEnter } from "../components/forms";
import { failedRead, message } from "../components/messages";
import { selector } from "../components/selector";
import type { Device } from "../data/devices";
import { joinFacts } from "../format";
import { eventTopicLabel } from "./device-views-renderers";
import { formatReceived } from "./events";
import type { ServiceEntry } from "./interface-service";
import type { InterfacesController } from "./interfaces";
import {
  changedFields,
  fieldText,
  HIDDEN,
  isObject,
  readPath,
  sectionFields,
  type JsonObject,
  type ServiceAction,
  type ServiceBlock,
  type ServiceDefinition,
  type ServiceFacts,
  type ServiceField,
  type ServiceGroup,
  type ServiceList,
} from "./service-forms";

/** What the parts of a group need to know. */
type GroupContext = {
  device: Device;
  definition: ServiceDefinition;
  /** Fields can be filled in: connected, read in this session, no change runs. */
  editable: boolean;
  /** Buttons can be used: editable, and nothing else runs. */
  enabled: boolean;
  data: JsonObject;
};

const inputText = (event: Event) =>
  (event.currentTarget as HTMLInputElement | HTMLTextAreaElement).value;

const facts = (items: ServiceFacts) =>
  html`<dl>
    ${items.map(
      ([name, value]) =>
        html`<dt>${name}</dt>
          <dd>${value}</dd>`,
    )}
  </dl>`;

/** A heading one level below what it stands in. */
const heading = (level: 3 | 4 | 5, text: string | undefined) =>
  !text
    ? nothing
    : level === 3
      ? html`<h3>${text}</h3>`
      : level === 4
        ? html`<h4>${text}</h4>`
        : html`<h5>${text}</h5>`;

export class DeviceVapixServiceView {
  constructor(
    private readonly interfaces: InterfacesController,
    private readonly host: { readonly eventContext: HTMLElement },
    private readonly definitions: ServiceDefinition[],
  ) {}

  private get service() {
    return this.interfaces.service;
  }

  private get state() {
    return this.interfaces.state.service;
  }

  /** What the interface dialog shows: an overview, the groups, and the data. */
  renderService(device: Device, connected: boolean, result: unknown) {
    const definition = this.definition();
    if (!definition || !isObject(result))
      return html`<pre>${JSON.stringify(result, null, 2)}</pre>`;
    const groups = definition.groups.filter(
      (group) => group.shown?.(result) ?? true,
    );
    return html`
      ${facts(definition.overview(result))}
      <h3>Settings and functions</h3>
      <axis-button-list
        .eventContext=${this.host.eventContext}
        .label=${"Settings and functions"}
        .items=${sortByName(groups, (group) => group.title).map(
          (group) =>
            html`<li>
              <axis-button
                data-service-group=${group.id}
                ?disabled=${!connected}
                @click=${() => this.service.open(device.serial, definition.name, group)}
                ><span class="row-text">
                  <span>${group.title}</span>
                  <span class="meta">${group.text}</span>
                </span></axis-button
              >
            </li>`,
        )}
      ></axis-button-list>
      <details>
        <summary>Raw data</summary>
        <pre>${JSON.stringify(result, null, 2)}</pre>
      </details>
    `;
  }

  /** The dialog of the open group. */
  renderGroupDialog(device: Device, connected: boolean) {
    const definition = this.definition();
    const group = definition?.groups.find(({ id }) => id === this.state.group);
    return html`<axis-dialog
      class="service-group"
      .eventContext=${this.host.eventContext}
      .dialogClass=${"service-group-dialog"}
      .heading=${group?.title ?? "Settings and functions"}
      .subheading=${group && definition ? joinFacts(definition.title, group.text) : ""}
      .closeDisabled=${this.state.writing}
      .extraControls=${definition && group && group.follow !== "log" ? this.refresh(definition, device, connected) : nothing}
      @axis-close=${this.service.close}
      @axis-cancel=${() => {
        if (!this.state.writing) this.service.close();
      }}
      .content=${definition && group ? this.group(group, definition, device, connected) : nothing}
    ></axis-dialog>`;
  }

  /** Read what the group shows again. A log has nothing to read. */
  private refresh(
    { name }: ServiceDefinition,
    device: Device,
    connected: boolean,
  ) {
    const reading = this.interfaces.views.pending(
      device.serial,
      this.interfaces.readKey(name),
    );
    return html`<axis-button
      .busy=${reading}
      ?disabled=${!connected || reading || this.state.writing}
      @click=${() => void this.service.refresh(device.serial, name)}
      >Refresh</axis-button
    >`;
  }

  private definition(): ServiceDefinition | undefined {
    return this.definitions.find(
      ({ name }) => name === this.interfaces.state.selected,
    );
  }

  private group(
    group: ServiceGroup,
    definition: ServiceDefinition,
    device: Device,
    connected: boolean,
  ) {
    const { serial } = device;
    const { name } = definition;
    const { views } = this.interfaces;
    const reading = views.pending(serial, this.interfaces.readKey(name));
    const read = views.resultStatus(serial, name) === "fresh";
    const current = connected && read && !reading;
    const context: GroupContext = {
      device,
      definition,
      editable: current && !this.state.writing,
      enabled: current && !this.state.pending,
      data: this.service.data(serial, name),
    };
    return html`
      ${failedRead({
        error: views.resultRefresh(serial, name)?.error,
        retry: `Retry ${name}`,
        disabled: !connected || reading,
        onRetry: () => void this.service.refresh(serial, name),
      })}
      ${group.follow ? this.following() : nothing}
      ${group.facts ? facts(group.facts(context.data)) : nothing}
      ${group.lists?.(context.data).map((list) => this.list(list, context)) ?? nothing}
      ${group.blocks
        .filter((block) => block.shown?.(context.data) ?? true)
        .map((block) =>
          block.settings
            ? this.settings(block, context)
            : this.call(block, context),
        )}
      ${group.follow === "log" ? this.log() : nothing}
    `;
  }

  /**
   * A form with settings: what the device has, and Save for what is changed. The
   * form of a thing in a list closes by itself, and others with their group.
   */
  private settings(
    block: ServiceBlock,
    context: GroupContext,
    list?: string,
  ): TemplateResult {
    const { device, definition, enabled, data } = context;
    const changed = changedFields(
      block,
      data,
      this.state.drafts[block.id] ?? {},
    );
    const submit = (confirmed: boolean) =>
      this.service.submit(device.serial, definition, block, {
        confirmed,
        list,
      });
    return html`<form
      novalidate
      ?data-service-form=${list !== undefined}
      aria-label=${block.title ?? nothing}
      @submit=${(event: SubmitEvent) => {
        event.preventDefault();
        void submit(false);
      }}
      @keydown=${submitOnEnter}
    >
      ${heading(list ? 4 : 3, block.title)}
      ${block.text ? html`<p>${block.text}</p>` : nothing}
      ${this.fields(block, context, list ? 5 : block.title ? 4 : 3)}
      ${this.outcome(block.id)}
      <div class="actions">
        <axis-button
          type="submit"
          variant="brand"
          data-confirms=${block.id}
          .busy=${this.state.pending === block.id}
          ?disabled=${!enabled || (!changed.length && !block.settings?.unchanged) || this.state.question?.id === block.id}
          >${block.action}</axis-button
        >
        <axis-button
          ?disabled=${this.state.writing}
          @click=${() => (list ? this.service.edit(block.id) : this.service.close())}
          >Cancel</axis-button
        >
      </div>
      ${this.question(block.id, context, () => submit(true))}
      ${this.reply(block, context)}
    </form>`;
  }

  /** A form that calls a method, and what the device answered. */
  private call(block: ServiceBlock, context: GroupContext) {
    const { device, definition, enabled } = context;
    const send = () =>
      void this.service.submit(device.serial, definition, block);
    const body = html`
      ${this.fields(block, context, 4)} ${this.outcome(block.id)}
      <div class="actions">
        <axis-button
          type=${block.changes ? "button" : "submit"}
          variant=${block.changes ? "brand" : "neutral"}
          data-confirms=${block.id}
          .busy=${this.state.pending === block.id}
          ?disabled=${!enabled || this.state.question?.id === block.id}
          @click=${block.changes ? send : nothing}
          >${block.action}</axis-button
        >
      </div>
      ${this.question(block.id, context, () => this.service.submit(device.serial, definition, block, { confirmed: true }))}
      ${this.reply(block, context)}
    `;
    return html`<section>
      ${heading(3, block.title)}
      ${block.text ? html`<p>${block.text}</p>` : nothing}
      ${
        // Enter does not start something on the device.
        block.changes
          ? html`<div
              class="stack"
              role="group"
              aria-label=${block.title ?? ""}
            >
              ${body}
            </div>`
          : html`<form
              novalidate
              aria-label=${block.title ?? nothing}
              @submit=${(event: SubmitEvent) => {
                event.preventDefault();
                send();
              }}
              @keydown=${submitOnEnter}
            >
              ${body}
            </form>`
      }
    </section>`;
  }

  /** The fields of a form, where those that belong together share a box. */
  private fields(block: ServiceBlock, context: GroupContext, level: 3 | 4 | 5) {
    const sections = block.sections
      .filter((section) => section.shown?.(context.data) ?? true)
      .map((section) => ({
        ...section,
        fields: sectionFields(section, context.data),
      }))
      .filter((section) => section.fields.length);
    if (!sections.length) return nothing;
    return html`<fieldset ?disabled=${!context.editable}>
      ${sections.map(({ title, text, fields }) => {
        const content = html`${text ? html`<p>${text}</p>` : nothing}
        ${fields.map((field) => this.field(block, field, context))}`;
        if (!title) return content;
        return html`<section class="group" aria-label=${title}>
          ${heading(level, title)} ${content}
        </section>`;
      })}
    </fieldset>`;
  }

  private field(
    block: ServiceBlock,
    field: ServiceField,
    { data, editable, definition }: GroupContext,
  ) {
    const source = block.settings?.from(data);
    const isNew = !block.settings || block.settings.adds;
    const text =
      this.state.drafts[block.id]?.[field.path] ?? fieldText(field, source);
    const type = (value: string) =>
      this.service.type(block.id, field.path, value);
    // Left out by the device, which is something else than empty or turned off.
    const missing = !isNew && (readPath(source, field.path) ?? null) === null;
    const placeholder = missing ? "Not reported" : nothing;
    // A box has no room for it, so it stands after the label.
    const hint = joinFacts(
      field.hint,
      missing && field.kind === "switch" && "Not reported",
    );
    const label = html`<span
      >${field.label}${hint ? html` <span class="meta">· ${hint}</span>` : nothing}</span
    >`;
    switch (field.kind) {
      case "switch":
        return html`<label
          ><input
            type="checkbox"
            .checked=${text === "true"}
            @change=${(event: Event) => type(String((event.currentTarget as HTMLInputElement).checked))}
          />${label}</label
        >`;
      case "choice": {
        const choices = field.choices(data);
        const optional =
          isNew &&
          !field.required &&
          !choices.some((choice) => choice.value === "");
        return html`<label
          >${label}
          ${selector({
            value: text,
            placeholder: text || (isNew ? "Not set" : "Not reported"),
            options: optional
              ? [{ value: "", label: "Not set" }, ...choices]
              : choices,
            disabled: !editable,
            onChange: type,
          })}
        </label>`;
      }
      case "set":
        return this.set(field, text, data, missing, type);
      case "names":
      case "json":
        return html`<label
          >${label}
          <textarea
            rows=${Math.min(20, Math.max(3, text.split("\n").length))}
            spellcheck="false"
            placeholder=${placeholder}
            .value=${text}
            @input=${(event: Event) => type(inputText(event))}
          ></textarea>
        </label>`;
      case "number": {
        const limits =
          definition.limits?.(data)[field.path.split(".").at(-1) ?? ""];
        return html`<label
          >${label}
          <input
            type="number"
            step="1"
            min=${limits?.min ?? field.min ?? nothing}
            max=${limits?.max ?? field.max ?? nothing}
            placeholder=${placeholder}
            .value=${text}
            @input=${(event: Event) => type(inputText(event))}
          />
        </label>`;
      }
      case "password":
        return html`<label
          >${label}
          <input
            type="password"
            autocomplete="off"
            placeholder=${readPath(source, field.path) === HIDDEN ? "The device keeps the one it has" : ""}
            .value=${text}
            @input=${(event: Event) => type(inputText(event))}
          />
        </label>`;
      default: {
        const suggestions = field.suggestions?.(data) ?? [];
        const list = `${block.id}-${field.path}`.replaceAll(/\W+/g, "-");
        return html`<label
          >${label}
          <input
            type="text"
            autocomplete="off"
            list=${suggestions.length ? list : nothing}
            placeholder=${placeholder}
            .value=${text}
            @input=${(event: Event) => type(inputText(event))}
          />
          ${
            suggestions.length
              ? html`<datalist id=${list}>
                  ${suggestions.map((value) => html`<option value=${value}></option>`)}
                </datalist>`
              : nothing
          }
        </label>`;
      }
    }
  }

  /** Any number of choices, which is sent as a list. */
  private set(
    field: ServiceField & { kind: "set" | "choice" },
    text: string,
    data: JsonObject,
    missing: boolean,
    type: (value: string) => void,
  ) {
    const chosen = text.split("\n").filter(Boolean);
    const known = field.choices(data);
    const other = chosen
      .filter((value) => !known.some((choice) => choice.value === value))
      .map((value) => ({ value, label: value }));
    return html`<fieldset>
      <legend>${field.label}</legend>
      ${field.hint ? html`<p class="meta">${field.hint}</p>` : nothing}
      ${missing ? html`<p class="meta">Not reported</p>` : nothing}
      ${[...known, ...other].map(
        ({ value, label }) =>
          html`<label
            ><input
              type="checkbox"
              .checked=${chosen.includes(value)}
              @change=${(event: Event) =>
                type(
                  ((event.currentTarget as HTMLInputElement).checked
                    ? [...chosen, value]
                    : chosen.filter((item) => item !== value)
                  ).join("\n"),
                )}
            />${label}</label
          >`,
      )}
    </fieldset>`;
  }

  private outcome(id: string) {
    const outcome = this.state.outcomes[id];
    return outcome
      ? message(outcome.failed ? "error" : "status", outcome.text)
      : nothing;
  }

  /** What to answer before a form or a button goes ahead. */
  private question(
    id: string,
    { enabled }: GroupContext,
    onConfirm: () => Promise<void>,
    variant?: "danger",
  ) {
    const { question } = this.state;
    if (question?.id !== id) return nothing;
    return confirmation({
      id,
      question: question.question,
      details: question.details ? html`<p>${question.details}</p>` : nothing,
      confirm: question.confirm,
      variant,
      disabled: !enabled,
      onConfirm: () => void onConfirm(),
      onCancel: this.service.cancelQuestion,
    });
  }

  private reply(block: ServiceBlock, context: GroupContext) {
    if (!(block.id in this.state.replies)) return nothing;
    const reply = this.state.replies[block.id];
    // Without the part that is asked for, all of the answer tells why.
    const shown = block.reply && (block.reply(reply) ?? reply);
    return html`
      ${block.reply ? html`<pre>${JSON.stringify(shown, null, 2)}</pre>` : nothing}
      ${block.offers ? this.list(block.offers(reply, this.state.chosen), context, true) : nothing}
    `;
  }

  /** Things of the device, each in a box with its own buttons and settings. */
  private list(list: ServiceList, context: GroupContext, inForm = false) {
    const { add } = list;
    const adds = add !== undefined && this.state.editing === add.id;
    return html`<section>
      ${heading(inForm ? 4 : 3, list.title)}
      ${list.text ? html`<p>${list.text}</p>` : nothing}
      ${this.outcome(list.id)}
      ${
        list.items.length
          ? html`<ul class="group-list" role="list" aria-label=${list.title}>
              ${list.items.map((item) => this.item(item, list, context))}
            </ul>`
          : html`<p>${list.empty}</p>`
      }
      ${
        add
          ? html`<div class="actions">
                ${this.opens(add, add.title ?? "", "", context)}
              </div>
              ${adds ? html`<div class="group">${this.settings(add, context, list.id)}</div>` : nothing}`
          : nothing
      }
    </section>`;
  }

  private item(
    { name, facts, form, actions }: ServiceList["items"][number],
    list: ServiceList,
    context: GroupContext,
  ) {
    const { device, definition, enabled } = context;
    const { editing, pending, question } = this.state;
    const act = (action: ServiceAction, confirmed = false) =>
      this.service.act(device.serial, definition.name, list, action, confirmed);
    return html`<li class="group">
      <div class="split">
        <span class="row-text">
          <span>${name}</span>
          <span class="meta">${facts}</span>
        </span>
        <div class="actions">
          ${form ? this.opens(form, "Edit", name, context) : nothing}
          ${actions.map(
            (action) =>
              html`<axis-button
                aria-label=${action.name}
                data-confirms=${action.id}
                variant=${action.variant ?? "neutral"}
                .busy=${pending === action.id}
                ?disabled=${!enabled || question?.id === action.id}
                @click=${() => void act(action)}
                >${action.label}</axis-button
              >`,
          )}
        </div>
      </div>
      ${actions.map((action) => this.question(action.id, context, () => act(action, true), action.variant))}
      ${form && editing === form.id ? this.settings(form, context, list.id) : nothing}
    </li>`;
  }

  /** The button that opens and closes a form of a list. */
  private opens(
    form: ServiceBlock,
    label: string,
    name: string,
    { enabled }: GroupContext,
  ) {
    return html`<axis-button
      aria-label=${`${label} ${name}`.trim()}
      data-opens=${form.id}
      .expanded=${this.state.editing === form.id}
      ?disabled=${!enabled}
      @click=${() => this.service.edit(form.id)}
      >${label}</axis-button
    >`;
  }

  /** Whether the group follows the service now. */
  private following() {
    const { following, followError } = this.state;
    return following === "error"
      ? failedRead({
          error: followError,
          retry: "Retry following",
          disabled: false,
          onRetry: this.service.retry,
        })
      : message(
          "status",
          following === "live" ? "Following the service" : "Connecting…",
        );
  }

  /** What has happened in the service, newest first. */
  private log() {
    const { log } = this.state;
    return html`
      ${log.length ? nothing : html`<p>Nothing has happened yet.</p>`}
      <ol class="log">
        ${repeat(
          [...log].reverse(),
          (entry) => entry.sequence,
          (entry) => this.entry(entry),
        )}
      </ol>
    `;
  }

  private entry({ received, value }: ServiceEntry) {
    const called = typeof value.method === "string" ? value.method : "";
    const text = (key: string) =>
      typeof value[key] === "string" ? value[key] : "";
    const facts = called
      ? joinFacts(called, "called by a client")
      : joinFacts(
          eventTopicLabel(text("topic")).title,
          text("id"),
          text("state") && `state "${text("state")}"`,
        );
    return html`<li>
      <details>
        <summary><time>${formatReceived(received)}</time> ${facts}</summary>
        <pre>${JSON.stringify(value, null, 2)}</pre>
      </details>
    </li>`;
  }
}
