import { ApplicationInstallationController } from "./application-installation";
import { ApplicationLicenseController } from "./application-license";
import { ApplicationUpdatesController } from "./application-updates";
import type { AppState } from "../controllers/app-state";
import { LatestRequest } from "../controllers/latest-request";
import {
  ApplicationRecords,
  cancelReads,
  type ApplicationRecord,
  type ApplicationRefresh,
} from "./application-records";
import { observeFields } from "../controllers/observe-fields";
import { type AxisConnection, type ConnectionStatus } from "../data/connection";
import {
  controlApplication,
  fetchAcapUpdates,
  fetchApplicationPolicy,
  fetchApplicationSupport,
  fetchApplications,
  setApplicationPolicy,
  type AcapCandidate,
  type AcapUpdate,
  type Application,
  type ApplicationAction,
  type CachedApplicationSummary,
  type CachedApplicationUpdate,
  type CachedDeviceViews,
  type Device,
} from "../data/devices";
import { compareApplicationVersions } from "../application-versions";
import type {
  DeviceViews,
  ReadKey,
  StatusView,
} from "../controllers/device-views";
import type { ViewStatus } from "../components/axis-view-status";
import type { DeviceCapabilities } from "./device-view-reads";

export type ApplicationsHost = {
  readonly connection: AxisConnection;
  readonly deviceViews: DeviceViews;
  readonly capabilities: Map<string, DeviceCapabilities>;
  /** Shell state: connection, selected device and view, loading, error. */
  readonly state: AppState;
  root(): Pick<ParentNode, "querySelector" | "querySelectorAll">;
  selectedInterface(): string | null;
  setSelectedInterface(value: string | null): void;
  requestUpdate(): void;
  updateComplete(): Promise<boolean>;
  broadcastCacheMessage(message: {
    type: "device-changed";
    serial: string;
  }): void;
  loadDeviceCache(serial: string): Promise<void>;
  showDeviceView(
    serial: string,
    view: StatusView,
    refresh?: boolean,
  ): Promise<void>;
  clearRestartConfirmation(): void;
};

export class ApplicationsController {
  private readonly records = new ApplicationRecords(() =>
    this.host.requestUpdate(),
  );
  applicationsOpen = false;
  applicationContextSerial = "";
  selectedApplication: Application | null = null;
  applicationLoading = false;
  applicationPending = false;
  applicationConfirmation: {
    app: Application;
    action: ApplicationAction;
  } | null = null;
  applicationMessage = "";
  applicationResult: Application | null = null;
  applicationFailed = false;
  policyConfirmation: boolean | null = null;
  readonly applicationInfoRequest = new LatestRequest();

  readonly license = new ApplicationLicenseController(this);
  readonly updates = new ApplicationUpdatesController(this);
  readonly installation = new ApplicationInstallationController(this);

  constructor(readonly host: ApplicationsHost) {
    observeFields(
      this,
      [
        "applicationsOpen",
        "selectedApplication",
        "applicationLoading",
        "applicationPending",
        "applicationConfirmation",
        "applicationMessage",
        "applicationResult",
        "applicationFailed",
        "policyConfirmation",
      ],
      () => this.host.requestUpdate(),
    );
  }

  private record(serial = this.host.state.selected): ApplicationRecord {
    return this.records.record(serial);
  }

  applicationStatus(serial: string): ViewStatus {
    return this.records.status(serial);
  }

  get applicationSupported(): boolean | null {
    return this.record().supported;
  }

  set applicationSupported(value: boolean | null) {
    this.record().supported = value;
    this.host.requestUpdate();
  }

  get applicationSupportError(): string {
    return this.record().supportError;
  }

  set applicationSupportError(value: string) {
    this.record().supportError = value;
    this.host.requestUpdate();
  }

  get applicationSupportPending(): ApplicationRecord["supportPending"] {
    return this.record().supportPending;
  }

  set applicationSupportPending(value: ApplicationRecord["supportPending"]) {
    this.record().supportPending = value;
    this.host.requestUpdate();
  }

  get applications(): Application[] | null {
    return this.record().applications;
  }

  set applications(value: Application[] | null) {
    this.record().applications = value;
    this.host.requestUpdate();
  }

  get applicationsStale(): boolean {
    return this.record().applicationsStale;
  }

  set applicationsStale(value: boolean) {
    this.record().applicationsStale = value;
    this.host.requestUpdate();
  }

  get applicationListError(): string {
    return this.record().listError;
  }

  set applicationListError(value: string) {
    this.record().listError = value;
    this.host.requestUpdate();
  }

  get applicationUpdates(): AcapUpdate[] {
    return this.record().updates;
  }

  set applicationUpdates(value: AcapUpdate[]) {
    this.record().updates = value;
    this.host.requestUpdate();
  }

  get applicationUpdatesError(): string {
    return this.record().updatesError;
  }

  set applicationUpdatesError(value: string) {
    this.record().updatesError = value;
    this.host.requestUpdate();
  }

  get applicationUpdatesLoading(): boolean {
    return this.record().updatesLoading;
  }

  set applicationUpdatesLoading(value: boolean) {
    this.record().updatesLoading = value;
    this.host.requestUpdate();
  }

  get applicationUpdatesStale(): boolean {
    return this.record().updatesStale;
  }

  set applicationUpdatesStale(value: boolean) {
    this.record().updatesStale = value;
    this.host.requestUpdate();
  }

  get applicationPolicy(): boolean | null {
    return this.record().policy;
  }

  set applicationPolicy(value: boolean | null) {
    this.record().policy = value;
    this.host.requestUpdate();
  }

  get applicationPolicyStale(): boolean {
    return this.record().policyStale;
  }

  set applicationPolicyStale(value: boolean) {
    this.record().policyStale = value;
    this.host.requestUpdate();
  }

  get applicationPolicyError(): string {
    return this.record().policyError;
  }

  set applicationPolicyError(value: string) {
    this.record().policyError = value;
    this.host.requestUpdate();
  }

  summary(serial: string): CachedApplicationSummary[] | undefined {
    return this.record(serial).cachedSummary;
  }

  savedUpdates(serial: string): CachedApplicationUpdate[] | undefined {
    return this.record(serial).cachedUpdates;
  }

  refresh(serial: string): ApplicationRefresh | undefined {
    return this.records.get(serial)?.refresh;
  }

  clearCachedApplicationViews(serial: string): void {
    const record = this.record(serial);
    record.cachedSummary = undefined;
    record.cachedUpdates = undefined;
  }

  preventsFileDrop(): boolean {
    return this.installation.open || this.license.open;
  }

  markStale(serial: string): void {
    this.records.stale(serial);
    const record = this.record(serial);
    if (record.applications || record.cachedSummary) {
      record.applicationsStale = true;
    }
    if (record.policy !== null) record.policyStale = true;
    if (record.updates.length || record.cachedUpdates)
      record.updatesStale = true;
    this.host.capabilities.delete(serial);
    if (this.host.state.selected === serial) {
      this.applicationsStale =
        this.applications !== null || record.cachedSummary !== undefined;
      this.applicationPolicyStale = this.applicationPolicy !== null;
      this.applicationUpdatesStale = true;
    }
    this.host.requestUpdate();
  }

  refreshActive(serial: string): void {
    if (this.host.state.selected !== serial || !this.applicationsOpen) return;
    if (this.updates.recovery) {
      void this.updates.refreshRecovery(serial);
      return;
    }
    void this.refreshApplications(serial);
  }

  forget(serial: string): void {
    this.clearCachedApplicationViews(serial);
    this.host.capabilities.delete(serial);
    const record = this.record(serial);
    if (this.applicationContextSerial === serial) {
      this.applicationContextSerial = "";
      cancelReads(record);
      this.updates.recoveryRequest.cancel();
      this.applicationLoading = false;
      this.applicationUpdatesLoading = false;
    }
    this.records.delete(serial);
    this.host.requestUpdate();
  }

  prune(serials: Set<string>): void {
    for (const serial of this.records.keys())
      if (!serials.has(serial)) this.records.delete(serial);
    this.host.requestUpdate();
  }

  hydrate(
    serial: string,
    cached: CachedDeviceViews,
    firmwareMatches: boolean,
  ): void {
    if (!firmwareMatches) return;
    this.records.hydrate(
      serial,
      cached,
      this.applicationContextSerial === serial,
    );
    this.host.requestUpdate();
  }

  dismiss(): void {
    if (this.applicationPending) return;
    const serial = this.host.state.selected;
    this.updates.recoveryRequest.cancel();
    if (serial) this.clearCachedApplicationViews(serial);
    const hadRecord = this.records.has(serial);
    const record = this.record(serial);
    cancelReads(record);
    if (!hadRecord) record.refresh = undefined;
    else this.records.stop(serial);
    this.applicationLoading = false;
    this.applicationsOpen = false;
    this.resetApplicationSupport();
    this.applications = null;
    this.applicationContextSerial = "";
    this.applicationsStale = false;
    this.applicationListError = "";
    this.selectedApplication = null;
    this.clearApplicationUpdates();
    this.installation.architectureRequest.cancel();
    this.applicationInfoRequest.cancel();
    this.installation.architecture = "";
    this.installation.sdks = "";
    this.applicationPolicy = null;
    this.license.selection = null;
    this.license.open = false;
    this.license.appName = "";
    this.license.file = null;
    this.license.error = "";
    this.license.dragging = false;
    this.applicationConfirmation = null;
    this.installation.open = false;
    this.installation.file = null;
    this.installation.error = "";
    this.installation.dragging = false;
    this.applicationMessage = "";
    this.host.requestUpdate();
  }

  disconnect(status: ConnectionStatus): void {
    this.updates.recoveryRequest.cancel();
    for (const [serial, record] of this.records) {
      cancelReads(record);
      if (record.refresh) this.records.stale(serial);
    }
    if (status === "reconnecting") {
      for (const record of this.records.values()) {
        record.applicationsStale = true;
        record.policyStale = true;
        record.updatesStale = true;
      }
    } else {
      for (const record of this.records.values()) record.refresh = undefined;
    }
    this.applicationsStale = this.applications !== null;
    this.applicationPolicyStale = this.applicationPolicy !== null;
    this.applicationUpdatesStale = true;
    this.resetApplicationSupport();
    this.applicationLoading = false;
    this.applicationConfirmation = null;
    this.policyConfirmation = null;
    this.installation.architectureRequest.cancel();
    this.applicationInfoRequest.cancel();
    if (this.updates.recovery) {
      this.applicationsStale = true;
      this.updates.recovery = {
        ...this.updates.recovery,
        status: "unavailable",
        confirming: false,
      };
    } else if (!this.applicationPending || !this.updates.confirmation)
      this.clearApplicationUpdates(true);
    this.installation.candidatesRequest.cancel();
    this.installation.detail = null;
    this.installation.candidatesLoading = false;
    this.installation.candidate = null;
    if (this.installation.open)
      this.installation.candidatesError =
        "Connection lost. Reconnect to check catalog packages.";
    this.host.requestUpdate();
  }

  reconnect(): void {
    if (!this.applicationsOpen || !this.host.state.selected) return;
    const serial = this.host.state.selected;
    const record = this.record(serial);
    const refresh = record.refreshRequest.start();
    this.records.begin(serial);
    const support = this.ensureApplicationSupport(serial);
    const request = this.record(serial).supportRequest.watch();
    void support.then(() => {
      if (!request() || !refresh()) return;
      this.finishApplicationSupport(serial);
      if (
        this.host.state.selected !== serial ||
        this.applicationSupported !== true
      )
        return;
      if (this.applicationPending) {
        this.records.stop(serial);
        return;
      }
      void this.loadApplicationInfo(serial);
      if (this.updates.recovery) void this.updates.refreshRecovery(serial);
      else void this.loadApplications(serial);
      if (this.installation.open) {
        void this.installation.loadArchitecture(serial);
        void this.installation.loadSdks(serial);
        void this.installation.loadCandidates(serial);
      }
    });
  }

  resetApplicationSupport(serial = this.host.state.selected): void {
    const record = this.record(serial);
    record.supportRequest.cancel();
    record.supportPending = null;
    record.supported = null;
    record.supportError = "";
    this.host.requestUpdate();
  }

  async ensureApplicationSupport(serial: string): Promise<void> {
    const record = this.record(serial);
    if (record.supported !== null) return;
    if (record.supportPending?.serial === serial)
      return record.supportPending.promise;
    const request = record.supportRequest.start();
    record.supportError = "";
    const promise = fetchApplicationSupport(this.host.connection, serial)
      .then(
        ({ apis, supported }) => {
          if (!request() || this.host.state.selected !== serial) return;
          record.supported = supported;
          const useApis =
            apis !== null &&
            !this.host.deviceViews.data(serial).apis &&
            !this.host.deviceViews.refresh(serial, "APIs") &&
            !(
              this.host.state.deviceView === "APIs" &&
              this.host.state.loading === "view"
            );
          if (apis && useApis) {
            this.host.deviceViews.setRefresh(serial, "APIs", {
              refreshedAt: Date.now(),
              stale: false,
              error: "",
            });
            this.host.deviceViews.setData(serial, {
              ...this.host.deviceViews.data(serial),
              apis,
            });
          }
        },
        (error: Error) => {
          if (request() && this.host.state.selected === serial)
            record.supportError = error.message;
        },
      )
      .finally(() => {
        if (request()) {
          record.supportPending = null;
          this.host.requestUpdate();
        }
      });
    record.supportPending = { serial, promise };
    return promise;
  }

  finishApplicationSupport(serial: string): void {
    const refresh = this.record(serial).refresh;
    if (!refresh || this.host.state.selected !== serial) return;
    const supported = this.record(serial).supported;
    if (supported !== true) {
      refresh.parts.list = "stale";
      refresh.parts.policy = "stale";
      refresh.parts.updates = "stale";
    }
    this.records.setPart(
      serial,
      "support",
      supported === null ? "failed" : "fresh",
      supported === false,
    );
  }

  async openApplications(serial: string, refresh = false): Promise<void> {
    if (this.applicationPending) return;
    void this.host.loadDeviceCache(serial);
    this.updates.recoveryRequest.cancel();
    this.host.state.loading = null;
    this.applicationsOpen = true;
    this.host.clearRestartConfirmation();
    if (this.applicationContextSerial !== serial) {
      this.applicationContextSerial = serial;
    }
    this.selectedApplication = null;
    this.host.state.error = "";
    this.applicationMessage = "";
    this.applicationConfirmation = null;
    this.policyConfirmation = null;
    this.installation.open = false;
    this.installation.file = null;
    this.installation.error = "";
    const applicationStatus = this.record(serial).refresh;
    if (!refresh && applicationStatus && !applicationStatus.persisted) return;
    if (applicationStatus?.persisted) applicationStatus.persisted = false;
    const record = this.record(serial);
    cancelReads(record);
    const request = record.refreshRequest.start();
    this.applicationLoading = false;
    this.applicationUpdatesLoading = false;
    this.records.begin(serial);
    if (refresh && this.applicationSupported !== true)
      this.resetApplicationSupport();
    await this.ensureApplicationSupport(serial);
    if (!request() || this.host.state.selected !== serial) return;
    this.finishApplicationSupport(serial);
    if (this.applicationSupported !== true) return;
    void this.loadApplicationInfo(serial);
    await this.loadApplications(serial);
  }

  async refreshApplications(serial: string): Promise<void> {
    if (
      this.applicationPending ||
      this.host.state.selected !== serial ||
      !this.applicationsOpen
    )
      return;
    const record = this.record(serial);
    cancelReads(record);
    const request = record.refreshRequest.start();
    this.applicationConfirmation = null;
    this.policyConfirmation = null;
    this.updates.confirmation = null;
    this.applicationLoading = true;
    this.applicationUpdatesLoading = false;
    this.records.stale(serial);
    this.records.begin(serial);
    this.resetApplicationSupport();
    await this.ensureApplicationSupport(serial);
    if (!request() || this.host.state.selected !== serial) return;
    this.finishApplicationSupport(serial);
    if (this.applicationSupported !== true) {
      this.applicationLoading = false;
      return;
    }
    void this.loadApplicationInfo(serial);
    await this.loadApplications(serial);
  }

  invalidateDeviceViews(serial: string, keepSelectedInterface = false): void {
    const record = this.record(serial);
    this.host.broadcastCacheMessage({ type: "device-changed", serial });
    this.applicationResult = null;
    this.host.deviceViews.clearData(serial);
    this.clearCachedApplicationViews(serial);
    cancelReads(record);
    this.applicationLoading = false;
    this.applicationUpdatesLoading = false;
    this.records.stale(serial);
    this.host.capabilities.delete(serial);
    if (this.host.state.selected === serial && !keepSelectedInterface) {
      this.host.setSelectedInterface(null);
    }
  }

  invalidateDeviceReadData(serial: string, exceptKey: ReadKey): void {
    this.host.deviceViews.clearData(serial, true, exceptKey);
  }

  async loadApplications(serial: string): Promise<Application[] | null> {
    const record = this.record(serial);
    const request = record.listRequest.start();
    const afterWrite = this.applicationPending;
    record.updatesRequest.cancel();
    this.applicationUpdatesLoading = false;
    this.records.setPart(serial, "list", "pending");
    this.records.setPart(serial, "updates", "pending");
    this.applicationLoading = true;
    try {
      const applications = await this.host.deviceViews.readCached(
        serial,
        "Applications",
        (onWarning) =>
          fetchApplications(this.host.connection, serial, onWarning),
        "list",
      );
      if (
        request() &&
        this.host.state.selected === serial &&
        (!this.applicationPending || afterWrite)
      ) {
        const record = this.record(serial);
        record.applications = applications;
        record.cachedSummary = undefined;
        record.applicationsStale = false;
        record.listError = "";
        this.applicationsStale = false;
        this.applicationListError = "";
        if (this.selectedApplication)
          this.selectedApplication =
            applications.find(
              (app) => app.name === this.selectedApplication?.name,
            ) ?? null;
        this.records.setPart(serial, "list", "fresh", true);
        void this.loadAcapUpdates(serial);
        return applications;
      }
    } catch (error) {
      if (
        request() &&
        this.host.state.selected === serial &&
        (!this.applicationPending || afterWrite)
      ) {
        const record = this.record(serial);
        record.applicationsStale =
          record.applications !== null || record.cachedSummary !== undefined;
        record.listError = (error as Error).message;
        this.selectedApplication = null;
        this.records.setPart(serial, "list", "failed");
        this.records.setPart(serial, "updates", "stale");
      }
    } finally {
      if (request()) this.applicationLoading = false;
    }
    return null;
  }

  async verifyApplicationWrite(
    device: Device,
    action: "Installed" | "Updated",
    candidate: AcapCandidate | null,
    before: Application[] = [],
  ): Promise<void> {
    this.applicationFailed = false;
    this.applicationMessage =
      "Upload accepted; outcome not yet verified. Checking device applications…";
    this.invalidateDeviceViews(device.serial);
    const applications = await this.loadApplications(device.serial);
    if (!applications) return;
    const app = candidate
      ? applications.find((item) => item.name === candidate.package.name)
      : null;
    if (candidate) {
      if (!app || app.version !== candidate.package.version) {
        this.applicationFailed = true;
        this.applicationMessage = `Upload accepted, but the requested version could not be verified. ${app ? `The device reports ${app.nice_name || app.name} ${app.version || "unknown version"} — ${app.status || "Unknown"}.` : "The device does not report this application installed."} Refresh and review device state before trying again.`;
        return;
      }
      this.applicationResult = app;
      this.applicationMessage = `${action} ${app.nice_name || app.name} ${app.version} — ${app.status || "Unknown"}.`;
    } else {
      const changed = applications.filter(
        (item) =>
          !before.some(
            (old) => old.name === item.name && old.version === item.version,
          ),
      );
      this.applicationResult = changed.length === 1 ? changed[0] : null;
      this.applicationMessage = changed.length
        ? `Upload accepted. Device now reports: ${changed.map((item) => `${item.nice_name || item.name} ${item.version || "unknown version"} — ${item.status || "Unknown"}`).join("; ")}.`
        : "Upload accepted. Application list refreshed; verify the uploaded package's version and status below.";
    }
  }

  clearApplicationUpdates(keepData = false): void {
    this.record().updatesRequest.cancel();
    if (!keepData) {
      this.applicationUpdates = [];
      this.applicationUpdatesError = "";
      this.applicationUpdatesStale = false;
    }
    this.applicationUpdatesLoading = false;
    this.updates.app = null;
    this.updates.expanded = false;
    this.updates.confirmation = null;
    this.updates.recovery = null;
  }

  async loadAcapUpdates(serial: string): Promise<void> {
    const record = this.record(serial);
    const request = record.updatesRequest.start();
    this.records.setPart(serial, "updates", "pending");
    this.applicationUpdatesLoading = true;
    try {
      const catalog = await this.host.connection.callWS("acap/catalog", {});
      if (catalog.error) throw new Error(catalog.error);
      const updates =
        catalog.folder && catalog.packages.length
          ? await this.host.deviceViews.readCached(
              serial,
              "Applications",
              (onWarning) =>
                fetchAcapUpdates(this.host.connection, serial, onWarning),
              "updates",
            )
          : [];
      if (request() && this.host.state.selected === serial) {
        const ordered = updates.map((update) => ({
          ...update,
          candidates: [...update.candidates].sort((a, b) =>
            compareApplicationVersions(a.package.version, b.package.version),
          ),
        }));
        record.updates = ordered;
        record.cachedUpdates = undefined;
        record.updatesStale = false;
        record.updatesError = "";
        this.records.setPart(serial, "updates", "fresh", true);
      }
    } catch (error) {
      if (request() && this.host.state.selected === serial) {
        record.updatesError = (error as Error).message;
        record.updatesStale = true;
        this.records.setPart(serial, "updates", "failed");
      }
    } finally {
      if (request()) this.applicationUpdatesLoading = false;
    }
  }

  async loadApplicationInfo(serial: string): Promise<void> {
    const record = this.record(serial);
    const current = record.policyRequest.start();
    this.records.setPart(serial, "policy", "pending");
    if (this.applicationPolicy === null)
      this.applicationPolicyError = "Loading…";
    try {
      const policy = await this.host.deviceViews.readCached(
        serial,
        "Applications",
        (onWarning) =>
          fetchApplicationPolicy(this.host.connection, serial, onWarning),
        "policy",
      );
      if (current() && this.host.state.selected === serial) {
        const record = this.record(serial);
        if (policy !== record.policy) this.policyConfirmation = null;
        record.policy = policy;
        record.policyStale = false;
        record.policyError = "";
        this.records.setPart(serial, "policy", "fresh", true);
      }
    } catch (error) {
      if (current() && this.host.state.selected === serial) {
        const record = this.record(serial);
        record.policyStale = true;
        this.policyConfirmation = null;
        record.policyError = `Unavailable: ${(error as Error).message}`;
        this.records.setPart(serial, "policy", "failed");
      }
    }
  }

  async applyPolicy(device: Device): Promise<void> {
    const previous = this.policyConfirmation;
    if (
      previous === null ||
      this.applicationPolicy !== previous ||
      this.applicationPolicyStale ||
      this.applicationsStale ||
      this.applicationSupported !== true ||
      this.applicationPending ||
      this.host.state.status !== "connected"
    )
      return;
    this.record(device.serial).policyRequest.cancel();
    this.records.setPart(device.serial, "policy", "stale");
    this.applicationPending = true;
    this.policyConfirmation = null;
    try {
      await setApplicationPolicy(
        this.host.connection,
        device.serial,
        previous,
        !previous,
      );
      this.applicationPolicy = !previous;
      this.applicationPolicyStale = false;
      this.applicationPolicyError = "";
      this.records.setPart(device.serial, "policy", "fresh", true);
    } catch (error) {
      this.applicationPolicy = null;
      this.applicationPolicyStale = true;
      this.applicationPolicyError = (error as Error).message;
      this.records.setPart(device.serial, "policy", "failed");
    } finally {
      this.host.broadcastCacheMessage({
        type: "device-changed",
        serial: device.serial,
      });
      this.applicationPending = false;
    }
  }

  closeApplications(restore = true): void {
    if (this.applicationPending) return;
    this.updates.recoveryRequest.cancel();
    this.applicationsOpen = false;
    this.updates.app = null;
    this.updates.expanded = false;
    this.updates.confirmation = null;
    this.updates.recovery = null;
    this.installation.architectureRequest.cancel();
    this.applicationInfoRequest.cancel();
    this.installation.architecture = "";
    this.installation.sdks = "";
    this.license.selection = null;
    this.license.open = false;
    this.license.appName = "";
    this.license.file = null;
    this.license.error = "";
    this.license.dragging = false;
    this.selectedApplication = null;
    this.applicationConfirmation = null;
    this.installation.open = false;
    this.installation.file = null;
    this.installation.error = "";
    this.installation.dragging = false;
    this.applicationMessage = "";
    if (restore) {
      void this.host
        .updateComplete()
        .then(() =>
          (
            this.host
              .root()
              .querySelector<HTMLElement>(".application-trigger") ??
            this.host
              .root()
              .querySelector<HTMLElement>(".device-views axis-button.active")
          )?.focus(),
        );
      if (this.host.state.selected && this.host.state.status === "connected")
        void this.host.showDeviceView(
          this.host.state.selected,
          this.host.state.deviceView,
        );
    }
  }

  async applyApplicationAction(
    device: Device,
    selection = this.applicationConfirmation,
  ): Promise<void> {
    if (
      !selection ||
      !this.applications?.includes(selection.app) ||
      this.applicationsStale ||
      this.applicationSupported !== true ||
      this.host.state.status !== "connected" ||
      this.host.state.selected !== device.serial ||
      this.applicationPending
    )
      return;
    this.applicationPending = true;
    this.applicationFailed = false;
    this.applicationMessage = `${{ start: "Starting", stop: "Stopping", restart: "Restarting", remove: "Uninstalling" }[selection.action]} ${selection.app.nice_name || selection.app.name}…`;
    try {
      await controlApplication(
        this.host.connection,
        device.serial,
        selection.app,
        selection.action,
      );
      this.applicationConfirmation = null;
      this.applicationFailed = false;
      this.applicationMessage =
        "Application action accepted; outcome not yet verified. Checking device applications…";
      this.invalidateDeviceViews(device.serial);
      const applications = await this.loadApplications(device.serial);
      if (applications) {
        const app = applications.find(
          (item) => item.name === selection.app.name,
        );
        const expected = selection.action === "stop" ? "Stopped" : "Running";
        const verified =
          selection.action === "remove"
            ? !app
            : app?.status === expected &&
              app.version === selection.app.version &&
              app.vendor === selection.app.vendor;
        this.applicationFailed = !verified;
        this.applicationMessage =
          selection.action === "remove" && verified
            ? `Uninstalled ${selection.app.nice_name || selection.app.name}.`
            : `${verified ? "Device reports" : "Action accepted, but the expected state was not observed:"} ${app ? `${app.nice_name || app.name} ${app.version || "unknown version"} — ${app.status || "Unknown"}.` : "The application is not reported installed."}`;
      }
    } catch (error) {
      this.applicationConfirmation = null;
      this.applicationFailed = true;
      this.applicationMessage = (error as Error).message;
      this.applicationsStale = true;
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
    }
  }
}
