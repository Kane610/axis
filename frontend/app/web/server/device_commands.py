"""Answer commands that read or change one saved device.

``DEVICE_COMMANDS`` holds one entry for each command. Entries made with
``_read`` share identical reads that overlap and can save their result as a
view. Entries made with ``_change`` discard the reads that a change outdates.
"""
# The table looks each operation up when it runs, so tests can replace it.
# ruff: noqa: PLW0108

import asyncio
import json
from typing import TYPE_CHECKING, Any

from aiohttp import web

from app.application import operations
from app.application.errors import ErrorKind, OperationError, StorageError
from app.web.server.coordination import _WebResult
from app.web.server.state import _Command, _Request
from app.web.server.view_cache import (
    _read_device_cache,
    _save_view_cache,
)

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

    from app.application.records import DeviceRecord
    from app.web.server.state import _ServerState

    type Message = dict[str, Any]


def _read(
    operation: Callable[..., Awaitable[object]],
    *,
    arguments: Callable[[Message], tuple[str, ...]] | None = None,
    view: str | None = None,
) -> _Command:
    """Make a command that reads from a device.

    ``arguments`` takes what the read needs from the message. ``operation``
    receives the device followed by those arguments, and only requests with the
    same arguments share one read. ``view`` saves the result under that name.
    """

    async def run(request: _Request) -> object:
        server, record = request.server, request.device()
        values = arguments(request.message) if arguments is not None else ()

        async def read() -> object:
            return await server.reads.read_device(lambda: operation(record, *values))

        return await server.reads.run(
            record.serial,
            request.message["type"],
            values,
            read,
            _view_saver(request, record, values, view) if view is not None else None,
        )

    return _Command(run)


def _change(
    operation: Callable[[DeviceRecord, Message], Awaitable[object]],
    timeout_message: str,
    *,
    exclusive: bool = False,
    forget_views: bool = False,
) -> _Command:
    """Make a command that changes a device.

    ``operation`` checks the message and its confirmation. An ``exclusive``
    change is refused while another change to the same device is running.
    ``forget_views`` removes the device's saved views first.
    """

    async def run(request: _Request) -> object:
        server, record = request.server, request.device()

        async def change() -> object:
            if forget_views:
                await asyncio.to_thread(server.cache.invalidate_device, record.serial)
            return await operation(record, request.message)

        return await server.reads.mutate(record.serial, change, exclusive=exclusive)

    return _Command(run, timeout_message)


def _view_saver(
    request: _Request, record: DeviceRecord, values: tuple[str, ...], view: str
) -> Callable[[object], Awaitable[object]]:
    """Save a read's result so the view can be shown before the next read."""
    server = request.server

    async def save(result: object) -> object:
        if view == "health" and isinstance(result, dict):
            await _note_health(
                server, record, (request.message["type"], *values), result
            )
        return await _save_view_cache(server.cache, record.serial, view, result)

    return save


async def _note_health(
    server: _ServerState,
    record: DeviceRecord,
    read: tuple[str, ...],
    health: dict[str, Any],
) -> None:
    """Discard other reads if the device was replaced or has new firmware."""
    try:
        cached = await asyncio.to_thread(server.cache.read)
    except StorageError:
        previous = None
    else:
        previous = cached["devices"].get(record.serial, {}).get("health")
    if (
        isinstance(previous, dict)
        and isinstance(previous.get("data"), dict)
        and any(
            previous["data"].get(field) != health.get(field)
            for field in ("serial", "product", "model", "firmware_version")
        )
    ):
        server.reads.invalidate_locked(record.serial, (record.serial, *read))
    if health.get("serial") == record.serial:
        server.startup_errors.pop(record.serial, None)


async def _read_saved_views(request: _Request) -> object:
    """Return the saved views of a device without contacting it."""
    server, record = request.server, request.device()

    async def read() -> object:
        return await _read_device_cache(server.cache, record)

    return await server.reads.run(
        record.serial, "device/cache", (), read, clear_sensitive=True
    )


def _interface_name(message: Message) -> tuple[str]:
    name = message.get("name")
    if not isinstance(name, str) or not name:
        raise ValueError
    return (name,)


def _mdnssd_property(message: Message) -> tuple[str]:
    field = message.get("field")
    if not isinstance(field, str) or field not in ("enabled", "friendly_name"):
        raise ValueError
    return (field,)


def _probe(message: Message) -> tuple[str, str, str, str]:
    """Take a JSON API probe's values; the operation checks what they contain."""
    path, method = message.get("path"), message.get("method")
    api_version, params = message.get("api_version"), message.get("params")
    if (
        not isinstance(path, str)
        or not isinstance(method, str)
        or not isinstance(api_version, str)
        or (params is not None and not isinstance(params, dict))
    ):
        raise ValueError
    # Parameters travel as sorted JSON so identical probes share one read.
    return path, method, api_version, json.dumps(params, sort_keys=True)


def _service_call(message: Message) -> tuple[str, str, str]:
    """Take a call to a device service; the operation knows its methods."""
    service, method = message.get("service"), message.get("method")
    arguments = message.get("arguments")
    if (
        not isinstance(service, str)
        or not isinstance(method, str)
        or (arguments is not None and not isinstance(arguments, dict))
    ):
        raise ValueError
    # Arguments travel as sorted JSON so identical calls share one read.
    return service, method, json.dumps(arguments, sort_keys=True)


def _configuration_resource(message: Message) -> tuple[str, str, str]:
    api_id, version, resource = (
        message.get("api_id"),
        message.get("version"),
        message.get("resource"),
    )
    if (
        not isinstance(api_id, str)
        or not api_id
        or not isinstance(version, str)
        or not version
        or not isinstance(resource, str)
        or resource not in ("rest_api", "doc", "model", "rest_openapi")
    ):
        raise ValueError
    return api_id, version, resource


async def _health(record: DeviceRecord) -> object:
    return operations.normalize_payload(await operations.read_health(record))


async def _architecture(record: DeviceRecord) -> object:
    return operations.normalize_payload(await operations.read_architecture(record))


async def _discover_mdnssd(record: DeviceRecord, message: Message) -> object:
    services, seconds = message.get("services"), message.get("scan_seconds")
    if (
        not isinstance(services, list)
        or not all(isinstance(service, str) for service in services)
        or type(seconds) is not int
        or not 1 <= seconds <= 15
        or message.get("confirmed") is not True
    ):
        msg = "mDNS-SD discovery requires valid services, duration and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    return await operations.discover_mdnssd(record, services, seconds, confirmed=True)


async def _firmware_action(record: DeviceRecord, message: Message) -> None:
    action, previous, mode = (
        message.get("action"),
        message.get("previous"),
        message.get("mode", "soft"),
    )
    if (
        action not in ("commit", "rollback", "purge", "stop_auto", "factory_default")
        or not isinstance(previous, dict)
        or mode not in ("soft", "hard")
        or message.get("confirmed") is not True
    ):
        msg = "Firmware action requires valid options and explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.firmware_action(
        record, action, previous, mode=mode, confirmed=True
    )


async def _application_action(record: DeviceRecord, message: Message) -> None:
    action = message.get("action")
    package = message.get("package")
    version = message.get("version")
    status = message.get("status")
    if (
        action not in ("start", "stop", "restart", "remove")
        or not isinstance(package, str)
        or not isinstance(version, str)
        or not isinstance(status, str)
        or message.get("confirmed") is not True
    ):
        msg = "Application actions require a valid target and explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.control_application(
        record, action, package, version, status, confirmed=True
    )


async def _set_application_policy(record: DeviceRecord, message: Message) -> None:
    previous, value = message.get("previous"), message.get("value")
    if (
        type(previous) is not bool
        or type(value) is not bool
        or message.get("confirmed") is not True
    ):
        msg = "Policy changes require confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.set_application_policy(record, previous, value, confirmed=True)


async def _remove_application_license(record: DeviceRecord, message: Message) -> None:
    package, version, status, license_status = (
        message.get("package"),
        message.get("version"),
        message.get("status"),
        message.get("license_status"),
    )
    if (
        not isinstance(package, str)
        or not isinstance(version, str)
        or not isinstance(status, str)
        or not isinstance(license_status, str)
        or message.get("confirmed") is not True
    ):
        msg = "License changes require confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.manage_application_license(
        record, package, version, status, license_status, confirmed=True
    )


async def _restart(record: DeviceRecord, message: Message) -> None:
    if message.get("confirmed") is not True:
        msg = "Device restart requires explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.restart_device(record, confirmed=True)


async def _set_mdnssd_setting(record: DeviceRecord, message: Message) -> None:
    field, previous, value = (
        message.get("field"),
        message.get("previous"),
        message.get("value"),
    )
    if (
        not isinstance(field, str)
        or not isinstance(previous, dict)
        or message.get("confirmed") is not True
    ):
        msg = "mDNS-SD changes require valid settings and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.set_mdnssd_setting(record, field, previous, value, confirmed=True)


async def _set_pir_sensitivity(record: DeviceRecord, message: Message) -> None:
    sensor_id = message.get("sensor_id")
    previous = message.get("previous")
    sensitivity = message.get("sensitivity")
    if (
        type(sensor_id) is not int
        or not isinstance(previous, (int, float))
        or isinstance(previous, bool)
        or not isinstance(sensitivity, (int, float))
        or isinstance(sensitivity, bool)
        or message.get("confirmed") is not True
    ):
        msg = "PIR sensitivity changes require valid values and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.set_pir_sensitivity(
        record, sensor_id, previous, sensitivity, confirmed=True
    )


async def _start_siren_and_light(record: DeviceRecord, message: Message) -> object:
    if message.get("confirmed") is not True:
        msg = "Starting a siren or light requires confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    return await operations.start_siren_and_light(
        record,
        pattern=message.get("pattern"),
        intensity=message.get("intensity"),
        duration=message.get("duration"),
        priority=message.get("priority"),
        profile=message.get("profile"),
    )


async def _stop_siren_and_light(record: DeviceRecord, message: Message) -> None:
    if message.get("confirmed") is not True:
        msg = "Stopping a siren or light requires confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.stop_siren_and_light(
        record,
        siren_id=message.get("siren_id"),
        light_id=message.get("light_id"),
        profile=message.get("profile"),
        stop_all=message.get("all", False),
    )


# Each Siren and light configuration action: its shared operation, the message
# fields it needs, and the fields it may take.
SIREN_CONFIG_ACTIONS: dict[str, tuple[str, tuple[str, ...], tuple[str, ...]]] = {
    "add-profile": (
        "add_siren_light_profile",
        ("profile",),
        ("description", "resume_on_startup"),
    ),
    "add-profile-function": (
        "add_siren_light_profile_function",
        ("profile", "function", "pattern"),
        ("settings",),
    ),
    "change-profile-function": (
        "change_siren_light_profile_function",
        ("profile", "function", "setting", "value"),
        (),
    ),
    "change-task": (
        "change_siren_light_task",
        ("function", "task_id", "setting", "value"),
        (),
    ),
    "health-check": ("check_siren_light_health", ("function",), ()),
    "maintenance": ("set_siren_light_maintenance_mode", ("running",), ("seconds",)),
    "remove-profile": ("remove_siren_light_profile", ("profile",), ()),
    "remove-profile-function": (
        "remove_siren_light_profile_function",
        ("profile", "function"),
        (),
    ),
    "set-default-beam-shape": (
        "set_siren_light_default_beam_shape",
        ("function", "beam_shape"),
        (),
    ),
    "start-pattern": (
        "start_siren_light_pattern",
        ("function", "pattern"),
        ("settings", "start_at"),
    ),
    "start-profile": ("start_siren_light_profile", ("profile",), ("start_at",)),
    "stop": (
        "stop_siren_light_tasks",
        (),
        ("function", "task_id", "profile", "stop_all"),
    ),
}


async def _siren_config(record: DeviceRecord, message: Message) -> object:
    """Send one confirmed Siren and light configuration action."""
    entry = SIREN_CONFIG_ACTIONS.get(str(message.get("action")))
    if entry is None or message.get("confirmed") is not True:
        msg = "Siren and light changes require a known action and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    name, required, optional = entry
    if any(key not in message for key in required):
        msg = "The action needs: " + ", ".join(required) + "."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    fields = {key: message[key] for key in (*required, *optional) if key in message}
    return await getattr(operations, name)(record, **fields)


async def _change_service(record: DeviceRecord, message: Message) -> object:
    """Send one confirmed call that changes a device through one of its services."""
    service, method = message.get("service"), message.get("method")
    if (
        not isinstance(service, str)
        or not isinstance(method, str)
        or message.get("confirmed") is not True
    ):
        msg = "A change needs a service, a method and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    return await operations.change_device_service(
        record, service, method, message.get("arguments")
    )


async def _set_managed_port(record: DeviceRecord, message: Message) -> None:
    port_id, previous, settings = (
        message.get("port_id"),
        message.get("previous"),
        message.get("settings"),
    )
    if (
        not isinstance(port_id, str)
        or not isinstance(previous, dict)
        or not isinstance(settings, dict)
        or message.get("confirmed") is not True
    ):
        msg = "I/O port changes require valid values and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.set_managed_port(
        record, port_id, previous, settings, confirmed=True
    )


async def _set_port_configuration(record: DeviceRecord, message: Message) -> None:
    port_id = message.get("port_id")
    previous = message.get("previous")
    configurable = message.get("configurable")
    settings = message.get("settings")
    if (
        not isinstance(port_id, str)
        or not isinstance(previous, dict)
        or type(configurable) is not bool
        or not isinstance(settings, dict)
        or message.get("confirmed") is not True
    ):
        msg = "Port configuration changes require valid values and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.set_port_configuration(
        record, port_id, previous, configurable, settings, confirmed=True
    )


async def _set_port_state(record: DeviceRecord, message: Message) -> None:
    port_id = message.get("port_id")
    previous, active = message.get("previous"), message.get("active")
    if (
        not isinstance(port_id, str)
        or type(previous) is not bool
        or type(active) is not bool
        or message.get("confirmed") is not True
    ):
        msg = "Output changes require valid values and confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    await operations.set_port_state(record, port_id, previous, active, confirmed=True)


DEVICE_COMMANDS = {
    "device/cache": _Command(_read_saved_views),
    "device/apis": _read(lambda record: operations.list_apis(record), view="apis"),
    "device/application-policy": _read(
        lambda record: operations.application_policy(record),
        view="policy",
    ),
    "device/application-sdks": _read(
        lambda record: operations.application_sdks(record),
    ),
    "device/application-support": _read(
        lambda record: operations.application_support(record),
    ),
    "device/applications": _read(
        lambda record: operations.list_applications(record),
        view="applications",
    ),
    "device/architecture": _read(_architecture),
    "device/configuration-resource": _read(
        lambda record, api_id, version, resource: (
            operations.read_configuration_resource(record, api_id, version, resource)
        ),
        arguments=_configuration_resource,
    ),
    "device/firmware": _read(lambda record: operations.read_firmware(record)),
    "device/health": _read(_health, view="health"),
    "device/interfaces": _read(
        lambda record: operations.list_interfaces(record),
        view="interfaces",
    ),
    "device/mdnssd-property": _read(
        lambda record, field: operations.read_mdnssd_property(record, field),
        arguments=_mdnssd_property,
    ),
    "device/port-states": _read(lambda record: operations.read_port_states(record)),
    "device/probe": _read(
        lambda record, path, method, api_version, params: operations.probe_json_api(
            record, path, method, api_version, json.loads(params)
        ),
        arguments=_probe,
    ),
    "device/read": _read(
        lambda record, name: operations.read_interface(record, name),
        arguments=_interface_name,
    ),
    "device/service-read": _read(
        lambda record, service, method, arguments: operations.read_device_service(
            record, service, method, json.loads(arguments)
        ),
        arguments=_service_call,
    ),
    "device/application-action": _change(
        _application_action,
        "Application action outcome is unknown. Check the application before trying again.",
    ),
    "device/application-license-remove": _change(
        _remove_application_license,
        "License change outcome is unknown. Check the application before trying again.",
    ),
    "device/application-policy-set": _change(
        _set_application_policy,
        "Policy change outcome is unknown. Check the policy before trying again.",
    ),
    "device/firmware-action": _change(
        _firmware_action,
        "Firmware operation outcome is unknown. Check the device before trying again.",
        exclusive=True,
        forget_views=True,
    ),
    "device/managed-port-set": _change(
        _set_managed_port,
        "I/O port change outcome is unknown. Refresh before trying again.",
    ),
    "device/mdnssd-discover": _change(
        _discover_mdnssd,
        "mDNS-SD discovery outcome is unknown. Check the device before retrying.",
        exclusive=True,
    ),
    "device/mdnssd-setting": _change(
        _set_mdnssd_setting,
        "mDNS-SD change outcome is unknown. Refresh before trying again.",
        exclusive=True,
    ),
    "device/pir-sensitivity-set": _change(
        _set_pir_sensitivity,
        "PIR sensitivity change outcome is unknown. Refresh before trying again.",
    ),
    "device/port-configuration-set": _change(
        _set_port_configuration,
        "Port configuration outcome is unknown. Refresh before trying again.",
    ),
    "device/port-state-set": _change(
        _set_port_state,
        "Output change outcome is unknown. Refresh before trying again.",
    ),
    "device/service-change": _change(
        _change_service,
        "The outcome of the change is unknown. Refresh before trying again.",
    ),
    "device/siren-start": _change(
        _start_siren_and_light,
        "Start outcome is unknown. Refresh the siren status before trying again.",
    ),
    "device/siren-config": _change(
        _siren_config,
        "Siren and light change outcome is unknown. Refresh the configuration "
        "before trying again.",
    ),
    "device/siren-stop": _change(
        _stop_siren_and_light,
        "Stop outcome is unknown. Refresh the siren status before trying again.",
    ),
    "device/restart": _change(
        _restart,
        "Restart outcome is unknown. Check the device before trying again.",
    ),
}


async def _refresh_view(server: _ServerState, serial: str, command: str) -> object:
    """Read a view of a saved device and save it, without a browser that asks.

    Nobody else sees the result, so one that could not be saved is a failure.
    """
    message = {"type": command, "device": serial}
    request = _Request(server, web.WebSocketResponse(), message)
    result = await DEVICE_COMMANDS[command].run(request)
    if isinstance(result, _WebResult):
        raise StorageError(result.cache_warning)
    return result


async def _refresh_identity(server: _ServerState, serial: str) -> None:
    """Read and save who a device is, and refuse another device at its address."""
    result = await _refresh_view(server, serial, "device/health")
    if not isinstance(result, dict) or result.get("serial") != serial:
        msg = "Connected device identity differs from the saved target."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
