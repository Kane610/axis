/**
 * Render the Siren and light configuration API: the running tasks and their
 * settings, a start form, each function's default beam shape and health
 * check, maintenance mode, and the profiles.
 */
import { html, nothing } from "lit";
import type { Device, SirenConfigAction } from "../data/devices";
import {
  type SirenConfigFunction,
  type SirenConfigProfile,
  type SirenConfigProfileFunction,
  type SirenConfigTask,
  sirenConfiguration,
} from "./interface-siren-config";
import { confirmation } from "../components/axis-confirmation";
import { submitOnEnter } from "../components/forms";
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
      item.tasks.map((task) => ({ function: item, task })),
    );
    return html`
      <h3>Running now</h3>
      <p>As of the last read; Refresh reads it again.</p>
      ${
        tasks.length
          ? html`<ul class="group-list" role="list" aria-label="Running now">
              ${tasks.map(({ function: item, task }) => this.task(device, enabled, item, task))}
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
      <ul class="group-list" role="list" aria-label="Functions">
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
          ? html`<ul class="group-list" role="list" aria-label="Profiles">
              ${data.profiles.map((profile) => this.profile(device, enabled, profile, data.functions))}
            </ul>`
          : html`<p>No profiles are stored on the device.</p>`
      }
      ${this.profileForm(device, enabled)}
    `;
  }

  /**
   * One setting with a list of values and a Change button; Change is enabled
   * once another value is chosen. ``current`` is "" when not reported.
   */
  private setting(
    device: Device,
    enabled: boolean,
    setting: {
      key: string;
      label: string;
      target: string;
      current: string;
      options: [string, string][];
      change: (value: string) => SirenConfigAction;
      /** Offer "" as a choice with this label, such as the light's default. */
      empty?: string;
    },
  ) {
    const siren = this.interfaces.sirenConfig;
    const value = siren.value(setting.key, setting.current);
    const options: [string, string][] =
      setting.current === "" ||
      setting.options.some(([option]) => option === setting.current)
        ? setting.options
        : [[setting.current, setting.current], ...setting.options];
    return html`<div class="field-action">
      <label
        >${setting.label}
        <select
          ?disabled=${!enabled}
          @change=${(event: Event) =>
            siren.edit(
              setting.key,
              (event.currentTarget as HTMLSelectElement).value,
            )}
        >
          ${
            setting.empty !== undefined || setting.current === ""
              ? html`<option value="" ?selected=${value === ""}>
                  ${setting.empty ?? "Not reported"}
                </option>`
              : nothing
          }
          ${options.map(([option, label]) => html`<option value=${option} ?selected=${option === value}>${label}</option>`)}
        </select>
      </label>
      <axis-button
        ?disabled=${
          !enabled ||
          value === setting.current ||
          (value === "" && setting.empty === undefined)
        }
        aria-label=${`Change ${setting.label.toLowerCase()} of ${setting.target}`}
        @click=${() =>
          void siren.send(
            device.serial,
            setting.change(value),
            `Changed ${setting.label.toLowerCase()} of ${setting.target}`,
          )}
        >Change</axis-button
      >
    </div>`;
  }

  private task(
    device: Device,
    enabled: boolean,
    item: SirenConfigFunction,
    task: SirenConfigTask,
  ) {
    const name = item.name;
    const label = `${name} task ${task.id}`;
    const pattern = item.patterns.find((entry) => entry.name === task.pattern);
    const levels = pattern?.intensities ?? [];
    return html`<li class="group">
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
      ${
        levels.length
          ? this.setting(device, enabled, {
              key: `task:${name}:${task.id}:intensity`,
              label: "Intensity",
              target: label,
              current: task.intensity === null ? "" : String(task.intensity),
              options: levels.map((level) => [String(level), String(level)]),
              change: (value) => ({
                action: "change-task",
                function: name,
                task_id: task.id,
                setting: "intensity",
                value: Number(value),
              }),
            })
          : nothing
      }
      ${
        item.beamShape?.shapes.length
          ? this.setting(device, enabled, {
              key: `task:${name}:${task.id}:beam`,
              label: "Beam shape",
              target: label,
              current: task.beamShape ?? "",
              options: item.beamShape.shapes.map((shape) => [shape, shape]),
              change: (value) => ({
                action: "change-task",
                function: name,
                task_id: task.id,
                setting: "beam_shape",
                value,
              }),
            })
          : nothing
      }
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
    return html`<li class="group">
      <h4>${item.name}</h4>
      <dl>
        <dt>Kind</dt>
        <dd>${item.functionClass || "Not reported"}</dd>
        <dt>Power</dt>
        <dd>${item.limitedPower ? "Limited; fewer intensities" : "Full"}</dd>
        <dt>Patterns</dt>
        <dd>${item.patterns.length}</dd>
      </dl>
      ${
        item.beamShape?.shapes.length
          ? this.setting(device, enabled, {
              key: `beam:${item.name}`,
              label: "Default beam shape",
              target: item.name,
              current: item.beamShape.current ?? "",
              options: item.beamShape.shapes.map((shape) => [shape, shape]),
              change: (value) => ({
                action: "set-default-beam-shape",
                function: item.name,
                beam_shape: value,
              }),
            })
          : nothing
      }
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

  /** Ask inside the card before removing; otherwise show the Remove button. */
  private remove(enabled: boolean, key: string, name: string) {
    const siren = this.interfaces.sirenConfig;
    return html`<axis-button
      data-confirms=${key}
      variant="danger"
      ?disabled=${!enabled || this.interfaces.state.sirenConfigRemoving === key}
      aria-label=${`Remove ${name}`}
      @click=${() => siren.confirmRemove(key)}
      >Remove</axis-button
    >`;
  }

  /** The question under the card's actions while its removal is confirmed. */
  private removing(
    device: Device,
    enabled: boolean,
    key: string,
    name: string,
    change: SirenConfigAction,
  ) {
    const siren = this.interfaces.sirenConfig;
    if (this.interfaces.state.sirenConfigRemoving !== key) return nothing;
    return confirmation({
      id: key,
      question: `Remove ${name} from the device?`,
      confirm: "Confirm removal",
      variant: "danger",
      disabled: !enabled,
      onConfirm: () =>
        void siren.send(device.serial, change, `Removed ${name}`),
      onCancel: () => siren.confirmRemove(null),
    });
  }

  private profile(
    device: Device,
    enabled: boolean,
    profile: SirenConfigProfile,
    functions: SirenConfigFunction[],
  ) {
    const siren = this.interfaces.sirenConfig;
    const adding =
      this.interfaces.state.sirenConfigFunctionDraft.profile === profile.name;
    const unused = functions.filter(
      (item) =>
        item.patterns.length &&
        !profile.functions.some((used) => used.function === item.name),
    );
    return html`<li class="group">
      <h4>${profile.name}</h4>
      <dl>
        <dt>Description</dt>
        <dd>${profile.description || "Not reported"}</dd>
        <dt>Starts with the device</dt>
        <dd>${profile.resumeOnStartup ? "Yes" : "No"}</dd>
      </dl>
      ${
        profile.functions.length
          ? html`<ul
              class="group-list"
              role="list"
              aria-label=${`Functions in ${profile.name}`}
            >
              ${profile.functions.map((used) =>
                this.profileFunction(
                  device,
                  enabled,
                  profile.name,
                  used,
                  functions,
                ),
              )}
            </ul>`
          : html`<p>The profile uses no functions yet.</p>`
      }
      ${adding ? this.functionForm(device, enabled, profile.name, unused) : nothing}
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
        ${
          unused.length
            ? html`<axis-button
                ?disabled=${!enabled}
                ?expanded=${adding}
                aria-label=${`Add a function to ${profile.name}`}
                @click=${() => siren.openFunctionForm(adding ? "" : profile.name)}
                >Add function</axis-button
              >`
            : nothing
        }
        ${this.remove(enabled, `profile:${profile.name}`, `profile ${profile.name}`)}
      </div>
      ${this.removing(
        device,
        enabled,
        `profile:${profile.name}`,
        `profile ${profile.name}`,
        { action: "remove-profile", profile: profile.name },
      )}
    </li>`;
  }

  private profileFunction(
    device: Device,
    enabled: boolean,
    profile: string,
    used: SirenConfigProfileFunction,
    functions: SirenConfigFunction[],
  ) {
    const item = functions.find((entry) => entry.name === used.function);
    const levels =
      item?.patterns.find((entry) => entry.name === used.pattern)
        ?.intensities ?? [];
    const target = `${used.function} in ${profile}`;
    return html`<li class="group">
      <h5>${used.function}: ${used.pattern || "Not reported"}</h5>
      <dl>
        <dt>Priority</dt>
        <dd>${used.priority ?? "Pattern default"}</dd>
      </dl>
      ${
        levels.length
          ? this.setting(device, enabled, {
              key: `profile:${profile}:${used.function}:intensity`,
              label: "Intensity",
              target,
              current: used.intensity === null ? "" : String(used.intensity),
              options: levels.map((level) => [String(level), String(level)]),
              change: (value) => ({
                action: "change-profile-function",
                profile,
                function: used.function,
                setting: "intensity",
                value: Number(value),
              }),
            })
          : nothing
      }
      ${
        item?.beamShape?.shapes.length
          ? this.setting(device, enabled, {
              key: `profile:${profile}:${used.function}:beam`,
              label: "Beam shape",
              target,
              current: used.beamShape ?? "",
              empty: "The light's default",
              options: item.beamShape.shapes.map((shape) => [shape, shape]),
              change: (value) => ({
                action: "change-profile-function",
                profile,
                function: used.function,
                setting: "beam_shape_override",
                value: value || null,
              }),
            })
          : nothing
      }
      <div class="actions">
        ${this.remove(enabled, `function:${profile}:${used.function}`, `${used.function} from profile ${profile}`)}
      </div>
      ${this.removing(
        device,
        enabled,
        `function:${profile}:${used.function}`,
        `${used.function} from profile ${profile}`,
        {
          action: "remove-profile-function",
          profile,
          function: used.function,
        },
      )}
    </li>`;
  }

  private functionForm(
    device: Device,
    enabled: boolean,
    profile: string,
    functions: SirenConfigFunction[],
  ) {
    const draft = this.interfaces.state.sirenConfigFunctionDraft;
    const siren = this.interfaces.sirenConfig;
    const chosen = functions.find((item) => item.name === draft.function);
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
        siren.changeFunction(
          field,
          (event.currentTarget as HTMLSelectElement).value,
        );
    return html`<div
      class="stack"
      role="group"
      aria-label=${`Add a function to ${profile}`}
    >
      <label
        >Function
        <select ?disabled=${!enabled} @change=${select("function")}>
          ${option("", "Choose a function", draft.function)}
          ${functions.map((item) => option(item.name, item.name, draft.function))}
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
      <div class="actions">
        <axis-button
          variant="brand"
          ?disabled=${!enabled || !draft.pattern}
          @click=${() => void siren.addProfileFunction(device.serial)}
          >Add</axis-button
        >
        <axis-button @click=${() => siren.openFunctionForm("")}
          >Cancel</axis-button
        >
      </div>
    </div>`;
  }

  private profileForm(device: Device, enabled: boolean) {
    const draft = this.interfaces.state.sirenConfigProfileDraft;
    const siren = this.interfaces.sirenConfig;
    return html`<h3>Add a profile</h3>
      <div role="group" aria-label="Add a profile">
        <form
          @submit=${(event: SubmitEvent) => {
            event.preventDefault();
            void siren.addProfile(device.serial);
          }}
          @keydown=${submitOnEnter}
        >
          <label
            >Name
            <input
              .value=${draft.name}
              maxlength="50"
              ?disabled=${!enabled}
              @input=${(event: Event) =>
                siren.changeProfile(
                  "name",
                  (event.currentTarget as HTMLInputElement).value,
                )}
            />
          </label>
          <label
            >Description (optional)
            <input
              .value=${draft.description}
              maxlength="250"
              ?disabled=${!enabled}
              @input=${(event: Event) =>
                siren.changeProfile(
                  "description",
                  (event.currentTarget as HTMLInputElement).value,
                )}
            />
          </label>
          <label
            ><input
              type="checkbox"
              .checked=${draft.resumeOnStartup}
              ?disabled=${!enabled}
              @change=${(event: Event) =>
                siren.changeProfile(
                  "resumeOnStartup",
                  (event.currentTarget as HTMLInputElement).checked,
                )}
            />
            Start the profile again when the device starts</label
          >
          <p>A new profile is empty; add its functions afterwards.</p>
          <div class="actions">
            <axis-button
              type="submit"
              variant="brand"
              ?disabled=${!enabled || !draft.name.trim()}
              >Add profile</axis-button
            >
          </div>
        </form>
      </div>`;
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
      <div class="stack" role="group" aria-label="Start a pattern">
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
