import {
  ApplicationWriteError,
  type AxisConnection,
  type ConnectionStatus,
} from "../data/connection";
import {
  controlApplication,
  fetchAcapInstallCandidates,
  fetchAcapUpdates,
  fetchApplicationPolicy,
  fetchApplicationSdks,
  fetchApplicationSupport,
  fetchApplications,
  fetchArchitecture,
  installApplication,
  installCatalogApplication,
  removeApplicationLicense,
  setApplicationPolicy,
  updateApplication,
  uploadApplicationLicense,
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

type DeviceCapabilities = {
  firmware: string;
};

type ApplicationPart = "support" | "list" | "policy" | "updates";
type PartStatus = "missing" | "pending" | "fresh" | "stale" | "failed";
type ApplicationRefresh = {
  parts: Record<ApplicationPart, PartStatus>;
  hasData: boolean;
  refreshedAt: number | null;
  persisted?: boolean;
};
type ApplicationRecord = {
  refresh?: ApplicationRefresh;
  refreshRequest: number;
  listRequest: number;
  policyRequest: number;
  updatesRequest: number;
  supported: boolean | null;
  supportError: string;
  supportRequest: number;
  supportPending: { serial: string; promise: Promise<void> } | null;
  cachedSummary?: CachedApplicationSummary[];
  cachedUpdates?: CachedApplicationUpdate[];
  applications: Application[] | null;
  applicationsStale: boolean;
  listError: string;
  updates: AcapUpdate[];
  updatesError: string;
  updatesLoading: boolean;
  updatesStale: boolean;
  policy: boolean | null;
  policyStale: boolean;
  policyError: string;
};

function emptyApplicationRecord(): ApplicationRecord {
  return {
    refreshRequest: 0,
    listRequest: 0,
    policyRequest: 0,
    updatesRequest: 0,
    supported: null,
    supportError: "",
    supportRequest: 0,
    supportPending: null,
    applications: null,
    applicationsStale: false,
    listError: "",
    updates: [],
    updatesError: "",
    updatesLoading: false,
    updatesStale: false,
    policy: null,
    policyStale: false,
    policyError: "",
  };
}

export type ApplicationsHost = {
  readonly connection: AxisConnection;
  readonly deviceViews: DeviceViews;
  readonly capabilities: Map<string, DeviceCapabilities>;
  root(): Pick<ParentNode, "querySelector" | "querySelectorAll">;
  selected(): string;
  selectedInterface(): string | null;
  setSelectedInterface(value: string | null): void;
  deviceView(): StatusView;
  viewLoading(): "view" | "interface" | null;
  connectionStatus(): ConnectionStatus | "link-required";
  requestUpdate(): void;
  updateComplete(): Promise<boolean>;
  clearError(): void;
  setLoading(value: "view" | "interface" | null): void;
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
  private readonly records = new Map<string, ApplicationRecord>();
  applicationsOpen = false;
  applicationContextSerial = "";
  selectedApplication: Application | null = null;
  applicationLoading = false;
  applicationPending = false;
  applicationConfirmation: {
    app: Application;
    action: ApplicationAction;
  } | null = null;
  updateApp: Application | null = null;
  expandedUpdates = false;
  updateConfirmation: {
    app: Application;
    candidate: AcapCandidate;
  } | null = null;
  updateRecovery: {
    app: Application;
    candidate: AcapCandidate;
    message: string;
    eligible: boolean;
    status: "checking" | "installed" | "missing" | "changed" | "unavailable";
    confirming: boolean;
    refreshError: string;
  } | null = null;
  installationOpen = false;
  installationFile: File | null = null;
  installationError = "";
  installationDragging = false;
  installCandidates: AcapCandidate[] | null = null;
  installCandidatesLoading = false;
  installCandidatesError = "";
  installAppsExpanded = false;
  installExpandedApp = "";
  installCandidatesExpanded = false;
  installCandidate: AcapCandidate | null = null;
  installDetail: AcapCandidate | null = null;
  installCandidatesRequest = 0;
  applicationMessage = "";
  applicationResult: Application | null = null;
  applicationFailed = false;
  applicationArchitecture = "";
  applicationSdks = "";
  policyConfirmation: boolean | null = null;
  licenseSelection: Application | null = null;
  licenseOpen = false;
  licenseAppName = "";
  licenseFile: File | null = null;
  licenseError = "";
  licenseDragging = false;
  architectureRequest = 0;
  applicationInfoRequest = 0;
  recoveryRequest = 0;

  constructor(readonly host: ApplicationsHost) {
    for (const key of [
      "applicationsOpen",
      "selectedApplication",
      "applicationLoading",
      "applicationPending",
      "applicationConfirmation",
      "updateApp",
      "expandedUpdates",
      "updateConfirmation",
      "updateRecovery",
      "installationOpen",
      "installationFile",
      "installationError",
      "installationDragging",
      "installCandidates",
      "installCandidatesLoading",
      "installCandidatesError",
      "installAppsExpanded",
      "installExpandedApp",
      "installCandidatesExpanded",
      "installCandidate",
      "installDetail",
      "applicationMessage",
      "applicationResult",
      "applicationFailed",
      "applicationArchitecture",
      "applicationSdks",
      "policyConfirmation",
      "licenseSelection",
      "licenseOpen",
      "licenseAppName",
      "licenseFile",
      "licenseError",
      "licenseDragging",
    ] as const)
      this.observeState(key);
  }

  private observeState<K extends keyof ApplicationsController>(key: K): void {
    let value = this[key];
    Object.defineProperty(this, key, {
      configurable: true,
      enumerable: true,
      get: () => value,
      set: (next: this[K]) => {
        if (Object.is(value, next)) return;
        value = next;
        this.host.requestUpdate();
      },
    });
  }

  private record(serial = this.host.selected()): ApplicationRecord {
    let record = this.records.get(serial);
    if (!record) {
      record = emptyApplicationRecord();
      this.records.set(serial, record);
    }
    return record;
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
    return this.installationOpen || this.licenseOpen;
  }

  markStale(serial: string): void {
    this.staleApplicationRefresh(serial);
    const record = this.record(serial);
    if (record.applications || record.cachedSummary) {
      record.applicationsStale = true;
    }
    if (record.policy !== null) record.policyStale = true;
    if (record.updates.length || record.cachedUpdates)
      record.updatesStale = true;
    this.host.capabilities.delete(serial);
    if (this.host.selected() === serial) {
      this.applicationsStale =
        this.applications !== null || record.cachedSummary !== undefined;
      this.applicationPolicyStale = this.applicationPolicy !== null;
      this.applicationUpdatesStale = true;
    }
    this.host.requestUpdate();
  }

  refreshActive(serial: string): void {
    if (this.host.selected() !== serial || !this.applicationsOpen) return;
    if (this.updateRecovery) {
      void this.refreshUpdateRecovery(serial);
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
      ++record.refreshRequest;
      ++record.listRequest;
      ++record.policyRequest;
      ++record.updatesRequest;
      ++this.recoveryRequest;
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
    const record = this.record(serial);
    const active = this.applicationContextSerial === serial;
    const previousStatus = record.refresh;
    const applied: { part: ApplicationPart; refreshedAt: number }[] = [];
    if (cached.applications && !record.applications) {
      record.cachedSummary = cached.applications.data;
      if (active) record.applicationsStale = true;
      applied.push({
        part: "list",
        refreshedAt: cached.applications.refreshed_at,
      });
    }
    if (cached.policy && record.policy === null) {
      record.policy = cached.policy.data;
      record.policyStale = true;
      applied.push({ part: "policy", refreshedAt: cached.policy.refreshed_at });
    }
    if (
      cached.updates &&
      !record.updates.length &&
      previousStatus?.parts.updates !== "fresh"
    ) {
      record.cachedUpdates = cached.updates.data;
      if (active) record.updatesStale = true;
      applied.push({
        part: "updates",
        refreshedAt: cached.updates.refreshed_at,
      });
    }
    if (applied.length) {
      const parts: ApplicationRefresh["parts"] = {
        ...(previousStatus?.parts ?? {
          support: "missing",
          list: "missing",
          policy: "missing",
          updates: "missing",
        }),
      };
      for (const { part } of applied)
        if (parts[part] === "missing") parts[part] = "stale";
      record.refresh = {
        parts,
        hasData: true,
        refreshedAt:
          previousStatus?.refreshedAt ??
          Math.min(...applied.map(({ refreshedAt }) => refreshedAt)),
        persisted: !Object.values(parts).includes("pending"),
      };
    }
    this.host.requestUpdate();
  }

  dismiss(): void {
    if (this.applicationPending) return;
    const serial = this.host.selected();
    ++this.recoveryRequest;
    if (serial) this.clearCachedApplicationViews(serial);
    const hadRecord = this.records.has(serial);
    const record = this.record(serial);
    ++record.refreshRequest;
    ++record.listRequest;
    ++record.policyRequest;
    ++record.updatesRequest;
    if (!hadRecord) record.refresh = undefined;
    else this.stopApplicationRefresh(serial);
    this.applicationLoading = false;
    this.applicationsOpen = false;
    this.resetApplicationSupport();
    this.applications = null;
    this.applicationContextSerial = "";
    this.applicationsStale = false;
    this.applicationListError = "";
    this.selectedApplication = null;
    this.clearApplicationUpdates();
    ++this.architectureRequest;
    ++this.applicationInfoRequest;
    this.applicationArchitecture = "";
    this.applicationSdks = "";
    this.applicationPolicy = null;
    this.licenseSelection = null;
    this.licenseOpen = false;
    this.licenseAppName = "";
    this.licenseFile = null;
    this.licenseError = "";
    this.licenseDragging = false;
    this.applicationConfirmation = null;
    this.installationOpen = false;
    this.installationFile = null;
    this.installationError = "";
    this.installationDragging = false;
    this.applicationMessage = "";
    this.host.requestUpdate();
  }

  disconnect(status: ConnectionStatus): void {
    ++this.recoveryRequest;
    for (const [serial, record] of this.records) {
      ++record.refreshRequest;
      ++record.listRequest;
      ++record.policyRequest;
      ++record.updatesRequest;
      if (record.refresh) this.staleApplicationRefresh(serial);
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
    ++this.architectureRequest;
    ++this.applicationInfoRequest;
    if (this.updateRecovery) {
      this.applicationsStale = true;
      this.updateRecovery = {
        ...this.updateRecovery,
        status: "unavailable",
        confirming: false,
      };
    } else if (!this.applicationPending || !this.updateConfirmation)
      this.clearApplicationUpdates(true);
    ++this.installCandidatesRequest;
    this.installDetail = null;
    this.installCandidatesLoading = false;
    this.installCandidate = null;
    if (this.installationOpen)
      this.installCandidatesError =
        "Connection lost. Reconnect to check catalog packages.";
    this.host.requestUpdate();
  }

  reconnect(): void {
    if (!this.applicationsOpen || !this.host.selected()) return;
    const serial = this.host.selected();
    const record = this.record(serial);
    const refresh = ++record.refreshRequest;
    this.beginApplicationRefresh(serial);
    const support = this.ensureApplicationSupport(serial);
    const request = this.record(serial).supportRequest;
    void support.then(() => {
      if (
        request !== this.record(serial).supportRequest ||
        refresh !== record.refreshRequest
      )
        return;
      this.finishApplicationSupport(serial);
      if (this.host.selected() !== serial || this.applicationSupported !== true)
        return;
      if (this.applicationPending) {
        this.stopApplicationRefresh(serial);
        return;
      }
      void this.loadApplicationInfo(serial);
      if (this.updateRecovery) void this.refreshUpdateRecovery(serial);
      else void this.loadApplications(serial);
      if (this.installationOpen) {
        void this.loadArchitecture(serial);
        void this.loadApplicationSdks(serial);
        void this.loadInstallCandidates(serial);
      }
    });
  }

  resetApplicationSupport(serial = this.host.selected()): void {
    const record = this.record(serial);
    ++record.supportRequest;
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
    const request = ++record.supportRequest;
    record.supportError = "";
    const promise = fetchApplicationSupport(this.host.connection, serial)
      .then(
        ({ apis, supported }) => {
          if (
            request !== record.supportRequest ||
            this.host.selected() !== serial
          )
            return;
          record.supported = supported;
          const useApis =
            apis !== null &&
            !this.host.deviceViews.data(serial).apis &&
            !this.host.deviceViews.refresh(serial, "APIs") &&
            !(
              this.host.deviceView() === "APIs" &&
              this.host.viewLoading() === "view"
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
          if (
            request === record.supportRequest &&
            this.host.selected() === serial
          )
            record.supportError = error.message;
        },
      )
      .finally(() => {
        if (request === record.supportRequest) {
          record.supportPending = null;
          this.host.requestUpdate();
        }
      });
    record.supportPending = { serial, promise };
    return promise;
  }

  applicationStatus(serial: string): ViewStatus {
    const refresh = this.record(serial).refresh;
    if (!refresh) return "unavailable";
    if (Object.values(refresh.parts).includes("pending")) return "fetching";
    if (
      refresh.parts.support === "fresh" &&
      (this.record(serial).supported === false ||
        Object.values(refresh.parts).every((part) => part === "fresh"))
    )
      return "fresh";
    return refresh.hasData ? "cached" : "unavailable";
  }

  setApplicationPart(
    serial: string,
    part: ApplicationPart,
    value: PartStatus,
    hasData = false,
  ): void {
    const refresh = this.record(serial).refresh;
    if (!refresh) return;
    const previous = this.applicationStatus(serial);
    refresh.parts[part] = value;
    if (value === "pending" || value === "fresh") refresh.persisted = false;
    refresh.hasData ||= hasData;
    if (previous !== "fresh" && this.applicationStatus(serial) === "fresh")
      refresh.refreshedAt = Date.now();
    this.host.requestUpdate();
  }

  beginApplicationRefresh(serial: string): void {
    const record = this.record(serial);
    const previous = record.refresh;
    record.refresh = {
      parts: {
        support: "pending",
        list: "pending",
        policy: "pending",
        updates: "pending",
      },
      hasData:
        previous?.hasData ??
        (record.applications !== null ||
          record.cachedSummary !== undefined ||
          record.policy !== null ||
          record.cachedUpdates !== undefined),
      refreshedAt: previous?.refreshedAt ?? null,
      persisted: false,
    };
    this.host.requestUpdate();
  }

  finishApplicationSupport(serial: string): void {
    const refresh = this.record(serial).refresh;
    if (!refresh || this.host.selected() !== serial) return;
    const supported = this.record(serial).supported;
    if (supported !== true) {
      refresh.parts.list = "stale";
      refresh.parts.policy = "stale";
      refresh.parts.updates = "stale";
    }
    this.setApplicationPart(
      serial,
      "support",
      supported === null ? "failed" : "fresh",
      supported === false,
    );
  }

  staleApplicationRefresh(serial: string): void {
    const refresh = this.record(serial).refresh;
    if (!refresh) return;
    for (const part of Object.keys(refresh.parts) as ApplicationPart[])
      if (refresh.parts[part] === "fresh" || refresh.parts[part] === "pending")
        refresh.parts[part] = "stale";
    this.host.requestUpdate();
  }

  stopApplicationRefresh(serial: string): void {
    const refresh = this.record(serial).refresh;
    if (!refresh) return;
    for (const part of Object.keys(refresh.parts) as ApplicationPart[])
      if (refresh.parts[part] === "pending") refresh.parts[part] = "stale";
    this.host.requestUpdate();
  }

  async openApplications(serial: string, refresh = false): Promise<void> {
    if (this.applicationPending) return;
    void this.host.loadDeviceCache(serial);
    ++this.recoveryRequest;
    this.host.setLoading(null);
    this.applicationsOpen = true;
    this.host.clearRestartConfirmation();
    if (this.applicationContextSerial !== serial) {
      this.applicationContextSerial = serial;
    }
    this.selectedApplication = null;
    this.host.clearError();
    this.applicationMessage = "";
    this.applicationConfirmation = null;
    this.policyConfirmation = null;
    this.installationOpen = false;
    this.installationFile = null;
    this.installationError = "";
    const applicationStatus = this.record(serial).refresh;
    if (!refresh && applicationStatus && !applicationStatus.persisted) return;
    if (applicationStatus?.persisted) applicationStatus.persisted = false;
    const record = this.record(serial);
    const request = ++record.refreshRequest;
    ++record.listRequest;
    ++record.policyRequest;
    ++record.updatesRequest;
    this.applicationLoading = false;
    this.applicationUpdatesLoading = false;
    this.beginApplicationRefresh(serial);
    if (refresh && this.applicationSupported !== true)
      this.resetApplicationSupport();
    await this.ensureApplicationSupport(serial);
    if (record.refreshRequest !== request || this.host.selected() !== serial)
      return;
    this.finishApplicationSupport(serial);
    if (this.applicationSupported !== true) return;
    void this.loadApplicationInfo(serial);
    await this.loadApplications(serial);
  }

  async refreshApplications(serial: string): Promise<void> {
    if (
      this.applicationPending ||
      this.host.selected() !== serial ||
      !this.applicationsOpen
    )
      return;
    const record = this.record(serial);
    const request = ++record.refreshRequest;
    ++record.listRequest;
    ++record.policyRequest;
    ++record.updatesRequest;
    this.applicationConfirmation = null;
    this.policyConfirmation = null;
    this.updateConfirmation = null;
    this.applicationLoading = true;
    this.applicationUpdatesLoading = false;
    this.staleApplicationRefresh(serial);
    this.beginApplicationRefresh(serial);
    this.resetApplicationSupport();
    await this.ensureApplicationSupport(serial);
    if (record.refreshRequest !== request || this.host.selected() !== serial)
      return;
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
    ++record.refreshRequest;
    ++record.listRequest;
    ++record.policyRequest;
    ++record.updatesRequest;
    this.applicationLoading = false;
    this.applicationUpdatesLoading = false;
    this.staleApplicationRefresh(serial);
    this.host.capabilities.delete(serial);
    if (this.host.selected() === serial && !keepSelectedInterface) {
      this.host.setSelectedInterface(null);
    }
  }

  invalidateDeviceReadData(serial: string, exceptKey: ReadKey): void {
    this.host.deviceViews.clearData(serial, true, exceptKey);
  }

  async loadApplications(serial: string): Promise<Application[] | null> {
    const record = this.record(serial);
    const request = ++record.listRequest;
    const afterWrite = this.applicationPending;
    ++record.updatesRequest;
    this.applicationUpdatesLoading = false;
    this.setApplicationPart(serial, "list", "pending");
    this.setApplicationPart(serial, "updates", "pending");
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
        record.listRequest === request &&
        this.host.selected() === serial &&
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
        this.setApplicationPart(serial, "list", "fresh", true);
        void this.loadAcapUpdates(serial);
        return applications;
      }
    } catch (error) {
      if (
        record.listRequest === request &&
        this.host.selected() === serial &&
        (!this.applicationPending || afterWrite)
      ) {
        const record = this.record(serial);
        record.applicationsStale =
          record.applications !== null || record.cachedSummary !== undefined;
        record.listError = (error as Error).message;
        this.selectedApplication = null;
        this.setApplicationPart(serial, "list", "failed");
        this.setApplicationPart(serial, "updates", "stale");
      }
    } finally {
      if (record.listRequest === request) this.applicationLoading = false;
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
    ++this.record().updatesRequest;
    if (!keepData) {
      this.applicationUpdates = [];
      this.applicationUpdatesError = "";
      this.applicationUpdatesStale = false;
    }
    this.applicationUpdatesLoading = false;
    this.updateApp = null;
    this.expandedUpdates = false;
    this.updateConfirmation = null;
    this.updateRecovery = null;
  }

  async loadAcapUpdates(serial: string): Promise<void> {
    const record = this.record(serial);
    const request = ++record.updatesRequest;
    this.setApplicationPart(serial, "updates", "pending");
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
      if (
        request === record.updatesRequest &&
        this.host.selected() === serial
      ) {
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
        this.setApplicationPart(serial, "updates", "fresh", true);
      }
    } catch (error) {
      if (
        request === record.updatesRequest &&
        this.host.selected() === serial
      ) {
        record.updatesError = (error as Error).message;
        record.updatesStale = true;
        this.setApplicationPart(serial, "updates", "failed");
      }
    } finally {
      if (request === record.updatesRequest)
        this.applicationUpdatesLoading = false;
    }
  }

  async loadArchitecture(serial: string): Promise<void> {
    const request = ++this.architectureRequest;
    this.applicationArchitecture = "Loading…";
    try {
      const architecture = await fetchArchitecture(
        this.host.connection,
        serial,
      );
      if (request === this.architectureRequest && this.applicationsOpen)
        this.applicationArchitecture = architecture;
    } catch (error) {
      if (request === this.architectureRequest && this.applicationsOpen)
        this.applicationArchitecture = `Unavailable: ${(error as Error).message}`;
    }
  }

  async loadApplicationInfo(serial: string): Promise<void> {
    const record = this.record(serial);
    const policyRequest = ++record.policyRequest;
    this.setApplicationPart(serial, "policy", "pending");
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
      if (
        policyRequest === record.policyRequest &&
        this.host.selected() === serial
      ) {
        const record = this.record(serial);
        if (policy !== record.policy) this.policyConfirmation = null;
        record.policy = policy;
        record.policyStale = false;
        record.policyError = "";
        this.setApplicationPart(serial, "policy", "fresh", true);
      }
    } catch (error) {
      if (
        policyRequest === record.policyRequest &&
        this.host.selected() === serial
      ) {
        const record = this.record(serial);
        record.policyStale = true;
        this.policyConfirmation = null;
        record.policyError = `Unavailable: ${(error as Error).message}`;
        this.setApplicationPart(serial, "policy", "failed");
      }
    }
  }

  async loadApplicationSdks(serial: string): Promise<void> {
    const request = ++this.applicationInfoRequest;
    this.applicationSdks = "Loading…";
    try {
      const sdks = await fetchApplicationSdks(this.host.connection, serial);
      if (request === this.applicationInfoRequest && this.installationOpen)
        this.applicationSdks = sdks.length ? sdks.join(", ") : "None reported";
    } catch (error) {
      if (request === this.applicationInfoRequest && this.installationOpen)
        this.applicationSdks = `Unavailable: ${(error as Error).message}`;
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
      this.host.connectionStatus() !== "connected"
    )
      return;
    ++this.record(device.serial).policyRequest;
    this.setApplicationPart(device.serial, "policy", "stale");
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
      this.setApplicationPart(device.serial, "policy", "fresh", true);
    } catch (error) {
      this.applicationPolicy = null;
      this.applicationPolicyStale = true;
      this.applicationPolicyError = (error as Error).message;
      this.setApplicationPart(device.serial, "policy", "failed");
    } finally {
      this.host.broadcastCacheMessage({
        type: "device-changed",
        serial: device.serial,
      });
      this.applicationPending = false;
    }
  }

  async applyLicense(device: Device): Promise<void> {
    const selection = this.licenseSelection;
    if (
      !selection ||
      this.licenseAppName !== selection.name ||
      !this.applications?.includes(selection) ||
      this.applicationPending ||
      this.host.connectionStatus() !== "connected"
    )
      return;
    this.applicationPending = true;
    this.applicationMessage = "";
    this.licenseError = "";
    try {
      await removeApplicationLicense(
        this.host.connection,
        device.serial,
        selection,
      );
      this.licenseSelection = null;
      this.licenseOpen = false;
      this.licenseAppName = "";
      this.licenseFile = null;
      this.applicationFailed = false;
      this.applicationMessage = "License change accepted.";
      this.invalidateDeviceViews(device.serial);
      await this.loadApplications(device.serial);
    } catch (error) {
      this.licenseSelection = null;
      this.licenseAppName = "";
      this.licenseFile = null;
      this.licenseError = (error as Error).message;
      this.applicationFailed = true;
      this.applicationMessage = (error as Error).message;
      this.applications = null;
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
      if (!this.licenseOpen)
        void this.host
          .updateComplete()
          .then(() =>
            this.host
              .root()
              .querySelector<HTMLElement>(".license-trigger")
              ?.focus(),
          );
    }
  }

  closeLicense(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applicationPending) return;
    this.licenseOpen = false;
    this.licenseSelection = null;
    this.licenseAppName = "";
    this.licenseFile = null;
    this.licenseError = "";
    this.licenseDragging = false;
    void this.host
      .updateComplete()
      .then(() =>
        this.host
          .root()
          .querySelector<HTMLElement>(".license-trigger")
          ?.focus(),
      );
  }

  selectLicenseFile(files: FileList | null): void {
    if (!files || files.length === 0 || this.applicationPending) return;
    this.licenseFile = null;
    this.licenseError = "";
    if (files.length !== 1) {
      this.licenseError = "Choose one license file.";
      return;
    }
    const file = files[0];
    if (!file.size || file.size > 1024 * 1024) {
      this.licenseError = "Choose a non-empty license file up to 1 MiB.";
      return;
    }
    this.licenseFile = file;
  }

  async uploadLicense(device: Device): Promise<void> {
    const file = this.licenseFile;
    const app = this.applications?.find(
      (item) => item.name === this.licenseAppName,
    );
    if (
      !file ||
      !app ||
      this.licenseSelection ||
      this.applicationPending ||
      this.host.connectionStatus() !== "connected"
    )
      return;
    this.applicationPending = true;
    this.applicationMessage = "";
    this.licenseError = "";
    try {
      await uploadApplicationLicense(
        this.host.connection,
        device.serial,
        app,
        file,
      );
      this.licenseOpen = false;
      this.licenseFile = null;
      this.licenseAppName = "";
      this.applicationFailed = false;
      this.applicationMessage = "License change accepted.";
      this.invalidateDeviceViews(device.serial);
      await this.loadApplications(device.serial);
    } catch (error) {
      this.licenseFile = null;
      this.licenseAppName = "";
      this.licenseError = (error as Error).message;
      this.applicationFailed = true;
      this.applicationMessage = (error as Error).message;
      this.applications = null;
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
      if (!this.licenseOpen)
        void this.host
          .updateComplete()
          .then(() =>
            this.host
              .root()
              .querySelector<HTMLElement>(".license-trigger")
              ?.focus(),
          );
    }
  }

  closeApplications(restore = true): void {
    if (this.applicationPending) return;
    ++this.recoveryRequest;
    this.applicationsOpen = false;
    this.updateApp = null;
    this.expandedUpdates = false;
    this.updateConfirmation = null;
    this.updateRecovery = null;
    ++this.architectureRequest;
    ++this.applicationInfoRequest;
    this.applicationArchitecture = "";
    this.applicationSdks = "";
    this.licenseSelection = null;
    this.licenseOpen = false;
    this.licenseAppName = "";
    this.licenseFile = null;
    this.licenseError = "";
    this.licenseDragging = false;
    this.selectedApplication = null;
    this.applicationConfirmation = null;
    this.installationOpen = false;
    this.installationFile = null;
    this.installationError = "";
    this.installationDragging = false;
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
      if (this.host.selected() && this.host.connectionStatus() === "connected")
        void this.host.showDeviceView(
          this.host.selected(),
          this.host.deviceView(),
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
      this.host.connectionStatus() !== "connected" ||
      this.host.selected() !== device.serial ||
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

  async applyApplicationUpdate(device: Device): Promise<void> {
    const selection = this.updateConfirmation;
    if (
      !selection ||
      !this.applications?.includes(selection.app) ||
      this.applicationsStale ||
      this.applicationSupported !== true ||
      this.applicationUpdatesLoading ||
      this.applicationUpdatesStale ||
      !!this.applicationUpdatesError ||
      !this.applicationUpdates.some(
        (update) =>
          update.name === selection.app.name &&
          update.version === selection.app.version &&
          update.status === selection.app.status &&
          update.candidates.includes(selection.candidate),
      ) ||
      this.applicationPending ||
      this.host.connectionStatus() !== "connected"
    )
      return;
    this.applicationPending = true;
    this.applicationMessage = "";
    try {
      await updateApplication(
        this.host.connection,
        device.serial,
        selection.app,
        selection.candidate,
      );
      this.updateConfirmation = null;
      this.updateApp = null;
      await this.verifyApplicationWrite(device, "Updated", selection.candidate);
    } catch (error) {
      this.updateConfirmation = null;
      this.applicationsStale = true;
      this.updateRecovery = {
        ...selection,
        message: (error as Error).message,
        eligible:
          error instanceof ApplicationWriteError && error.deviceCode === 27,
        status:
          this.host.connectionStatus() === "connected"
            ? "checking"
            : "unavailable",
        confirming: false,
        refreshError: "",
      };
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
    }
    if (this.updateRecovery) await this.refreshUpdateRecovery(device.serial);
  }

  async refreshUpdateRecovery(serial: string): Promise<void> {
    if (!this.updateRecovery || this.host.connectionStatus() !== "connected")
      return;
    this.applicationsStale = true;
    const recovery = (this.updateRecovery = {
      ...this.updateRecovery,
      status: "checking",
      confirming: false,
      refreshError: "",
    });
    const operation = ++this.recoveryRequest;
    this.applicationLoading = true;
    try {
      const applications = await fetchApplications(
        this.host.connection,
        serial,
      );
      if (
        operation !== this.recoveryRequest ||
        this.updateRecovery !== recovery
      )
        return;
      const app = applications.find((item) => item.name === recovery.app.name);
      this.applications = applications;
      this.applicationsStale = false;
      this.updateRecovery = {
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
      if (
        operation === this.recoveryRequest &&
        this.updateRecovery === recovery
      )
        this.updateRecovery = {
          ...recovery,
          status: "unavailable",
          refreshError: (error as Error).message,
        };
    } finally {
      if (operation === this.recoveryRequest) this.applicationLoading = false;
    }
  }

  async applyApplicationReplacement(device: Device): Promise<void> {
    const recovery = this.updateRecovery;
    if (
      !recovery ||
      !recovery.confirming ||
      !recovery.eligible ||
      !recovery.candidate.replacement ||
      !["installed", "missing"].includes(recovery.status) ||
      this.applicationPending ||
      this.host.connectionStatus() !== "connected" ||
      this.applicationsStale
    )
      return;
    this.applicationPending = true;
    try {
      await this.host.connection.replaceApplication(
        device.serial,
        recovery.app,
        recovery.candidate,
        recovery.status === "installed",
      );
      this.updateRecovery = null;
      this.updateApp = null;
      await this.verifyApplicationWrite(
        device,
        "Installed",
        recovery.candidate,
      );
    } catch (error) {
      this.updateRecovery = {
        ...recovery,
        message: (error as Error).message,
        status:
          this.host.connectionStatus() === "connected"
            ? "checking"
            : "unavailable",
        confirming: false,
        refreshError: "",
      };
      this.applicationsStale = true;
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
    }
    if (this.updateRecovery) await this.refreshUpdateRecovery(device.serial);
  }

  closeUpdateDialog(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applicationPending) return;
    if (event?.type === "cancel" && this.updateConfirmation) {
      this.backToUpdateVersions();
      return;
    }
    if (
      this.updateRecovery &&
      !this.applicationsStale &&
      !this.applications?.some(
        (app) => app.name === this.updateRecovery?.app.name,
      )
    )
      this.selectedApplication = null;
    else if (this.updateRecovery && !this.applicationsStale)
      this.selectedApplication =
        this.applications?.find(
          (app) => app.name === this.updateRecovery?.app.name,
        ) ?? null;
    this.updateRecovery = null;
    this.updateApp = null;
    this.updateConfirmation = null;
    this.expandedUpdates = false;
  }

  backToUpdateVersions(): void {
    const filename = this.updateConfirmation?.candidate.package.filename;
    this.updateConfirmation = null;
    void this.host.updateComplete().then(() =>
      Array.from(
        this.host
          .root()
          .querySelectorAll<HTMLElement>(
            ".update-dialog axis-button[data-package-file]",
          ),
      )
        .find((row) => row.getAttribute("data-package-file") === filename)
        ?.focus(),
    );
  }

  async loadInstallCandidates(serial: string): Promise<void> {
    this.installDetail = null;
    const request = ++this.installCandidatesRequest;
    this.installCandidatesLoading = true;
    this.installCandidates = null;
    this.installCandidatesError = "";
    this.installCandidate = null;
    try {
      const catalog = await this.host.connection.callWS("acap/catalog", {});
      if (catalog.error) throw new Error(catalog.error);
      const candidates =
        catalog.folder && catalog.packages.length
          ? await fetchAcapInstallCandidates(this.host.connection, serial)
          : [];
      if (
        request === this.installCandidatesRequest &&
        this.installationOpen &&
        this.host.selected() === serial
      ) {
        this.installCandidates = [...candidates].sort((a, b) =>
          compareApplicationVersions(a.package.version, b.package.version),
        );
        if (catalog.errors.length)
          this.installCandidatesError =
            "Some packages could not be inspected. Check Server settings.";
      }
    } catch (error) {
      if (request === this.installCandidatesRequest && this.installationOpen)
        this.installCandidatesError = (error as Error).message;
    } finally {
      if (request === this.installCandidatesRequest)
        this.installCandidatesLoading = false;
    }
  }

  openInstallation(serial: string): void {
    this.applicationMessage = "";
    this.installationError = "";
    this.installationOpen = true;
    this.installAppsExpanded = false;
    this.installExpandedApp = "";
    this.installCandidatesExpanded = false;
    void this.loadArchitecture(serial);
    void this.loadApplicationSdks(serial);
    void this.loadInstallCandidates(serial);
  }

  closeInstallation(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applicationPending) return;
    this.installDetail = null;
    ++this.architectureRequest;
    ++this.applicationInfoRequest;
    this.installationOpen = false;
    this.installationFile = null;
    ++this.installCandidatesRequest;
    this.installCandidates = null;
    this.installCandidatesLoading = false;
    this.installCandidatesError = "";
    this.installCandidate = null;
    this.installationError = "";
    this.installationDragging = false;
    void this.host
      .updateComplete()
      .then(() =>
        this.host
          .root()
          .querySelector<HTMLElement>(".installation-trigger")
          ?.focus(),
      );
  }

  selectInstallationFile(files: FileList | null): void {
    if (!files || files.length === 0 || this.applicationPending) return;
    this.installationFile = null;
    this.installCandidate = null;
    this.installationError = "";
    if (files.length !== 1) {
      this.installationError = "Choose one application package.";
      return;
    }
    const file = files[0];
    if (
      !file.name.toLowerCase().endsWith(".eap") ||
      file.size === 0 ||
      file.size > 1024 * 1024 * 1024
    ) {
      this.installationError =
        "Choose a non-empty .eap file up to 1024 MB (1 GiB).";
      return;
    }
    this.installationFile = file;
  }

  async applyInstallation(device: Device): Promise<void> {
    const file = this.installationFile;
    const candidate = this.installCandidate;
    const before = this.applications ?? [];
    if (
      (!file && !candidate) ||
      this.applicationPending ||
      this.host.connectionStatus() !== "connected"
    )
      return;
    this.applicationPending = true;
    this.applicationMessage = "";
    this.installationError = "";
    try {
      if (candidate)
        await installCatalogApplication(
          this.host.connection,
          device.serial,
          candidate,
        );
      else if (file)
        await installApplication(this.host.connection, device.serial, file);
      this.installationOpen = false;
      this.installationFile = null;
      this.installCandidate = null;
      ++this.installCandidatesRequest;
      await this.verifyApplicationWrite(device, "Installed", candidate, before);
    } catch (error) {
      this.installationFile = null;
      this.installCandidate = null;
      this.applicationFailed = true;
      this.applicationMessage = (error as Error).message;
      this.installationError = (error as Error).message;
      this.applications = null;
      this.invalidateDeviceViews(device.serial);
    } finally {
      this.applicationPending = false;
      if (!this.installationOpen)
        void this.host
          .updateComplete()
          .then(() =>
            this.host
              .root()
              .querySelector<HTMLElement>(".installation-trigger")
              ?.focus(),
          );
    }
  }
}
