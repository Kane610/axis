/**
 * Save a discovered device, and change how Axis connects to a saved one.
 *
 * Both forms test the connection before saving changed connection details.
 * The controller owns the form state and talks to the server; the shell owns
 * the device list, the selected device, and the other open views.
 */
import type { DiscoveryState } from "../components/axis-device-list";
import { macKey } from "../mac-key";
import type { AppState } from "../controllers/app-state";
import type { AxisConnection } from "../data/connection";
import {
  configureDevice,
  fetchDeviceSettings,
  saveDevice,
  type Device,
  type DeviceConnection,
  type DeviceSettings,
  type DiscoveredDevice,
} from "../data/devices";
import type { EventsController } from "./events";

export const defaultPort = (protocol: string): number =>
  protocol === "https" ? 443 : 80;

/** The submitted port, or 0 when it is the protocol's default and was changed. */
export function submittedPort(values: FormData, original?: Device): number {
  const port = Number(values.get("port"));
  const protocol = String(values.get("web_proto") ?? "");
  if (original?.web_proto === protocol && original.port === port) return port;
  return port === defaultPort(protocol) ? 0 : port;
}

/** The connection details in a settings or registration form. */
export function connectionDraft(
  values: FormData,
  original?: Device,
): DeviceConnection {
  const text = (name: string) => String(values.get(name) ?? "");
  return {
    host: text("host"),
    port: submittedPort(values, original),
    username: text("username"),
    password: text("password"),
    web_proto: text("web_proto"),
    verify_ssl: values.has("verify_ssl"),
  };
}

/** The last connection test: running, or its result and the tested details. */
export type ConnectionTest = {
  pending: boolean;
  message?: string;
  failed?: boolean;
  draft?: DeviceConnection;
};

export type DeviceSettingsHost = {
  readonly connection: AxisConnection;
  /** Shell state: connection, selected device and view, loading, error. */
  readonly state: AppState;
  readonly events: EventsController;
  requestUpdate(): void;
  updateComplete(): Promise<unknown>;
  root(): Pick<ParentNode, "querySelector">;
  discovery(): DiscoveryState | null;
  /** Reload the device list after a device was saved. */
  refreshDevices(): Promise<void>;
  /** Replace a saved device with the server's copy after a settings change. */
  replaceDevice(serial: string, device: Device): void;
  /** Drop what was read with the old connection details and read again. */
  connectionChanged(serial: string): void;
};

export class DeviceSettingsController {
  private _registration: DiscoveredDevice | null = null;
  private _saving = false;
  private _saveError = "";
  private _settings: { serial: string; value?: DeviceSettings } | null = null;
  private _settingsPending = false;
  private _settingsError = "";
  private _connectionEdited = false;
  private _connectionTest: ConnectionTest | null = null;
  private readonly portDrafts = new WeakMap<
    HTMLSelectElement,
    { protocol: string; ports: Map<string, string> }
  >();

  constructor(private readonly host: DeviceSettingsHost) {}

  // Setting a value re-renders when it changed, like Lit's reactive state.
  private changed<T>(previous: T, next: T): T {
    if (previous !== next) this.host.requestUpdate();
    return next;
  }

  /** The discovered device being saved, or null. */
  get registration(): DiscoveredDevice | null {
    return this._registration;
  }
  set registration(value: DiscoveredDevice | null) {
    this._registration = this.changed(this._registration, value);
  }

  /** A discovered device is being saved. */
  get saving(): boolean {
    return this._saving;
  }
  set saving(value: boolean) {
    this._saving = this.changed(this._saving, value);
  }

  /** Why saving a discovered device failed. */
  get saveError(): string {
    return this._saveError;
  }
  set saveError(value: string) {
    this._saveError = this.changed(this._saveError, value);
  }

  /** The saved device whose settings are open, and its settings once read. */
  get settings(): { serial: string; value?: DeviceSettings } | null {
    return this._settings;
  }
  set settings(value: { serial: string; value?: DeviceSettings } | null) {
    this._settings = this.changed(this._settings, value);
  }

  /** Changed settings are being saved. */
  get settingsPending(): boolean {
    return this._settingsPending;
  }
  set settingsPending(value: boolean) {
    this._settingsPending = this.changed(this._settingsPending, value);
  }

  /** Why reading or saving settings failed. */
  get settingsError(): string {
    return this._settingsError;
  }
  set settingsError(value: string) {
    this._settingsError = this.changed(this._settingsError, value);
  }

  /** The connection details in the settings form differ from the saved ones. */
  get connectionEdited(): boolean {
    return this._connectionEdited;
  }
  set connectionEdited(value: boolean) {
    this._connectionEdited = this.changed(this._connectionEdited, value);
  }

  get connectionTest(): ConnectionTest | null {
    return this._connectionTest;
  }
  set connectionTest(value: ConnectionTest | null) {
    this._connectionTest = this.changed(this._connectionTest, value);
  }

  openRegistration(device: DiscoveredDevice): void {
    this.host.events.close();
    this.connectionTest = null;
    this.registration = device;
    this.saveError = "";
    this.host.state.selected = "";
  }

  /** Why the discovered device cannot be tested or saved yet, or "". */
  registrationBlock(target: DiscoveredDevice): string {
    const discovery = this.host.discovery();
    if (discovery?.status === "scanning")
      return "Wait for discovery to finish before testing the connection.";
    const mac = macKey(target.macaddress) ?? target.macaddress;
    const confirmed =
      discovery?.status === "complete" &&
      discovery.devices.some(
        (device) =>
          device.host === target.host &&
          (macKey(device.macaddress) ?? device.macaddress) === mac,
      );
    return confirmed
      ? ""
      : "This device was not confirmed. Close this form and run discovery again.";
  }

  async submitRegistration(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const form = event.currentTarget;
    if (!(form instanceof HTMLFormElement)) return;
    await this.saveRegistration(new FormData(form), () => {
      const password = form.querySelector<HTMLInputElement>(
        'input[name="password"]',
      );
      if (password) password.value = "";
    });
  }

  /**
   * Save the discovered device with the tested connection details.
   * clearPassword empties the form's password field once saving starts.
   */
  async saveRegistration(
    values: FormData,
    clearPassword: () => void = () => {},
  ): Promise<void> {
    const target = this.registration;
    if (
      !target ||
      this.registrationBlock(target) ||
      this.saving ||
      this.connectionTest?.pending
    )
      return;
    const draft = connectionDraft(values);
    if (!this.connectionVerified(draft)) return;
    clearPassword();
    this.connectionTest = null;
    this.saving = true;
    this.saveError = "";
    try {
      const serial = await saveDevice(this.host.connection, {
        ...draft,
        host: target.host,
        alias: String(values.get("alias") ?? ""),
      });
      if (this.registration !== target) return;
      this.registration = null;
      this.saving = false;
      this.host.state.selected = serial;
      this.host.state.deviceView = "Health";
      const content = this.host.root().querySelector(".dialog-content");
      if (content) content.scrollTop = 0;
      await this.host.refreshDevices();
    } catch (error) {
      if (this.registration === target)
        this.saveError = (error as Error).message;
    } finally {
      if (this.registration === target) this.saving = false;
    }
  }

  async openSettings(serial: string): Promise<void> {
    const events = this.host.events;
    if (events.selection) events.closeSelection();
    events.suspend();
    this.connectionTest = null;
    this.connectionEdited = false;
    const request = { serial };
    this.settingsError = "";
    this.settings = request;
    try {
      const value = await fetchDeviceSettings(this.host.connection, serial);
      if (this.settings !== request) return;
      this.settings = { serial, value };
      await this.host.updateComplete();
      this.host
        .root()
        .querySelector<HTMLInputElement>(".settings-form input")
        ?.focus();
    } catch (error) {
      if (this.settings === request)
        this.settingsError = (error as Error).message;
    }
  }

  async closeSettings(): Promise<void> {
    this.settings = null;
    this.connectionTest = null;
    if (this.host.events.open && this.host.state.status === "connected")
      this.host.events.start();
    await this.host.updateComplete();
    this.host
      .root()
      .querySelector<HTMLButtonElement>(".settings-trigger")
      ?.focus();
  }

  async submitSettings(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const form = event.currentTarget;
    if (!(form instanceof HTMLFormElement)) return;
    await this.saveSettings(new FormData(form));
  }

  /** Save changed settings; changed connection details must be tested first. */
  async saveSettings(values: FormData): Promise<void> {
    const target = this.settings;
    if (!target?.value || this.settingsPending || this.connectionTest?.pending)
      return;
    const draft = connectionDraft(values, target.value.device);
    if (
      this.needsConnectionTest(draft, target.value) &&
      !this.connectionVerified(draft)
    )
      return;
    this.settingsError = "";
    this.settingsPending = true;
    try {
      const result = await configureDevice(
        this.host.connection,
        target.serial,
        {
          ...draft,
          alias: String(values.get("alias") ?? ""),
        },
      );
      if (this.settings !== target) return;
      this.host.replaceDevice(target.serial, result.device);
      this.settingsPending = false;
      void this.closeSettings();
      if (result.connection_changed) this.host.connectionChanged(target.serial);
    } catch (error) {
      if (this.settings === target)
        this.settingsError = (error as Error).message;
    } finally {
      if (this.settings === target) this.settingsPending = false;
    }
  }

  async testConnection(event: Event): Promise<void> {
    const button = event.currentTarget;
    const form = button instanceof HTMLElement ? button.closest("form") : null;
    if (!form || this.connectionTest?.pending || !form.reportValidity()) return;
    await this.runConnectionTest(new FormData(form));
  }

  /** Test the connection details in the open form without saving them. */
  async runConnectionTest(values: FormData): Promise<void> {
    if (this.connectionTest?.pending) return;
    const registration = this.registration;
    const saved = this.settings?.value?.device;
    if (!registration && !saved) return;
    if (registration && this.registrationBlock(registration)) return;
    const draft = connectionDraft(values, saved);
    const request = { pending: true };
    this.connectionTest = request;
    this.settingsError = "";
    this.saveError = "";
    try {
      const serial = saved
        ? await this.host.connection.callWS("device/test-connection", {
            ...draft,
            device: saved.serial,
          })
        : await this.host.connection.callWS("devices/test-connection", draft);
      if (this.connectionTest === request) {
        this.connectionTest = {
          pending: false,
          draft,
          message: `Connection successful (serial: ${serial}).`,
        };
      }
    } catch (error) {
      if (this.connectionTest === request) {
        this.connectionTest = {
          pending: false,
          failed: true,
          message: (error as Error).message,
        };
      }
    }
  }

  /** The last successful test used exactly these connection details. */
  connectionVerified(draft: DeviceConnection): boolean {
    const verified = this.connectionTest?.draft;
    return (
      verified !== undefined &&
      JSON.stringify(verified) === JSON.stringify(draft)
    );
  }

  /** Saving these details changes how Axis connects, so test them first. */
  needsConnectionTest(
    draft: DeviceConnection,
    original: DeviceSettings,
  ): boolean {
    const { device, username } = original;
    return (
      draft.host.trim() !== device.host ||
      draft.port !== device.port ||
      draft.web_proto !== device.web_proto ||
      draft.verify_ssl !== device.verify_ssl ||
      draft.username.trim() !== username ||
      draft.password !== ""
    );
  }

  /** A connection field changed: the last test no longer applies. */
  updateConnectionTest(event: Event): void {
    if (
      this.connectionTest?.pending ||
      !(
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement
      ) ||
      event.target.name === "alias" ||
      !(event.currentTarget instanceof HTMLFormElement)
    )
      return;
    // The protocol change handler restores the port before this event reaches the form.
    if (event.type === "input" && event.target instanceof HTMLSelectElement)
      return;
    this.connectionFieldsChanged(new FormData(event.currentTarget));
  }

  /** The connection fields now hold these values: forget the last test. */
  connectionFieldsChanged(values: FormData): void {
    this.connectionTest = null;
    this.saveError = "";
    this.settingsError = "";
    const saved = this.settings?.value;
    if (saved) {
      this.connectionEdited = this.needsConnectionTest(
        connectionDraft(values, saved.device),
        saved,
      );
    }
  }

  /** Keep the port typed for each protocol while the user switches between them. */
  switchPortProtocol(event: Event, initialProtocol: string): void {
    const select = event.currentTarget;
    if (!(select instanceof HTMLSelectElement)) return;
    const port = select.form?.elements.namedItem("port");
    if (!(port instanceof HTMLInputElement)) return;
    const draft = this.portDrafts.get(select) ?? {
      protocol: initialProtocol,
      ports: new Map<string, string>(),
    };
    draft.ports.set(draft.protocol, port.value);
    draft.protocol = select.value;
    port.value =
      draft.ports.get(draft.protocol) ?? String(defaultPort(draft.protocol));
    this.portDrafts.set(select, draft);
  }
}
