/**
 * Upgrades, rolls back, commits and purges device firmware from the interface
 * details.
 */
import { LatestRequest } from "../controllers/latest-request";
import {
  firmwareAction,
  type FirmwareInfo,
  type FirmwareMatch,
  type FirmwareOptions,
} from "../data/devices";
import type { InterfaceContext, InterfacesState } from "./interface-state";

export function isFirmwareInfo(value: unknown): value is FirmwareInfo {
  if (
    !value ||
    typeof value !== "object" ||
    !("status" in value) ||
    !("versions" in value) ||
    !Array.isArray(value.versions) ||
    !value.versions.every((version: unknown) => typeof version === "string") ||
    !value.status ||
    typeof value.status !== "object"
  )
    return false;
  const status = value.status as Record<string, unknown>;
  return (
    typeof status.active_firmware_version === "string" &&
    (status.active_firmware_part === null ||
      typeof status.active_firmware_part === "string") &&
    ["inactive_firmware_version", "pending_commit", "last_upgrade_at"].every(
      (key) => status[key] === null || typeof status[key] === "string",
    ) &&
    (status.is_committed === null ||
      typeof status.is_committed === "boolean") &&
    (status.time_to_rollback === null ||
      typeof status.time_to_rollback === "number")
  );
}

export class FirmwareController {
  private readonly firmwareActionRequest = new LatestRequest();

  constructor(private readonly context: InterfaceContext) {}

  /** Drop the open firmware action; returns the state that resets it. */
  discard(): Partial<InterfacesState> {
    this.firmwareActionRequest.cancel();
    return {
      firmwareConfirm: null,
      firmwareFile: null,
      firmwareImage: null,
      firmwareFileError: "",
      firmwareUpgradeOpen: false,
      firmwareDragging: false,
      firmwareMessage: "",
    };
  }

  /**
   * Start an upgrade or a factory default from Device actions: open the
   * Interfaces view and the firmware details with a fresh status read, then the upgrade dialog or the
   * factory default confirmation when that status allows it. When it does not,
   * the details explain why. Nothing more opens if another device or view was
   * chosen while the interface list was read.
   */
  start = async (
    serial: string,
    action: "upgrade" | "factory_default",
  ): Promise<void> => {
    const name = "firmware_management";
    const { host } = this.context;
    await host.showView(serial, "Interfaces");
    if (
      host.state.selected !== serial ||
      host.state.deviceView !== "Interfaces"
    )
      return;
    await this.context.show(serial, name, true);
    const { state, views } = this.context;
    const result = views.data(serial).interfaceResults?.get(name);
    if (
      host.state.selected !== serial ||
      !state.detailsOpen ||
      state.selected !== name ||
      views.resultStatus(serial, name) !== "fresh" ||
      !isFirmwareInfo(result)
    )
      return;
    if (action === "upgrade") {
      if (result.status.is_committed !== false) this.openUpgrade();
    } else if (result.status.active_firmware_part === null)
      this.context.update({
        firmwareMessage:
          "Factory default needs the firmware management API, which this device does not offer.",
        firmwareFailed: true,
      });
    else this.context.update({ firmwareConfirm: action, firmwareMessage: "" });
  };

  openUpgrade = (): void => {
    this.context.update({
      firmwareUpgradeOpen: true,
      firmwareConfirm: null,
      firmwareMessage: "",
      firmwareFile: null,
      firmwareImage: null,
      firmwareFileError: "",
      firmwareMode: "none",
      firmwareCommit: "default",
      firmwareRollback: "default",
      firmwareDowngrade: false,
      firmwareOptionsOpen: false,
      firmwareDragging: false,
    });
  };

  /**
   * Choose a server image. A downgrade needs a hard factory default, so an
   * older image selects it; leaving a downgrade goes back to keeping settings.
   */
  chooseImage = (match: FirmwareMatch): void => {
    if (this.context.state.firmwarePending) return;
    const downgrade = match.comparison === "older";
    this.context.update({
      firmwareImage: match.image,
      firmwareFile: null,
      firmwareFileError: "",
      firmwareDowngrade: downgrade,
      ...(downgrade
        ? { firmwareMode: "hard" as const }
        : this.context.state.firmwareDowngrade
          ? { firmwareMode: "none" as const }
          : {}),
    });
  };

  closeUpgrade = (): void => {
    if (this.context.state.firmwarePending) return;
    this.context.update({
      firmwareUpgradeOpen: false,
      firmwareConfirm: null,
      firmwareFile: null,
      firmwareImage: null,
      firmwareFileError: "",
      firmwareDragging: false,
    });
    void this.context.host
      .updateComplete()
      .then(() =>
        this.context.host
          .root()
          .querySelector<HTMLElement>(".firmware-upgrade-trigger")
          ?.focus(),
      );
  };

  selectFile(files: FileList | null): void {
    if (!files || files.length === 0 || this.context.state.firmwarePending)
      return;
    const file = files[0];
    if (
      files.length !== 1 ||
      !file.name.toLowerCase().endsWith(".bin") ||
      file.size === 0 ||
      file.size > 1024 * 1024 * 1024
    ) {
      this.context.update({
        firmwareFile: null,
        firmwareImage: null,
        firmwareFileError:
          "Choose one non-empty .bin file up to 1024 MB (1 GiB).",
      });
      return;
    }
    this.context.update({
      firmwareFile: file,
      firmwareImage: null,
      firmwareFileError: "",
      firmwareDowngrade: false,
      ...(this.context.state.firmwareDowngrade
        ? { firmwareMode: "none" as const }
        : {}),
    });
  }

  write = async (serial: string): Promise<void> => {
    const action = this.context.state.firmwareConfirm;
    const value = this.context.views
      .data(serial)
      .interfaceResults?.get("firmware_management");
    if (
      !action ||
      this.context.state.firmwarePending ||
      !isFirmwareInfo(value) ||
      (action === "upgrade" && value.status.is_committed === false) ||
      this.context.views.resultStatus(serial, "firmware_management") !== "fresh"
    )
      return;
    const previous = {
      active_firmware_version: value.status.active_firmware_version,
      active_firmware_part: value.status.active_firmware_part,
      inactive_firmware_version: value.status.inactive_firmware_version,
      is_committed: value.status.is_committed,
      pending_commit: value.status.pending_commit,
      last_upgrade_at: value.status.last_upgrade_at,
    };
    const file = this.context.state.firmwareFile;
    const image = this.context.state.firmwareImage;
    const generation = this.firmwareActionRequest.watch();
    if (
      action === "upgrade" &&
      ((!image &&
        (!file ||
          !file.name.toLowerCase().endsWith(".bin") ||
          !file.size ||
          file.size > 1024 * 1024 * 1024)) ||
        !/^(default|never|[0-9]+)$/.test(this.context.state.firmwareRollback) ||
        (this.context.state.firmwareDowngrade &&
          this.context.state.firmwareMode !== "hard"))
    ) {
      this.context.update({
        firmwareFileError:
          this.context.state.firmwareDowngrade &&
          this.context.state.firmwareMode !== "hard"
            ? "Downgrading requires a hard factory default."
            : "Choose a non-empty .bin file up to 1 GiB and a valid rollback value.",
      });
      return;
    }
    this.context.update({ firmwarePending: true, firmwareMessage: "" });
    try {
      if (action === "upgrade" && (file || image)) {
        const options: FirmwareOptions = {
          previous,
          factory_default_mode: this.context.state.firmwareMode,
          auto_commit: this.context.state.firmwareCommit,
          auto_rollback: this.context.state.firmwareRollback,
        };
        if (image)
          await this.context.connection.upgradeCatalogFirmware(
            serial,
            image,
            options,
          );
        else if (file)
          await this.context.connection.upgradeFirmware(serial, file, options);
      } else if (action !== "upgrade") {
        await firmwareAction(
          this.context.connection,
          serial,
          action,
          previous,
          this.context.state.firmwareMode === "hard" ? "hard" : "soft",
        );
      }
      if (generation())
        this.context.update({
          firmwareMessage:
            "Firmware operation requested. Check the device status after it reconnects.",
          firmwareFailed: false,
        });
    } catch (error) {
      if (generation())
        this.context.update({
          firmwareMessage: (error as Error).message,
          firmwareFailed: true,
        });
    } finally {
      this.context.host.invalidate(serial, true);
      this.context.views.invalidateResult(serial, "firmware_management");
      this.context.update({
        firmwareConfirm: null,
        firmwareFile: null,
        firmwareImage: null,
        firmwarePending: false,
        firmwareUpgradeOpen: false,
        firmwareDragging: false,
      });
      await this.context.read(serial, "firmware_management");
      if (action === "upgrade")
        void this.context.host
          .updateComplete()
          .then(() =>
            this.context.host
              .root()
              .querySelector<HTMLElement>(".firmware-upgrade-trigger")
              ?.focus(),
          );
    }
  };
}
