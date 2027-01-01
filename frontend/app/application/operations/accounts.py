"""List local accounts and create, change, or remove them."""

from dataclasses import replace
from typing import TYPE_CHECKING

from app.application.accounts import (
    _PRIVILEGES,
    AccountChange,
    AccountChangeResult,
    _validate_account,
    _validate_password,
    check_account_answer,
)
from app.application.errors import ErrorKind, OperationError, _failure

if TYPE_CHECKING:
    from app.application.records import DeviceRecord

from app.application.operations.connection import _device, _identity, normalize_payload


async def list_accounts(record: DeviceRecord) -> object:
    """List account names and privileges without passwords."""
    async with _device(record.config) as device:
        users = await device.vapix.users.list()
        return {
            username: normalize_payload(user, device.config.password)
            for username, user in users.items()
        }


async def change_account(
    record: DeviceRecord,
    action: str,
    username: str,
    password: str | None = None,
    privilege: str = "viewer",
    *,
    expected_serial: str | None = None,
) -> None:
    """Create, update, or delete an account without a separate review step.

    The CLI and web client should prepare an account change and use
    apply_account_change, which enforces authorization and target checks first.
    """
    _validate_account(action, username, privilege)
    _validate_password(action, password)
    async with _device(record.config) as device:
        if expected_serial is not None:
            await _identity(device)
            if device.vapix.serial_number.strip() != expected_serial:
                msg = "Connected device identity differs from the reviewed target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        users = await device.vapix.users.list()
        if action == "create":
            if username in users:
                msg = "Account already exists."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        elif username not in users:
            msg = "Account does not exist."
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        try:
            if action == "create":
                answer = await device.vapix.users.create(
                    username, pwd=password or "", sgrp=_PRIVILEGES[privilege]
                )
            elif action == "update":
                answer = await device.vapix.users.modify(
                    username, pwd=password, sgrp=_PRIVILEGES[privilege]
                )
            else:
                answer = await device.vapix.users.delete(username)
            check_account_answer(answer)
        except OperationError:
            raise
        except Exception as exc:  # noqa: BLE001 - no secrets or automatic write retries
            raise _failure(exc, outcome_unknown=True) from None


async def apply_account_change(
    record: DeviceRecord,
    intent: AccountChange,
    password: str | None = None,
    *,
    authorized: bool = False,
    confirmed: bool = False,
) -> AccountChangeResult:
    """Apply an approved account change after checking its device and password intent."""
    if authorized is not True:
        msg = "Account changes require explicit authorization."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    if intent.action == "delete" and confirmed is not True:
        msg = "Account deletion requires confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    if not intent.target.same_target(record.summary()):
        msg = "Reviewed device target changed; prepare and review the action again."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    if intent.password_change != (password is not None):
        msg = "Password input does not match the reviewed intention."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    snapshot = replace(record, config=replace(record.config))
    await change_account(
        snapshot,
        intent.action,
        intent.username,
        password,
        intent.privilege,
        expected_serial=intent.target.serial,
    )
    return AccountChangeResult(intent)
