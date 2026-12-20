import { LatestRequest } from "../controllers/latest-request";
import { observeFields } from "../controllers/observe-fields";
import type { AxisConnection } from "../data/connection";
import type { FirmwareReleases, OnlineFirmwareSnapshot } from "../data/devices";

export class OnlineFirmwareController {
  result: OnlineFirmwareSnapshot | null = null;
  error = "";
  pending = false;
  /** The device whose published releases are open, with the listed releases. */
  releasesDevice: string | null = null;
  releases: FirmwareReleases | null = null;
  /** The model and installed versions the open listing was asked for. */
  releasesModel = "";
  releasesInstalled: string[] = [];
  /** Release tracks the user expanded or collapsed; replaced, never changed in place. */
  toggledTracks = new Set<string>();
  listingError = "";
  private releasesTrigger: HTMLElement | null = null;
  private connected = false;
  private readonly latest = new LatestRequest();
  private readonly listing = new LatestRequest();
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly connection: AxisConnection,
    changed: () => void,
    private readonly downloaded?: () => Promise<void>,
  ) {
    observeFields(
      this,
      [
        "result",
        "error",
        "pending",
        "releasesDevice",
        "releases",
        "releasesModel",
        "releasesInstalled",
        "toggledTracks",
        "listingError",
      ],
      changed,
    );
  }

  connectionChanged(connected: boolean): void {
    this.connected = connected;
    this.latest.cancel();
    if (!connected) this.resetReleases();
    clearTimeout(this.timer);
    this.pending = false;
    if (connected) void this.load();
  }

  dispose(): void {
    this.connectionChanged(false);
  }

  clear(): void {
    this.result = null;
    this.error = "";
    this.resetReleases();
    this.connectionChanged(this.connected);
  }

  load = (): Promise<void> =>
    this.request(() => this.connection.callWS("firmware/online", {}));
  check = (device?: string): Promise<void> =>
    this.request(() =>
      this.connection.callWS("firmware/check-online", device ? { device } : {}),
    );
  download = (device: string, version: string): Promise<void> =>
    this.request(() =>
      this.connection.callWS("firmware/download", { device, version }),
    );

  get isConnected(): boolean {
    return this.connected;
  }

  /**
   * Open the published releases of a device's model in their own dialog and
   * list them. Focus returns to the trigger when the dialog closes.
   */
  openReleases = async (
    device: string,
    model: string,
    installed: string[],
    trigger: HTMLElement | null = null,
  ): Promise<void> => {
    this.resetReleases();
    if (!this.connected) return;
    this.releasesDevice = device;
    this.releasesModel = model;
    this.releasesInstalled = installed.filter(Boolean);
    this.releasesTrigger = trigger;
    const generation = this.listing.start();
    try {
      const releases = await this.connection.callWS("firmware/releases", {
        device,
      });
      if (generation()) this.releases = releases;
    } catch (error) {
      if (generation()) this.listingError = (error as Error).message;
    }
  };

  closeReleases = (): void => {
    const trigger = this.releasesTrigger;
    this.resetReleases();
    trigger?.focus();
  };

  /** Expand or collapse the older releases of one track. */
  toggleTrack(track: string): void {
    const tracks = new Set(this.toggledTracks);
    if (!tracks.delete(track)) tracks.add(track);
    this.toggledTracks = tracks;
  }

  private resetReleases(): void {
    this.listing.cancel();
    this.releasesDevice = null;
    this.releases = null;
    this.releasesModel = "";
    this.releasesInstalled = [];
    this.toggledTracks = new Set();
    this.releasesTrigger = null;
    this.listingError = "";
  }

  private async request(
    operation: () => Promise<OnlineFirmwareSnapshot>,
  ): Promise<void> {
    if (!this.connected || this.pending) return;
    const generation = this.latest.watch();
    clearTimeout(this.timer);
    this.pending = true;
    this.error = "";
    try {
      const result = await operation();
      if (generation()) {
        const completed = Object.entries(result.devices).some(
          ([serial, device]) =>
            device.download?.stage === "downloaded" &&
            (this.result?.folder !== result.folder ||
              this.result?.devices[serial]?.download?.stage !== "downloaded" ||
              this.result?.devices[serial]?.download?.filename !==
                device.download.filename),
        );
        this.result = result;
        if (completed) await this.downloaded?.();
      }
    } catch (error) {
      if (generation()) this.error = (error as Error).message;
    } finally {
      if (generation()) {
        this.pending = false;
        if (this.connected)
          this.timer = setTimeout(
            () => void this.load(),
            !this.error &&
              (this.result?.checking ||
                Object.values(this.result?.devices ?? {}).some(
                  (device) =>
                    device.download?.stage === "queued" ||
                    device.download?.stage === "downloading",
                ))
              ? 1000
              : 60000,
          );
      }
    }
  }
}
