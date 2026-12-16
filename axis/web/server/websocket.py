"""Answer one WebSocket command and report its errors."""

import asyncio
import logging
import time
from typing import TYPE_CHECKING, Any

from axis.application.diagnostics import count_device_requests
from axis.application.errors import ErrorKind, OperationError, StorageError
from axis.web.server.commands import _execute
from axis.web.server.coordination import COMMAND_TIMEOUT, _WebResult

if TYPE_CHECKING:
    from axis.web.server.state import _Request

LOGGER = logging.getLogger(__name__)
TIMING_LOGGER = logging.getLogger("axis.web.timing")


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


async def _response(request: _Request) -> dict[str, Any]:
    """Run one command and build its response or a safe error."""
    message = request.message
    request_id = message["id"]
    is_discovery = message.get("type") == "devices/discover"
    try:
        async with asyncio.timeout(COMMAND_TIMEOUT):
            result = await _execute(request)
    except StorageError as err:
        response = {"id": request_id, "error": {"code": "storage", "message": str(err)}}
    except OperationError as err:
        error_message = str(err)
        if err.outcome_unknown:
            error_message = str(err)
        elif is_discovery and err.kind != ErrorKind.VALIDATION:
            error_message = "Device discovery failed. Check this computer's local network access and try again."
        elif (
            message.get("type")
            in (
                "devices/save",
                "device/configure",
                "devices/test-connection",
                "device/test-connection",
            )
            and err.kind == ErrorKind.CONNECTION
        ):
            error_message = "Cannot reach the device. Check the address, port, protocol, and certificate settings."
        elif err.kind == ErrorKind.CONNECTION and message.get("type") not in (
            "server/settings",
            "server/configure",
        ):
            error_message = (
                "Cannot reach the device. Check that it is powered on, that this "
                "computer can reach its network, and that its saved address and port are correct."
            )
        elif err.kind == ErrorKind.TIMEOUT:
            error_message = "The device did not respond in time. Check its connection and try again."
        response = {
            "id": request_id,
            "error": {"code": err.kind.value, "message": error_message},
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
                "message": (
                    "Device discovery timed out. Try again."
                    if is_discovery
                    else "ACAP scan is still running. Try again shortly."
                    if message.get("type") in ("acap/catalog", "acap/scan")
                    else "Browsing the folder timed out. Try again."
                    if message.get("type") == "server/browse-folders"
                    else "Restart outcome is unknown. Check the device before trying again."
                    if message.get("type") == "device/restart"
                    else "Firmware operation outcome is unknown. Check the device before trying again."
                    if message.get("type") == "device/firmware-action"
                    else "mDNS-SD change outcome is unknown. Refresh before trying again."
                    if message.get("type") == "device/mdnssd-setting"
                    else "mDNS-SD discovery outcome is unknown. Check the device before retrying."
                    if message.get("type") == "device/mdnssd-discover"
                    else "PIR sensitivity change outcome is unknown. Refresh before trying again."
                    if message.get("type") == "device/pir-sensitivity-set"
                    else "Port configuration outcome is unknown. Refresh before trying again."
                    if message.get("type") == "device/port-configuration-set"
                    else "Output change outcome is unknown. Refresh before trying again."
                    if message.get("type") == "device/port-state-set"
                    else "I/O port change outcome is unknown. Refresh before trying again."
                    if message.get("type") == "device/managed-port-set"
                    else "Application action outcome is unknown. Check the application before trying again."
                    if message.get("type") == "device/application-action"
                    else "Policy change outcome is unknown. Check the policy before trying again."
                    if message.get("type") == "device/application-policy-set"
                    else "License change outcome is unknown. Check the application before trying again."
                    if message.get("type") == "device/application-license-remove"
                    else "The device did not respond in time. Check its connection and try again."
                ),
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
