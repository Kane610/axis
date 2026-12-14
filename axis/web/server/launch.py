"""Start the web server, print its private link, and open it on this computer."""

import ssl
import sys
from threading import Event, Thread
from typing import TYPE_CHECKING, Any
import webbrowser

from aiohttp import web

from axis.application.storage import DeviceRegistry
from axis.web.server.access import WebAccess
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


def _tls_context(certfile: Path, keyfile: Path | None) -> ssl.SSLContext:
    """Load the certificate and key that browsers will be shown."""
    context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
    context.load_cert_chain(certfile, keyfile)
    return context


def run_server(
    config_path: Path,
    port: int,
    access: WebAccess | None = None,
    certfile: Path | None = None,
    keyfile: Path | None = None,
) -> None:
    """Run the server and print its private URL.

    On this computer only, it also opens the URL in a browser if no existing tab
    connects. A server that other computers can reach only prints its URLs: the
    browser that should open them is on another computer.
    """
    access = access or WebAccess(port)
    tls = _tls_context(certfile, keyfile) if certfile is not None else None
    registry = DeviceRegistry(config_path)
    token = registry.web_access_token()
    client_connected = Event()
    urls = [f"{url}#{token}" for url in access.urls]

    def on_listening(_message: str) -> None:
        if not access.remote:
            print(f"Open this private URL in your browser: {urls[0]}", flush=True)  # noqa: T201
            Thread(
                target=_open_if_no_client, args=(urls[0], client_connected), daemon=True
            ).start()
            return
        print(  # noqa: T201
            "Open one of these private URLs in a browser on your network. "
            "Anyone with the URL can control your devices, so share it only with people you trust:",
            flush=True,
        )
        for url in urls:
            print(f"  {url}", flush=True)  # noqa: T201
        if not access.secure:
            print(  # noqa: T201
                "The connection is not encrypted; use it only on a network you trust.",
                flush=True,
            )

    options: dict[str, Any] = {"ssl_context": tls} if tls is not None else {}
    web.run_app(
        create_app(
            registry,
            token,
            port,
            client_connected,
            startup_discovery=True,
            startup_device_refresh=True,
            access=access,
        ),
        host=access.bind,
        port=port,
        print=on_listening,
        **options,
    )
