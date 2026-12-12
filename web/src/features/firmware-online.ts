import type { AxisConnection } from "../data/connection";
import type { OnlineFirmwareSnapshot } from "../data/devices";

export class OnlineFirmwareController {
  result: OnlineFirmwareSnapshot | null = null;
  error = "";
  pending = false;
  private connected = false;
  private generation = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly connection: AxisConnection,
    private readonly change: () => void,
  ) {}

  connectionChanged(connected: boolean): void {
    this.connected = connected;
    ++this.generation;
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
    this.connectionChanged(this.connected);
    this.change();
  }

  load = (): Promise<void> => this.request(false);
  check = (device?: string): Promise<void> => this.request(true, device);

  private async request(check: boolean, device?: string): Promise<void> {
    if (!this.connected || this.pending) return;
    const generation = this.generation;
    clearTimeout(this.timer);
    this.pending = true;
    this.error = "";
    this.change();
    try {
      const result = check
        ? await this.connection.callWS(
            "firmware/check-online",
            device ? { device } : {},
          )
        : await this.connection.callWS("firmware/online", {});
      if (generation === this.generation) this.result = result;
    } catch (error) {
      if (generation === this.generation) this.error = (error as Error).message;
    } finally {
      if (generation === this.generation) {
        this.pending = false;
        if (this.connected)
          this.timer = setTimeout(
            () => void this.load(),
            this.result?.checking && !this.error ? 1000 : 60000,
          );
        this.change();
      }
    }
  }
}
