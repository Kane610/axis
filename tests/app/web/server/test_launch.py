"""Test starting the server and opening the browser."""

import asyncio
import socket
from typing import TYPE_CHECKING
from unittest.mock import MagicMock

import pytest

from app.application.storage import DeviceRegistry
from app.web import server
from app.web.server import launch as server_launch
from app.web.server.access import WebAccess

from tests.app.web.helpers import HEADERS, TOKEN, connect

ALL_INTERFACES = "0.0.0.0"  # noqa: S104 - tests the opt-in home-network listener

if TYPE_CHECKING:
    from collections.abc import Callable
    from pathlib import Path
    from typing import Any


async def test_only_authenticated_clients_prevent_browser_launch(
    aiohttp_client: Callable[..., Any], registry: DeviceRegistry
) -> None:
    """A rejected connection must not count as an existing authorized tab."""
    event = server_launch.Event()
    client = await aiohttp_client(server.create_app(registry, TOKEN, 8765, event))
    invalid = await client.ws_connect("/api/websocket", headers=HEADERS)
    await invalid.send_json({"token": "wrong"})
    await invalid.receive()
    assert not event.is_set()
    socket = await connect(client)
    assert event.is_set()
    await socket.close()


async def test_existing_tab_reconnects_after_server_restart(
    aiohttp_client: Callable[..., Any],
    registry: DeviceRegistry,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """A retained token authenticates the tab after restart without opening a browser."""
    token = registry.web_access_token()
    first = await aiohttp_client(server.create_app(registry, token, 8765))
    socket = await first.ws_connect("/api/websocket", headers=HEADERS)
    await socket.send_json({"token": token})
    assert (await socket.receive_json())["type"] == "ready"
    await socket.close()
    await first.close()

    event = server_launch.Event()
    second_token = DeviceRegistry(registry.path).web_access_token()
    second = await aiohttp_client(
        server.create_app(registry, second_token, 8765, event)
    )
    browser = MagicMock()
    monkeypatch.setattr(server_launch, "_open_browser", browser)
    waiting = asyncio.create_task(
        asyncio.to_thread(
            server_launch._open_if_no_client, "http://127.0.0.1:8765/#test", event
        )
    )
    socket = await second.ws_connect("/api/websocket", headers=HEADERS)
    await socket.send_json({"token": token})
    assert (await socket.receive_json())["type"] == "ready"
    await asyncio.wait_for(waiting, timeout=1)
    browser.assert_not_called()
    await socket.close()


@pytest.mark.parametrize("connected", [True, False])
def test_open_browser_only_without_reconnected_client(
    monkeypatch: pytest.MonkeyPatch, connected: bool
) -> None:
    """Wait for a verified client before deciding whether to open the link."""
    event = MagicMock()
    event.wait.return_value = connected
    browser = MagicMock()
    monkeypatch.setattr(server_launch, "_open_browser", browser)
    server_launch._open_if_no_client("http://127.0.0.1:8765/#test-token", event)
    event.wait.assert_called_once_with(server_launch.BROWSER_RECONNECT_WAIT)
    if connected:
        browser.assert_not_called()
    else:
        browser.assert_called_once()


def test_slow_reconnecting_tab_prevents_browser_launch(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Allow a reconnect delayed beyond the previous three-second window."""
    event = MagicMock()
    event.wait.side_effect = lambda timeout: timeout >= 5
    browser = MagicMock()
    monkeypatch.setattr(server_launch, "_open_browser", browser)

    server_launch._open_if_no_client("http://127.0.0.1:8765/#test-token", event)

    browser.assert_not_called()


def test_server_starts_only_on_loopback(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], tmp_path: Path
) -> None:
    """Only after listening, print the private link and open it in a browser."""
    browser_thread = MagicMock()
    thread_factory = MagicMock(return_value=browser_thread)
    monkeypatch.setattr(server_launch, "Thread", thread_factory)
    runner = MagicMock(side_effect=lambda *args, **kwargs: kwargs["print"]("listening"))
    monkeypatch.setattr(server_launch.web, "run_app", runner)
    monkeypatch.setattr(
        server_launch.DeviceRegistry, "web_access_token", lambda _: "temporary-token"
    )
    server.run_server(tmp_path / "test", 8766)
    assert "http://127.0.0.1:8766/#temporary-token" in capsys.readouterr().out
    assert runner.call_args.kwargs["host"] == "127.0.0.1"
    assert runner.call_args.kwargs["port"] == 8766
    event = thread_factory.call_args.kwargs["args"][1]
    assert isinstance(event, server_launch.Event)
    thread_factory.assert_called_once_with(
        target=server_launch._open_if_no_client,
        args=("http://127.0.0.1:8766/#temporary-token", event),
        daemon=True,
    )
    browser_thread.start.assert_called_once()


@pytest.mark.parametrize(
    "failure",
    [False, OSError("no browser"), server_launch.webbrowser.Error("no browser")],
)
def test_browser_launch_failure(
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    failure: bool | Exception,
) -> None:
    """A failed browser launch leaves the printed link usable without exposing it again."""
    browser = MagicMock()
    if isinstance(failure, Exception):
        browser.side_effect = failure
    else:
        browser.return_value = failure
    monkeypatch.setattr(server_launch.webbrowser, "open", browser)
    server_launch._open_browser("http://127.0.0.1:8766/#private-token")
    browser.assert_called_once_with("http://127.0.0.1:8766/#private-token")
    assert "use the private URL above" in capsys.readouterr().err


def test_browser_launch_success(monkeypatch: pytest.MonkeyPatch) -> None:
    """The browser receives the complete private URL."""
    browser = MagicMock(return_value=True)
    monkeypatch.setattr(server_launch.webbrowser, "open", browser)
    server_launch._open_browser("http://127.0.0.1:8766/#private-token")
    browser.assert_called_once_with("http://127.0.0.1:8766/#private-token")


def test_server_does_not_open_browser_when_port_is_busy(
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    tmp_path: Path,
) -> None:
    """A bind failure must not launch a link to another process on that port."""
    thread_factory = MagicMock()
    monkeypatch.setattr(server_launch, "Thread", thread_factory)
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        listener.listen()
        port = listener.getsockname()[1]
        with pytest.raises(OSError, match=r"(?i)address already in use|only one usage"):
            server.run_server(tmp_path / "test", port)
    thread_factory.assert_not_called()
    assert "private URL" not in capsys.readouterr().out


def test_home_network_server_prints_urls_without_opening_a_browser(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], tmp_path: Path
) -> None:
    """A server for other computers lists its URLs and warns about plain HTTP."""
    thread_factory = MagicMock()
    monkeypatch.setattr(server_launch, "Thread", thread_factory)
    runner = MagicMock(side_effect=lambda *args, **kwargs: kwargs["print"]("listening"))
    monkeypatch.setattr(server_launch.web, "run_app", runner)
    monkeypatch.setattr(
        server_launch.DeviceRegistry, "web_access_token", lambda _: "temporary-token"
    )
    access = WebAccess.choose(8766, ALL_INTERFACES, ("axis.local",))
    server.run_server(tmp_path / "test", 8766, access)
    output = capsys.readouterr().out
    assert "  http://axis.local:8766/#temporary-token" in output
    assert "  http://127.0.0.1:8766/#temporary-token" in output
    assert "not encrypted" in output
    assert runner.call_args.kwargs["host"] == ALL_INTERFACES
    assert "ssl_context" not in runner.call_args.kwargs
    thread_factory.assert_not_called()


def test_secure_server_loads_the_certificate(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], tmp_path: Path
) -> None:
    """With a certificate the server listens over TLS and prints HTTPS URLs."""
    runner = MagicMock(side_effect=lambda *args, **kwargs: kwargs["print"]("listening"))
    monkeypatch.setattr(server_launch.web, "run_app", runner)
    context = MagicMock()
    create_context = MagicMock(return_value=context)
    monkeypatch.setattr(server_launch.ssl, "create_default_context", create_context)
    monkeypatch.setattr(
        server_launch.DeviceRegistry, "web_access_token", lambda _: "temporary-token"
    )
    access = WebAccess.choose(8443, "192.0.2.10", secure=True)
    cert, key = tmp_path / "cert.pem", tmp_path / "key.pem"
    server.run_server(tmp_path / "test", 8443, access, cert, key)
    create_context.assert_called_once_with(server_launch.ssl.Purpose.CLIENT_AUTH)
    context.load_cert_chain.assert_called_once_with(cert, key)
    assert runner.call_args.kwargs["ssl_context"] is context
    output = capsys.readouterr().out
    assert "https://192.0.2.10:8443/#temporary-token" in output
    assert "not encrypted" not in output
