"""Compare the applications on several devices with the packages in a folder.

Nothing here contacts a device. The caller supplies what was read from the
devices, now or earlier, so a list of saved data stays right when a package is
added to the folder.
"""

from dataclasses import asdict, dataclass
from typing import TYPE_CHECKING, Any

from app.application.acap_catalog import Package, assess_update, version_key

if TYPE_CHECKING:
    from collections.abc import Iterable, Mapping, Sequence


@dataclass(frozen=True)
class DeviceApplications:
    """The applications on one device, and what decides which packages suit it.

    Each application needs ``name``, ``nice_name``, ``version`` and ``status``.
    An architecture or AXIS OS version that is not known is an empty string.
    """

    serial: str
    architecture: str
    firmware_version: str
    applications: Sequence[Mapping[str, Any]]


@dataclass(frozen=True)
class InstalledApplication:
    """One application on one device, and the newer package for it, if any.

    ``update`` is the newest version in the folder that suits the device.
    ``reason`` says why a newer version there does not.
    """

    device: str
    name: str
    nice_name: str
    version: str
    status: str
    update: str = ""
    reason: str = ""

    def public(self) -> dict[str, str]:
        """Return the values as a dictionary, for JSON."""
        return asdict(self)


def compare_applications(
    devices: Iterable[DeviceApplications], packages: Iterable[Package]
) -> list[InstalledApplication]:
    """List each application on each device, sorted by the name it is shown under.

    The same application on several devices keeps the order of the devices.
    """
    ordered = _newest_first(packages)
    rows = [
        InstalledApplication(
            device.serial,
            app["name"],
            app["nice_name"],
            app["version"],
            app["status"],
            *_newer_package(app["name"], app["version"], device, ordered),
        )
        for device in devices
        for app in device.applications
    ]
    return sorted(
        rows, key=lambda row: ((row.nice_name or row.name).casefold(), row.name)
    )


def newest_packages(packages: Iterable[Package]) -> dict[str, str]:
    """Return the newest version in the folder of each application."""
    newest: dict[str, str] = {}
    for package in _newest_first(packages):
        newest.setdefault(package.name, package.version)
    return newest


def _newest_first(packages: Iterable[Package]) -> list[Package]:
    """Sort packages by version, with versions that cannot be compared last."""
    return sorted(
        packages,
        key=lambda package: version_key(package.version) or (-1,),
        reverse=True,
    )


def _newer_package(
    name: str, version: str, device: DeviceApplications, packages: list[Package]
) -> tuple[str, str]:
    """Return the newest version that suits the device, or why a newer one does not."""
    installed = version_key(version)
    reason = ""
    for package in packages:
        if package.name != name or package.version == version:
            continue
        candidate = version_key(package.version)
        if installed is None or candidate is None:
            reason = reason or (
                f"Version {package.version or 'unknown'} in the folder cannot be "
                f"compared with {version or 'an unknown version'}."
            )
            continue
        if candidate <= installed:
            continue
        assessment = assess_update(
            package, name, version, device.architecture, device.firmware_version, None
        )
        if assessment is None:
            reason = reason or (
                f"Version {package.version} is built for {package.architecture}, "
                f"not {device.architecture}."
            )
            continue
        incompatible = [
            finding.message
            for finding in assessment.findings
            if finding.kind == "incompatible"
        ]
        if not incompatible:
            return package.version, ""
        reason = reason or f"Version {package.version}: {incompatible[0]}"
    return "", reason
