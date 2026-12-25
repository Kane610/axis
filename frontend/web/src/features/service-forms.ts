/**
 * Describe what a device service offers as groups of forms, and turn what is
 * typed into the JSON data that a method takes. Each service has a table of
 * its groups, so a setting or a method is added in one place, by the name that
 * Axis documents. The table only holds data; the service view renders it.
 */

import type { ServiceName } from "../data/connection";

export type JsonObject = Record<string, unknown>;

export const isObject = (value: unknown): value is JsonObject =>
  !!value && typeof value === "object" && !Array.isArray(value);

/** The objects in a list, leaving out anything else. */
export const objects = (value: unknown): JsonObject[] =>
  Array.isArray(value) ? value.filter(isObject) : [];

/** The texts in a list, leaving out anything else. */
export const texts = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];

/** A value to choose, and what it is called. */
export type Choice = { value: string; label: string };

/** What the server hides instead of a password. */
export const HIDDEN = "[redacted]";

/** One setting, or one argument of a method. */
export type ServiceField = {
  /**
   * The device's names, joined with dots. A number is a place in a list, and
   * "@Name.Value" the value of the attribute with that name in a list of them.
   */
  path: string;
  label: string;
  /** What the value means, or which values make sense. */
  hint?: string;
  /** Leave it out when the device does not have what it is for. */
  shown?: (data: JsonObject) => boolean;
  /** The form is not sent without it. */
  required?: boolean;
} & (
  | { kind: "text"; suggestions?: (data: JsonObject) => string[] }
  | { kind: "number"; min?: number; max?: number }
  | { kind: "choice" | "set"; choices: (data: JsonObject) => Choice[] }
  | { kind: "json"; holds: "object" | "list" }
  /**
   * A list with one text on each line. With `of`, the device has an object for
   * each, where this is the only name.
   */
  | { kind: "names"; of?: string }
  | { kind: "switch" | "password" }
);

export type ServiceSection = {
  title?: string;
  text?: string;
  fields: ServiceField[] | ((data: JsonObject) => ServiceField[]);
  shown?: (data: JsonObject) => boolean;
};

/** What to ask before a change is sent, when it can do more than it seems to. */
export type ServiceQuestion = {
  question: string;
  /** What it leads to. */
  details?: string;
  /** The button that goes ahead, such as "Confirm card". */
  confirm: string;
};

/** A button that makes one change to a thing in a list. */
export type ServiceAction = {
  /** Tells the buttons of a group apart. */
  id: string;
  label: string;
  /** The label and what it is about, as other things have the same button. */
  name: string;
  /** "danger" for a button that removes something. */
  variant?: "danger";
  method: string;
  arguments: JsonObject;
  question?: ServiceQuestion;
  /** What to say when it worked. */
  done: string;
  /** Read the settings again afterwards. */
  rereads?: boolean;
};

/** Things that the device has or offers, each with its own buttons. */
export type ServiceList = {
  id: string;
  title: string;
  text?: string;
  items: {
    name: string;
    facts: string;
    /** Its settings, which an Edit button opens in its box. */
    form?: ServiceBlock;
    actions: ServiceAction[];
  }[];
  /** What to say when there are none. */
  empty: string;
  /** The settings of a new one, which a button under the list opens. */
  add?: ServiceBlock;
};

/** What the device tells, by a readable name. */
export type ServiceFacts = [name: string, value: string | number][];

export type ServiceCall = { method: string; arguments: JsonObject };

/** One form: settings to save, or a method to call. */
export type ServiceBlock = {
  id: string;
  title?: string;
  text?: string;
  /** Leave it out when the device does not have what it is for. */
  shown?: (data: JsonObject) => boolean;
  /** The method that the values of the form are the arguments of. */
  method: string;
  /** The call to make instead, when the values decide more than its arguments. */
  call?: (values: JsonObject, data: JsonObject) => ServiceCall;
  sections: ServiceSection[];
  /**
   * The settings that the fields start from. Only what is changed is sent, or
   * all of them with the changes in them when the method takes them whole.
   */
  settings?: {
    argument: string;
    from: (data: JsonObject) => unknown;
    whole?: boolean;
    /** It can be sent when nothing is changed, as it does something else than save. */
    unchanged?: boolean;
    /** They are for something new, so what is not typed is not set. */
    adds?: boolean;
  };
  /** The button. */
  action: string;
  /** A method that changes the device, or makes it do something. */
  changes: boolean;
  question?: (sent: JsonObject, data: JsonObject) => ServiceQuestion | null;
  /** What to say when a change worked. */
  done?: (reply: unknown) => string;
  /**
   * Read the settings again afterwards. A form with settings is then done, and
   * closes: its group, or only the form when it belongs to a list.
   */
  rereads?: boolean;
  /** The part of an answer to show. */
  reply?: (reply: unknown) => unknown;
  /** What an answer offers, and the button that was pressed last among them. */
  offers?: (reply: unknown, chosen: string) => ServiceList;
};

export type ServiceGroup = {
  id: string;
  title: string;
  /** What is in the group, for its row in the list. */
  text: string;
  shown?: (data: JsonObject) => boolean;
  /** What the device has now, above the forms. */
  facts?: (data: JsonObject) => ServiceFacts;
  lists?: (data: JsonObject) => ServiceList[];
  blocks: ServiceBlock[];
  /**
   * Follow the service while the group is open. What happens is either shown as a
   * log, or it is new data that takes the place of what was read.
   */
  follow?: "log" | "data";
};

export type ServiceDefinition = {
  /** The name of the interface, which the server also uses for the service. */
  name: ServiceName;
  /** Every method that only reads, and every one that changes something. */
  reads: readonly string[];
  changes: readonly string[];
  /** What Axis calls the service. */
  title: string;
  overview: (data: JsonObject) => ServiceFacts;
  groups: ServiceGroup[];
  /** The limits that the device tells, by the last name of a field's path. */
  limits?: (data: JsonObject) => Record<string, { min?: number; max?: number }>;
};

/** What was typed in a form, by the path of its fields. */
export type Draft = Record<string, string>;

function step(value: unknown, name: string): unknown {
  if (Array.isArray(value))
    return name.startsWith("@")
      ? objects(value).find((item) => item.Name === name.slice(1))
      : value[Number(name)];
  return isObject(value) ? value[name] : undefined;
}

/** The names in a path. The name of an attribute can hold dots of its own. */
const names = (path: string): string[] =>
  path.match(/@.+(?=\.Value$)|[^.]+/g) ?? [];

/** The value at a path, or undefined. An empty path is everything. */
export const readPath = (source: unknown, path: string): unknown =>
  names(path).reduce(step, source);

/**
 * A copy of `target` with a value in its place. A list is sent whole, so it
 * starts as what `source`, the device's settings, has.
 */
export function withPath(
  target: unknown,
  source: unknown,
  path: string,
  value: unknown,
): unknown {
  const place = (
    target: unknown,
    source: unknown,
    [name, ...rest]: string[],
  ): unknown => {
    if (name === undefined) return value;
    if (/^(@|\d+$)/.test(name)) {
      const list = Array.isArray(target)
        ? [...target]
        : Array.isArray(source)
          ? [...source]
          : [];
      const attribute = name.startsWith("@") ? name.slice(1) : null;
      const found =
        attribute === null
          ? Number(name)
          : list.findIndex((item) => isObject(item) && item.Name === attribute);
      const at = found < 0 ? list.length : found;
      const item =
        list[at] ?? (attribute === null ? undefined : { Name: attribute });
      list[at] = place(item, item, rest);
      return list;
    }
    const object = isObject(target) ? target : {};
    return {
      ...object,
      [name]: place(object[name], step(source, name), rest),
    };
  };
  return place(target, source, names(path));
}

/** A setting as it is typed; "" when the device does not report it. */
export function fieldText(field: ServiceField, source: unknown): string {
  const value = readPath(source, field.path);
  if (value === undefined || value === null || field.kind === "password")
    return "";
  if (field.kind === "json") return JSON.stringify(value, null, 2);
  if (field.kind === "names" && field.of !== undefined) {
    const name = field.of;
    return texts(objects(value).map((item) => item[name])).join("\n");
  }
  if (field.kind === "set" || field.kind === "names")
    return texts(value).join("\n");
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** The value of what was typed, or an error that says what is wrong with it. */
export function fieldValue(
  field: ServiceField,
  text: string,
  limits: { min?: number; max?: number } = {},
): unknown {
  switch (field.kind) {
    case "number": {
      const { min, max } = { min: field.min, max: field.max, ...limits };
      const value = Number(text);
      if (!text.trim() || !Number.isInteger(value))
        throw new Error(`${field.label} has to be a whole number.`);
      if (
        (min !== undefined && value < min) ||
        (max !== undefined && value > max)
      )
        throw new Error(
          min !== undefined && max !== undefined
            ? `${field.label} has to be from ${min} to ${max}.`
            : min !== undefined
              ? `${field.label} has to be at least ${min}.`
              : `${field.label} has to be at most ${max}.`,
        );
      return value;
    }
    case "switch":
      return text === "true";
    case "set":
      return lines(text);
    case "names": {
      const { of } = field;
      return of === undefined
        ? lines(text)
        : lines(text).map((line) => ({ [of]: line }));
    }
    case "json": {
      let value: unknown;
      try {
        value = JSON.parse(text);
      } catch {
        throw new Error(`${field.label} is not valid JSON.`);
      }
      if (field.holds === "list" ? !Array.isArray(value) : !isObject(value))
        throw new Error(`${field.label} has to be a JSON ${field.holds}.`);
      return value;
    }
    default:
      return text;
  }
}

/** The fields of a form that the device has something for. */
export function shownFields(
  block: ServiceBlock,
  data: JsonObject,
): ServiceField[] {
  return block.sections
    .filter((section) => section.shown?.(data) ?? true)
    .flatMap((section) => sectionFields(section, data));
}

export const sectionFields = (
  section: ServiceSection,
  data: JsonObject,
): ServiceField[] =>
  (typeof section.fields === "function"
    ? section.fields(data)
    : section.fields
  ).filter((field) => field.shown?.(data) ?? true);

/** The fields that differ from what the device has. */
export function changedFields(
  block: ServiceBlock,
  data: JsonObject,
  draft: Draft,
): ServiceField[] {
  const source = block.settings?.from(data);
  return shownFields(block, data).filter((field) => {
    const text = draft[field.path];
    if (text === undefined) return false;
    return field.kind === "password"
      ? text !== ""
      : text !== fieldText(field, source);
  });
}

/**
 * The arguments of a call for what was typed. Throws an error that names the
 * field when something is missing or cannot be right.
 */
export function callArguments(
  definition: ServiceDefinition,
  block: ServiceBlock,
  data: JsonObject,
  draft: Draft,
): JsonObject {
  const limits = definition.limits?.(data) ?? {};
  const value = (field: ServiceField, text: string) =>
    fieldValue(field, text, limits[names(field.path).at(-1) ?? ""]);
  const { settings } = block;
  if (settings) {
    const source = settings.from(data);
    // What the device does not report stays as it is, unless it is for a new thing.
    for (const field of shownFields(block, data))
      if (
        field.required &&
        (settings.adds || draft[field.path] !== undefined) &&
        !(draft[field.path] ?? fieldText(field, source)).trim()
      )
        throw new Error(`${field.label} is needed.`);
    const start: unknown = settings.whole ? structuredClone(source) : {};
    const changed = changedFields(block, data, draft).reduce(
      (target, field) =>
        withPath(target, source, field.path, value(field, draft[field.path])),
      start,
    );
    return { [settings.argument]: changed };
  }
  let sent: unknown = {};
  for (const field of shownFields(block, data)) {
    const text = draft[field.path] ?? "";
    if (!text.trim() || (field.kind === "switch" && text !== "true")) {
      if (field.required) throw new Error(`${field.label} is needed.`);
      continue;
    }
    sent = withPath(sent, undefined, field.path, value(field, text));
  }
  return sent as JsonObject;
}

/**
 * Forms that call any method with JSON data, as Axis documents it. They reach
 * methods and arguments that no other form has.
 */
export function methodBlocks(
  reads: readonly string[],
  changes: readonly string[],
): ServiceBlock[] {
  const block = (
    id: string,
    methods: readonly string[],
    rest: Pick<
      ServiceBlock,
      "title" | "action" | "changes" | "question" | "rereads"
    >,
  ): ServiceBlock => ({
    id,
    ...rest,
    method: "",
    call: (values) => ({
      method: String(values.method),
      arguments: (values.arguments ?? {}) as JsonObject,
    }),
    sections: [
      {
        fields: [
          {
            path: "method",
            label: "Method",
            kind: "choice",
            choices: () => plainChoices(methods),
            required: true,
          },
          {
            path: "arguments",
            label: "Arguments",
            hint: "A JSON object, or empty",
            kind: "json",
            holds: "object",
          },
        ],
      },
    ],
    reply: (reply) => reply,
  });
  return [
    block("read-method", reads, {
      title: "Read with any method",
      action: "Read",
      changes: false,
    }),
    block("change-method", changes, {
      title: "Change with any method",
      action: "Send",
      changes: true,
      // Any method can change what the other groups show.
      rereads: true,
      question: (sent) => ({
        question: `Send ${String(sent.method)} to the device?`,
        details: "The device does what the method is for.",
        confirm: "Confirm method",
      }),
    }),
  ];
}

/** The limits that a service lists as Name, Min and Max. */
export const validatorLimits = (value: unknown) =>
  Object.fromEntries(
    objects(value)
      .filter((item) => typeof item.Name === "string")
      .map((item) => [
        item.Name as string,
        {
          ...(typeof item.Min === "number" ? { min: item.Min } : {}),
          ...(typeof item.Max === "number" ? { max: item.Max } : {}),
        },
      ]),
  );

/** Choices that are named by their value. */
export const plainChoices = (values: readonly string[]): Choice[] =>
  labelledChoices(values, {});

/** Choices with readable names, where they are known. */
export const labelledChoices = (
  values: readonly string[],
  labels: Record<string, string>,
): Choice[] =>
  values.map((value) => ({ value, label: labels[value] ?? value }));

/**
 * A field for each attribute that a device supports. Their values are text,
 * whatever type the device says that they have.
 */
export function attributeFields(path: string, info: unknown): ServiceField[] {
  return objects(info).flatMap((item): ServiceField[] => {
    if (typeof item.Name !== "string") return [];
    const field = {
      path: `${path}.@${item.Name}.Value`,
      label: item.Name,
      ...(item.Default ? { hint: `${String(item.Default)} if not set` } : {}),
    };
    return [
      item.Type === "bool"
        ? {
            ...field,
            kind: "choice",
            choices: () => [
              { value: "true", label: "On" },
              { value: "false", label: "Off" },
            ],
          }
        : { ...field, kind: "text" },
    ];
  });
}
