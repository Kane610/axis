/**
 * Removes and uploads application licenses from the Applications view.
 */
import {
  removeApplicationLicense,
  uploadApplicationLicense,
  type Application,
  type Device,
} from "../data/devices";
import { observeFields } from "../controllers/observe-fields";
import type { ApplicationsController } from "./applications";

export class ApplicationLicenseController {
  selection: Application | null = null;
  open = false;
  appName = "";
  file: File | null = null;
  error = "";
  dragging = false;

  constructor(private readonly applications: ApplicationsController) {
    observeFields(
      this,
      ["selection", "open", "appName", "file", "error", "dragging"],
      () => applications.host.requestUpdate(),
    );
  }

  async apply(device: Device): Promise<void> {
    const selection = this.selection;
    if (
      !selection ||
      this.appName !== selection.name ||
      !this.applications.applications?.includes(selection) ||
      this.applications.applicationPending ||
      this.applications.host.state.status !== "connected"
    )
      return;
    this.applications.applicationPending = true;
    this.applications.applicationMessage = "";
    this.error = "";
    try {
      await removeApplicationLicense(
        this.applications.host.connection,
        device.serial,
        selection,
      );
      this.selection = null;
      this.open = false;
      this.appName = "";
      this.file = null;
      this.applications.applicationFailed = false;
      this.applications.applicationMessage = "License change accepted.";
      this.applications.invalidateDeviceViews(device.serial);
      await this.applications.loadApplications(device.serial);
    } catch (error) {
      this.selection = null;
      this.appName = "";
      this.file = null;
      this.error = (error as Error).message;
      this.applications.applicationFailed = true;
      this.applications.applicationMessage = (error as Error).message;
      this.applications.applications = null;
      this.applications.invalidateDeviceViews(device.serial);
    } finally {
      this.applications.applicationPending = false;
      if (!this.open)
        void this.applications.host
          .updateComplete()
          .then(() =>
            this.applications.host
              .root()
              .querySelector<HTMLElement>(".license-trigger")
              ?.focus(),
          );
    }
  }

  close(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applications.applicationPending) return;
    this.open = false;
    this.selection = null;
    this.appName = "";
    this.file = null;
    this.error = "";
    this.dragging = false;
    void this.applications.host
      .updateComplete()
      .then(() =>
        this.applications.host
          .root()
          .querySelector<HTMLElement>(".license-trigger")
          ?.focus(),
      );
  }

  selectFile(files: FileList | null): void {
    if (!files || files.length === 0 || this.applications.applicationPending)
      return;
    this.file = null;
    this.error = "";
    if (files.length !== 1) {
      this.error = "Choose one license file.";
      return;
    }
    const file = files[0];
    if (!file.size || file.size > 1024 * 1024) {
      this.error = "Choose a non-empty license file up to 1 MiB.";
      return;
    }
    this.file = file;
  }

  async upload(device: Device): Promise<void> {
    const file = this.file;
    const app = this.applications.applications?.find(
      (item) => item.name === this.appName,
    );
    if (
      !file ||
      !app ||
      this.selection ||
      this.applications.applicationPending ||
      this.applications.host.state.status !== "connected"
    )
      return;
    this.applications.applicationPending = true;
    this.applications.applicationMessage = "";
    this.error = "";
    try {
      await uploadApplicationLicense(
        this.applications.host.connection,
        device.serial,
        app,
        file,
      );
      this.open = false;
      this.file = null;
      this.appName = "";
      this.applications.applicationFailed = false;
      this.applications.applicationMessage = "License change accepted.";
      this.applications.invalidateDeviceViews(device.serial);
      await this.applications.loadApplications(device.serial);
    } catch (error) {
      this.file = null;
      this.appName = "";
      this.error = (error as Error).message;
      this.applications.applicationFailed = true;
      this.applications.applicationMessage = (error as Error).message;
      this.applications.applications = null;
      this.applications.invalidateDeviceViews(device.serial);
    } finally {
      this.applications.applicationPending = false;
      if (!this.open)
        void this.applications.host
          .updateComplete()
          .then(() =>
            this.applications.host
              .root()
              .querySelector<HTMLElement>(".license-trigger")
              ?.focus(),
          );
    }
  }
}
