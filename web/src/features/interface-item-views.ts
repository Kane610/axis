import { html } from "lit";
import { sortByName } from "../components/axis-button-list";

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

export function renderInterfaceItems(name: string, value: unknown) {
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
      Object.entries(item).some(
        ([key, field]) =>
          !Object.hasOwn(types, key) ||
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
    <ul class="interface-item-list" role="list" aria-label=${view.label}>
      ${sortByName(entries, ([id, item]) => title(id, item)).map(
        ([id, item]) => {
          return html`<li>
            <h4>${title(id, item)}</h4>
            <dl>
              ${
                view.idAsTitle
                  ? null
                  : html`<dt>ID</dt>
                      <dd>${id}</dd>`
              }
              ${view.fields.map(
                (field) => html`
                  <dt>${field.label}</dt>
                  <dd>${display(item[field.key], field)}</dd>
                `,
              )}
            </dl>
          </li>`;
        },
      )}
    </ul>
  `;
}
