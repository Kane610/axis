/** Render a device's firmware status, firmware actions, and the firmware upgrade dialog. */
import { html, nothing } from "lit";
import type { Device } from "../data/devices";
import { deviceName } from "../device-name";
import { type DeviceViews } from "../controllers/device-views";
import { isFirmwareInfo } from "./interface-firmware";
import type { InterfacesController } from "./interfaces";
import type { FirmwareAction } from "../data/devices";
import {
  renderOnlineFirmware,
  renderPublishedReleases,
} from "./firmware-online-view";
import type { ViewHost } from "./device-views-view";

export class DeviceFirmwareView {
  constructor(
    private readonly views: DeviceViews,
    private readonly interfaces: InterfacesController,
    private readonly host: ViewHost,
  ) {}

  renderFirmware(device: Device, connected: boolean, value: unknown) {
    if (!isFirmwareInfo(value))
      return html`<p class="error" role="alert">
        Invalid firmware status response.
      </p>`;
    const state = this.interfaces.state;
    const status = value.status;
    const legacy = status.active_firmware_part === null;
    const enabled =
      connected &&
      !state.firmwarePending &&
      this.views.resultStatus(device.serial, "firmware_management") === "fresh";
    const action = (label: string, value: FirmwareAction, available: boolean) =>
      html`<axis-button
        ?disabled=${!enabled || !available}
        @click=${() => this.interfaces.update({ firmwareConfirm: value, firmwareMessage: "" })}
        >${label}</axis-button
      >`;
    return html`
      <dl>
        <dt>Active firmware</dt>
        <dd>${status.active_firmware_version}</dd>
        ${
          !legacy
            ? html`
                <dt>Active part</dt>
                <dd>${status.active_firmware_part}</dd>
                <dt>Previous firmware</dt>
                <dd>${status.inactive_firmware_version ?? "Not reported"}</dd>
                <dt>Committed</dt>
                <dd>
                  ${status.is_committed === null ? "Not reported" : status.is_committed ? "Yes" : "No"}
                </dd>
                <dt>Pending commit</dt>
                <dd>${status.pending_commit ?? "Not reported"}</dd>
                <dt>Rollback time at last read</dt>
                <dd>
                  ${status.time_to_rollback === null ? "Not reported" : `${status.time_to_rollback} seconds`}
                </dd>
                <dt>Last upgrade</dt>
                <dd>${status.last_upgrade_at ?? "Not reported"}</dd>
                <dt>Supported API versions</dt>
                <dd>${value.versions.join(", ") || "None reported"}</dd>
              `
            : nothing
        }
      </dl>
      ${renderOnlineFirmware(this.host.online, device.serial, connected)}
      ${renderPublishedReleases(
        this.host.online,
        device.serial,
        status.active_firmware_version,
        connected,
      )}
      <p>
        Firmware actions require administrator access. Refresh status before
        making changes.
      </p>
      ${
        !legacy
          ? html`<div class="actions">
              ${action("Commit firmware", "commit", status.is_committed === false)}
              ${action("Rollback firmware", "rollback", status.inactive_firmware_version !== null)}
              ${action("Purge previous firmware", "purge", status.inactive_firmware_version !== null && status.is_committed === true)}
              ${action("Stop automatic rollback", "stop_auto", status.time_to_rollback !== null)}
              ${action("Factory default", "factory_default", true)}
            </div>`
          : nothing
      }
      <axis-button
        class="firmware-upgrade-trigger"
        ?disabled=${!enabled || status.is_committed === false}
        @click=${this.interfaces.firmware.openUpgrade}
        >Upgrade firmware</axis-button
      >
      ${status.is_committed === false ? html`<p>Commit the active firmware before upgrading.</p>` : nothing}
      ${
        state.firmwareConfirm && state.firmwareConfirm !== "upgrade"
          ? html`
              <p role="alert">
                Confirm ${state.firmwareConfirm.replace("_", " ")} for
                ${deviceName(device)} (${device.serial}).
                ${state.firmwareConfirm === "rollback" ? "The device reboots and restores the previous configuration; application data is not rolled back." : ""}
                ${state.firmwareConfirm === "purge" ? "The previous firmware is removed and rollback will no longer be possible." : ""}
                ${state.firmwareConfirm === "stop_auto" ? "Stopping the timer does not commit the firmware." : ""}
                ${state.firmwareConfirm === "factory_default" ? "The device reboots and removes or resets applications. Hard reset also resets the network address." : ""}
              </p>
              ${
                state.firmwareConfirm === "factory_default"
                  ? html`<label
                      >Reset mode
                      <select
                        .value=${state.firmwareMode === "hard" ? "hard" : "soft"}
                        ?disabled=${state.firmwarePending}
                        @change=${(event: Event) => this.interfaces.update({ firmwareMode: (event.currentTarget as HTMLSelectElement).value === "hard" ? "hard" : "soft" })}
                      >
                        <option value="soft">Soft</option>
                        <option value="hard">Hard</option>
                      </select></label
                    >`
                  : nothing
              }
              <axis-button
                variant="brand"
                .busy=${state.firmwarePending}
                ?disabled=${!enabled}
                @click=${() => this.interfaces.firmware.write(device.serial)}
                >Confirm</axis-button
              >
              <axis-button
                ?disabled=${state.firmwarePending}
                @click=${() => this.interfaces.update({ firmwareConfirm: null })}
                >Cancel</axis-button
              >
            `
          : nothing
      }
    `;
  }

  renderFirmwareUpgrade(device: Device, connected: boolean) {
    const state = this.interfaces.state;
    const info = this.views
      .data(device.serial)
      .interfaceResults?.get("firmware_management");
    const legacy =
      isFirmwareInfo(info) && info.status.active_firmware_part === null;
    const enabled =
      connected &&
      !state.firmwarePending &&
      isFirmwareInfo(info) &&
      info.status.is_committed !== false &&
      this.views.resultStatus(device.serial, "firmware_management") === "fresh";
    return html`
      <axis-dialog
        class="firmware-upgrade"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"firmware-upgrade-dialog"}
        .heading=${"Upgrade firmware"}
        .closeDisabled=${state.firmwarePending}
        .preventDrops=${true}
        @axis-close=${this.interfaces.firmware.closeUpgrade}
        @axis-cancel=${this.interfaces.firmware.closeUpgrade}
        .content=${html`
          <p>
            Choose a server image or upload a firmware .bin file up to 1024 MB
            (1 GiB) for ${deviceName(device)} (${device.serial}). Administrator
            credentials are required.
          </p>
          <p role="alert">
            ${
              legacy
                ? "The device reboots after upgrading. A hard reset also resets network settings and applications."
                : html`Starting an upgrade removes the previous firmware even if
                  the upgrade fails. The device reboots. Downgrades require a
                  hard factory default. Soft and hard resets remove or reset
                  applications; a hard reset also resets network settings.`
            }
          </p>
          ${!enabled && !state.firmwarePending ? html`<p class="error" role="alert">Firmware status is not fresh, the device is disconnected, or the active firmware needs to be committed. Close this dialog and refresh the interface before upgrading.</p>` : nothing}
          <h3>Suggested server images</h3>
          <p>
            These suggestions use saved device information and unverified image
            metadata. Signatures and compatibility are not verified; the device
            must validate the image.
          </p>
          ${
            this.interfaces.firmwareMatches(device.serial).length
              ? this.interfaces
                  .firmwareMatches(device.serial)
                  .map(
                    ({ image, reason, comparison }) => html`
                      <axis-button
                        ?disabled=${!enabled}
                        @click=${() => this.interfaces.update({ firmwareImage: image, firmwareFile: null, firmwareFileError: "" })}
                        >Select ${image.filename} —
                        ${image.version || "unknown version"} (${reason} hint;
                        ${comparison === "newer" ? "newer than last known" : "version comparison unknown"})</axis-button
                      >
                    `,
                  )
              : html`<p>
                  No unverified suggestions available. Configure or scan a
                  firmware folder in server settings.
                </p>`
          }
          <h3>Choose a firmware file</h3>
          <div
            class="installation-drop"
            role="region"
            aria-label="Firmware file drop area"
            ?data-dragging=${state.firmwareDragging}
            @dragover=${(event: DragEvent) => {
              event.preventDefault();
              if (enabled && event.dataTransfer?.types.includes("Files")) {
                event.dataTransfer.dropEffect = "copy";
                this.interfaces.update({ firmwareDragging: true });
              }
            }}
            @dragleave=${(event: DragEvent) => {
              if (
                !(event.relatedTarget instanceof Node) ||
                !(event.currentTarget as HTMLElement).contains(
                  event.relatedTarget,
                )
              )
                this.interfaces.update({ firmwareDragging: false });
            }}
            @drop=${(event: DragEvent) => {
              event.preventDefault();
              this.interfaces.update({ firmwareDragging: false });
              if (!enabled) return;
              if (!event.dataTransfer?.files.length) {
                this.interfaces.update({
                  firmwareFile: null,
                  firmwareImage: null,
                  firmwareFileError: "Drop one firmware file.",
                });
                return;
              }
              this.interfaces.firmware.selectFile(event.dataTransfer.files);
            }}
          >
            <p>Drag and drop a firmware file here</p>
            <span>or</span>
            <axis-button
              class="firmware-choose-file"
              ?disabled=${!enabled}
              @click=${(event: Event) => (event.currentTarget as HTMLElement).closest("axis-dialog")?.querySelector<HTMLInputElement>(".firmware-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="firmware-file"
              type="file"
              accept=".bin"
              hidden
              ?disabled=${!enabled}
              @change=${(event: Event) => {
                const input = event.currentTarget as HTMLInputElement;
                this.interfaces.firmware.selectFile(input.files);
                input.value = "";
              }}
            />
          </div>
          <section class="firmware-selection" aria-label="Selected firmware">
            <h3>Selected firmware</h3>
            <p role="status">
              ${state.firmwareImage ? html`<strong>Selected:</strong> ${state.firmwareImage.filename} — ${state.firmwareImage.version || "unknown version"}` : state.firmwareFile ? html`<strong>Selected:</strong> ${state.firmwareFile.name}` : "No firmware file selected."}
            </p>
            ${
              state.firmwareFile || state.firmwareImage
                ? html`<p>
                      Source:
                      ${state.firmwareImage ? "Server folder; match and signature are unverified." : "Uploaded file."}
                      The device checks the firmware file and compatibility.
                    </p>
                    <axis-button
                      ?disabled=${!enabled}
                      @click=${() => this.interfaces.update({ firmwareFile: null, firmwareImage: null, firmwareFileError: "" })}
                      >Change selection</axis-button
                    >`
                : nothing
            }
          </section>
          <h3>Upgrade options</h3>
          <label
            >Factory default mode
            <select
              ?disabled=${!enabled}
              .value=${state.firmwareMode}
              @change=${(event: Event) => {
                const value = (event.currentTarget as HTMLSelectElement).value;
                if (value === "none" || value === "soft" || value === "hard")
                  this.interfaces.update({ firmwareMode: value });
              }}
            >
              <option value="none">Preserve settings</option>
              <option value="soft" ?disabled=${legacy}>Soft reset</option>
              <option value="hard">Hard reset</option>
            </select>
          </label>
          ${
            !legacy
              ? html`<label
                    >Automatic commit
                    <select
                      ?disabled=${!enabled}
                      .value=${state.firmwareCommit}
                      @change=${(event: Event) => {
                        const value = (event.currentTarget as HTMLSelectElement)
                          .value;
                        if (
                          value === "default" ||
                          value === "never" ||
                          value === "boot" ||
                          value === "started"
                        )
                          this.interfaces.update({ firmwareCommit: value });
                      }}
                    >
                      <option value="default">Default</option>
                      <option value="never">Never</option>
                      <option value="boot">On boot</option>
                      <option value="started">After startup</option>
                    </select>
                  </label>
                  <label
                    >Automatic rollback (default, never, or minutes)
                    <input
                      type="text"
                      .value=${state.firmwareRollback}
                      ?disabled=${!enabled}
                      @input=${(event: Event) => this.interfaces.update({ firmwareRollback: (event.currentTarget as HTMLInputElement).value, firmwareFileError: "" })}
                    />
                  </label>`
              : nothing
          }
          ${state.firmwareFileError ? html`<p class="error" role="alert">${state.firmwareFileError}</p>` : nothing}
          ${state.firmwarePending ? html`<p role="status">Uploading firmware and requesting upgrade…</p>` : nothing}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${state.firmwarePending}
              ?disabled=${!enabled || (!state.firmwareFile && !state.firmwareImage)}
              @click=${() => {
                this.interfaces.update({ firmwareConfirm: "upgrade" });
                void this.interfaces.firmware.write(device.serial);
              }}
              >Confirm upgrade</axis-button
            >
            <axis-button
              ?disabled=${state.firmwarePending}
              @click=${this.interfaces.firmware.closeUpgrade}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `;
  }
}
