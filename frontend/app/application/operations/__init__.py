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

__all__ = [
    "AccountChangeResult",
    "OperationError",
    "application_install_candidates",
    "application_policy",
    "application_sdks",
    "application_support",
    "application_updates",
    "apply_account_change",
    "change_account",
    "control_application",
    "discover_mdnssd",
    "firmware_action",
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
    "read_architecture",
    "read_configuration_documentation",
    "read_configuration_resource",
    "read_firmware",
    "read_health",
    "read_interface",
    "read_mdnssd_property",
    "read_port_states",
    "replace_catalog_application",
    "restart_device",
    "set_application_policy",
    "set_managed_port",
    "set_mdnssd_setting",
    "set_pir_sensitivity",
    "set_port_configuration",
    "set_port_state",
    "start_siren_and_light",
    "stop_siren_and_light",
    "update_application",
    "upgrade_firmware",
    "validate_account_username",
]
