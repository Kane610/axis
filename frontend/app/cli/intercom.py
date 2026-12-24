"""Commands for the Intercom service: settings, card reader, cards, keys and feedback."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

import click
from click.shell_completion import CompletionItem

from app.application import operations
from app.cli.device_services import (
    ServiceCommands,
    fields_argument,
    json_file,
    named_settings,
    read_json,
    read_settings,
    yes_option,
)
from app.cli.runtime import Runtime, device_option, json_option, render
from axis.models.intercom import (
    Configuration,
    IPAccessConfiguration,
    TagPresentedInfo,
    UIHighLevelFeedback,
)

if TYPE_CHECKING:
    from collections.abc import Iterable
    from pathlib import Path

SERVICE = ServiceCommands("intercom")


def suggest(values: Iterable[str]) -> Any:
    """Suggest known values without refusing others, as Axis can add values."""

    def complete(
        ctx: click.Context, param: click.Parameter, incomplete: str
    ) -> list[CompletionItem]:
        return [
            CompletionItem(value) for value in values if value.startswith(incomplete)
        ]

    return complete


@click.group()
def intercom() -> None:
    """Read, change and follow an intercom (Intercom service)."""


@intercom.command()
@device_option
@json_option
@click.pass_obj
def capabilities(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """Show what the intercom has, and which values its settings can take."""
    reply = SERVICE.read(runtime, device, "GetServiceCapabilities")
    render(reply.get("Capabilities"), as_json)


@intercom.command()
@device_option
@json_option
@click.pass_obj
def status(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """Show who the call button calls, and how many contacts there are."""
    reply = SERVICE.read(runtime, device, "GetServerReport")
    if not as_json:
        reply.pop("Configuration", None)
    render(reply, as_json)


# Settings


@intercom.group()
def config() -> None:
    """Read and change the settings, by the names that Axis documents."""


@config.command("show")
@click.option("--images", is_flag=True, help="Include the image files.")
@device_option
@json_option
@click.pass_obj
def config_show(
    runtime: Runtime, images: bool, device: str | None, as_json: bool
) -> None:
    """Show all settings. A hidden password can be sent back as it is."""
    arguments = {"includeImageFile": True} if images else None
    reply = SERVICE.read(runtime, device, "GetConfiguration", arguments)
    render(reply.get("Configuration"), as_json)


@config.command("update")
@fields_argument(Configuration)
@click.option("--file", "source", type=json_file, help="JSON file with settings.")
@device_option
@yes_option
@json_option
@click.pass_obj
def config_update(
    runtime: Runtime,
    settings: tuple[str, ...],
    source: Path | None,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Change some settings, and leave the others as they are.

    Example: axis intercom config update PresenceTimeout=20
    CardReaderConfiguration.PinConfiguration.pinLength=6 -d front-door. A list is
    written as JSON and replaces the whole list. FIELD=@FILE takes a value from a
    file.
    """
    data = read_settings(Configuration, settings, source)
    if not data:
        msg = "Give at least one FIELD=VALUE, or --file."
        raise click.UsageError(msg)
    SERVICE.change(
        runtime,
        device,
        yes,
        f"Change {named_settings(settings, source)}",
        "UpdateConfiguration",
        {"Configuration": data},
    )
    render({"status": "changed"}, as_json)


@config.command("set")
@click.option(
    "--file", "source", type=json_file, required=True, help="JSON file with settings."
)
@device_option
@yes_option
@json_option
@click.pass_obj
def config_set(
    runtime: Runtime, source: Path, device: str | None, yes: bool, as_json: bool
) -> None:
    """Write the settings in a file, such as the output of 'config show --json'."""
    SERVICE.change(
        runtime,
        device,
        yes,
        f"Write the settings in {source}",
        "SetConfiguration",
        {"Configuration": read_settings(Configuration, (), source)},
    )
    render({"status": "changed"}, as_json)


# Card reader


@intercom.group()
def reader() -> None:
    """Read the card reader's settings, and register applications as readers."""


@reader.command("config")
@device_option
@json_option
@click.pass_obj
def reader_config(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """Show the settings of the card reader; change them with 'config update'."""
    reply = SERVICE.read(runtime, device, "GetCardReaderConfiguration")
    render(reply.get("CardReaderConfiguration"), as_json)


@reader.command("types")
@click.option("--default", "defaults", is_flag=True, help="Only those on by default.")
@device_option
@json_option
@click.pass_obj
def reader_types(
    runtime: Runtime, defaults: bool, device: str | None, as_json: bool
) -> None:
    """List the types of cards that the reader can read."""
    method = "GetDefaultTagTypes" if defaults else "GetSupportedTagTypes"
    render(SERVICE.read(runtime, device, method).get("CardTypes"), as_json)


@reader.command("list")
@device_option
@json_option
@click.pass_obj
def reader_list(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List the readers there are now, and which of them are masked."""
    render(SERVICE.read(runtime, device, "GetCurrentReaders").get("Readers"), as_json)


@reader.command("register")
@click.argument("reader_id", metavar="READER")
@click.option(
    "--mask", "masked", multiple=True, metavar="READER", help="A reader to mask."
)
@click.option("--mask-internal", is_flag=True, help="Mask the intercom's own reader.")
@click.option(
    "--unmask-if-lost",
    is_flag=True,
    help="Let the masked readers work again when the registration runs out.",
)
@device_option
@yes_option
@json_option
@click.pass_obj
def reader_register(
    runtime: Runtime,
    reader_id: str,
    masked: tuple[str, ...],
    mask_internal: bool,
    unmask_if_lost: bool,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Register READER, and print the seconds that it lasts without 'keep-alive'.

    Cards from a masked reader do not reach the access control system.
    """
    masks = [*(["the intercom's own reader"] if mask_internal else []), *masked]
    render(
        SERVICE.change(
            runtime,
            device,
            yes,
            f"Register {reader_id}"
            + (f" and mask {', '.join(masks)}" if masks else ""),
            "RegisterReader",
            {
                "ReaderId": reader_id,
                "DisableInternalReader": mask_internal or None,
                "MaskedReaderIds": list(masked) or None,
                "UnmaskIfLost": unmask_if_lost or None,
            },
        ),
        as_json,
    )


@reader.command("keep-alive")
@click.argument("reader_id", metavar="READER")
@device_option
@yes_option
@json_option
@click.pass_obj
def reader_keep_alive(
    runtime: Runtime, reader_id: str, device: str | None, yes: bool, as_json: bool
) -> None:
    """Extend the registration of READER, and print the seconds that it lasts."""
    render(
        SERVICE.change(
            runtime,
            device,
            yes,
            f"Keep {reader_id} registered",
            "KeepAliveReader",
            {"ReaderId": reader_id},
        ),
        as_json,
    )


@reader.command("unregister")
@click.argument("reader_id", metavar="READER")
@device_option
@yes_option
@json_option
@click.pass_obj
def reader_unregister(
    runtime: Runtime, reader_id: str, device: str | None, yes: bool, as_json: bool
) -> None:
    """End the registration of READER."""
    SERVICE.change(
        runtime,
        device,
        yes,
        f"Unregister {reader_id}",
        "UnregisterReader",
        {"ReaderId": reader_id},
    )
    render({"status": "unregistered"}, as_json)


# Door controller


@intercom.group()
def access() -> None:
    """Connect the intercom to a door controller on the network."""


@access.command("probe")
@fields_argument(IPAccessConfiguration)
@click.option("--file", "source", type=json_file, help="JSON file with the login.")
@device_option
@yes_option
@json_option
@click.pass_obj
def access_probe(
    runtime: Runtime,
    settings: tuple[str, ...],
    source: Path | None,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Connect to a door controller and list its doors; choose one with 'use'.

    Without settings, the intercom uses the login that it has. Example: axis
    intercom access probe Address=controller.local Username=intercom
    Password=@password.txt -d front-door.
    """
    data = read_settings(IPAccessConfiguration, settings, source)
    render(
        SERVICE.change(
            runtime,
            device,
            yes,
            f"Connect to the door controller {data.get('Address', '')}".rstrip(),
            "ProbeIPAccessConfiguration",
            {"IPAccessConfiguration": data} if data else None,
        ),
        as_json,
    )


@access.command("use")
@click.argument("option_id", metavar="ID")
@device_option
@yes_option
@json_option
@click.pass_obj
def access_use(
    runtime: Runtime, option_id: str, device: str | None, yes: bool, as_json: bool
) -> None:
    """Use the door with this ID, which 'probe' listed."""
    render(
        SERVICE.change(
            runtime,
            device,
            yes,
            f"Use the door {option_id}",
            "UpdateIPAccessConfiguration",
            {"Id": option_id},
        ),
        as_json,
    )


# Cards


@intercom.group()
def tag() -> None:
    """Read the last card, and act as if a card was shown."""


@tag.command("show")
@click.option("--reader", "reader_id", help="The last card of this reader.")
@click.option("--at", "timestamp", help="The card of the event with this timestamp.")
@device_option
@json_option
@click.pass_obj
def tag_show(
    runtime: Runtime,
    reader_id: str | None,
    timestamp: str | None,
    device: str | None,
    as_json: bool,
) -> None:
    """Show the last card; 'intercom listen' prints the timestamps of events."""
    reply = (
        SERVICE.read(runtime, device, "GetLastTag", {"ReaderId": reader_id})
        if timestamp is None
        else SERVICE.read(
            runtime, device, "GetTag", {"ReaderId": reader_id, "timestamp": timestamp}
        )
    )
    render(reply.get("Tag"), as_json)


@tag.command("data")
@click.argument("names", nargs=-1, metavar="[NAME]...")
@click.option(
    "--file",
    "source",
    type=json_file,
    help="JSON file with a list of CardDataConfig, which the device does not store.",
)
@device_option
@json_option
@click.pass_obj
def tag_data(
    runtime: Runtime,
    names: tuple[str, ...],
    source: Path | None,
    device: str | None,
    as_json: bool,
) -> None:
    """Read data that is stored on a card, by the NAMEs of CardDataConfigs."""
    if not names and source is None:
        msg = "Give at least one NAME, or --file."
        raise click.UsageError(msg)
    reply = SERVICE.read(
        runtime,
        device,
        "GetCardData",
        {
            "DataConfigNames": list(names) or None,
            "CardDataConfigs": None if source is None else read_json(source),
        },
    )
    render(reply.get("CardData"), as_json)


@tag.command("inject")
@click.argument("uid")
@fields_argument(TagPresentedInfo)
@click.option(
    "--data", "source", type=json_file, help="JSON file with a list of CardData."
)
@device_option
@yes_option
@json_option
@click.pass_obj
def tag_inject(
    runtime: Runtime,
    uid: str,
    settings: tuple[str, ...],
    source: Path | None,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Act as if the card with UID, in hexadecimal, was shown. It can open a door.

    BitCount is taken from the length of UID. Example: axis intercom tag inject
    CA4DDA7A ReaderId=app TagType=MIFARE_Classic -d front-door.
    """
    card = {"TagUid": uid, "BitCount": 4 * len(uid)}
    card.update(read_settings(TagPresentedInfo, settings))
    SERVICE.change(
        runtime,
        device,
        yes,
        f"Show the card {uid}, which can open a door,",
        "InjectTag",
        {"Tag": card, "CardData": None if source is None else read_json(source)},
    )
    render({"status": "sent"}, as_json)


# Keys


@intercom.group()
def keys() -> None:
    """Read the last keys, and act as if keys were pressed."""


@keys.command("show")
@click.option("--source", help="The last keys from this source.")
@click.option("--at", "timestamp", help="The keys of the event with this timestamp.")
@device_option
@json_option
@click.pass_obj
def keys_show(
    runtime: Runtime,
    source: str | None,
    timestamp: str | None,
    device: str | None,
    as_json: bool,
) -> None:
    """Show the last keys. C is the call button, and # ends a PIN."""
    arguments = {"Source": source, "timestamp": timestamp}
    render(SERVICE.read(runtime, device, "GetLastKeySequence", arguments), as_json)


@keys.command("inject")
@click.argument("sequence", metavar="KEYS")
@click.option("--source", help="Who presses the keys, for events and 'keys show'.")
@device_option
@yes_option
@json_option
@click.pass_obj
def keys_inject(
    runtime: Runtime,
    sequence: str,
    source: str | None,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Act as if KEYS were pressed: end with # for a PIN, or with C for a call."""
    SERVICE.change(
        runtime,
        device,
        yes,
        f"Press {sequence}, which can open a door or make a call,",
        "InjectKeySequence",
        {"KeySequence": sequence, "Source": source},
    )
    render({"status": "sent"}, as_json)


# Lights, sounds and pictures


@intercom.command()
@click.argument(
    "kinds",
    nargs=-1,
    metavar="[KIND]...",
    shell_complete=suggest(UIHighLevelFeedback),
)
@click.option("--text", help="Text to show or say.")
@click.option("--source", help="Who gives the feedback.")
@click.option(
    "--file",
    "source_file",
    type=json_file,
    help="JSON file with ledFeedbacks, audioFeedback or graphicFeedback.",
)
@device_option
@yes_option
@json_option
@click.pass_obj
def feedback(
    runtime: Runtime,
    kinds: tuple[str, ...],
    text: str | None,
    source: str | None,
    source_file: Path | None,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Tell a visitor something with lights and sounds, such as AccessGranted.

    The intercom chooses them for a KIND. It only shows the feedback, and opens
    no door.
    """
    data = {} if source_file is None else read_json(source_file)
    if not isinstance(data, dict):
        msg = f"{source_file} does not have a JSON object."
        raise click.BadParameter(msg)
    if kinds:
        data["highlevelFeedbacks"] = list(kinds)
    data.update({k: v for k, v in (("text", text), ("source", source)) if v})
    if not data:
        msg = "Give at least one KIND, --text, or --file."
        raise click.UsageError(msg)
    what = ", ".join(kinds) or text or f"the feedback in {source_file}"
    render(
        SERVICE.change(runtime, device, yes, f"Show {what}", "SetUiFeedback", data),
        as_json,
    )


# WebSocket


@intercom.command()
@click.option(
    "--topic",
    "topics",
    multiple=True,
    shell_complete=suggest(operations.INTERCOM_TOPICS),
    help="An event to follow. All events of the intercom are followed without it.",
)
@click.option(
    "--function",
    "functions",
    multiple=True,
    shell_complete=suggest(operations.DEVICE_SERVICES["intercom"].changes),
    help="A method to follow, such as SetUiFeedback. All changes without it.",
)
@click.option(
    "--list", "supported", is_flag=True, help="Only list what can be followed."
)
@device_option
@json_option
@click.pass_obj
def listen(
    runtime: Runtime,
    topics: tuple[str, ...],
    functions: tuple[str, ...],
    supported: bool,
    device: str | None,
    as_json: bool,
) -> None:
    """Follow events, and calls that others make to the service, until Ctrl-C.

    'axis events listen' has the same events. This one also has the timestamps
    for 'tag show' and 'keys show', and the calls.
    """
    record = runtime.device(device)
    if supported:
        render(runtime.run(operations.read_intercom_events(record)), as_json)
        return
    runtime.run(
        operations.follow_intercom(
            record,
            lambda notification: render(notification, as_json),
            topics=topics,
            functions=functions,
            on_ready=lambda: click.echo(
                f"Listening on {record.serial}; Ctrl-C stops.", err=True
            ),
        )
    )
