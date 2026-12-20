/** The second line that identifies a saved or discovered device in a list. */
import type { Device, DiscoveredDevice } from "./data/devices";
import { deviceName } from "./device-name";
import { macKey } from "./mac-key";

/** Join a device row's facts, model first, leaving out what is unknown. */
function detailLine(title: string, ...facts: (string | undefined)[]): string {
  const [model, ...rest] = facts.map((fact) => fact?.trim() ?? "");
  return [model === title ? "" : model, ...rest].filter(Boolean).join(" · ");
}

/**
 * A saved device's second line: model, firmware, host and MAC address. The
 * model comes from the last known device data, then the saved device, then
 * discovery, and is left out when it is already the device's name.
 */
export function deviceDetails(
  device: Device,
  firmware?: string,
  model?: string,
): string {
  const mac =
    device.discovery?.macaddress ||
    macKey(device.serial)?.match(/../g)?.join(":") ||
    device.serial;
  return detailLine(
    deviceName(device),
    model || device.model || device.discovery?.model,
    firmware || device.discovery?.firmware,
    device.host,
    mac,
  );
}

/** A device's address and MAC address, for rows that already name its model. */
export function deviceAddress(device: Device): string {
  return [
    device.host,
    device.discovery?.macaddress ||
      macKey(device.serial)?.match(/../g)?.join(":") ||
      device.serial,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** A discovered device's second line, in the same order as a saved one. */
export function discoveredDetails(device: DiscoveredDevice): string {
  return detailLine(
    device.name || device.host,
    device.model,
    device.firmware,
    device.name ? device.host : "",
    device.macaddress,
  );
}
