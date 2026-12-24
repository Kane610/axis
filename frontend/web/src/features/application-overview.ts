/**
 * The applications on all saved devices, shown in Updates.
 *
 * The server keeps what it last read from each device and compares it with its
 * package folder. This controller reads that list, asks the server to read the
 * devices again, and follows the progress until every device is read.
 */
import { LatestRequest } from "../controllers/latest-request";
import { observeFields } from "../controllers/observe-fields";
import type { AxisConnection } from "../data/connection";
import type {
  ApplicationOverview,
  Device,
  InstalledApplication,
} from "../data/devices";

export const OVERVIEW_POLL_MS = 1000;

export type ApplicationOverviewHost = {
  requestUpdate(): void;
  connected(): boolean;
  /** The saved devices, in the order they are listed. */
  devices(): Device[];
};

/** One application and the devices that have it. */
export type ApplicationGroup = {
  name: string;
  title: string;
  rows: InstalledApplication[];
};

/** A device with no row of its own, or one that could not be read. */
export type OtherDevice = { device: Device; text: string; failed: boolean };

export class ApplicationOverviewController {
  result: ApplicationOverview | null = null;
  error = "";
  /** What the reader chose to see; null until then. */
  chosenAll: boolean | null = null;
  private readonly latest = new LatestRequest();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private shown = false;
  /** The devices have been read since the page was opened. */
  private checked = false;
  /** The device that was opened from the list, or "". */
  private opened = "";

  constructor(
    private readonly connection: AxisConnection,
    private readonly host: ApplicationOverviewHost,
  ) {
    observeFields(this, ["result", "error", "chosenAll"], () =>
      host.requestUpdate(),
    );
  }

  get connected(): boolean {
    return this.host.connected();
  }

  /** Every application, instead of those with a newer package for a device. */
  get showAll(): boolean {
    return this.chosenAll ?? !this.result?.folder;
  }

  /** The applications to show, sorted by name as the server sorts them. */
  get groups(): ApplicationGroup[] {
    const groups = new Map<string, ApplicationGroup>();
    for (const row of this.result?.applications ?? []) {
      if (!this.showAll && !row.update) continue;
      const group = groups.get(row.name);
      if (group) group.rows.push(row);
      else
        groups.set(row.name, {
          name: row.name,
          title: row.nice_name || row.name,
          rows: [row],
        });
    }
    return [...groups.values()];
  }

  /** What there is to say about devices that the groups say nothing about. */
  get others(): OtherDevice[] {
    const { applications = [], devices = {} } = this.result ?? {};
    const listed = new Set(applications.map((row) => row.device));
    return this.host.devices().flatMap((device) => {
      const state = devices[device.serial];
      if (state?.error)
        return [{ device, text: state.error, failed: state.supported }];
      if (listed.has(device.serial)) return [];
      const text = state?.read_at
        ? "No applications are installed."
        : "Not read yet.";
      return [{ device, text, failed: false }];
    });
  }

  /** When the device that was read longest ago was read. */
  get oldestRead(): number | null {
    const times = Object.values(this.result?.devices ?? {}).flatMap(
      ({ read_at }) => (read_at === null ? [] : [read_at]),
    );
    return times.length ? Math.min(...times) : null;
  }

  registered(serial: string): Device | undefined {
    return this.host.devices().find((device) => device.serial === serial);
  }

  /**
   * Follow whether the list is on the page and not covered. The first time it
   * is, all devices are read; after that only the server's list is.
   */
  show(shown: boolean): void {
    if (shown === this.shown) return;
    this.shown = shown;
    if (shown) this.resume();
    else this.stop();
  }

  connectionChanged(connected: boolean): void {
    if (connected) this.resume();
    else this.stop();
  }

  /**
   * A device's dialog opens over the list. Whatever is done there, such as an
   * update or a new password, shows when the list is back.
   */
  leaveFor(serial: string): void {
    this.opened = serial;
  }

  /** Read the list again, as when a device may have changed. */
  resume = (): void => {
    if (!this.shown) return;
    const { opened } = this;
    this.opened = "";
    if (!this.checked) void this.check();
    // A device that was removed meanwhile has nothing to read.
    else if (this.registered(opened)) void this.check(opened);
    else void this.load();
  };

  load = (): Promise<void> =>
    this.request(() => this.connection.callWS("applications/overview", {}));

  /** Ask the server to read all devices, or one, and follow its progress. */
  check = (device?: string): Promise<void> =>
    this.request(async () => {
      const result = await this.connection.callWS(
        "applications/check",
        device ? { device } : {},
      );
      if (!device) this.checked = true;
      return result;
    });

  private async request(
    read: () => Promise<ApplicationOverview>,
  ): Promise<void> {
    if (!this.connected) return;
    clearTimeout(this.timer);
    const current = this.latest.start();
    try {
      const result = await read();
      if (!current()) return;
      this.result = result;
      this.error = "";
      if (result.remaining)
        this.timer = setTimeout(() => void this.load(), OVERVIEW_POLL_MS);
    } catch (error) {
      if (current()) this.error = (error as Error).message;
    }
  }

  private stop(): void {
    clearTimeout(this.timer);
    this.latest.cancel();
  }
}
