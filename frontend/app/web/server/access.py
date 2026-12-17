"""Decide which addresses browsers may use to reach the web server.

By default the server listens on 127.0.0.1 and only answers requests whose
``Host`` and ``Origin`` name that address, which stops other web pages from
reaching it through DNS rebinding. Serving other computers on the home network
is opt-in: the person chooses the address to listen on and the names browsers
will use, and the same checks then accept exactly those names.
"""

from dataclasses import dataclass
import ipaddress
import re

LOOPBACK = "127.0.0.1"
_HOST_NAME = re.compile(r"^(?=.{1,253}$)[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?$")


class AccessError(ValueError):
    """The requested listening address or browser names cannot be used."""


def _address(value: str) -> ipaddress.IPv4Address | ipaddress.IPv6Address | None:
    try:
        return ipaddress.ip_address(value)
    except ValueError:
        return None


def _normalize_host(value: str) -> str:
    """Return a host name or IP address as browsers send it, or raise AccessError."""
    text = value.strip()
    if text.startswith("[") and text.endswith("]"):
        text = text[1:-1]
    address = _address(text)
    if address is not None:
        return str(address)
    if not _HOST_NAME.fullmatch(text):
        msg = f"{value!r} is not a host name or IP address; leave out the scheme and port."
        raise AccessError(msg)
    return text.lower()


def _authority(host: str, port: int) -> str:
    address = _address(host)
    return f"[{host}]:{port}" if address and address.version == 6 else f"{host}:{port}"


@dataclass(frozen=True, slots=True)
class WebAccess:
    """Where the server listens and which names browsers may use to reach it."""

    port: int
    bind: str = LOOPBACK
    hosts: tuple[str, ...] = (LOOPBACK,)
    secure: bool = False

    @classmethod
    def choose(
        cls,
        port: int,
        bind: str = LOOPBACK,
        allowed_hosts: tuple[str, ...] = (),
        *,
        secure: bool = False,
    ) -> WebAccess:
        """Work out the browser names for a listening address.

        A specific address is reachable under itself; a wildcard address such
        as 0.0.0.0 needs the names browsers will use. A wildcard or IPv4
        loopback listener also answers browsers on this computer at 127.0.0.1.
        """
        listen = _normalize_host(bind)
        address = _address(listen)
        wildcard = address is not None and address.is_unspecified
        hosts = [_normalize_host(host) for host in allowed_hosts]
        if not hosts:
            if wildcard:
                msg = "Name the address browsers will use with --allow-host when listening on every interface."
                raise AccessError(msg)
            hosts.append(listen)
        if wildcard or listen == LOOPBACK:
            hosts.append(LOOPBACK)
        return cls(port, listen, tuple(dict.fromkeys(hosts)), secure)

    @property
    def scheme(self) -> str:
        """Return the page scheme browsers use."""
        return "https" if self.secure else "http"

    @property
    def remote(self) -> bool:
        """Return whether browsers on other computers can reach the server."""
        address = _address(self.bind)
        return not (address is not None and address.is_loopback) and (
            self.bind != "localhost"
        )

    @property
    def authorities(self) -> frozenset[str]:
        """Return the accepted ``Host`` header values."""
        accepted = {_authority(host, self.port) for host in self.hosts}
        if self.port == (443 if self.secure else 80):
            accepted.update(
                _authority(host, self.port).rsplit(":", 1)[0] for host in self.hosts
            )
        return frozenset(accepted)

    @property
    def origins(self) -> frozenset[str]:
        """Return the accepted ``Origin`` header values."""
        return frozenset(f"{self.scheme}://{value}" for value in self.authorities)

    @property
    def urls(self) -> tuple[str, ...]:
        """Return the page address for each browser name, in the order given."""
        return tuple(
            f"{self.scheme}://{_authority(host, self.port)}/" for host in self.hosts
        )

    def connect_sources(self) -> str:
        """Return the WebSocket sources the page may connect to."""
        scheme = "wss" if self.secure else "ws"
        return " ".join(
            f"{scheme}://{_authority(host, self.port)}" for host in self.hosts
        )
