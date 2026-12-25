"""Commands for the Call service: calls, SIP, accounts, DTMF, VMS calls and codecs."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

import click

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
from axis.models.call_service import (
    DTMFConfiguration,
    DTMFEvent,
    DTMFTrigger,
    SIPAccount,
    SIPConfiguration,
    VMSCallConfiguration,
)

if TYPE_CHECKING:
    from pathlib import Path

    from axis.models.device_service import ServiceType

SERVICE = ServiceCommands("call_service")


@click.group("call")
def call_commands() -> None:
    """Make and follow calls, and set up SIP, DTMF and codecs (Call service)."""


@call_commands.command()
@device_option
@json_option
@click.pass_obj
def capabilities(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """Show which parts of the service the device has."""
    reply = SERVICE.read(runtime, device, "GetServiceCapabilities")
    render(reply.get("Capabilities"), as_json)


# Calls


@call_commands.command("start")
@click.argument("to")
@click.option("--account", help="The account to call from, if not the default one.")
@device_option
@yes_option
@json_option
@click.pass_obj
def call_start(
    runtime: Runtime,
    to: str,
    account: str | None,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Call a SIP address or VMS_CALL.

    VMS_CALL is for a video management system, and needs no SIP. Prints the ID of
    the call. Example: axis call start sip:6002@example.com -d front-door.
    """
    render(
        SERVICE.change(
            runtime,
            device,
            yes,
            f"Call {to}",
            "Call",
            {"SIPAccountId": account, "To": to},
        ),
        as_json,
    )


@call_commands.command("stop")
@click.argument("call_id", metavar="CALL")
@device_option
@yes_option
@json_option
@click.pass_obj
def call_stop(
    runtime: Runtime, call_id: str, device: str | None, yes: bool, as_json: bool
) -> None:
    """End the call with an ID from 'start' or 'status'."""
    SERVICE.change(
        runtime,
        device,
        yes,
        f"End the call {call_id}",
        "TerminateCall",
        {"CallId": call_id},
    )
    render({"status": "ended"}, as_json)


@call_commands.command("status")
@click.argument("call_ids", nargs=-1, metavar="[CALL]...")
@device_option
@json_option
@click.pass_obj
def call_status(
    runtime: Runtime, call_ids: tuple[str, ...], device: str | None, as_json: bool
) -> None:
    """Show the calls that go on or ended recently.

    With the ID of one or more calls, only those are shown.
    """
    render(_read_some(runtime, device, "CallStatus", "es", "CallId", call_ids), as_json)


def _read_some(
    runtime: Runtime,
    device: str | None,
    name: str,
    plural: str,
    key: str,
    ids: tuple[str, ...],
) -> Any:
    """Read one thing, which the device has to have, or several, or all of them."""
    if len(ids) == 1:
        reply = SERVICE.read(runtime, device, f"Get{name}", {key: ids[0]})
    else:
        reply = SERVICE.read(
            runtime, device, f"Get{name}{plural}", {key: list(ids) or None}
        )
    return reply.get(name)


@call_commands.command("listen")
@device_option
@json_option
@click.pass_obj
def call_listen(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """Show the calls each time that one changes.

    It starts with the calls now, and goes on until Ctrl-C. 'axis events listen' has
    the events themselves.
    """
    record = runtime.device(device)
    runtime.run(
        operations.follow_calls(
            record,
            lambda found: render(found["calls"], as_json),
            on_ready=lambda: click.echo(
                f"Listening on {record.serial}; Ctrl-C stops.", err=True
            ),
        )
    )


# SIP


@call_commands.group("sip")
def sip() -> None:
    """Read and change what all SIP accounts share."""


@sip.command("show")
@device_option
@json_option
@click.pass_obj
def sip_show(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """Show the SIP settings. A hidden password can be sent back as it is."""
    reply = SERVICE.read(runtime, device, "GetSIPConfiguration")
    render(reply.get("SIPConfiguration"), as_json)


@sip.command("set")
@fields_argument(SIPConfiguration)
@click.option("--file", "source", type=json_file, help="JSON file with settings.")
@click.option(
    "--reset-others",
    is_flag=True,
    help="Give the settings that are left out their default values.",
)
@device_option
@yes_option
@json_option
@click.pass_obj
def sip_set(
    runtime: Runtime,
    settings: tuple[str, ...],
    source: Path | None,
    reset_others: bool,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Change some SIP settings, and leave the others as they are.

    Example: axis call sip set SIPEnabled=true AllowIncomingCalls=true -d
    front-door. A list is written as JSON and replaces the whole list.
    """
    data = read_settings(SIPConfiguration, settings, source)
    if not data and not reset_others:
        msg = "Give at least one FIELD=VALUE, or --file."
        raise click.UsageError(msg)
    changes = f"Change {named_settings(settings, source)}"
    if reset_others:
        changes += " and reset the other SIP settings"
    SERVICE.change(
        runtime,
        device,
        yes,
        changes if data else "Reset the SIP settings",
        "SetSIPConfiguration",
        {"SIPConfiguration": data, "KeepCurrent": False if reset_others else None},
    )
    render({"status": "changed"}, as_json)


@sip.command("attributes")
@device_option
@json_option
@click.pass_obj
def sip_attributes(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List what the field Attribute of the SIP settings can have."""
    reply = SERVICE.read(runtime, device, "GetSupportedSIPConfigurationAttributes")
    render(reply.get("AttributeInfo"), as_json)


# Accounts, and what the device does with DTMF tones


def _add_commands(
    group: click.Group, name: str, kind: type[ServiceType], what: str
) -> None:
    """Add the commands for things that the device can have several of.

    ``name`` is the service's name for one, as in ``GetSIPAccount``, and ``what`` is
    how the commands call it.
    """
    key = f"{name}Id"
    plural = f"{what}s"

    @group.command("list", help=f"List the {plural}, or only those with these IDs.")
    @click.argument("ids", nargs=-1, metavar="[ID]...")
    @device_option
    @json_option
    @click.pass_obj
    def list_things(
        runtime: Runtime, ids: tuple[str, ...], device: str | None, as_json: bool
    ) -> None:
        reply = SERVICE.read(runtime, device, f"Get{name}s", {key: list(ids) or None})
        render(reply.get(name), as_json)

    @group.command("show", help=f"Show the settings of the {what} with this ID.")
    @click.argument("thing_id", metavar="ID")
    @device_option
    @json_option
    @click.pass_obj
    def show_thing(
        runtime: Runtime, thing_id: str, device: str | None, as_json: bool
    ) -> None:
        reply = SERVICE.read(runtime, device, f"Get{name}", {key: thing_id})
        render(reply.get(name), as_json)

    @group.command(
        "set",
        help=(
            f"Add a new {what}, or change one.\n\nWith --id it changes that {what}, "
            "and leaves the settings that are not given as they are. Prints the ID. A "
            f"file with a list of {plural}, as 'list --json' prints it, writes all of "
            "them."
        ),
    )
    @fields_argument(kind)
    @click.option("--id", "thing_id", help=f"The {what} to change.")
    @click.option("--file", "source", type=json_file, help="JSON file with settings.")
    @device_option
    @yes_option
    @json_option
    @click.pass_obj
    def set_thing(
        runtime: Runtime,
        settings: tuple[str, ...],
        thing_id: str | None,
        source: Path | None,
        device: str | None,
        yes: bool,
        as_json: bool,
    ) -> None:
        content = None if source is None else read_json(source)
        if isinstance(content, list):
            if settings or thing_id is not None:
                msg = f"A file with a list of {plural} cannot be combined with others."
                raise click.UsageError(msg)
            method, question = f"Set{name}s", f"Write the {plural} in {source}"
            thing: Any = content
        else:
            thing = read_settings(kind, settings, source)
            if not thing:
                msg = "Give at least one FIELD=VALUE, or --file."
                raise click.UsageError(msg)
            method, question = f"Set{name}", f"Add a new {what}"
            if thing_id is not None:
                # What is left out would be up to the device, so all is written.
                now = SERVICE.read(runtime, device, f"Get{name}", {key: thing_id})
                thing = {**(now.get(name) or {}), **thing, "Id": thing_id}
                changed = named_settings(settings, source)
                question = f"Change {changed} of the {what} {thing_id}"
            elif thing.get("Id"):
                question = f"Write all of the {what} {thing['Id']}"
        reply = SERVICE.change(runtime, device, yes, question, method, {name: thing})
        render(reply, as_json)

    @group.command("remove", help=f"Remove the {plural} with these IDs.")
    @click.argument("ids", nargs=-1, required=True, metavar="ID...")
    @device_option
    @yes_option
    @json_option
    @click.pass_obj
    def remove_things(
        runtime: Runtime,
        ids: tuple[str, ...],
        device: str | None,
        yes: bool,
        as_json: bool,
    ) -> None:
        one = len(ids) == 1
        SERVICE.change(
            runtime,
            device,
            yes,
            f"Remove the {what if one else plural} {', '.join(ids)}",
            f"Remove{name}" + ("" if one else "s"),
            {key: ids[0] if one else list(ids)},
        )
        render({"status": "removed"}, as_json)


@call_commands.group("account")
def account() -> None:
    """Read and change the SIP accounts that the device calls from."""


_add_commands(account, "SIPAccount", SIPAccount, "account")


@account.command("status")
@click.argument("ids", nargs=-1, metavar="[ID]...")
@device_option
@json_option
@click.pass_obj
def account_status(
    runtime: Runtime, ids: tuple[str, ...], device: str | None, as_json: bool
) -> None:
    """Show whether the accounts are registered at their servers."""
    render(
        _read_some(runtime, device, "SIPAccountStatus", "es", "SIPAccountId", ids),
        as_json,
    )


@account.command("options")
@device_option
@json_option
@click.pass_obj
def account_options(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """List what the fields Attribute and MediaEncryption of an account can have."""
    attributes = SERVICE.read(runtime, device, "GetSupportedSIPAccountAttributes")
    modes = SERVICE.read(runtime, device, "GetSupportedMediaEncryptionModes")
    render({**attributes, **modes}, as_json)


@call_commands.group("dtmf")
def dtmf() -> None:
    """Set up events for tones that somebody enters in a call.

    An event is sent by a trigger, which has the tones. A config has the triggers
    that work in the calls of an account, and an account has it by its ID in
    DTMFConfigurationId.
    """


@dtmf.group("event")
def dtmf_event() -> None:
    """Read and change the events that tones can send."""


@dtmf.group("trigger")
def dtmf_trigger() -> None:
    """Read and change which tones send an event."""


@dtmf.group("config")
def dtmf_config() -> None:
    """Read and change which triggers an account has."""


_add_commands(dtmf_event, "DTMFEvent", DTMFEvent, "event")
_add_commands(dtmf_trigger, "DTMFTrigger", DTMFTrigger, "trigger")
_add_commands(dtmf_config, "DTMFConfiguration", DTMFConfiguration, "configuration")


# VMS calls


@call_commands.group("vms")
def vms() -> None:
    """Read and change the settings for VMS calls."""


@vms.command("show")
@device_option
@json_option
@click.pass_obj
def vms_show(runtime: Runtime, device: str | None, as_json: bool) -> None:
    """Show whether there are VMS calls, and how many streams make one active."""
    reply = SERVICE.read(runtime, device, "GetVMSCallConfiguration")
    render(reply.get("VMSCallConfiguration"), as_json)


@vms.command("set")
@fields_argument(VMSCallConfiguration)
@click.option("--file", "source", type=json_file, help="JSON file with settings.")
@device_option
@yes_option
@json_option
@click.pass_obj
def vms_set(
    runtime: Runtime,
    settings: tuple[str, ...],
    source: Path | None,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Change some settings for VMS calls, and leave the others as they are.

    Example: axis call vms set Timeout=60 -d front-door.
    """
    data = read_settings(VMSCallConfiguration, settings, source)
    if not data:
        msg = "Give at least one FIELD=VALUE, or --file."
        raise click.UsageError(msg)
    now = SERVICE.read(runtime, device, "GetVMSCallConfiguration")
    SERVICE.change(
        runtime,
        device,
        yes,
        f"Change {named_settings(settings, source)}",
        "SetVMSCallConfiguration",
        {"VMSCallConfiguration": {**(now.get("VMSCallConfiguration") or {}), **data}},
    )
    render({"status": "changed"}, as_json)


# Audio codecs


@call_commands.group("codecs")
def codecs() -> None:
    """Read and change the audio codecs of calls."""


@codecs.command("show")
@click.option("--default", "which", flag_value="Default", help="Those of the factory.")
@click.option("--supported", "which", flag_value="Supported", help="All it has.")
@device_option
@json_option
@click.pass_obj
def codecs_show(
    runtime: Runtime, which: str | None, device: str | None, as_json: bool
) -> None:
    """List the codecs that the device offers, the one that it prefers first."""
    reply = SERVICE.read(runtime, device, f"Get{which or ''}AudioCodecs")
    render(reply.get("AudioCodec"), as_json)


@codecs.command("set")
@click.argument("names", nargs=-1, metavar="[CODEC]...")
@click.option(
    "--file", "source", type=json_file, help="JSON file with a list of AudioCodec."
)
@device_option
@yes_option
@json_option
@click.pass_obj
def codecs_set(
    runtime: Runtime,
    names: tuple[str, ...],
    source: Path | None,
    device: str | None,
    yes: bool,
    as_json: bool,
) -> None:
    """Offer only these codecs, the one to prefer first.

    'codecs show --supported' lists the names. A file is for codecs that need
    Options.
    """
    if bool(names) == (source is not None):
        msg = "Give the names of the codecs, or --file."
        raise click.UsageError(msg)
    offered = (
        [{"Name": name} for name in names] if source is None else read_json(source)
    )
    SERVICE.change(
        runtime,
        device,
        yes,
        f"Offer {', '.join(names) or f'the codecs in {source}'}",
        "SetAudioCodecs",
        {"AudioCodec": offered},
    )
    render({"status": "changed"}, as_json)
