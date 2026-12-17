"""Test that results are plain JSON values without passwords or other credentials."""

from base64 import b64encode
from dataclasses import dataclass
from typing import TYPE_CHECKING
from unittest.mock import MagicMock
from urllib.parse import quote, quote_plus

import pytest

from axis.application import operations
from axis.models.pwdgrp_cgi import SecondaryGroup

if TYPE_CHECKING:
    from axis.application.records import DeviceRecord


@dataclass
class Payload:
    """A response with enum fields, nested secrets, and a private field."""

    status: SecondaryGroup
    data: object
    _internal: str = "private"

    @property
    def password(self) -> str:
        """Reject accidental property reflection."""
        raise AssertionError


async def test_serialization_redacts_nested_fields(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Dataclass fields and enums are JSON-ready and nested credentials disappear."""
    device.vapix.params.items.return_value = {
        "settings": Payload(
            SecondaryGroup.VIEWER,
            {
                "value": (True, None, 2, 1.5, b"text"),
                "Password": "hidden",
                "root.Network.UserName": "root",
                "secret": "hidden",
                "api_key": "hidden",
                "session": "hidden",
                "config": "hidden",
                "_private": "hidden",
                "user": "root",
                "url": "https://another:other-secret@camera/",
                "comment": f"credential: {record.config.password}",
            },
        )
    }.items()
    assert await operations.parameters(record) == {
        "settings": {
            "status": "viewer",
            "data": {
                "value": [True, None, 2, 1.5, "text"],
                "url": "https://[redacted]@camera/",
                "comment": "credential: [redacted]",
            },
        }
    }


@pytest.mark.parametrize("payload", [object(), Payload])
async def test_unknown_response_is_not_stringified(
    record: DeviceRecord, device: MagicMock, payload: object
) -> None:
    """Opaque objects and classes cannot leak their representations."""
    device.vapix.params.items.return_value = {"0": payload}.items()
    with pytest.raises(operations.OperationError, match="Unsupported device response"):
        await operations.parameters(record)


async def test_list_apis(record: DeviceRecord, device: MagicMock) -> None:
    """API entries use canonical dataclass/enum serialization."""
    device.vapix.api_discovery.values.return_value = [
        Payload(SecondaryGroup.VIEWER, {"version": "1.1", "token": "hidden"})
    ]
    assert await operations.list_apis(record) == [
        {"status": "viewer", "data": {"version": "1.1"}}
    ]


def test_public_normalization_credentials() -> None:
    """Public normalization redacts auth fields, encoded secrets, and URL user-info."""
    password = "s@fe p/ss"
    encoded = b64encode(f"root:{password}".encode()).decode()
    payload = {
        "rows": [
            {
                "PASSWORD": "hidden",
                "ToKeN": "hidden",
                "AuthHeader": "hidden",
                "nested.authentication": "hidden",
                "Cookie": "hidden",
                "root._private": "hidden",
                "raw": password,
                "quoted": quote(password, safe=""),
                "form": quote_plus(password),
                "basic": f"bAsIc {encoded}",
                "bearer": "Bearer abc",
                "url": "https://root:a@b@camera/",
                "user_url": "https://root@camera/",
            }
        ],
        f"key-{password}": "public",
    }
    assert operations.normalize_payload(payload, password) == {
        "rows": [
            {
                "raw": "[redacted]",
                "quoted": "[redacted]",
                "form": "[redacted]",
                "basic": "bAsIc [redacted]",
                "bearer": "Bearer [redacted]",
                "url": "https://[redacted]@camera/",
                "user_url": "https://[redacted]@camera/",
            }
        ],
        "key-[redacted]": "public",
    }


def test_public_normalization_malformed_data() -> None:
    """Public normalization exposes only OperationError for malformed objects."""
    payload: list[object] = []
    payload.append(payload)
    with pytest.raises(
        operations.OperationError, match="Invalid device response"
    ) as exc:
        operations.normalize_payload(payload)
    assert exc.value.__cause__ is None
    assert exc.value.__suppress_context__


def test_public_normalization_without_connection_password() -> None:
    """URLs and credential headers are protected even without known settings."""
    assert operations.normalize_payload(
        {
            "url": "http://other:password@camera/path",
            "header": "Basic dXNlcjpwYXNz",
            "AuthHeader": "hidden",
            "enabled": True,
        }
    ) == {
        "url": "http://[redacted]@camera/path",
        "header": "Basic [redacted]",
        "enabled": True,
    }


@pytest.mark.parametrize(
    "name",
    ["Basic Device Information", "Basic Device Info", "Basic configuration"],
)
async def test_api_names_are_not_basic_credentials(
    record: DeviceRecord, device: MagicMock, name: str
) -> None:
    """Keep ordinary API names intact through the same normalization as credentials."""
    device.vapix.api_discovery.values.return_value = [{"name": name}]
    assert await operations.list_apis(record) == [{"name": name}]


@pytest.mark.parametrize(
    "credentials",
    ["user:pass", "root:password", ":password", "user:", "us\u00e9r:p\u00e4ssword"],
)
@pytest.mark.parametrize("padded", [False, True])
def test_basic_credentials_remain_redacted(credentials: str, padded: bool) -> None:
    """Recognize real Basic credentials, including unpadded and Unicode values."""
    token = b64encode(credentials.encode()).decode()
    if not padded:
        token = token.rstrip("=")
    assert operations.normalize_payload(
        {"message": f"Credentials: bAsIc {token}", f"Basic {token}": "value"}
    ) == {
        "message": "Credentials: bAsIc [redacted]",
        "Basic [redacted]": "value",
    }


@pytest.mark.parametrize("operation", ["read", "parameters", "apis", "events"])
async def test_recursive_redaction_across_reads(
    record: DeviceRecord, device: MagicMock, operation: str
) -> None:
    """Every device read path uses the same public credential-safe normalization."""
    data = {
        "nested": [
            {
                "pAsSwOrD": "hidden",
                "AUTH": "hidden",
                "token": "hidden",
                "public": f"embedded={record.config.password}",
            }
        ]
    }
    if operation == "read":
        handler = MagicMock(initialized=True)
        handler.items.return_value = {"0": data}.items()
        device.vapix.interfaces.return_value = {"mqtt": handler}
        result = await operations.read_interface(record, "mqtt", "0")
    elif operation == "parameters":
        device.vapix.params.items.return_value = data.items()
        result = await operations.parameters(record)
    elif operation == "apis":
        device.vapix.api_discovery.values.return_value = [data]
        result = (await operations.list_apis(record))[0]
    else:
        device.vapix.event_instances.values.return_value = [data]
        result = (await operations.list_events(record))[0]
    assert result == {"nested": [{"public": "embedded=[redacted]"}]}
