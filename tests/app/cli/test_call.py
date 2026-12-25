"""Test the commands of the Call service: what each one sends, asks, and prints."""

import json
from typing import TYPE_CHECKING, Any
from unittest.mock import AsyncMock, call, patch

from click.testing import CliRunner
import pytest

from app.application import operations
from app.cli.commands import cli

if TYPE_CHECKING:
    from collections.abc import Callable

    from click.testing import Result

    from app.application.records import DeviceRecord
    from app.cli.runtime import Runtime

QUESTION = "on SERIAL (camera.local)?"
ACCOUNT = {"Id": "a", "UserId": "6001", "Password": "[redacted]", "Transport": "udp"}


def invoke(runtime: Runtime, *args: str, answer: str | None = None) -> Result:
    """Run a command of the service for the saved device."""
    return CliRunner().invoke(
        cli, ["call", *args, "--device", "door"], obj=runtime, input=answer
    )


def _read_things(group: list[str], name: str) -> list[tuple[Any, ...]]:
    """List the reads of things that a device can have several of."""
    key = f"{name}Id"
    many, one = {name: [{"Id": "a"}]}, {name: {"Id": "a"}}
    return [
        ([*group, "list"], f"Get{name}s", {key: None}, many, many[name]),
        (
            [*group, "list", "a", "b"],
            f"Get{name}s",
            {key: ["a", "b"]},
            many,
            many[name],
        ),
        ([*group, "show", "a"], f"Get{name}", {key: "a"}, one, one[name]),
    ]


@pytest.mark.parametrize(
    ("args", "method", "arguments", "reply", "shown"),
    [
        (
            ["capabilities"],
            "GetServiceCapabilities",
            None,
            {"Capabilities": {"SIP": True}},
            {"SIP": True},
        ),
        (
            ["status"],
            "GetCallStatuses",
            {"CallId": None},
            {"CallStatus": [{"CallId": "1"}]},
            [{"CallId": "1"}],
        ),
        (
            ["status", "1"],
            "GetCallStatus",
            {"CallId": "1"},
            {"CallStatus": {"CallId": "1"}},
            {"CallId": "1"},
        ),
        (
            ["status", "1", "2"],
            "GetCallStatuses",
            {"CallId": ["1", "2"]},
            {"CallStatus": []},
            [],
        ),
        (
            ["sip", "show"],
            "GetSIPConfiguration",
            None,
            {"SIPConfiguration": {"SIPPort": 5060}},
            {"SIPPort": 5060},
        ),
        (
            ["sip", "attributes"],
            "GetSupportedSIPConfigurationAttributes",
            None,
            {"AttributeInfo": [{"Name": "x"}]},
            [{"Name": "x"}],
        ),
        *_read_things(["account"], "SIPAccount"),
        *_read_things(["dtmf", "event"], "DTMFEvent"),
        *_read_things(["dtmf", "trigger"], "DTMFTrigger"),
        *_read_things(["dtmf", "config"], "DTMFConfiguration"),
        (
            ["account", "status"],
            "GetSIPAccountStatuses",
            {"SIPAccountId": None},
            {"SIPAccountStatus": [{"Status": 200}]},
            [{"Status": 200}],
        ),
        (
            ["account", "status", "a"],
            "GetSIPAccountStatus",
            {"SIPAccountId": "a"},
            {"SIPAccountStatus": {"Status": 200}},
            {"Status": 200},
        ),
        (
            ["vms", "show"],
            "GetVMSCallConfiguration",
            None,
            {"VMSCallConfiguration": {"Enabled": True}},
            {"Enabled": True},
        ),
        *(
            (
                ["codecs", "show", *option],
                method,
                None,
                {"AudioCodec": [{"Name": "opus"}]},
                [{"Name": "opus"}],
            )
            for option, method in (
                ([], "GetAudioCodecs"),
                (["--default"], "GetDefaultAudioCodecs"),
                (["--supported"], "GetSupportedAudioCodecs"),
            )
        ),
    ],
)
def test_reads(
    runtime: Runtime,
    args: list[str],
    method: str,
    arguments: dict[str, Any] | None,
    reply: dict[str, Any],
    shown: object,
) -> None:
    """Each read calls its method and prints what the reply is about."""
    with patch.object(
        operations, "read_device_service", AsyncMock(return_value=reply)
    ) as read:
        result = invoke(runtime, *args, "--json")
    assert result.exit_code == 0, result.output
    assert json.loads(result.stdout) == shown
    assert read.await_args.args[1:] == ("call_service", method, arguments)


def test_options_of_an_account(runtime: Runtime) -> None:
    """What an account can have comes from two methods."""
    replies = [{"AttributeInfo": [{"Name": "x"}]}, {"MediaEncryption": ["None"]}]
    with patch.object(
        operations, "read_device_service", AsyncMock(side_effect=replies)
    ) as read:
        result = invoke(runtime, "account", "options", "--json")
    assert json.loads(result.stdout) == {**replies[0], **replies[1]}
    assert [entry.args[2] for entry in read.await_args_list] == [
        "GetSupportedSIPAccountAttributes",
        "GetSupportedMediaEncryptionModes",
    ]


@pytest.mark.parametrize(
    ("args", "question", "method", "arguments"),
    [
        (
            ["start", "sip:6002@example.com"],
            "Call sip:6002@example.com",
            "Call",
            {"SIPAccountId": None, "To": "sip:6002@example.com"},
        ),
        (
            ["start", "VMS_CALL", "--account", "a"],
            "Call VMS_CALL",
            "Call",
            {"SIPAccountId": "a", "To": "VMS_CALL"},
        ),
        (["stop", "1"], "End the call 1", "TerminateCall", {"CallId": "1"}),
        (
            ["sip", "set", "SIPEnabled=true", "SIPPort=5070"],
            "Change SIPEnabled and SIPPort",
            "SetSIPConfiguration",
            {
                "SIPConfiguration": {"SIPEnabled": True, "SIPPort": 5070},
                "KeepCurrent": None,
            },
        ),
        (
            ["sip", "set", "SIPEnabled=true", "--reset-others"],
            "Change SIPEnabled and reset the other SIP settings",
            "SetSIPConfiguration",
            {"SIPConfiguration": {"SIPEnabled": True}, "KeepCurrent": False},
        ),
        (
            ["sip", "set", "--reset-others"],
            "Reset the SIP settings",
            "SetSIPConfiguration",
            {"SIPConfiguration": {}, "KeepCurrent": False},
        ),
        (
            ["account", "set", "UserId=6001", "IsDefault=true"],
            "Add a new account",
            "SetSIPAccount",
            {"SIPAccount": {"UserId": "6001", "IsDefault": True}},
        ),
        (
            ["account", "set", "Id=a", "UserId=6001"],
            "Write all of the account a",
            "SetSIPAccount",
            {"SIPAccount": {"Id": "a", "UserId": "6001"}},
        ),
        (
            ["dtmf", "event", "set", "Name=Open"],
            "Add a new event",
            "SetDTMFEvent",
            {"DTMFEvent": {"Name": "Open"}},
        ),
        (
            ["dtmf", "trigger", "set", "DTMFSequence=#1#", "DTMFEventId=e"],
            "Add a new trigger",
            "SetDTMFTrigger",
            {"DTMFTrigger": {"DTMFSequence": "#1#", "DTMFEventId": "e"}},
        ),
        (
            ["dtmf", "config", "set", "Name=Guards", 'DTMFTriggerId=["t"]'],
            "Add a new configuration",
            "SetDTMFConfiguration",
            {"DTMFConfiguration": {"Name": "Guards", "DTMFTriggerId": ["t"]}},
        ),
        (
            ["account", "remove", "a"],
            "Remove the account a",
            "RemoveSIPAccount",
            {"SIPAccountId": "a"},
        ),
        (
            ["dtmf", "trigger", "remove", "a", "b"],
            "Remove the triggers a, b",
            "RemoveDTMFTriggers",
            {"DTMFTriggerId": ["a", "b"]},
        ),
        (
            ["codecs", "set", "PCMA", "opus"],
            "Offer PCMA, opus",
            "SetAudioCodecs",
            {"AudioCodec": [{"Name": "PCMA"}, {"Name": "opus"}]},
        ),
    ],
)
def test_changes_ask_first(
    runtime: Runtime,
    args: list[str],
    question: str,
    method: str,
    arguments: dict[str, Any],
) -> None:
    """A change says what it does, needs an answer, and is sent once."""
    with patch.object(
        operations, "change_device_service", AsyncMock(return_value={"CallId": "1"})
    ) as change:
        refused = invoke(runtime, *args)
        assert refused.exit_code == 2
        assert f"{question} {QUESTION} Requires --yes" in refused.output
        change.assert_not_awaited()
        result = invoke(runtime, *args, "--yes", "--json")
    assert result.exit_code == 0, result.output
    change.assert_awaited_once()
    assert change.await_args.args[1:] == ("call_service", method, arguments)


@pytest.mark.parametrize(
    ("args", "question", "read", "change"),
    [
        (
            ["account", "set", "--id", "a", "UserId=6009"],
            "Change UserId of the account a",
            ("GetSIPAccount", {"SIPAccountId": "a"}),
            ("SetSIPAccount", {"SIPAccount": {**ACCOUNT, "UserId": "6009"}}),
        ),
        (
            ["vms", "set", "Timeout=60"],
            "Change Timeout",
            ("GetVMSCallConfiguration", None),
            (
                "SetVMSCallConfiguration",
                {"VMSCallConfiguration": {"Enabled": True, "Timeout": 60}},
            ),
        ),
    ],
)
def test_the_rest_is_written_back(
    runtime: Runtime,
    args: list[str],
    question: str,
    read: tuple[str, Any],
    change: tuple[str, Any],
) -> None:
    """The device may lose what is left out, so a change has what was read."""
    reply = {
        "SIPAccount": ACCOUNT,
        "VMSCallConfiguration": {"Enabled": True, "Timeout": 30},
    }
    with (
        patch.object(
            operations, "read_device_service", AsyncMock(return_value=reply)
        ) as reads,
        patch.object(
            operations, "change_device_service", AsyncMock(return_value={})
        ) as changes,
    ):
        assert f"{question} {QUESTION}" in invoke(runtime, *args).output
        result = invoke(runtime, *args, "--yes")
    assert result.exit_code == 0, result.output
    record = reads.await_args.args[0]
    assert reads.await_args == call(record, "call_service", *read)
    changes.assert_awaited_once_with(record, "call_service", *change)


def test_listen(runtime: Runtime) -> None:
    """The calls are printed each time that one changes."""

    async def follow(
        record: DeviceRecord,
        emit: Callable[[dict[str, object]], None],
        *,
        on_ready: Callable[[], None],
    ) -> None:
        assert record.serial == "SERIAL"
        on_ready()
        emit({"calls": []})
        emit({"calls": [{"CallId": "1"}]})

    with patch.object(operations, "follow_calls", follow):
        result = invoke(runtime, "listen", "--json")
    assert result.exit_code == 0, result.output
    assert result.stdout.splitlines() == ["[]", '[{"CallId": "1"}]']
    assert "Listening on SERIAL" in result.stderr


def test_files(runtime: Runtime, files: Callable[[str, object], str]) -> None:
    """A file can have one thing, or a list as the commands print it."""
    account = files("account.json", ACCOUNT)
    accounts = files("accounts.json", [ACCOUNT])
    codecs = files("codecs.json", [{"Name": "opus", "Options": "x"}])
    with patch.object(
        operations, "change_device_service", AsyncMock(return_value={})
    ) as change:
        for args, question, method, expected in (
            (
                ["account", "set", "--file", account, "UserId=6009"],
                "Write all of the account a",
                "SetSIPAccount",
                {"SIPAccount": {**ACCOUNT, "UserId": "6009"}},
            ),
            (
                ["account", "set", "--file", accounts],
                f"Write the accounts in {accounts}",
                "SetSIPAccounts",
                {"SIPAccount": [ACCOUNT]},
            ),
            (
                ["codecs", "set", "--file", codecs],
                f"Offer the codecs in {codecs}",
                "SetAudioCodecs",
                {"AudioCodec": [{"Name": "opus", "Options": "x"}]},
            ),
        ):
            assert f"{question} {QUESTION}" in invoke(runtime, *args).output
            result = invoke(runtime, *args, "--yes")
            assert result.exit_code == 0, result.output
            assert change.await_args.args[2:] == (method, expected)
        change.reset_mock()
        for args, message in (
            (["account", "set"], "at least one FIELD=VALUE"),
            (["account", "set", "--id", "a"], "at least one FIELD=VALUE"),
            (["account", "set", "--file", accounts, "UserId=1"], "cannot be combined"),
            (["account", "set", "--file", accounts, "--id", "a"], "cannot be combined"),
            (["sip", "set"], "at least one FIELD=VALUE"),
            (["vms", "set"], "at least one FIELD=VALUE"),
            (["codecs", "set"], "Give the names of the codecs"),
            (["codecs", "set", "opus", "--file", codecs], "Give the names"),
            (["account", "remove"], "Missing argument"),
        ):
            result = invoke(runtime, *args, "--yes")
            assert result.exit_code == 2, result.output
            assert message in result.output
    change.assert_not_awaited()
