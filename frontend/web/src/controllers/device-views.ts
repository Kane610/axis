import { LatestRequest } from "./latest-request";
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

type Read = { generation: number; pending: boolean };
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
  reads: Map<ReadKey, Read>;
  cacheRequest: LatestRequest;
  cacheLoaded: boolean;
  cacheLoad?: Promise<void>;
  warnings: Map<string, string>;
  warningEpoch: number;
  warningGenerations: Map<string, number>;
};

/** Owns per-device displayed data, read ordering and saved-cache hydration. */
export class DeviceViews {
  private readonly devices = new Map<string, DeviceState>();

  constructor(private readonly changed: () => void) {}

  private state(serial: string): DeviceState {
    let state = this.devices.get(serial);
    if (!state) {
      state = {
        data: {},
        views: {},
        results: new Map(),
        reads: new Map(),
        cacheRequest: new LatestRequest(),
        cacheLoaded: false,
        warnings: new Map(),
        warningEpoch: 0,
        warningGenerations: new Map(),
      };
      this.devices.set(serial, state);
    }
    return state;
  }

  data(serial: string): DeviceViewData {
    return this.state(serial).data;
  }

  setData(serial: string, data: DeviceViewData): void {
    this.state(serial).data = data;
    this.changed();
  }

  refresh(serial: string, view: StatusView): ViewRefresh | undefined {
    return this.state(serial).views[view];
  }

  setRefresh(serial: string, view: StatusView, refresh: ViewRefresh): void {
    this.state(serial).views[view] = refresh;
    this.changed();
  }

  resultRefresh(serial: string, name: string): ViewRefresh | undefined {
    return this.state(serial).results.get(name);
  }

  invalidateResult(serial: string, name: string): void {
    const state = this.state(serial);
    const key: ReadKey = `interface:${name}`;
    const read = state.reads.get(key);
    if (read)
      state.reads.set(key, { generation: read.generation + 1, pending: false });
    const refresh = state.results.get(name);
    if (refresh) refresh.stale = true;
    this.changed();
  }

  retainResults(serial: string, supported: Set<string>): void {
    const state = this.state(serial);
    for (const name of state.results.keys())
      if (!supported.has(name)) state.results.delete(name);
    for (const [key, read] of state.reads)
      if (key.startsWith("interface:") && !supported.has(key.slice(10)))
        state.reads.set(key, {
          generation: read.generation + 1,
          pending: false,
        });
  }

  pending(serial: string, key: ReadKey): boolean {
    return this.state(serial).reads.get(key)?.pending ?? false;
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
    if (value === undefined) return "unavailable";
    return state.views[view] && !state.views[view].stale ? "fresh" : "cached";
  }

  resultStatus(serial: string, name: string): ViewStatus {
    if (this.pending(serial, `interface:${name}`)) return "fetching";
    const state = this.state(serial);
    if (!state.data.interfaceResults?.has(name)) return "unavailable";
    const refresh = state.results.get(name);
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
    const generation = (state.reads.get(key)?.generation ?? 0) + 1;
    state.reads.set(key, { generation, pending: true });
    this.changed();
    const current = () =>
      this.devices.get(serial) === state &&
      state.reads.get(key)?.generation === generation &&
      exists();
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
      if (view) state.views[view] = refresh;
      else if (name !== undefined) state.results.set(name, refresh);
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
      if (
        this.devices.get(serial) === state &&
        state.reads.get(key)?.generation === generation
      ) {
        state.reads.set(key, { generation, pending: false });
        this.changed();
      }
    }
  }

  cancel(serial?: string, exceptKey?: ReadKey): void {
    for (const [id, state] of this.devices) {
      if (serial !== undefined && id !== serial) continue;
      for (const [key, read] of state.reads)
        if (key !== exceptKey) {
          state.reads.set(key, {
            generation: read.generation + 1,
            pending: false,
          });
          if (key.startsWith("view:")) {
            const view = key.slice("view:".length);
            state.warningGenerations.set(
              view,
              (state.warningGenerations.get(view) ?? 0) + 1,
            );
          }
        }
    }
    this.changed();
  }

  markStale(serial?: string): void {
    this.cancel(serial);
    for (const [id, state] of this.devices) {
      if (serial !== undefined && id !== serial) continue;
      for (const refresh of Object.values(state.views)) refresh.stale = true;
      for (const refresh of state.results.values()) refresh.stale = true;
      state.withheld = undefined;
    }
    this.changed();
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
    state.results.clear();
    this.changed();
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
    state.results.clear();
    this.changed();
  }

  restoreCapabilities(serial: string): void {
    const state = this.state(serial);
    const withheld = state.withheld;
    if (!withheld) return;
    if (state.data.apis === undefined && withheld.apis !== undefined) {
      state.data.apis = withheld.apis;
      state.views.APIs = withheld.apiRefresh;
    }
    if (
      state.data.interfaces === undefined &&
      withheld.interfaces !== undefined
    ) {
      state.data.interfaces = withheld.interfaces;
      state.views.Interfaces = withheld.interfaceRefresh;
    }
    state.withheld = undefined;
    this.changed();
  }

  remove(serial: string): void {
    this.devices.delete(serial);
    this.changed();
  }

  clear(): void {
    this.devices.clear();
    this.changed();
  }

  retain(serials: Set<string>): void {
    for (const serial of this.devices.keys())
      if (!serials.has(serial)) this.devices.delete(serial);
  }

  invalidateCache(serial: string): void {
    const state = this.state(serial);
    state.cacheRequest.cancel();
    state.cacheLoad = undefined;
    state.cacheLoaded = false;
    state.warnings.clear();
    ++state.warningEpoch;
    state.warningGenerations.clear();
    this.changed();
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
    const generation = (state.warningGenerations.get(key) ?? 0) + 1;
    const warningEpoch = state.warningEpoch;
    state.warningGenerations.set(key, generation);
    const current = () =>
      this.devices.get(serial) === state &&
      state.warningEpoch === warningEpoch &&
      state.warningGenerations.get(key) === generation;
    let warned = false;
    const result = await load((warning) => {
      warned = true;
      if (current()) {
        state.warnings.set(key, warning);
        this.changed();
      }
    });
    if (!warned && current()) {
      state.warnings.delete(key);
      this.changed();
    }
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
      if (current()) {
        state.warnings.set("cache", warning);
        this.changed();
      }
    })
      .then(({ views }) => {
        if (!current()) return;
        state.cacheLoaded = true;
        if (!warned) state.warnings.delete("cache");
        apply(views);
        this.changed();
      })
      .catch((error: Error) => {
        if (current()) {
          state.warnings.set(
            "cache",
            `Saved view data is unavailable: ${error.message}`,
          );
          this.changed();
        }
      })
      .finally(() => {
        if (current()) state.cacheLoad = undefined;
      });
    state.cacheLoad = promise;
    return promise;
  }

  hydrate(device: Device, cached: CachedDeviceViews): boolean {
    const state = this.state(device.serial);
    const data = state.data;
    const savedHealth = cached.health?.data;
    const firmwareMatches =
      !data.health ||
      !savedHealth ||
      (savedHealth.serial === device.serial &&
        savedHealth.firmware_version === data.health.firmware_version);
    if (cached.health && !data.health) {
      data.health = { ...cached.health.data, target: device };
      state.views.Health = {
        refreshedAt: cached.health.refreshed_at,
        stale: true,
        error: state.views.Health?.error ?? "",
        persisted: true,
      };
    }
    if (firmwareMatches && cached.apis && !data.apis) {
      data.apis = cached.apis.data;
      state.views.APIs = {
        refreshedAt: cached.apis.refreshed_at,
        stale: true,
        error: state.views.APIs?.error ?? "",
        persisted: true,
      };
    }
    if (firmwareMatches && cached.interfaces && !data.interfaces) {
      data.interfaces = cached.interfaces.data;
      state.views.Interfaces = {
        refreshedAt: cached.interfaces.refreshed_at,
        stale: true,
        error: state.views.Interfaces?.error ?? "",
        persisted: true,
      };
    }
    this.changed();
    return firmwareMatches;
  }
}
