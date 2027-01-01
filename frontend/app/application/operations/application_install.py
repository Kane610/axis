"""Install, update, and replace ACAP applications from files or the catalog."""

import asyncio
from dataclasses import asdict
from typing import IO, TYPE_CHECKING, Any, Literal

from app.application.acap_catalog import (
    Package,
    UpdateAssessment,
    assess_install,
    assess_update,
    version_key,
)
from app.application.application_overview import (
    DeviceApplications,
    newer_packages,
    newest_first,
)
from app.application.errors import ErrorKind, OperationError, _failure
from axis.errors import (
    Forbidden,
    MethodNotAllowed,
    PathNotFound,
    ResponseError,
)
from axis.interfaces.vapix import UploadDigestError
from axis.models.applications.application import Application, ApplicationControlError

if TYPE_CHECKING:
    from collections.abc import Callable, Mapping

    from app.application.records import DeviceRecord
    from axis.device import AxisDevice

from app.application.operations.applications import _control_application
from app.application.operations.connection import (
    RESTART_PREFLIGHT_TIMEOUT,
    _architecture,
    _device,
    _identity,
    _text,
)

_UPLOAD_ERRORS = {
    1: "The application package is invalid.",
    2: "Package verification failed (error 2): its signature is missing or invalid. Obtain a correctly signed package and check applications before trying again.",
    3: "The package is too large or the device disk is full.",
    5: "The package is incompatible with this device.",
    10: "Installation failed; inspect the device system log.",
    12: "Another application upload is in progress.",
    13: "The package requires a user or group that is not allowed.",
    14: "An application with the same name but different capitalization exists.",
    15: "The installation timed out and its outcome is unknown.",
    27: "The device rejected the upgrade (error 27): the package vendor ID does not match the installed application's vendor ID. Obtain an upgrade from the original application vendor.",
    29: "The package manifest or configuration is invalid.",
    51: "The developer-mode serial number does not match this device.",
    52: "The developer-mode vendor changed; the upgrade is not allowed.",
    53: "The application vendor does not match the developer-mode vendor.",
    54: "The developer-mode policy does not allow this manifest.",
}

CHECK_APPLICATIONS = "Check applications before trying again."


async def install_application(
    record: DeviceRecord, package: IO[bytes], *, confirmed: bool = False
) -> None:
    """Upload one confirmed package to the verified saved device."""
    if confirmed is not True:
        msg = "Application installation requires explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            await _identity(device)
            if device.vapix.serial_number.strip() != record.serial:
                msg = "Connected device identity differs from the saved target."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        await _upload_application(device, package)


async def _upload_application(device: AxisDevice, package: IO[bytes]) -> None:
    try:
        await device.vapix.applications.upload_application(package)
    except UploadDigestError:
        msg = (
            "The device requires digest auth-int, which cannot stream this package. "
            f"{CHECK_APPLICATIONS}"
        )
        raise OperationError(
            msg, kind=ErrorKind.UNSUPPORTED, outcome_unknown=True
        ) from None
    except ApplicationControlError as exc:
        detail = _UPLOAD_ERRORS.get(exc.code, f"Device reported error {exc.code}.")
        msg = detail if exc.code == 2 else f"{detail} {CHECK_APPLICATIONS}"
        raise OperationError(msg, outcome_unknown=True, device_code=exc.code) from None
    except Exception as exc:  # noqa: BLE001 - device write may have begun
        failure = _failure(exc, outcome_unknown=True)
        if failure.outcome_unknown:
            msg = f"Installation outcome is unknown. {CHECK_APPLICATIONS}"
            raise OperationError(msg, kind=failure.kind, outcome_unknown=True) from None
        if failure.kind == ErrorKind.AUTHENTICATION:
            msg = "Device authentication failed."
            raise OperationError(msg, kind=failure.kind) from None
        if failure.kind == ErrorKind.PERMISSION:
            msg = "This account may not install applications."
            raise OperationError(msg, kind=failure.kind) from None
        raise failure from None


async def _acap_device_info(
    device: AxisDevice, record: DeviceRecord
) -> tuple[str, str, bool | None]:
    await _identity(device)
    if device.vapix.serial_number.strip() != record.serial:
        msg = "Connected device identity differs from the saved target."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    architecture = _architecture(device)
    firmware = device.vapix.firmware_version
    try:
        policy = await device.vapix.applications.allow_unsigned()
    except Forbidden, MethodNotAllowed, PathNotFound, ResponseError:
        policy = None
    return architecture.strip(), firmware.strip(), policy


async def application_updates(
    record: DeviceRecord, packages: list[Package]
) -> list[dict[str, object]]:
    """Compare local packages with installed applications on a verified device.

    Each result lists every package for one application under ``candidates``,
    also older ones and those that the device may refuse. ``update``, ``reason``
    and ``choices`` say what the application can be updated with, by the same
    rule as in ``compare_applications``.
    """
    if not packages:
        return []
    ordered = newest_first(packages)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            architecture, firmware, policy = await _acap_device_info(device, record)
            installed = await device.vapix.applications.list_applications()
        target = DeviceApplications(record.serial, architecture, firmware, [])
        results: list[dict[str, object]] = []
        for app in installed.values():
            candidates: list[tuple[Package, UpdateAssessment]] = []
            replacements: dict[str, UpdateAssessment] = {}
            for package in packages:
                if package.name != app.name:
                    continue
                assessment = assess_update(
                    package,
                    app.name,
                    app.version,
                    architecture,
                    firmware,
                    policy,
                    app.vendor,
                )
                if assessment is None:
                    continue
                replacement = assess_install(package, architecture, firmware, policy)
                if replacement is not None:
                    replacements[package.digest] = replacement
                candidates.append((package, assessment))
            if candidates:
                ranked = _rank_acap_candidates(candidates)
                for candidate in ranked:
                    replacement = replacements.get(candidate["package"]["digest"])
                    if replacement is not None:
                        candidate["replacement"] = _assessment_details(replacement)
                update, reason, choices = newer_packages(
                    {"name": app.name, "version": app.version, "vendor": app.vendor},
                    target,
                    ordered,
                )
                results.append(
                    {
                        "name": _text(app.name, device.config.password),
                        "version": _text(app.version, device.config.password),
                        "status": app.status.value,
                        "vendor": _text(app.vendor, device.config.password),
                        "update": update,
                        "reason": _text(reason, device.config.password),
                        "choices": [asdict(choice) for choice in choices],
                        "candidates": ranked,
                    }
                )
        return results


def _rank_acap_candidates(
    candidates: list[tuple[Package, UpdateAssessment]],
) -> list[dict[str, Any]]:
    candidates.sort(
        key=lambda item: (
            version_key(item[0].version) or (-1,),
            -item[1].severity,
            -len(item[1].warnings),
        ),
        reverse=True,
    )
    return [
        {
            "package": package.public(),
            **_assessment_details(assessment),
            "downgrade": assessment.downgrade,
        }
        for package, assessment in candidates
    ]


def _assessment_details(assessment: UpdateAssessment) -> dict[str, Any]:
    return {
        "warnings": assessment.warnings,
        "findings": [
            {"kind": finding.kind, "message": finding.message}
            for finding in assessment.findings
        ],
    }


async def application_install_candidates(
    record: DeviceRecord, packages: list[Package]
) -> list[dict[str, Any]]:
    """Find catalog packages that do not target an installed application."""
    if not packages:
        return []
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            architecture, firmware, policy = await _acap_device_info(device, record)
            installed = await device.vapix.applications.list_applications()
        candidates = []
        for package in packages:
            if package.name in installed:
                continue
            assessment = assess_install(package, architecture, firmware, policy)
            if assessment is not None:
                candidates.append((package, assessment))
        return _rank_acap_candidates(candidates)


async def install_catalog_application(
    record: DeviceRecord,
    stream: IO[bytes],
    package: Package,
    *,
    confirmed: bool = False,
    reviewed_warnings: tuple[str, ...] = (),
) -> None:
    """Install a reviewed catalog package only if it is still a new application."""
    if confirmed is not True:
        msg = "Application installation requires explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            architecture, firmware, policy = await _acap_device_info(device, record)
            installed = await device.vapix.applications.list_applications()
            if package.name in installed:
                msg = "Application is already installed. Refresh before continuing."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            assessment = assess_install(package, architecture, firmware, policy)
            if assessment is None:
                msg = "Package identity or architecture is no longer applicable."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            if assessment.warnings != reviewed_warnings:
                msg = "Compatibility warnings changed. Refresh before installing."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
        await _upload_application(device, stream)


async def update_application(
    record: DeviceRecord,
    stream: IO[bytes],
    package: Package,
    version: str,
    status: str,
    *,
    confirmed: bool = False,
    reviewed_warnings: tuple[str, ...] = (),
    reviewed_vendor: str,
) -> None:
    """Update an existing, unchanged application using an inspected snapshot."""
    if confirmed is not True:
        msg = "Application updates require explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            architecture, firmware, policy = await _acap_device_info(device, record)
            applications = await device.vapix.applications.list_applications()
            _check_update(
                device,
                applications,
                package,
                version,
                status,
                reviewed_vendor,
                reviewed_warnings,
                architecture,
                firmware,
                policy,
            )
        await _upload_application(device, stream)


def _check_update(
    device: AxisDevice,
    applications: Mapping[str, Application],
    package: Package,
    version: str,
    status: str,
    vendor: str,
    warnings: tuple[str, ...],
    architecture: str,
    firmware: str,
    policy: bool | None,
) -> None:
    app = applications.get(package.name)
    if app is None or app.version != version or app.status != status:
        msg = "Application changed. Refresh the list before trying again."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    if _text(app.vendor, device.config.password) != vendor:
        msg = "Application vendor changed. Refresh before updating."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    assessment = assess_update(
        package, app.name, app.version, architecture, firmware, policy, app.vendor
    )
    if assessment is None:
        msg = "Architecture or application no longer matches the package."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    if assessment.warnings != warnings:
        msg = "Compatibility warnings changed. Refresh before updating."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)


async def replace_catalog_application(
    record: DeviceRecord,
    stream: IO[bytes],
    package: Package,
    version: str,
    status: str,
    *,
    remove: bool,
    confirmed: bool = False,
    reviewed_vendor: str,
    reviewed_warnings: tuple[str, ...],
    reviewed_install_warnings: tuple[str, ...],
    report: Callable[[Literal["removed", "uploading"]], None] = lambda _step: None,
) -> None:
    """Replace a reviewed application or install its package if already absent.

    ``report`` is called when the application is removed, and again right before
    the package is sent, so that a failure can be placed.
    """
    if confirmed is not True or type(remove) is not bool:
        msg = "Replacement requires explicit confirmation."
        raise OperationError(msg, kind=ErrorKind.VALIDATION)
    async with _device(record.config) as device:
        async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
            architecture, firmware, policy = await _acap_device_info(device, record)
            applications = await device.vapix.applications.list_applications()
            if remove:
                _check_update(
                    device,
                    applications,
                    package,
                    version,
                    status,
                    reviewed_vendor,
                    reviewed_warnings,
                    architecture,
                    firmware,
                    policy,
                )
            elif package.name in applications:
                msg = "Application is installed. Refresh before continuing."
                raise OperationError(msg, kind=ErrorKind.CONFLICT)
            _check_install_assessment(
                package, architecture, firmware, policy, reviewed_install_warnings
            )
        if remove:
            await _control_application(device, "remove", package.name)
            report("removed")
            try:
                async with asyncio.timeout(RESTART_PREFLIGHT_TIMEOUT):
                    architecture, firmware, policy = await _acap_device_info(
                        device, record
                    )
                    applications = await device.vapix.applications.list_applications()
                    if package.name in applications:
                        msg = "Application is still installed."
                        raise OperationError(msg, kind=ErrorKind.CONFLICT)
                    _check_install_assessment(
                        package,
                        architecture,
                        firmware,
                        policy,
                        reviewed_install_warnings,
                    )
            except Exception as exc:  # noqa: BLE001 - removal was already requested
                failure = _failure(exc)
                msg = "Removal was accepted, but installation was not started. Check applications and review the package before continuing."
                raise OperationError(
                    msg, kind=failure.kind, outcome_unknown=True
                ) from None
        report("uploading")
        try:
            await _upload_application(device, stream)
        except OperationError as exc:
            if not remove:
                raise
            msg = f"Removal was accepted, but installation failed: {exc}"
            raise OperationError(
                msg,
                kind=exc.kind,
                outcome_unknown=exc.outcome_unknown,
                device_code=exc.device_code,
            ) from None


def _check_install_assessment(
    package: Package,
    architecture: str,
    firmware: str,
    policy: bool | None,
    warnings: tuple[str, ...],
) -> None:
    assessment = assess_install(package, architecture, firmware, policy)
    if assessment is None:
        msg = "Package identity or architecture is no longer applicable."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
    if assessment.warnings != warnings:
        msg = "Compatibility warnings changed. Refresh before installing."
        raise OperationError(msg, kind=ErrorKind.CONFLICT)
