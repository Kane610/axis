import { html, nothing } from "lit";
import type { PublishedRelease } from "../data/devices";
import type { OnlineFirmwareController } from "./firmware-online";
import { newerFirst, releaseTrack } from "./firmware-versions";

/**
 * A device's online status: the latest published release on one line, then
 * Check online, Published releases and, when it is newer, its download.
 */
export function renderOnlineFirmware(
  online: OnlineFirmwareController,
  serial: string,
  model: string,
  installed: string,
  connected: boolean,
) {
  const result = online.result?.devices[serial];
  const newer = result?.comparison === "newer" && result.version !== "";
  return html`<section class="firmware-online" aria-label="Online firmware">
    <p class="application-meta">
      Latest published:
      ${result?.version || "Not checked"}${newer ? " · Newer available online" : result?.version && result.comparison === "not_newer" ? " · No newer release" : ""}
    </p>
    <div class="firmware-online-line">
      <axis-button
        ?disabled=${!connected || online.pending || online.result?.checking}
        @click=${() => online.check(serial)}
        >Check online</axis-button
      >
      ${releasesButton(online, serial, model, [installed], connected)}
      ${newer ? downloadAction(online, serial, result.version, connected) : nothing}
    </div>
    ${result?.error ? html`<p role="alert">${result.error}${result.checked_at != null ? ` Last checked ${new Date(result.checked_at * 1000).toLocaleString()}.` : ""}</p>` : nothing}
    ${online.error || online.result?.error ? html`<p role="alert">${online.error || online.result?.error}</p>` : nothing}
    ${newer && online.result && !online.result.folder ? html`<p>Choose a firmware folder in Server settings to download.</p>` : nothing}
    ${online.result?.checking ? html`<p role="status">Checking online…</p>` : nothing}
  </section>`;
}

/**
 * The control that downloads one release of a device's model into the
 * firmware folder: a Download button, the model's download progress when it
 * holds this release, or Downloaded once it is in the folder.
 */
export function downloadAction(
  online: OnlineFirmwareController,
  serial: string,
  version: string,
  connected: boolean,
) {
  const download = online.result?.devices[serial]?.download;
  const downloading =
    download?.stage === "queued" || download?.stage === "downloading";
  const job = download?.version === version ? download : null;
  if (job && (job.stage === "queued" || job.stage === "downloading")) {
    const received = Math.floor(job.received / 1048576);
    const total = job.total ? Math.ceil(job.total / 1048576) : null;
    return html`<span class="release-progress">
      <progress
        aria-label="Downloading ${version}"
        value=${job.stage === "downloading" && job.total ? job.received : nothing}
        max=${job.total || 1}
      ></progress>
      <span role="status"
        >${
          job.stage === "queued"
            ? "Queued"
            : total
              ? `${received} / ${total} MB · ${Math.floor((job.received / (job.total as number)) * 100)}%`
              : `${received} MB`
        }</span
      >
    </span>`;
  }
  if (job?.stage === "downloaded")
    return html`<span class="release-progress" role="status">Downloaded</span>`;
  return html`<span class="release-progress">
    ${job?.stage === "failed" ? html`<span role="alert">${job.error || "Download failed"}</span>` : nothing}
    <axis-button
      aria-label="${job?.stage === "failed" ? "Retry" : "Download"} ${version}"
      ?disabled=${!connected || online.pending || !online.result?.folder || downloading}
      @click=${() => online.download(serial, version)}
      >${job?.stage === "failed" ? "Retry" : "Download"}</axis-button
    >
  </span>`;
}

/** The button that opens a model's published releases in their own dialog. */
export function releasesButton(
  online: OnlineFirmwareController,
  serial: string,
  model: string,
  installed: string[],
  connected: boolean,
) {
  return html`<axis-button
    class="published-releases-trigger"
    ?disabled=${!connected}
    @click=${(event: Event) =>
      online.openReleases(
        serial,
        model,
        installed,
        event.currentTarget as HTMLElement,
      )}
    >Published releases</axis-button
  >`;
}

/**
 * A model's published releases, grouped by release track (major.minor) with
 * the newest track first. Each track shows its latest release and expands to
 * its older ones; a track hiding an installed version starts expanded. The
 * installed version is marked green when it is the latest release and orange
 * when a newer one is published. Each release has one Download button.
 */
export function renderPublishedReleasesDialog(
  online: OnlineFirmwareController,
  host: HTMLElement,
) {
  const serial = online.releasesDevice;
  const listing = serial ? online.releases : null;
  const connected = online.isConnected;
  const releases = [...(listing?.releases ?? [])].sort((a, b) =>
    newerFirst(a.version, b.version),
  );
  const installed = new Set(online.releasesInstalled);
  const latest = releases[0]?.version;
  const tracks = new Map<string, PublishedRelease[]>();
  for (const release of releases) {
    const track = releaseTrack(release.version);
    tracks.set(track, [...(tracks.get(track) ?? []), release]);
  }
  const row = (release: PublishedRelease, toggle: unknown = nothing) =>
    html`<div
      class="release-row"
      data-installed=${installed.has(release.version) ? (release.version === latest ? "latest" : "behind") : nothing}
    >
      <span class="application-info">
        <span
          >${release.version}
          ${
            installed.has(release.version)
              ? html`<span
                  class="firmware-badge"
                  data-kind=${release.version === latest ? "success" : "warning"}
                  >Installed</span
                >`
              : nothing
          }</span
        >
        <span class="application-meta"
          >${release.published}${release.version === latest ? " · Latest" : ""}</span
        >
      </span>
      ${toggle}
      ${serial ? downloadAction(online, serial, release.version, connected) : nothing}
    </div>`;
  return html`<axis-dialog
    class="published-releases"
    .eventContext=${host}
    .dialogClass=${"published-releases-dialog"}
    .heading=${`Published releases for ${listing?.model || online.releasesModel || "this model"}`}
    @axis-close=${online.closeReleases}
    @axis-cancel=${online.closeReleases}
    .content=${
      serial
        ? html`
            ${online.listingError ? html`<p role="alert">${online.listingError}</p>` : nothing}
            ${!listing && !online.listingError ? html`<p role="status">Listing releases…</p>` : nothing}
            ${listing?.error ? html`<p role="alert">${listing.error}</p>` : nothing}
            ${listing && !listing.error && !releases.length ? html`<p>No releases are published for ${listing.model}.</p>` : nothing}
            ${listing && !online.result?.folder ? html`<p>Choose a firmware folder in Server settings to download.</p>` : nothing}
            ${
              listing?.url
                ? html`<p class="application-meta">
                    The latest release of each track is shown first. Source:
                    <a
                      href=${listing.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      >Release folder</a
                    >
                  </p>`
                : nothing
            }
            ${
              tracks.size
                ? html`<ul class="release-list" aria-label="Release tracks">
                    ${[...tracks].map(([track, [first, ...older]]) => {
                      const hidesInstalled = older.some((release) =>
                        installed.has(release.version),
                      );
                      const expanded =
                        hidesInstalled !== online.toggledTracks.has(track);
                      const toggle = older.length
                        ? html`<axis-button
                            class="release-toggle"
                            .expanded=${expanded}
                            aria-label="${expanded ? "Hide" : "Show"} ${older.length} older ${track} ${older.length === 1 ? "release" : "releases"}"
                            @click=${() => online.toggleTrack(track)}
                            ><span aria-hidden="true"
                              >${expanded ? "▾" : "▸"}</span
                            >
                            ${older.length} older</axis-button
                          >`
                        : nothing;
                      return html`<li class="release-track">
                        ${row(first, toggle)}
                        ${
                          expanded
                            ? html`<ul
                                class="release-older"
                                aria-label="Older ${track} releases"
                              >
                                ${older.map((release) => html`<li>${row(release)}</li>`)}
                              </ul>`
                            : nothing
                        }
                      </li>`;
                    })}
                  </ul>`
                : nothing
            }
          `
        : nothing
    }
  ></axis-dialog>`;
}
