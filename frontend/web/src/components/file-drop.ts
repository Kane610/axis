/** Where one file can be dropped or chosen, the same for every upload. */
import { html } from "lit";
import "./axis-button";

export type FileDrop = {
  /** Names the area for screen readers, such as "License file drop area". */
  label: string;
  /** What to choose, or the chosen file's name. */
  title: string;
  /** The accepted type and size, such as "Drop a file here · up to 1 GiB". */
  hint: string;
  accept: string;
  disabled: boolean;
  dragging: boolean;
  selected?: boolean;
  onDragging: (dragging: boolean) => void;
  /** The dropped or chosen files. */
  onFiles: (files: FileList | null) => void;
  /** Something that is not a file was dropped, such as text. */
  onOther: () => void;
};

export function fileDrop(options: FileDrop) {
  return html`<div
    class="group split drop"
    role="region"
    aria-label=${options.label}
    ?data-dragging=${options.dragging}
    ?data-selected=${options.selected}
    @dragover=${(event: DragEvent) => {
      event.preventDefault();
      if (options.disabled || !event.dataTransfer?.types.includes("Files"))
        return;
      event.dataTransfer.dropEffect = "copy";
      options.onDragging(true);
    }}
    @dragleave=${(event: DragEvent) => {
      const area = event.currentTarget as HTMLElement;
      if (
        !(event.relatedTarget instanceof Node) ||
        !area.contains(event.relatedTarget)
      )
        options.onDragging(false);
    }}
    @drop=${(event: DragEvent) => {
      event.preventDefault();
      options.onDragging(false);
      if (options.disabled) return;
      if (event.dataTransfer?.files.length)
        options.onFiles(event.dataTransfer.files);
      else options.onOther();
    }}
  >
    <span class="row-text">
      <span>${options.title}</span>
      <span class="meta">${options.hint}</span>
    </span>
    <axis-button
      class="choose-file"
      ?disabled=${options.disabled}
      @click=${(event: Event) =>
        (event.currentTarget as HTMLElement)
          .closest(".drop")
          ?.querySelector<HTMLInputElement>("input")
          ?.click()}
      >Choose file</axis-button
    >
    <input
      type="file"
      accept=${options.accept}
      hidden
      ?disabled=${options.disabled}
      @change=${(event: Event) => {
        const input = event.currentTarget as HTMLInputElement;
        options.onFiles(input.files);
        input.value = "";
      }}
    />
  </div>`;
}
