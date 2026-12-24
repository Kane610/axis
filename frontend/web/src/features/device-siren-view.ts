/** Render what a device's sirens and lights are doing, its profiles, and a start form. */
import { html, nothing } from "lit";
import { plainOptions, selector } from "../components/selector";
import type { Device } from "../data/devices";
import {
  sirenAndLight,
  type SirenOperation,
  type SirenPattern,
} from "./interface-siren";
import type { InterfacesController } from "./interfaces";

const FUNCTION_NAMES: Record<string, string> = {
  light: "Light",
  siren: "Siren",
};

/** A function's readable name: Siren, Light, or the name the device reports. */
const functionName = (name: string) => FUNCTION_NAMES[name] ?? name;

export class DeviceSirenView {
  constructor(private readonly interfaces: InterfacesController) {}

  /**
   * ``enabled`` is false while disconnected, reading, writing, or showing a
   * result that was not read in this session.
   */
  renderSirenAndLight(device: Device, enabled: boolean, value: unknown) {
    const data = sirenAndLight(value);
    if (!data) return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
    const siren = this.interfaces.siren;
    return html`
      <h3>Running now</h3>
      <p>As of the last read; Refresh reads it again.</p>
      ${
        data.status.length
          ? html`<ul class="group-list" role="list" aria-label="Running now">
              ${data.status.map((operation) => this.operation(device, enabled, operation))}
            </ul>`
          : html`<p>Nothing is running.</p>`
      }
      <div class="actions">
        <axis-button
          ?disabled=${!enabled}
          @click=${() => void siren.stop(device.serial, { all: true }, "Stopped every siren and light")}
          >Stop all</axis-button
        >
      </div>
      ${this.startForm(device, enabled, data.patterns)}
      <h3>Profiles</h3>
      ${
        data.profiles.length
          ? html`<ul class="group-list" role="list" aria-label="Profiles">
              ${data.profiles.map(
                (profile) =>
                  html`<li class="group">
                    <h4>${profile.name}</h4>
                    <dl>
                      <dt>Description</dt>
                      <dd>${profile.description || "Not reported"}</dd>
                      <dt>Uses</dt>
                      <dd>
                        ${profile.functions.map(functionName).join(", ") || "Not reported"}
                      </dd>
                    </dl>
                    <div class="actions">
                      <axis-button
                        ?disabled=${!enabled}
                        aria-label=${`Start profile ${profile.name}`}
                        @click=${() => void siren.startProfile(device.serial, profile.name)}
                        >Start</axis-button
                      >
                      <axis-button
                        ?disabled=${!enabled}
                        aria-label=${`Stop profile ${profile.name}`}
                        @click=${() => void siren.stop(device.serial, { profile: profile.name }, `Stopped profile ${profile.name}`)}
                        >Stop</axis-button
                      >
                    </div>
                  </li>`,
              )}
            </ul>`
          : html`<p>No profiles are stored on the device.</p>`
      }
    `;
  }

  private operation(
    device: Device,
    enabled: boolean,
    operation: SirenOperation,
  ) {
    const name = `${functionName(operation.function)} ${operation.id}`;
    const target =
      operation.function === "light"
        ? { light_id: operation.id }
        : operation.function === "siren"
          ? { siren_id: operation.id }
          : null;
    return html`<li class="group">
      <h4>${operation.pattern}</h4>
      <dl>
        <dt>Function</dt>
        <dd>${functionName(operation.function)}</dd>
        <dt>Operation ID</dt>
        <dd>${operation.id}</dd>
        <dt>Intensity</dt>
        <dd>${operation.intensity ?? "Not reported"}</dd>
        <dt>Priority</dt>
        <dd>${operation.priority ?? "Not reported"}</dd>
        <dt>Seconds left</dt>
        <dd>${operation.durationLeft ?? "Not reported"}</dd>
        <dt>Profile</dt>
        <dd>${operation.profile ?? "None"}</dd>
      </dl>
      ${
        target
          ? html`<div class="actions">
              <axis-button
                ?disabled=${!enabled}
                aria-label=${`Stop ${name}`}
                @click=${() => void this.interfaces.siren.stop(device.serial, target, `Stopped ${name}`)}
                >Stop</axis-button
              >
            </div>`
          : nothing
      }
    </li>`;
  }

  private startForm(
    device: Device,
    enabled: boolean,
    patterns: SirenPattern[],
  ) {
    if (!patterns.length) return nothing;
    const state = this.interfaces.state;
    const draft = state.sirenDraft;
    const siren = this.interfaces.siren;
    const pattern = patterns.find((item) => item.name === draft.pattern);
    const levels = (values: number[] = [], normal: number | null = null) => [
      {
        value: "",
        label:
          normal === null ? "Device default" : `Device default (${normal})`,
      },
      ...plainOptions(values.map(String)),
    ];
    return html`
      <h3>Sound the siren</h3>
      <div class="stack" role="group" aria-label="Sound the siren">
        <label
          >Pattern
          ${selector({
            value: draft.pattern,
            placeholder: "Choose a pattern",
            options: plainOptions(patterns.map((item) => item.name)),
            disabled: !enabled,
            onChange: (value) => siren.change("pattern", value),
          })}
        </label>
        <label
          >Intensity
          ${selector({
            value: draft.intensity,
            options: levels(pattern?.intensities, pattern?.defaultIntensity),
            disabled: !enabled || !pattern?.intensities.length,
            onChange: (value) => siren.change("intensity", value),
          })}
        </label>
        <label
          >Priority
          ${selector({
            value: draft.priority,
            options: levels(pattern?.priorities, pattern?.defaultPriority),
            disabled: !enabled || !pattern?.priorities.length,
            onChange: (value) => siren.change("priority", value),
          })}
        </label>
        <label
          >Duration in seconds (empty sounds until stopped)
          <input
            type="number"
            min="0"
            step="1"
            inputmode="numeric"
            .value=${draft.duration}
            ?disabled=${!enabled}
            @input=${(event: Event) => siren.change("duration", (event.currentTarget as HTMLInputElement).value)}
          />
        </label>
        <p>
          A start replaces a running siren with the same priority. Intensity
          levels are those the device offers at its current power.
        </p>
        <div class="actions">
          <axis-button
            variant="brand"
            ?disabled=${!enabled || !draft.pattern}
            @click=${() => void siren.start(device.serial)}
            >Start</axis-button
          >
        </div>
      </div>
    `;
  }
}
