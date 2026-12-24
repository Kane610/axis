/** The Firmware part of Updates: which device gets which image. */
import { observeFields } from "../controllers/observe-fields";
import type { AxisConnection } from "../data/connection";
import type {
  Device,
  FirmwareCatalog,
  FirmwareImage,
  FirmwareMatch,
  FirmwareUpdateSelection,
} from "../data/devices";
import { OnlineFirmwareController } from "./firmware-online";
import { newerFirst } from "./firmware-versions";
import type { Review, UpdatePart, UpdatesController } from "./updates";

export type FirmwareUpdatesHost = {
  requestUpdate(): void;
  catalog(): FirmwareCatalog | null;
  refreshCatalog(): Promise<void>;
};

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

export class FirmwareUpdatesController implements UpdatePart {
  readonly online: OnlineFirmwareController;
  showAll = false;
  review: Review<FirmwareUpdateSelection> | null = null;
  /** The serial whose Update button asked for the review, or "selected". */
  reviewedFrom = "selected";
  /** The image chosen for each device; replaced, never changed in place. */
  choices = new Map<string, FirmwareChoice>();

  constructor(
    private readonly connection: AxisConnection,
    readonly updates: UpdatesController,
    private readonly host: FirmwareUpdatesHost,
  ) {
    updates.add("firmware", this);
    this.online = new OnlineFirmwareController(
      connection,
      () => host.requestUpdate(),
      () => this.host.refreshCatalog(),
    );
    observeFields(this, ["showAll", "review", "choices"], () =>
      host.requestUpdate(),
    );
  }

  connectionChanged(connected: boolean): void {
    this.online.connectionChanged(connected);
  }

  clearReview(): void {
    this.review = null;
  }

  /** The devices to show, as far as the search keeps them. */
  get devices(): Device[] {
    return this.updates
      .devices()
      .filter(
        ({ serial }) =>
          (this.showAll || this.needsAttention(serial)) && this.finds(serial),
      );
  }
  private finds(serial: string): boolean {
    return this.updates.finds(serial, this.model(serial));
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
    return this.updates
      .devices()
      .filter((device) => this.isParked(device.serial)).length;
  }
  /**
   * Park a device's update notice at the newest known version, so it leaves
   * Needs attention until newer firmware is known, or unpark it.
   */
  park = async (serial: string, park: boolean): Promise<void> => {
    if (!this.updates.connected) return;
    this.updates.error = "";
    try {
      await this.connection.callWS("firmware/park", {
        device: serial,
        version: park ? this.newestKnown(serial) : "",
      });
      if (park) this.include(serial, false);
      await this.host.refreshCatalog();
    } catch (error) {
      this.updates.error = (error as Error).message;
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
    const device = this.updates.registered(serial);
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
      this.updates.registered(serial)?.discovery?.firmware ||
      ""
    );
  }

  get catalog(): FirmwareCatalog | null {
    return this.host.catalog();
  }
  /** What Update selected updates: only what the search keeps. */
  get selected(): string[] {
    return this.updates
      .devices()
      .map((device) => device.serial)
      .filter(
        (serial) =>
          this.choices.get(serial)?.included &&
          this.image(serial) !== null &&
          this.finds(serial),
      );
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
  /** Read the images and online results, and choose for devices that are new. */
  refresh = async (): Promise<void> => {
    await Promise.all([this.host.refreshCatalog(), this.online.load()]);
    const missing = this.updates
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
  /** Select every device that the search keeps, or none of them. */
  selectEligible(include: boolean): void {
    const choices = new Map(this.choices);
    for (const device of this.updates.devices()) {
      if (!this.finds(device.serial)) continue;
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

  /** Read the named devices, or the selected ones, for a review. */
  prepare = async (serials?: string[]): Promise<void> => {
    this.review = null;
    this.reviewedFrom = serials?.[0] ?? "selected";
    const review = await this.updates.prepare(
      serials ?? this.selected,
      async (serial) => [await this.readDevice(serial)],
    );
    // One that was cancelled ends late, and must not take away the next one.
    if (review) this.review = review;
  };

  private async readDevice(serial: string): Promise<FirmwareUpdateSelection> {
    const image = this.image(serial);
    if (!image) throw new Error("Firmware selection changed. Refresh updates.");
    const { status } = await this.connection.callWS("device/firmware", {
      device: serial,
    });
    if (status.is_committed === false)
      throw new Error("Commit the active firmware before upgrading.");
    return {
      device: serial,
      filename: image.filename,
      digest: image.digest,
      previous: {
        active_firmware_version: status.active_firmware_version,
        active_firmware_part: status.active_firmware_part,
        inactive_firmware_version: status.inactive_firmware_version,
        is_committed: status.is_committed,
        pending_commit: status.pending_commit,
        last_upgrade_at: status.last_upgrade_at,
      },
    };
  }

  confirm = async (): Promise<void> => {
    if (!this.review) return;
    const { updates, concurrency } = this.review;
    await this.updates.start(() =>
      this.connection.callWS("updates/start-firmware", {
        updates,
        concurrency,
        confirmed: true,
      }),
    );
  };
}
