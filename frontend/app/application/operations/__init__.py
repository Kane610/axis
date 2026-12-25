"""Read device information, manage accounts, and receive events for Axis applications.

These async functions can be used by the CLI or other applications without
terminal prompts. Each operation opens its HTTP connection and closes it when
finished, unless an application runs it as a read that shares connections (see
``app.application.sessions``). An event listener keeps its connection until
stopped or disconnected.
"""

from app.application.accounts import (
    AccountChangeResult,
    prepare_account_change,
    validate_account_username,
)
from app.application.errors import OperationError
from app.application.operations.accounts import (
    apply_account_change,
    change_account,
    list_accounts,
)
from app.application.operations.application_install import (
    application_install_candidates,
    application_updates,
    install_application,
    install_catalog_application,
    replace_catalog_application,
    update_application,
)
from app.application.operations.applications import (
    application_policy,
    application_sdks,
    application_support,
    control_application,
    list_applications,
    manage_application_license,
    read_applications,
    set_application_policy,
)
from app.application.operations.connection import normalize_payload
from app.application.operations.device_access import (
    health,
    identify,
    probe_device,
    read_architecture,
    read_health,
)
from app.application.operations.device_services import (
    DEVICE_SERVICES,
    INTERCOM_TOPICS,
    change_device_service,
    follow_calls,
    follow_intercom,
    read_device_service,
    read_intercom_events,
)
from app.application.operations.events import (
    list_events,
    listen,
    listen_live,
)
from app.application.operations.firmware import (
    firmware_action,
    read_firmware,
    upgrade_firmware,
)
from app.application.operations.interfaces import (
    list_apis,
    list_interfaces,
    parameters,
    probe_json_api,
    read_configuration_documentation,
    read_configuration_resource,
    read_interface,
)
from app.application.operations.mdnssd import (
    discover_mdnssd,
    read_mdnssd_property,
    set_mdnssd_setting,
)
from app.application.operations.pir_sensor import set_pir_sensitivity
from app.application.operations.ports import (
    read_port_states,
    set_managed_port,
    set_port_configuration,
    set_port_state,
)
from app.application.operations.restart import restart_device
from app.application.operations.siren_and_light import (
    start_siren_and_light,
    stop_siren_and_light,
)
from app.application.operations.siren_light_configuration import (
    add_siren_light_profile,
    add_siren_light_profile_function,
    change_siren_light_profile_function,
    change_siren_light_task,
    check_siren_light_health,
    remove_siren_light_profile,
    remove_siren_light_profile_function,
    set_siren_light_default_beam_shape,
    set_siren_light_maintenance_mode,
    start_siren_light_pattern,
    start_siren_light_profile,
    stop_siren_light_tasks,
)

__all__ = [
    "DEVICE_SERVICES",
    "INTERCOM_TOPICS",
    "AccountChangeResult",
    "OperationError",
    "add_siren_light_profile",
    "add_siren_light_profile_function",
    "application_install_candidates",
    "application_policy",
    "application_sdks",
    "application_support",
    "application_updates",
    "apply_account_change",
    "change_account",
    "change_device_service",
    "change_siren_light_profile_function",
    "change_siren_light_task",
    "check_siren_light_health",
    "control_application",
    "discover_mdnssd",
    "firmware_action",
    "follow_calls",
    "follow_intercom",
    "health",
    "identify",
    "install_application",
    "install_catalog_application",
    "list_accounts",
    "list_apis",
    "list_applications",
    "list_events",
    "list_interfaces",
    "listen",
    "listen_live",
    "manage_application_license",
    "normalize_payload",
    "parameters",
    "prepare_account_change",
    "probe_device",
    "probe_json_api",
    "read_applications",
    "read_architecture",
    "read_configuration_documentation",
    "read_configuration_resource",
    "read_device_service",
    "read_firmware",
    "read_health",
    "read_intercom_events",
    "read_interface",
    "read_mdnssd_property",
    "read_port_states",
    "remove_siren_light_profile",
    "remove_siren_light_profile_function",
    "replace_catalog_application",
    "restart_device",
    "set_application_policy",
    "set_managed_port",
    "set_mdnssd_setting",
    "set_pir_sensitivity",
    "set_port_configuration",
    "set_port_state",
    "set_siren_light_default_beam_shape",
    "set_siren_light_maintenance_mode",
    "start_siren_and_light",
    "start_siren_light_pattern",
    "start_siren_light_profile",
    "stop_siren_and_light",
    "stop_siren_light_tasks",
    "update_application",
    "upgrade_firmware",
    "validate_account_username",
]
