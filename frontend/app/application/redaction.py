"""Hide login details in text and structured data before it is shown or stored."""

from base64 import b64decode
import json
import re
from typing import TYPE_CHECKING
from urllib.parse import quote, quote_plus

if TYPE_CHECKING:
    from collections.abc import Callable

REDACTED = "[redacted]"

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
# Names that hold one of these words, but only tell which one is meant. Add a
# name here to show it, instead of making the words above more exact.
_IDENTIFIERS = {
    "accesscontrollertoken",
    "accesspointtoken",
    "applyuserauthentication",
    "authenticationid",
    "credentialid",
    "sourcetoken",
    "targettoken",
}
_PASSWORDS = ("passphrase", "passwd", "password", "pwd")
# Names in front of a value, found without parsing: a body may be cut short.
# A JSON name and its colon, also when that JSON is a string in other JSON.
_JSON_NAME = re.compile(r'"(?P<name>(?:[^"\\]|\\.)*?)\\*"\s*:\s*')
# The start tag of an XML element that does not close itself.
_XML_TAG = re.compile(r"<(?P<tag>(?:[\w.\-]+:)?(?P<name>[\w.\-]+))(?:\s[^<>]*)?(?<!/)>")
# The name of a quoted value, such as an XML attribute. Like the next one it is
# only looked for where a name starts, so a long run of letters is read once.
_QUOTED_NAME = re.compile(r"""(?<![\w.\-])(?P<name>[\w.\-]+)\s*=\s*(?P<quote>["'])""")
# The name of a form field, a query parameter, or a "name=value" line, such as
# root.Image.I0.Enabled.
_FIELD_NAME = re.compile(
    r"""(?<![\w.\-\[\]%+])(?P<name>[\w.\-\[\]%+]+)[ \t]*=[ \t]*(?!["'])"""
)
_JSON = json.JSONDecoder(strict=False)


def _sensitive_key(key: str) -> bool:
    """Whether a field or parameter name looks like it holds a credential."""
    normalized = re.sub(r"[^a-z0-9]", "", key.lower())
    return normalized not in _IDENTIFIERS and any(
        part in normalized for part in _SENSITIVE
    )


def _redact_auth(match: re.Match[str]) -> str:
    if match[1].casefold() == "basic":
        token = match[2].rstrip("=")
        if len(token) % 4 == 1:  # Never whole, so the text was cut here.
            token = token[:-1]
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


def hide_passwords(value: object, password: str) -> object:
    """Hide only the passwords in JSON data, and the login password wherever it is.

    For an API whose other fields are there to be read and changed, also those
    that look like login details, such as a user name. A password that is empty
    stays empty, so it shows that there is none.
    """
    if isinstance(value, dict):
        return {
            key: REDACTED
            if item and isinstance(item, str) and _names_password(str(key))
            else hide_passwords(item, password)
            for key, item in value.items()
        }
    if isinstance(value, list):
        return [hide_passwords(item, password) for item in value]
    return _redact_text(value, password) if isinstance(value, str) else value


def _names_password(key: str) -> bool:
    return any(part in key.lower() for part in _PASSWORDS)


def redact_body(text: str) -> str:
    """Hide login details in a request or reply body, which may be cut short.

    A name that looks secret loses its value, whether it stands in JSON, XML, a
    form, or a "name=value" line, and also when the text ends inside the value.
    Files in an uploaded form are left out. JSON that is whole comes back
    without its spaces.
    """
    if text.lstrip().startswith(("{", "[")):
        try:
            shown = _redact_json(json.loads(text))
            return json.dumps(shown, ensure_ascii=False, separators=(",", ":"))
        except ValueError, RecursionError:
            pass
    text = _hide_uploads(text)
    text = _hide(text, _JSON_NAME, _json_end, f'"{REDACTED}"')
    text = _hide(text, _XML_TAG, _xml_end)
    text = _hide(text, _QUOTED_NAME, _quoted_end)
    text = _hide(text, _FIELD_NAME, _field_end)
    return _redact_text(text, "")


def _redact_json(value: object) -> object:
    if isinstance(value, dict):
        return {
            key: REDACTED if _sensitive_key(str(key)) else _redact_json(item)
            for key, item in value.items()
        }
    if isinstance(value, list):
        return [_redact_json(item) for item in value]
    return redact_body(value) if isinstance(value, str) else value


def _hide_uploads(text: str) -> str:
    """Leave out the files in a multipart form, and the values of secret fields."""
    boundary = text.partition("\r\n")[0]
    if not re.fullmatch(r"--\S+", boundary):
        return text
    parts = []
    for part in text.split(boundary):
        head, gap, content = part.partition("\r\n\r\n")
        name = re.search(r'[ ;]name="([^"]*)"', head)
        if "filename=" in head:
            content = "[file]\r\n"
        elif name and _sensitive_key(name[1]):
            content = f"{REDACTED}\r\n"
        parts.append(f"{head}{gap}{content}")
    return boundary.join(parts)


def _hide(
    text: str,
    names: re.Pattern[str],
    end: Callable[[re.Match[str]], int],
    mark: str = REDACTED,
) -> str:
    """Put ``mark`` in place of the value after each name that looks secret.

    ``end`` says where a name's value stops; a value that the text ends inside
    stops with it. The search goes on right after every other name, so a value
    may hold names of its own.
    """
    shown = []
    position = 0
    while found := names.search(text, position):
        shown.append(text[position : found.end()])
        position = found.end()
        if _sensitive_key(found["name"]):
            shown.append(mark)
            position = end(found)
    return "".join([*shown, text[position:]])


def _find_end(found: re.Match[str], stop: str) -> int:
    end = found.string.find(stop, found.end())
    return end if end >= 0 else len(found.string)


def _json_end(found: re.Match[str]) -> int:
    try:
        return _JSON.raw_decode(found.string, found.end())[1]
    except ValueError, RecursionError:
        return len(found.string)  # Cut or broken, so where it stops is not known.


def _xml_end(found: re.Match[str]) -> int:
    return _find_end(found, f"</{found['tag']}")


def _quoted_end(found: re.Match[str]) -> int:
    return _find_end(found, found["quote"])


def _field_end(found: re.Match[str]) -> int:
    value = re.split(r"[&\r\n]", found.string[found.end() :], maxsplit=1)[0]
    return found.end() + len(value)
