/** Render device data that needs no view state: events, configuration APIs, temperatures. */
import { html, nothing } from "lit";
import { sortByName } from "../components/axis-button-list";
import type { ConfigurationResource } from "../data/devices";
import { configurationApiName } from "./interfaces";

export function eventTopicLabel(topic: string): {
  title: string;
  subtitle: string;
} {
  const axis = topic.indexOf("tnsaxis:");
  const onvif = topic.indexOf("tns1:");
  const readable = (part: string) =>
    part
      .replace(/\b(?:tnsaxis|tns1):/g, "")
      .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/\//g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const title = readable(
    axis >= 0
      ? topic.slice(axis + "tnsaxis:".length)
      : onvif >= 0
        ? topic.slice(onvif + "tns1:".length)
        : topic,
  );
  const subtitle =
    axis >= 0 && onvif >= 0
      ? readable(
          topic.slice(onvif + "tns1:".length, axis > onvif ? axis : undefined),
        )
      : "";
  return { title: title || topic, subtitle };
}

export function renderEventInstances(
  value: unknown,
  openEvent: (topic: string) => void,
  selected: string | null,
  eventContext: HTMLElement,
  search: string,
  setSearch: (value: string) => void,
) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
  }
  const entries: [string, unknown][] = Object.entries(value);
  if (!entries.length) return html`<p>No event instances reported.</p>`;
  const query = search.trim().toLocaleLowerCase();
  const matches = entries.filter(([topic, data]) => {
    const { title, subtitle } = eventTopicLabel(topic);
    const name = eventName(data);
    return [topic, title, subtitle, name].some((text) =>
      text.toLocaleLowerCase().includes(query),
    );
  });
  return html`
    <p>Select a topic to see its event definition.</p>
    <label class="event-search">
      Search events
      <input
        type="search"
        .value=${search}
        @input=${(event: Event) => setSearch((event.target as HTMLInputElement).value)}
      />
    </label>
    ${matches.length === 0 ? html`<p>No matching event topics.</p>` : nothing}
    <axis-button-list
      .eventContext=${eventContext}
      .label=${"Event topics"}
      .items=${sortByName(
        matches,
        ([topic]) => eventTopicLabel(topic).title,
      ).map(([topic, data]) => {
        const { title, subtitle } = eventTopicLabel(topic);
        const name = eventName(data);
        return html`<li>
          <axis-button
            data-event-topic=${topic}
            .pressed=${selected === topic}
            @click=${() => openEvent(topic)}
            ><span class="application-info">
              <span>${title}</span>
              ${subtitle ? html`<span class="application-meta">${subtitle}</span>` : nothing}
              ${name ? html`<span class="application-meta">${name}</span>` : nothing}
            </span></axis-button
          >
        </li>`;
      })}
    ></axis-button-list>
  `;
}

export function isConfigurationApi(value: unknown): value is Record<
  string,
  unknown
> & {
  api_id: string;
  major_version: string;
} {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    "api_id" in value &&
    typeof value.api_id === "string" &&
    "major_version" in value &&
    typeof value.major_version === "string"
  );
}

export function renderConfigurationApis(
  value: unknown,
  selected: string | null,
  showRaw: boolean,
  search: string,
  open: (id: string) => void,
  toggleRaw: () => void,
  setSearch: (value: string) => void,
  eventContext: HTMLElement,
) {
  const record =
    value && typeof value === "object" && !Array.isArray(value) ? value : null;
  const entries = record ? Object.entries(record) : [];
  const valid = entries.flatMap(([id, api]) =>
    isConfigurationApi(api) ? [{ id, api }] : [],
  );
  const query = search.trim().toLocaleLowerCase();
  const matches = valid.filter(({ api }) =>
    [
      api.api_id,
      configurationApiName(api.api_id),
      api.major_version,
      api.version,
      api.state,
    ].some(
      (value) =>
        typeof value === "string" && value.toLocaleLowerCase().includes(query),
    ),
  );
  return html`
    <p>Select an API to see its discovery details.</p>
    ${
      valid.length
        ? html`<label class="configuration-search">
            Search APIs
            <input
              type="search"
              .value=${search}
              @input=${(event: Event) => setSearch((event.target as HTMLInputElement).value)}
            />
          </label>`
        : nothing
    }
    ${
      !record || valid.length !== entries.length
        ? html`<p>
            Some API data could not be displayed; inspect the raw data.
          </p>`
        : nothing
    }
    ${
      record && !entries.length
        ? html`<p>No Device Configuration APIs reported.</p>`
        : nothing
    }
    ${
      valid.length && !matches.length ? html`<p>No matching APIs.</p>` : nothing
    }
    ${
      matches.length
        ? html`<axis-button-list
            .eventContext=${eventContext}
            .label=${"Device Configuration APIs"}
            .items=${sortByName(matches, ({ api }) =>
              configurationApiName(api.api_id),
            ).map(
              ({ id, api }) =>
                html`<li>
                  <axis-button
                    data-configuration-api=${id}
                    .pressed=${selected === id}
                    @click=${() => open(id)}
                  >
                    <span class="application-info">
                      <span>${configurationApiName(api.api_id)}</span>
                      <span class="application-meta">
                        ${api.major_version}${typeof api.version === "string" && api.version ? ` · ${api.version}` : ""}${typeof api.state === "string" && api.state ? ` · ${api.state}` : ""}
                      </span>
                    </span>
                  </axis-button>
                </li>`,
            )}
          ></axis-button-list>`
        : nothing
    }
    <div class="actions">
      <axis-button .expanded=${showRaw} @click=${toggleRaw}
        >${showRaw ? "Hide raw data" : "Show raw data"}</axis-button
      >
    </div>
    ${
      showRaw
        ? html`<p>Raw library result; sensitive fields may be omitted.</p>
            <pre>${JSON.stringify(value, null, 2)}</pre>`
        : nothing
    }
  `;
}

export function renderConfigurationApiDetails(
  value: Record<string, unknown>,
  showRaw: boolean,
  toggleRaw: () => void,
  connected: boolean,
  resource: {
    kind: ConfigurationResource;
    pending: boolean;
    result?: unknown;
    error?: string;
  } | null,
  read: (kind: ConfigurationResource) => void,
) {
  const fields: [string, string, ConfigurationResource?][] = [
    ["API ID", "api_id"],
    ["Major version", "major_version"],
    ["Version", "version"],
    ["State", "state"],
    ["REST API", "rest_api", "rest_api"],
    ["Documentation", "doc", "doc"],
    ["Model", "model", "model"],
    ["OpenAPI", "rest_openapi", "rest_openapi"],
  ];
  return html`
    <p>
      Discovery details from the last catalog read. Fetching checks the device's
      current advertised paths.
    </p>
    <dl>
      ${fields.map(
        ([label, key, kind]) =>
          html`<dt>${label}</dt>
            <dd>
              ${typeof value[key] === "string" && value[key] ? value[key] : "Not reported"}
              ${
                kind && typeof value[key] === "string" && value[key]
                  ? html`<div>
                      <axis-button
                        ?disabled=${!connected}
                        .busy=${resource?.pending && resource.kind === kind}
                        @click=${() => read(kind)}
                        >Fetch ${label}</axis-button
                      >
                    </div>`
                  : nothing
              }
            </dd>`,
      )}
    </dl>
    ${
      resource
        ? html`<section aria-label="Fetched resource">
            <h3>${fields.find(([, , kind]) => kind === resource.kind)?.[0]}</h3>
            ${
              resource.pending
                ? html`<p role="status">Reading from device…</p>`
                : resource.error
                  ? html`<p class="error" role="alert">${resource.error}</p>`
                  : html`
                      ${
                        resource.kind === "rest_api"
                          ? html`<p>
                              Last fetched REST data; sensitive fields may be
                              omitted.
                            </p>`
                          : nothing
                      }
                      <pre>
${typeof resource.result === "string" ? resource.result : JSON.stringify(resource.result, null, 2)}</pre>
                    `
            }
          </section>`
        : nothing
    }
    <div class="actions">
      <axis-button .expanded=${showRaw} @click=${toggleRaw}
        >${showRaw ? "Hide raw data" : "Show raw data"}</axis-button
      >
    </div>
    ${
      showRaw
        ? html`<p>Raw library result; sensitive fields may be omitted.</p>
            <pre>${JSON.stringify(value, null, 2)}</pre>`
        : nothing
    }
  `;
}

function eventName(value: unknown): string {
  return value &&
    typeof value === "object" &&
    "name" in value &&
    typeof value.name === "string"
    ? value.name
    : "";
}

function renderEventItems(label: string, value: unknown) {
  if (value == null)
    return html`<section>
      <h3>${label}</h3>
      <p>Not reported.</p>
    </section>`;
  if (
    typeof value !== "object" ||
    !("items" in value) ||
    !Array.isArray(value.items)
  )
    return html`<section>
      <h3>${label}</h3>
      <p>Unexpected format; see the raw event definition.</p>
    </section>`;
  if (!value.items.length)
    return html`<section>
      <h3>${label}</h3>
      <p>None reported.</p>
    </section>`;
  return html`
    <section>
      <h3>${label}</h3>
      <ul class="event-items">
        ${value.items.map((item: unknown) => {
          if (!item || typeof item !== "object" || Array.isArray(item))
            return html`<li>
              Unexpected item format; see the raw event definition.
            </li>`;
          const fields: Record<string, unknown> = Object.fromEntries(
            Object.entries(item),
          );
          const text = (value: unknown) =>
            typeof value === "string" && value ? value : "Not reported";
          const values = fields.values;
          return html`<li>
            <strong>${text(fields.nice_name || fields.name)}</strong>
            <dl>
              <dt>Name</dt>
              <dd>${text(fields.name)}</dd>
              <dt>Type</dt>
              <dd>${text(fields.value_type)}</dd>
              <dt>Values</dt>
              <dd>
                ${
                  Array.isArray(values) &&
                  values.every((entry) => typeof entry === "string")
                    ? values.length
                      ? html`<ul>
                          ${values.map((entry) => html`<li>${entry}</li>`)}
                        </ul>`
                      : "None reported"
                    : values == null
                      ? "Not reported"
                      : "Unexpected format; see the raw event definition."
                }
              </dd>
              <dt>Property state</dt>
              <dd>
                ${typeof fields.is_property_state === "boolean" ? (fields.is_property_state ? "Yes" : "No") : "Not reported"}
              </dd>
            </dl>
          </li>`;
        })}
      </ul>
    </section>
  `;
}

export function renderEventDefinition(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
  }
  const fields: Record<string, unknown> = Object.fromEntries(
    Object.entries(value),
  );
  const text = (value: unknown) =>
    typeof value === "string" && value ? value : "Not reported";
  const yesNo = (value: unknown) =>
    typeof value === "boolean" ? (value ? "Yes" : "No") : "Not reported";
  return html`
    <div class="event-badges" aria-label="Event status">
      <span class="event-badge">Available: ${yesNo(fields.is_available)}</span>
      <span class="event-badge">Stateful: ${yesNo(fields.stateful)}</span>
      <span class="event-badge">Stateless: ${yesNo(fields.stateless)}</span>
    </div>
    <dl>
      <dt>Name</dt>
      <dd>${text(fields.name)}</dd>
      <dt>Topic</dt>
      <dd>${text(fields.topic)}</dd>
      <dt>Topic filter</dt>
      <dd>${text(fields.topic_filter)}</dd>
      <dt>Application data</dt>
      <dd>${yesNo(fields.is_application_data)}</dd>
    </dl>
    ${renderEventItems("Sources", fields.source)}
    ${renderEventItems("Data", fields.data)}
    <details>
      <summary>Raw event definition</summary>
      <pre>${JSON.stringify(value, null, 2)}</pre>
    </details>
  `;
}

export function renderTemperatureControl(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
  }
  const entries: [string, unknown][] = Object.entries(value);
  if (
    entries.some(([id, item]) => {
      const sensor = id.startsWith("Sensor.");
      if (
        (!sensor && !/^(Heater|Fan)\./.test(id)) ||
        !item ||
        typeof item !== "object" ||
        Array.isArray(item)
      )
        return true;
      const types: Record<string, string> = sensor
        ? {
            id: "string",
            name: "string",
            celsius: "number",
            fahrenheit: "number",
          }
        : {
            id: "string",
            status: "string",
            status_raw: "string",
            intensity: "number",
            time_until_stop: "number",
          };
      return Object.entries(item).some(
        ([key, field]) =>
          !Object.hasOwn(types, key) ||
          (field !== null && typeof field !== types[key]),
      );
    })
  ) {
    return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
  }
  if (!entries.length) return html`<p>No temperature devices reported.</p>`;

  const groups = [
    ["Sensor", "Sensors"],
    ["Heater", "Heaters"],
    ["Fan", "Fans"],
  ] as const;
  const text = (value: unknown) =>
    typeof value === "string" && value ? value : "Not reported";
  const number = (value: unknown, unit: string) =>
    typeof value === "number" && Number.isFinite(value)
      ? `${value} ${unit}`
      : "Not reported";

  return html`${groups.map(([prefix, label]) => {
    const items = sortByName(
      entries.filter(([id]) => id.startsWith(`${prefix}.`)),
      ([id, item]) => {
        if (
          prefix === "Sensor" &&
          item &&
          typeof item === "object" &&
          "name" in item &&
          typeof item.name === "string" &&
          item.name
        )
          return item.name;
        return id;
      },
    );
    if (!items.length) return nothing;
    return html`
      <section>
        <h3>${label}</h3>
        <ul class="interface-item-list" role="list" aria-label=${label}>
          ${items.map(([id, item]) => {
            const fields = item as Record<string, unknown>;
            return html`<li>
              <h4>
                ${prefix === "Sensor" && fields.name ? text(fields.name) : id}
              </h4>
              <dl>
                ${
                  prefix === "Sensor"
                    ? html`
                        <dt>ID</dt>
                        <dd>${id}</dd>
                        <dt>Celsius</dt>
                        <dd>${number(fields.celsius, "°C")}</dd>
                        <dt>Fahrenheit</dt>
                        <dd>${number(fields.fahrenheit, "°F")}</dd>
                      `
                    : html`
                        <dt>Status</dt>
                        <dd>${text(fields.status_raw || fields.status)}</dd>
                        <dt>Time until stop after manual activation</dt>
                        <dd>${number(fields.time_until_stop, "seconds")}</dd>
                      `
                }
              </dl>
            </li>`;
          })}
        </ul>
      </section>
    `;
  })}`;
}

export function documentationUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (
      (url.protocol === "https:" || url.protocol === "http:") &&
      !url.username &&
      !url.password
    )
      return url;
  } catch {
    return null;
  }
  return null;
}

/** A write outcome: an alert when it failed, a status message otherwise. */
export function outcome(message: string, failed: boolean) {
  return message
    ? html`<p
        class=${failed ? "error" : ""}
        role=${failed ? "alert" : "status"}
      >
        ${message}
      </p>`
    : nothing;
}
