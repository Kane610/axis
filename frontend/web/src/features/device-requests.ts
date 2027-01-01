/**
 * Shows the requests the server sent to the selected device, so a developer
 * can see exactly which VAPIX calls an action made and what the device
 * answered. The list lives on the server, which records the requests of every
 * command; this controller only reads it, every two seconds while the panel
 * is open and on the page and the server is connected, and can ask the server
 * to clear it.
 */
import type { AxisConnection } from "../data/connection";
import type { DeviceRequest } from "../data/devices";
import { clearDeviceRequests, fetchDeviceRequests } from "../data/devices";
import { LatestRequest } from "../controllers/latest-request";
import { observeFields } from "../controllers/observe-fields";

export const REQUEST_POLL_MS = 2000;

export type DeviceRequestsHost = {
  requestUpdate(): void;
  connected(): boolean;
};

export class DeviceRequestsController {
  open = false;
  serial = "";
  /** The device's recorded requests, newest first. */
  entries: DeviceRequest[] = [];
  error = "";
  private readonly request = new LatestRequest();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private shown = true;

  constructor(
    private readonly connection: AxisConnection,
    private readonly host: DeviceRequestsHost,
  ) {
    observeFields(this, ["open", "serial", "entries", "error"], () =>
      host.requestUpdate(),
    );
  }

  /** Follow the panel's open state for this device. */
  toggle(serial: string, open: boolean): void {
    if (serial !== this.serial) this.reset();
    this.serial = serial;
    this.open = open;
    if (open) void this.load();
    else this.stop();
  }

  /** Read again now, for example after reconnecting. */
  resume(): void {
    if (this.open && this.serial && this.shown) void this.load();
  }

  /** Follow whether the panel is on the page. It stays open while it is not. */
  show(shown: boolean): void {
    if (shown === this.shown) return;
    this.shown = shown;
    if (shown) this.resume();
    else this.stop();
  }

  /** Stop reading and forget the device, as when the device dialog closes. */
  reset(): void {
    this.stop();
    this.open = false;
    this.serial = "";
    this.entries = [];
    this.error = "";
  }

  async clear(): Promise<void> {
    const serial = this.serial;
    if (!serial || !this.host.connected()) return;
    const current = this.request.start();
    try {
      await clearDeviceRequests(this.connection, serial);
      if (current()) {
        this.entries = [];
        this.error = "";
      }
    } catch (error) {
      if (current()) this.error = (error as Error).message;
    } finally {
      if (current()) this.schedule();
    }
  }

  private async load(): Promise<void> {
    this.stop();
    const serial = this.serial;
    if (!this.host.connected()) return;
    const current = this.request.start();
    try {
      const entries = await fetchDeviceRequests(this.connection, serial);
      if (current()) {
        this.entries = entries.slice().reverse();
        this.error = "";
      }
    } catch (error) {
      if (current()) this.error = (error as Error).message;
    } finally {
      if (current()) this.schedule();
    }
  }

  private schedule(): void {
    clearTimeout(this.timer);
    if (this.open && this.host.connected())
      this.timer = setTimeout(() => void this.load(), REQUEST_POLL_MS);
  }

  private stop(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.request.cancel();
  }
}
