/**
 * The Updates dialog, and the batch of updates that the server carries out.
 *
 * The server owns the batch: it goes on when the browser is closed, and every
 * browser can follow it. This controller shows how far it has come, and asks
 * the server to start, skip or check updates, but never sends anything twice on
 * its own. The parts of the dialog choose what to update, one kind each, and
 * start their batches here.
 */
import { matchesSearch } from "../components/search-field";
import { LatestRequest } from "../controllers/latest-request";
import { observeFields } from "../controllers/observe-fields";
import type { AxisConnection } from "../data/connection";
import type { Device, UpdateJob, UpdateProgress } from "../data/devices";
import { deviceAddress } from "../device-details";
import { deviceName } from "../device-name";

export type UpdateKind = UpdateJob["kind"];

/** How many devices to update at the same time. */
export type Pace = {
  mode: "sequential" | "parallel";
  /** The most devices in parallel, or "all"; kept as it was typed. */
  limit: string;
};
const ONE_AT_A_TIME: Pace = { mode: "sequential", limit: "2" };

/** What a review leaves out, and why it cannot be updated now. */
export type LeftOut = { names: string[]; reason: string };
/** Leave one of a device's updates out of a review. */
export type LeaveOut = (name: string, reason: string) => void;

/** The updates that a part asks the reader to confirm. */
export type Review<T> = {
  updates: T[];
  leftOut: LeftOut[];
  /** How many devices are updated at the same time. */
  concurrency: number;
};

/** How many devices a review reads at the same time, as the server does. */
const DEVICES_AT_ONCE = 4;

/** One part of the dialog, which chooses updates of one kind. */
export interface UpdatePart {
  /** Read what can be updated, as when the dialog opens or a batch ends. */
  refresh(): Promise<void> | void;
  /** Drop a review, when it is sent or left. */
  clearReview(): void;
  connectionChanged(connected: boolean): void;
}

export type UpdatesHost = {
  requestUpdate(): void;
  /** The saved devices, in the order they are listed. */
  devices(): Device[];
  /** Give focus back to the button that opens the dialog. */
  focusTrigger(): void;
};

/** Name what is left out, and say why. */
export function leftOutText({ names, reason }: LeftOut): string {
  return `${names.join(", ")}: ${reason}`;
}

/** The stages in which an update is over. */
export const terminal = new Set<UpdateJob["stage"]>([
  "updated",
  "awaiting_commit",
  "failed",
  "unknown",
  "skipped",
]);

export class UpdatesController {
  open = false;
  /** The part of the dialog that is shown. */
  part: UpdateKind = "firmware";
  connected = false;
  /** Narrows the list of the part that is shown, and what its bar acts on. */
  search = "";
  /**
   * Chosen in each part. Devices restart after new firmware, so a pace that
   * was chosen for applications must not follow along.
   */
  paces: Record<UpdateKind, Pace> = {
    firmware: ONE_AT_A_TIME,
    application: ONE_AT_A_TIME,
  };
  /** The server was just asked to change something, which holds the dialog open. */
  pending = false;
  /** Devices are read for a review; leaving the dialog cancels that. */
  reading = false;
  error = "";
  progressError = "";
  progress: UpdateProgress | null = null;
  /** Server clock minus local clock, for elapsed times. */
  clockOffset = 0;
  /** Progress may be out of date until the server answers again. */
  uncertain = false;
  /**
   * When progress was last polled. It changes on every poll, even a failed
   * one, so running jobs' elapsed times keep counting.
   */
  polledAt = 0;
  /** The selection is shown instead of finished progress. */
  selection = false;
  /** The finished batch the user has dismissed. */
  acknowledged = "";
  private readonly parts = new Map<UpdateKind, UpdatePart>();
  private readonly latest = new LatestRequest();
  private readonly reviews = new LatestRequest();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private progressRead: Promise<void> | null = null;
  private revision = -1;

  constructor(
    private readonly connection: AxisConnection,
    private readonly host: UpdatesHost,
  ) {
    observeFields(
      this,
      [
        "open",
        "part",
        "connected",
        "search",
        "paces",
        "pending",
        "reading",
        "error",
        "progressError",
        "progress",
        "clockOffset",
        "uncertain",
        "polledAt",
        "selection",
        "acknowledged",
      ],
      () => host.requestUpdate(),
    );
  }

  /** Let a part choose updates of its kind. */
  add(kind: UpdateKind, part: UpdatePart): void {
    this.parts.set(kind, part);
  }

  get batchKey(): string {
    return this.progress?.jobs.map((job) => job.id).join(",") ?? "";
  }
  /** What the batch updates; the jobs of one batch are of one kind. */
  get batchKind(): UpdateKind | undefined {
    return this.progress?.jobs[0]?.kind;
  }
  /** The part with a batch to show: one that runs, or is not dismissed. */
  get batchPart(): UpdateKind | undefined {
    return this.running || !this.selection ? this.batchKind : undefined;
  }
  /** The batch is shown, instead of what can be updated. */
  get batchView(): boolean {
    return this.batchPart === this.part;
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
  get running(): boolean {
    return (
      this.progress?.jobs.some(
        (job) =>
          !terminal.has(job.stage) ||
          (job.started_at !== null && job.finished_at === null),
      ) ?? false
    );
  }
  /** Nothing can be started now. */
  get locked(): boolean {
    return (
      !this.connected ||
      this.pending ||
      this.reading ||
      this.running ||
      this.uncertain ||
      this.progress === null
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
  count(stage: UpdateJob["stage"]): number {
    return this.progress?.jobs.filter((job) => job.stage === stage).length ?? 0;
  }
  devices(): Device[] {
    return this.host.devices();
  }
  registered(serial: string): Device | undefined {
    return this.devices().find((device) => device.serial === serial);
  }
  name(serial: string): string {
    const device = this.registered(serial);
    return device ? deviceName(device) : serial;
  }
  /** Whether the search keeps a device, by its name, its addresses or `texts`. */
  finds(serial: string, ...texts: string[]): boolean {
    const device = this.registered(serial);
    return matchesSearch(
      this.search,
      ...texts,
      this.name(serial),
      device && deviceAddress(device),
      serial,
    );
  }
  elapsed(job: UpdateJob): string {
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

  /**
   * Show a part. A message, a search and a review that is being read belong to
   * the part where they were.
   */
  choose(part: UpdateKind): void {
    if (part !== this.part) {
      this.search = "";
      this.cancelReading();
    }
    this.part = part;
    this.error = "";
  }

  /** The pace of the part that is shown. */
  get pace(): Pace {
    return this.paces[this.part];
  }
  setPace(change: Partial<Pace>): void {
    this.paces = { ...this.paces, [this.part]: { ...this.pace, ...change } };
  }

  /** Open the dialog, at the batch when there is one to show. */
  show = async (): Promise<void> => {
    this.open = true;
    this.part = this.batchPart ?? this.part;
    this.uncertain = true;
    this.error = "";
    this.search = "";
    await this.refresh();
  };

  close = (): void => {
    if (this.pending) return;
    this.open = false;
    this.clearReviews();
    this.host.focusTrigger();
  };

  /** Drop the reviews, and one that is being read. */
  private clearReviews(): void {
    this.cancelReading();
    for (const part of this.parts.values()) part.clearReview();
  }
  private cancelReading(): void {
    this.reviews.cancel();
    this.reading = false;
  }

  /** Leave a finished batch, and show what can be updated now. */
  back = (): void => {
    if (this.running) return;
    this.acknowledged = this.batchKey;
    this.selection = true;
    this.error = "";
    // Someone else may have started the batch while a review was open here.
    this.clearReviews();
    void this.refresh();
  };

  connectionChanged(connected: boolean): void {
    for (const part of this.parts.values()) part.connectionChanged(connected);
    this.clearReviews();
    this.connected = connected;
    this.uncertain = true;
    this.latest.cancel();
    clearTimeout(this.timer);
    this.revision = -1;
    if (connected) void this.refresh();
  }

  dispose(): void {
    for (const part of this.parts.values()) part.connectionChanged(false);
    this.clearReviews();
    this.open = false;
    this.connected = false;
    this.latest.cancel();
    clearTimeout(this.timer);
  }

  /** Read the batch, and what the parts show. */
  refresh = async (): Promise<void> => {
    if (!this.connected || this.pending || this.reading) return;
    await Promise.all([
      this.loadProgress(),
      ...[...this.parts.values()].map((part) => part.refresh()),
    ]);
  };

  /**
   * Read the devices before asking about their updates, a few at a time. A
   * device whose read fails is left out, so it does not hold back the others,
   * and so is an update that `read` leaves out. The result is null when nothing
   * remains, which the dialog explains, and when nobody waits for it any more.
   */
  async prepare<T>(
    devices: string[],
    read: (device: string, leaveOut: LeaveOut) => Promise<T[]>,
  ): Promise<Review<T> | null> {
    if (this.locked || !devices.length) return null;
    const { mode, limit } = this.pace;
    const most =
      mode === "sequential"
        ? 1
        : limit === "all"
          ? devices.length
          : Number(limit);
    if (!Number.isInteger(most) || most < 1) {
      this.error = "Choose a positive whole number of parallel updates.";
      return null;
    }
    const current = this.reviews.start();
    this.reading = true;
    this.error = "";
    // Devices answer in any order, but are shown in the one that was given.
    const answers = devices.map((device) => ({
      device,
      updates: [] as T[],
      problems: [] as { name: string; reason: string }[],
    }));
    const waiting = answers.values();
    const work = async () => {
      for (const answer of waiting) {
        if (!current()) return;
        const { device, problems } = answer;
        try {
          answer.updates = await read(device, (name, reason) =>
            problems.push({ name, reason }),
          );
        } catch (error) {
          const reason = (error as Error).message;
          problems.push({ name: this.name(device), reason });
        }
      }
    };
    await Promise.all(Array.from({ length: DEVICES_AT_ONCE }, work));
    if (!current()) return null;
    this.reading = false;
    // Each reason is said once, with everything that it holds for.
    const leftOut: LeftOut[] = [];
    for (const { name, reason } of answers.flatMap(
      ({ problems }) => problems,
    )) {
      const same = leftOut.find((item) => item.reason === reason);
      if (same) same.names.push(name);
      else leftOut.push({ names: [name], reason });
    }
    const included = answers.filter(({ updates }) => updates.length);
    if (!included.length) {
      this.error = leftOut.map(leftOutText).join(" ");
      return null;
    }
    return {
      updates: included.flatMap(({ updates }) => updates),
      leftOut,
      concurrency: Math.min(most, included.length),
    };
  }

  /** Send a confirmed batch, once; whatever is answered ends the review. */
  async start(send: () => Promise<UpdateProgress>): Promise<void> {
    if (this.locked) return;
    const current = this.latest.start();
    this.pending = true;
    this.error = "";
    try {
      const progress = await send();
      if (current()) this.accept(progress);
    } catch (error) {
      if (!current()) return;
      this.error = `${(error as Error).message} Refresh progress before submitting again; the server may have received the batch.`;
      this.uncertain = true;
    } finally {
      this.clearReviews();
      this.pending = false;
      void this.loadProgress();
    }
  }

  skip = async (job: string | null): Promise<void> => {
    if (!this.connected || this.pending) return;
    const current = this.latest.start();
    this.pending = true;
    this.error = "";
    try {
      const progress = await this.connection.callWS("updates/skip", { job });
      if (current()) this.accept(progress);
    } catch (error) {
      if (current()) this.error = (error as Error).message;
    } finally {
      this.pending = false;
    }
  };

  recheck = async (): Promise<void> => {
    if (!this.connected || this.pending || this.running || this.uncertain)
      return;
    this.pending = true;
    this.error = "";
    const current = this.latest.start();
    try {
      const progress = await this.connection.callWS("updates/recheck", {});
      if (current()) this.accept(progress);
    } catch (error) {
      if (current()) {
        this.error = (error as Error).message;
        this.uncertain = true;
      }
    } finally {
      this.pending = false;
      this.schedule();
    }
  };

  /** The server sent progress without being asked. */
  progressChanged = (progress: UpdateProgress): void => {
    if (!this.connected) return;
    this.accept(progress);
    this.schedule();
  };

  private accept(progress: UpdateProgress): void {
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
    if (wasRunning && !this.running && this.batchKind)
      void this.parts.get(this.batchKind)?.refresh();
  }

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
      const progress = await this.connection.callWS("updates/progress", {});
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
}
