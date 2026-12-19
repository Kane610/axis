/**
 * Scans the local network for Axis devices that are not saved yet.
 *
 * Devices appear as the server finds them. The final list keeps the order
 * they appeared in, and a scan that the connection interrupts keeps the
 * devices found so far.
 */
import type { DiscoveryState } from "../components/axis-device-list";
import { observeFields } from "../controllers/observe-fields";
import type { AxisConnection } from "../data/connection";
import { discoverDevices } from "../data/devices";

export type DiscoveryHost = {
  readonly connection: AxisConnection;
  /** The server is connected and no discovered device is being saved. */
  canScan(): boolean;
  /** Close the save form for a discovered device, which a new scan replaces. */
  clearRegistration(): void;
  requestUpdate(): void;
};

export class DiscoveryController {
  /** The latest scan and the devices it found, or null before the first. */
  state: DiscoveryState | null = null;
  /** A warning the server reported during the latest scan. */
  warning = "";

  constructor(private readonly host: DiscoveryHost) {
    observeFields(this, ["state", "warning"], () => host.requestUpdate());
  }

  scan = async (): Promise<void> => {
    if (!this.host.canScan() || this.state?.status === "scanning") return;
    this.host.clearRegistration();
    let scan = {
      status: "scanning",
      devices: this.state?.devices ?? [],
    } as const;
    this.state = scan;
    this.warning = "";
    try {
      const devices = await discoverDevices(
        this.host.connection,
        (device) => {
          if (this.state !== scan) return;
          const byHost = new Map(scan.devices.map((item) => [item.host, item]));
          byHost.set(device.host, device);
          scan = { status: "scanning", devices: [...byHost.values()] };
          this.state = scan;
        },
        (warning) => {
          if (this.state === scan) this.warning = warning;
        },
      );
      if (this.state === scan) {
        const final = new Map(devices.map((device) => [device.host, device]));
        const ordered = scan.devices.flatMap(({ host }) => {
          const device = final.get(host);
          final.delete(host);
          return device ? [device] : [];
        });
        this.state = {
          status: "complete",
          devices: [...ordered, ...final.values()],
        };
      }
    } catch (error) {
      if (this.state === scan)
        this.state = {
          status: "error",
          devices: scan.devices,
          message: (error as Error).message,
        };
    }
  };

  /** Keep the devices found so far when the connection drops mid-scan. */
  interrupt(): void {
    if (this.state)
      this.state = { status: "interrupted", devices: this.state.devices };
  }
}
