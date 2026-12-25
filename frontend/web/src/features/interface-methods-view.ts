/**
 * Renders the methods of an interface: a list in the interface's dialog, and a
 * dialog for each with what it takes, the question before a change, and what it
 * returned. All names and texts come from the device library.
 */
import { html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { sortByName } from "../components/axis-button-list";
import { confirmation } from "../components/axis-confirmation";
import { submitOnEnter } from "../components/forms";
import { failedRead, message } from "../components/messages";
import { matchesSearch, searchField } from "../components/search-field";
import { selector } from "../components/selector";
import type { Device, InterfaceMethod, MethodValue } from "../data/devices";
import { deviceName } from "../device-name";
import { joinFacts } from "../format";
import { formatReceived } from "./events";
import type { Followed, InterfaceMethodsController } from "./interface-methods";

const EFFECTS: Record<InterfaceMethod["kind"], string> = {
  read: "Only reads the device",
  change: "Changes the device",
  follow: "Follows the device",
};

const lastPart = (name: string) => name.slice(name.lastIndexOf(".") + 1);

const parent = (name: string) => name.slice(0, -lastPart(name).length - 1);

export function renderMethodList(
  methods: InterfaceMethodsController,
  known: InterfaceMethod[],
  device: Device,
  connected: boolean,
  eventContext: HTMLElement,
) {
  const shown = known.filter((method) =>
    matchesSearch(methods.search, method.name, method.description),
  );
  return html`<section>
    <h3>Methods</h3>
    ${searchField({
      label: "Search methods",
      value: methods.search,
      onSearch: (text) => {
        methods.search = text;
      },
    })}
    ${shown.length ? nothing : html`<p>No matching methods.</p>`}
    <axis-button-list
      .eventContext=${eventContext}
      .label=${"Methods"}
      .items=${sortByName(shown, (method) => method.name).map(
        (method) =>
          html`<li>
            <axis-button
              data-interface-method=${method.name}
              ?disabled=${!connected}
              @click=${() => methods.open(device.serial, method)}
              ><span class="row-text">
                <span>${method.name}</span>
                <span class="meta">${method.description.split("\n")[0]}</span>
                ${
                  method.kind === "read"
                    ? nothing
                    : html`<span class="meta">${EFFECTS[method.kind]}</span>`
                }
              </span></axis-button
            >
          </li>`,
      )}
    ></axis-button-list>
  </section>`;
}

export function renderMethodDialog(
  methods: InterfaceMethodsController,
  interfaceName: string,
  device: Device,
  connected: boolean,
  eventContext: HTMLElement,
) {
  const { method } = methods;
  return html`<axis-dialog
    class="interface-method"
    .eventContext=${eventContext}
    .dialogClass=${"interface-method-dialog"}
    .heading=${method?.name ?? "Method"}
    .subheading=${method ? joinFacts(interfaceName, EFFECTS[method.kind]) : ""}
    .closeDisabled=${methods.writing}
    @axis-close=${methods.close}
    @axis-cancel=${methods.close}
    .content=${method ? renderMethod(methods, method, device, connected) : nothing}
  ></axis-dialog>`;
}

function renderMethod(
  methods: InterfaceMethodsController,
  method: InterfaceMethod,
  device: Device,
  connected: boolean,
) {
  const { serial } = device;
  const follows = method.kind === "follow";
  return html`
    <div class="stack">
      ${method.description.split("\n\n").map((text) => html`<p>${text}</p>`)}
    </div>
    ${message("status", methods.reading && !methods.current && "Reading what the device has now…")}
    ${failedRead({
      error: methods.readError,
      retry: `Retry ${method.current}`,
      disabled: !connected || methods.reading,
      onRetry: () => void methods.readCurrent(serial),
    })}
    <form
      novalidate
      aria-label=${method.name}
      @submit=${(event: SubmitEvent) => {
        event.preventDefault();
        methods.submit(serial);
      }}
      @keydown=${submitOnEnter}
    >
      ${
        method.values.length
          ? html`<fieldset ?disabled=${!connected || methods.running}>
              ${method.chosen_by ? renderChoice(methods) : nothing}
              ${["", ...Object.keys(method.objects)].map((place) =>
                renderValues(methods, method, place),
              )}
            </fieldset>`
          : nothing
      }
      ${message("error", methods.error)}
      <div class="actions">
        <axis-button
          type="submit"
          variant="brand"
          data-confirms="method"
          .busy=${methods.running || methods.following === "connecting"}
          ?disabled=${!connected || methods.running || methods.confirming || methods.following !== ""}
          >${follows ? "Follow" : "Call method"}</axis-button
        >
        ${
          follows
            ? html`<axis-button
                ?disabled=${!methods.following}
                @click=${methods.stop}
                >Stop</axis-button
              >`
            : nothing
        }
      </div>
    </form>
    ${
      methods.confirming
        ? confirmation({
            id: "method",
            question: `Call ${method.name} on ${deviceName(device)} (${serial})?`,
            details: renderSent(methods, method),
            confirm: "Confirm call",
            disabled: !connected,
            onConfirm: () => void methods.call(serial),
            onCancel: () => {
              methods.confirming = false;
            },
          })
        : nothing
    }
    ${methods.reply ? renderReply(methods.reply.value) : nothing}
    ${follows ? renderFollowed(methods) : nothing}
  `;
}

/** Which one to change, of the things that the device has. */
function renderChoice(methods: InterfaceMethodsController) {
  return html`<label>
    Start from
    ${selector({
      value: methods.chosen,
      options: [
        { value: "", label: "A new one" },
        ...Object.entries(methods.several).map(([id, item]) => ({
          value: id,
          label: joinFacts(id, (item as { name?: string }).name),
        })),
      ],
      onChange: methods.choose,
    })}
  </label>`;
}

/** The values that stand beside each other: arguments, or the fields of an object. */
function renderValues(
  methods: InterfaceMethodsController,
  method: InterfaceMethod,
  place: string,
) {
  const values = method.values.filter(({ name }) => parent(name) === place);
  if (!values.length) return nothing;
  const fields = values.map((value) => renderValue(methods, method, value));
  if (!place) return fields;
  const about =
    method.required.includes(place) ||
    (place === Object.keys(method.objects)[0] &&
      method.values.every(({ name }) => name.includes(".")));
  return html`<details class="group" ?open=${about}>
    <summary>${place.slice(place.indexOf(".") + 1)}</summary>
    <p>${method.objects[place]}</p>
    ${fields}
  </details>`;
}

function renderValue(
  methods: InterfaceMethodsController,
  method: InterfaceMethod,
  value: MethodValue,
) {
  const { name, kind, choices } = value;
  const text = methods.text(name);
  const missing = methods.current !== null && !methods.current[name];
  const hint = [
    value.description,
    kind === "texts" &&
      choices.length > 0 &&
      `Separate several with commas. Such as ${choices.join(", ")}.`,
    method.required.includes(name) && "Required.",
  ]
    .filter(Boolean)
    .join(" ");
  const placeholder = methods.hidden(name)
    ? "The device keeps the one it has"
    : missing
      ? "Not reported"
      : nothing;
  const typed = (event: Event) =>
    methods.type(
      name,
      (event.currentTarget as HTMLInputElement | HTMLTextAreaElement).value,
    );
  const suggestions = kind === "text" ? choices : [];
  const list = `method-${name.replaceAll(".", "-")}`;
  return html`<label>
    <span>${lastPart(name)}</span>
    ${hint ? html`<span class="meta">${hint}</span>` : nothing}
    ${
      kind === "flag"
        ? selector({
            value: text,
            options: [
              ...(methods.current?.[name]
                ? []
                : [{ value: "", label: missing ? "Not reported" : "Not set" }]),
              ...choices.map((choice) => ({ value: choice, label: choice })),
            ],
            onChange: (choice) => methods.type(name, choice),
          })
        : kind === "json"
          ? html`<textarea
              rows=${Math.min(12, Math.max(3, text.split("\n").length))}
              spellcheck="false"
              placeholder=${placeholder}
              .value=${text}
              @input=${typed}
            ></textarea>`
          : html`<input
              type=${kind === "password" ? "password" : "text"}
              autocomplete="off"
              spellcheck="false"
              list=${suggestions.length ? list : nothing}
              placeholder=${placeholder}
              .value=${text}
              @input=${typed}
            />`
    }
    ${
      suggestions.length
        ? html`<datalist id=${list}>
            ${suggestions.map((choice) => html`<option value=${choice}></option>`)}
          </datalist>`
        : nothing
    }
  </label>`;
}

/** What is sent, with what the device has now before it. */
function renderSent(
  methods: InterfaceMethodsController,
  method: InterfaceMethod,
) {
  const sent = Object.entries(methods.values);
  if (!sent.length) return html`<p>No values are sent with it.</p>`;
  const secret = new Set(
    method.values
      .filter(({ kind }) => kind === "password")
      .map(({ name }) => name),
  );
  return html`<dl>
    ${sent.map(
      ([name, text]) =>
        html`<dt>${name}</dt>
          <dd>
            ${
              secret.has(name)
                ? "a new password"
                : [methods.current?.[name], text || "empty"]
                    .filter(Boolean)
                    .join(" → ")
            }
          </dd>`,
    )}
  </dl>`;
}

function renderReply(value: unknown) {
  return value === null
    ? message("status", "Done. The device accepted the call.")
    : html`<section>
        <h3>Result</h3>
        <pre>${JSON.stringify(value, null, 2)}</pre>
      </section>`;
}

/** What names an item in the log: the topic or method that it has somewhere. */
function itemTitle(item: unknown): string {
  if (!item || typeof item !== "object") return String(item);
  const fields = Object.entries(item);
  for (const [name, value] of fields)
    if ((name === "topic" || name === "method") && typeof value === "string")
      return value;
  const inner = fields.find(([, value]) => value && typeof value === "object");
  return inner ? itemTitle(inner[1]) : "Item";
}

function renderFollowed(methods: InterfaceMethodsController) {
  return html`${message("status", methods.following === "live" && "Following. What happens shows here, newest first.")}
    <ol class="log">
      ${repeat(
        methods.followed,
        (entry) => entry.sequence,
        (entry: Followed) =>
          html`<li>
            <details>
              <summary>
                <time>${formatReceived(entry.received)}</time>
                ${itemTitle(entry.item)}
              </summary>
              <pre>${JSON.stringify(entry.item, null, 2)}</pre>
            </details>
          </li>`,
      )}
    </ol>`;
}
