"""Start the local server and open its private link in a browser."""

import sys
from threading import Event, Thread
from typing import TYPE_CHECKING
import webbrowser

from aiohttp import web

from axis.application.storage import DeviceRegistry
from axis.web.server.app import create_app

if TYPE_CHECKING:
    from pathlib import Path

BROWSER_RECONNECT_WAIT = 10.0


def _open_browser(url: str) -> None:
    try:
        opened = webbrowser.open(url)
    except OSError, webbrowser.Error:
        opened = False
    if not opened:
        print("Could not open a browser; use the private URL above.", file=sys.stderr)  # noqa: T201


def _open_if_no_client(url: str, client_connected: Event) -> None:
    if not client_connected.wait(BROWSER_RECONNECT_WAIT):
        _open_browser(url)


def run_server(config_path: Path, port: int) -> None:
    """Run the local server and open its private URL if no existing tab connects."""
    registry = DeviceRegistry(config_path)
    token = registry.web_access_token()
    client_connected = Event()
    url = f"http://127.0.0.1:{port}/#{token}"

    def on_listening(_message: str) -> None:
        print(f"Open this private URL in your browser: {url}", flush=True)  # noqa: T201
        Thread(
            target=_open_if_no_client, args=(url, client_connected), daemon=True
        ).start()

    web.run_app(
        create_app(
            registry,
            token,
            port,
            client_connected,
            startup_discovery=True,
            startup_device_refresh=True,
        ),
        host="127.0.0.1",
        port=port,
        print=on_listening,
    )
