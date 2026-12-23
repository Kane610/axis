"""Hide login details in text and structured data before it is shown or stored."""

from base64 import b64decode
import re
from urllib.parse import quote, quote_plus

_SENSITIVE = (
    "password",
    "passwd",
    "pwd",
    "secret",
    "token",
    "credential",
    "auth",
    "cookie",
    "privatekey",
    "apikey",
    "accesskey",
    "passphrase",
    "username",
)


def _sensitive_key(key: str) -> bool:
    """Whether a field or parameter name looks like it holds a credential."""
    normalized = re.sub(r"[^a-z0-9]", "", key.lower())
    return any(part in normalized for part in _SENSITIVE)


def _redact_auth(match: re.Match[str]) -> str:
    if match[1].casefold() == "basic":
        token = match[2]
        try:
            credentials = b64decode(token + "=" * (-len(token) % 4), validate=True)
        except ValueError:
            return match[0]
        if b":" not in credentials:
            return match[0]
    return f"{match[1]} [redacted]"


def _redact_text(value: str, password: str) -> str:
    value = re.sub(r"(://)[^/\s]+@", r"\1[redacted]@", value)
    value = re.sub(
        r"(?i)\b(Basic|Bearer)\s+([A-Za-z0-9+/._~-]+={0,2})",
        _redact_auth,
        value,
    )
    if password:
        for secret in {password, quote(password, safe=""), quote_plus(password)}:
            value = value.replace(secret, "[redacted]")
    return value
