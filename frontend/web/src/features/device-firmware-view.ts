/** Render a device's firmware status, firmware actions, and the firmware upgrade dialog. */
import { html, nothing } from "lit";
import type { Device } from "../data/devices";
import { deviceName } from "../device-name";
import { type DeviceViews } from "../controllers/device-views";
import { isFirmwareInfo } from "./interface-firmware";
import type { InterfacesController } from "./interfaces";
import type { FirmwareAction, FirmwareMatch } from "../data/devices";
import { renderOnlineFirmware } from "./firmware-online-view";
import { confirmation } from "../components/axis-confirmation";
import { fileDrop } from "../components/file-drop";
import { formatMoment, joinFacts } from "../format";
import type { ViewHost } from "./device-views-view";
import { newerFirst } from "./firmware-versions";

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
    const inactive = status.inactive_firmware_version;
    const confirm = state.firmwareConfirm;
    // One action: its button, what it does, and the API method it calls.
    const action = (
      label: string,
      value: FirmwareAction,
      method: string,
      description: string,
    ) =>
      html`<div class="split">
          <span class="row-text">
            <span>${description}</span>
            <span class="meta">firmware_management · ${method}</span>
          </span>
          <axis-button
            data-confirms=${value}
            variant=${value === "purge" || value === "factory_default" ? "danger" : "neutral"}
            ?disabled=${!enabled || confirm !== null}
            @click=${() => this.interfaces.update({ firmwareConfirm: value, firmwareMessage: "" })}
            >${label}</axis-button
          >
        </div>
        ${confirm === value ? this.renderConfirm(device, enabled, label) : nothing}`;
    const facts: [string, string][] = [
      ["Previous firmware", inactive ?? ""],
      ["Last upgrade", formatMoment(status.last_upgrade_at)],
      ["Pending commit", status.pending_commit ?? ""],
    ].filter((fact): fact is [string, string] => fact[1] !== "");
    const uncommitted = !legacy && status.is_committed === false;
    return html`
      <section class="group" aria-label="Firmware status">
        <div class="actions">
          <h3>Running ${status.active_firmware_version}</h3>
          ${
            legacy
              ? html`<span class="meta">Legacy firmware upgrade</span>`
              : status.is_committed === true
                ? html`<span class="badge" data-kind="success">Committed</span>`
                : status.is_committed === false
                  ? html`<span class="badge" data-kind="warning"
                      >Not
                      committed${status.time_to_rollback !== null ? ` · rolls back in ${status.time_to_rollback} s` : ""}</span
                    >`
                  : nothing
          }
        </div>
        ${
          facts.length
            ? html`<dl>
                ${facts.map(
                  ([term, value]) =>
                    html`<dt>${term}</dt>
                      <dd>${value}</dd>`,
                )}
              </dl>`
            : nothing
        }
        ${
          !legacy
            ? html`<details>
                <summary>Details</summary>
                <dl>
                  <dt>Active part</dt>
                  <dd>${status.active_firmware_part}</dd>
                  <dt>Committed</dt>
                  <dd>
                    ${status.is_committed === null ? "Not reported" : status.is_committed ? "Yes" : "No"}
                  </dd>
                  <dt>Rollback time at last read</dt>
                  <dd>
                    ${status.time_to_rollback === null ? "Not reported" : `${status.time_to_rollback} seconds`}
                  </dd>
                  <dt>Supported API versions</dt>
                  <dd>${value.versions.join(", ") || "None reported"}</dd>
                </dl>
              </details>`
            : nothing
        }
        ${renderOnlineFirmware(
          this.host.online,
          device.serial,
          this.host.online.result?.devices[device.serial]?.model ||
            device.model,
          status.active_firmware_version,
          connected,
        )}
      </section>
      <p class="meta">
        Firmware actions require administrator access. Refresh status before
        making changes.
      </p>
      ${
        uncommitted
          ? html`<section class="group" aria-label="Commit">
              <h3>Commit</h3>
              ${action("Commit firmware", "commit", "commit", `Keep ${status.active_firmware_version} as the running firmware.`)}
              ${status.time_to_rollback !== null ? action("Stop automatic rollback", "stop_auto", "stopAuto", "Stop the rollback timer without committing.") : nothing}
            </section>`
          : nothing
      }
      <section class="group" aria-label="Upgrade">
        <h3>Upgrade</h3>
        <div class="split">
          <span class="row-text">
            <span
              >${status.is_committed === false ? "Commit the active firmware before upgrading." : "Install an image from the firmware folder or a file."}</span
            >
            <span class="meta"
              >${legacy ? "firmwareupgrade.cgi" : "firmware_management · upgrade"}</span
            >
          </span>
          <axis-button
            class="firmware-upgrade-trigger"
            variant="brand"
            ?disabled=${!enabled || status.is_committed === false}
            @click=${this.interfaces.firmware.openUpgrade}
            >Upgrade firmware</axis-button
          >
        </div>
      </section>
      ${
        !legacy && inactive !== null
          ? html`<section class="group" aria-label="Roll back">
              <h3>Roll back</h3>
              ${action(`Roll back to ${inactive}`, "rollback", "rollback", "Restart into the previous firmware and its configuration.")}
            </section>`
          : nothing
      }
      ${
        !legacy
          ? html`<section
              class="group"
              data-tone="danger"
              aria-label="Danger zone"
            >
              <h3>Danger zone</h3>
              ${inactive !== null && status.is_committed === true ? action("Purge previous firmware", "purge", "purge", `Remove ${inactive}; rolling back is no longer possible.`) : nothing}
              ${action("Factory default", "factory_default", "factoryDefault", "Reset settings and applications. A hard reset also resets the network address.")}
            </section>`
          : nothing
      }
    `;
  }

  /** The confirmation shown under the firmware action it confirms. */
  private renderConfirm(device: Device, enabled: boolean, label: string) {
    const state = this.interfaces.state;
    const confirm = state.firmwareConfirm;
    if (!confirm) return nothing;
    const consequence = {
      upgrade: "",
      commit: "",
      rollback:
        "The device reboots and restores the previous configuration; application data is not rolled back.",
      purge:
        "The previous firmware is removed and rollback will no longer be possible.",
      stop_auto: "Stopping the timer does not commit the firmware.",
      factory_default:
        "The device reboots and removes or resets applications. Hard reset also resets the network address.",
    }[confirm];
    return confirmation({
      id: confirm,
      question: `${label} on ${deviceName(device)} (${device.serial})?`,
      details: consequence
        ? html`<p>${consequence}</p>
            ${
              confirm === "factory_default"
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
            }`
        : nothing,
      confirm: `Confirm ${confirm.replace("_", " ").replace("stop auto", "stop")}`,
      variant:
        confirm === "factory_default" || confirm === "purge"
          ? "danger"
          : "brand",
      busy: state.firmwarePending,
      disabled: !enabled,
      onConfirm: () => void this.interfaces.firmware.write(device.serial),
      onCancel: () => this.interfaces.update({ firmwareConfirm: null }),
    });
  }

  renderFirmwareUpgrade(device: Device, connected: boolean) {
    const state = this.interfaces.state;
    const firmware = this.interfaces.firmware;
    const info = this.views
      .data(device.serial)
      .interfaceResults?.get("firmware_management");
    const status = isFirmwareInfo(info) ? info.status : null;
    const legacy = status?.active_firmware_part === null;
    const enabled =
      connected &&
      !state.firmwarePending &&
      status !== null &&
      status.is_committed !== false &&
      this.views.resultStatus(device.serial, "firmware_management") === "fresh";
    const matches = [...this.interfaces.firmwareMatches(device.serial)].sort(
      (a, b) => newerFirst(a.image.version, b.image.version),
    );
    const chosen = state.firmwareImage
      ? (matches.find(
          (match) => match.image.filename === state.firmwareImage?.filename,
        ) ?? null)
      : null;
    const target = state.firmwareImage
      ? state.firmwareImage.version || state.firmwareImage.filename
      : (state.firmwareFile?.name ?? "");
    const rollbackChoice = ["default", "never"].includes(state.firmwareRollback)
      ? state.firmwareRollback
      : "minutes";
    const modeText = {
      none: "Keep settings",
      soft: "Soft factory default",
      hard: "Hard factory default",
    }[state.firmwareMode];
    const commitText = {
      default: "commit by device default",
      never: "commit manually",
      boot: "commit on boot",
      started: "commit after startup",
    }[state.firmwareCommit];
    const rollbackText =
      rollbackChoice === "default"
        ? "default rollback"
        : rollbackChoice === "never"
          ? "no automatic rollback"
          : `roll back after ${state.firmwareRollback || "?"} minutes`;
    const badge = (comparison: FirmwareMatch["comparison"]) =>
      comparison === "newer"
        ? html`<span class="badge" data-kind="success">Newer</span>`
        : comparison === "older"
          ? html`<span class="badge" data-kind="warning"
              >Older · downgrade</span
            >`
          : html`<span class="badge">Version unknown</span>`;
    return html`
      <axis-dialog
        class="firmware-upgrade"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"firmware-upgrade-dialog"}
        .heading=${`Upgrade ${deviceName(device)}`}
        .subheading=${joinFacts(device.model, device.serial, status && `running ${status.active_firmware_version}`)}
        .closeDisabled=${state.firmwarePending}
        .preventDrops=${true}
        @axis-close=${firmware.closeUpgrade}
        @axis-cancel=${firmware.closeUpgrade}
        .content=${html`
          ${!enabled && !state.firmwarePending ? html`<p class="error" role="alert">Firmware status is not fresh, the device is disconnected, or the active firmware needs to be committed. Close this dialog and refresh the interface before upgrading.</p>` : nothing}
          <fieldset ?disabled=${!enabled}>
            <legend><h3>1 · Choose an image</h3></legend>
            ${matches.map(
              (match) =>
                html`<label
                  class="group choice"
                  ?data-selected=${match === chosen}
                >
                  <input
                    type="radio"
                    name="firmware-image"
                    .checked=${match === chosen}
                    @change=${() => firmware.chooseImage(match)}
                  />
                  <span class="row-text">
                    <span>${match.image.version || "Unknown version"}</span>
                    <span class="meta"
                      >${match.image.filename} · server folder</span
                    >
                  </span>
                  ${badge(match.comparison)}
                </label>`,
            )}
            ${matches.length ? nothing : html`<p>No images for this model are in the firmware folder. Download one from Published releases, or upload a file.</p>`}
            ${fileDrop({
              label: "Firmware file drop area",
              title: state.firmwareFile
                ? `Upload ${state.firmwareFile.name}`
                : "Upload a .bin file",
              hint: "Drop a file here or choose one · up to 1 GiB",
              accept: ".bin",
              disabled: !enabled,
              dragging: state.firmwareDragging,
              selected: state.firmwareFile !== null,
              onDragging: (firmwareDragging) =>
                this.interfaces.update({ firmwareDragging }),
              onFiles: (files) => firmware.selectFile(files),
              onOther: () =>
                this.interfaces.update({
                  firmwareFile: null,
                  firmwareImage: null,
                  firmwareFileError: "Drop one firmware file.",
                }),
            })}
            <p class="meta">
              Images are matched by model and image metadata. The device checks
              signatures and compatibility.
            </p>
          </fieldset>
          ${
            target
              ? html`<section
                  class="group"
                  aria-labelledby="firmware-summary-heading"
                >
                  <h3 id="firmware-summary-heading">2 · What will happen</h3>
                  <p>
                    ${status?.active_firmware_version ?? "Unknown"} → ${target}
                  </p>
                  <ul>
                    <li>
                      The device reboots and is unreachable for a few minutes.
                    </li>
                    ${!legacy && status?.inactive_firmware_version ? html`<li>The previous firmware (${status.inactive_firmware_version}) is removed, even if the upgrade fails.</li>` : nothing}
                    ${state.firmwareDowngrade && state.firmwareMode !== "hard" ? html`<li class="warning">Keeping settings is not supported when downgrading; a hard factory default is recommended.</li>` : nothing}
                    <li>
                      ${state.firmwareMode === "none" ? "Settings are kept." : state.firmwareMode === "soft" ? "Settings are reset except the network address; applications are removed or reset." : "All settings are reset, including the network address; applications are removed."}
                    </li>
                  </ul>
                </section>`
              : nothing
          }
          <section aria-label="Upgrade options">
            <div class="split">
              <div class="row-text">
                <h3>${target ? "3 · Options" : "Options"}</h3>
                <p class="meta">
                  ${legacy ? modeText : `${modeText} · ${commitText} · ${rollbackText}`}
                </p>
              </div>
              <axis-button
                .expanded=${state.firmwareOptionsOpen}
                @click=${() => this.interfaces.update({ firmwareOptionsOpen: !state.firmwareOptionsOpen })}
                >${state.firmwareOptionsOpen ? "Hide options" : "Show options"}</axis-button
              >
            </div>
            ${
              state.firmwareOptionsOpen
                ? html`<div class="group stack">
                    <label
                      >Settings
                      <select
                        ?disabled=${!enabled}
                        .value=${state.firmwareMode}
                        @change=${(event: Event) => {
                          const value = (
                            event.currentTarget as HTMLSelectElement
                          ).value;
                          if (
                            value === "none" ||
                            value === "soft" ||
                            value === "hard"
                          )
                            this.interfaces.update({ firmwareMode: value });
                        }}
                      >
                        <option value="none">Keep settings</option>
                        <option value="soft" ?disabled=${legacy}>
                          Soft factory default
                        </option>
                        <option value="hard">Hard factory default</option>
                      </select></label
                    >
                    ${
                      !legacy
                        ? html`<label
                              >Commit
                              <select
                                ?disabled=${!enabled}
                                .value=${state.firmwareCommit}
                                @change=${(event: Event) => {
                                  const value = (
                                    event.currentTarget as HTMLSelectElement
                                  ).value;
                                  if (
                                    value === "default" ||
                                    value === "never" ||
                                    value === "boot" ||
                                    value === "started"
                                  )
                                    this.interfaces.update({
                                      firmwareCommit: value,
                                    });
                                }}
                              >
                                <option value="default">Device default</option>
                                <option value="never">Manually</option>
                                <option value="boot">On boot</option>
                                <option value="started">After startup</option>
                              </select></label
                            >
                            <div class="field-action">
                              <label
                                >Automatic rollback
                                <select
                                  ?disabled=${!enabled}
                                  .value=${rollbackChoice}
                                  @change=${(event: Event) => {
                                    const value = (
                                      event.currentTarget as HTMLSelectElement
                                    ).value;
                                    this.interfaces.update({
                                      firmwareRollback:
                                        value === "minutes" ? "" : value,
                                      firmwareFileError: "",
                                    });
                                  }}
                                >
                                  <option value="default">
                                    Device default
                                  </option>
                                  <option value="never">Never</option>
                                  <option value="minutes">After minutes</option>
                                </select></label
                              >
                              ${
                                rollbackChoice === "minutes"
                                  ? html`<label
                                      >Rollback after minutes
                                      <input
                                        type="number"
                                        min="1"
                                        inputmode="numeric"
                                        .value=${state.firmwareRollback}
                                        ?disabled=${!enabled}
                                        @input=${(event: Event) =>
                                          this.interfaces.update({
                                            firmwareRollback: (
                                              event.currentTarget as HTMLInputElement
                                            ).value,
                                            firmwareFileError: "",
                                          })}
                                    /></label>`
                                  : nothing
                              }
                            </div>`
                        : nothing
                    }
                  </div>`
                : nothing
            }
          </section>
          ${state.firmwareFileError ? html`<p class="error" role="alert">${state.firmwareFileError}</p>` : nothing}
          ${state.firmwarePending ? html`<p role="status">Uploading firmware and requesting upgrade…</p>` : nothing}
          <p class="meta">firmware_management · upgrade</p>
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${state.firmwarePending}
              ?disabled=${!enabled || !target}
              @click=${() => {
                this.interfaces.update({ firmwareConfirm: "upgrade" });
                void firmware.write(device.serial);
              }}
              >${state.firmwareImage ? `${state.firmwareDowngrade ? "Downgrade" : "Upgrade"} to ${target}` : state.firmwareFile ? "Upgrade with file" : "Choose an image"}</axis-button
            >
            <axis-button
              ?disabled=${state.firmwarePending}
              @click=${firmware.closeUpgrade}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `;
  }
}
