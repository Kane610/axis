/**
 * Updates an installed application to a catalog version, and checks what was
 * installed when the outcome of an update is unknown.
 */
import { restoreFocus } from "../components/focus";
import { LatestRequest } from "../controllers/latest-request";
import { ApplicationWriteError } from "../data/connection";
import {
  fetchApplications,
  updateApplication,
  type AcapCandidate,
  type Application,
  type Device,
} from "../data/devices";
import { observeFields } from "../controllers/observe-fields";
import type { ApplicationsController } from "./applications";

export class ApplicationUpdatesController {
  app: Application | null = null;
  expanded = false;
  confirmation: {
    app: Application;
    candidate: AcapCandidate;
  } | null = null;
  recovery: {
    app: Application;
    candidate: AcapCandidate;
    message: string;
    eligible: boolean;
    status: "checking" | "installed" | "missing" | "changed" | "unavailable";
    confirming: boolean;
    refreshError: string;
  } | null = null;
  readonly recoveryRequest = new LatestRequest();

  constructor(private readonly applications: ApplicationsController) {
    observeFields(this, ["app", "expanded", "confirmation", "recovery"], () =>
      applications.host.requestUpdate(),
    );
  }

  async apply(device: Device): Promise<void> {
    const selection = this.confirmation;
    if (
      !selection ||
      !this.applications.applications?.includes(selection.app) ||
      this.applications.applicationsStale ||
      this.applications.applicationSupported !== true ||
      this.applications.applicationUpdatesLoading ||
      this.applications.applicationUpdatesStale ||
      !!this.applications.applicationUpdatesError ||
      !this.applications.applicationUpdates.some(
        (update) =>
          update.name === selection.app.name &&
          update.version === selection.app.version &&
          update.status === selection.app.status &&
          update.candidates.includes(selection.candidate),
      ) ||
      this.applications.applicationPending ||
      this.applications.host.state.status !== "connected"
    )
      return;
    this.applications.applicationPending = true;
    this.applications.applicationMessage = "";
    try {
      await updateApplication(
        this.applications.host.connection,
        device.serial,
        selection.app,
        selection.candidate,
      );
      this.confirmation = null;
      this.app = null;
      await this.applications.verifyApplicationWrite(
        device,
        "Updated",
        selection.candidate,
      );
    } catch (error) {
      this.confirmation = null;
      this.applications.applicationsStale = true;
      this.recovery = {
        ...selection,
        message: (error as Error).message,
        eligible:
          error instanceof ApplicationWriteError && error.deviceCode === 27,
        status:
          this.applications.host.state.status === "connected"
            ? "checking"
            : "unavailable",
        confirming: false,
        refreshError: "",
      };
      this.applications.invalidateDeviceViews(device.serial);
    } finally {
      this.applications.applicationPending = false;
    }
    if (this.recovery) await this.refreshRecovery(device.serial);
  }

  async refreshRecovery(serial: string): Promise<void> {
    if (!this.recovery || this.applications.host.state.status !== "connected")
      return;
    this.applications.applicationsStale = true;
    const recovery = (this.recovery = {
      ...this.recovery,
      status: "checking",
      confirming: false,
      refreshError: "",
    });
    const operation = this.recoveryRequest.start();
    this.applications.applicationLoading = true;
    try {
      const applications = await fetchApplications(
        this.applications.host.connection,
        serial,
      );
      if (!operation() || this.recovery !== recovery) return;
      const app = applications.find((item) => item.name === recovery.app.name);
      this.applications.applications = applications;
      this.applications.applicationsStale = false;
      this.recovery = {
        ...recovery,
        status: !app
          ? "missing"
          : app.version === recovery.app.version &&
              app.status === recovery.app.status &&
              app.vendor === recovery.app.vendor
            ? "installed"
            : "changed",
      };
    } catch (error) {
      if (operation() && this.recovery === recovery)
        this.recovery = {
          ...recovery,
          status: "unavailable",
          refreshError: (error as Error).message,
        };
    } finally {
      if (operation()) this.applications.applicationLoading = false;
    }
  }

  async applyReplacement(device: Device): Promise<void> {
    const recovery = this.recovery;
    if (
      !recovery ||
      !recovery.confirming ||
      !recovery.eligible ||
      !recovery.candidate.replacement ||
      !["installed", "missing"].includes(recovery.status) ||
      this.applications.applicationPending ||
      this.applications.host.state.status !== "connected" ||
      this.applications.applicationsStale
    )
      return;
    this.applications.applicationPending = true;
    try {
      await this.applications.host.connection.replaceApplication(
        device.serial,
        recovery.app,
        recovery.candidate,
        recovery.status === "installed",
      );
      this.recovery = null;
      this.app = null;
      await this.applications.verifyApplicationWrite(
        device,
        "Installed",
        recovery.candidate,
      );
    } catch (error) {
      this.recovery = {
        ...recovery,
        message: (error as Error).message,
        status:
          this.applications.host.state.status === "connected"
            ? "checking"
            : "unavailable",
        confirming: false,
        refreshError: "",
      };
      this.applications.applicationsStale = true;
      this.applications.invalidateDeviceViews(device.serial);
    } finally {
      this.applications.applicationPending = false;
    }
    if (this.recovery) await this.refreshRecovery(device.serial);
  }

  close(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applications.applicationPending) return;
    if (event?.type === "cancel" && this.confirmation) {
      this.backToVersions();
      return;
    }
    if (
      this.recovery &&
      !this.applications.applicationsStale &&
      !this.applications.applications?.some(
        (app) => app.name === this.recovery?.app.name,
      )
    )
      this.applications.selectedApplication = null;
    else if (this.recovery && !this.applications.applicationsStale)
      this.applications.selectedApplication =
        this.applications.applications?.find(
          (app) => app.name === this.recovery?.app.name,
        ) ?? null;
    this.recovery = null;
    this.app = null;
    this.confirmation = null;
    this.expanded = false;
    restoreFocus(
      this.applications.host.updateComplete(),
      () => this.applications.host.root(),
      ".versions-trigger",
    );
  }

  backToVersions(): void {
    const filename = this.confirmation?.candidate.package.filename;
    this.confirmation = null;
    restoreFocus(
      this.applications.host.updateComplete(),
      () => this.applications.host.root(),
      {
        selector: ".update-dialog axis-button[data-package-file]",
        attribute: "data-package-file",
        value: filename,
      },
    );
  }
}
