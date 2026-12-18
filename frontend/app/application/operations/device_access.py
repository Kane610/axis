"""Identify a device and check that it answers, without changing it."""

from dataclasses import fields
from datetime import UTC, datetime

from app.application.errors import ErrorKind, OperationError
from app.application.operations.connection import _device, _identity, _text
from app.application.records import ConnectionSettings, DeviceRecord, HealthSnapshot


async def identify(settings: ConnectionSettings) -> DeviceRecord:
    """Read a device's serial and model, falling back to parameters on older devices."""
    async with _device(settings) as device:
        await _identity(device)
        serial = device.vapix.serial_number.strip()
        if not serial or serial.lower() in {"unknown", "<unknown>", "none", "n/a"}:
            msg = "Device did not provide a valid serial number."
            raise OperationError(msg, kind=ErrorKind.RESPONSE)
        return DeviceRecord(
            serial=serial,
            config=settings,
            model=device.vapix.product_number,
        )


async def read_health(record: DeviceRecord) -> HealthSnapshot:
    """Read identity and all Basic Device Info fields, with the target and read time."""
    target = record.summary()
    async with _device(record.config) as device:
        await _identity(device)
        password = device.config.password
        information = next(iter(device.vapix.basic_device_info.values()), None)
        return HealthSnapshot(
            device_information=(
                {
                    item.name: _text(getattr(information, item.name), password)
                    for item in fields(information)
                    if item.name != "id"
                }
                if information is not None
                else None
            ),
            firmware_version=_text(device.vapix.firmware_version, password),
            model=_text(device.vapix.product_number, password),
            observed_at=datetime.now(UTC),
            product=_text(device.vapix.product_full_name, password),
            serial=_text(device.vapix.serial_number, password),
            target=target,
        )


async def probe_device(record: DeviceRecord) -> None:
    """Check HTTP reachability only; a response does not verify identity or firmware."""
    async with _device(record.config) as device:
        await device.vapix.probe()


async def read_architecture(record: DeviceRecord) -> str:
    """Read the architecture of the saved device using its identity endpoints."""
    async with _device(record.config) as device:
        await _identity(device)
        if device.vapix.serial_number.strip() != record.serial:
            msg = "Connected device identity differs from the saved target."
            raise OperationError(msg, kind=ErrorKind.CONFLICT)
        if device.vapix.basic_device_info.initialized:
            architecture = device.vapix.basic_device_info["0"].architecture
        else:
            architecture = device.vapix.params.property_handler["0"].system_architecture
        if not isinstance(architecture, str) or not architecture.strip():
            msg = "The device did not report its hardware architecture."
            raise OperationError(msg, kind=ErrorKind.RESPONSE)
        return _text(architecture.strip(), device.config.password)


async def health(record: DeviceRecord) -> dict[str, object]:
    """Return serial, model, product, and firmware in the CLI's existing dictionary format."""
    snapshot = await read_health(record)
    return {
        "serial": snapshot.serial,
        "model": snapshot.model,
        "product": snapshot.product,
        "firmware_version": snapshot.firmware_version,
    }
