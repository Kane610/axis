/**
 * Render the Siren and light configuration API: the running tasks, a start
 * form, each function's health check, maintenance mode, and the profiles.
 */
import { html, nothing } from "lit";
import type { Device } from "../data/devices";
import {
  type SirenConfigFunction,
  type SirenConfigProfile,
  type SirenConfigTask,
  sirenConfiguration,
} from "./interface-siren-config";
import type { InterfacesController } from "./interfaces";

export class DeviceSirenConfigView {
  constructor(private readonly interfaces: InterfacesController) {}

  /**
   * ``enabled`` is false while disconnected, reading, writing, or showing a
   * result that was not read in this session.
   */
  renderSirenConfiguration(device: Device, enabled: boolean, value: unknown) {
    const data = sirenConfiguration(value);
    if (!data) return html`<pre>${JSON.stringify(value, null, 2)}</pre>`;
    const siren = this.interfaces.sirenConfig;
    const tasks = data.functions.flatMap((item) =>
      item.tasks.map((task) => ({ function: item.name, task })),
    );
    return html`
      <h3>Running now</h3>
      <p>As of the last read; Refresh interface reads it again.</p>
      ${
        tasks.length
          ? html`<ul
              class="interface-item-list"
              role="list"
              aria-label="Running now"
            >
              ${tasks.map(({ function: name, task }) => this.task(device, enabled, name, task))}
            </ul>`
          : html`<p>Nothing is running.</p>`
      }
      <div class="actions">
        <axis-button
          ?disabled=${!enabled}
          @click=${() => void siren.send(device.serial, { action: "stop", stop_all: true }, "Stopped every task")}
          >Stop all</axis-button
        >
      </div>
      ${this.startForm(device, enabled, data.functions)}
      <h3>Functions</h3>
      <ul class="interface-item-list" role="list" aria-label="Functions">
        ${data.functions.map((item) => this.function(device, enabled, item))}
      </ul>
      ${
        data.maintenance.supported
          ? html`<h3>Maintenance mode</h3>
              <p>
                ${data.maintenance.running ? "Maintenance mode is on." : "Maintenance mode is off."}
              </p>
              <div class="actions">
                <axis-button
                  ?disabled=${!enabled}
                  @click=${() =>
                    void siren.send(
                      device.serial,
                      {
                        action: "maintenance",
                        running: !data.maintenance.running,
                      },
                      data.maintenance.running
                        ? "Stopped maintenance mode"
                        : "Started maintenance mode",
                    )}
                  >${data.maintenance.running ? "Stop maintenance mode" : "Start maintenance mode"}</axis-button
                >
              </div>`
          : nothing
      }
      <h3>Profiles</h3>
      ${
        data.profiles.length
          ? html`<ul
              class="interface-item-list"
              role="list"
              aria-label="Profiles"
            >
              ${data.profiles.map((profile) => this.profile(device, enabled, profile))}
            </ul>`
          : html`<p>No profiles are stored on the device.</p>`
      }
    `;
  }

  private task(
    device: Device,
    enabled: boolean,
    name: string,
    task: SirenConfigTask,
  ) {
    const label = `${name} task ${task.id}`;
    return html`<li>
      <h4>${task.pattern}</h4>
      <dl>
        <dt>Function</dt>
        <dd>${name}</dd>
        <dt>Task ID</dt>
        <dd>${task.id}</dd>
        <dt>Intensity</dt>
        <dd>${task.intensity ?? "Not reported"}</dd>
        <dt>Priority</dt>
        <dd>${task.priority ?? "Not reported"}</dd>
        <dt>Left</dt>
        <dd>${task.durationLeft ?? "Not reported"}</dd>
        <dt>Profile</dt>
        <dd>${task.profile ?? "None"}</dd>
      </dl>
      <div class="actions">
        <axis-button
          ?disabled=${!enabled}
          aria-label=${`Stop ${label}`}
          @click=${() =>
            void this.interfaces.sirenConfig.send(
              device.serial,
              { action: "stop", function: name, task_id: task.id },
              `Stopped ${label}`,
            )}
          >Stop</axis-button
        >
      </div>
    </li>`;
  }

  private function(
    device: Device,
    enabled: boolean,
    item: SirenConfigFunction,
  ) {
    const siren = this.interfaces.sirenConfig;
    return html`<li>
      <h4>${item.name}</h4>
      <dl>
        <dt>Kind</dt>
        <dd>${item.functionClass || "Not reported"}</dd>
        <dt>Power</dt>
        <dd>${item.limitedPower ? "Limited; fewer intensities" : "Full"}</dd>
        <dt>Beam shape</dt>
        <dd>${item.beamShape?.current ?? "Not reported"}</dd>
        <dt>Patterns</dt>
        <dd>${item.patterns.length}</dd>
      </dl>
      <div class="actions">
        <axis-button
          ?disabled=${!enabled}
          aria-label=${`Stop all on ${item.name}`}
          @click=${() => void siren.send(device.serial, { action: "stop", function: item.name }, `Stopped ${item.name}`)}
          >Stop</axis-button
        >
        ${
          item.healthCheck
            ? html`<axis-button
                ?disabled=${!enabled}
                aria-label=${`Run the health check of ${item.name}`}
                title="The check may sound or light up the function."
                @click=${() =>
                  void siren.send(
                    device.serial,
                    { action: "health-check", function: item.name },
                    `${item.name} health check`,
                  )}
                >Health check</axis-button
              >`
            : nothing
        }
      </div>
    </li>`;
  }

  private profile(
    device: Device,
    enabled: boolean,
    profile: SirenConfigProfile,
  ) {
    const siren = this.interfaces.sirenConfig;
    return html`<li>
      <h4>${profile.name}</h4>
      <dl>
        <dt>Description</dt>
        <dd>${profile.description || "Not reported"}</dd>
        <dt>Uses</dt>
        <dd>
          ${
            profile.functions
              .map((used) => `${used.function}: ${used.pattern}`)
              .join(", ") || "No functions"
          }
        </dd>
        <dt>Starts with the device</dt>
        <dd>${profile.resumeOnStartup ? "Yes" : "No"}</dd>
      </dl>
      <div class="actions">
        <axis-button
          ?disabled=${!enabled}
          aria-label=${`Start profile ${profile.name}`}
          @click=${() => void siren.send(device.serial, { action: "start-profile", profile: profile.name }, `Started profile ${profile.name}`)}
          >Start</axis-button
        >
        <axis-button
          ?disabled=${!enabled}
          aria-label=${`Stop profile ${profile.name}`}
          @click=${() => void siren.send(device.serial, { action: "stop", profile: profile.name }, `Stopped profile ${profile.name}`)}
          >Stop</axis-button
        >
      </div>
    </li>`;
  }

  private startForm(
    device: Device,
    enabled: boolean,
    functions: SirenConfigFunction[],
  ) {
    const playable = functions.filter((item) => item.patterns.length);
    if (!playable.length) return nothing;
    const draft = this.interfaces.state.sirenConfigDraft;
    const siren = this.interfaces.sirenConfig;
    const chosen = playable.find((item) => item.name === draft.function);
    const pattern = chosen?.patterns.find(
      (item) => item.name === draft.pattern,
    );
    const option = (value: string, label: string, selected: string) =>
      html`<option value=${value} ?selected=${value === selected}>
        ${label}
      </option>`;
    const defaultLabel = (value: number | null) =>
      value === null ? "Default" : `Default (${value})`;
    const select =
      (field: "function" | "pattern" | "intensity" | "priority") =>
      (event: Event) =>
        siren.change(field, (event.currentTarget as HTMLSelectElement).value);
    return html`
      <h3>Start a pattern</h3>
      <div class="siren-start" role="group" aria-label="Start a pattern">
        <label
          >Function
          <select ?disabled=${!enabled} @change=${select("function")}>
            ${option("", "Choose a function", draft.function)}
            ${playable.map((item) => option(item.name, item.name, draft.function))}
          </select>
        </label>
        <label
          >Pattern
          <select ?disabled=${!enabled || !chosen} @change=${select("pattern")}>
            ${option("", "Choose a pattern", draft.pattern)}
            ${(chosen?.patterns ?? []).map((item) => option(item.name, item.name, draft.pattern))}
          </select>
        </label>
        <label
          >Intensity
          <select
            ?disabled=${!enabled || !pattern?.intensities.length}
            @change=${select("intensity")}
          >
            ${option("", defaultLabel(pattern?.defaultIntensity ?? null), draft.intensity)}
            ${(pattern?.intensities ?? []).map((level) => option(String(level), String(level), draft.intensity))}
          </select>
        </label>
        <label
          >Priority
          <select
            ?disabled=${!enabled || !pattern?.priorities.length}
            @change=${select("priority")}
          >
            ${option("", defaultLabel(pattern?.defaultPriority ?? null), draft.priority)}
            ${(pattern?.priorities ?? []).map((level) => option(String(level), String(level), draft.priority))}
          </select>
        </label>
        <label
          >Duration in seconds (empty uses the default)
          <input
            type="number"
            min="1"
            step="1"
            inputmode="numeric"
            .value=${draft.duration}
            ?disabled=${!enabled}
            @input=${(event: Event) => siren.change("duration", (event.currentTarget as HTMLInputElement).value)}
          />
        </label>
        <p>
          Intensity levels are those the function offers at its current power.
        </p>
        <div class="actions">
          <axis-button
            ?disabled=${!enabled || !draft.pattern}
            @click=${() => void siren.start(device.serial)}
            >Start</axis-button
          >
        </div>
      </div>
    `;
  }
}
