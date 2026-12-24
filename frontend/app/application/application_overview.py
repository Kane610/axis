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

    Each application needs ``name``, ``nice_name``, ``version`` and ``status``,
    and has a ``vendor`` when that is known. An architecture or AXIS OS version
    that is not known is an empty string.
    """

    serial: str
    architecture: str
    firmware_version: str
    applications: Sequence[Mapping[str, Any]]


@dataclass(frozen=True)
class InstalledApplication:
    """One application on one device, and the newer package for it, if any.

    ``update`` is the newest version in the folder that suits the device.
    ``reason`` says why a version there that is newer still does not.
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
    ordered = newest_first(packages)
    rows = [
        InstalledApplication(
            device.serial,
            app["name"],
            app["nice_name"],
            app["version"],
            app["status"],
            *newer_package(app, device, ordered),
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
    for package in newest_first(packages):
        newest.setdefault(package.name, package.version)
    return newest


def newest_first(packages: Iterable[Package]) -> list[Package]:
    """Sort packages by version, with versions that cannot be compared last."""
    return sorted(
        packages,
        key=lambda package: version_key(package.version) or (-1,),
        reverse=True,
    )


def newer_package(
    app: Mapping[str, Any], device: DeviceApplications, packages: Iterable[Package]
) -> tuple[str, str]:
    """Return the newest version that suits the device, and why a newer one does not.

    ``app`` is one application of the device, and ``packages`` are in the order
    of ``newest_first``. This is the one rule for what may be updated without a
    closer look, whether the device was read just now or some time ago.
    """
    name, version = app["name"], app["version"]
    installed = version_key(version)
    refused = reason = ""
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
        problem = _problem(package, version, app.get("vendor", ""), device)
        if not problem:
            # The same release for another architecture needs no explanation.
            return package.version, reason if refused != package.version else ""
        if not reason:
            refused, reason = package.version, f"Version {package.version} {problem}"
    return "", reason


def _problem(
    package: Package, version: str, vendor: str, device: DeviceApplications
) -> str:
    """Return why the device should not get a package, as the end of a sentence."""
    assessment = assess_update(
        package,
        package.name,
        version,
        device.architecture,
        device.firmware_version,
        None,
        vendor,
    )
    if assessment is None:
        return f"is built for {package.architecture}, not {device.architecture}."
    if assessment.other_vendor:
        return f"is from another vendor, {package.vendor}."
    for finding in assessment.findings:
        if finding.kind == "incompatible":
            return f"does not suit: {finding.message}"
    return ""
