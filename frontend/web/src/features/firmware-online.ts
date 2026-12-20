import { LatestRequest } from "../controllers/latest-request";
import { observeFields } from "../controllers/observe-fields";
import type { AxisConnection } from "../data/connection";
import type {
  FirmwareReleaseFiles,
  FirmwareReleases,
  OnlineFirmwareSnapshot,
} from "../data/devices";

export class OnlineFirmwareController {
  result: OnlineFirmwareSnapshot | null = null;
  error = "";
  pending = false;
  /** The device whose published releases are open, with the listed releases. */
  releasesDevice: string | null = null;
  releases: FirmwareReleases | null = null;
  allReleases = false;
  /** The open release and its files. */
  openRelease: string | null = null;
  releaseFiles: FirmwareReleaseFiles | null = null;
  listingError = "";
  private connected = false;
  private readonly latest = new LatestRequest();
  private readonly listing = new LatestRequest();
  private readonly files = new LatestRequest();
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
        "allReleases",
        "openRelease",
        "releaseFiles",
        "listingError",
      ],
      changed,
    );
  }

  connectionChanged(connected: boolean): void {
    this.connected = connected;
    this.latest.cancel();
    if (!connected) this.closeReleases();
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
    this.closeReleases();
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

  /** Open or close a device's published releases, listing them when opened. */
  toggleReleases = async (device: string): Promise<void> => {
    if (this.releasesDevice === device) return this.closeReleases();
    this.closeReleases();
    if (!this.connected) return;
    this.releasesDevice = device;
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

  /** Open or close one release, listing its files when opened. */
  toggleRelease = async (device: string, version: string): Promise<void> => {
    this.files.cancel();
    this.releaseFiles = null;
    this.listingError = "";
    if (this.openRelease === version) {
      this.openRelease = null;
      return;
    }
    if (!this.connected || this.releasesDevice !== device) return;
    this.openRelease = version;
    const generation = this.files.start();
    try {
      const files = await this.connection.callWS("firmware/release-files", {
        device,
        version,
      });
      if (generation()) this.releaseFiles = files;
    } catch (error) {
      if (generation()) this.listingError = (error as Error).message;
    }
  };

  private closeReleases(): void {
    this.listing.cancel();
    this.files.cancel();
    this.releasesDevice = null;
    this.releases = null;
    this.allReleases = false;
    this.openRelease = null;
    this.releaseFiles = null;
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
