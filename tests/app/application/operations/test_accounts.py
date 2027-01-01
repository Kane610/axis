"""Test listing and changing device accounts, including changes the device refuses."""

import asyncio
from dataclasses import FrozenInstanceError, asdict, replace
import json
from typing import TYPE_CHECKING
from unittest.mock import MagicMock, patch

import pytest

from app.application import operations
from app.application.errors import ErrorKind, OperationError
from axis.errors import (
    Forbidden,
    RequestError,
    Unauthorized,
)
from axis.models.pwdgrp_cgi import SecondaryGroup, User

from tests.http_route_mock import Route

if TYPE_CHECKING:
    from app.application.records import DeviceRecord
    from axis.device import AxisDevice

    from tests.http_route_mock import HttpRouteMock


async def test_list_accounts(record: DeviceRecord, device: MagicMock) -> None:
    """Account listing exposes identifiers and role flags, never passwords."""
    assert await operations.list_accounts(record) == {
        "alice": {
            "id": "alice",
            "admin": False,
            "operator": False,
            "viewer": True,
            "ptz": False,
        }
    }


async def test_accounts_named_like_sensitive_fields(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Account identifiers are not mistaken for password or token field names."""
    device.vapix.users.list.return_value = {
        name: User(name, admin=False, operator=False, viewer=True, ptz=False)
        for name in ("password", "token", "username")
    }
    result = await operations.list_accounts(record)
    assert isinstance(result, dict)
    assert set(result) == {"password", "token", "username"}


@pytest.mark.parametrize(
    ("action", "username", "password", "privilege", "message"),
    [
        ("upsert", "alice", None, "viewer", "Unknown account action"),
        ("create", "", "valid", "viewer", "Username"),
        ("create", "a" * 15, "valid", "viewer", "Username"),
        ("create", "bad-name", "valid", "viewer", "Username"),
        ("create", "ålice", "valid", "viewer", "Username"),
        ("create", "bob", "valid", "superadmin", "Unknown account privilege"),
        ("create", "bob", None, "viewer", "requires a password"),
        ("create", "bob", "", "viewer", "Password must"),
        ("update", "alice", "a" * 65, "viewer", "Password must"),
        ("update", "alice", "\n", "viewer", "Password must"),
        ("update", "alice", "é", "viewer", "Password must"),
    ],
)
async def test_account_validation_before_network(
    record: DeviceRecord,
    device: MagicMock,
    action: str,
    username: str,
    password: str | None,
    privilege: str,
    message: str,
) -> None:
    """Unknown actions, invalid inputs, and unknown roles fail before connecting."""
    with pytest.raises(operations.OperationError, match=message):
        await operations.change_account(record, action, username, password, privilege)
    device.vapix.users.list.assert_not_awaited()


@pytest.mark.parametrize(
    ("privilege", "expected"),
    [
        ("viewer", SecondaryGroup.VIEWER),
        ("viewer_ptz", SecondaryGroup.VIEWER_PTZ),
        ("operator", SecondaryGroup.OPERATOR),
        ("operator_ptz", SecondaryGroup.OPERATOR_PTZ),
        ("admin", SecondaryGroup.ADMIN),
        ("admin_ptz", SecondaryGroup.ADMIN_PTZ),
    ],
)
async def test_create_account_privileges(
    record: DeviceRecord,
    device: MagicMock,
    privilege: str,
    expected: SecondaryGroup,
) -> None:
    """Each CLI privilege maps to the complete device secondary-group value."""
    await operations.change_account(record, "create", "bob", "new", privilege)
    device.vapix.users.create.assert_awaited_once_with("bob", pwd="new", sgrp=expected)
    device.vapix.users.modify.assert_not_awaited()


@pytest.mark.parametrize("password", [None, "updated", " " * 64])
async def test_update_account(
    record: DeviceRecord, device: MagicMock, password: str | None
) -> None:
    """Update can change just privileges without resetting the password."""
    await operations.change_account(record, "update", "alice", password, "operator")
    device.vapix.users.modify.assert_awaited_once_with(
        "alice", pwd=password, sgrp=SecondaryGroup.OPERATOR
    )
    device.vapix.users.create.assert_not_awaited()


async def test_delete_account(record: DeviceRecord, device: MagicMock) -> None:
    """Delete never calls create or modify."""
    await operations.change_account(record, "delete", "alice")
    device.vapix.users.delete.assert_awaited_once_with("alice")
    device.vapix.users.modify.assert_not_awaited()
    device.vapix.users.create.assert_not_awaited()


@pytest.mark.parametrize(
    ("action", "username", "message"),
    [
        ("create", "alice", "already exists"),
        ("update", "bob", "does not exist"),
        ("delete", "bob", "does not exist"),
    ],
)
async def test_account_existence_semantics(
    record: DeviceRecord, device: MagicMock, action: str, username: str, message: str
) -> None:
    """Create/update remain distinct even when the account existence disagrees."""
    with pytest.raises(operations.OperationError, match=message):
        await operations.change_account(record, action, username, "new")
    device.vapix.users.create.assert_not_awaited()
    device.vapix.users.modify.assert_not_awaited()
    device.vapix.users.delete.assert_not_awaited()


@pytest.mark.parametrize("status", [200, 401])
async def test_accounts_real_http_boundary(
    record: DeviceRecord,
    axis_device: AxisDevice,
    http_route_mock: HttpRouteMock,
    status: int,
) -> None:
    """Real handlers use the configured host, port, auth, and account parser."""
    record.config.host = axis_device.config.host
    record.config.port = axis_device.config.port
    record.config.auth_scheme = "basic"
    route = http_route_mock.post("/axis-cgi/pwdgrp.cgi", data={"action": "get"})
    assert isinstance(route, Route)
    route.respond(
        text='admin="alice"\noperator="alice"\nviewer="alice"\nptz="alice"',
        status_code=status,
    )
    if status == 401:
        with pytest.raises(operations.OperationError, match="Device operation failed"):
            await operations.list_accounts(record)
    else:
        assert await operations.list_accounts(record) == {
            "alice": {
                "id": "alice",
                "admin": True,
                "operator": True,
                "viewer": True,
                "ptz": True,
            }
        }
    assert route.call_count == 1
    assert route.calls.last.request.headers["Authorization"].startswith("Basic ")


@pytest.mark.parametrize("action", ["create", "update", "delete"])
def test_offline_account_intentions(
    record: DeviceRecord, device: MagicMock, action: str
) -> None:
    """Preparing an immutable intention neither connects nor contains credentials."""
    with patch.object(
        operations.connection, "ClientSession", side_effect=AssertionError
    ):
        intent = operations.prepare_account_change(record, action, "alice", "operator")
        preview = intent.preview()
    assert preview["status"] == "preview"
    assert preview["device"] == record.serial
    assert record.config.password not in json.dumps(asdict(intent))
    assert "root" not in json.dumps(asdict(intent))
    device.vapix.users.list.assert_not_awaited()
    with pytest.raises(FrozenInstanceError):
        intent.username = "bob"


@pytest.mark.parametrize(
    "updates",
    [
        {"action": "create", "password_change": False},
        {"action": "delete", "password_change": True},
        {"password_change": None},
        {"target": None},
    ],
)
def test_intent_rejects_invalid_password_or_target(
    record: DeviceRecord, updates: dict[str, object]
) -> None:
    """Invalid intentions cannot reach an adapter or execution boundary."""
    intent = operations.prepare_account_change(record, "update", "alice")
    with pytest.raises(OperationError) as caught:
        replace(intent, **updates)
    assert caught.value.kind is ErrorKind.VALIDATION


@pytest.mark.parametrize(
    ("action", "username", "password"),
    [("create", "bob", "new"), ("update", "alice", None), ("delete", "alice", None)],
)
async def test_apply_reviewed_intention(
    record: DeviceRecord,
    device: MagicMock,
    action: str,
    username: str,
    password: str | None,
) -> None:
    """Apply verifies live identity and returns only acknowledged canonical results."""
    device.vapix.serial_number = record.serial
    intent = operations.prepare_account_change(record, action, username, "operator")
    result = await operations.apply_account_change(
        record, intent, password, authorized=True, confirmed=True
    )
    assert result.payload() == {**intent.preview(), "status": "applied"}
    device.vapix.basic_device_info.update.assert_awaited_once()
    assert device.config.session.closed


@pytest.mark.parametrize(
    ("action", "authorized", "confirmed", "message"),
    [
        ("update", False, False, "authorization"),
        ("delete", True, False, "confirmation"),
    ],
)
async def test_apply_requires_explicit_intent(
    record: DeviceRecord,
    device: MagicMock,
    action: str,
    authorized: bool,
    confirmed: bool,
    message: str,
) -> None:
    """Shared execution does not rely on the CLI to enforce authorization/deletion."""
    intent = operations.prepare_account_change(record, action, "alice")
    with pytest.raises(OperationError, match=message):
        await operations.apply_account_change(
            record, intent, authorized=authorized, confirmed=confirmed
        )
    device.vapix.users.list.assert_not_awaited()


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("serial", "OTHER"),
        ("host", "other.local"),
        ("port", 8443),
        ("verify_ssl", True),
    ],
)
async def test_apply_rejects_target_changes(
    record: DeviceRecord, device: MagicMock, field: str, value: object
) -> None:
    """A changed address, identity, or transport policy invalidates prior review."""
    intent = operations.prepare_account_change(record, "update", "alice")
    setattr(record if field == "serial" else record.config, field, value)
    with pytest.raises(OperationError, match="target changed") as caught:
        await operations.apply_account_change(record, intent, authorized=True)
    assert caught.value.kind is ErrorKind.CONFLICT
    device.vapix.users.list.assert_not_awaited()


async def test_apply_allows_metadata_changes(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Renaming an alias cannot retarget an intention and need not invalidate it."""
    intent = operations.prepare_account_change(record, "update", "alice")
    record.alias = "Renamed"
    record.model = "Updated local label"
    device.vapix.serial_number = record.serial
    result = await operations.apply_account_change(record, intent, authorized=True)
    assert result.intent.target.alias == "Front"
    device.vapix.users.modify.assert_awaited_once()


@pytest.mark.parametrize(("change", "password"), [(False, "new"), (True, None)])
async def test_apply_rejects_unreviewed_password_changes(
    record: DeviceRecord, device: MagicMock, change: bool, password: str | None
) -> None:
    """Password input must agree with what the caller reviewed before connecting."""
    intent = operations.prepare_account_change(
        record, "update", "alice", password_change=change
    )
    with pytest.raises(OperationError, match="reviewed intention"):
        await operations.apply_account_change(record, intent, password, authorized=True)
    device.vapix.users.list.assert_not_awaited()


async def test_apply_rejects_wrong_live_device(
    record: DeviceRecord, device: MagicMock
) -> None:
    """An IP reused by another device cannot receive a reviewed account mutation."""
    intent = operations.prepare_account_change(record, "update", "alice")
    with pytest.raises(OperationError, match="identity differs") as caught:
        await operations.apply_account_change(record, intent, authorized=True)
    assert caught.value.kind is ErrorKind.CONFLICT
    assert not caught.value.outcome_unknown
    device.vapix.users.list.assert_not_awaited()
    device.vapix.users.modify.assert_not_awaited()
    assert device.config.session.closed


@pytest.mark.parametrize(
    ("failure", "kind", "uncertain"),
    [
        (TimeoutError("secret"), ErrorKind.TIMEOUT, True),
        (RequestError("secret"), ErrorKind.CONNECTION, True),
        (Unauthorized("secret"), ErrorKind.AUTHENTICATION, False),
        (Forbidden("secret"), ErrorKind.PERMISSION, False),
    ],
)
async def test_remote_write_outcome_and_no_retries(
    record: DeviceRecord,
    device: MagicMock,
    failure: Exception,
    kind: ErrorKind,
    uncertain: bool,
) -> None:
    """Lost acknowledgements are uncertain; definite rejections are not retried."""
    device.vapix.users.modify.side_effect = failure
    with pytest.raises(OperationError) as caught:
        await operations.change_account(record, "update", "alice")
    assert caught.value.kind is kind
    assert caught.value.outcome_unknown is uncertain
    assert ("outcome is unknown" in str(caught.value)) is uncertain
    assert "secret" not in str(caught.value)
    device.vapix.users.modify.assert_awaited_once()
    assert device.config.session.closed


@pytest.mark.parametrize(
    ("action", "method", "username", "password"),
    [
        ("create", "create", "bob", "new"),
        ("update", "modify", "alice", "new"),
        ("delete", "delete", "alice", None),
    ],
)
@pytest.mark.parametrize(
    ("answer", "message"),
    [
        ("Error:  invalid password.", "refused the password"),
        ("Error: account user name.", "refused the username"),
        ("Error: consult the system log file.", "system log"),
        (
            "<html><body>Error: malformed action operation, add.</body></html>",
            "system log",
        ),
    ],
)
async def test_refused_account_change_is_an_error(
    record: DeviceRecord,
    device: MagicMock,
    action: str,
    method: str,
    username: str,
    password: str | None,
    answer: str,
    message: str,
) -> None:
    """A refusal in a normal reply is never reported as an applied change."""
    getattr(device.vapix.users, method).return_value = answer
    with pytest.raises(OperationError, match=message) as caught:
        await operations.change_account(record, action, username, password)
    assert caught.value.kind is ErrorKind.OPERATION
    assert not caught.value.outcome_unknown


async def test_safe_mutation_failure_is_preserved(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Already categorized failures retain their explicit outcome metadata."""
    failure = OperationError("Safe failure", kind=ErrorKind.PERMISSION)
    device.vapix.users.modify.side_effect = failure
    with pytest.raises(OperationError) as caught:
        await operations.change_account(record, "update", "alice")
    assert caught.value is failure
    assert device.config.session.closed


async def test_cancelled_apply_closes_session_without_retry(
    record: DeviceRecord, device: MagicMock
) -> None:
    """Cancellation after dispatch propagates and releases resources, not success."""
    started = asyncio.Event()
    device.vapix.serial_number = record.serial

    async def modify(*args: object, **kwargs: object) -> None:
        started.set()
        await asyncio.Future()

    device.vapix.users.modify.side_effect = modify
    intent = operations.prepare_account_change(record, "update", "alice")
    task = asyncio.create_task(
        operations.apply_account_change(record, intent, authorized=True)
    )
    await started.wait()
    task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await task
    device.vapix.users.modify.assert_awaited_once()
    assert device.config.session.closed
