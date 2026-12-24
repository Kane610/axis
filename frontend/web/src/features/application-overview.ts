/**
 * The Applications part of Updates: what the saved devices have, and which of
 * it to update.
 *
 * The server keeps what it last read from each device and compares it with its
 * package folder. This controller reads that list, asks the server to read the
 * devices again, and follows the progress until every device is read. Before an
 * update it asks each device itself, as the list may be old.
 */
import { compareApplicationVersions } from "../application-versions";
import type { SelectorOption } from "../components/selector";
import { LatestRequest } from "../controllers/latest-request";
import { observeFields } from "../controllers/observe-fields";
import type { AxisConnection } from "../data/connection";
import type {
  AcapCandidate,
  ApplicationOverview,
  ApplicationUpdateSelection,
  Device,
  InstalledApplication,
  PackageChoice,
} from "../data/devices";
import { joinFacts } from "../format";
import type {
  LeaveOut,
  Review,
  UpdatePart,
  UpdatesController,
} from "./updates";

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
  /** Such as "People Counter on Front door". */
  title: string;
  selection: ApplicationUpdateSelection;
  /** The version of the package. */
  version: string;
  findings: AcapCandidate["findings"];
  /** The ones that also count if the application is removed first. */
  installFindings: AcapCandidate["findings"];
};

/** The same release has a file for each architecture, but one key. */
function releaseKey({ version, vendor }: PackageChoice): string {
  return `${version} ${vendor}`;
}

/**
 * Name a package by its version, and by its vendor when that needs caution or
 * when another vendor has the same version.
 */
export function choiceLabel(choice: PackageChoice, among: PackageChoice[]) {
  const twin = among.some(
    (other) => other !== choice && other.version === choice.version,
  );
  return joinFacts(choice.version, (twin || choice.caution) && choice.vendor);
}

/** Tell one application on one device from all others. */
export function rowKey(row: InstalledApplication): string {
  return `${row.device}/${row.name}`;
}

export class ApplicationOverviewController implements UpdatePart {
  result: ApplicationOverview | null = null;
  error = "";
  /** What the reader chose to see; null until then. */
  chosenAll: boolean | null = null;
  /** Whether rows are selected, also those that are read later. */
  selectsRows = true;
  /** The rows that the reader chose otherwise for, by key; replaced when changed. */
  chosen = new Map<string, boolean>();
  /** The package files that the reader chose, by row key; replaced when changed. */
  files = new Map<string, string>();
  /** Remove an application first if its device refuses the vendor's package. */
  replace = false;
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
      [
        "result",
        "error",
        "chosenAll",
        "selectsRows",
        "chosen",
        "files",
        "replace",
        "review",
      ],
      changed,
    );
  }

  /** Every application, instead of those with a newer package for a device. */
  get showAll(): boolean {
    return this.chosenAll ?? !this.result?.folder;
  }

  /** The rows that the search keeps, by their application or their device. */
  private get found(): InstalledApplication[] {
    return (this.result?.applications ?? []).filter((row) =>
      this.updates.finds(row.device, row.nice_name, row.name),
    );
  }

  /** The applications to show, sorted by name as the server sorts them. */
  get groups(): ApplicationGroup[] {
    const groups = new Map<string, ApplicationGroup>();
    for (const row of this.found) {
      if (!this.showAll && !row.choices.length) continue;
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

  /**
   * The package a row is updated with: the one the reader chose, or the newest
   * that needs no caution. A package from another vendor is never the default.
   */
  packageFor(row: InstalledApplication): PackageChoice | null {
    const file = this.files.get(rowKey(row));
    return (
      row.choices.find((choice) => choice.filename === file) ??
      row.choices.find((choice) => !choice.caution) ??
      null
    );
  }

  /** Choose a package for a row, which also selects the row. */
  choose(row: InstalledApplication, filename: string): void {
    this.files = new Map(this.files).set(rowKey(row), filename);
    this.include(row, true);
  }

  /**
   * The releases to choose from for a whole group, the newest first. There are
   * none unless several devices have something to choose.
   */
  groupChoices(group: ApplicationGroup): SelectorOption[] {
    const rows = group.rows.filter((row) => row.choices.length);
    const releases = new Map<string, PackageChoice>();
    for (const choice of rows.flatMap((row) => row.choices)) {
      const key = releaseKey(choice);
      // A release may need caution on some of the devices only.
      if (!releases.get(key)?.caution) releases.set(key, choice);
    }
    if (rows.length < 2 || (releases.size < 2 && rows.every(this.hasDefault)))
      return [];
    const choices = [...releases.values()].sort(
      (a, b) =>
        compareApplicationVersions(a.version, b.version) ||
        Number(a.caution !== "") - Number(b.caution !== ""),
    );
    return choices.map((choice) => ({
      value: releaseKey(choice),
      label: choiceLabel(choice, choices),
    }));
  }

  private hasDefault = (row: InstalledApplication): boolean =>
    row.choices.some((choice) => !choice.caution);

  /** The release that every row of a group is updated with, or "". */
  groupChoice(group: ApplicationGroup): string {
    const keys = group.rows
      .filter((row) => row.choices.length)
      .map((row) => this.packageFor(row))
      .map((choice) => (choice ? releaseKey(choice) : ""));
    return keys.every((key) => key === keys[0]) ? keys[0] : "";
  }

  /** Choose a release for the devices of a group that can have it. */
  chooseForAll(group: ApplicationGroup, key: string): void {
    for (const row of group.rows) {
      const choice = row.choices.find((item) => releaseKey(item) === key);
      if (choice) this.choose(row, choice.filename);
    }
  }

  /** What Update selected updates: all that is found, unless the reader opted out. */
  get selected(): InstalledApplication[] {
    return this.found.filter((row) => this.included(row));
  }

  included(row: InstalledApplication): boolean {
    return (
      this.packageFor(row) !== null &&
      (this.chosen.get(rowKey(row)) ?? this.selectsRows)
    );
  }

  include(row: InstalledApplication, included: boolean): void {
    this.chosen = new Map(this.chosen).set(rowKey(row), included);
  }

  /**
   * Select every row or none. All rows get their default package again, so that
   * nothing that needs a caution is among them. Rows may still be on their way.
   * During a search, only the rows that it keeps change.
   */
  selectAll(included: boolean): void {
    if (!this.updates.search.trim()) {
      this.selectsRows = included;
      this.chosen = new Map();
      if (included) this.files = new Map();
      return;
    }
    const files = new Map(this.files);
    const chosen = new Map(this.chosen);
    for (const row of this.found) {
      if (included) files.delete(rowKey(row));
      chosen.set(rowKey(row), included);
    }
    this.files = files;
    this.chosen = chosen;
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

  /** Name an application on its device. */
  title(row: InstalledApplication): string {
    return `${row.nice_name || row.name} on ${this.updates.name(row.device)}`;
  }

  /** Ask the devices about one row, or all selected ones, before updating. */
  prepare = async (row?: InstalledApplication): Promise<void> => {
    this.review = null;
    this.reviewedFrom = row ? rowKey(row) : "selected";
    this.replace = false;
    const rows = row ? [row] : this.selected;
    const review = await this.updates.prepare(
      [...new Set(rows.map((item) => item.device))],
      (device, leaveOut) =>
        this.ask(
          device,
          rows.filter((item) => item.device === device),
          leaveOut,
        ),
    );
    // One that was cancelled ends late, and must not take away the next one.
    if (review) this.review = review;
  };

  /**
   * Ask a device what the chosen packages would replace. A package that is not
   * among its choices any longer is left out, as the list may be old.
   */
  private async ask(
    device: string,
    rows: InstalledApplication[],
    leaveOut: LeaveOut,
  ): Promise<ReviewedApplication[]> {
    const installed = await this.connection.callWS("device/acap-updates", {
      device,
    });
    return rows.flatMap((row) => {
      const chosen = this.packageFor(row);
      const app = installed.find((item) => item.name === row.name);
      const candidate =
        app?.choices.some(({ filename }) => filename === chosen?.filename) &&
        app.candidates.find(
          (item) => item.package.filename === chosen?.filename,
        );
      if (!app || !candidate) {
        leaveOut(
          this.title(row),
          [
            `Version ${chosen?.version} is no longer an update for it.`,
            app?.reason,
          ]
            .filter(Boolean)
            .join(" "),
        );
        return [];
      }
      const { findings, warnings, package: file, replacement } = candidate;
      return {
        title: this.title(row),
        selection: {
          device,
          filename: file.filename,
          digest: file.digest,
          version: app.version,
          status: app.status,
          vendor: app.vendor,
          warnings,
          install_warnings: replacement?.warnings ?? [],
        },
        version: file.version,
        findings,
        installFindings: replacement?.findings ?? [],
      };
    });
  }

  confirm = async (): Promise<void> => {
    if (!this.review) return;
    const { updates, concurrency } = this.review;
    await this.updates.start(() =>
      this.connection.callWS("updates/start-applications", {
        updates: updates.map(({ selection }) => selection),
        concurrency,
        replace: this.replace,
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
