/**
 * The Applications part of Updates: what the saved devices have, and which of
 * it to update.
 *
 * The server keeps what it last read from each device and compares it with its
 * package folder. This controller reads that list, asks the server to read the
 * devices again, and follows the progress until every device is read. Before an
 * update it asks each device itself, as the list may be old.
 */
import { LatestRequest } from "../controllers/latest-request";
import { observeFields } from "../controllers/observe-fields";
import type { AxisConnection } from "../data/connection";
import type {
  AcapCandidate,
  AcapUpdate,
  ApplicationOverview,
  ApplicationUpdateSelection,
  Device,
  InstalledApplication,
} from "../data/devices";
import type { Review, UpdatePart, UpdatesController } from "./updates";

export const OVERVIEW_POLL_MS = 1000;

/** One application and the devices that have it. */
export type ApplicationGroup = {
  name: string;
  title: string;
  rows: InstalledApplication[];
};

/** A device with no row of its own, or one that could not be read. */
export type OtherDevice = { device: Device; text: string; failed: boolean };

/** One update to confirm: what is sent, and what is known about its package. */
export type ReviewedApplication = {
  row: InstalledApplication;
  selection: ApplicationUpdateSelection;
  findings: AcapCandidate["findings"];
};

/** Tell one application on one device from all others. */
export function rowKey(row: InstalledApplication): string {
  return `${row.device}/${row.name}`;
}

/** Take the row's newer version from what its device answered just now. */
function review(
  row: InstalledApplication,
  installed: AcapUpdate[],
): ReviewedApplication {
  const app = installed.find((item) => item.name === row.name);
  const candidate = app?.candidates.find(
    (item) => item.package.version === row.update,
  );
  if (!app || !candidate)
    throw new Error(
      `${row.nice_name || row.name} can no longer be updated to ${row.update}. Check devices to see why.`,
    );
  return {
    row,
    selection: {
      device: row.device,
      filename: candidate.package.filename,
      digest: candidate.package.digest,
      version: app.version,
      status: app.status,
      vendor: app.vendor,
      warnings: candidate.warnings,
    },
    findings: candidate.findings,
  };
}

export class ApplicationOverviewController implements UpdatePart {
  result: ApplicationOverview | null = null;
  error = "";
  /** What the reader chose to see; null until then. */
  chosenAll: boolean | null = null;
  /** The updates the reader opted out of, by row key; replaced when changed. */
  excluded = new Set<string>();
  review: Review<ReviewedApplication> | null = null;
  /** The key of the row whose Update asked for the review, or "selected". */
  reviewedFrom = "selected";
  private readonly latest = new LatestRequest();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private shown = false;
  /** The devices have been read since the page was opened. */
  private checked = false;
  /** The device that was opened from the list, or "". */
  private opened = "";

  constructor(
    private readonly connection: AxisConnection,
    readonly updates: UpdatesController,
    changed: () => void,
  ) {
    updates.add("application", this);
    observeFields(
      this,
      ["result", "error", "chosenAll", "excluded", "review"],
      changed,
    );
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

  /** Every application with a newer package that suits its device. */
  get updatable(): InstalledApplication[] {
    return (this.result?.applications ?? []).filter((row) => row.update);
  }

  /** What Update selected updates: all of them, unless the reader opted out. */
  get selected(): InstalledApplication[] {
    return this.updatable.filter((row) => this.included(row));
  }

  included(row: InstalledApplication): boolean {
    return row.update !== "" && !this.excluded.has(rowKey(row));
  }

  include(row: InstalledApplication, included: boolean): void {
    const excluded = new Set(this.excluded);
    if (included) excluded.delete(rowKey(row));
    else excluded.add(rowKey(row));
    this.excluded = excluded;
  }

  selectAll(included: boolean): void {
    this.excluded = new Set(included ? [] : this.updatable.map(rowKey));
  }

  /** What there is to say about devices that the groups say nothing about. */
  get others(): OtherDevice[] {
    const { applications = [], devices = {} } = this.result ?? {};
    const listed = new Set(applications.map((row) => row.device));
    return this.updates.devices().flatMap((device) => {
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

  /**
   * Follow whether the list is on the page and not covered. The first time it
   * is, all devices are read; after that only the server's list is.
   */
  show(shown: boolean): void {
    if (shown === this.shown) return;
    this.shown = shown;
    if (shown) this.refresh();
    else this.stop();
  }

  connectionChanged(connected: boolean): void {
    if (!connected) this.stop();
  }

  clearReview(): void {
    this.review = null;
  }

  /** Ask the devices about one row, or all selected ones, before updating. */
  prepare = async (row?: InstalledApplication): Promise<void> => {
    this.reviewedFrom = row ? rowKey(row) : "selected";
    const chosen = row ? [row] : this.selected;
    this.review = await this.updates.prepare(
      [...new Set(chosen.map((item) => item.device))],
      async (device) => {
        const installed = await this.connection.callWS("device/acap-updates", {
          device,
        });
        return chosen
          .filter((item) => item.device === device)
          .map((item) => review(item, installed));
      },
    );
  };

  confirm = async (): Promise<void> => {
    if (!this.review) return;
    const { updates, concurrency } = this.review;
    await this.updates.start(() =>
      this.connection.callWS("updates/start-applications", {
        updates: updates.map(({ selection }) => selection),
        concurrency,
        confirmed: true,
      }),
    );
  };

  /**
   * A device's dialog opens over the list. Whatever is done there, such as an
   * update or a new password, shows when the list is back.
   */
  leaveFor(serial: string): void {
    this.opened = serial;
  }

  /** Read the list again, as when a device may have changed. */
  refresh = (): void => {
    if (!this.shown) return;
    const { opened } = this;
    this.opened = "";
    if (!this.checked) void this.check();
    // A device that was removed meanwhile has nothing to read.
    else if (this.updates.registered(opened)) void this.check(opened);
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
    if (!this.updates.connected) return;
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
