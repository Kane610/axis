import { html } from "lit";
import { sortByName } from "../components/axis-button-list";
import { submitOnEnter } from "../components/forms";
import { message } from "../components/messages";
import type { ManagedPortSnapshot } from "../data/devices";
import { formatPirSensitivity } from "./interface-pir";
import {
  managedPortFields,
  portChanges,
  portSettingFields,
  validPortChanges,
  type PortEdit,
} from "./interface-ports";

type Field = {
  key: string;
  label: string;
  type: "string" | "number" | "boolean";
  onOff?: boolean;
};

type ItemView = {
  label: string;
  singular: string;
  empty: string;
  fields: Field[];
  named?: boolean;
  idAsTitle?: boolean;
  keyIsNotId?: boolean;
};

const userFields: Field[] = [
  { key: "admin", label: "Administrator", type: "boolean" },
  { key: "operator", label: "Operator", type: "boolean" },
  { key: "viewer", label: "Viewer", type: "boolean" },
  { key: "ptz", label: "PTZ access", type: "boolean" },
];

const itemViews: Record<string, ItemView> = {
  io_port_management: {
    label: "I/O ports",
    singular: "Port",
    empty: "No I/O ports reported.",
    named: true,
    fields: [
      { key: "direction", label: "Direction", type: "string" },
      { key: "state", label: "Circuit state", type: "string" },
      { key: "normal_state", label: "Normal circuit state", type: "string" },
      { key: "usage", label: "Usage", type: "string" },
      { key: "configurable", label: "Configurable", type: "boolean" },
      { key: "readonly", label: "Read-only", type: "boolean" },
    ],
  },
  light_control: {
    label: "Lights",
    singular: "Light",
    empty: "No lights reported.",
    fields: [
      { key: "light_type", label: "Type", type: "string" },
      { key: "enabled", label: "Enabled", type: "boolean" },
      {
        key: "light_state",
        label: "Light state",
        type: "boolean",
        onOff: true,
      },
      { key: "number_of_leds", label: "Number of LEDs", type: "number" },
      {
        key: "automatic_intensity_mode",
        label: "Automatic intensity",
        type: "boolean",
      },
      {
        key: "automatic_angle_of_illumination_mode",
        label: "Automatic illumination angle",
        type: "boolean",
      },
      {
        key: "synchronize_day_night_mode",
        label: "Synchronize with day/night mode",
        type: "boolean",
      },
      { key: "error", label: "Error reported", type: "boolean" },
      { key: "error_info", label: "Error details", type: "string" },
    ],
  },
  pir_sensor_configuration: {
    label: "PIR sensors",
    singular: "Sensor",
    empty: "No PIR sensors reported.",
    fields: [
      { key: "sensitivity", label: "Sensitivity", type: "number" },
      {
        key: "configurable",
        label: "Sensitivity configurable",
        type: "boolean",
      },
    ],
  },
  port_cgi: {
    label: "I/O ports",
    singular: "Port",
    empty: "No I/O ports reported.",
    named: true,
    fields: [
      { key: "direction", label: "Direction", type: "string" },
      {
        key: "input_trigger",
        label: "Input trigger condition",
        type: "string",
      },
      {
        key: "output_active",
        label: "Active output condition",
        type: "string",
      },
      { key: "configurable", label: "Configurable", type: "boolean" },
    ],
  },
  users: {
    label: "Users",
    singular: "User",
    empty: "No users reported.",
    idAsTitle: true,
    fields: userFields,
  },
  user_groups: {
    label: "Current account",
    singular: "User",
    empty: "No current account reported.",
    idAsTitle: true,
    keyIsNotId: true,
    fields: userFields,
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function display(value: unknown, field: Field): string {
  if (value === null || value === undefined || value === "")
    return "Not reported";
  if (typeof value === "boolean")
    return field.onOff ? (value ? "On" : "Off") : value ? "Yes" : "No";
  return String(value);
}

export function renderInterfaceItems(
  name: string,
  value: unknown,
  pir?: {
    enabled: boolean;
    edit: {
      id: string;
      previous: number;
      value: string;
    } | null;
    start(id: string, previous: number): void;
    change(value: string, rounded?: boolean): void;
    save(): void;
    cancel(): void;
  },
  port?: {
    enabled: boolean;
    edit: PortEdit | null;
    states?: Record<string, boolean>;
    start(
      id: string,
      configurable: boolean,
      previous: Record<string, string>,
      managedPrevious?: ManagedPortSnapshot,
    ): void;
    change(key: string, value: string): void;
    save(): void;
    cancel(): void;
    toggle(id: string, previous: boolean): void;
    toggleManaged(id: string, previous: ManagedPortSnapshot): void;
  },
) {
  const view = Object.hasOwn(itemViews, name) ? itemViews[name] : undefined;
  if (!view) return null;
  if (!isRecord(value))
    return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
  const entries: [string, Record<string, unknown>][] = [];
  const types: Record<string, Field["type"]> = { id: "string" };
  if (view.named) types.name = "string";
  for (const { key, type } of view.fields) types[key] = type;
  for (const [id, item] of Object.entries(value)) {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      (!view.keyIsNotId && item.id !== id) ||
      Object.entries(item).some(([key, field]) =>
        key === "port_settings" && name === "port_cgi"
          ? !isRecord(field) ||
            Object.values(field).some((entry) => typeof entry !== "string")
          : !Object.hasOwn(types, key) ||
            (field !== null &&
              (typeof field !== types[key] ||
                (typeof field === "number" && !Number.isFinite(field)))),
      )
    )
      return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
    entries.push([id, item]);
  }
  if (!entries.length) return html`<p>${view.empty}</p>`;

  const title = (id: string, item: Record<string, unknown>) =>
    view.idAsTitle && typeof item.id === "string" && item.id
      ? item.id
      : view.named && typeof item.name === "string" && item.name
        ? item.name
        : `${view.singular} ${id}`;
  return html`
    <h3>${view.label}</h3>
    <ul class="group-list" role="list" aria-label=${view.label}>
      ${sortByName(entries, ([id, item]) => title(id, item)).map(
        ([id, item]) => {
          const sensitivity = item.sensitivity;
          const fields = html`<dl>
            ${
              view.idAsTitle
                ? null
                : html`<dt>ID</dt>
                    <dd>${id}</dd>`
            }
            ${view.fields.map(
              (field) => html`
                <dt>${field.label}</dt>
                <dd>
                  ${
                    name === "pir_sensor_configuration" &&
                    field.key === "sensitivity" &&
                    typeof sensitivity === "number"
                      ? formatPirSensitivity(sensitivity)
                      : display(item[field.key], field)
                  }
                </dd>
              `,
            )}
            ${
              name === "port_cgi" && isRecord(item.port_settings)
                ? portSettingFields
                    .filter(
                      (field) =>
                        ![
                          "direction",
                          "input_trigger",
                          "output_active",
                        ].includes(field.key) &&
                        Object.hasOwn(item.port_settings as object, field.key),
                    )
                    .map(
                      (field) =>
                        html`<dt>${field.label}</dt>
                          <dd>
                            ${display((item.port_settings as Record<string, unknown>)[field.key], { ...field, type: "string" })}
                          </dd>`,
                    )
                : null
            }
          </dl>`;
          const managed =
            name === "io_port_management" &&
            typeof item.direction === "string" &&
            typeof item.name === "string" &&
            typeof item.normal_state === "string" &&
            typeof item.state === "string" &&
            typeof item.usage === "string" &&
            typeof item.configurable === "boolean" &&
            typeof item.readonly === "boolean"
              ? {
                  direction: item.direction,
                  name: item.name,
                  normal_state: item.normal_state,
                  state: item.state,
                  usage: item.usage,
                  configurable: item.configurable,
                  readonly: item.readonly,
                }
              : undefined;
          if (
            port &&
            (managed ||
              (name === "port_cgi" &&
                typeof item.configurable === "boolean" &&
                (item.port_settings === undefined ||
                  isRecord(item.port_settings)) &&
                Object.entries(item.port_settings ?? {}).every(
                  ([key, value]) =>
                    portSettingFields.some((field) => field.key === key) &&
                    typeof value === "string",
                ) &&
                /^(0|[1-9]\d*)$/.test(id)))
          ) {
            const settings: Record<string, string> = managed
              ? {
                  name: managed.name,
                  usage: managed.usage,
                  direction: managed.direction,
                  normal_state: managed.normal_state,
                }
              : ((item.port_settings ?? {}) as Record<string, string>);
            const editable = (
              managed ? managedPortFields : portSettingFields
            ).filter(
              ({ key }) =>
                Object.hasOwn(settings, key) &&
                (managed ||
                  item.configurable ||
                  (key !== "direction" && key !== "usage")),
            );
            const output = item.direction === "output";
            const active = managed
              ? ["open", "closed"].includes(managed.state) &&
                ["open", "closed"].includes(managed.normal_state)
                ? managed.state !== managed.normal_state
                : undefined
              : port.states?.[id];
            const enabled = port.enabled && !managed?.readonly;
            if (!editable.length && !output)
              return html`<li class="group">
                <h4>${title(id, item)}</h4>
                ${fields}
              </li>`;
            const edit = port.edit?.id === id ? port.edit : null;
            const valid = edit ? validPortChanges(edit) : true;
            return html`<li class="edit-pair">
              <div class="group">
                <div class="split">
                  <h4>${title(id, item)}</h4>
                  <div class="actions">
                    ${
                      output
                        ? html`<label>
                            <input
                              type="checkbox"
                              role="switch"
                              .checked=${active === true}
                              ?disabled=${!enabled || !!port.edit || typeof active !== "boolean"}
                              @change=${(event: Event) => {
                                const input =
                                  event.currentTarget as HTMLInputElement;
                                const previous = active;
                                input.checked = previous === true;
                                if (typeof previous === "boolean") {
                                  if (managed) port.toggleManaged(id, managed);
                                  else port.toggle(id, previous);
                                }
                              }}
                            />
                            ${typeof active === "boolean" ? "Output active" : "Output state unavailable"}
                          </label>`
                        : null
                    }
                    ${
                      !edit && editable.length
                        ? html`<axis-button
                            data-port-edit=${id}
                            ?disabled=${!enabled || !!port.edit}
                            @click=${() => port.start(id, item.configurable === true, settings, managed)}
                            >Edit configuration</axis-button
                          >`
                        : null
                    }
                  </div>
                </div>
                ${fields}
              </div>
              ${
                edit
                  ? html`<section
                      class="group"
                      aria-label=${`Port ${id} configuration controls`}
                    >
                      <form
                        @submit=${(event: SubmitEvent) => {
                          event.preventDefault();
                          port.save();
                        }}
                        @keydown=${submitOnEnter}
                      >
                        <h4>Configure port</h4>
                        ${managed ? html`<p>Changing direction or normal circuit state cancels a running sequence. Changing an output's normal state may also change its circuit.</p>` : null}
                        ${editable.map((field) =>
                          field.options
                            ? html`<label
                                >${field.label}
                                <select
                                  data-port-field
                                  ?disabled=${!enabled || (managed && field.key === "direction" && !managed.configurable)}
                                  @change=${(event: Event) => port.change(field.key, (event.target as HTMLSelectElement).value)}
                                >
                                  ${
                                    !field.options.includes(
                                      edit.values[field.key],
                                    )
                                      ? html`<option
                                          value=${edit.values[field.key]}
                                          selected
                                        >
                                          ${edit.values[field.key]}
                                        </option>`
                                      : null
                                  }
                                  ${field.options.map((option) => html`<option value=${option} ?selected=${option === edit.values[field.key]}>${option}</option>`)}
                                </select>
                              </label>`
                            : html`<label
                                >${field.label}
                                <input
                                  data-port-field
                                  type="text"
                                  inputmode=${"integer" in field && field.integer ? "numeric" : "text"}
                                  .value=${edit.values[field.key]}
                                  ?disabled=${!enabled}
                                  aria-invalid=${"integer" in field && field.integer && !/^-?\d+$/.test(edit.values[field.key])}
                                  @input=${(event: Event) => port.change(field.key, (event.target as HTMLInputElement).value)}
                                />
                              </label>`,
                        )}
                        ${message("error", !valid && "Enter valid port settings.")}
                        <div class="actions">
                          <axis-button
                            type="submit"
                            variant="brand"
                            ?disabled=${!enabled || !valid || !Object.keys(portChanges(edit)).length}
                            >Save configuration</axis-button
                          >
                          <axis-button
                            type="button"
                            ?disabled=${!enabled}
                            @click=${port.cancel}
                            >Cancel</axis-button
                          >
                        </div>
                      </form>
                    </section>`
                  : null
              }
            </li>`;
          }
          if (
            name === "pir_sensor_configuration" &&
            pir &&
            item.configurable === true &&
            typeof sensitivity === "number" &&
            sensitivity >= 0 &&
            sensitivity <= 1 &&
            Number.isSafeInteger(Number(id)) &&
            String(Number(id)) === id
          ) {
            const edit = pir.edit?.id === id ? pir.edit : null;
            const value = Number(edit?.value);
            const valid =
              Boolean(edit?.value.trim()) &&
              Number.isFinite(value) &&
              value >= 0 &&
              value <= 1;
            return html`<li class="edit-pair">
              <div class="group">
                <div class="split">
                  <h4>${title(id, item)}</h4>
                  ${
                    !edit
                      ? html`<axis-button
                          data-pir-edit=${id}
                          ?disabled=${!pir.enabled || !!pir.edit}
                          @click=${() => pir.start(id, sensitivity)}
                          >Edit sensitivity</axis-button
                        >`
                      : null
                  }
                </div>
                ${fields}
              </div>
              ${
                edit
                  ? html`<section
                      class="group"
                      aria-label=${`Sensor ${id} sensitivity controls`}
                    >
                      <form
                        @submit=${(event: SubmitEvent) => {
                          event.preventDefault();
                          pir.save();
                        }}
                        @keydown=${submitOnEnter}
                      >
                        <h4>Configure sensitivity</h4>
                        <label>
                          New sensitivity
                          <input
                            type="range"
                            data-pir-slider
                            min="0"
                            max="1"
                            step="0.01"
                            aria-label=${`Sensor ${id} sensitivity`}
                            .value=${valid ? edit.value : String(edit.previous)}
                            ?disabled=${!pir.enabled}
                            @input=${(event: Event) => pir.change((event.target as HTMLInputElement).value)}
                          />
                        </label>
                        <label>
                          Value
                          <input
                            type="text"
                            inputmode="decimal"
                            .value=${edit.value}
                            ?disabled=${!pir.enabled}
                            aria-invalid=${!valid}
                            @input=${(event: Event) => {
                              const input = event.target as HTMLInputElement;
                              const rounded =
                                /^[+-]?\d*\.\d{3,}(?:e[+-]?\d+)?$/i.test(
                                  input.value,
                                ) && Number.isFinite(Number(input.value));
                              if (rounded)
                                input.value = formatPirSensitivity(
                                  Number(input.value),
                                );
                              pir.change(input.value, rounded);
                            }}
                          />
                        </label>
                        ${message("error", !valid && "Enter a sensitivity from 0 to 1.")}
                        <div class="actions">
                          <axis-button
                            type="submit"
                            variant="brand"
                            ?disabled=${!pir.enabled || !valid || value === Number(formatPirSensitivity(edit.previous))}
                            >Save sensitivity</axis-button
                          >
                          <axis-button
                            type="button"
                            ?disabled=${!pir.enabled}
                            @click=${pir.cancel}
                            >Cancel</axis-button
                          >
                        </div>
                      </form>
                    </section>`
                  : null
              }
            </li>`;
          }
          return html`<li class="group">
            <h4>${title(id, item)}</h4>
            ${fields}
          </li>`;
        },
      )}
    </ul>
  `;
}
