import type { AxisConnection } from "../data/connection";
import {
  readInterface,
  restartDevice,
  setPirSensitivity,
  type Device,
} from "../data/devices";
import type {
  DeviceViews,
  DeviceView,
  ReadKey,
  StatusView,
} from "../controllers/device-views";

export function interfaceView(name: string): DeviceView | null {
  if (name === "applications") return "Applications";
  if (name === "api_discovery") return "APIs";
  return name === "basic_device_info" ? "Health" : null;
}

export function formatPirSensitivity(value: number): string {
  return String(Number(value.toFixed(2)));
}

type InterfacesState = {
  selected: string | null;
  detailsOpen: boolean;
  eventTopic: string | null;
  eventSearch: string;
  restartConfirming: boolean;
  restartPending: boolean;
  restartMessage: string;
  restartFailed: boolean;
  pirEdit: {
    serial: string;
    id: string;
    previous: number;
    value: string;
  } | null;
  pirPending: boolean;
  pirMessage: string;
  pirFailed: boolean;
};

type InterfacesHost = {
  select(serial: string, view: "APIs" | "Interfaces"): void;
  view(): StatusView;
  exists(serial: string): boolean;
  requestUpdate(): void;
  updateComplete(): Promise<boolean>;
  root(): Pick<ParentNode, "querySelector" | "querySelectorAll">;
  clearError(): void;
  clearLoading(): void;
  syncLoading(): void;
  openApplications(serial: string): Promise<void>;
  showView(serial: string, view: StatusView, refresh?: boolean): Promise<void>;
  invalidate(serial: string): void;
};

export class InterfacesController {
  readonly state: InterfacesState = {
    selected: null,
    detailsOpen: false,
    eventTopic: null,
    eventSearch: "",
    restartConfirming: false,
    restartPending: false,
    restartMessage: "",
    restartFailed: false,
    pirEdit: null,
    pirPending: false,
    pirMessage: "",
    pirFailed: false,
  };

  constructor(
    private readonly connection: AxisConnection,
    private readonly views: DeviceViews,
    private readonly host: InterfacesHost,
  ) {}

  update(patch: Partial<InterfacesState>): void {
    if (
      patch.detailsOpen === false ||
      ("selected" in patch && patch.selected !== this.state.selected)
    ) {
      this.state.eventTopic = null;
      this.state.eventSearch = "";
      this.state.pirEdit = null;
      this.state.pirMessage = "";
    }
    Object.assign(this.state, patch);
    this.host.syncLoading();
    this.host.requestUpdate();
  }

  readKey(name: string): ReadKey {
    return `interface:${name}`;
  }

  hide(): void {
    this.update({ detailsOpen: false });
  }

  reset(): void {
    this.update({
      selected: null,
      detailsOpen: false,
      restartConfirming: false,
      restartMessage: "",
    });
  }

  syncDialog(visible: boolean): void {
    const active = Boolean(
      visible &&
      this.state.detailsOpen &&
      this.state.selected &&
      (this.host.view() === "Interfaces" || this.host.view() === "APIs"),
    );
    this.host
      .root()
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.interface-details",
      )
      ?.syncOpen(active);
    this.host
      .root()
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.event-instance-details",
      )
      ?.syncOpen(
        active &&
          this.state.selected === "event_instances" &&
          this.state.eventTopic !== null,
      );
  }

  openEvent = (topic: string): void => {
    this.update({ eventTopic: topic });
  };

  closeEvent = (): void => {
    const topic = this.state.eventTopic;
    this.update({ eventTopic: null });
    void this.host.updateComplete().then(() => {
      const root = this.host.root();
      const button = Array.from(
        root.querySelectorAll<HTMLElement>("axis-button[data-event-topic]"),
      ).find((item) => item.dataset.eventTopic === topic);
      (
        button ??
        root.querySelector<HTMLElement>(
          "axis-dialog.interface-details axis-button",
        )
      )?.focus();
    });
  };

  show = async (
    serial: string,
    name: string,
    forceRefresh = false,
  ): Promise<void> => {
    const view = interfaceView(name);
    if (view) {
      const opening =
        view === "Applications"
          ? this.host.openApplications(serial)
          : this.host.showView(serial, view, forceRefresh);
      void this.host
        .updateComplete()
        .then(() =>
          this.host
            .root()
            .querySelector<HTMLElement>(".device-views axis-button.active")
            ?.focus(),
        );
      return opening;
    }
    const refresh =
      forceRefresh || (this.state.detailsOpen && this.state.selected === name);
    this.host.select(
      serial,
      this.host.view() === "APIs" ? "APIs" : "Interfaces",
    );
    this.update({ selected: name, detailsOpen: true });
    const key = this.readKey(name);
    if (!refresh && this.views.pending(serial, key)) return;
    if (
      !refresh &&
      (this.views.data(serial).interfaceResults?.has(name) ||
        this.views.resultRefresh(serial, name)?.error)
    ) {
      this.host.clearError();
      return;
    }
    this.host.clearError();
    await this.read(serial, name);
  };

  private async read(serial: string, name: string): Promise<void> {
    await this.views.read(
      serial,
      this.readKey(name),
      () => readInterface(this.connection, serial, name),
      (result) => {
        const interfaceResults = new Map(
          this.views.data(serial).interfaceResults,
        );
        interfaceResults.set(name, result);
        this.views.setData(serial, {
          ...this.views.data(serial),
          interfaceResults,
        });
      },
      () => this.host.exists(serial),
    );
  }

  editPir(serial: string, id: string, previous: number): void {
    this.update({
      pirEdit: {
        serial,
        id,
        previous,
        value: formatPirSensitivity(previous),
      },
      pirMessage: "",
    });
    void this.host
      .updateComplete()
      .then(() =>
        this.host
          .root()
          .querySelector<HTMLInputElement>("[data-pir-slider]")
          ?.focus(),
      );
  }

  cancelPir(): void {
    const id = this.state.pirEdit?.id;
    this.update({ pirEdit: null, pirMessage: "" });
    void this.host.updateComplete().then(() =>
      Array.from(
        this.host.root().querySelectorAll<HTMLElement>("[data-pir-edit]"),
      )
        .find((button) => button.dataset.pirEdit === id)
        ?.focus(),
    );
  }

  changePir(value: string, rounded = false): void {
    if (!this.state.pirEdit) return;
    this.state.pirEdit.value = value;
    this.update({
      pirMessage: rounded ? "Sensitivity rounded to two decimal places." : "",
      pirFailed: false,
    });
  }

  async savePir(): Promise<void> {
    const edit = this.state.pirEdit;
    if (!edit || this.state.pirPending) return;
    const value = Number(edit.value);
    if (
      !edit.value.trim() ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 1
    ) {
      this.update({
        pirMessage: "Enter a sensitivity from 0 to 1.",
        pirFailed: true,
      });
      return;
    }
    if (
      this.views.resultStatus(edit.serial, "pir_sensor_configuration") !==
      "fresh"
    ) {
      this.update({
        pirMessage: "Refresh the sensor before saving.",
        pirFailed: true,
      });
      return;
    }
    this.update({ pirPending: true, pirMessage: "" });
    try {
      await setPirSensitivity(
        this.connection,
        edit.serial,
        Number(edit.id),
        edit.previous,
        value,
      );
      if (this.state.pirEdit === edit)
        this.update({
          pirEdit: null,
          pirMessage:
            "Sensitivity change accepted. The device may round the value.",
          pirFailed: false,
        });
    } catch (error) {
      if (this.state.pirEdit === edit)
        this.update({
          pirEdit: null,
          pirMessage: (error as Error).message,
          pirFailed: true,
        });
    } finally {
      this.views.invalidateResult(edit.serial, "pir_sensor_configuration");
      await this.read(edit.serial, "pir_sensor_configuration");
      this.update({ pirPending: false });
    }
  }

  close = (): void => {
    const name = this.state.selected;
    this.hide();
    void this.host.updateComplete().then(() =>
      Array.from(
        this.host
          .root()
          .querySelectorAll<HTMLElement>("axis-button[data-interface]"),
      )
        .find((button) => button.dataset.interface === name)
        ?.focus(),
    );
  };

  restart = async (device: Device): Promise<void> => {
    if (this.state.restartPending || !this.state.restartConfirming) return;
    this.update({ restartPending: true, restartMessage: "" });
    this.host.clearLoading();
    try {
      await restartDevice(this.connection, device.serial);
      this.update({
        restartMessage: "Restart requested.",
        restartFailed: false,
      });
    } catch (error) {
      this.update({
        restartMessage: (error as Error).message,
        restartFailed: true,
      });
    } finally {
      this.host.invalidate(device.serial);
      this.update({
        selected: null,
        restartConfirming: false,
        restartPending: false,
      });
    }
  };
}
