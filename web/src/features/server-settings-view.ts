import { html, nothing } from "lit";
import { sortByName } from "../components/axis-button-list";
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
    ${settings.state.error && !settings.state.group ? html`<p role="alert">${settings.state.error}</p>` : nothing}
    ${settings.state.pending && !settings.state.settings ? html`<p role="status">Loading server settings…</p>` : nothing}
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
    <axis-card>
      ${settings.state.error ? html`<p class="error" role="alert">${settings.state.error}</p>` : nothing}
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
                        <fieldset
                          class="server-interfaces"
                          ?disabled=${settings.state.pending}
                        >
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
                                        ? [
                                            ...settings.state.selection,
                                            item.name,
                                          ]
                                        : settings.state.selection.filter(
                                            (name) => name !== item.name,
                                          ),
                                    });
                                  }}
                                />
                                <span>
                                  ${item.label}${item.label !== item.name ? ` (${item.name})` : ""}
                                  <span class="server-interface-detail">
                                    —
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
                          Files are scanned automatically; updates always
                          require confirmation.
                        </p>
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
                        ${
                          settings.state.folderBrowserOpen
                            ? html`
                                <section
                                  class="folder-browser"
                                  aria-label="Browse server folders"
                                >
                                  <h4>Browse server folders</h4>
                                  ${settings.state.folderBrowser ? html`<p>Current folder: ${settings.state.folderBrowser.path}</p>` : nothing}
                                  ${settings.state.folderBrowserPending ? html`<p role="status">Loading folders…</p>` : nothing}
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
                                  <div class="folder-list">
                                    ${sortByName(
                                      settings.state.folderBrowser
                                        ?.directories ?? [],
                                      (directory) => directory.name,
                                    ).map(
                                      (directory) => html`
                                        <axis-button
                                          type="button"
                                          ?disabled=${settings.state.folderBrowserPending}
                                          @click=${() => settings.browseFolders(directory.path)}
                                          >Open ${directory.name}</axis-button
                                        >
                                      `,
                                    )}
                                  </div>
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
                                <axis-button
                                  type="button"
                                  ?disabled=${settings.state.pending}
                                  @click=${() => settings.loadAcapCatalog(true)}
                                  >Scan ACAP folder</axis-button
                                >
                                ${settings.state.catalogError ? html`<p role="alert">${settings.state.catalogError}</p>` : nothing}
                                ${settings.state.catalog?.errors.map((error) => html`<p role="alert">${error.filename}: ${error.message}</p>`)}
                                ${
                                  settings.state.catalog
                                    ? html`<p>
                                          ${settings.state.catalog.packages.length}
                                          packages found.
                                        </p>
                                        ${settings.state.catalog.packages.map(
                                          (item) =>
                                            html`<p>
                                              ${item.friendly_name || item.name || item.filename}
                                              (${item.name || "Unknown"}),
                                              version
                                              ${item.version || "Unknown"},
                                              architecture
                                              ${item.architecture || "Unknown"},
                                              vendor
                                              ${item.vendor || "Unknown"},
                                              vendor ID
                                              ${item.vendor_id || "Unknown"},
                                              SDK ${item.sdk || "Unknown"}, size
                                              ${item.size} bytes, AXIS OS
                                              ${item.os_ranges.length ? item.os_ranges.map(([min, max]) => `${min || "?"}–${max || "?"}`).join(", ") : "Unknown"},
                                              signature
                                              ${item.signature === "present_unverified" ? "present, not verified" : item.signature === "not_detected" ? "not detected" : "unknown"}.
                                              The device must verify the
                                              signature, vendor ID, and other
                                              installation requirements.
                                            </p>`,
                                        )}`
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
                                <axis-button
                                  type="button"
                                  ?disabled=${settings.state.pending}
                                  @click=${() => settings.loadFirmwareCatalog(true)}
                                  >Scan firmware folder</axis-button
                                >
                                ${settings.state.firmwareCatalogError ? html`<p role="alert">${settings.state.firmwareCatalogError}</p>` : nothing}
                                ${settings.state.firmwareCatalog?.errors.map((error) => html`<p role="alert">${error.filename}: ${error.message}</p>`)}
                                ${
                                  settings.state.firmwareCatalog
                                    ? html`<p>
                                          ${settings.state.firmwareCatalog.images.length}
                                          images found.
                                        </p>
                                        ${settings.state.firmwareCatalog.images.map((image) => html`<p>${image.filename} — version ${image.version || "Unknown"}; metadata source: ${image.source}. Signature not verified.</p>`)} `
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
                          Clear persisted view data for all devices. This does
                          not remove saved devices, credentials, or ACAP package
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
                        ${
                          settings.state.cacheClearConfirming
                            ? html`
                                <p role="status">
                                  Clear all saved device-view data? This cannot
                                  be undone.
                                </p>
                                <div class="actions">
                                  <axis-button
                                    type="button"
                                    variant="danger"
                                    .busy=${settings.state.pending}
                                    ?disabled=${settings.state.pending}
                                    @click=${settings.clearCachedData}
                                    >Confirm clear cached data</axis-button
                                  >
                                  <axis-button
                                    type="button"
                                    ?disabled=${settings.state.pending}
                                    @click=${() => settings.update({ cacheClearConfirming: false })}
                                    >Keep cached data</axis-button
                                  >
                                </div>
                              `
                            : html`
                                <axis-button
                                  type="button"
                                  variant="danger"
                                  ?disabled=${settings.state.pending}
                                  @click=${() => {
                                    settings.update({
                                      cacheClearSucceeded: false,
                                    });
                                    settings.update({ error: "" });
                                    settings.update({
                                      cacheClearConfirming: true,
                                    });
                                  }}
                                  >Clear cached data</axis-button
                                >
                              `
                        }
                      `
                    : nothing
                }
                <div class="actions">
                  ${
                    settings.state.group !== "Saved device-view data"
                      ? html`
                          <axis-button
                            type="submit"
                            variant="brand"
                            .busy=${settings.state.pending}
                            ?disabled=${settings.state.pending || settings.state.folderBrowserOpen}
                            >Save settings</axis-button
                          >
                        `
                      : nothing
                  }
                  <axis-button
                    type="button"
                    ?disabled=${settings.state.pending}
                    @click=${settings.closeServerSettingsGroup}
                    >${settings.state.group === "Saved device-view data" ? "Done" : "Cancel"}</axis-button
                  >
                </div>
              </form>
            `
          : nothing
      }
    </axis-card>
  `;
}
