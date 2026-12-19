"""Guard the default behavior of `axis web` started without options.

Remote access is opt-in (``--bind``, ``--allow-host``, ``--certfile``). Without
those options the command must keep listening only on loopback over plain HTTP, reuse the saved
access token, print the same private link, and reject other hosts and origins.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any
from unittest.mock import MagicMock

from aiohttp import WSMsgType
from click.testing import CliRunner
import pytest

from app.cli.commands import Runtime, cli
from app.web import server
from app.web.server import launch as server_launch
from app.web.server.access import WebAccess

from tests.app.web.helpers import BUILD

if TYPE_CHECKING:
    from collections.abc import Callable, Iterator
    from pathlib import Path

    from aiohttp.test_utils import TestClient

AUTHORITY = "127.0.0.1:8765"


@pytest.fixture
def runtime(tmp_path: Path) -> Iterator[Runtime]:
    """Provide a private registry for the command."""
    value = Runtime(config_path=tmp_path / "devices.toml")
    with value.runner:
        yield value


def start(
    runtime: Runtime, monkeypatch: pytest.MonkeyPatch
) -> tuple[MagicMock, MagicMock, str]:
    """Run `axis web` without options and capture how the server starts."""
    monkeypatch.setattr(server_launch, "Thread", MagicMock())
    create_app = MagicMock(wraps=server.create_app)
    monkeypatch.setattr(server_launch, "create_app", create_app)
    run_app = MagicMock(
        side_effect=lambda *_args, **kwargs: kwargs["print"]("listening")
    )
    monkeypatch.setattr(server_launch.web, "run_app", run_app)
    result = CliRunner().invoke(cli, ["web"], obj=runtime)
    assert result.exit_code == 0, result.output
    return create_app, run_app, result.output


def test_default_start_listens_on_loopback_over_http(
    runtime: Runtime, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Without options the server listens on 127.0.0.1:8765 without TLS."""
    create_app, run_app, output = start(runtime, monkeypatch)
    token = runtime.registry.web_access_token()

    assert set(run_app.call_args.kwargs) == {"host", "port", "print"}
    assert run_app.call_args.kwargs["host"] == "127.0.0.1"
    assert run_app.call_args.kwargs["port"] == 8765
    assert f"http://{AUTHORITY}/#{token}" in output
    args, kwargs = create_app.call_args
    assert args[1:3] == (token, 8765)
    assert kwargs == {
        "startup_discovery": True,
        "startup_device_refresh": True,
        "access": WebAccess(8765),
    }
    assert kwargs["access"].authorities == {AUTHORITY}
    assert kwargs["access"].origins == {f"http://{AUTHORITY}"}
    assert not kwargs["access"].remote


def test_default_start_reuses_the_saved_token(
    runtime: Runtime, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Restarting keeps the same private link, so open tabs and bookmarks work."""
    _, _, first = start(runtime, monkeypatch)
    _, _, second = start(runtime, monkeypatch)
    token = runtime.registry.web_access_token()

    assert f"http://{AUTHORITY}/#{token}" in first
    assert f"http://{AUTHORITY}/#{token}" in second


@pytest.fixture
async def client(aiohttp_client: Callable[..., Any], runtime: Runtime) -> TestClient:
    """Start the app the default command creates, without startup reads."""
    token = runtime.registry.web_access_token()
    return await aiohttp_client(server.create_app(runtime.registry, token, 8765))


@pytest.mark.parametrize(
    "host",
    [
        "localhost:8765",
        "[::1]:8765",
        "0.0.0.0:8765",
        "127.0.0.1:8766",
        "127.0.0.1",
        "camera-server.example:8765",
    ],
)
async def test_default_app_accepts_only_the_loopback_authority(
    client: TestClient, host: str
) -> None:
    """Pages are served only to the exact loopback address and port."""
    assert (await client.get("/", headers={"Host": AUTHORITY})).status == 200
    assert (await client.get("/", headers={"Host": host})).status == 403


async def test_default_app_restricts_connections_to_loopback(
    client: TestClient,
) -> None:
    """The page may only open a plain WebSocket back to the loopback address."""
    response = await client.get("/", headers={"Host": AUTHORITY})
    policy = response.headers["Content-Security-Policy"]
    assert f"connect-src 'self' ws://{AUTHORITY};" in policy


@pytest.mark.parametrize(
    "origin",
    [
        "http://localhost:8765",
        "https://127.0.0.1:8765",
        "http://127.0.0.1:8766",
        "http://camera-server.example:8765",
    ],
)
async def test_default_app_accepts_only_the_loopback_origin(
    client: TestClient, runtime: Runtime, origin: str
) -> None:
    """Only a page from the loopback origin can use the API, with the saved token."""
    rejected = await client.get(
        "/api/websocket", headers={"Host": AUTHORITY, "Origin": origin}
    )
    assert rejected.status == 403

    socket = await client.ws_connect(
        "/api/websocket",
        headers={"Host": AUTHORITY, "Origin": f"http://{AUTHORITY}"},
    )
    await socket.send_json({"token": runtime.registry.web_access_token()})
    message = await socket.receive()
    assert message.type == WSMsgType.TEXT
    assert message.json() == {"type": "ready", "version": 1, "build": BUILD}
    await socket.close()
