/** The Firmware part of Updates: each model, its devices and their images. */
import { css, html, nothing } from "lit";
import "../components/axis-button";
import { confirmation } from "../components/axis-confirmation";
import { message } from "../components/messages";
import type { Device, FirmwareUpdateSelection } from "../data/devices";
import { deviceAddress } from "../device-details";
import {
  checkError,
  downloadAction,
  releasesButton,
} from "./firmware-online-view";
import type { FirmwareUpdatesController, ModelGroup } from "./firmware-updates";
import { renderBulkBar, renderLeftOut } from "./update-batch-view";
import type { Review } from "./updates";

export const firmwareUpdatesStyles = css`
  /* The actions have a fixed width, so the images stand in one column. */
  .firmware-device {
    grid-template-columns: auto minmax(0, 1fr) auto 12rem;
  }
  .firmware-device-target {
    display: flex;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .firmware-device-installed {
    white-space: nowrap;
  }
  .firmware-device-target select {
    inline-size: 12rem;
  }
  .firmware-device > .actions {
    justify-content: end;
  }
  @media (max-width: 40rem) {
    .firmware-device {
      grid-template-columns: auto minmax(0, 1fr);
    }
    .firmware-device-target,
    .firmware-device > .actions {
      grid-column: 2;
    }
    .firmware-device-target select {
      flex: 1 1 0;
    }
    .firmware-device > .actions {
      justify-content: start;
    }
  }
`;

function renderReview(
  firmware: FirmwareUpdatesController,
  review: Review<FirmwareUpdateSelection>,
) {
  const { updates } = firmware;
  const count = review.updates.length;
  return confirmation({
    id: firmware.reviewedFrom,
    question: `Update the firmware of ${count} ${count === 1 ? "device" : "devices"}?`,
    details: html`<p>
        Devices reboot and may become unavailable. Modern upgrades remove
        previous firmware even if the upgrade fails. No factory reset is
        requested; automatic commit and rollback use device defaults where
        supported.
      </p>
      ${
        review.concurrency > 1
          ? html`<p class="warning">
              Up to ${review.concurrency} devices will update simultaneously and
              may all become unavailable together.
            </p>`
          : html`<p>Devices will update sequentially, one at a time.</p>`
      }
      <p>
        Compatibility and signatures are not verified; each device validates its
        image.
      </p>
      <ul>
        ${review.updates.map((item) => html`<li>${updates.name(item.device)} (${item.device}): ${item.previous.active_firmware_version} → ${item.filename}</li>`)}
      </ul>
      ${renderLeftOut(review)}`,
    confirm: `Confirm updates (${count})`,
    cancel: "Back to selection",
    busy: updates.pending,
    disabled: updates.locked,
    onConfirm: () => void firmware.confirm(),
    onCancel: () => {
      firmware.review = null;
    },
  });
}

/**
 * One model's card: what is published online and whether it is in the firmware
 * folder, with the model's download, releases and release folder.
 */
function renderModel(firmware: FirmwareUpdatesController, group: ModelGroup) {
  const { online, updates } = firmware;
  const serial = group.devices[0].serial;
  const result = online.result?.devices[serial];
  const latest = result?.version ?? "";
  const inFolder =
    latest !== "" &&
    group.devices.some((device) =>
      (firmware.catalog?.matches[device.serial] ?? []).some(
        (match) => match.image.version === latest,
      ),
    );
  const behind = group.devices.some(
    (device) => online.result?.devices[device.serial]?.comparison === "newer",
  );
  const count = group.devices.length;
  return html`<section
    class="group"
    aria-label=${group.model || "Unknown model"}
  >
    <div class="split">
      <div class="row-text">
        <h3>${group.model || "Unknown model"}</h3>
        <p class="meta">
          ${count}
          ${count === 1 ? "device" : "devices"}${
            group.model
              ? latest
                ? ` · latest published ${latest}${inFolder ? " · in firmware folder" : ""}`
                : result?.checked_at == null
                  ? " · not checked online"
                  : ""
              : " · online checks need the model"
          }
        </p>
        ${message("error", checkError(result))}
      </div>
      <div class="actions">
        ${
          group.model && latest && behind && !inFolder
            ? downloadAction(online, serial, latest, updates.connected)
            : nothing
        }
        ${
          group.model
            ? releasesButton(
                online,
                serial,
                group.model,
                group.devices.map((device) =>
                  firmware.installed(device.serial),
                ),
                updates.connected,
              )
            : nothing
        }
      </div>
    </div>
    <ul class="update-devices" aria-label="Devices">
      ${group.devices.map((device) => renderDevice(firmware, device))}
    </ul>
  </section>`;
}

/** One device: include it, choose its image, or update it alone. */
function renderDevice(firmware: FirmwareUpdatesController, device: Device) {
  const { updates } = firmware;
  const serial = device.serial;
  const name = updates.name(serial);
  const image = firmware.image(serial);
  const matches = firmware.matches(serial);
  const disabled = updates.locked;
  return html`<li class="update-device firmware-device" aria-label=${name}>
    <input
      type="checkbox"
      aria-label=${`Include ${name}`}
      .checked=${firmware.choices.get(serial)?.included ?? false}
      ?disabled=${disabled || !image}
      @change=${(event: Event) => firmware.include(serial, (event.target as HTMLInputElement).checked)}
    />
    <span class="row-text">
      <span>${name}</span>
      <span class="meta">${deviceAddress(device)}</span>
      ${firmware.isParked(serial) ? html`<span class="meta">Parked until newer than ${firmware.parked(serial)}</span>` : nothing}
    </span>
    <span class="firmware-device-target">
      <span class="firmware-device-installed"
        >${firmware.installed(serial) || "Unknown"} →</span
      >
      <select
        aria-label=${`Firmware for ${name}`}
        .value=${image?.filename ?? ""}
        ?disabled=${disabled || !matches.length}
        @change=${(event: Event) => firmware.select(serial, (event.target as HTMLSelectElement).value)}
      >
        ${
          !matches.length
            ? html`<option value="">${firmware.unavailable(serial)}</option>`
            : !image
              ? html`<option value="" disabled hidden selected>
                  Choose an image
                </option>`
              : nothing
        }
        ${matches.map((match) => html`<option value=${match.image.filename} ?selected=${match.image.filename === image?.filename}>${match.image.version || match.image.filename}</option>`)}
      </select>
    </span>
    <span class="actions">
      ${
        firmware.isParked(serial)
          ? html`<axis-button
              aria-label=${`Unpark ${name}`}
              ?disabled=${disabled || !updates.connected}
              @click=${() => firmware.park(serial, false)}
              >Unpark</axis-button
            >`
          : firmware.needsAttention(serial)
            ? html`<axis-button
                aria-label=${`Park ${name} until newer firmware`}
                ?disabled=${disabled || !updates.connected}
                @click=${() => firmware.park(serial, true)}
                >Park</axis-button
              >`
            : nothing
      }
      <axis-button
        data-confirms=${serial}
        aria-label=${`Update ${name}`}
        ?disabled=${disabled || !image}
        @click=${() => firmware.prepare([serial])}
        >Update</axis-button
      >
    </span>
  </li>`;
}

function renderSelection(firmware: FirmwareUpdatesController) {
  const { updates } = firmware;
  const failed = Object.values(firmware.online.result?.devices ?? {}).filter(
    (device) => device.error,
  ).length;
  return html`
    <div class="split">
      <div class="actions" role="group" aria-label="Show">
        <axis-button
          .pressed=${!firmware.showAll}
          @click=${() => {
            firmware.showAll = false;
          }}
          >Needs attention</axis-button
        >
        <axis-button
          .pressed=${firmware.showAll}
          @click=${() => {
            firmware.showAll = true;
          }}
          >All devices</axis-button
        >
      </div>
      <div class="actions">
        <axis-button
          ?disabled=${!updates.connected || updates.pending}
          @click=${updates.refresh}
          >Refresh</axis-button
        >
        <axis-button
          ?disabled=${!updates.connected || firmware.online.pending || firmware.online.result?.checking}
          @click=${() => firmware.online.check()}
          >Check online</axis-button
        >
      </div>
    </div>
    ${message("status", firmware.online.result?.checking && "Checking online…")}
    ${message("error", firmware.online.error || firmware.online.result?.error)}
    ${message("error", firmware.catalog?.error)}
    ${!firmware.catalog?.folder || (firmware.online.result && !firmware.online.result.folder) ? html`<p>Configure a firmware folder in Server settings to find and download images.</p>` : nothing}
    ${!firmware.showAll && firmware.parkedCount ? html`<p class="meta">${firmware.parkedCount} parked ${firmware.parkedCount === 1 ? "device is" : "devices are"} hidden until newer firmware is known. Show All devices to unpark.</p>` : nothing}
    ${message("error", failed > 0 && !firmware.showAll && `Online checks failed for ${failed} device${failed === 1 ? "" : "s"}. Show All devices for details.`)}
    ${
      firmware.groups.length
        ? firmware.groups.map((group) => renderModel(firmware, group))
        : html`<p>
            No devices need attention. Show All devices to see every registered
            device.
          </p>`
    }
    ${renderBulkBar(updates, {
      count: firmware.selected.length,
      selectAll: (include) => firmware.selectEligible(include),
      update: () => void firmware.prepare(),
    })}
  `;
}

/** Choose the firmware of each device, or confirm what was chosen. */
export function renderFirmwareUpdates(firmware: FirmwareUpdatesController) {
  return firmware.review
    ? renderReview(firmware, firmware.review)
    : renderSelection(firmware);
}
