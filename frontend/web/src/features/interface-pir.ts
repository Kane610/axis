/**
 * Edits the sensitivity of a device's PIR sensors from the interface details.
 */
import { restoreFocus } from "../components/focus";
import { setPirSensitivity } from "../data/devices";
import type { InterfaceContext, InterfacesState } from "./interface-state";

export function formatPirSensitivity(value: number): string {
  return String(Number(value.toFixed(2)));
}

export class PirController {
  constructor(private readonly context: InterfaceContext) {}

  /** Drop the open sensitivity edit; returns the state that resets it. */
  discard(): Partial<InterfacesState> {
    return { pirEdit: null, pirMessage: "" };
  }

  edit(serial: string, id: string, previous: number): void {
    this.context.update({
      pirEdit: {
        serial,
        id,
        previous,
        value: formatPirSensitivity(previous),
      },
      pirMessage: "",
    });
    restoreFocus(
      this.context.host.updateComplete(),
      () => this.context.host.root(),
      "[data-pir-slider]",
    );
  }

  cancel(): void {
    const id = this.context.state.pirEdit?.id;
    this.context.update({ pirEdit: null, pirMessage: "" });
    this.focusEdit(id);
  }

  /** Focus the button that opens the editor, once the editor has closed. */
  private focusEdit(id: string | undefined, onlyIfLost = false): void {
    restoreFocus(
      this.context.host.updateComplete(),
      () => this.context.host.root(),
      {
        selector: "[data-pir-edit]",
        attribute: "data-pir-edit",
        value: id,
      },
      { onlyIfLost },
    );
  }

  change(value: string, rounded = false): void {
    const edit = this.context.state.pirEdit;
    if (!edit) return;
    this.context.update({
      pirEdit: { ...edit, value },
      pirMessage: rounded ? "Sensitivity rounded to two decimal places." : "",
      pirFailed: false,
    });
  }

  async save(): Promise<void> {
    const edit = this.context.state.pirEdit;
    if (!edit || this.context.state.pirPending) return;
    const value = Number(edit.value);
    if (
      !edit.value.trim() ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 1
    ) {
      this.context.update({
        pirMessage: "Enter a sensitivity from 0 to 1.",
        pirFailed: true,
      });
      return;
    }
    if (
      this.context.views.resultStatus(
        edit.serial,
        "pir_sensor_configuration",
      ) !== "fresh"
    ) {
      this.context.update({
        pirMessage: "Refresh the sensor before saving.",
        pirFailed: true,
      });
      return;
    }
    this.context.update({ pirPending: true, pirMessage: "" });
    try {
      await setPirSensitivity(
        this.context.connection,
        edit.serial,
        Number(edit.id),
        edit.previous,
        value,
      );
      if (this.context.state.pirEdit === edit)
        this.context.update({
          pirEdit: null,
          pirMessage:
            "Sensitivity change accepted. The device may round the value.",
          pirFailed: false,
        });
    } catch (error) {
      if (this.context.state.pirEdit === edit)
        this.context.update({
          pirEdit: null,
          pirMessage: (error as Error).message,
          pirFailed: true,
        });
    } finally {
      this.context.views.invalidateResult(
        edit.serial,
        "pir_sensor_configuration",
      );
      await this.context.read(edit.serial, "pir_sensor_configuration");
      this.context.update({ pirPending: false });
      this.focusEdit(edit.id, true);
    }
  }
}
