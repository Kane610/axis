import { html, nothing } from "lit";
import type { OnlineFirmwareController } from "./firmware-online";

export function renderOnlineFirmware(
  online: OnlineFirmwareController,
  serial: string,
  connected: boolean,
) {
  const result = online.result?.devices[serial];
  const download = result?.download;
  const downloading =
    download?.stage === "queued" || download?.stage === "downloading";
  return html`<section aria-label="Online firmware">
    <p>
      Latest published: ${result?.version || "Not checked"}
      ${result?.version && result.comparison === "newer" ? " · Newer available online" : result?.version && result.comparison === "not_newer" ? " · No newer release" : ""}
    </p>
    ${result?.checked_at != null ? html`<p>Last checked: ${new Date(result.checked_at * 1000).toLocaleString()}${result.error ? " (stale)" : ""}</p>` : nothing}
    ${result?.error ? html`<p role="alert">${result.error}</p>` : nothing}
    ${online.error || online.result?.error ? html`<p role="alert">${online.error || online.result?.error}</p>` : nothing}
    <axis-button
      ?disabled=${!connected || online.pending || online.result?.checking}
      @click=${() => online.check(serial)}
      >Check online</axis-button
    >
    ${result?.url ? html`<a href=${result.url} target="_blank" rel="noopener noreferrer">Open release folder</a>` : nothing}
    ${
      result?.comparison === "newer" && result.version
        ? html`
            <axis-button
              ?disabled=${!connected || online.pending || !online.result?.folder || downloading}
              @click=${() => online.download(serial, result.version)}
              >${download?.stage === "failed" && download.version === result.version ? "Retry download" : "Download firmware"}</axis-button
            >
            ${!online.result?.folder ? html`<p>Choose a firmware folder in Server settings to download.</p>` : nothing}
          `
        : nothing
    }
    ${
      downloading
        ? html`<p role="status">
              ${download.stage === "queued" ? "Download queued" : "Downloading firmware"}
              ${download.version} · ${Math.floor(download.received / 1048576)}
              MB${download.total ? ` / ${Math.ceil(download.total / 1048576)} MB` : ""}
            </p>
            <progress
              aria-label="Firmware download"
              value=${download.total ? download.received : nothing}
              max=${download.total || 1}
            ></progress>`
        : nothing
    }
    ${download?.stage === "downloaded" ? html`<p role="status">Downloaded · ${download.filename}</p>` : nothing}
    ${download?.error ? html`<p role="alert">${download.error}</p>` : nothing}
    ${online.result?.checking ? html`<p role="status">Checking online…</p>` : nothing}
  </section>`;
}

const RELEASES_SHOWN = 5;

/**
 * List a device's published releases on request; an open release lists its
 * files, and its image for this model can be downloaded to the firmware folder.
 */
export function renderPublishedReleases(
  online: OnlineFirmwareController,
  serial: string,
  installed: string,
  connected: boolean,
) {
  const open = online.releasesDevice === serial;
  const listing = open ? online.releases : null;
  const result = online.result?.devices[serial];
  const download = result?.download;
  const downloading =
    download?.stage === "queued" || download?.stage === "downloading";
  const releases = listing?.releases ?? [];
  const shown = online.allReleases
    ? releases
    : releases.slice(0, RELEASES_SHOWN);
  // The model's download job, shown on the row of the release it holds.
  const imageAction = (name: string, version: string) => {
    const job = download?.version === version ? download : null;
    if (job && (job.stage === "queued" || job.stage === "downloading")) {
      const received = Math.floor(job.received / 1048576);
      const total = job.total ? Math.ceil(job.total / 1048576) : null;
      return html`<span class="release-progress">
        <progress
          aria-label="Downloading ${name}"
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
      return html`<span class="release-progress" role="status"
        >Downloaded</span
      >`;
    return html`<span class="release-progress">
      ${job?.stage === "failed" ? html`<span role="alert">${job.error || "Download failed"}</span>` : nothing}
      <axis-button
        aria-label="${job?.stage === "failed" ? "Retry" : "Download"} ${name}"
        ?disabled=${!connected || online.pending || !online.result?.folder || downloading}
        @click=${() => online.download(serial, version)}
        >${job?.stage === "failed" ? "Retry" : "Download"}</axis-button
      >
    </span>`;
  };
  const files = (version: string) => {
    const listed =
      online.releaseFiles?.version === version ? online.releaseFiles : null;
    if (!listed)
      return online.listingError
        ? nothing
        : html`<p role="status">Listing files…</p>`;
    if (listed.error) return html`<p role="alert">${listed.error}</p>`;
    return html`<ul
      class="install-versions release-files"
      aria-label="Files in ${version}"
    >
      ${listed.files.map(
        (file) =>
          html`<li>
            <span class="application-info">
              <span>${file.name}</span>
              <span class="application-meta"
                >${[
                  file.image ? "Firmware image" : "",
                  file.size === null
                    ? ""
                    : `${(file.size / 1048576).toFixed(1)} MB`,
                  file.published,
                ]
                  .filter(Boolean)
                  .join(" · ")}</span
              >
            </span>
            ${file.image ? imageAction(file.name, version) : nothing}
          </li>`,
      )}
    </ul>`;
  };
  return html`<section aria-label="Published releases">
    <axis-button
      .expanded=${open}
      ?disabled=${!connected && !open}
      @click=${() => online.toggleReleases(serial)}
      >Published releases</axis-button
    >
    ${
      open
        ? html`
            ${online.listingError ? html`<p role="alert">${online.listingError}</p>` : nothing}
            ${!listing && !online.listingError ? html`<p role="status">Listing releases…</p>` : nothing}
            ${listing?.error ? html`<p role="alert">${listing.error}</p>` : nothing}
            ${listing && !listing.error && !releases.length ? html`<p>No releases are published for ${listing.model}.</p>` : nothing}
            ${listing && !online.result?.folder ? html`<p>Choose a firmware folder in Server settings to download.</p>` : nothing}
            ${
              shown.length
                ? html`<ul
                    class="button-list"
                    role="list"
                    aria-label="Published releases for ${listing?.model}"
                  >
                    ${shown.map(
                      (release) =>
                        html`<li>
                          <axis-button
                            .expanded=${online.openRelease === release.version}
                            @click=${() => online.toggleRelease(serial, release.version)}
                          >
                            <span class="application-info">
                              <span>Version ${release.version}</span>
                              <span class="application-meta"
                                >${[
                                  release.published,
                                  release.version === releases[0]?.version
                                    ? "Latest"
                                    : "",
                                  release.version === installed
                                    ? "Installed"
                                    : "",
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}</span
                              >
                            </span>
                          </axis-button>
                          ${online.openRelease === release.version ? files(release.version) : nothing}
                        </li>`,
                    )}
                  </ul>`
                : nothing
            }
            ${
              releases.length > RELEASES_SHOWN
                ? html`<axis-button
                    .expanded=${online.allReleases}
                    @click=${() => (online.allReleases = !online.allReleases)}
                    >${online.allReleases ? "Show fewer releases" : `Show ${releases.length - RELEASES_SHOWN} more ${releases.length === RELEASES_SHOWN + 1 ? "release" : "releases"}`}</axis-button
                  >`
                : nothing
            }
          `
        : nothing
    }
  </section>`;
}
