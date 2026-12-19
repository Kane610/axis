/**
 * Per-device application records: what was read or saved for each device,
 * which reads are current, and how far a refresh of the overview has come.
 */
import { LatestRequest } from "../controllers/latest-request";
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

/** Per-device application data, read state and refresh progress. */
export class ApplicationRecords {
  private readonly records = new Map<string, ApplicationRecord>();

  constructor(private readonly changed: () => void) {}

  /** The device's record, created empty on first use. */
  record(serial: string): ApplicationRecord {
    let record = this.records.get(serial);
    if (!record) {
      record = emptyApplicationRecord();
      this.records.set(serial, record);
    }
    return record;
  }

  get(serial: string): ApplicationRecord | undefined {
    return this.records.get(serial);
  }

  has(serial: string): boolean {
    return this.records.has(serial);
  }

  delete(serial: string): void {
    this.records.delete(serial);
  }

  keys(): IterableIterator<string> {
    return this.records.keys();
  }

  values(): IterableIterator<ApplicationRecord> {
    return this.records.values();
  }

  [Symbol.iterator](): IterableIterator<[string, ApplicationRecord]> {
    return this.records.entries();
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

  /** Record one part's read state; the overview turns fresh when all are. */
  setPart(
    serial: string,
    part: ApplicationPart,
    value: PartStatus,
    hasData = false,
  ): void {
    const refresh = this.record(serial).refresh;
    if (!refresh) return;
    const previous = this.status(serial);
    refresh.parts[part] = value;
    if (value === "pending" || value === "fresh") refresh.persisted = false;
    refresh.hasData ||= hasData;
    if (previous !== "fresh" && this.status(serial) === "fresh")
      refresh.refreshedAt = Date.now();
    this.changed();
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
    this.changed();
  }

  /** Mark fresh and pending parts stale, as after a disconnect. */
  stale(serial: string): void {
    const refresh = this.record(serial).refresh;
    if (!refresh) return;
    for (const part of Object.keys(refresh.parts) as ApplicationPart[])
      if (refresh.parts[part] === "fresh" || refresh.parts[part] === "pending")
        refresh.parts[part] = "stale";
    this.changed();
  }

  /** Mark pending parts stale when a refresh stops early. */
  stop(serial: string): void {
    const refresh = this.record(serial).refresh;
    if (!refresh) return;
    for (const part of Object.keys(refresh.parts) as ApplicationPart[])
      if (refresh.parts[part] === "pending") refresh.parts[part] = "stale";
    this.changed();
  }
}
