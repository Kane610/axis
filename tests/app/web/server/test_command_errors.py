"""Check which error text each web command shows when its work fails."""

from typing import TYPE_CHECKING
from unittest.mock import AsyncMock

import pytest

from app.application.errors import ErrorKind, OperationError
from app.web.server import websocket as server_websocket
from app.web.server.commands import COMMANDS

from tests.app.web.helpers import command, connect

if TYPE_CHECKING:
    from aiohttp.test_utils import TestClient


TIMEOUT = "The device did not respond in time. Check its connection and try again."
UNREACHABLE = (
    "Cannot reach the device. Check that it is powered on, that this "
    "computer can reach its network, and that its saved address and port are correct."
)
UNREACHABLE_SETTINGS = (
    "Cannot reach the device. Check the address, port, protocol, "
    "and certificate settings."
)
DISCOVERY_FAILED = (
    "Device discovery failed. Check this computer's local network access and try again."
)
OWN_TEXT = "private transport detail"

TIMEOUT_MESSAGES = {
    "acap/catalog": "ACAP scan is still running. Try again shortly.",
    "acap/scan": "ACAP scan is still running. Try again shortly.",
    "applications/check": "ACAP scan is still running. Try again shortly.",
    "applications/overview": "ACAP scan is still running. Try again shortly.",
    "device/acap-install-candidates": TIMEOUT,
    "device/acap-updates": TIMEOUT,
    "device/apis": TIMEOUT,
    "device/application-action": "Application action outcome is unknown. Check the application before trying again.",
    "device/application-license-remove": "License change outcome is unknown. Check the application before trying again.",
    "device/application-policy": TIMEOUT,
    "device/application-policy-set": "Policy change outcome is unknown. Check the policy before trying again.",
    "device/application-sdks": TIMEOUT,
    "device/application-support": TIMEOUT,
    "device/applications": TIMEOUT,
    "device/architecture": TIMEOUT,
    "device/cache": TIMEOUT,
    "device/configuration-resource": TIMEOUT,
    "device/configure": TIMEOUT,
    "device/firmware": TIMEOUT,
    "device/firmware-action": "Firmware operation outcome is unknown. Check the device before trying again.",
    "device/health": TIMEOUT,
    "device/interfaces": TIMEOUT,
    "device/managed-port-set": "I/O port change outcome is unknown. Refresh before trying again.",
    "device/mdnssd-discover": "mDNS-SD discovery outcome is unknown. Check the device before retrying.",
    "device/mdnssd-property": TIMEOUT,
    "device/mdnssd-setting": "mDNS-SD change outcome is unknown. Refresh before trying again.",
    "device/method-change": "The outcome of the change is unknown. Refresh before trying again.",
    "device/method-read": TIMEOUT,
    "device/pir-sensitivity-set": "PIR sensitivity change outcome is unknown. Refresh before trying again.",
    "device/port-configuration-set": "Port configuration outcome is unknown. Refresh before trying again.",
    "device/port-state-set": "Output change outcome is unknown. Refresh before trying again.",
    "device/port-states": TIMEOUT,
    "device/probe": TIMEOUT,
    "device/read": TIMEOUT,
    "device/restart": "Restart outcome is unknown. Check the device before trying again.",
    "device/requests": TIMEOUT,
    "device/requests-clear": TIMEOUT,
    "device/settings": TIMEOUT,
    "device/siren-config": "Siren and light change outcome is unknown. Refresh the configuration before trying again.",
    "device/siren-start": "Start outcome is unknown. Refresh the siren status before trying again.",
    "device/siren-stop": "Stop outcome is unknown. Refresh the siren status before trying again.",
    "device/test-connection": TIMEOUT,
    "devices/discover": "Device discovery timed out. Try again.",
    "devices/list": TIMEOUT,
    "devices/save": TIMEOUT,
    "devices/test-connection": TIMEOUT,
    "firmware/catalog": TIMEOUT,
    "firmware/check-online": TIMEOUT,
    "firmware/download": TIMEOUT,
    "firmware/online": TIMEOUT,
    "firmware/park": TIMEOUT,
    "firmware/releases": TIMEOUT,
    "firmware/scan": TIMEOUT,
    "interface/methods": TIMEOUT,
    "updates/progress": TIMEOUT,
    "updates/recheck": TIMEOUT,
    "updates/skip": TIMEOUT,
    "updates/start-applications": "ACAP scan is still running. Try again shortly.",
    "updates/start-firmware": TIMEOUT,
    "server/browse-folders": "Browsing the folder timed out. Try again.",
    "server/cache-clear": TIMEOUT,
    "server/configure": TIMEOUT,
    "server/settings": TIMEOUT,
}

CONNECTION_MESSAGES = {
    "device/configure": UNREACHABLE_SETTINGS,
    "device/test-connection": UNREACHABLE_SETTINGS,
    "devices/discover": DISCOVERY_FAILED,
    "devices/save": UNREACHABLE_SETTINGS,
    "devices/test-connection": UNREACHABLE_SETTINGS,
    "server/configure": OWN_TEXT,
    "server/settings": OWN_TEXT,
}


async def failure_texts(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, failure: Exception
) -> dict[str, str]:
    """Return the text every command shows when its work raises ``failure``."""
    monkeypatch.setattr(server_websocket, "_execute", AsyncMock(side_effect=failure))
    socket = await connect(client)
    texts = {
        name: (await command(socket, type=name))["error"]["message"]
        for name in TIMEOUT_MESSAGES
    }
    await socket.close()
    return texts


def test_every_command_has_a_reviewed_timeout_text() -> None:
    """A new command must decide what it says when its outcome is unknown."""
    assert set(COMMANDS) == set(TIMEOUT_MESSAGES)


async def test_timeout_texts(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Say that a change may have happened when its response never arrived."""
    assert await failure_texts(client, monkeypatch, TimeoutError()) == TIMEOUT_MESSAGES


async def test_connection_failure_texts(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Advise on the settings being edited, or on the saved device's network."""
    failure = OperationError(OWN_TEXT, kind=ErrorKind.CONNECTION)
    assert await failure_texts(client, monkeypatch, failure) == {
        name: CONNECTION_MESSAGES.get(name, UNREACHABLE) for name in TIMEOUT_MESSAGES
    }


@pytest.mark.parametrize(
    ("kind", "shown"),
    [(ErrorKind.TIMEOUT, TIMEOUT), (ErrorKind.CONFLICT, OWN_TEXT)],
)
async def test_operation_failure_texts(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    kind: ErrorKind,
    shown: str,
) -> None:
    """Only discovery replaces the text of every other failed operation."""
    failure = OperationError(OWN_TEXT, kind=kind)
    assert await failure_texts(client, monkeypatch, failure) == {
        **dict.fromkeys(TIMEOUT_MESSAGES, shown),
        "devices/discover": DISCOVERY_FAILED,
    }


@pytest.mark.parametrize(
    "failure",
    [
        OperationError(OWN_TEXT, kind=ErrorKind.VALIDATION),
        OperationError(OWN_TEXT, kind=ErrorKind.CONNECTION, outcome_unknown=True),
    ],
)
async def test_own_text_is_kept(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, failure: OperationError
) -> None:
    """Never replace advice about invalid input or about an unknown outcome."""
    assert await failure_texts(client, monkeypatch, failure) == dict.fromkeys(
        TIMEOUT_MESSAGES, OWN_TEXT
    )


@pytest.mark.parametrize("name", ["device/unknown", "", None, 7, ["devices/list"], {}])
async def test_unknown_command(client: TestClient, name: object) -> None:
    """Reject an unknown or malformed command name without closing the connection."""
    socket = await connect(client)
    response = await command(socket, type=name, device="SERIAL")
    assert response["error"] == {
        "code": "invalid_request",
        "message": "Invalid command or arguments.",
    }
    assert "result" in await command(socket, type="devices/list")
    await socket.close()
