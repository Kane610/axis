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
      .sort((a, b) => {
        const left = a.version.split(".").map(BigInt);
        const right = b.version.split(".").map(BigInt);
        for (let i = 0; i < Math.max(left.length, right.length); i++) {
          const difference = (right[i] ?? 0n) - (left[i] ?? 0n);
          if (difference) return difference > 0n ? 1 : -1;
        }
        return a.filename.localeCompare(b.filename);
      })[0] ?? null
  );
}

export class FirmwareUpdatesController {
  readonly online: OnlineFirmwareController;
  open = false;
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
  readonly choices = new Map<
    string,
    { image: FirmwareImage | null; included: boolean }
  >();
  private generation = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private clockOffset = 0;
  private uncertain = false;
  private progressRead: Promise<void> | null = null;
  private revision = -1;
  private selection = false;
  private acknowledged = "";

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
    this.change();
  };

  constructor(
    private readonly host: UpdatesHost,
    private readonly connection: AxisConnection,
  ) {
    this.online = new OnlineFirmwareController(
      connection,
      () => this.change(),
      () => this.host.refreshCatalog(),
    );
  }

  get devices(): Device[] {
    return this.host
      .devices()
      .filter(
        (device) =>
          this.showAll ||
          this.online.result?.devices[device.serial]?.comparison === "newer" ||
          this.matches(device.serial).some(
            (match) => match.comparison === "newer",
          ),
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
  matches(serial: string): FirmwareMatch[] {
    return this.catalog?.matches[serial] ?? [];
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
  change(): void {
    this.host.requestUpdate();
  }

  show = async (): Promise<void> => {
    this.open = true;
    this.uncertain = true;
    this.error = "";
    this.change();
    await this.refresh();
  };

  close = (): void => {
    if (this.pending) return;
    this.open = false;
    this.review = null;
    this.change();
    this.host.focusTrigger();
  };

  connectionChanged(connected: boolean): void {
    this.online.connectionChanged(connected);
    this.connected = connected;
    this.uncertain = true;
    ++this.generation;
    clearTimeout(this.timer);
    this.review = null;
    this.revision = -1;
    if (connected) void this.refresh();
    this.change();
  }

  dispose(): void {
    this.online.dispose();
    this.open = false;
    this.connected = false;
    ++this.generation;
    clearTimeout(this.timer);
  }

  refresh = async (): Promise<void> => {
    if (!this.connected || this.pending) return;
    await Promise.all([
      this.host.refreshCatalog(),
      this.loadProgress(),
      this.online.load(),
    ]);
    for (const device of this.host.devices()) {
      if (!this.choices.has(device.serial)) {
        const image = newest(this.matches(device.serial));
        this.choices.set(device.serial, { image, included: image !== null });
      }
    }
    this.change();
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
    this.change();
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
    const generation = this.generation;
    const revision = this.revision;
    clearTimeout(this.timer);
    try {
      const progress = await this.connection.callWS("firmware/updates", {});
      if (generation === this.generation) this.accept(progress);
    } catch (error) {
      if (generation === this.generation && revision === this.revision) {
        this.progressError = (error as Error).message;
        this.uncertain = true;
      }
    } finally {
      this.schedule();
      this.change();
    }
  };

  select(serial: string, filename: string): void {
    const image =
      this.matches(serial).find((match) => match.image.filename === filename)
        ?.image ?? null;
    this.choices.set(serial, { image, included: image !== null });
    this.change();
  }
  include(serial: string, included: boolean): void {
    const choice = this.choices.get(serial);
    if (choice) choice.included = included;
    this.change();
  }
  selectEligible(include: boolean): void {
    for (const device of this.host.devices()) {
      const image = newest(this.matches(device.serial));
      if (include)
        this.choices.set(device.serial, { image, included: image !== null });
      else this.include(device.serial, false);
    }
    this.change();
  }

  prepare = async (serials = this.selected): Promise<void> => {
    if (this.locked || !serials.length) return;
    const concurrency =
      this.mode === "sequential"
        ? 1
        : this.limit === "all"
          ? serials.length
          : Number(this.limit);
    if (!Number.isInteger(concurrency) || concurrency < 1) {
      this.error = "Choose a positive whole number of parallel updates.";
      this.change();
      return;
    }
    const generation = this.generation;
    this.pending = true;
    this.error = "";
    this.change();
    try {
      const review: FirmwareUpdateSelection[] = [];
      for (const serial of serials) {
        const image = this.image(serial);
        if (!image)
          throw new Error("Firmware selection changed. Refresh updates.");
        const info = await this.connection.callWS("device/firmware", {
          device: serial,
        });
        if (generation !== this.generation) return;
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
      if (generation === this.generation) this.error = (error as Error).message;
    } finally {
      this.pending = false;
      this.change();
    }
  };

  confirm = async (): Promise<void> => {
    if (!this.review || this.locked) return;
    const generation = ++this.generation;
    this.pending = true;
    this.error = "";
    this.change();
    try {
      const progress = await this.connection.callWS("firmware/updates-start", {
        devices: this.review,
        concurrency: this.reviewConcurrency,
        confirmed: true,
      });
      if (generation !== this.generation) return;
      this.accept(progress);
      this.review = null;
    } catch (error) {
      if (generation !== this.generation) return;
      this.error = `${(error as Error).message} Refresh progress before submitting again; the server may have received the batch.`;
      this.uncertain = true;
      this.review = null;
    } finally {
      this.pending = false;
      void this.loadProgress();
      this.change();
    }
  };

  skip = async (job: string | null): Promise<void> => {
    if (!this.connected || this.pending) return;
    const generation = ++this.generation;
    this.pending = true;
    this.error = "";
    this.change();
    try {
      const progress = await this.connection.callWS("firmware/updates-skip", {
        job,
      });
      if (generation === this.generation) this.accept(progress);
    } catch (error) {
      if (generation === this.generation) this.error = (error as Error).message;
    } finally {
      this.pending = false;
      this.change();
    }
  };

  recheck = async (): Promise<void> => {
    if (!this.connected || this.pending || this.running || this.uncertain)
      return;
    this.pending = true;
    this.error = "";
    const generation = ++this.generation;
    try {
      const progress = await this.connection.callWS(
        "firmware/updates-recheck",
        {},
      );
      if (generation === this.generation) this.accept(progress);
    } catch (error) {
      if (generation === this.generation) {
        this.error = (error as Error).message;
        this.uncertain = true;
      }
    } finally {
      this.pending = false;
      this.schedule();
      this.change();
    }
  };
}
