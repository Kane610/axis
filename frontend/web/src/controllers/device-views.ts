import { LatestRequest, LatestRequests } from "./latest-request";
import { observeFields } from "./observe-fields";
import type { ViewStatus } from "../components/axis-view-status";
import {
  type CacheWarning,
  type CachedDeviceViews,
  type Device,
  type DeviceApi,
  type DeviceInterface,
  type Health,
} from "../data/devices";

export type DeviceView =
  "Health" | "Applications" | "APIs" | "Interfaces" | "Events";
export function deviceViewLabel(view: DeviceView): string {
  return view === "Health" ? "Device information" : view;
}

export type StatusView = Exclude<DeviceView, "Applications" | "Events">;
export type ReadKey = `view:${StatusView}` | `interface:${string}`;
export type DeviceViewData = {
  health?: Health;
  apis?: DeviceApi[];
  interfaces?: DeviceInterface[];
  interfaceResults?: ReadonlyMap<string, unknown>;
  portStates?: Record<string, boolean>;
  portStateError?: string;
};
export type ViewRefresh = {
  refreshedAt: number | null;
  stale: boolean;
  error: string;
  persisted?: boolean;
};

type DeviceState = {
  data: DeviceViewData;
  views: Partial<Record<StatusView, ViewRefresh>>;
  withheld?: {
    apis?: DeviceApi[];
    interfaces?: DeviceInterface[];
    apiRefresh?: ViewRefresh;
    interfaceRefresh?: ViewRefresh;
  };
  results: Map<string, ViewRefresh>;
  reads: LatestRequests<ReadKey>;
  pendingReads: Set<ReadKey>;
  cacheRequest: LatestRequest;
  cacheLoaded: boolean;
  cacheLoad?: Promise<void>;
  warnings: Map<string, string>;
  warningRequests: LatestRequests<string>;
};

/** The device state fields that are shown, observed so assigning re-renders. */
const SHOWN_FIELDS = [
  "data",
  "views",
  "withheld",
  "results",
  "pendingReads",
  "warnings",
] as const satisfies readonly (keyof DeviceState)[];

function setView(
  state: DeviceState,
  view: StatusView,
  refresh: ViewRefresh,
): void {
  state.views = { ...state.views, [view]: refresh };
}

function setResult(state: DeviceState, name: string, refresh: ViewRefresh) {
  state.results = new Map(state.results).set(name, refresh);
}

function setPending(state: DeviceState, key: ReadKey, pending: boolean) {
  if (state.pendingReads.has(key) === pending) return;
  const next = new Set(state.pendingReads);
  if (pending) next.add(key);
  else next.delete(key);
  state.pendingReads = next;
}

function setWarning(state: DeviceState, key: string, warning?: string) {
  if (state.warnings.get(key) === warning) return;
  const next = new Map(state.warnings);
  if (warning === undefined) next.delete(key);
  else next.set(key, warning);
  state.warnings = next;
}

/** Owns per-device displayed data, read ordering and saved-cache hydration. */
export class DeviceViews {
  /** Each device's state; replaced when a device is removed. */
  devices = new Map<string, DeviceState>();

  constructor(private readonly changed: () => void) {
    observeFields(this, ["devices"], changed);
  }

  /**
   * The device's state, created empty on first use. Creating it adds to the
   * map in place: an empty state shows the same as none, so nothing re-renders.
   */
  private state(serial: string): DeviceState {
    let state = this.devices.get(serial);
    if (!state) {
      state = {
        data: {},
        views: {},
        results: new Map(),
        reads: new LatestRequests(),
        pendingReads: new Set(),
        cacheRequest: new LatestRequest(),
        cacheLoaded: false,
        warnings: new Map(),
        warningRequests: new LatestRequests(),
      };
      observeFields(state, SHOWN_FIELDS, this.changed);
      this.devices.set(serial, state);
    }
    return state;
  }

  data(serial: string): DeviceViewData {
    return this.state(serial).data;
  }

  setData(serial: string, data: DeviceViewData): void {
    this.state(serial).data = data;
  }

  refresh(serial: string, view: StatusView): ViewRefresh | undefined {
    return this.state(serial).views[view];
  }

  setRefresh(serial: string, view: StatusView, refresh: ViewRefresh): void {
    setView(this.state(serial), view, refresh);
  }

  /** Mark the view's saved data as superseded by what is shown now. */
  clearPersisted(serial: string, view: StatusView): void {
    const refresh = this.state(serial).views[view];
    if (refresh?.persisted)
      setView(this.state(serial), view, { ...refresh, persisted: false });
  }

  resultRefresh(serial: string, name: string): ViewRefresh | undefined {
    return this.state(serial).results.get(name);
  }

  invalidateResult(serial: string, name: string): void {
    const state = this.state(serial);
    const key: ReadKey = `interface:${name}`;
    state.reads.cancel(key);
    setPending(state, key, false);
    const refresh = state.results.get(name);
    if (refresh) setResult(state, name, { ...refresh, stale: true });
  }

  retainResults(serial: string, supported: Set<string>): void {
    const state = this.state(serial);
    if ([...state.results.keys()].some((name) => !supported.has(name)))
      state.results = new Map(
        [...state.results].filter(([name]) => supported.has(name)),
      );
    for (const key of state.reads.keys())
      if (key.startsWith("interface:") && !supported.has(key.slice(10))) {
        state.reads.cancel(key);
        setPending(state, key, false);
      }
  }

  pending(serial: string, key: ReadKey): boolean {
    return this.state(serial).pendingReads.has(key);
  }

  status(serial: string, view: StatusView): ViewStatus {
    if (this.pending(serial, `view:${view}`)) return "fetching";
    const state = this.state(serial);
    const value =
      view === "Health"
        ? state.data.health
        : view === "APIs"
          ? state.data.apis
          : state.data.interfaces;
    const refresh = state.views[view];
    if (refresh?.error) return "error";
    if (value === undefined) return "none";
    return refresh && !refresh.stale ? "fresh" : "cached";
  }

  resultStatus(serial: string, name: string): ViewStatus {
    if (this.pending(serial, `interface:${name}`)) return "fetching";
    const state = this.state(serial);
    const refresh = state.results.get(name);
    if (refresh?.error) return "error";
    if (!state.data.interfaceResults?.has(name)) return "none";
    return refresh && !refresh.stale ? "fresh" : "cached";
  }

  async read<T>(
    serial: string,
    key: ReadKey,
    load: () => Promise<T>,
    apply: (result: T) => void,
    exists: () => boolean,
  ): Promise<void> {
    const state = this.state(serial);
    const latest = state.reads.start(key);
    setPending(state, key, true);
    const current = () =>
      this.devices.get(serial) === state && latest() && exists();
    const view = key.startsWith("view:")
      ? (key.slice("view:".length) as StatusView)
      : undefined;
    const name = key.startsWith("interface:")
      ? key.slice("interface:".length)
      : undefined;
    const previous = () =>
      view
        ? state.views[view]
        : name === undefined
          ? undefined
          : state.results.get(name);
    const update = (refresh: ViewRefresh) => {
      if (view) setView(state, view, refresh);
      else if (name !== undefined) setResult(state, name, refresh);
    };
    try {
      const result = await load();
      if (current()) {
        apply(result);
        update({
          refreshedAt: Date.now(),
          stale: false,
          error: "",
          persisted: false,
        });
      }
    } catch (error) {
      if (current())
        update({
          refreshedAt: previous()?.refreshedAt ?? null,
          stale: true,
          error: (error as Error).message,
          persisted: false,
        });
    } finally {
      if (this.devices.get(serial) === state && latest())
        setPending(state, key, false);
    }
  }

  cancel(serial?: string, exceptKey?: ReadKey): void {
    for (const [id, state] of this.devices) {
      if (serial !== undefined && id !== serial) continue;
      for (const key of state.reads.keys())
        if (key !== exceptKey) {
          state.reads.cancel(key);
          setPending(state, key, false);
          if (key.startsWith("view:"))
            state.warningRequests.cancel(key.slice("view:".length));
        }
    }
  }

  markStale(serial?: string): void {
    this.cancel(serial);
    for (const [id, state] of this.devices) {
      if (serial !== undefined && id !== serial) continue;
      state.views = Object.fromEntries(
        Object.entries(state.views).map(([view, refresh]) => [
          view,
          { ...refresh, stale: true },
        ]),
      );
      state.results = new Map(
        [...state.results].map(([name, refresh]) => [
          name,
          { ...refresh, stale: true },
        ]),
      );
      state.withheld = undefined;
    }
  }

  clearData(
    serial: string,
    keepHealthStatus = false,
    exceptKey?: ReadKey,
  ): void {
    this.cancel(serial, exceptKey);
    this.invalidateCache(serial);
    const state = this.state(serial);
    state.data = {};
    state.withheld = undefined;
    state.views =
      keepHealthStatus && state.views.Health
        ? { Health: state.views.Health }
        : {};
    state.results = new Map();
  }

  dismiss(serial: string, keepCapabilities: boolean): void {
    this.cancel(serial);
    this.invalidateCache(serial);
    const state = this.state(serial);
    state.withheld = keepCapabilities
      ? {
          apis: state.data.apis ?? state.withheld?.apis,
          interfaces: state.data.interfaces ?? state.withheld?.interfaces,
          apiRefresh:
            state.data.apis === undefined
              ? state.withheld?.apiRefresh
              : state.views.APIs,
          interfaceRefresh:
            state.data.interfaces === undefined
              ? state.withheld?.interfaceRefresh
              : state.views.Interfaces,
        }
      : undefined;
    state.data = {};
    state.views = {};
    state.results = new Map();
  }

  restoreCapabilities(serial: string): void {
    const state = this.state(serial);
    const withheld = state.withheld;
    if (!withheld) return;
    const data = { ...state.data };
    const views = { ...state.views };
    if (data.apis === undefined && withheld.apis !== undefined) {
      data.apis = withheld.apis;
      if (withheld.apiRefresh) views.APIs = withheld.apiRefresh;
    }
    if (data.interfaces === undefined && withheld.interfaces !== undefined) {
      data.interfaces = withheld.interfaces;
      if (withheld.interfaceRefresh)
        views.Interfaces = withheld.interfaceRefresh;
    }
    state.data = data;
    state.views = views;
    state.withheld = undefined;
  }

  remove(serial: string): void {
    if (!this.devices.has(serial)) return;
    const devices = new Map(this.devices);
    devices.delete(serial);
    this.devices = devices;
  }

  clear(): void {
    this.devices = new Map();
  }

  retain(serials: Set<string>): void {
    if ([...this.devices.keys()].some((serial) => !serials.has(serial)))
      this.devices = new Map(
        [...this.devices].filter(([serial]) => serials.has(serial)),
      );
  }

  invalidateCache(serial: string): void {
    const state = this.state(serial);
    state.cacheRequest.cancel();
    state.cacheLoad = undefined;
    state.cacheLoaded = false;
    if (state.warnings.size) state.warnings = new Map();
    state.warningRequests.cancelAll();
  }

  warnings(serial: string, view: DeviceView): string[] {
    return [...this.state(serial).warnings.entries()]
      .filter(
        ([key]) =>
          key === "cache" || key === view || key.startsWith(`${view}:`),
      )
      .map(([, warning]) => warning);
  }

  async readCached<T>(
    serial: string,
    view: DeviceView,
    load: (onWarning: CacheWarning) => Promise<T>,
    part = "",
  ): Promise<T> {
    const state = this.state(serial);
    const key = part ? `${view}:${part}` : view;
    const latest = state.warningRequests.start(key);
    const current = () => this.devices.get(serial) === state && latest();
    let warned = false;
    const result = await load((warning) => {
      warned = true;
      if (current()) setWarning(state, key, warning);
    });
    if (!warned && current()) setWarning(state, key, undefined);
    return result;
  }

  loadCache(
    serial: string,
    load: (onWarning: CacheWarning) => Promise<{ views: CachedDeviceViews }>,
    apply: (views: CachedDeviceViews) => void,
    exists: () => boolean,
  ): Promise<void> {
    const state = this.state(serial);
    if (state.cacheLoaded) return Promise.resolve();
    if (state.cacheLoad) return state.cacheLoad;
    const latest = state.cacheRequest.start();
    const current = () =>
      this.devices.get(serial) === state && latest() && exists();
    let warned = false;
    const promise = load((warning) => {
      warned = true;
      if (current()) setWarning(state, "cache", warning);
    })
      .then(({ views }) => {
        if (!current()) return;
        state.cacheLoaded = true;
        if (!warned) setWarning(state, "cache", undefined);
        apply(views);
      })
      .catch((error: Error) => {
        if (current())
          setWarning(
            state,
            "cache",
            `Saved view data is unavailable: ${error.message}`,
          );
      })
      .finally(() => {
        if (current()) state.cacheLoad = undefined;
      });
    state.cacheLoad = promise;
    return promise;
  }

  hydrate(device: Device, cached: CachedDeviceViews): boolean {
    const state = this.state(device.serial);
    const data = { ...state.data };
    const views = { ...state.views };
    const savedHealth = cached.health?.data;
    const firmwareMatches =
      !data.health ||
      !savedHealth ||
      (savedHealth.serial === device.serial &&
        savedHealth.firmware_version === data.health.firmware_version);
    if (cached.health && !data.health) {
      data.health = { ...cached.health.data, target: device };
      views.Health = {
        refreshedAt: cached.health.refreshed_at,
        stale: true,
        error: views.Health?.error ?? "",
        persisted: true,
      };
    }
    if (firmwareMatches && cached.apis && !data.apis) {
      data.apis = cached.apis.data;
      views.APIs = {
        refreshedAt: cached.apis.refreshed_at,
        stale: true,
        error: views.APIs?.error ?? "",
        persisted: true,
      };
    }
    if (firmwareMatches && cached.interfaces && !data.interfaces) {
      data.interfaces = cached.interfaces.data;
      views.Interfaces = {
        refreshedAt: cached.interfaces.refreshed_at,
        stale: true,
        error: views.Interfaces?.error ?? "",
        persisted: true,
      };
    }
    state.data = data;
    state.views = views;
    return firmwareMatches;
  }
}
