/**
 * Sends one read to a VAPIX JSON API the library does not support yet, from
 * the APIs view, and keeps the device's reply as it is. Only get… methods on
 * the device's own CGI paths reach the device; the server refuses the rest.
 */
import type { AxisConnection } from "../data/connection";
import { probeJsonApi } from "../data/devices";
import { LatestRequest } from "../controllers/latest-request";
import { observeFields } from "../controllers/observe-fields";

export type ApiProbeHost = {
  requestUpdate(): void;
  updateComplete(): Promise<unknown>;
  root(): ParentNode;
};

/** Parse the optional parameters field; returns an error message when invalid. */
export function probeParams(
  text: string,
): { params?: Record<string, unknown> } | string {
  if (!text.trim()) return {};
  try {
    const params: unknown = JSON.parse(text);
    if (params && typeof params === "object" && !Array.isArray(params))
      return { params: params as Record<string, unknown> };
  } catch {
    // Reported below like any other value that is not an object.
  }
  return "Parameters must be a JSON object, such as {}.";
}

export class ApiProbeController {
  open = false;
  path = "";
  method = "getSupportedVersions";
  apiVersion = "1.0";
  params = "";
  pending = false;
  error = "";
  /** The device's last reply, wrapped so that a null reply still shows. */
  reply: { value: unknown } | null = null;
  private readonly request = new LatestRequest();

  constructor(
    private readonly connection: AxisConnection,
    private readonly host: ApiProbeHost,
  ) {
    observeFields(
      this,
      [
        "open",
        "path",
        "method",
        "apiVersion",
        "params",
        "pending",
        "error",
        "reply",
      ],
      () => host.requestUpdate(),
    );
  }

  show = (): void => {
    this.open = true;
    this.error = "";
  };

  /** Close the dialog; a read in progress is dropped, never waited for. */
  close = (event?: Event): void => {
    event?.preventDefault();
    this.reset();
    void this.host
      .updateComplete()
      .then(() =>
        this.host
          .root()
          .querySelector<HTMLElement>(".api-probe-trigger")
          ?.focus(),
      );
  };

  /** Close without moving focus, as when the device dialog closes. */
  reset(): void {
    this.request.cancel();
    this.open = false;
    this.pending = false;
    this.error = "";
    this.reply = null;
  }

  async send(serial: string): Promise<void> {
    const params = probeParams(this.params);
    if (typeof params === "string") {
      this.error = params;
      return;
    }
    const current = this.request.start();
    this.pending = true;
    this.error = "";
    this.reply = null;
    try {
      const value = await probeJsonApi(this.connection, serial, {
        path: this.path.trim(),
        method: this.method.trim(),
        api_version: this.apiVersion.trim(),
        ...params,
      });
      if (current()) this.reply = { value };
    } catch (error) {
      if (current()) this.error = (error as Error).message;
    } finally {
      if (current()) this.pending = false;
    }
  }
}
