"""Test which package is offered for an application on each of several devices."""

from dataclasses import replace

import pytest

from app.application.acap_catalog import Package
from app.application.application_overview import (
    DeviceApplications,
    InstalledApplication,
    compare_applications,
    newest_packages,
)

TODAY = (("12.0", "13"),)


def package(
    version: str,
    architecture: str = "aarch64",
    name: str = "counter",
    os_ranges: tuple[tuple[str, str], ...] = TODAY,
) -> Package:
    """Describe a signed package that suits AXIS OS 12 and 13."""
    return Package(
        filename=f"{name}_{version}_{architecture}.eap",
        digest="a" * 64,
        size=1,
        name=name,
        friendly_name="Counter",
        version=version,
        architecture=architecture,
        vendor="Vendor",
        vendor_id="0123456789",
        os_ranges=os_ranges,
        sdk="",
        signature="present_unverified",
        schema_version="2.0.0",
    )


def device(
    version: str, architecture: str = "aarch64", serial: str = "A1"
) -> DeviceApplications:
    """Describe a device on AXIS OS 12.10 with one application."""
    return DeviceApplications(serial, architecture, "12.10.70", [app(version)])


def app(version: str, name: str = "counter", nice_name: str = "Counter") -> dict:
    """Describe an application as a device or the saved data does."""
    return {
        "name": name,
        "nice_name": nice_name,
        "version": version,
        "status": "Running",
    }


@pytest.mark.parametrize(
    ("installed", "packages", "update", "reason"),
    [
        # The newest version wins, whatever order the files are in.
        (
            "1.2.0",
            [package("1.3.0"), package("1.10.0"), package("1.1.0")],
            "1.10.0",
            "",
        ),
        ("1.2.0", [package("1.2.0"), package("1.1.0")], "", ""),
        ("1.2.0", [package("9.0.0", name="other")], "", ""),
        ("1.2.0", [], "", ""),
        # Build metadata does not make a version newer.
        ("1.2.0", [package("1.2.0+5")], "", ""),
        # The same release for two architectures, and one only for the other.
        ("1.2.0", [package("1.3.0", "armv7hf"), package("1.3.0")], "1.3.0", ""),
        (
            "1.2.0",
            [
                package("1.4.0", "armv7hf"),
                package("1.3.0", "armv7hf"),
                package("1.3.0"),
            ],
            "1.3.0",
            "Version 1.4.0 is built for armv7hf, not aarch64.",
        ),
        (
            "1.2.0",
            [package("1.3.0", "armv7hf")],
            "",
            "Version 1.3.0 is built for armv7hf, not aarch64.",
        ),
        ("1.2.0", [package("1.3.0", "all")], "1.3.0", ""),
        # A package for another AXIS OS version.
        (
            "1.2.0",
            [package("1.3.0", os_ranges=(("11.0", "11.11"),))],
            "",
            (
                "Version 1.3.0 does not suit: AXIS OS version is outside the package's "
                "declared ranges. The device is expected to reject installation."
            ),
        ),
        # Versions that do not follow the common format cannot be compared.
        (
            "1.2.0",
            [package("4.5-beta")],
            "",
            "Version 4.5-beta in the folder cannot be compared with 1.2.0.",
        ),
        ("4.5-beta", [package("4.5-beta")], "", ""),
        # AXIS OS 9.80 lists version 4.5.8 as 4.5-8.
        ("4.5-8", [package("4.5.8"), package("4.5.7")], "", ""),
        ("4.5-8", [package("4.5.10")], "4.5.10", ""),
        (
            "",
            [package("1.3.0")],
            "",
            "Version 1.3.0 in the folder cannot be compared with an unknown version.",
        ),
        (
            "1.2.0",
            [package("")],
            "",
            "Version unknown in the folder cannot be compared with 1.2.0.",
        ),
        ("1.2.0", [package("4.5-beta"), package("1.3.0")], "1.3.0", ""),
    ],
)
def test_offers_the_newest_package_that_suits_the_device(
    installed: str, packages: list[Package], update: str, reason: str
) -> None:
    """Name the version to update to, or say why a newer one in the folder is not."""
    (row,) = compare_applications([device(installed)], packages)
    assert row == InstalledApplication(
        "A1", "counter", "Counter", installed, "Running", update, reason
    )
    assert row.public()["update"] == update


def test_a_package_from_another_vendor_needs_a_closer_look() -> None:
    """Offer only the vendor's own packages, when both vendors are known."""
    other = replace(package("1.4.0"), vendor="Other")
    known = [{**app("1.2.0"), "vendor": "VENDOR "}]
    target = DeviceApplications("A1", "aarch64", "12.10.70", known)
    (row,) = compare_applications([target], [other])
    reason = "Version 1.4.0 is from another vendor, Other."
    assert (row.update, row.reason) == ("", reason)
    (row,) = compare_applications([target], [other, package("1.3.0")])
    assert (row.update, row.reason) == ("1.3.0", reason)
    (row,) = compare_applications([device("1.2.0")], [other])
    assert (row.update, row.reason) == ("1.4.0", "")


def test_an_unknown_architecture_does_not_hide_a_package() -> None:
    """A device whose architecture was never read may still suit the package."""
    (row,) = compare_applications([device("1.2.0", "")], [package("1.3.0")])
    assert row.update == "1.3.0"


def test_sorts_by_the_shown_name_and_keeps_the_order_of_devices() -> None:
    """Put the same application on several devices next to each other."""
    devices = [
        DeviceApplications(
            serial,
            "aarch64",
            "12.10.70",
            [app("1.0.0", "z_analytics", "analytics"), app("1.0.0", "vmd", "")],
        )
        for serial in ("B2", "A1")
    ]
    devices.append(device("1.0.0", serial="C3"))
    assert [(row.name, row.device) for row in compare_applications(devices, [])] == [
        ("z_analytics", "B2"),
        ("z_analytics", "A1"),
        ("counter", "C3"),
        ("vmd", "B2"),
        ("vmd", "A1"),
    ]


def test_names_the_newest_version_of_each_application_in_the_folder() -> None:
    """Prefer versions that can be compared, and fall back to one that cannot."""
    assert newest_packages(
        [
            package("1.3.0"),
            package("4.5-beta"),
            package("1.10.0"),
            package("beta", name="other"),
        ]
    ) == {"counter": "1.10.0", "other": "beta"}
