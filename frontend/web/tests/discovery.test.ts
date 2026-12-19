import { expect, test, vi } from "vitest";
import type { AxisConnection } from "../src/data/connection";
import type { DiscoveredDevice } from "../src/data/devices";
import { DiscoveryController } from "../src/features/discovery";

const device = (host: string) => ({ host }) as DiscoveredDevice;

function controller() {
  let stream: {
    found: (device: DiscoveredDevice) => void;
    resolve: (devices: DiscoveredDevice[]) => void;
    reject: (error: Error) => void;
  } | null = null;
  const connection = {
    callWS: (
      _type: string,
      _params: unknown,
      found: (device: DiscoveredDevice) => void,
    ) =>
      new Promise((resolve, reject) => {
        stream = { found, resolve, reject };
      }),
  } as unknown as AxisConnection;
  const host = {
    connection,
    canScan: vi.fn(() => true),
    clearRegistration: vi.fn(),
    requestUpdate: vi.fn(),
  };
  const discovery = new DiscoveryController(host);
  return { discovery, host, stream: () => stream! };
}

test("the final list keeps the order devices appeared in", async () => {
  const { discovery, host, stream } = controller();
  const scanning = discovery.scan();
  expect(host.clearRegistration).toHaveBeenCalled();
  stream().found(device("b"));
  stream().found(device("a"));
  expect(discovery.state?.status).toBe("scanning");
  stream().resolve([device("a"), device("c"), device("b")]);
  await scanning;
  expect(discovery.state).toEqual({
    status: "complete",
    devices: [device("b"), device("a"), device("c")],
  });
  expect(host.requestUpdate).toHaveBeenCalled();
});

test("an interrupted scan keeps the devices found so far", async () => {
  const { discovery, stream } = controller();
  const scanning = discovery.scan();
  stream().found(device("a"));
  discovery.interrupt();
  stream().reject(new Error("Connection lost."));
  await scanning;
  expect(discovery.state).toEqual({
    status: "interrupted",
    devices: [device("a")],
  });
});

test("does not scan while another scan runs or scanning is not allowed", () => {
  const { discovery, host } = controller();
  host.canScan.mockReturnValue(false);
  void discovery.scan();
  expect(discovery.state).toBeNull();
  host.canScan.mockReturnValue(true);
  void discovery.scan();
  void discovery.scan();
  expect(host.clearRegistration).toHaveBeenCalledTimes(1);
});
