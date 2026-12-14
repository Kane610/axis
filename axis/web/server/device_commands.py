"""Run reads and writes against one registered device."""

from typing import TYPE_CHECKING, Any

from axis.application import operations
from axis.application.errors import ErrorKind, OperationError

if TYPE_CHECKING:
    from axis.application.records import DeviceRecord
    from axis.application.storage import DeviceRegistry


async def _saved_operation(  # noqa: C901, PLR0911 - each command validates and dispatches its own response
    registry: DeviceRegistry,
    command: object,
    message: dict[str, Any],
    *,
    record: DeviceRecord | None = None,
) -> object:
    identifier = message.get("device")
    if (
        not isinstance(command, str)
        or command
        not in {
            "device/health",
            "device/architecture",
            "device/apis",
            "device/interfaces",
            "device/read",
            "device/configuration-resource",
            "device/restart",
            "device/firmware",
            "device/firmware-action",
            "device/mdnssd-setting",
            "device/mdnssd-discover",
            "device/mdnssd-property",
            "device/pir-sensitivity-set",
            "device/port-configuration-set",
            "device/port-state-set",
            "device/port-states",
            "device/managed-port-set",
            "device/applications",
            "device/application-action",
            "device/application-sdks",
            "device/application-support",
            "device/application-policy",
            "device/application-policy-set",
            "device/application-license-remove",
        }
        or not isinstance(identifier, str)
        or not identifier
    ):
        raise ValueError
    if record is None:
        record = registry.resolve(identifier)
    if command == "device/configuration-resource":
        config_api_id, config_version, resource = _configuration_resource_identity(
            message
        )
        return await operations.read_configuration_resource(
            record, config_api_id, config_version, resource
        )
    if command == "device/mdnssd-property":
        return await operations.read_mdnssd_property(record, _mdnssd_property(message))
    if command == "device/mdnssd-discover":
        services, seconds = message.get("services"), message.get("scan_seconds")
        if (
            not isinstance(services, list)
            or not all(isinstance(service, str) for service in services)
            or type(seconds) is not int
            or not 1 <= seconds <= 15
            or message.get("confirmed") is not True
        ):
            msg = (
                "mDNS-SD discovery requires valid services, duration and confirmation."
            )
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        return await operations.discover_mdnssd(
            record, services, seconds, confirmed=True
        )
    if command == "device/firmware":
        return await operations.read_firmware(record)
    if command == "device/firmware-action":
        action, previous, mode = (
            message.get("action"),
            message.get("previous"),
            message.get("mode", "soft"),
        )
        if (
            action
            not in ("commit", "rollback", "purge", "stop_auto", "factory_default")
            or not isinstance(previous, dict)
            or mode not in ("soft", "hard")
            or message.get("confirmed") is not True
        ):
            msg = "Firmware action requires valid options and explicit confirmation."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.firmware_action(
            record, action, previous, mode=mode, confirmed=True
        )
        return None
    if command == "device/application-support":
        return await operations.application_support(record)
    if command == "device/application-action":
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
            msg = (
                "Application actions require a valid target and explicit confirmation."
            )
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.control_application(
            record, action, package, version, status, confirmed=True
        )
        return None
    if command == "device/application-sdks":
        return await operations.application_sdks(record)
    if command == "device/application-policy":
        return await operations.application_policy(record)
    if command == "device/application-policy-set":
        previous, value = message.get("previous"), message.get("value")
        if (
            type(previous) is not bool
            or type(value) is not bool
            or message.get("confirmed") is not True
        ):
            msg_0 = "Policy changes require confirmation."
            raise OperationError(msg_0, kind=ErrorKind.VALIDATION)
        await operations.set_application_policy(record, previous, value, confirmed=True)
        return None
    if command == "device/application-license-remove":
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
            msg_0 = "License changes require confirmation."
            raise OperationError(msg_0, kind=ErrorKind.VALIDATION)
        await operations.manage_application_license(
            record, package, version, status, license_status, confirmed=True
        )
        return None
    if command == "device/restart":
        if message.get("confirmed") is not True:
            msg = "Device restart requires explicit confirmation."
            raise OperationError(msg, kind=ErrorKind.VALIDATION)
        await operations.restart_device(record, confirmed=True)
        return None
    if command == "device/mdnssd-setting":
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
        await operations.set_mdnssd_setting(
            record, field, previous, value, confirmed=True
        )
        return None
    if command == "device/pir-sensitivity-set":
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
        return None
    if command == "device/managed-port-set":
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
        return None
    if command == "device/port-configuration-set":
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
        return None
    if command == "device/port-states":
        return await operations.read_port_states(record)
    if command == "device/port-state-set":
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
        await operations.set_port_state(
            record, port_id, previous, active, confirmed=True
        )
        return None
    if command in ("device/health", "device/architecture"):
        result = (
            await operations.read_health(record)
            if command == "device/health"
            else await operations.read_architecture(record)
        )
        return operations.normalize_payload(result)
    if command in ("device/apis", "device/applications"):
        return (
            await operations.list_apis(record)
            if command == "device/apis"
            else await operations.list_applications(record)
        )
    if command == "device/interfaces":
        return await operations.list_interfaces(record)
    name = message.get("name")
    if not isinstance(name, str) or not name:
        raise ValueError
    return await operations.read_interface(record, name)


def _mdnssd_property(message: dict[str, Any]) -> str:
    field = message.get("field")
    if not isinstance(field, str) or field not in ("enabled", "friendly_name"):
        raise ValueError
    return field


def _configuration_resource_identity(message: dict[str, Any]) -> tuple[str, str, str]:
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
