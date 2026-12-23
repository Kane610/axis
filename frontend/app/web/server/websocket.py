"""Answer one WebSocket command and report its errors."""

import asyncio
import logging
import time
from typing import TYPE_CHECKING, Any

from app.application.diagnostics import count_device_requests
from app.application.errors import (
    ErrorKind,
    OperationError,
    StorageError,
    next_step,
)
from app.web.server.commands import _execute, _find_command
from app.web.server.coordination import COMMAND_TIMEOUT, _WebResult
from app.web.server.state import DEVICE_TIMED_OUT

if TYPE_CHECKING:
    from app.web.server.state import _Command, _Request

LOGGER = logging.getLogger(__name__)
TIMING_LOGGER = logging.getLogger("app.web.timing")
WEB_REQUEST_LOG = "open Device requests at the bottom of the device dialog"


async def _respond(request: _Request) -> None:
    """Answer one command unless its connection has closed."""
    socket = request.socket
    answer = _response(request)
    if TIMING_LOGGER.isEnabledFor(logging.DEBUG):
        started = time.perf_counter()
        with count_device_requests() as count:
            response = await answer
        TIMING_LOGGER.debug(
            "%s: %.0f ms, %d device requests, %s",
            _command_name(request.message.get("type")),
            (time.perf_counter() - started) * 1000,
            count.requests,
            response["error"]["code"] if "error" in response else "ok",
        )
    else:
        response = await answer
    if not socket.closed:
        try:
            await socket.send_json(response)
        except ConnectionError:
            LOGGER.debug("Web client disconnected before receiving a response.")


def _command_name(command: object) -> str:
    """Name a command for the log without repeating arbitrary client text."""
    if isinstance(command, str) and len(command) <= 64 and command.isprintable():
        return command
    return "invalid command"


def _error_text(command: _Command, err: OperationError) -> str:
    """Choose advice the user can act on, or the operation's text and a next step.

    The connection and timeout messages already say what to check, so only
    other failures get a next step.
    """
    if err.outcome_unknown:
        return str(err)
    if command.failure_message is not None and err.kind != ErrorKind.VALIDATION:
        return command.failure_message
    if err.kind == ErrorKind.CONNECTION and command.connection_message is not None:
        return command.connection_message
    if err.kind == ErrorKind.TIMEOUT:
        return DEVICE_TIMED_OUT
    hint = (
        None
        if err.kind == ErrorKind.CONNECTION
        else next_step(err, request_log=WEB_REQUEST_LOG)
    )
    return f"{err} {hint}" if hint else str(err)


async def _response(request: _Request) -> dict[str, Any]:
    """Run one command and build its response or a safe error."""
    request_id = request.message["id"]
    command = _find_command(request.message.get("type"))
    try:
        async with asyncio.timeout(COMMAND_TIMEOUT):
            result = await _execute(request)
    except StorageError as err:
        response = {"id": request_id, "error": {"code": "storage", "message": str(err)}}
    except OperationError as err:
        response = {
            "id": request_id,
            "error": {"code": err.kind.value, "message": _error_text(command, err)},
        }
        if err.outcome_unknown:
            response["error"]["outcome_unknown"] = True
    except ValueError:
        response = {
            "id": request_id,
            "error": {
                "code": "invalid_request",
                "message": "Invalid command or arguments.",
            },
        }
    except TimeoutError:
        response = {
            "id": request_id,
            "error": {
                "code": "timeout",
                "message": command.timeout_message,
            },
        }
    except Exception:  # noqa: BLE001 - prevent transport exceptions exposing secrets
        LOGGER.error("Unexpected web operation failure.")
        response = {
            "id": request_id,
            "error": {"code": "internal", "message": "Device request failed."},
        }
    else:
        if isinstance(result, _WebResult):
            response = {"id": request_id, "result": result.result}
            if result.cache_warning:
                response["cache_warning"] = result.cache_warning
        else:
            response = {"id": request_id, "result": result}
    return response
