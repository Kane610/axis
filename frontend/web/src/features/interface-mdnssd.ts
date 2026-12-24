/**
 * Edits a device's mDNS-SD settings and runs mDNS-SD scans from the interface
 * details.
 */
import { restoreFocus } from "../components/focus";
import { LatestRequest } from "../controllers/latest-request";
import {
  discoverMdnsSd,
  setMdnsSdSetting,
  type MdnsSdSettings,
} from "../data/devices";
import type { InterfaceContext, InterfacesState } from "./interface-state";

export function mdnsSdSettings(value: unknown): MdnsSdSettings | null {
  if (!value || typeof value !== "object" || !("0" in value)) return null;
  const item = value["0"];
  if (
    !item ||
    typeof item !== "object" ||
    !("enabled" in item) ||
    !("friendly_name" in item) ||
    typeof item.enabled !== "boolean" ||
    typeof item.friendly_name !== "string"
  )
    return null;
  return { enabled: item.enabled, friendly_name: item.friendly_name };
}

export class MdnsSdController {
  private readonly mdnsScanRequest = new LatestRequest();

  constructor(private readonly context: InterfaceContext) {}

  /** Drop the open edit and scan; returns the state that resets them. */
  discard(): Partial<InterfacesState> {
    this.mdnsScanRequest.cancel();
    return {
      mdnsEdit: null,
      mdnsMessage: "",
      mdnsScanServices: "",
      mdnsScanSeconds: "5",
      mdnsScanConfirming: false,
      mdnsScanError: "",
      mdnsScanResults: null,
    };
  }

  change(
    serial: string,
    previous: MdnsSdSettings,
    change:
      | { field: "enabled"; value: boolean }
      | { field: "friendly_name"; value: string },
  ): void {
    const current =
      this.context.state.mdnsEdit?.serial === serial
        ? this.context.state.mdnsEdit
        : null;
    const snapshot = current?.previous ?? { ...previous };
    const values = {
      ...(current?.values ?? snapshot),
      [change.field]: change.value,
    };
    this.context.update({
      mdnsEdit:
        values.enabled === snapshot.enabled &&
        values.friendly_name === snapshot.friendly_name
          ? null
          : { serial, previous: snapshot, values, conflict: false },
      mdnsMessage: "",
    });
  }

  cancel = (): void => {
    const edit = this.context.state.mdnsEdit;
    const field =
      edit && edit.values.enabled !== edit.previous.enabled
        ? "enabled"
        : "friendly_name";
    this.context.update({ mdnsEdit: null, mdnsMessage: "" });
    restoreFocus(
      this.context.host.updateComplete(),
      () => this.context.host.root(),
      `[data-mdns-field="${field}"]`,
    );
  };

  async save(field: "enabled" | "friendly_name"): Promise<void> {
    const edit = this.context.state.mdnsEdit;
    const name = "device_configuration.mdnssd";
    if (
      !edit ||
      edit.conflict ||
      edit.values[field] === edit.previous[field] ||
      this.context.state.mdnsPending
    )
      return;
    if (this.context.views.resultStatus(edit.serial, name) !== "fresh") {
      this.context.update({
        mdnsMessage: "Refresh mDNS-SD settings before saving.",
        mdnsFailed: true,
      });
      return;
    }
    this.context.update({ mdnsPending: true, mdnsMessage: "" });
    try {
      await setMdnsSdSetting(
        this.context.connection,
        edit.serial,
        field,
        edit.previous,
        edit.values[field],
      );
      if (this.context.state.mdnsEdit === edit)
        this.context.update({
          mdnsMessage: "mDNS-SD change accepted.",
          mdnsFailed: false,
        });
    } catch (error) {
      if (this.context.state.mdnsEdit === edit)
        this.context.update({
          mdnsMessage: (error as Error).message,
          mdnsFailed: true,
        });
    } finally {
      this.context.views.invalidateResult(edit.serial, name);
      await this.context.read(edit.serial, name);
      if (this.context.state.mdnsEdit === edit) {
        const other = field === "enabled" ? "friendly_name" : "enabled";
        const otherChanged = edit.values[other] !== edit.previous[other];
        const current = mdnsSdSettings(
          this.context.views.data(edit.serial).interfaceResults?.get(name),
        );
        if (!otherChanged) {
          this.context.update({ mdnsEdit: null });
        } else if (
          current &&
          this.context.views.resultStatus(edit.serial, name) === "fresh" &&
          current[other] === edit.previous[other]
        ) {
          this.context.update({
            mdnsEdit: {
              serial: edit.serial,
              previous: { ...current },
              values: { ...current, [other]: edit.values[other] },
              conflict: false,
            },
          });
        } else {
          this.context.update({
            mdnsEdit: {
              ...edit,
              values: current
                ? { ...current, [other]: edit.values[other] }
                : edit.values,
              conflict: true,
            },
            mdnsMessage: `${this.context.state.mdnsFailed ? `${this.context.state.mdnsMessage} ` : ""}Another unsaved change needs review. Discard it and review the current settings before editing again.`,
            mdnsFailed: true,
          });
        }
      }
      this.context.update({ mdnsPending: false });
      restoreFocus(
        this.context.host.updateComplete(),
        () => this.context.host.root(),
        `[data-mdns-field="${field}"]`,
        { onlyIfLost: true },
      );
    }
  }

  async scan(serial: string): Promise<void> {
    const seconds = Number(this.context.state.mdnsScanSeconds);
    if (
      this.context.state.mdnsScanPending ||
      !this.context.state.mdnsScanConfirming ||
      !/^\d+$/.test(this.context.state.mdnsScanSeconds) ||
      !Number.isInteger(seconds) ||
      seconds < 1 ||
      seconds > 15
    )
      return;
    const services = this.context.state.mdnsScanServices
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const generation = this.mdnsScanRequest.start();
    this.context.update({
      mdnsScanPending: true,
      mdnsScanSerial: serial,
      mdnsScanConfirming: false,
      mdnsScanError: "",
      mdnsScanResults: null,
    });
    try {
      const results = await discoverMdnsSd(
        this.context.connection,
        serial,
        services,
        seconds,
      );
      if (generation()) this.context.update({ mdnsScanResults: results });
    } catch (error) {
      if (generation())
        this.context.update({ mdnsScanError: (error as Error).message });
    } finally {
      this.context.update({ mdnsScanPending: false, mdnsScanSerial: null });
    }
  }
}
