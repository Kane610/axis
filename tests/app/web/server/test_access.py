"""Test which addresses browsers may use to reach the web server."""

from typing import TYPE_CHECKING

import pytest

from app.web import server
from app.web.server.access import AccessError, WebAccess

from tests.app.web.helpers import BUILD, TOKEN

if TYPE_CHECKING:
    from collections.abc import Callable
    from typing import Any

    from app.application.storage import DeviceRegistry

ALL_INTERFACES = "0.0.0.0"  # noqa: S104 - tests the opt-in home-network listener


def test_default_access_is_loopback_over_http() -> None:
    """Without options only 127.0.0.1 is accepted, over plain HTTP."""
    access = WebAccess.choose(8765)
    assert access == WebAccess(8765)
    assert access.authorities == {"127.0.0.1:8765"}
    assert access.origins == {"http://127.0.0.1:8765"}
    assert access.urls == ("http://127.0.0.1:8765/",)
    assert access.connect_sources() == "ws://127.0.0.1:8765"
    assert not access.remote


def test_specific_address_is_reachable_under_itself() -> None:
    """Listening on one network address accepts that address."""
    access = WebAccess.choose(8765, "192.0.2.10")
    assert access.hosts == ("192.0.2.10",)
    assert access.remote


def test_wildcard_needs_browser_names_and_keeps_loopback() -> None:
    """Every-interface listening names the hosts browsers use, plus 127.0.0.1."""
    with pytest.raises(AccessError, match="--allow-host"):
        WebAccess.choose(8765, ALL_INTERFACES)
    access = WebAccess.choose(
        8765, ALL_INTERFACES, (" Axis.Local ", "axis.local", "[2001:db8::1]")
    )
    assert access.hosts == ("axis.local", "2001:db8::1", "127.0.0.1")
    assert access.authorities == {
        "axis.local:8765",
        "[2001:db8::1]:8765",
        "127.0.0.1:8765",
    }
    assert access.urls[1] == "http://[2001:db8::1]:8765/"
    assert access.remote


def test_secure_access_uses_https_and_wss() -> None:
    """With a certificate, pages and WebSockets use encrypted schemes."""
    access = WebAccess.choose(8443, "192.0.2.10", secure=True)
    assert access.origins == {"https://192.0.2.10:8443"}
    assert access.connect_sources() == "wss://192.0.2.10:8443"


@pytest.mark.parametrize(("port", "secure"), [(80, False), (443, True)])
def test_default_ports_are_accepted_without_a_port(port: int, secure: bool) -> None:
    """Browsers leave out the scheme's default port in Host and Origin."""
    access = WebAccess.choose(port, "axis.local", secure=secure)
    scheme = "https" if secure else "http"
    assert access.authorities == {f"axis.local:{port}", "axis.local"}
    assert f"{scheme}://axis.local" in access.origins


@pytest.mark.parametrize("host", ["localhost", "::1"])
def test_loopback_names_are_local(host: str) -> None:
    """Loopback names other than 127.0.0.1 also serve only this computer."""
    assert not WebAccess.choose(8765, host).remote


@pytest.mark.parametrize(
    "host", ["http://axis.local", "axis.local:8765", "", "-axis", "a b"]
)
def test_invalid_names_are_refused(host: str) -> None:
    """Names with a scheme, port, or invalid characters are refused."""
    with pytest.raises(AccessError, match="leave out the scheme and port"):
        WebAccess.choose(8765, ALL_INTERFACES, (host,))


async def test_server_answers_only_the_allowed_names(
    aiohttp_client: Callable[..., Any], registry: DeviceRegistry
) -> None:
    """A home-network server accepts its names and still refuses others."""
    access = WebAccess.choose(8443, ALL_INTERFACES, ("axis.local",), secure=True)
    client = await aiohttp_client(
        server.create_app(registry, TOKEN, 8443, access=access)
    )
    response = await client.get("/", headers={"Host": "axis.local:8443"})
    assert response.status == 200
    assert (
        "connect-src 'self' wss://axis.local:8443 wss://127.0.0.1:8443;"
        in response.headers["Content-Security-Policy"]
    )
    assert (await client.get("/", headers={"Host": "127.0.0.1:8443"})).status == 200
    assert (await client.get("/", headers={"Host": "other.local:8443"})).status == 403
    headers = {"Host": "axis.local:8443", "Origin": "https://axis.local:8443"}
    socket = await client.ws_connect("/api/websocket", headers=headers)
    await socket.send_json({"token": TOKEN})
    assert await socket.receive_json() == {
        "type": "ready",
        "version": 1,
        "build": BUILD,
    }
    await socket.close()
    plain = {"Host": "axis.local:8443", "Origin": "http://axis.local:8443"}
    response = await client.get("/api/websocket", headers=plain)
    assert response.status == 403
