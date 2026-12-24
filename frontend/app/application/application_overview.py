"""Compare the applications on several devices with the packages in a folder.

Nothing here contacts a device. The caller supplies what was read from the
devices, now or earlier, so a list of saved data stays right when a package is
added to the folder.
"""

from dataclasses import asdict, dataclass
from typing import TYPE_CHECKING, Any

from app.application.acap_catalog import (
    Package,
    UpdateAssessment,
    assess_update,
    version_key,
)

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
class PackageChoice:
    """A newer package that a device may run in place of its application.

    ``caution`` says why it takes somebody to choose it, or is empty when it can
    be chosen by default.
    """

    filename: str
    version: str
    vendor: str
    caution: str = ""


@dataclass(frozen=True)
class InstalledApplication:
    """One application on one device, and the newer packages for it, if any.

    ``choices`` are the packages in the folder that the device may be updated
    with, the newest first. ``update`` is the version of the first one that can
    be chosen by default. ``reason`` says why that is not a newer version still.
    """

    device: str
    name: str
    nice_name: str
    version: str
    status: str
    update: str = ""
    reason: str = ""
    choices: tuple[PackageChoice, ...] = ()

    def public(self) -> dict[str, Any]:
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
            *newer_packages(app, device, ordered),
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


def newer_packages(
    app: Mapping[str, Any], device: DeviceApplications, packages: Iterable[Package]
) -> tuple[str, str, tuple[PackageChoice, ...]]:
    """Return ``update``, ``reason`` and ``choices`` as InstalledApplication has them.

    ``app`` is one application of the device, and ``packages`` are in the order
    of ``newest_first``. This is the one rule for what a device is updated with,
    whether it was read just now or some time ago.
    """
    version = app["version"]
    installed = version_key(version)
    ranked: list[tuple[tuple[Any, ...], PackageChoice]] = []
    # Why a newer version is not taken by default, and whether it can be chosen.
    objections: list[tuple[tuple[Any, ...], bool, str]] = []
    incomparable = ""
    for package in packages:
        if package.name != app["name"] or package.version == version:
            continue
        candidate = version_key(package.version)
        if installed is None or candidate is None:
            incomparable = incomparable or (
                f"Version {package.version or 'unknown'} in the folder cannot be "
                f"compared with {version or 'an unknown version'}."
            )
            continue
        if candidate <= installed:
            continue
        assessment = assess_update(
            package,
            package.name,
            version,
            device.architecture,
            device.firmware_version,
            None,
            app.get("vendor", ""),
        )
        problem = _problem(package, assessment, device)
        if assessment is None or problem:
            text = f"Version {package.version} {problem}"
            objections.append((candidate, False, text))
            continue
        caution = ""
        if assessment.other_vendor:
            caution = (
                f"Version {package.version} is from another vendor, {package.vendor}."
            )
            objections.append((candidate, True, caution))
        # Of the same version, take the one that is known the best.
        certainty = not caution, -assessment.severity, -len(assessment.warnings)
        choice = PackageChoice(
            package.filename, package.version, package.vendor, caution
        )
        ranked.append(((candidate, *certainty), choice))
    ranked.sort(key=lambda item: item[0], reverse=True)
    # Another file with the same release, such as an unsigned one, is no choice.
    releases: dict[tuple[str, str], PackageChoice] = {}
    for _rank, choice in ranked:
        releases.setdefault((choice.version, choice.vendor.casefold()), choice)
    choices = tuple(releases.values())
    update = next((choice.version for choice in choices if not choice.caution), "")
    reason = incomparable if not update else ""
    if objections:
        refused, _can_be_chosen, objection = max(objections, key=lambda item: item[:2])
        chosen = version_key(update)
        # The same release for another architecture needs no explanation.
        reason = "" if chosen is not None and refused <= chosen else objection
    return update, reason, choices


def _problem(
    package: Package, assessment: UpdateAssessment | None, device: DeviceApplications
) -> str:
    """Return why the device could not run a package, as the end of a sentence."""
    if assessment is None:
        return f"is built for {package.architecture}, not {device.architecture}."
    for finding in assessment.findings:
        if finding.kind == "incompatible":
            return f"does not suit: {finding.message}"
    return ""
