/**
 * Renders Probe an API: a form that sends one read to a VAPIX JSON API on the
 * selected device and shows the device's reply as it is.
 */
import { html, nothing } from "lit";
import type { Device } from "../data/devices";
import type { ApiProbeController } from "./api-probe";

export function renderApiProbeDialog(
  probe: ApiProbeController,
  device: Device,
  connected: boolean,
  eventContext: HTMLElement,
) {
  const input =
    (field: "path" | "method" | "apiVersion" | "params") => (event: Event) => {
      probe[field] = (
        event.currentTarget as HTMLInputElement | HTMLTextAreaElement
      ).value;
    };
  return html`
    <axis-dialog
      class="api-probe"
      .eventContext=${eventContext}
      .dialogClass=${"api-probe-dialog"}
      .heading=${"Probe an API"}
      .autofocusClose=${true}
      @axis-close=${probe.close}
      @axis-cancel=${(event: CustomEvent<Event>) => probe.close(event.detail)}
      .content=${html`
        <p>
          Send one read to a VAPIX JSON API on this device with its saved login,
          and see the reply as the device sends it. Only methods whose names
          start with get are sent, so a probe never changes the device.
        </p>
        <form
          @submit=${(event: SubmitEvent) => {
            event.preventDefault();
            if (!probe.pending) void probe.send(device.serial);
          }}
          @keydown=${(event: KeyboardEvent) => {
            // A custom-element submit button does not submit on Enter.
            if (
              event.key !== "Enter" ||
              event.isComposing ||
              !(event.target instanceof HTMLInputElement)
            )
              return;
            event.preventDefault();
            if (connected && event.currentTarget instanceof HTMLFormElement)
              event.currentTarget.requestSubmit();
          }}
        >
          <fieldset ?disabled=${!connected}>
            <label
              >Path
              <input
                name="path"
                required
                placeholder="/axis-cgi/example.cgi"
                autocomplete="off"
                spellcheck="false"
                .value=${probe.path}
                @input=${input("path")}
            /></label>
            <label
              >Method
              <input
                name="method"
                required
                autocomplete="off"
                spellcheck="false"
                .value=${probe.method}
                @input=${input("method")}
            /></label>
            <label
              >API version
              <input
                name="api-version"
                required
                autocomplete="off"
                .value=${probe.apiVersion}
                @input=${input("apiVersion")}
            /></label>
            <label
              >Parameters (optional JSON object)
              <textarea
                name="params"
                rows="3"
                spellcheck="false"
                placeholder="{}"
                .value=${probe.params}
                @input=${input("params")}
              ></textarea>
            </label>
            <div class="actions">
              <axis-button
                type="submit"
                variant="brand"
                .busy=${probe.pending}
                ?disabled=${!connected || probe.pending}
                >Send read</axis-button
              >
            </div>
          </fieldset>
        </form>
        ${probe.pending ? html`<p role="status">Waiting for the device…</p>` : nothing}
        ${probe.error ? html`<p class="error" role="alert">${probe.error}</p>` : nothing}
        ${
          probe.reply
            ? html`<h3>Reply</h3>
                <pre>${JSON.stringify(probe.reply.value, null, 2)}</pre>`
            : nothing
        }
      `}
    ></axis-dialog>
  `;
}
