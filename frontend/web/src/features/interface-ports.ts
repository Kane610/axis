/**
 * Edits I/O port configuration and switches outputs from the interface
 * details, through the port CGI or the I/O port management API.
 */
import { LatestRequest } from "../controllers/latest-request";
import { restoreFocus } from "../components/focus";
import {
  setManagedPort,
  setPortConfiguration,
  setPortState,
  type ManagedPortSnapshot,
} from "../data/devices";
import type { InterfaceContext, InterfacesState } from "./interface-state";

export const portSettingFields: {
  key: string;
  label: string;
  options?: string[];
  integer?: boolean;
}[] = [
  { key: "direction", label: "Direction", options: ["input", "output"] },
  { key: "usage", label: "Usage" },
  { key: "input_name", label: "Input name" },
  {
    key: "input_trigger",
    label: "Input trigger condition",
    options: ["open", "closed"],
  },
  { key: "output_name", label: "Output name" },
  {
    key: "output_active",
    label: "Active output condition",
    options: ["open", "closed"],
  },
  {
    key: "output_button",
    label: "Output button",
    options: ["none", "pulse", "actinact"],
  },
  { key: "output_delay_time", label: "Output delay (seconds)", integer: true },
  {
    key: "output_mode",
    label: "Output mode",
    options: ["monostable", "bistable"],
  },
  { key: "output_pulse_time", label: "Output pulse time", integer: true },
];

export const managedPortFields = [
  { key: "name", label: "Name" },
  { key: "usage", label: "Usage" },
  { key: "direction", label: "Direction", options: ["input", "output"] },
  {
    key: "normal_state",
    label: "Normal circuit state",
    options: ["open", "closed"],
  },
];

export type PortEdit = {
  serial: string;
  id: string;
  configurable: boolean;
  previous: Record<string, string>;
  values: Record<string, string>;
  managedPrevious?: ManagedPortSnapshot;
};

export function portChanges(edit: PortEdit): Record<string, string> {
  return Object.fromEntries(
    Object.entries(edit.values).filter(
      ([key, value]) => value !== edit.previous[key],
    ),
  );
}

export function validPortChanges(edit: PortEdit): boolean {
  return Object.entries(portChanges(edit)).every(([key, value]) => {
    const field = (
      edit.managedPrevious ? managedPortFields : portSettingFields
    ).find((entry) => entry.key === key);
    return (
      !!field &&
      Object.hasOwn(edit.previous, key) &&
      (edit.configurable ||
        (key !== "direction" && (edit.managedPrevious || key !== "usage"))) &&
      (!field.options || field.options.includes(value)) &&
      (!("integer" in field) || !field.integer || /^-?\d+$/.test(value))
    );
  });
}

export class PortController {
  private readonly portActionRequest = new LatestRequest();

  constructor(private readonly context: InterfaceContext) {}

  /** Drop the open port edit; returns the state that resets it. */
  discard(): Partial<InterfacesState> {
    this.portActionRequest.cancel();
    return { portEdit: null, portMessage: "" };
  }

  edit(
    serial: string,
    id: string,
    configurable: boolean,
    previous: Record<string, string>,
    managedPrevious?: ManagedPortSnapshot,
  ): void {
    this.context.update({
      portEdit: {
        serial,
        id,
        configurable,
        previous: { ...previous },
        values: { ...previous },
        managedPrevious,
      },
      portMessage: "",
    });
    restoreFocus(
      this.context.host.updateComplete(),
      () => this.context.host.root(),
      "[data-port-form] :is(select, input)",
    );
  }

  cancel(): void {
    const id = this.context.state.portEdit?.id;
    this.context.update({ portEdit: null, portMessage: "" });
    this.focusEdit(id);
  }

  /** Focus the button that opens the editor, once the editor has closed. */
  private focusEdit(id: string | undefined, onlyIfLost = false): void {
    restoreFocus(
      this.context.host.updateComplete(),
      () => this.context.host.root(),
      {
        selector: "[data-port-edit]",
        attribute: "data-port-edit",
        value: id,
      },
      { onlyIfLost },
    );
  }

  change(key: string, value: string): void {
    const edit = this.context.state.portEdit;
    if (!edit) return;
    this.context.update({
      portEdit: { ...edit, values: { ...edit.values, [key]: value } },
      portMessage: "",
      portFailed: false,
    });
  }

  async save(): Promise<void> {
    const edit = this.context.state.portEdit;
    if (!edit || this.context.state.portPending) return;
    const settings = portChanges(edit);
    if (!Object.keys(settings).length || !validPortChanges(edit)) {
      this.context.update({
        portMessage: "Enter valid port settings.",
        portFailed: true,
      });
      return;
    }
    const name = edit.managedPrevious ? "io_port_management" : "port_cgi";
    if (this.context.views.resultStatus(edit.serial, name) !== "fresh") {
      this.context.update({
        portMessage: "Refresh the port before saving.",
        portFailed: true,
      });
      return;
    }
    this.context.update({ portPending: true, portMessage: "" });
    try {
      if (edit.managedPrevious)
        await setManagedPort(
          this.context.connection,
          edit.serial,
          edit.id,
          edit.managedPrevious,
          settings,
        );
      else
        await setPortConfiguration(
          this.context.connection,
          edit.serial,
          edit.id,
          edit.previous,
          edit.configurable,
          settings,
        );
      if (this.context.state.portEdit === edit)
        this.context.update({
          portEdit: null,
          portMessage: "Port configuration change accepted.",
          portFailed: false,
        });
    } catch (error) {
      if (this.context.state.portEdit === edit)
        this.context.update({
          portEdit: null,
          portMessage: (error as Error).message,
          portFailed: true,
        });
    } finally {
      this.context.views.invalidateResult(edit.serial, name);
      await this.context.read(edit.serial, name);
      this.context.update({ portPending: false });
      this.focusEdit(edit.id, true);
    }
  }

  async toggle(serial: string, id: string, previous: boolean): Promise<void> {
    if (
      this.context.state.portPending ||
      this.context.state.portEdit ||
      this.context.views.resultStatus(serial, "port_cgi") !== "fresh" ||
      this.context.views.data(serial).portStates?.[id] !== previous
    )
      return;
    const generation = this.portActionRequest.start();
    this.context.update({ portPending: true, portMessage: "" });
    try {
      await setPortState(this.context.connection, serial, id, previous);
      if (generation())
        this.context.update({
          portMessage: "Output change accepted.",
          portFailed: false,
        });
    } catch (error) {
      if (generation())
        this.context.update({
          portMessage: (error as Error).message,
          portFailed: true,
        });
    } finally {
      this.context.views.invalidateResult(serial, "port_cgi");
      await this.context.read(serial, "port_cgi");
      this.context.update({ portPending: false });
    }
  }

  async toggleManaged(
    serial: string,
    id: string,
    previous: ManagedPortSnapshot,
  ): Promise<void> {
    if (
      this.context.state.portPending ||
      this.context.state.portEdit ||
      this.context.views.resultStatus(serial, "io_port_management") !==
        "fresh" ||
      previous.readonly ||
      previous.direction !== "output" ||
      !["open", "closed"].includes(previous.state) ||
      !["open", "closed"].includes(previous.normal_state)
    )
      return;
    const generation = this.portActionRequest.start();
    this.context.update({ portPending: true, portMessage: "" });
    try {
      await setManagedPort(this.context.connection, serial, id, previous, {
        state: previous.state === "open" ? "closed" : "open",
      });
      if (generation())
        this.context.update({
          portMessage: "Output change accepted.",
          portFailed: false,
        });
    } catch (error) {
      if (generation())
        this.context.update({
          portMessage: (error as Error).message,
          portFailed: true,
        });
    } finally {
      this.context.views.invalidateResult(serial, "io_port_management");
      await this.context.read(serial, "io_port_management");
      this.context.update({ portPending: false });
    }
  }
}
