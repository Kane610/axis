/**
 * Per-device application records: what was read or saved for each device,
 * which reads are current, and how far a refresh of the overview has come.
 */
import { LatestRequest } from "../controllers/latest-request";
import { observeFields } from "../controllers/observe-fields";
import type { ViewStatus } from "../components/axis-view-status";
import type {
  AcapUpdate,
  Application,
  CachedApplicationSummary,
  CachedApplicationUpdate,
  CachedDeviceViews,
} from "../data/devices";

export type ApplicationPart = "support" | "list" | "policy" | "updates";
export type PartStatus = "missing" | "pending" | "fresh" | "stale" | "failed";
export type ApplicationRefresh = {
  parts: Record<ApplicationPart, PartStatus>;
  hasData: boolean;
  refreshedAt: number | null;
  persisted?: boolean;
};
export type ApplicationRecord = {
  refresh?: ApplicationRefresh;
  refreshRequest: LatestRequest;
  listRequest: LatestRequest;
  policyRequest: LatestRequest;
  updatesRequest: LatestRequest;
  supported: boolean | null;
  supportError: string;
  supportRequest: LatestRequest;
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

/** Make the record's refresh, list, policy and update reads stale. */
export function cancelReads(record: ApplicationRecord): void {
  record.refreshRequest.cancel();
  record.listRequest.cancel();
  record.policyRequest.cancel();
  record.updatesRequest.cancel();
}

function emptyApplicationRecord(): ApplicationRecord {
  return {
    refreshRequest: new LatestRequest(),
    listRequest: new LatestRequest(),
    policyRequest: new LatestRequest(),
    updatesRequest: new LatestRequest(),
    supported: null,
    supportError: "",
    supportRequest: new LatestRequest(),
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

/** The record fields that are shown, observed so assigning one re-renders. */
const SHOWN_FIELDS = [
  "refresh",
  "supported",
  "supportError",
  "supportPending",
  "cachedSummary",
  "cachedUpdates",
  "applications",
  "applicationsStale",
  "listError",
  "updates",
  "updatesError",
  "updatesLoading",
  "updatesStale",
  "policy",
  "policyStale",
  "policyError",
] as const satisfies readonly (keyof ApplicationRecord)[];

/** The overview's freshness from its parts and the device's support. */
function statusOf(
  refresh: ApplicationRefresh | undefined,
  supported: boolean | null,
): ViewStatus {
  if (!refresh) return "none";
  if (Object.values(refresh.parts).includes("pending")) return "fetching";
  if (Object.values(refresh.parts).includes("failed")) return "error";
  if (
    refresh.parts.support === "fresh" &&
    (supported === false ||
      Object.values(refresh.parts).every((part) => part === "fresh"))
  )
    return "fresh";
  return refresh.hasData ? "cached" : "none";
}

/** Per-device application data, read state and refresh progress. */
export class ApplicationRecords {
  /** The records by serial; replaced when a record is removed. */
  byDevice = new Map<string, ApplicationRecord>();

  constructor(private readonly changed: () => void) {
    observeFields(this, ["byDevice"], changed);
  }

  /**
   * The device's record, created empty on first use. Creating it adds to the
   * map in place: an empty record shows the same as none, so nothing re-renders.
   */
  record(serial: string): ApplicationRecord {
    let record = this.byDevice.get(serial);
    if (!record) {
      record = emptyApplicationRecord();
      observeFields(record, SHOWN_FIELDS, this.changed);
      this.byDevice.set(serial, record);
    }
    return record;
  }

  get(serial: string): ApplicationRecord | undefined {
    return this.byDevice.get(serial);
  }

  has(serial: string): boolean {
    return this.byDevice.has(serial);
  }

  delete(serial: string): void {
    if (!this.byDevice.has(serial)) return;
    const next = new Map(this.byDevice);
    next.delete(serial);
    this.byDevice = next;
  }

  /** Keep only the records of the given devices. */
  retain(serials: Set<string>): void {
    if ([...this.byDevice.keys()].every((serial) => serials.has(serial)))
      return;
    this.byDevice = new Map(
      [...this.byDevice].filter(([serial]) => serials.has(serial)),
    );
  }

  values(): IterableIterator<ApplicationRecord> {
    return this.byDevice.values();
  }

  [Symbol.iterator](): IterableIterator<[string, ApplicationRecord]> {
    return this.byDevice.entries();
  }

  /**
   * Show saved application data until the device is read. `active` marks
   * saved data stale at once when the applications view is open.
   */
  hydrate(serial: string, cached: CachedDeviceViews, active: boolean): void {
    const record = this.record(serial);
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
  }

  /** How fresh the device's application overview is. */
  status(serial: string): ViewStatus {
    const record = this.record(serial);
    return statusOf(record.refresh, record.supported);
  }

  /** Record one part's read state; the overview turns fresh when all are. */
  setPart(
    serial: string,
    part: ApplicationPart,
    value: PartStatus,
    hasData = false,
  ): void {
    const record = this.record(serial);
    const refresh = record.refresh;
    if (!refresh) return;
    const next: ApplicationRefresh = {
      ...refresh,
      parts: { ...refresh.parts, [part]: value },
      hasData: refresh.hasData || hasData,
    };
    if (value === "pending" || value === "fresh") next.persisted = false;
    if (
      statusOf(refresh, record.supported) !== "fresh" &&
      statusOf(next, record.supported) === "fresh"
    )
      next.refreshedAt = Date.now();
    record.refresh = next;
  }

  /** Mark every part pending, keeping what is already shown. */
  begin(serial: string): void {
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
  }

  /** Mark fresh and pending parts stale, as after a disconnect. */
  stale(serial: string): void {
    this.replaceParts(serial, (status) =>
      status === "fresh" || status === "pending" ? "stale" : status,
    );
  }

  /** Mark pending parts stale when a refresh stops early. */
  stop(serial: string): void {
    this.replaceParts(serial, (status) =>
      status === "pending" ? "stale" : status,
    );
  }

  /** Mark the listed parts stale, as when the device does not support them. */
  staleParts(serial: string, parts: readonly ApplicationPart[]): void {
    this.replaceParts(serial, (status, part) =>
      parts.includes(part) ? "stale" : status,
    );
  }

  /** Mark the saved progress as superseded by a live refresh. */
  clearPersisted(serial: string): void {
    const record = this.record(serial);
    if (record.refresh?.persisted)
      record.refresh = { ...record.refresh, persisted: false };
  }

  private replaceParts(
    serial: string,
    map: (status: PartStatus, part: ApplicationPart) => PartStatus,
  ): void {
    const record = this.record(serial);
    const refresh = record.refresh;
    if (!refresh) return;
    const parts = { ...refresh.parts };
    for (const part of Object.keys(parts) as ApplicationPart[])
      parts[part] = map(parts[part], part);
    record.refresh = { ...refresh, parts };
  }
}
