import { observeFields } from "../controllers/observe-fields";
import { LatestRequest } from "../controllers/latest-request";
import type { AxisConnection } from "../data/connection";
import type {
  Device,
  FirmwareCatalog,
  FirmwareImage,
  FirmwareMatch,
  FirmwareUpdateJob,
  FirmwareUpdateProgress,
  FirmwareUpdateSelection,
} from "../data/devices";
import { deviceName } from "../device-name";
import { OnlineFirmwareController } from "./firmware-online";
import { newerFirst } from "./firmware-versions";

type UpdatesHost = {
  requestUpdate(): void;
  devices(): Device[];
  catalog(): FirmwareCatalog | null;
  refreshCatalog(): Promise<void>;
  focusTrigger(): void;
};

export const terminal = new Set<FirmwareUpdateJob["stage"]>([
  "updated",
  "awaiting_commit",
  "failed",
  "unknown",
  "skipped",
]);

function newest(matches: FirmwareMatch[]): FirmwareImage | null {
  return (
    matches
      .filter((match) => match.comparison === "newer")
      .map((match) => match.image)
      .sort(
        (a, b) =>
          newerFirst(a.version, b.version) ||
          a.filename.localeCompare(b.filename),
      )[0] ?? null
  );
}

type FirmwareChoice = { image: FirmwareImage | null; included: boolean };

/** Devices of one model, which share online results, releases and downloads. */
export type ModelGroup = { model: string; devices: Device[] };

/** Compare models the way the server does: without "AXIS", case or underscores. */
function modelKey(model: string): string {
  return model
    .replace(/^AXIS /, "")
    .replaceAll("_", " ")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");
}

export class FirmwareUpdatesController {
  readonly online: OnlineFirmwareController;
  open = false;
  /** The part of the Updates dialog that is shown. */
  part: "firmware" | "applications" = "firmware";
  connected = false;
  showAll = false;
  mode: "sequential" | "parallel" = "sequential";
  limit = "2";
  pending = false;
  error = "";
  progressError = "";
  review: FirmwareUpdateSelection[] | null = null;
  reviewConcurrency = 1;
  progress: FirmwareUpdateProgress | null = null;
  /** The image chosen for each device; replaced, never changed in place. */
  choices = new Map<string, FirmwareChoice>();
  private readonly latest = new LatestRequest();
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Server clock minus local clock, for elapsed times. */
  clockOffset = 0;
  /** Progress may be out of date until the server answers again. */
  uncertain = false;
  /**
   * When progress was last polled. It changes on every poll, even a failed
   * one, so running jobs' elapsed times keep counting.
   */
  polledAt = 0;
  private progressRead: Promise<void> | null = null;
  private revision = -1;
  /** The device selection is shown instead of finished progress. */
  selection = false;
  /** The finished batch the user has dismissed. */
  acknowledged = "";

  get batchKey(): string {
    return this.progress?.jobs.map((job) => job.id).join(",") ?? "";
  }
  get batchView(): boolean {
    return Boolean(this.batchKey) && (this.running || !this.selection);
  }
  get finished(): number {
    return (
      this.progress?.jobs.filter((job) => terminal.has(job.stage)).length ?? 0
    );
  }
  get indicator():
    | "idle"
    | "running"
    | "completed"
    | "failed"
    | "attention"
    | "skipped"
    | "unavailable" {
    if (!this.connected || this.uncertain) return "unavailable";
    if (this.running) return "running";
    const jobs = this.progress?.jobs ?? [];
    if (!jobs.length || this.acknowledged === this.batchKey) return "idle";
    const attempted = jobs.filter((job) => job.stage !== "skipped");
    if (!attempted.length) return "skipped";
    if (attempted.every((job) => job.stage === "updated")) return "completed";
    if (attempted.every((job) => job.stage === "failed")) return "failed";
    return "attention";
  }
  get progressLabel(): string {
    const count = this.progress?.jobs.length ?? 0;
    return this.indicator === "running"
      ? `Updates: ${this.finished} of ${count} finished`
      : `Updates: ${this.indicator === "idle" ? "no unacknowledged results" : this.indicator === "unavailable" ? "status unavailable" : this.indicator === "attention" ? "attention needed" : this.indicator}`;
  }
  get canRecheck(): boolean {
    return (
      this.progress?.jobs.some(
        (job) => job.stage === "unknown" || job.stage === "awaiting_commit",
      ) ?? false
    );
  }
  get duration(): string {
    const jobs = this.progress?.jobs ?? [];
    const starts = jobs.flatMap((job) =>
      job.started_at === null ? [] : [job.started_at],
    );
    const ends = jobs.flatMap((job) =>
      job.finished_at === null ? [] : [job.finished_at],
    );
    return starts.length && ends.length
      ? this.formatElapsed(Math.max(...ends) - Math.min(...starts))
      : "00:00";
  }
  count(stage: FirmwareUpdateJob["stage"]): number {
    return this.progress?.jobs.filter((job) => job.stage === stage).length ?? 0;
  }
  registered(serial: string): Device | undefined {
    return this.host.devices().find((device) => device.serial === serial);
  }
  back = (): void => {
    if (this.running) return;
    this.acknowledged = this.batchKey;
    this.selection = true;
    this.error = "";
    void this.refresh();
  };

  /** The serial whose Update button asked for the review, or "selected". */
  reviewedFrom = "selected";

  constructor(
    private readonly host: UpdatesHost,
    private readonly connection: AxisConnection,
  ) {
    this.online = new OnlineFirmwareController(
      connection,
      () => host.requestUpdate(),
      () => this.host.refreshCatalog(),
    );
    observeFields(
      this,
      [
        "open",
        "part",
        "connected",
        "showAll",
        "mode",
        "limit",
        "pending",
        "error",
        "progressError",
        "review",
        "reviewConcurrency",
        "progress",
        "choices",
        "clockOffset",
        "uncertain",
        "polledAt",
        "selection",
        "acknowledged",
      ],
      () => host.requestUpdate(),
    );
  }

  get devices(): Device[] {
    return this.host
      .devices()
      .filter((device) => this.showAll || this.needsAttention(device.serial));
  }

  /** The newest version known to be newer than the installed one, or "". */
  newestKnown(serial: string): string {
    const online = this.online.result?.devices[serial];
    return (
      [
        ...(online?.comparison === "newer" ? [online.version] : []),
        ...this.matches(serial)
          .filter((match) => match.comparison === "newer")
          .map((match) => match.image.version),
      ].sort(newerFirst)[0] ?? ""
    );
  }
  /** The version a device's update notice is parked at, or "". */
  parked(serial: string): string {
    return this.catalog?.devices[serial]?.parked ?? "";
  }
  /**
   * Whether newer firmware is known for a device: online or in the folder,
   * and newer than the version its notice is parked at.
   */
  needsAttention(serial: string): boolean {
    const newest = this.newestKnown(serial);
    const parked = this.parked(serial);
    return newest !== "" && (!parked || newerFirst(newest, parked) < 0);
  }
  /** Whether a device's notice is parked and nothing newer has appeared. */
  isParked(serial: string): boolean {
    return this.parked(serial) !== "" && !this.needsAttention(serial);
  }
  /** Devices hidden from Needs attention because their notice is parked. */
  get parkedCount(): number {
    return this.host.devices().filter((device) => this.isParked(device.serial))
      .length;
  }
  /**
   * Park a device's update notice at the newest known version, so it leaves
   * Needs attention until newer firmware is known, or unpark it.
   */
  park = async (serial: string, park: boolean): Promise<void> => {
    if (!this.connected) return;
    this.error = "";
    try {
      await this.connection.callWS("firmware/park", {
        device: serial,
        version: park ? this.newestKnown(serial) : "",
      });
      if (park) this.include(serial, false);
      await this.host.refreshCatalog();
    } catch (error) {
      this.error = (error as Error).message;
    }
  };

  /**
   * The shown devices grouped by model, in the order their first device is
   * listed; devices without a known model come last.
   */
  get groups(): ModelGroup[] {
    const groups = new Map<string, ModelGroup>();
    for (const device of this.devices) {
      const model = this.model(device.serial);
      const key = modelKey(model);
      const group = groups.get(key);
      if (group) group.devices.push(device);
      else groups.set(key, { model, devices: [device] });
    }
    const unknown = groups.get("");
    groups.delete("");
    return unknown ? [...groups.values(), unknown] : [...groups.values()];
  }
  /** A device's model from its last known data, saved record or discovery. */
  model(serial: string): string {
    const device = this.registered(serial);
    return (
      this.online.result?.devices[serial]?.model ||
      this.catalog?.devices[serial]?.model ||
      device?.model ||
      device?.discovery?.model ||
      ""
    );
  }
  /** A device's last known installed firmware. */
  installed(serial: string): string {
    return (
      this.catalog?.devices[serial]?.firmware_version ||
      this.online.result?.devices[serial]?.installed ||
      this.registered(serial)?.discovery?.firmware ||
      ""
    );
  }

  get catalog(): FirmwareCatalog | null {
    return this.host.catalog();
  }
  get running(): boolean {
    return (
      this.progress?.jobs.some(
        (job) =>
          !terminal.has(job.stage) ||
          (job.started_at !== null && job.finished_at === null),
      ) ?? false
    );
  }
  get locked(): boolean {
    return (
      !this.connected ||
      this.pending ||
      this.running ||
      this.uncertain ||
      this.progress === null
    );
  }
  get selected(): string[] {
    return this.host
      .devices()
      .filter((device) => {
        const choice = this.choices.get(device.serial);
        return choice?.included && this.image(device.serial) !== null;
      })
      .map((device) => device.serial);
  }
  /**
   * Images a batch may install, newest first: never an older one, which
   * should come with a factory reset.
   */
  matches(serial: string): FirmwareMatch[] {
    return (this.catalog?.matches[serial] ?? [])
      .filter((match) => match.comparison !== "older")
      .sort((a, b) => newerFirst(a.image.version, b.image.version));
  }
  /**
   * Why a device has no image to choose, so an image in the folder that is
   * not offered is not mistaken for a missing one.
   */
  unavailable(serial: string): string {
    if (this.catalog?.matches[serial]?.length)
      return "No newer image in folder";
    const model = (this.catalog?.devices[serial]?.model || this.model(serial))
      .trim()
      .toLowerCase();
    const hardware = this.catalog?.devices[serial]?.hardware_id ?? "";
    const other = (this.catalog?.images ?? [])
      .flatMap((image) => image.products)
      .filter((product) => model && product.model.toLowerCase() === model)
      .map((product) => product.hardware_id);
    return other.length && hardware
      ? `Folder image is for hardware ${[...new Set(other)].join(", ")}, not ${hardware}`
      : "No image in folder";
  }
  image(serial: string): FirmwareImage | null {
    const choice = this.choices.get(serial)?.image;
    return (
      this.matches(serial).find(
        (match) =>
          match.image.filename === choice?.filename &&
          match.image.digest === choice.digest,
      )?.image ?? null
    );
  }
  name(serial: string): string {
    const device = this.host
      .devices()
      .find((device) => device.serial === serial);
    return device ? deviceName(device) : serial;
  }
  elapsed(job: FirmwareUpdateJob): string {
    if (job.started_at === null) return "Not started";
    return this.formatElapsed(
      (job.finished_at ?? Date.now() + this.clockOffset) - job.started_at,
    );
  }
  private formatElapsed(milliseconds: number): string {
    const seconds = Math.max(0, Math.floor(milliseconds / 1000));
    return `${Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
  }
  show = async (): Promise<void> => {
    this.open = true;
    this.uncertain = true;
    this.error = "";
    await this.refresh();
  };

  close = (): void => {
    if (this.pending) return;
    this.open = false;
    this.review = null;
    this.host.focusTrigger();
  };

  connectionChanged(connected: boolean): void {
    this.online.connectionChanged(connected);
    this.connected = connected;
    this.uncertain = true;
    this.latest.cancel();
    clearTimeout(this.timer);
    this.review = null;
    this.revision = -1;
    if (connected) void this.refresh();
  }

  dispose(): void {
    this.online.dispose();
    this.open = false;
    this.connected = false;
    this.latest.cancel();
    clearTimeout(this.timer);
  }

  refresh = async (): Promise<void> => {
    if (!this.connected || this.pending) return;
    await Promise.all([
      this.host.refreshCatalog(),
      this.loadProgress(),
      this.online.load(),
    ]);
    const missing = this.host
      .devices()
      .filter((device) => !this.choices.has(device.serial));
    if (missing.length) {
      const choices = new Map(this.choices);
      for (const device of missing) {
        const image = newest(this.matches(device.serial));
        choices.set(device.serial, {
          image,
          included: image !== null && !this.isParked(device.serial),
        });
      }
      this.choices = choices;
    }
  };

  private accept(progress: FirmwareUpdateProgress): void {
    if (progress.revision < this.revision) return;
    const wasRunning = this.running;
    const key = this.batchKey;
    this.progress = progress;
    this.revision = progress.revision;
    if (key !== this.batchKey) {
      this.selection = false;
      this.acknowledged = "";
    }
    this.clockOffset = progress.server_time - Date.now();
    this.progressError = "";
    this.uncertain = false;
    if (wasRunning && !this.running) void this.host.refreshCatalog();
  }

  progressChanged = (progress: FirmwareUpdateProgress): void => {
    if (!this.connected) return;
    this.accept(progress);
    this.schedule();
  };

  private schedule(): void {
    clearTimeout(this.timer);
    if (this.connected && (this.open || this.running || this.uncertain))
      this.timer = setTimeout(() => void this.loadProgress(), 1000);
  }

  private loadProgress = (): Promise<void> => {
    if (!this.connected) return Promise.resolve();
    if (this.progressRead) return this.progressRead;
    const reading = this.readProgress().finally(() => {
      this.progressRead = null;
    });
    this.progressRead = reading;
    return reading;
  };

  private readProgress = async (): Promise<void> => {
    if (!this.connected) return;
    const generation = this.latest.watch();
    const revision = this.revision;
    clearTimeout(this.timer);
    try {
      const progress = await this.connection.callWS("firmware/updates", {});
      if (generation()) this.accept(progress);
    } catch (error) {
      if (generation() && revision === this.revision) {
        this.progressError = (error as Error).message;
        this.uncertain = true;
      }
    } finally {
      this.polledAt = Date.now();
      this.schedule();
    }
  };

  select(serial: string, filename: string): void {
    const image =
      this.matches(serial).find((match) => match.image.filename === filename)
        ?.image ?? null;
    this.choices = new Map(this.choices).set(serial, {
      image,
      included: image !== null,
    });
  }
  include(serial: string, included: boolean): void {
    const choice = this.choices.get(serial);
    if (choice)
      this.choices = new Map(this.choices).set(serial, { ...choice, included });
  }
  selectEligible(include: boolean): void {
    const choices = new Map(this.choices);
    for (const device of this.host.devices()) {
      const image = newest(this.matches(device.serial));
      const choice = choices.get(device.serial);
      if (include)
        choices.set(device.serial, {
          image,
          included: image !== null && !this.isParked(device.serial),
        });
      else if (choice)
        choices.set(device.serial, { ...choice, included: false });
    }
    this.choices = choices;
  }

  prepare = async (serials?: string[]): Promise<void> => {
    this.reviewedFrom = serials?.[0] ?? "selected";
    return this.reviewDevices(serials ?? this.selected);
  };

  private async reviewDevices(serials: string[]): Promise<void> {
    if (this.locked || !serials.length) return;
    const concurrency =
      this.mode === "sequential"
        ? 1
        : this.limit === "all"
          ? serials.length
          : Number(this.limit);
    if (!Number.isInteger(concurrency) || concurrency < 1) {
      this.error = "Choose a positive whole number of parallel updates.";
      return;
    }
    const generation = this.latest.watch();
    this.pending = true;
    this.error = "";
    try {
      const review: FirmwareUpdateSelection[] = [];
      for (const serial of serials) {
        const image = this.image(serial);
        if (!image)
          throw new Error("Firmware selection changed. Refresh updates.");
        const info = await this.connection.callWS("device/firmware", {
          device: serial,
        });
        if (!generation()) return;
        if (info.status.is_committed === false)
          throw new Error(
            `Commit the active firmware on ${this.name(serial)} before upgrading.`,
          );
        const previous = {
          active_firmware_version: info.status.active_firmware_version,
          active_firmware_part: info.status.active_firmware_part,
          inactive_firmware_version: info.status.inactive_firmware_version,
          is_committed: info.status.is_committed,
          pending_commit: info.status.pending_commit,
          last_upgrade_at: info.status.last_upgrade_at,
        };
        review.push({
          device: serial,
          filename: image.filename,
          digest: image.digest,
          previous,
        });
      }
      this.review = review;
      this.reviewConcurrency = Math.min(concurrency, review.length);
    } catch (error) {
      if (generation()) this.error = (error as Error).message;
    } finally {
      this.pending = false;
    }
  }

  confirm = async (): Promise<void> => {
    if (!this.review || this.locked) return;
    const generation = this.latest.start();
    this.pending = true;
    this.error = "";
    try {
      const progress = await this.connection.callWS("firmware/updates-start", {
        devices: this.review,
        concurrency: this.reviewConcurrency,
        confirmed: true,
      });
      if (!generation()) return;
      this.accept(progress);
      this.review = null;
    } catch (error) {
      if (!generation()) return;
      this.error = `${(error as Error).message} Refresh progress before submitting again; the server may have received the batch.`;
      this.uncertain = true;
      this.review = null;
    } finally {
      this.pending = false;
      void this.loadProgress();
    }
  };

  skip = async (job: string | null): Promise<void> => {
    if (!this.connected || this.pending) return;
    const generation = this.latest.start();
    this.pending = true;
    this.error = "";
    try {
      const progress = await this.connection.callWS("firmware/updates-skip", {
        job,
      });
      if (generation()) this.accept(progress);
    } catch (error) {
      if (generation()) this.error = (error as Error).message;
    } finally {
      this.pending = false;
    }
  };

  recheck = async (): Promise<void> => {
    if (!this.connected || this.pending || this.running || this.uncertain)
      return;
    this.pending = true;
    this.error = "";
    const generation = this.latest.start();
    try {
      const progress = await this.connection.callWS(
        "firmware/updates-recheck",
        {},
      );
      if (generation()) this.accept(progress);
    } catch (error) {
      if (generation()) {
        this.error = (error as Error).message;
        this.uncertain = true;
      }
    } finally {
      this.pending = false;
      this.schedule();
    }
  };
}
