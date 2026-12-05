import { html } from "lit";
import { expect, test, vi } from "vitest";
import { renderInterfaceItems } from "../src/features/interface-item-views";

// Empty and raw-data templates do not need browser element registration.
vi.mock("../src/components/axis-button-list", () => ({
  sortByName: vi.fn(),
}));

const views = [
  ["io_port_management", "No I/O ports reported."],
  ["light_control", "No lights reported."],
  ["pir_sensor_configuration", "No PIR sensors reported."],
  ["port_cgi", "No I/O ports reported."],
  ["users", "No users reported."],
  ["user_groups", "No current account reported."],
] as const;

test.each(views)(
  "%s renders an empty response without a raw-data block",
  (name, message) => {
    expect(renderInterfaceItems(name, {})).toEqual(html`<p>${message}</p>`);
  },
);

test.each(views)("%s preserves unfamiliar fields as raw data", (name) => {
  const value = { 0: { id: "0", unexpected: "visible" } };
  expect(renderInterfaceItems(name, value)).toEqual(
    html`<pre>${JSON.stringify(value, null, 2)}</pre>`,
  );
});

test("PIR sensors preserve invalid sensitivity as raw data", () => {
  const value = {
    0: { id: "0", sensitivity: "invalid", configurable: false },
  };
  expect(renderInterfaceItems("pir_sensor_configuration", value)).toEqual(
    html`<pre>${JSON.stringify(value, null, 2)}</pre>`,
  );
});

test.each([
  ["users", { alice: { id: "bob", admin: true } }],
  ["user_groups", { 0: { id: 1, admin: true } }],
])("%s preserves invalid account identities as raw data", (name, value) => {
  expect(renderInterfaceItems(name, value)).toEqual(
    html`<pre>${JSON.stringify(value, null, 2)}</pre>`,
  );
});

test.each(["users", "user_groups"])(
  "%s preserves invalid permissions as raw data",
  (name) => {
    const value = {
      [name === "users" ? "alice" : "0"]: {
        id: "alice",
        ptz: "invalid",
      },
    };
    expect(renderInterfaceItems(name, value)).toEqual(
      html`<pre>${JSON.stringify(value, null, 2)}</pre>`,
    );
  },
);
