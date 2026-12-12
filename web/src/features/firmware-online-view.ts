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
              >${download?.stage === "failed" ? "Retry download" : "Download firmware"}</axis-button
            >
            ${!online.result?.folder ? html`<p>Choose a firmware folder in Server settings to download.</p>` : nothing}
          `
        : nothing
    }
    ${
      downloading
        ? html`<p role="status">
              ${download.stage === "queued" ? "Download queued" : "Downloading firmware"}
              · ${Math.floor(download.received / 1048576)}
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
