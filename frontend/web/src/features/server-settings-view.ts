import { html, nothing } from "lit";
import { sortByName } from "../components/axis-button-list";
import { confirmation } from "../components/axis-confirmation";
import { message } from "../components/messages";
import { joinFacts, signatureLabel } from "../format";
import type { ServerSettingsController } from "./server-settings";

export function renderServerSettingsDialog(settings: ServerSettingsController) {
  return html`
    <axis-dialog
      class="server-settings-group"
      .eventContext=${settings}
      .dialogClass=${"server-settings-group-dialog"}
      .heading=${settings.state.group ?? "Server settings"}
      .closeDisabled=${settings.state.pending}
      @axis-close=${settings.closeServerSettingsGroup}
      @axis-cancel=${settings.closeServerSettingsGroup}
      .content=${settings.state.group ? renderServerSettingsGroup(settings) : nothing}
    ></axis-dialog>
  `;
}

export function renderServerSettings(settings: ServerSettingsController) {
  return html`
    ${message("error", !settings.state.group && settings.state.error)}
    ${message("status", settings.state.loading && "Reading server settings…")}
    <axis-button-list
      .eventContext=${settings}
      .label=${"Server settings"}
      .items=${sortByName(
        [
          "Discovery network interfaces",
          "ACAP packages",
          "Firmware images",
          "Online firmware checks",
          "Saved device-view data",
        ] as const,
        (group) => group,
      ).map(
        (group) => html`
          <li>
            <axis-button
              class="server-setting-trigger"
              ?disabled=${!settings.state.settings || settings.state.pending}
              @click=${() => settings.openServerSettingsGroup(group)}
              >${group}</axis-button
            >
          </li>
        `,
      )}
    ></axis-button-list>
  `;
}

export function renderServerSettingsGroup(settings: ServerSettingsController) {
  const snapshot = settings.state.settings;
  return html`
    ${message("error", settings.state.error)}
    ${
      snapshot
        ? html`
            <form @submit=${settings.saveServerSettings}>
              ${
                settings.state.group === "Online firmware checks"
                  ? html`
                      <p>
                        Look for published firmware on the public Axis
                        repositories. Images are not downloaded or installed.
                      </p>
                      <label
                        ><input
                          type="checkbox"
                          .checked=${settings.state.firmwareDaily}
                          ?disabled=${settings.state.pending}
                          @change=${(event: Event) => settings.update({ firmwareDaily: (event.target as HTMLInputElement).checked })}
                        />Check automatically once daily</label
                      >
                    `
                  : nothing
              }
              ${
                settings.state.group === "Discovery network interfaces"
                  ? html`
                      <p>Changes apply to the next web discovery scan.</p>
                      <fieldset ?disabled=${settings.state.pending}>
                        <label>
                          <input
                            type="radio"
                            name="mode"
                            .checked=${settings.state.automatic}
                            @change=${() => settings.update({ automatic: true })}
                          />
                          Use all interfaces automatically
                        </label>
                        <label>
                          <input
                            type="radio"
                            name="mode"
                            .checked=${!settings.state.automatic}
                            @change=${() => settings.update({ automatic: false })}
                          />
                          Use selected interfaces
                        </label>
                        ${snapshot.interfaces.map(
                          (item) => html`
                            <label>
                              <input
                                type="checkbox"
                                .checked=${settings.state.selection.includes(item.name)}
                                ?disabled=${settings.state.automatic}
                                @change=${(event: Event) => {
                                  const checked = (
                                    event.target as HTMLInputElement
                                  ).checked;
                                  settings.update({
                                    selection: checked
                                      ? [...settings.state.selection, item.name]
                                      : settings.state.selection.filter(
                                          (name) => name !== item.name,
                                        ),
                                  });
                                }}
                              />
                              <span>
                                ${item.label}${item.label !== item.name ? ` (${item.name})` : ""}
                                <span class="meta">
                                  ·
                                  ${
                                    item.up === false
                                      ? "Down"
                                      : item.up === null
                                        ? "Unavailable"
                                        : item.addresses.join(", ") ||
                                          "No IPv4 address"
                                  }
                                </span>
                              </span>
                            </label>
                          `,
                        )}
                      </fieldset>
                    `
                  : nothing
              }
              ${
                settings.state.group === "ACAP packages" ||
                settings.state.group === "Firmware images"
                  ? html`
                      <h3>
                        ${settings.state.group === "ACAP packages" ? "ACAP package folder" : "Firmware image folder"}
                      </h3>
                      <p>
                        Browse or enter an absolute folder path on the server.
                        Files are scanned automatically; updates always require
                        confirmation.
                      </p>
                      <div class="field-action">
                        <label>
                          Server folder
                          <input
                            type="text"
                            .value=${settings.state.folder}
                            ?disabled=${settings.state.pending}
                            @input=${(event: Event) => {
                              settings.update({
                                folder: (
                                  event.currentTarget as HTMLInputElement
                                ).value,
                              });
                            }}
                          />
                        </label>
                        <axis-button
                          type="button"
                          ?disabled=${settings.state.pending || settings.state.folderBrowserOpen}
                          @click=${() => settings.browseFolders(settings.state.folder.trim() || null)}
                          >Browse folders</axis-button
                        >
                      </div>
                      ${
                        settings.state.folderBrowserOpen
                          ? html`
                              <section
                                class="group"
                                aria-label="Browse server folders"
                              >
                                <h4>Browse server folders</h4>
                                ${settings.state.folderBrowser ? html`<p>Current folder: ${settings.state.folderBrowser.path}</p>` : nothing}
                                ${settings.state.folderBrowserPending ? html`<p role="status">Reading folders…</p>` : nothing}
                                ${settings.state.folderBrowserError ? html`<p class="error" role="alert">${settings.state.folderBrowserError}</p>` : nothing}
                                <div class="actions">
                                  <axis-button
                                    type="button"
                                    ?disabled=${settings.state.folderBrowserPending}
                                    @click=${() => settings.browseFolders(null)}
                                    >Home</axis-button
                                  >
                                  <axis-button
                                    type="button"
                                    ?disabled=${settings.state.folderBrowserPending || !settings.state.folderBrowser?.parent}
                                    @click=${() => settings.state.folderBrowser?.parent && settings.browseFolders(settings.state.folderBrowser.parent)}
                                    >Parent folder</axis-button
                                  >
                                </div>
                                <axis-button-list
                                  .eventContext=${settings}
                                  .label=${"Folders"}
                                  .items=${sortByName(
                                    settings.state.folderBrowser?.directories ??
                                      [],
                                    (directory) => directory.name,
                                  ).map(
                                    (directory) =>
                                      html`<li>
                                        <axis-button
                                          type="button"
                                          ?disabled=${settings.state.folderBrowserPending}
                                          @click=${() => settings.browseFolders(directory.path)}
                                          >Open ${directory.name}</axis-button
                                        >
                                      </li>`,
                                  )}
                                ></axis-button-list>
                                ${settings.state.folderBrowser && !settings.state.folderBrowserPending && !settings.state.folderBrowser.directories.length ? html`<p>No subfolders.</p>` : nothing}
                                <div class="actions">
                                  <axis-button
                                    type="button"
                                    variant="brand"
                                    ?disabled=${settings.state.folderBrowserPending || !settings.state.folderBrowser}
                                    @click=${() => {
                                      if (settings.state.folderBrowser)
                                        settings.update({
                                          folder:
                                            settings.state.folderBrowser.path,
                                        });
                                      settings.closeFolderBrowser();
                                    }}
                                    >Select this folder</axis-button
                                  >
                                  <axis-button
                                    type="button"
                                    @click=${settings.closeFolderBrowser}
                                    >Cancel browsing</axis-button
                                  >
                                </div>
                              </section>
                            `
                          : nothing
                      }
                      ${
                        settings.state.group === "ACAP packages" &&
                        snapshot.acap_folder
                          ? html`
                              <p>Catalog for ${snapshot.acap_folder}</p>
                              <div class="actions">
                                <axis-button
                                  type="button"
                                  ?disabled=${settings.state.pending}
                                  @click=${() => settings.loadAcapCatalog(true)}
                                  >Scan ACAP folder</axis-button
                                >
                              </div>
                              ${settings.state.catalogError ? html`<p class="error" role="alert">${settings.state.catalogError}</p>` : nothing}
                              ${settings.state.catalog?.errors.map((error) => html`<p class="error" role="alert">${error.filename}: ${error.message}</p>`)}
                              ${
                                settings.state.catalog
                                  ? html`<p>
                                        ${settings.state.catalog.packages.length}
                                        ${settings.state.catalog.packages.length === 1 ? "package" : "packages"}
                                        found.
                                      </p>
                                      <ul
                                        class="group-list"
                                        role="list"
                                        aria-label="Packages"
                                      >
                                        ${settings.state.catalog.packages.map(
                                          (item) =>
                                            html`<li class="group row-text">
                                              <span
                                                >${item.friendly_name || item.name || item.filename}</span
                                              >
                                              <span class="meta"
                                                >${joinFacts(`Version ${item.version || "unknown"}`, item.name, item.vendor, item.vendor_id && `vendor ID ${item.vendor_id}`)}</span
                                              >
                                              <span class="meta"
                                                >${joinFacts(item.architecture, item.sdk && `SDK ${item.sdk}`, item.os_ranges.length > 0 && `AXIS OS ${item.os_ranges.map(([min, max]) => `${min || "?"}–${max || "?"}`).join(", ")}`, `${item.size} bytes`, `signature ${signatureLabel(item.signature)}`)}</span
                                              >
                                            </li>`,
                                        )}
                                      </ul>
                                      <p class="meta">
                                        The device verifies the signature,
                                        vendor ID and other requirements.
                                      </p>`
                                  : nothing
                              }
                            `
                          : nothing
                      }
                      ${
                        settings.state.group === "Firmware images" &&
                        snapshot.firmware_folder
                          ? html`
                              <p>Catalog for ${snapshot.firmware_folder}</p>
                              <p>
                                Matches and image metadata are unverified. The
                                device must validate the firmware.
                              </p>
                              <div class="actions">
                                <axis-button
                                  type="button"
                                  ?disabled=${settings.state.pending}
                                  @click=${() => settings.loadFirmwareCatalog(true)}
                                  >Scan firmware folder</axis-button
                                >
                              </div>
                              ${settings.state.firmwareCatalogError ? html`<p class="error" role="alert">${settings.state.firmwareCatalogError}</p>` : nothing}
                              ${settings.state.firmwareCatalog?.errors.map((error) => html`<p class="error" role="alert">${error.filename}: ${error.message}</p>`)}
                              ${
                                settings.state.firmwareCatalog
                                  ? html`<p>
                                        ${settings.state.firmwareCatalog.images.length}
                                        ${settings.state.firmwareCatalog.images.length === 1 ? "image" : "images"}
                                        found.
                                      </p>
                                      <ul
                                        class="group-list"
                                        role="list"
                                        aria-label="Images"
                                      >
                                        ${settings.state.firmwareCatalog.images.map(
                                          (image) =>
                                            html`<li class="group row-text">
                                              <span>${image.filename}</span>
                                              <span class="meta"
                                                >${joinFacts(`Version ${image.version || "unknown"}`, `metadata from ${image.source}`, "signature not verified")}</span
                                              >
                                            </li>`,
                                        )}
                                      </ul>`
                                  : nothing
                              }
                            `
                          : nothing
                      }
                    `
                  : nothing
              }
              ${
                settings.state.group === "Saved device-view data"
                  ? html`
                      <p>
                        Clear persisted view data for all devices. This does not
                        remove saved devices, credentials, or ACAP package
                        files. Views already open may keep their in-memory
                        content.
                      </p>
                      ${
                        settings.state.cacheClearSucceeded
                          ? html`<p role="status">
                              Saved device-view data has been cleared.
                            </p>`
                          : nothing
                      }
                      <div class="actions">
                        <axis-button
                          data-confirms="cache"
                          type="button"
                          variant="danger"
                          ?disabled=${settings.state.pending || settings.state.cacheClearConfirming}
                          @click=${() =>
                            settings.update({
                              cacheClearSucceeded: false,
                              error: "",
                              cacheClearConfirming: true,
                            })}
                          >Clear cached data</axis-button
                        >
                      </div>
                      ${
                        settings.state.cacheClearConfirming
                          ? confirmation({
                              id: "cache",
                              question: "Clear all saved device-view data?",
                              details: html`<p>This cannot be undone.</p>`,
                              confirm: "Confirm clear cached data",
                              variant: "danger",
                              busy: settings.state.pending,
                              onConfirm: () => void settings.clearCachedData(),
                              onCancel: () =>
                                settings.update({
                                  cacheClearConfirming: false,
                                }),
                            })
                          : nothing
                      }
                    `
                  : nothing
              }
              ${
                settings.state.group !== "Saved device-view data"
                  ? html`<div class="actions">
                      <axis-button
                        type="submit"
                        variant="brand"
                        .busy=${settings.state.pending}
                        ?disabled=${settings.state.pending || settings.state.folderBrowserOpen}
                        >Save settings</axis-button
                      >
                      <axis-button
                        type="button"
                        ?disabled=${settings.state.pending}
                        @click=${settings.closeServerSettingsGroup}
                        >Cancel</axis-button
                      >
                    </div>`
                  : nothing
              }
            </form>
          `
        : nothing
    }
  `;
}
