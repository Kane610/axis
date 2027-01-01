import type { AxisConnection } from "../data/connection";
import { observeFields } from "../controllers/observe-fields";
import { LatestRequest } from "../controllers/latest-request";
import type {
  AcapCatalog,
  FirmwareCatalog,
  ServerSettings,
} from "../data/devices";

type SettingsHost = {
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
  readonly renderRoot: Pick<ParentNode, "querySelector" | "querySelectorAll">;
};

export type SettingsGroup =
  | "Discovery network interfaces"
  | "ACAP packages"
  | "Firmware images"
  | "Online firmware checks"
  | "Saved device-view data";

type SettingsState = {
  open: boolean;
  group: SettingsGroup | null;
  settings: ServerSettings | null;
  /** The settings are being read; this never blocks closing the dialog. */
  loading: boolean;
  /** A save or cache clear is running; closing waits for it. */
  pending: boolean;
  error: string;
  cacheClearConfirming: boolean;
  cacheClearSucceeded: boolean;
  automatic: boolean;
  firmwareDaily: boolean;
  selection: string[];
  folder: string;
  folderBrowserOpen: boolean;
  folderBrowser: {
    path: string;
    parent: string | null;
    directories: { name: string; path: string }[];
  } | null;
  folderBrowserPending: boolean;
  folderBrowserError: string;
  catalog: AcapCatalog | null;
  catalogError: string;
  firmwareCatalog: FirmwareCatalog | null;
  firmwareCatalogError: string;
};

export class ServerSettingsController {
  /** Replaced, never changed in place, so assigning it re-renders. */
  state: SettingsState = {
    open: false,
    group: null,
    settings: null,
    loading: false,
    pending: false,
    error: "",
    cacheClearConfirming: false,
    cacheClearSucceeded: false,
    automatic: true,
    firmwareDaily: false,
    selection: [],
    folder: "",
    folderBrowserOpen: false,
    folderBrowser: null,
    folderBrowserPending: false,
    folderBrowserError: "",
    catalog: null,
    catalogError: "",
    firmwareCatalog: null,
    firmwareCatalogError: "",
  };
  private readonly settingsRequest = new LatestRequest();
  private readonly folderBrowserRequest = new LatestRequest();
  private readonly catalogRequest = new LatestRequest();
  private readonly firmwareCatalogRequest = new LatestRequest();

  constructor(
    private readonly host: SettingsHost,
    private readonly connection: AxisConnection,
    private readonly cacheCleared: () => void,
  ) {
    observeFields(this, ["state"], () => host.requestUpdate());
  }

  update(patch: Partial<SettingsState>): void {
    this.state = { ...this.state, ...patch };
  }

  open = async (): Promise<void> => {
    const current = this.settingsRequest.start();
    this.catalogRequest.cancel();
    this.closeFolderBrowser();
    this.update({
      open: true,
      group: null,
      settings: null,
      catalog: null,
      catalogError: "",
      error: "",
      cacheClearConfirming: false,
      cacheClearSucceeded: false,
      loading: true,
      pending: false,
    });
    try {
      const settings = await this.connection.callWS("server/settings", {});
      if (!current() || !this.state.open) return;
      this.update({ settings, ...this.draft(settings) });
      if (settings.acap_folder) void this.loadAcapCatalog();
    } catch (error) {
      if (current() && this.state.open)
        this.update({ error: (error as Error).message });
    } finally {
      if (current()) this.update({ loading: false });
    }
  };

  close(): void {
    this.settingsRequest.cancel();
    this.catalogRequest.cancel();
    this.closeFolderBrowser();
    this.update({ open: false, group: null, loading: false, pending: false });
  }

  syncDialog(): void {
    this.host.renderRoot
      .querySelector<HTMLElementTagNameMap["axis-dialog"]>(
        "axis-dialog.server-settings-group",
      )
      ?.syncOpen(this.state.open && this.state.group !== null);
  }

  private draft(settings: ServerSettings) {
    return {
      firmwareDaily: settings.firmware_daily ?? false,
      folder: settings.acap_folder ?? "",
      automatic: settings.selected === null,
      selection:
        settings.selected ??
        settings.interfaces
          .filter((item) => item.up && item.addresses.length)
          .map((item) => item.name),
    };
  }

  openServerSettingsGroup = (group: SettingsGroup): void => {
    const { settings, pending } = this.state;
    if (!settings || pending) return;
    this.update({
      group,
      error: "",
      cacheClearConfirming: false,
      cacheClearSucceeded: false,
      ...this.draft(settings),
      folder:
        group === "Firmware images"
          ? (settings.firmware_folder ?? "")
          : (settings.acap_folder ?? ""),
    });
  };

  closeServerSettingsGroup = (): void => {
    if (this.state.pending) return;
    const group = this.state.group;
    this.update({ group: null, error: "" });
    this.closeFolderBrowser();
    void this.host.updateComplete.then(() =>
      [
        ...this.host.renderRoot.querySelectorAll<HTMLElement>(
          ".server-setting-trigger",
        ),
      ]
        .find((button) => button.textContent?.trim() === group)
        ?.focus(),
    );
  };

  closeFolderBrowser = (): void => {
    this.folderBrowserRequest.cancel();
    this.update({
      folderBrowserOpen: false,
      folderBrowser: null,
      folderBrowserPending: false,
      folderBrowserError: "",
    });
  };

  browseFolders = async (path: string | null): Promise<void> => {
    const current = this.folderBrowserRequest.start();
    this.update({
      folderBrowserOpen: true,
      folderBrowserPending: true,
      folderBrowserError: "",
    });
    try {
      const result = await this.connection.callWS("server/browse-folders", {
        path,
      });
      if (current() && this.state.open) this.update({ folderBrowser: result });
    } catch (error) {
      if (current() && this.state.open)
        this.update({ folderBrowserError: (error as Error).message });
    } finally {
      if (current()) this.update({ folderBrowserPending: false });
    }
  };

  loadAcapCatalog = async (rescan = false): Promise<void> => {
    const current = this.catalogRequest.start();
    this.update({ catalogError: "" });
    try {
      const catalog = await this.connection.callWS(
        rescan ? "acap/scan" : "acap/catalog",
        {},
      );
      if (current() && this.state.open)
        this.update({ catalog, catalogError: catalog.error });
    } catch (error) {
      if (current() && this.state.open)
        this.update({ catalogError: (error as Error).message });
    }
  };

  loadFirmwareCatalog = async (rescan = false): Promise<void> => {
    const current = this.firmwareCatalogRequest.start();
    this.update({ firmwareCatalogError: "" });
    try {
      const firmwareCatalog = await this.connection.callWS(
        rescan ? "firmware/scan" : "firmware/catalog",
        {},
      );
      if (current())
        this.update({
          firmwareCatalog,
          firmwareCatalogError: firmwareCatalog.error,
        });
    } catch (error) {
      if (current())
        this.update({
          firmwareCatalog: null,
          firmwareCatalogError: (error as Error).message,
        });
    }
  };

  clearFirmwareCatalog(): void {
    this.firmwareCatalogRequest.cancel();
    this.update({ firmwareCatalog: null, firmwareCatalogError: "" });
  }

  saveServerSettings = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();
    const { group, settings, pending, folderBrowserOpen } = this.state;
    if (
      pending ||
      folderBrowserOpen ||
      !settings ||
      (group !== "Discovery network interfaces" &&
        group !== "ACAP packages" &&
        group !== "Firmware images" &&
        group !== "Online firmware checks")
    )
      return;
    if (
      group === "Discovery network interfaces" &&
      !this.state.automatic &&
      !this.state.selection.length
    ) {
      this.update({
        error: "Select at least one interface, or use automatic discovery.",
      });
      return;
    }
    const current = this.settingsRequest.start();
    if (group === "ACAP packages") this.catalogRequest.cancel();
    this.update({ pending: true, error: "" });
    try {
      const saved = await this.connection.callWS("server/configure", {
        ...(group === "Discovery network interfaces"
          ? {
              interfaces: this.state.automatic ? null : this.state.selection,
            }
          : group === "Online firmware checks"
            ? { firmware_daily: this.state.firmwareDaily }
            : group === "ACAP packages"
              ? { acap_folder: this.state.folder.trim() || null }
              : { firmware_folder: this.state.folder.trim() || null }),
      });
      if (!current() || !this.state.open) return;
      this.update({ settings: saved, pending: false });
      this.closeServerSettingsGroup();
      if (group === "ACAP packages") void this.loadAcapCatalog();
      if (group === "Firmware images") {
        this.clearFirmwareCatalog();
        void this.loadFirmwareCatalog();
      }
    } catch (error) {
      if (current() && this.state.open)
        this.update({ error: (error as Error).message });
    } finally {
      if (current()) this.update({ pending: false });
    }
  };

  clearCachedData = async (): Promise<void> => {
    if (!this.state.cacheClearConfirming || this.state.pending) return;
    const current = this.settingsRequest.start();
    this.update({ pending: true, error: "", cacheClearSucceeded: false });
    try {
      await this.connection.callWS("server/cache-clear", { confirmed: true });
      this.cacheCleared();
      if (current() && this.state.open)
        this.update({
          cacheClearConfirming: false,
          cacheClearSucceeded: true,
        });
    } catch (error) {
      if (current() && this.state.open)
        this.update({ error: (error as Error).message });
    } finally {
      if (current()) this.update({ pending: false });
    }
  };
}
