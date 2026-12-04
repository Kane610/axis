import type { AxisConnection } from "../data/connection";
import type { AcapCatalog, ServerSettings } from "../data/devices";

type SettingsHost = {
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
  readonly renderRoot: Pick<ParentNode, "querySelector" | "querySelectorAll">;
};

export type SettingsGroup =
  "Discovery network interfaces" | "ACAP packages" | "Saved device-view data";

type SettingsState = {
  open: boolean;
  group: SettingsGroup | null;
  settings: ServerSettings | null;
  pending: boolean;
  error: string;
  cacheClearConfirming: boolean;
  cacheClearSucceeded: boolean;
  automatic: boolean;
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
};

export class ServerSettingsController {
  readonly state: SettingsState = {
    open: false,
    group: null,
    settings: null,
    pending: false,
    error: "",
    cacheClearConfirming: false,
    cacheClearSucceeded: false,
    automatic: true,
    selection: [],
    folder: "",
    folderBrowserOpen: false,
    folderBrowser: null,
    folderBrowserPending: false,
    folderBrowserError: "",
    catalog: null,
    catalogError: "",
  };
  private settingsRequest = 0;
  private folderBrowserRequest = 0;
  private catalogRequest = 0;

  constructor(
    private readonly host: SettingsHost,
    private readonly connection: AxisConnection,
    private readonly cacheCleared: () => void,
  ) {}

  update(patch: Partial<SettingsState>): void {
    Object.assign(this.state, patch);
    this.host.requestUpdate();
  }

  open = async (): Promise<void> => {
    const request = ++this.settingsRequest;
    ++this.catalogRequest;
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
      pending: true,
    });
    try {
      const settings = await this.connection.callWS("server/settings", {});
      if (request !== this.settingsRequest || !this.state.open) return;
      this.update({ settings, ...this.draft(settings) });
      if (settings.acap_folder) void this.loadAcapCatalog();
    } catch (error) {
      if (request === this.settingsRequest && this.state.open)
        this.update({ error: (error as Error).message });
    } finally {
      if (request === this.settingsRequest) this.update({ pending: false });
    }
  };

  close(): void {
    ++this.settingsRequest;
    ++this.catalogRequest;
    this.closeFolderBrowser();
    this.update({ open: false, group: null, pending: false });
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
    ++this.folderBrowserRequest;
    this.update({
      folderBrowserOpen: false,
      folderBrowser: null,
      folderBrowserPending: false,
      folderBrowserError: "",
    });
  };

  browseFolders = async (path: string | null): Promise<void> => {
    const request = ++this.folderBrowserRequest;
    this.update({
      folderBrowserOpen: true,
      folderBrowserPending: true,
      folderBrowserError: "",
    });
    try {
      const result = await this.connection.callWS("server/browse-folders", {
        path,
      });
      if (request === this.folderBrowserRequest && this.state.open)
        this.update({ folderBrowser: result });
    } catch (error) {
      if (request === this.folderBrowserRequest && this.state.open)
        this.update({ folderBrowserError: (error as Error).message });
    } finally {
      if (request === this.folderBrowserRequest)
        this.update({ folderBrowserPending: false });
    }
  };

  loadAcapCatalog = async (rescan = false): Promise<void> => {
    const request = ++this.catalogRequest;
    this.update({ catalogError: "" });
    try {
      const catalog = await this.connection.callWS(
        rescan ? "acap/scan" : "acap/catalog",
        {},
      );
      if (request === this.catalogRequest && this.state.open)
        this.update({ catalog, catalogError: catalog.error });
    } catch (error) {
      if (request === this.catalogRequest && this.state.open)
        this.update({ catalogError: (error as Error).message });
    }
  };

  saveServerSettings = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();
    const { group, settings, pending, folderBrowserOpen } = this.state;
    if (
      pending ||
      folderBrowserOpen ||
      !settings ||
      (group !== "Discovery network interfaces" && group !== "ACAP packages")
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
    const request = ++this.settingsRequest;
    if (group === "ACAP packages") ++this.catalogRequest;
    this.update({ pending: true, error: "" });
    try {
      const saved = await this.connection.callWS("server/configure", {
        ...(group === "Discovery network interfaces"
          ? {
              interfaces: this.state.automatic ? null : this.state.selection,
            }
          : { acap_folder: this.state.folder.trim() || null }),
      });
      if (request !== this.settingsRequest || !this.state.open) return;
      this.update({ settings: saved, pending: false });
      this.closeServerSettingsGroup();
      if (group === "ACAP packages") void this.loadAcapCatalog();
    } catch (error) {
      if (request === this.settingsRequest && this.state.open)
        this.update({ error: (error as Error).message });
    } finally {
      if (request === this.settingsRequest) this.update({ pending: false });
    }
  };

  clearCachedData = async (): Promise<void> => {
    if (!this.state.cacheClearConfirming || this.state.pending) return;
    const request = ++this.settingsRequest;
    this.update({ pending: true, error: "", cacheClearSucceeded: false });
    try {
      await this.connection.callWS("server/cache-clear", { confirmed: true });
      this.cacheCleared();
      if (request === this.settingsRequest && this.state.open)
        this.update({
          cacheClearConfirming: false,
          cacheClearSucceeded: true,
        });
    } catch (error) {
      if (request === this.settingsRequest && this.state.open)
        this.update({ error: (error as Error).message });
    } finally {
      if (request === this.settingsRequest) this.update({ pending: false });
    }
  };
}
