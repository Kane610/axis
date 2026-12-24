"""Test the intercom commands: what each one sends, asks, and prints."""

import json
from typing import TYPE_CHECKING, Any
from unittest.mock import AsyncMock, patch

import click
from click.testing import CliRunner
import pytest

from app.application import operations
from app.application.records import ConnectionSettings, DeviceRecord
from app.cli import interactive
from app.cli.commands import cli
from app.cli.runtime import Runtime

if TYPE_CHECKING:
    from collections.abc import Callable, Iterator
    from pathlib import Path

    from click.testing import Result

QUESTION = "on SERIAL (camera.local)?"


@pytest.fixture
def runtime(tmp_path: Path) -> Iterator[Runtime]:
    """Provide a private registry with one saved device."""
    value = Runtime(config_path=tmp_path / "devices.toml")
    value.registry.upsert(
        DeviceRecord("SERIAL", ConnectionSettings("camera.local", "root", "x"), "door")
    )
    with value.runner:
        yield value


@pytest.fixture
def files(tmp_path: Path) -> Callable[[str, object], str]:
    """Write a file, as JSON unless it is text, and return its path."""

    def write(name: str, content: object) -> str:
        path = tmp_path / name
        path.write_text(content if isinstance(content, str) else json.dumps(content))
        return str(path)

    return write


def invoke(
    runtime: Runtime, *args: str, answer: str | None = None, group: str = "intercom"
) -> Result:
    """Run a command of the service for the saved device."""
    return CliRunner().invoke(
        cli, [group, *args, "--device", "door"], obj=runtime, input=answer
    )


@pytest.mark.parametrize(
    ("args", "method", "arguments", "reply", "shown"),
    [
        (
            ["capabilities"],
            "GetServiceCapabilities",
            None,
            {"Capabilities": {"Reader": True}},
            {"Reader": True},
        ),
        (
            ["status"],
            "GetServerReport",
            None,
            {"Configuration": {}, "DiscardedFields": []},
            {"Configuration": {}, "DiscardedFields": []},
        ),
        (
            ["config", "show"],
            "GetConfiguration",
            None,
            {"Configuration": {"Version": "1"}},
            {"Version": "1"},
        ),
        (
            ["config", "show", "--images"],
            "GetConfiguration",
            {"includeImageFile": True},
            {"Configuration": {}},
            {},
        ),
        (
            ["reader", "config"],
            "GetCardReaderConfiguration",
            None,
            {"CardReaderConfiguration": {"Protocol": "OSDP"}},
            {"Protocol": "OSDP"},
        ),
        (
            ["reader", "types"],
            "GetSupportedTagTypes",
            None,
            {"CardTypes": [{"Name": "a"}]},
            [{"Name": "a"}],
        ),
        (
            ["reader", "types", "--default"],
            "GetDefaultTagTypes",
            None,
            {"CardTypes": ["a"]},
            ["a"],
        ),
        (
            ["reader", "list"],
            "GetCurrentReaders",
            None,
            {"Readers": [{"readerId": "Internal"}]},
            [{"readerId": "Internal"}],
        ),
        (
            ["tag", "show"],
            "GetLastTag",
            {"ReaderId": None},
            {"Tag": {"TagUid": "AB"}},
            {"TagUid": "AB"},
        ),
        (
            ["tag", "show", "--reader", "Internal", "--at", "2026"],
            "GetTag",
            {"ReaderId": "Internal", "timestamp": "2026"},
            {"Tag": {}},
            {},
        ),
        (
            ["tag", "data", "employee"],
            "GetCardData",
            {"DataConfigNames": ["employee"], "CardDataConfigs": None},
            {"CardData": []},
            [],
        ),
        (
            ["keys", "show", "--source", "Internal", "--at", "2026"],
            "GetLastKeySequence",
            {"Source": "Internal", "timestamp": "2026"},
            {"KeySequence": "12"},
            {"KeySequence": "12"},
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
    assert read.await_args.args[1:] == ("intercom", method, arguments)


@pytest.mark.parametrize(
    ("args", "question", "method", "arguments"),
    [
        (
            [
                "config",
                "update",
                "PresenceTimeout=20",
                "FeedbackEnabled=false",
                "OutgoingRingtone=12",
                "CardReaderConfiguration.CardTypes=[]",
                "CardReaderConfiguration.PinConfiguration.pinLength=6",
            ],
            (
                "Change PresenceTimeout, FeedbackEnabled, OutgoingRingtone, "
                "CardReaderConfiguration.CardTypes and "
                "CardReaderConfiguration.PinConfiguration.pinLength"
            ),
            "UpdateConfiguration",
            {
                "Configuration": {
                    "PresenceTimeout": 20,
                    "FeedbackEnabled": False,
                    "OutgoingRingtone": "12",
                    "CardReaderConfiguration": {
                        "CardTypes": [],
                        "PinConfiguration": {"pinLength": 6},
                    },
                }
            },
        ),
        (
            ["reader", "register", "app"],
            "Register app",
            "RegisterReader",
            {
                "ReaderId": "app",
                "DisableInternalReader": None,
                "MaskedReaderIds": None,
                "UnmaskIfLost": None,
            },
        ),
        (
            [
                *("reader", "register", "app", "--mask", "other"),
                *("--mask-internal", "--unmask-if-lost"),
            ],
            "Register app and mask the intercom's own reader, other",
            "RegisterReader",
            {
                "ReaderId": "app",
                "DisableInternalReader": True,
                "MaskedReaderIds": ["other"],
                "UnmaskIfLost": True,
            },
        ),
        (
            ["reader", "keep-alive", "app"],
            "Keep app registered",
            "KeepAliveReader",
            {"ReaderId": "app"},
        ),
        (
            ["reader", "unregister", "app"],
            "Unregister app",
            "UnregisterReader",
            {"ReaderId": "app"},
        ),
        (
            ["access", "probe"],
            "Connect to the door controller",
            "ProbeIPAccessConfiguration",
            None,
        ),
        (
            ["access", "probe", "Address=a.local", "VerifyCertificate=true"],
            "Connect to the door controller a.local",
            "ProbeIPAccessConfiguration",
            {
                "IPAccessConfiguration": {
                    "Address": "a.local",
                    "VerifyCertificate": True,
                }
            },
        ),
        (
            ["access", "use", "1"],
            "Use the door 1",
            "UpdateIPAccessConfiguration",
            {"Id": "1"},
        ),
        (
            ["tag", "inject", "CA4D", "ReaderId=app"],
            "Show the card CA4D, which can open a door,",
            "InjectTag",
            {
                "Tag": {"TagUid": "CA4D", "BitCount": 16, "ReaderId": "app"},
                "CardData": None,
            },
        ),
        (
            ["keys", "inject", "1234#", "--source", "app"],
            "Press 1234#, which can open a door or make a call,",
            "InjectKeySequence",
            {"KeySequence": "1234#", "Source": "app"},
        ),
        (
            ["feedback", "AccessGranted", "Ok", "--text", "Hi", "--source", "app"],
            "Show AccessGranted, Ok",
            "SetUiFeedback",
            {
                "highlevelFeedbacks": ["AccessGranted", "Ok"],
                "text": "Hi",
                "source": "app",
            },
        ),
        (["feedback", "--text", "Hi"], "Show Hi", "SetUiFeedback", {"text": "Hi"}),
    ],
)
def test_changes_ask_first(
    runtime: Runtime,
    args: list[str],
    question: str,
    method: str,
    arguments: dict[str, Any] | None,
) -> None:
    """A change says what it does, needs an answer, and is sent once."""
    with patch.object(
        operations, "change_device_service", AsyncMock(return_value={"Result": True})
    ) as change:
        refused = invoke(runtime, *args)
        assert refused.exit_code == 2
        assert f"{question} {QUESTION} Requires --yes" in refused.output
        runtime.interactive = True
        assert "nothing was changed" in invoke(runtime, *args, answer="n\n").output
        change.assert_not_awaited()
        asked = invoke(runtime, *args, answer="y\n")
        assert asked.exit_code == 0, asked.output
        assert invoke(runtime, *args, "--yes", "--json").exit_code == 0
    assert change.await_count == 2
    for call in change.await_args_list:
        assert call.args[1:] == ("intercom", method, arguments)


def test_settings_from_files(
    runtime: Runtime, files: Callable[[str, object], str]
) -> None:
    """A file holds settings, and a value can be read from a file of its own."""
    settings = files("settings.json", {"PresenceTimeout": 5, "Version": "1"})
    secret = files("secret.txt", "door-secret\n")
    configs = files("configs.json", [{"name": "a"}])
    light = files("light.json", {"ledFeedbacks": []})
    with (
        patch.object(
            operations, "change_device_service", AsyncMock(return_value=None)
        ) as change,
        patch.object(
            operations, "read_device_service", AsyncMock(return_value=None)
        ) as read,
    ):
        for args, question, expected in (
            (
                ["config", "set", "--file", settings],
                f"Write the settings in {settings}",
                {"Configuration": {"PresenceTimeout": 5, "Version": "1"}},
            ),
            (
                ["config", "update", "--file", settings, "PresenceTimeout=9"],
                f"Change the settings in {settings} and PresenceTimeout",
                {"Configuration": {"PresenceTimeout": 9, "Version": "1"}},
            ),
            (
                ["access", "probe", f"Password=@{secret}"],
                "Connect to the door controller",
                {"IPAccessConfiguration": {"Password": "door-secret"}},
            ),
            (
                ["tag", "inject", "CA", "--data", configs],
                "Show the card CA",
                {"Tag": {"TagUid": "CA", "BitCount": 8}, "CardData": [{"name": "a"}]},
            ),
            (
                ["feedback", "--file", light],
                f"Show the feedback in {light}",
                {"ledFeedbacks": []},
            ),
        ):
            assert question in invoke(runtime, *args).output
            result = invoke(runtime, *args, "--yes")
            assert result.exit_code == 0, result.output
            assert "history" not in result.output
            assert change.await_args.args[3] == expected
        assert invoke(runtime, "tag", "data", "--file", configs).exit_code == 0
        assert read.await_args.args[3] == {
            "DataConfigNames": None,
            "CardDataConfigs": [{"name": "a"}],
        }


@pytest.mark.parametrize(
    ("args", "message"),
    [
        (["config", "update"], "at least one FIELD=VALUE"),
        (["config", "update", "PresenceTimeout"], "is not FIELD=VALUE"),
        (["config", "update", "A..b=1"], "is not FIELD=VALUE"),
        (["config", "update", "PresenceTimeout=1.5"], "takes a whole number"),
        (["config", "update", "PresenceTimeout=true"], "takes a whole number"),
        (["config", "update", "FeedbackEnabled=yes"], "takes true or false"),
        (
            ["config", "update", "CardReaderConfiguration.CardTypes=a"],
            "takes a JSON list",
        ),
        (["config", "update", "CardReaderConfiguration=1"], "takes a JSON object"),
        (["config", "update", "Version=1", "Version.a=1"], "not a group of settings"),
        (["config", "update", "Version=@/nowhere"], "Unable to read /nowhere"),
        (["tag", "data"], "at least one NAME"),
        (["feedback"], "at least one KIND"),
    ],
)
def test_mistakes_are_not_sent(runtime: Runtime, args: list[str], message: str) -> None:
    """What cannot be right is explained before anything is sent."""
    with patch.object(operations, "change_device_service", AsyncMock()) as change:
        result = (
            invoke(runtime, *args, "--yes")
            if args[0] != "tag"
            else invoke(runtime, *args)
        )
    assert result.exit_code == 2
    assert message in result.output
    change.assert_not_awaited()


def test_files_that_do_not_fit(
    runtime: Runtime, files: Callable[[str, object], str]
) -> None:
    """A file has to hold a JSON object."""
    for args in (
        ["config", "set", "--file", files("text.json", "text")],
        ["config", "set", "--file", files("list.json", [])],
        ["feedback", "--file", files("list.json", [])],
    ):
        result = invoke(runtime, *args, "--yes")
        assert result.exit_code == 2
        assert "JSON" in result.output


def test_unknown_fields_and_passwords(runtime: Runtime) -> None:
    """A field that the library does not know is sent, and both cases get a note."""
    with patch.object(
        operations, "change_device_service", AsyncMock(return_value={})
    ) as change:
        result = invoke(
            runtime,
            "access",
            "probe",
            *("Password=open", "New=[1]", "Other=text", "Group.x=1", "Address.y=2"),
            "--yes",
        )
    assert result.exit_code == 0, result.output
    assert change.await_args.args[3] == {
        "IPAccessConfiguration": {
            "Password": "open",
            "New": [1],
            "Other": "text",
            "Group": {"x": 1},
            "Address": {"y": 2},
        }
    }
    assert "Use Password=@FILE" in result.stderr
    assert "does not know New" in result.stderr
    assert "does not know Group.x" in result.stderr


def test_status_leaves_out_the_settings(runtime: Runtime) -> None:
    """The settings have a command of their own."""
    reply = {"Configuration": {"Version": "1"}, "DiscardedFields": ["Password"]}
    with patch.object(operations, "read_device_service", AsyncMock(return_value=reply)):
        result = invoke(runtime, "status")
    assert "Version" not in result.output
    assert "DiscardedFields" in result.output


def test_interrupted_change(runtime: Runtime) -> None:
    """A change that is stopped may have been carried out."""
    with patch.object(
        operations, "change_device_service", AsyncMock(side_effect=KeyboardInterrupt)
    ):
        result = invoke(runtime, "keys", "inject", "1#", "--yes")
    assert result.exit_code == 130
    assert "InjectKeySequence on SERIAL was interrupted" in result.output


def test_listen(runtime: Runtime) -> None:
    """Notifications are printed one by one, and the chatter goes to stderr."""
    asked: list[dict[str, Any]] = []

    async def follow(
        record: DeviceRecord,
        emit: Callable[[object], None],
        *,
        on_ready: Callable[[], None],
        **options: Any,
    ) -> None:
        asked.append(options)
        on_ready()
        emit({"method": "SetUiFeedback"})
        emit({"topic": "a"})

    with patch.object(operations, "follow_intercom", side_effect=follow):
        result = invoke(
            runtime, "listen", "--topic", "a", "--function", "SetUiFeedback", "--json"
        )
        assert result.exit_code == 0, result.output
        assert invoke(runtime, "listen").exit_code == 0
    assert [json.loads(line) for line in result.stdout.splitlines()] == [
        {"method": "SetUiFeedback"},
        {"topic": "a"},
    ]
    assert "Listening on SERIAL" in result.stderr
    assert asked == [
        {"topics": ("a",), "functions": ("SetUiFeedback",)},
        {"topics": (), "functions": ()},
    ]


def test_list_what_can_be_followed(runtime: Runtime) -> None:
    """The device's own list is printed."""
    with patch.object(
        operations, "read_intercom_events", AsyncMock(return_value={"topics": ["a"]})
    ):
        result = invoke(runtime, "listen", "--list", "--json")
    assert json.loads(result.stdout) == {"topics": ["a"]}


@pytest.mark.parametrize(
    ("words", "expected"),
    [
        ("axis intercom config update Pres", ["PresenceTimeout="]),
        (
            "axis intercom config update cardreaderconfiguration.pin",
            [
                "CardReaderConfiguration.PinConfiguration.pinLength=",
                "CardReaderConfiguration.PinConfiguration.pinTimeout=",
            ],
        ),
        ("axis intercom access probe Pass", ["Password="]),
        (
            "axis intercom feedback AccessG",
            ["AccessGranted", "AccessGrantedAndRequire"],
        ),
        ("axis intercom listen --function SetU", ["SetUiFeedback"]),
    ],
)
def test_completion(words: str, expected: list[str]) -> None:
    """The names that Axis documents are suggested without contacting a device."""
    result = CliRunner().invoke(
        cli,
        prog_name="axis",
        env={
            "_AXIS_COMPLETE": "zsh_complete",
            "COMP_WORDS": words,
            "COMP_CWORD": str(len(words.split()) - 1),
        },
    )
    assert result.exit_code == 0, result.output
    assert result.stdout.splitlines()[1::3] == expected


def test_guided_settings(runtime: Runtime) -> None:
    """The menu asks for settings and files, and the command asks before a change."""
    runtime.interactive, runtime.selected = True, "SERIAL"
    update = cli.commands["intercom"].commands["config"].commands["update"]
    with patch.object(
        click, "prompt", side_effect=["PresenceTimeout=20, FeedbackGain=1", ""]
    ):
        assert interactive.guided_arguments(runtime, update) == [
            "PresenceTimeout=20",
            "FeedbackGain=1",
        ]
