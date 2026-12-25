/**
 * The Intercom service, by the names that Axis documents: its settings and all
 * its methods, in groups. Add a setting or a method to the table here; the
 * service view renders it, and the server checks that the method exists.
 */
import { joinFacts } from "../format";
import {
  attributeFields,
  labelledChoices,
  methodBlocks,
  objects,
  plainChoices,
  readPath,
  texts,
  validatorLimits,
  type Choice,
  type JsonObject,
  type ServiceBlock,
  type ServiceDefinition,
  type ServiceField,
} from "./service-forms";

const configuration = (data: JsonObject) => data.configuration;
const SETTINGS: Pick<
  ServiceBlock,
  "method" | "settings" | "action" | "changes" | "rereads" | "done"
> = {
  method: "UpdateConfiguration",
  settings: { argument: "Configuration", from: configuration },
  action: "Save",
  changes: true,
  rereads: true,
  done: () => "Settings saved.",
};

/** The values that the device says it supports, or the documented ones. */
const supported =
  (name: string, documented: readonly string[] = []) =>
  (data: JsonObject): string[] => {
    const listed = texts(readPath(data.capabilities, name));
    return listed.length ? listed : [...documented];
  };

const supportedChoices =
  (name: string, documented: readonly string[] = []) =>
  (data: JsonObject): Choice[] =>
    plainChoices(supported(name, documented)(data));

/** The supported values with readable names, where they are known. */
const namedChoices =
  (name: string, labels: Record<string, string>) =>
  (data: JsonObject): Choice[] =>
    labelledChoices(supported(name, Object.keys(labels))(data), labels);

const has = (name: string) => (data: JsonObject) =>
  readPath(data.capabilities, name) === true;

const uses = (protocol: string) => (data: JsonObject) => {
  const protocols = supported("AccesscontrolIntegrationProtocols")(data);
  return !protocols.length || protocols.includes(protocol);
};

const CARD = "CardReaderConfiguration";
const WIEGAND = `${CARD}.WiegandConfiguration`;
const FORMAT = `${CARD}.OutputFormat`;
const ACCESS = `${CARD}.IPAccessConfiguration`;

const pin = (name: string, label: string): ServiceField => ({
  path: `${WIEGAND}.${name}`,
  label,
  kind: "choice",
  choices: supportedChoices("SupportedIOPins", ["I1", "I2", "I3", "I4"]),
});

const color = (name: string, label: string): ServiceField => ({
  path: `${WIEGAND}.${name}`,
  label,
  kind: "text",
  suggestions: supported("SupportedColorNames"),
});

const parity = (name: string, label: string): ServiceField => ({
  path: `${FORMAT}.Custom.${name}`,
  label,
  kind: "choice",
  choices: supportedChoices("SupportedParityType", [
    "None",
    "Even",
    "Odd",
    "Fix0",
    "Fix1",
  ]),
});

const FEEDBACKS = [
  "AccessDenied",
  "AccessGranted",
  "AccessGrantedAndRequire",
  "Alarm",
  "AuthenticationFailed",
  "Custom",
  "DoorLocked",
  "DoorOpenTooLong",
  "DoorPreAlarmWarning",
  "DoorUnlocked",
  "EarlyRFID",
  "Fault",
  "Idle",
  "InvalidCredential",
  "LowlevelControl",
  "Ok",
  "Other",
  "PINPadCancel",
  "PINPadRequest",
  "Processing",
  "Progress",
  "RequireCard",
  "RequireInteraction",
  "RequirePIN",
  "Warning",
];

/** Which types of cards there are, with their readable names. */
const cardTypes = (data: JsonObject): Choice[] =>
  objects(readPath(data.capabilities, "SupportedCards")).flatMap((card) =>
    typeof card.Name === "string"
      ? [
          {
            value: card.Name,
            label: [
              typeof card.DisplayName === "string"
                ? card.DisplayName
                : card.Name,
              card.Category === "LowFrequency"
                ? "125 kHz"
                : card.Category === "HighFrequency"
                  ? "13.56 MHz"
                  : "",
            ]
              .filter(Boolean)
              .join(" · "),
          },
        ]
      : [],
  );

const timestamp: ServiceField = {
  path: "timestamp",
  label: "Time of the event",
  hint: "As the event says it, to get exactly what the event is about",
  kind: "text",
};

const registered = (reply: unknown) =>
  `Registered for ${String(readPath(reply, "Timeout"))} seconds. Keep it alive before then.`;

const yes = (value: unknown) =>
  value === true ? "Yes" : value === false ? "No" : "Not reported";
const count = (value: unknown) =>
  typeof value === "number" ? value : "Not reported";

const READS = [
  "GetCardData",
  "GetCardReaderConfiguration",
  "GetConfiguration",
  "GetCurrentReaders",
  "GetDefaultTagTypes",
  "GetLastKeySequence",
  "GetLastTag",
  "GetServerReport",
  "GetServiceCapabilities",
  "GetSupportedTagTypes",
  "GetTag",
];

const CHANGES = [
  "InjectKeySequence",
  "InjectTag",
  "KeepAliveReader",
  "ProbeIPAccessConfiguration",
  "RegisterReader",
  "SetConfiguration",
  "SetUiFeedback",
  "UnregisterReader",
  "UpdateConfiguration",
  "UpdateIPAccessConfiguration",
];

export const INTERCOM: ServiceDefinition = {
  name: "intercom",
  title: "Intercom service",
  reads: READS,
  changes: CHANGES,
  limits: (data) =>
    validatorLimits(readPath(data.capabilities, "IntegerValidators")),
  overview: ({ capabilities, report }) => [
    ["Call button", yes(readPath(capabilities, "CallButton"))],
    [
      "The button calls a VMS",
      yes(readPath(report, "CallButtonInformation.VMSCallEnabled")),
    ],
    [
      "Contacts that the button calls",
      count(readPath(report, "CallButtonInformation.NumberOfRecipients")),
    ],
    [
      "Contacts",
      count(readPath(report, "ContactsInformation.NumberOfContacts")),
    ],
    [
      "Organizations",
      count(readPath(report, "ContactsInformation.NumberOfOrganizations")),
    ],
    ["Keypad for PIN codes", yes(readPath(capabilities, "PinKeypad"))],
    ["Keypad for calls", yes(readPath(capabilities, "CallKeypad"))],
    ["Card reader", yes(readPath(capabilities, "Reader"))],
  ],
  groups: [
    {
      id: "activity",
      title: "Activity",
      text: "Events, and calls that others make to the service",
      follow: "log",
      blocks: [],
    },
    {
      id: "json",
      title: "JSON and methods",
      text: "All settings, and any method, by the names that Axis documents",
      blocks: [
        {
          ...SETTINGS,
          id: "json",
          title: "All settings",
          method: "SetConfiguration",
          text: "A password shows as [redacted], and the device keeps it when it is left like that.",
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
    {
      id: "calls",
      title: "Calls and sounds",
      text: "The call button, contacts, ringtones and the beeper",
      blocks: [
        {
          ...SETTINGS,
          id: "calls",
          sections: [
            {
              title: "Call button",
              fields: (data) => [
                {
                  path: "CallButtonIdleBehavior",
                  label: "Its light when nobody uses it",
                  kind: "choice",
                  choices: supportedChoices("SupportedCallButtonIdleBehavior", [
                    "Automatic",
                    "Off",
                    "On",
                  ]),
                },
                ...objects(
                  readPath(data.configuration, "CallButtonConfigurations"),
                ).flatMap((_, index, all): ServiceField[] => {
                  const path = `CallButtonConfigurations.${index}`;
                  const which = all.length > 1 ? ` (${index + 1})` : "";
                  return [
                    {
                      path: `${path}.suppressionMode`,
                      label: `It can end a call${which}`,
                      kind: "choice",
                      choices: () => [
                        { value: "None", label: "Always" },
                        { value: "Timeout", label: "After a while" },
                        { value: "NeverHangUp", label: "Never" },
                      ],
                    },
                    {
                      path: `${path}.suppressionTimeout`,
                      label: `Seconds before it can end a call${which}`,
                      kind: "number",
                      min: 0,
                    },
                    {
                      path: `${path}.callButtonKeyTrigger`,
                      label: `Its key${which}`,
                      hint: "C is the call button",
                      kind: "text",
                    },
                  ];
                }),
              ],
            },
            {
              title: "Contacts and visitors",
              fields: [
                {
                  path: "CallTriggersEnabled",
                  label: "Use the triggers of contacts",
                  kind: "switch",
                },
                {
                  path: "CallByNumbersEnabled",
                  label: "Allow calls to numbers that are not contacts",
                  kind: "switch",
                },
                {
                  path: "DefaultContactSorting",
                  label: "Sort contacts by",
                  kind: "choice",
                  choices: namedChoices("SupportedDefaultContactSorting", {
                    SortByFirstName: "First name",
                    SortByLastName: "Last name",
                  }),
                },
                {
                  path: "DefaultNameFormat",
                  label: "Show names with",
                  kind: "choice",
                  choices: namedChoices("SupportedDefaultNameFormat", {
                    FirstNameFirst: "First name first",
                    LastNameFirst: "Last name first",
                  }),
                },
                {
                  path: "PresenceTimeout",
                  label: "Seconds before a visitor has left",
                  kind: "number",
                  min: 2,
                  max: 86400,
                },
              ],
            },
            ringtone("Outgoing"),
            ringtone("Incoming"),
            {
              title: "Keys, cards and the beeper",
              fields: [
                {
                  path: "FeedbackEnabled",
                  label: "Play a sound for keys and cards",
                  kind: "switch",
                },
                gain("FeedbackGain", 10),
                {
                  path: "BeeperEnabled",
                  label: "Let the access control system beep",
                  hint: "Wiegand and OSDP",
                  kind: "switch",
                },
                gain("BeeperGain", 0),
              ],
            },
          ],
        },
      ],
    },
    {
      id: "cards",
      title: "Card types and card data",
      text: "Which cards are read, and what events tell about them",
      shown: has("Reader"),
      blocks: [
        {
          ...SETTINGS,
          id: "cards",
          question: (sent) => {
            const included = [
              ["SensitiveRFIDEventEnabled", "card IDs and numbers"],
              ["SensitivePINEventEnabled", "PIN codes"],
            ].flatMap(([name, what]) =>
              readPath(sent, `Configuration.${CARD}.${name}`) === true
                ? [what]
                : [],
            );
            return included.length
              ? {
                  question: `Include ${included.join(" and ")} in events?`,
                  details:
                    "Everyone who may follow the events of the device sees them.",
                  confirm: "Confirm settings",
                }
              : null;
          },
          sections: [
            {
              fields: [
                {
                  path: `${CARD}.CardTypes`,
                  label: "Card types that are read",
                  hint: "Leave out those that are not used.",
                  kind: "set",
                  choices: cardTypes,
                },
              ],
            },
            {
              title: "Events",
              fields: [
                {
                  path: `${CARD}.SensitiveRFIDEventEnabled`,
                  label: "Include card IDs and numbers in events",
                  kind: "switch",
                },
                {
                  path: `${CARD}.SensitivePINEventEnabled`,
                  label: "Include PIN codes in events",
                  kind: "switch",
                },
              ],
            },
            {
              title: "Compatibility",
              fields: ({ capabilities }) =>
                attributeFields(
                  `${CARD}.CompatibilityConfiguration.CompatibilityConfigs`,
                  readPath(capabilities, "CompatibilityConfigs"),
                ),
            },
            {
              title: "Data on cards",
              text: "How to read data from cards, as a list of CardDataConfig with the names that Axis documents.",
              fields: [
                {
                  path: `${CARD}.CardDataConfigs`,
                  label: "Card data",
                  kind: "json",
                  holds: "list",
                },
              ],
            },
          ],
        },
        {
          id: "GetDefaultTagTypes",
          title: "Card types from the factory",
          method: "GetDefaultTagTypes",
          changes: false,
          action: "Read factory card types",
          sections: [],
          reply: (reply) => readPath(reply, "CardTypes"),
        },
      ],
    },
    {
      id: "tags",
      title: "Cards and keys",
      text: "Read the last ones, or act as if one was used",
      blocks: [
        {
          id: "GetTag",
          title: "Last card",
          method: "GetTag",
          call: (values) => ({
            method: values.timestamp ? "GetTag" : "GetLastTag",
            arguments: values,
          }),
          changes: false,
          action: "Read last card",
          sections: [
            {
              fields: [
                {
                  path: "ReaderId",
                  label: "Reader",
                  hint: "Any reader when it is empty",
                  kind: "text",
                  suggestions: readerIds,
                },
                timestamp,
              ],
            },
          ],
          reply: (reply) => readPath(reply, "Tag"),
        },
        {
          id: "GetCardData",
          title: "Data on a card",
          method: "GetCardData",
          changes: false,
          action: "Read card data",
          sections: [
            {
              fields: [
                {
                  path: "DataConfigNames",
                  label: "Names of card data",
                  hint: "One on each line",
                  kind: "names",
                },
                {
                  path: "CardDataConfigs",
                  label: "Other card data",
                  hint: "A list of CardDataConfig that the device does not store",
                  kind: "json",
                  holds: "list",
                },
              ],
            },
          ],
          reply: (reply) => readPath(reply, "CardData"),
        },
        {
          id: "InjectTag",
          title: "Act as if a card was shown",
          method: "InjectTag",
          call: ({ Tag, ...rest }) => ({
            method: "InjectTag",
            arguments: {
              Tag: {
                BitCount: 4 * String(readPath(Tag, "TagUid")).length,
                ...(Tag as JsonObject),
              },
              ...rest,
            },
          }),
          changes: true,
          action: "Show card",
          sections: [
            {
              fields: [
                {
                  path: "Tag.TagUid",
                  label: "Card ID",
                  hint: "Hexadecimal",
                  kind: "text",
                  required: true,
                },
                {
                  path: "Tag.BitCount",
                  label: "Bits in the ID",
                  hint: "Four for each digit when it is empty",
                  kind: "number",
                  min: 1,
                  max: 256,
                },
                {
                  path: "Tag.TagType",
                  label: "Card type",
                  kind: "choice",
                  choices: cardTypes,
                },
                {
                  path: "Tag.ReaderId",
                  label: "Reader",
                  hint: "Not Internal when the intercom's own reader is masked",
                  kind: "text",
                  suggestions: readerIds,
                },
                {
                  path: "Tag.FacilityCode",
                  label: "Facility code",
                  kind: "text",
                },
                { path: "Tag.CardNumber", label: "Card number", kind: "text" },
                {
                  path: "Tag.Format",
                  label: "Format",
                  kind: "choice",
                  choices: supportedChoices("SupportedCardOutputFormat", [
                    "Raw",
                  ]),
                },
                {
                  path: "CardData",
                  label: "Card data",
                  hint: "A list of CardData",
                  kind: "json",
                  holds: "list",
                },
              ],
            },
          ],
          question: (sent) => ({
            question: `Show the card ${String(readPath(sent, "Tag.TagUid"))} to the intercom?`,
            details: "It can open a door.",
            confirm: "Confirm card",
          }),
          done: () => "Card shown.",
        },
        {
          id: "GetLastKeySequence",
          title: "Last keys",
          method: "GetLastKeySequence",
          changes: false,
          action: "Read last keys",
          sections: [
            {
              fields: [
                {
                  path: "Source",
                  label: "Source",
                  hint: "Any source when it is empty",
                  kind: "text",
                  suggestions: () => ["Internal", "Unknown"],
                },
                timestamp,
              ],
            },
          ],
          reply: (reply) => reply,
        },
        {
          id: "InjectKeySequence",
          title: "Act as if keys were pressed",
          method: "InjectKeySequence",
          changes: true,
          action: "Press keys",
          sections: [
            {
              fields: [
                {
                  path: "KeySequence",
                  label: "Keys",
                  hint: "End with # for a PIN, or with C for a call",
                  kind: "text",
                  required: true,
                },
                {
                  path: "Source",
                  label: "Source",
                  hint: "Who presses them, for events",
                  kind: "text",
                },
              ],
            },
          ],
          question: (sent) => ({
            question: `Press ${String(sent.KeySequence)} on the intercom?`,
            details: "It can open a door or make a call.",
            confirm: "Confirm keys",
          }),
          done: () => "Keys pressed.",
        },
      ],
    },
    {
      id: "wiring",
      title: "Connection to access control",
      text: "Wiegand, OSDP or the network, PIN codes, and the format of cards",
      blocks: [
        {
          ...SETTINGS,
          id: "wiring",
          question: (sent) => {
            const protocol = readPath(sent, `Configuration.${CARD}.Protocol`);
            if (protocol === undefined) return null;
            return protocol === "None"
              ? {
                  question: "Stop sending cards and codes?",
                  details:
                    "They do not reach the access control system any more.",
                  confirm: "Confirm connection",
                }
              : {
                  question: `Send cards and codes with ${String(protocol)}?`,
                  details:
                    "They only reach an access control system that uses the same.",
                  confirm: "Confirm connection",
                };
          },
          sections: [
            {
              fields: [
                {
                  path: `${CARD}.Protocol`,
                  label: "Send cards and codes with",
                  kind: "choice",
                  choices: supportedChoices(
                    "AccesscontrolIntegrationProtocols",
                    ["None", "IPAccess", "OSDP", "Wiegand"],
                  ),
                },
              ],
            },
            {
              title: "PIN codes",
              text: "They have to match the access control system.",
              shown: has("PinKeypad"),
              fields: [
                {
                  path: `${CARD}.PinConfiguration.pinLength`,
                  label: "Digits",
                  hint: "0 turns PIN codes off",
                  kind: "number",
                  min: 0,
                  max: 32,
                },
                {
                  path: `${CARD}.PinConfiguration.pinTimeout`,
                  label: "Seconds to enter it",
                  kind: "number",
                  min: 1,
                  max: 60,
                },
              ],
            },
            {
              title: "OSDP",
              shown: uses("OSDP"),
              fields: [
                {
                  path: `${CARD}.OSDPConfiguration.OSDPAddress`,
                  label: "Address",
                  kind: "number",
                  min: 0,
                  max: 126,
                },
              ],
            },
            {
              title: "Wiegand",
              shown: uses("Wiegand"),
              fields: [
                {
                  path: `${WIEGAND}.nbrOfLEDPins`,
                  label: "Wires for the light",
                  kind: "number",
                  min: 0,
                  max: 2,
                },
                pin("LED1Pin", "Input for light wire 1"),
                pin("LED2Pin", "Input for light wire 2"),
                {
                  path: `${WIEGAND}.beeper`,
                  label: "A wire for the beeper is connected",
                  kind: "switch",
                },
                pin("beeperPin", "Input for the beeper"),
                {
                  path: `${WIEGAND}.pulseWidth`,
                  label: "Pulse width in µs",
                  kind: "number",
                  min: 20,
                  max: 100,
                },
                {
                  path: `${WIEGAND}.pulseInterval`,
                  label: "Pulse interval in µs",
                  kind: "number",
                  min: 200,
                  max: 20000,
                },
                {
                  path: `${WIEGAND}.frameInterval`,
                  label: "Time between cards in µs",
                  kind: "number",
                  min: 20000,
                  max: 1000000,
                },
                {
                  path: `${WIEGAND}.keypressFormat`,
                  label: "Format of PIN codes",
                  kind: "choice",
                  choices: supportedChoices(
                    "SupportedKeypressOutputFormatWiegand",
                    ["FourBit"],
                  ),
                },
                {
                  path: `${WIEGAND}.keypressFacilityCode`,
                  label: "Facility code of PIN codes",
                  kind: "number",
                  min: 0,
                  max: 65535,
                },
              ],
            },
            {
              title: "Wiegand light colors",
              text: "A name, or #RRGGBB, for the state of the wires.",
              shown: uses("Wiegand"),
              fields: [
                color("LEDColorDefault", "No wires"),
                color("LEDColor0", "One wire, 0"),
                color("LEDColor1", "One wire, 1"),
                color("LEDColor00", "Two wires, 00"),
                color("LEDColor01", "Two wires, 01"),
                color("LEDColor10", "Two wires, 10"),
                color("LEDColor11", "Two wires, 11"),
              ],
            },
            {
              title: "Format of cards",
              shown: has("Reader"),
              fields: [
                {
                  path: `${FORMAT}.cardFormat`,
                  label: "Send cards as",
                  hint: "The other fields are not used with Raw",
                  kind: "choice",
                  choices: supportedChoices("SupportedCardOutputFormat", [
                    "Raw",
                  ]),
                },
                {
                  path: `${FORMAT}.cardFacilityCodeOverrideMode`,
                  label: "Replace the facility code",
                  kind: "choice",
                  choices: supportedChoices(
                    "SupportedFacilityCodeOverrideMode",
                    ["Auto", "Optional", "Override"],
                  ),
                },
                {
                  path: `${FORMAT}.cardFacilityCode`,
                  label: "Facility code to use",
                  kind: "number",
                  min: 0,
                },
              ],
            },
            {
              title: "Custom format of cards",
              shown: (data) =>
                has("Reader")(data) &&
                supported("SupportedCardOutputFormat", ["Custom"])(
                  data,
                ).includes("Custom"),
              fields: [
                {
                  path: `${FORMAT}.Custom.facilityCodeSize`,
                  label: "Bits in the facility code",
                  kind: "number",
                  min: 0,
                },
                {
                  path: `${FORMAT}.Custom.cardNumberSize`,
                  label: "Bits in the card number",
                  kind: "number",
                  min: 0,
                },
                parity("startParity", "Parity at the start"),
                {
                  path: `${FORMAT}.Custom.startParityBits`,
                  label: "Bits it covers, from the first",
                  kind: "number",
                  min: 0,
                },
                parity("stopParity", "Parity at the end"),
                {
                  path: `${FORMAT}.Custom.stopParityBits`,
                  label: "Bits it covers, from the last",
                  kind: "number",
                  min: 0,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "access",
      title: "Door controller",
      text: "Which door of a controller on the network the intercom belongs to",
      shown: uses("IPAccess"),
      facts: ({ configuration }) => {
        const text = (path: string) =>
          String(readPath(configuration, `${ACCESS}.${path}`) ?? "") ||
          "Not set";
        return [
          ["Door", text("RequestAccessConfiguration.Name")],
          ["Controller", text("Address")],
          ["Protocol", text("IPProtocol")],
        ];
      },
      blocks: [
        {
          id: "ProbeIPAccessConfiguration",
          title: "Connect to a door controller",
          text: "The intercom signs in and lists the doors. Nothing is saved until a door is chosen.",
          method: "ProbeIPAccessConfiguration",
          changes: true,
          action: "Connect",
          settings: {
            argument: "IPAccessConfiguration",
            from: (data) => readPath(data.configuration, ACCESS),
            whole: true,
            unchanged: true,
          },
          sections: [
            {
              fields: [
                {
                  path: "Scheme",
                  label: "Connection",
                  kind: "choice",
                  choices: () => [
                    { value: "https", label: "HTTPS" },
                    { value: "http", label: "HTTP, which is not encrypted" },
                  ],
                },
                {
                  path: "Address",
                  label: "Address",
                  hint: "With a port if it is not the usual one",
                  kind: "text",
                },
                { path: "Username", label: "User name", kind: "text" },
                { path: "Password", label: "Password", kind: "password" },
                {
                  path: "VerifyCertificate",
                  label: "Check the controller's certificate",
                  hint: "Without it the login can go to someone else",
                  kind: "switch",
                },
              ],
            },
          ],
          done: (reply) =>
            [readPath(reply, "Status"), readPath(reply, "StatusText")]
              .filter((text) => typeof text === "string" && text)
              .join(": "),
          offers: (reply, chosen) => ({
            id: "doors",
            title: "Doors",
            empty: "No doors were found.",
            items: objects(readPath(reply, "IPAccessOptions")).map((door) => {
              const name = String(door.Name ?? door.Id);
              const id = `door:${String(door.Id)}`;
              const used = chosen
                ? chosen === id
                : door.Id === readPath(reply, "SuggestedId");
              return {
                name,
                facts: joinFacts(
                  String(door.IPProtocol ?? ""),
                  used && "used now",
                ),
                actions: [
                  {
                    id,
                    label: "Use this door",
                    name: `Use this door: ${name}`,
                    method: "UpdateIPAccessConfiguration",
                    arguments: { Id: door.Id },
                    done: `The intercom belongs to ${name}.`,
                    rereads: true,
                  },
                ],
              };
            }),
          }),
        },
      ],
    },
    {
      id: "feedback",
      title: "Lights, sounds and pictures",
      text: "Tell a visitor something",
      blocks: [
        {
          id: "SetUiFeedback",
          title: "Give feedback",
          text: "The intercom chooses lights and sounds for a kind. It opens no door.",
          method: "SetUiFeedback",
          changes: true,
          action: "Show feedback",
          sections: [
            {
              fields: [
                {
                  path: "highlevelFeedbacks.0",
                  label: "Kind",
                  kind: "choice",
                  choices: () => plainChoices(FEEDBACKS),
                },
                { path: "text", label: "Text", kind: "text" },
                {
                  path: "source",
                  label: "Source",
                  hint: "Who gives the feedback",
                  kind: "text",
                },
                {
                  path: "ledFeedbacks",
                  label: "Lights",
                  hint: "A list of UiLedFeedback",
                  kind: "json",
                  holds: "list",
                },
                {
                  path: "audioFeedback",
                  label: "Sound",
                  hint: "UiAudioFeedback",
                  kind: "json",
                  holds: "object",
                },
                {
                  path: "graphicFeedback",
                  label: "Picture",
                  hint: "UiGraphicFeedback",
                  kind: "json",
                  holds: "object",
                },
                {
                  path: "attributes",
                  label: "Attributes",
                  hint: "A list of Attribute",
                  kind: "json",
                  holds: "list",
                },
              ],
            },
          ],
          done: (reply) =>
            readPath(reply, "Result") === false
              ? "The intercom did not show the feedback."
              : "Feedback shown.",
        },
      ],
    },
    {
      id: "readers",
      title: "Readers",
      text: "Applications that act as readers, and which may send cards",
      shown: has("Reader"),
      lists: ({ readers }) => [
        {
          id: "readers",
          title: "Readers now",
          empty: "The device does not list its readers.",
          items: objects(readers).map((reader) => {
            const id = String(reader.readerId);
            return {
              name: id,
              facts: reader.isMasked
                ? "Masked: its cards are not sent"
                : "Its cards are sent",
              actions:
                id === "Internal"
                  ? []
                  : [
                      {
                        id: `keep:${id}`,
                        label: "Keep alive",
                        name: `Keep alive ${id}`,
                        method: "KeepAliveReader",
                        arguments: { ReaderId: id },
                        done: `${id} is kept alive.`,
                      },
                      {
                        id: `unregister:${id}`,
                        label: "Unregister",
                        name: `Unregister ${id}`,
                        variant: "danger",
                        method: "UnregisterReader",
                        arguments: { ReaderId: id },
                        question: {
                          question: `Unregister ${id}?`,
                          details:
                            "Its cards are no longer used. The list then shows which readers are still masked.",
                          confirm: "Confirm unregistration",
                        },
                        done: `Unregistered ${id}.`,
                        rereads: true,
                      },
                    ],
            };
          }),
        },
      ],
      blocks: [
        {
          id: "RegisterReader",
          title: "Register an application as a reader",
          text: "It can check cards before it sends them on, with Act as if a card was shown.",
          method: "RegisterReader",
          changes: true,
          action: "Register",
          rereads: true,
          sections: [
            {
              fields: [
                {
                  path: "ReaderId",
                  label: "Name of the reader",
                  kind: "text",
                  required: true,
                },
                {
                  path: "DisableInternalReader",
                  label: "Mask the intercom's own reader",
                  kind: "switch",
                },
                {
                  path: "MaskedReaderIds",
                  label: "Other readers to mask",
                  hint: "One on each line",
                  kind: "names",
                },
                {
                  path: "UnmaskIfLost",
                  label:
                    "Use the masked readers again if the application is lost",
                  kind: "switch",
                },
              ],
            },
          ],
          question: (sent) =>
            sent.DisableInternalReader || sent.MaskedReaderIds
              ? {
                  question: `Register ${String(sent.ReaderId)} and mask other readers?`,
                  details: sent.UnmaskIfLost
                    ? "Cards that are shown to a masked reader do not reach the access control system."
                    : "Cards that are shown to a masked reader do not reach the access control system, also after the registration has run out.",
                  confirm: "Confirm registration",
                }
              : null,
          done: registered,
        },
        {
          ...SETTINGS,
          id: "policy",
          title: "Readers that may send cards",
          question: (sent, { configuration: now }) => {
            const setting = (name: string) => {
              const path = `${CARD}.RegisteredReaderConfiguration.${name}`;
              return (
                readPath(sent, `Configuration.${path}`) ?? readPath(now, path)
              );
            };
            if (setting("Policy") !== "Fixed") return null;
            const readers = texts(setting("ReaderIds")).join(", ");
            return {
              question: "Let only the readers in the list send cards?",
              details: readers
                ? `Cards from other readers than ${readers} do not reach the access control system.`
                : "The list is empty, so no cards reach the access control system.",
              confirm: "Confirm readers",
            };
          },
          sections: [
            {
              fields: [
                {
                  path: `${CARD}.RegisteredReaderConfiguration.Policy`,
                  label: "Decided by",
                  kind: "choice",
                  choices: () => [
                    { value: "Auto", label: "The readers that register" },
                    { value: "Fixed", label: "The list below" },
                  ],
                },
                {
                  path: `${CARD}.RegisteredReaderConfiguration.ReaderIds`,
                  label: "Readers",
                  hint: "One on each line. Internal is the intercom's own.",
                  kind: "names",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

function readerIds({ readers }: JsonObject): string[] {
  return objects(readers).flatMap(({ readerId }) =>
    typeof readerId === "string" ? [readerId] : [],
  );
}

function gain(path: string, max: number): ServiceField {
  return { path, label: "Volume in dB", kind: "number", min: -20, max };
}

function ringtone(direction: "Outgoing" | "Incoming") {
  return {
    title: `${direction} calls`,
    fields: [
      {
        path: `${direction}RingtoneEnabled`,
        label: "Play a ringtone",
        kind: "switch",
      },
      gain(`${direction}RingtoneGain`, 10),
      {
        path: `${direction}Ringtone`,
        label: "Audio clip",
        hint: "A path on the device",
        kind: "text",
      },
    ] satisfies ServiceField[],
  };
}
