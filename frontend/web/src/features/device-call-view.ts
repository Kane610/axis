/**
 * The Call service, by the names that Axis documents: calls, SIP and its
 * accounts, DTMF, VMS calls and audio codecs. Add a setting or a method to the
 * table here; the service view renders it, and the server checks that the
 * method exists.
 */
import { formatMoment, joinFacts } from "../format";
import {
  attributeFields,
  labelledChoices,
  methodBlocks,
  objects,
  readPath,
  texts,
  type Choice,
  type JsonObject,
  type ServiceAction,
  type ServiceBlock,
  type ServiceDefinition,
  type ServiceField,
  type ServiceList,
} from "./service-forms";

const READS = [
  "GetAudioCodecs",
  "GetCallStatus",
  "GetCallStatuses",
  "GetDTMFConfiguration",
  "GetDTMFConfigurations",
  "GetDTMFEvent",
  "GetDTMFEvents",
  "GetDTMFTrigger",
  "GetDTMFTriggers",
  "GetDefaultAudioCodecs",
  "GetSIPAccount",
  "GetSIPAccountStatus",
  "GetSIPAccountStatuses",
  "GetSIPAccounts",
  "GetSIPConfiguration",
  "GetServiceCapabilities",
  "GetSupportedAudioCodecs",
  "GetSupportedMediaEncryptionModes",
  "GetSupportedSIPAccountAttributes",
  "GetSupportedSIPConfigurationAttributes",
  "GetVMSCallConfiguration",
];

const CHANGES = [
  "Call",
  "RemoveDTMFConfiguration",
  "RemoveDTMFConfigurations",
  "RemoveDTMFEvent",
  "RemoveDTMFEvents",
  "RemoveDTMFTrigger",
  "RemoveDTMFTriggers",
  "RemoveSIPAccount",
  "RemoveSIPAccounts",
  "SetAudioCodecs",
  "SetDTMFConfiguration",
  "SetDTMFConfigurations",
  "SetDTMFEvent",
  "SetDTMFEvents",
  "SetDTMFTrigger",
  "SetDTMFTriggers",
  "SetSIPAccount",
  "SetSIPAccounts",
  "SetSIPConfiguration",
  "SetVMSCallConfiguration",
  "TerminateCall",
];

const text = (value: unknown) => (typeof value === "string" ? value : "");
const has = (name: string) => (data: JsonObject) =>
  readPath(data.capabilities, name) === true;
const onOff = (value: unknown) =>
  value === true ? "On" : value === false ? "Off" : "Not reported";

/** What to say about an empty list: a device can refuse to tell what it has. */
const without = (found: unknown, none: string) =>
  Array.isArray(found) ? none : "The device did not tell.";
const count = (found: unknown, counts: (item: JsonObject) => boolean) =>
  Array.isArray(found) ? objects(found).filter(counts).length : "Not reported";

const SAVE: Pick<ServiceBlock, "action" | "changes" | "rereads" | "done"> = {
  action: "Save",
  changes: true,
  rereads: true,
  done: () => "Settings saved.",
};

// Things that the device can have several of, each with an ID of its own.

/** What one kind of thing is called, and the fields of its form. */
type Kind = {
  /** The service's name, as in SetSIPAccount. */
  name: string;
  what: string;
  /** What the device uses for a field that is left out. */
  defaults: JsonObject;
  /** How a thing is called, by what tells it apart. */
  title: (thing: JsonObject) => string;
  sections: ServiceBlock["sections"];
};

/** The settings of a thing, or of a new one. They are written whole. */
const form = (kind: Kind, thing?: JsonObject): ServiceBlock => ({
  ...SAVE,
  id: `${kind.name}:${thing ? String(thing.Id) : ""}`,
  title: thing
    ? `Settings of ${kind.title(thing)}`
    : `Add ${/^[aeiou]/.test(kind.what) ? "an" : "a"} ${kind.what}`,
  method: `Set${kind.name}`,
  settings: {
    argument: kind.name,
    from: () => ({ ...kind.defaults, ...thing }),
    whole: true,
    adds: !thing,
  },
  sections: kind.sections,
  done: () => `The ${kind.what} is ${thing ? "saved" : "added"}.`,
});

const remove = (
  kind: Kind,
  thing: JsonObject,
  details?: string,
): ServiceAction => ({
  id: `remove:${kind.name}:${String(thing.Id)}`,
  label: "Remove",
  name: `Remove ${kind.title(thing)}`,
  variant: "danger",
  method: `Remove${kind.name}`,
  arguments: { [`${kind.name}Id`]: thing.Id },
  question: {
    question: `Remove the ${kind.what} ${kind.title(thing)}?`,
    details,
    confirm: "Confirm removal",
  },
  done: `The ${kind.what} is removed.`,
  rereads: true,
});

/** A list of one kind of thing, where each can be changed and removed. */
const things = (
  kind: Kind,
  found: unknown,
  about: (thing: JsonObject) => { facts: string; warning?: string },
  rest: Pick<ServiceList, "title" | "text">,
): ServiceList => ({
  id: kind.name,
  ...rest,
  empty: without(found, `There are no ${kind.what}s.`),
  items: objects(found).map((thing) => {
    const { facts, warning } = about(thing);
    return {
      name: kind.title(thing),
      facts,
      form: form(kind, thing),
      actions: [remove(kind, thing, warning)],
    };
  }),
  add: form(kind),
});

const EVENT: Kind = {
  name: "DTMFEvent",
  what: "event",
  defaults: {},
  title: (event) => text(event.Name) || String(event.Id),
  sections: [
    {
      fields: [
        {
          path: "Name",
          label: "Name",
          hint: "What it is about, such as Open the door",
          kind: "text",
          required: true,
        },
      ],
    },
  ],
};

const TRIGGER: Kind = {
  name: "DTMFTrigger",
  what: "trigger",
  defaults: {},
  title: (trigger) => text(trigger.DTMFSequence) || String(trigger.Id),
  sections: [
    {
      fields: [
        {
          path: "DTMFSequence",
          label: "Tones",
          hint: "0 to 9, A to D, * and #. Two triggers cannot have the same.",
          kind: "text",
          required: true,
        },
        {
          path: "DTMFEventId",
          label: "Event that they send",
          kind: "choice",
          required: true,
          choices: (data) => choices(EVENT, data.dtmf_events),
        },
      ],
    },
  ],
};

const CONFIGURATION: Kind = {
  name: "DTMFConfiguration",
  what: "configuration",
  defaults: { RFC2833: true, RFC2976: true },
  title: (configuration) =>
    text(configuration.Name) || String(configuration.Id),
  sections: [
    {
      fields: [
        { path: "Name", label: "Name", kind: "text", required: true },
        {
          path: "RFC2833",
          label: "Listen for tones in the sound",
          hint: "RTP",
          kind: "switch",
        },
        {
          path: "RFC2976",
          label: "Listen for tones in messages",
          hint: "SIP INFO",
          kind: "switch",
        },
        {
          path: "DTMFTriggerId",
          label: "Triggers that work",
          kind: "set",
          choices: (data) => choices(TRIGGER, data.dtmf_triggers),
        },
      ],
    },
  ],
};

const ACCOUNT: Kind = {
  name: "SIPAccount",
  what: "account",
  defaults: { Enabled: true },
  // Axis writes Username instead of UserId in some of its examples.
  title: (account) =>
    text(account.Name) ||
    text(account.CallerId) ||
    text(account.UserId) ||
    text(account.Username) ||
    String(account.Id),
  sections: [
    {
      fields: [
        { path: "Name", label: "Name", kind: "text" },
        {
          path: "UserId",
          label: "User ID",
          hint: "Its number or name at the server, or any name for direct calls",
          kind: "text",
          required: true,
        },
        { path: "Password", label: "Password", kind: "password" },
        {
          path: "CallerId",
          label: "Caller ID",
          hint: "What the receiver sees",
          kind: "text",
        },
        { path: "Enabled", label: "Use the account", kind: "switch" },
        {
          path: "IsDefault",
          label: "Default account",
          hint: "For calls that do not say which",
          kind: "switch",
        },
      ],
    },
    {
      title: "Server",
      text: "Without a registrar and a domain the account calls other devices directly.",
      fields: [
        { path: "Registrar", label: "Registrar", kind: "text" },
        { path: "PublicDomain", label: "Domain", kind: "text" },
        {
          path: "AuthenticationId",
          label: "Name to sign in with",
          hint: "The user ID when it is empty",
          kind: "text",
        },
        {
          path: "SecondaryRegistrar",
          label: "Backup registrar",
          kind: "text",
        },
        {
          path: "SecondaryPublicDomain",
          label: "Backup domain",
          kind: "text",
        },
        {
          path: "SIPProxies",
          label: "Proxies",
          hint: "A list of SIPProxy, in the order that calls go through them",
          kind: "json",
          holds: "list",
        },
      ],
    },
    {
      title: "Connection",
      fields: [
        {
          path: "Transport",
          label: "Set up calls with",
          kind: "choice",
          choices: () => [
            { value: "udp", label: "UDP" },
            { value: "tcp", label: "TCP" },
            { value: "tls", label: "TLS, which is encrypted" },
          ],
        },
        {
          path: "SIPSEnabled",
          label: "Use secure addresses",
          hint: "SIPS, which needs TLS",
          kind: "switch",
        },
        {
          path: "MediaEncryption",
          label: "Encrypt sound and video",
          hint: "It needs TLS",
          kind: "choice",
          choices: (data) =>
            labelledChoices(texts(data.media_encryption), {
              None: "Never",
              SRTPBestEffort: "When the receiver can",
              SRTPMandatory: "Always",
            }),
        },
        {
          path: "VerifyServerCertificate",
          label: "Check the server's certificate",
          hint: "For all accounts with TLS, as the next two",
          kind: "switch",
        },
        {
          path: "Certificate",
          label: "Certificate of the device",
          kind: "text",
        },
        {
          path: "EncryptionProtocols",
          label: "Versions of TLS",
          hint: "TLSv1, TLSv12 and TLSv13, with commas between them",
          kind: "text",
        },
        {
          path: "PrioritizeIPv6",
          label: "Use IPv6 before IPv4",
          kind: "switch",
        },
      ],
    },
    {
      title: "During calls",
      fields: [
        {
          path: "DTMFConfigurationId",
          label: "What tones do",
          kind: "choice",
          choices: (data) => [
            { value: "", label: "Nothing" },
            ...choices(CONFIGURATION, data.dtmf_configurations),
          ],
        },
        {
          path: "StreamParameters",
          label: "Video",
          hint: "Such as resolution=640x480&fps=25",
          kind: "text",
        },
        {
          path: "AllowMWI",
          label: "Let the server change the port with a message",
          hint: "MWI",
          kind: "switch",
        },
      ],
    },
    {
      title: "Attributes",
      fields: (data) =>
        attributeFields("Attribute", data.sip_account_attributes),
    },
  ],
};

/** The things of a kind to choose from, by their IDs. */
function choices(kind: Kind, found: unknown): Choice[] {
  return objects(found).map((thing) => ({
    value: String(thing.Id),
    label: kind.title(thing),
  }));
}

/** The names of the things that refer to one, or "" when none does. */
const usedBy = (
  kind: Kind,
  found: unknown,
  refers: (item: JsonObject) => boolean,
) => objects(found).filter(refers).map(kind.title).join(", ");

const ENDED = ["Idle", "Terminated", "Terminating"];
const goesOn = (call: JsonObject) => !ENDED.includes(text(call.CallState));

/**
 * The lines that stand for codecs, and the codecs that they stand for. A line is
 * the name, with the sample rate when several have the same name.
 */
function codecs(data: JsonObject) {
  const known = [
    ...objects(data.audio_codecs),
    ...objects(data.supported_audio_codecs),
    ...objects(data.default_audio_codecs),
  ];
  const line = ({ Name, SampleRate }: JsonObject) => {
    const rates = known.flatMap((codec) =>
      codec.Name === Name && codec.SampleRate !== undefined
        ? [codec.SampleRate]
        : [],
    );
    return new Set(rates).size > 1 && SampleRate !== undefined
      ? `${String(Name)}/${String(SampleRate)}`
      : String(Name);
  };
  return {
    lines: (list: unknown) => objects(list).map(line),
    codec: (text: string) =>
      known.find((codec) => line(codec) === text) ?? { Name: text },
  };
}

const streams = (name: string, label: string): ServiceField => ({
  path: name,
  label,
  hint: "0 when they do not count",
  kind: "number",
});

export const CALL_SERVICE: ServiceDefinition = {
  name: "call_service",
  title: "Call service",
  reads: READS,
  changes: CHANGES,
  overview: (data) => {
    const used = objects(data.sip_account_statuses).find(
      (status) => status.IsDefault === true,
    );
    return [
      ["SIP", onOff(readPath(data.sip_configuration, "SIPEnabled"))],
      [
        "Incoming calls",
        onOff(readPath(data.sip_configuration, "AllowIncomingCalls")),
      ],
      ["VMS calls", onOff(readPath(data.vms_call_configuration, "Enabled"))],
      ["Calls now", count(data.calls, goesOn)],
      ["Accounts", count(data.sip_accounts, () => true)],
      [
        "Default account",
        used
          ? joinFacts(text(used.SIPURI), text(used.StatusText))
          : "Not reported",
      ],
    ];
  },
  groups: [
    {
      id: "calls",
      title: "Calls",
      text: "Make and end calls, and see those that go on or ended recently",
      follow: "data",
      lists: ({ calls }) => [
        {
          id: "calls",
          title: "Now and recently",
          empty: without(calls, "There are no calls."),
          items: objects(calls).map((call) => {
            const name = text(call.RemoteURI) || String(call.CallId);
            return {
              name,
              facts: joinFacts(
                text(call.Direction),
                text(call.CallType),
                text(call.CallState),
                call.CallStateReason !== call.CallState &&
                  text(call.CallStateReason),
                formatMoment(text(call.StartTime)),
              ),
              actions: goesOn(call)
                ? [
                    {
                      id: `end:${String(call.CallId)}`,
                      label: "End call",
                      name: `End call with ${name}`,
                      method: "TerminateCall",
                      arguments: { CallId: call.CallId },
                      done: `Ended the call with ${name}.`,
                      rereads: true,
                    },
                  ]
                : [],
            };
          }),
        },
      ],
      blocks: [
        {
          id: "Call",
          title: "Make a call",
          text: "VMS_CALL calls a video management system, and works without SIP.",
          method: "Call",
          changes: true,
          rereads: true,
          action: "Call",
          sections: [
            {
              fields: [
                {
                  path: "To",
                  label: "Address",
                  hint: "Such as sip:6002@example.com, or VMS_CALL",
                  kind: "text",
                  suggestions: () => ["VMS_CALL"],
                  required: true,
                },
                {
                  path: "SIPAccountId",
                  label: "Account",
                  hint: "The default one when it is not set",
                  kind: "choice",
                  choices: (data) => choices(ACCOUNT, data.sip_accounts),
                },
              ],
            },
          ],
          done: () => "Calling.",
        },
      ],
    },
    {
      id: "sip",
      title: "SIP",
      text: "Who may call, ports, and routers in between",
      shown: has("SIP"),
      blocks: [
        {
          ...SAVE,
          id: "sip",
          method: "SetSIPConfiguration",
          settings: {
            argument: "SIPConfiguration",
            from: (data) => data.sip_configuration,
          },
          sections: [
            {
              fields: [
                { path: "SIPEnabled", label: "Use SIP", kind: "switch" },
                {
                  path: "CallingTimeout",
                  label: "Seconds before a call that nobody answers ends",
                  kind: "number",
                  min: 1,
                  max: 600,
                },
              ],
            },
            {
              title: "Incoming calls",
              fields: [
                {
                  path: "AllowIncomingCalls",
                  label: "Let others call the device",
                  kind: "switch",
                },
                {
                  path: "ApplyAccessList",
                  label: "Use the list of addresses",
                  kind: "switch",
                },
                {
                  path: "AccessListPolicy",
                  label: "Addresses in the list",
                  kind: "choice",
                  choices: () => [
                    {
                      value: "Allow",
                      label: "Are the only ones that may call",
                    },
                    { value: "Block", label: "May not call" },
                  ],
                },
                {
                  path: "AccessList",
                  label: "List of addresses",
                  hint: "One on each line",
                  kind: "names",
                },
              ],
            },
            {
              title: "Ports",
              fields: [
                port("SIPPort", "Calls that are not encrypted"),
                port("SIPTLSPort", "Encrypted calls"),
                port("RTPStartPort", "The first one for sound and video"),
              ],
            },
            {
              title: "Through a router",
              fields: [
                { path: "ICEEnabled", label: "Use ICE", kind: "switch" },
                { path: "STUNEnabled", label: "Use STUN", kind: "switch" },
                {
                  path: "STUNServers",
                  label: "STUN servers",
                  hint: "One on each line",
                  kind: "names",
                  of: "Server",
                },
                { path: "TURNEnabled", label: "Use TURN", kind: "switch" },
                {
                  path: "TURNServers",
                  label: "TURN servers",
                  hint: "A list of TURNServer",
                  kind: "json",
                  holds: "list",
                },
              ],
            },
            {
              title: "Attributes",
              fields: (data) =>
                attributeFields("Attribute", data.sip_attributes),
            },
            {
              title: "Replaced, or for future use",
              text: "Axis has replaced the first two with the list of addresses above, and says that the others are for future use.",
              fields: [
                {
                  path: "ApplyAllowedURIs",
                  label: "Let only allowed addresses call",
                  kind: "switch",
                },
                {
                  path: "AllowedURIs",
                  label: "Allowed addresses",
                  hint: "One on each line",
                  kind: "names",
                },
                {
                  path: "ApplyUserAuthentication",
                  label: "Ask callers to sign in",
                  kind: "switch",
                },
                {
                  path: "AllowedUsers",
                  label: "Allowed users",
                  hint: "A list of UserAuthentication, which Axis does not document",
                  kind: "json",
                  holds: "list",
                },
              ],
            },
          ],
          question: (sent) => {
            const now = (name: string) =>
              readPath(sent, `SIPConfiguration.${name}`) === true;
            return now("AllowIncomingCalls")
              ? {
                  question: "Let others call the device?",
                  details:
                    "Everyone who can reach its SIP ports can call it, unless the list of addresses keeps them out.",
                  confirm: "Confirm settings",
                }
              : now("SIPEnabled")
                ? {
                    question: "Turn on SIP?",
                    details:
                      "It is off from the factory, for security. The device then listens on its SIP ports.",
                    confirm: "Confirm settings",
                  }
                : null;
          },
        },
      ],
    },
    {
      id: "accounts",
      title: "SIP accounts",
      text: "Who the device calls as, and whether the server knows it",
      shown: has("SIP"),
      lists: (data) => [
        things(
          ACCOUNT,
          data.sip_accounts,
          (account) => {
            const status = objects(data.sip_account_statuses).find(
              (item) => item.SIPAccountId === account.Id,
            );
            return {
              facts: joinFacts(
                text(status?.SIPURI) || String(account.UserId ?? ""),
                text(status?.StatusText),
                account.IsDefault === true && "default",
                account.Enabled === false && "not used",
              ),
              warning:
                objects(data.sip_accounts).length === 1
                  ? "It is the last one. The device then makes one for direct calls."
                  : undefined,
            };
          },
          {
            title: "Accounts",
          },
        ),
      ],
      blocks: [],
    },
    {
      id: "dtmf",
      title: "Tones in calls",
      text: "What happens when somebody presses keys during a call (DTMF)",
      shown: has("DTMF"),
      lists: (data) => [
        things(
          EVENT,
          data.dtmf_events,
          (event) => {
            const used = usedBy(
              TRIGGER,
              data.dtmf_triggers,
              (trigger) => trigger.DTMFEventId === event.Id,
            );
            return {
              facts: joinFacts(used && `Sent by ${used}`, String(event.Id)),
              warning: used && `The trigger ${used} then has no event to send.`,
            };
          },
          {
            title: "Events",
            text: "A rule in the device, or an application, does something when the event comes, such as opening a door.",
          },
        ),
        things(
          TRIGGER,
          data.dtmf_triggers,
          (trigger) => {
            const used = usedBy(
              CONFIGURATION,
              data.dtmf_configurations,
              (item) => texts(item.DTMFTriggerId).includes(String(trigger.Id)),
            );
            const event = objects(data.dtmf_events).find(
              (item) => item.Id === trigger.DTMFEventId,
            );
            return {
              facts: joinFacts(
                `Sends ${event ? EVENT.title(event) : String(trigger.DTMFEventId)}`,
                String(trigger.Id),
              ),
              warning: used && `The configuration ${used} has it.`,
            };
          },
          {
            title: "Triggers",
            text: "The tones that send an event.",
          },
        ),
        things(
          CONFIGURATION,
          data.dtmf_configurations,
          (configuration) => {
            const used = usedBy(
              ACCOUNT,
              data.sip_accounts,
              (account) => account.DTMFConfigurationId === configuration.Id,
            );
            return {
              facts: joinFacts(
                usedBy(TRIGGER, data.dtmf_triggers, (trigger) =>
                  texts(configuration.DTMFTriggerId).includes(
                    String(trigger.Id),
                  ),
                ) || "No triggers",
                used && `used by ${used}`,
                String(configuration.Id),
              ),
              warning: used && `The account ${used} uses it.`,
            };
          },
          {
            title: "Configurations",
            text: "The triggers that work in the calls of an account. Choose one in the settings of the account.",
          },
        ),
      ],
      blocks: [],
    },
    {
      id: "vms",
      title: "VMS calls",
      text: "When a call to a video management system is active",
      blocks: [
        {
          ...SAVE,
          id: "vms",
          text: "A call is active when there are at least this many streams of one kind. Each kind that is reached makes a call of its own.",
          method: "SetVMSCallConfiguration",
          settings: {
            argument: "VMSCallConfiguration",
            from: (data) => data.vms_call_configuration,
            whole: true,
          },
          sections: [
            {
              fields: [
                { path: "Enabled", label: "Allow VMS calls", kind: "switch" },
                streams(
                  "AudioFromNetworkToDeviceStreams",
                  "Audio streams to the device",
                ),
                streams(
                  "AudioFromDeviceToNetworkStreams",
                  "Audio streams from the device",
                ),
                streams(
                  "VideoFromDeviceToNetworkStreams",
                  "Video streams from the device",
                ),
                {
                  path: "Timeout",
                  label: "Seconds before a call that nobody answers ends",
                  kind: "number",
                  min: 1,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "codecs",
      title: "Audio codecs",
      text: "What the device offers in a SIP call, in the order that it prefers",
      shown: has("AudioCodec"),
      facts: (data) => {
        const names = (list: unknown) =>
          codecs(data).lines(list).join(", ") || "Not reported";
        return [
          ["The device has", names(data.supported_audio_codecs)],
          ["From the factory", names(data.default_audio_codecs)],
        ];
      },
      blocks: [
        {
          ...SAVE,
          id: "codecs",
          method: "SetAudioCodecs",
          settings: {
            argument: "AudioCodec",
            from: (data) => ({
              lines: codecs(data).lines(data.audio_codecs),
            }),
          },
          call: (values, data) => ({
            method: "SetAudioCodecs",
            arguments: {
              AudioCodec: texts(readPath(values, "AudioCodec.lines")).map(
                codecs(data).codec,
              ),
            },
          }),
          sections: [
            {
              fields: [
                {
                  path: "lines",
                  label: "Codecs",
                  hint: "One on each line, the preferred one first",
                  kind: "names",
                  required: true,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "json",
      title: "JSON and methods",
      text: "The SIP settings, and any method, by the names that Axis documents",
      blocks: [
        {
          ...SAVE,
          id: "json",
          title: "All SIP settings",
          text: "A setting that is left out keeps its value. A password shows as [redacted], and the device keeps it when it is left like that.",
          method: "SetSIPConfiguration",
          settings: {
            argument: "SIPConfiguration",
            from: (data) => data.sip_configuration,
          },
          shown: has("SIP"),
          sections: [
            {
              fields: [
                { path: "", label: "Settings", kind: "json", holds: "object" },
              ],
            },
          ],
          question: () => ({
            question: "Write all these settings to the device?",
            details:
              "The device refuses names and values that it does not know.",
            confirm: "Confirm settings",
          }),
        },
        ...methodBlocks(READS, CHANGES),
      ],
    },
  ],
};

function port(path: string, label: string): ServiceField {
  return { path, label, kind: "number", min: 1, max: 65535 };
}
