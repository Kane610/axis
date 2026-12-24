import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  devices,
  health,
  interfaceRow,
  openApp,
  openFirmwareDetails,
  publishedReleases,
  respond,
  select,
} from "./helpers.js";

// WCAG 2.2 level A and AA rules that axe can check automatically. Contrast of
// control edges is not among them; tests/theme-tokens.test.ts checks it.
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Fail with each violation's rule and elements, so the report says what to fix. */
async function expectAccessible(page, screen) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(WCAG)
    .analyze();
  expect(
    violations.map(
      (violation) =>
        `${screen}: ${violation.id} (${violation.help}) at ${violation.nodes
          .map((node) => node.target.join(" "))
          .join(", ")}`,
    ),
  ).toEqual([]);
}

for (const scheme of ["light", "dark"]) {
  test.describe(`${scheme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
    });

    test("device list and Server settings pass axe", async ({ page }) => {
      await openApp(page);
      await expectAccessible(page, "device list");
      await page.getByRole("button", { name: "Server settings" }).click();
      await expect(
        page.getByRole("dialog", { name: "Server settings" }),
      ).toBeVisible();
      await expectAccessible(page, "Server settings");
    });

    test("Updates passes axe", async ({ page }) => {
      await openApp(page);
      await page.getByRole("button", { name: "Updates", exact: true }).click();
      await expect(
        page.getByRole("dialog", { name: "Updates", exact: true }),
      ).toBeVisible();
      await expectAccessible(page, "Updates");
    });

    test("a parked device in Updates passes axe", async ({ page }) => {
      const { onlineFirmware } = await openApp(page);
      onlineFirmware.devices.A = {
        model: "A9161",
        installed: "1.84.3",
        version: "1.84.4",
        url: "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
        checked_at: 100,
        attempted_at: 100,
        error: "",
        comparison: "newer",
        downloads: [],
      };
      await page.getByRole("button", { name: "Updates", exact: true }).click();
      const updates = page.getByRole("dialog", {
        name: "Updates",
        exact: true,
      });
      await updates
        .getByRole("button", { name: "Check online", exact: true })
        .click();
      await updates
        .getByRole("button", { name: "Park Camera A until newer firmware" })
        .click();
      await expect(updates).toContainText("1 parked device is hidden");
      await updates.getByRole("button", { name: "All devices" }).click();
      await expect(
        updates.getByRole("button", { name: "Unpark Camera A", exact: true }),
      ).toBeVisible();
      await expectAccessible(page, "a parked device in Updates");
    });

    test("published releases in Updates pass axe", async ({ page }) => {
      const { onlineFirmware, firmwareReleases } = await openApp(page);
      onlineFirmware.folder = "/firmware";
      onlineFirmware.devices.A = {
        model: "A9161",
        installed: "1.84.3",
        version: "1.84.4",
        url: "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
        checked_at: 100,
        attempted_at: 100,
        error: "",
        comparison: "newer",
        downloads: [],
      };
      publishedReleases(firmwareReleases);
      await page.getByRole("button", { name: "Updates", exact: true }).click();
      const row = page
        .getByRole("dialog", { name: "Updates", exact: true })
        .getByRole("region", { name: "A9161" });
      await page
        .getByRole("dialog", { name: "Updates", exact: true })
        .getByRole("button", { name: "Check online", exact: true })
        .click();
      await row
        .getByRole("button", { name: "Published releases", exact: true })
        .click();
      const dialog = page.getByRole("dialog", {
        name: "Published releases",
      });
      await dialog
        .getByRole("button", { name: "Show 1 older 1.81 release" })
        .click();
      await expect(
        dialog.getByRole("button", { name: "Download 1.81.0", exact: true }),
      ).toBeVisible();
      await expectAccessible(page, "published releases in Updates");
    });

    test("published releases pass axe", async ({ page }) => {
      const { requests, onlineFirmware, firmwareReleases } =
        await openApp(page);
      onlineFirmware.folder = "/firmware";
      onlineFirmware.devices.A = {
        model: "A9161",
        installed: "1.84.3",
        version: "1.84.4",
        url: "https://ftp.axis.com/pub/axis/software/PACS/A9161/",
        checked_at: 100,
        attempted_at: 100,
        error: "",
        comparison: "newer",
        downloads: [
          {
            version: "1.80.0",
            stage: "downloading",
            filename: "",
            received: 1048576,
            total: 52428800,
            error: "",
          },
        ],
      };
      publishedReleases(firmwareReleases);
      const details = await openFirmwareDetails(page, requests);
      await details
        .getByRole("button", { name: "Check online", exact: true })
        .click();
      await details
        .getByRole("button", { name: "Published releases", exact: true })
        .click();
      const dialog = page.getByRole("dialog", {
        name: "Published releases",
      });
      await expect(
        dialog.getByRole("progressbar", { name: "Downloading 1.80.0" }),
      ).toBeVisible();
      await expect(dialog).toContainText("Installed");
      await expectAccessible(page, "published releases");
    });

    test("firmware management passes axe", async ({ page }) => {
      const { requests } = await openApp(page);
      await select(page, "A", requests, 1);
      await respond(page, requests[0], health("Camera"));
      const device = page.getByRole("dialog", { name: "Camera A" });
      await device
        .getByRole("button", { name: "Interfaces", exact: true })
        .click();
      await expect.poll(() => requests.length).toBe(2);
      await respond(page, requests[1], [
        { name: "firmware_management", supported: true },
      ]);
      await device
        .getByRole("button", interfaceRow("firmware_management"))
        .click();
      await expect.poll(() => requests.length).toBe(3);
      await respond(page, requests[2], {
        status: {
          active_firmware_version: "12",
          active_firmware_part: "part",
          inactive_firmware_version: "11",
          is_committed: false,
          pending_commit: "boot",
          time_to_rollback: 540,
          last_upgrade_at: null,
        },
        versions: ["1.4"],
      });
      const details = page.locator("axis-dialog.interface-details dialog");
      await details.getByRole("button", { name: "Factory default" }).click();
      await expect(
        details.getByRole("group", { name: /^Factory default on/ }),
      ).toBeVisible();
      await expectAccessible(page, "firmware management");
    });

    test("the firmware upgrade dialog passes axe", async ({ page }) => {
      const { requests } = await openApp(page);
      const details = await openFirmwareDetails(page, requests);
      await details.getByRole("button", { name: "Upgrade firmware" }).click();
      const upgrade = page.getByRole("dialog", { name: "Upgrade Camera A" });
      await expect(upgrade).toBeVisible();
      await expectAccessible(page, "firmware upgrade");
      await upgrade.locator('input[type="file"]').setInputFiles({
        name: "upgrade.bin",
        mimeType: "application/octet-stream",
        buffer: Buffer.from("firmware"),
      });
      await upgrade.getByRole("button", { name: "Show options" }).click();
      await upgrade.getByLabel("Settings").selectOption("hard");
      await expect(
        upgrade.getByRole("region", { name: "2 · What will happen" }),
      ).toBeVisible();
      await expectAccessible(page, "firmware upgrade with options");
    });

    test("the Device requests panel passes axe at 390 px", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const { requests } = await openApp(page);
      await select(page, "A", requests, 1);
      await respond(page, requests[0], health("Camera"));
      const panel = page
        .getByRole("dialog", { name: "Camera A" })
        .locator("details.device-requests");
      await panel.getByText("Device requests", { exact: true }).click();
      await expect.poll(() => requests.length).toBe(2);
      const entry = {
        started_at: 1766500000.123,
        method: "POST",
        path: "/axis-cgi/basicdeviceinfo.cgi?pwd=[redacted]",
        body: '{"apiVersion":"1.0","method":"getAllProperties"}',
        status: 200,
        error: "",
        duration_ms: 12,
        response_bytes: 33,
        response: '{"apiVersion":"1.0","data":{}}',
      };
      await respond(page, requests[1], [
        entry,
        {
          ...entry,
          status: null,
          error: "ClientConnectorError",
          body: "",
          response: "",
        },
        { ...entry, status: 503 },
      ]);
      await expect(panel.getByRole("listitem")).toHaveCount(3);
      await panel.getByText("HTTP 503").click();
      await expectAccessible(page, "Device requests");
    });

    test("device views pass axe", async ({ page }) => {
      const { requests } = await openApp(page);
      await select(page, "A", requests, 1);
      await respond(page, requests[0], health("Camera"));
      const dialog = page.getByRole("dialog", { name: "Camera A" });
      await expect(
        dialog.getByRole("heading", { name: "Device actions" }),
      ).toBeVisible();
      await expectAccessible(page, "Device information");

      await dialog
        .getByRole("button", { name: "Settings", exact: true })
        .click();
      await expect.poll(() => requests.length).toBe(2);
      await respond(page, requests[1], {
        device: devices[0],
        username: "operator",
      });
      await expect(
        dialog.getByRole("textbox", { name: "Alias" }),
      ).toBeVisible();
      await expectAccessible(page, "Device settings");
      await dialog.getByRole("button", { name: "Device information" }).click();

      await dialog.getByRole("button", { name: "APIs" }).click();
      await expect.poll(() => requests.length).toBe(3);
      await respond(page, requests[2], [
        { id: "light-control", name: "Light Control", version: "1.1" },
      ]);
      await expect(dialog.getByRole("list", { name: "APIs" })).toBeVisible();
      await expectAccessible(page, "APIs");
      await dialog.getByRole("button", { name: "Probe an API…" }).click();
      const probe = page.getByRole("dialog", { name: "Probe an API" });
      await probe.getByLabel("Path").fill("/axis-cgi/siren_and_light.cgi");
      await probe.getByRole("button", { name: "Send read" }).click();
      await expect.poll(() => requests.length).toBe(4);
      await respond(page, requests[3], { data: { apiVersions: ["1.0"] } });
      await expect(probe.getByRole("heading", { name: "Reply" })).toBeVisible();
      await expectAccessible(page, "Probe an API");
      await page.keyboard.press("Escape");

      await dialog.getByRole("button", { name: "Interfaces" }).click();
      await expect.poll(() => requests.length).toBe(5);
      await respond(page, requests[4], [
        {
          name: "light_control",
          supported: true,
          api_id: "light-control",
          api_version: "1.1",
          initialized: true,
          listed: true,
          items: 2,
        },
        { name: "siren_and_light", supported: true },
        { name: "device_configuration.siren_and_light", supported: true },
      ]);
      const light = dialog.getByRole("button", interfaceRow("light_control"));
      await expect(light).toBeVisible();
      await expectAccessible(page, "Interfaces");
      await light.click();
      await expect.poll(() => requests.length).toBe(6);
      await respond(page, requests[5], { lights: [] });
      await expect(
        page.getByRole("dialog", { name: "light_control" }),
      ).toBeVisible();
      await expectAccessible(page, "interface details");
      await page.keyboard.press("Escape");

      await dialog.getByRole("button", interfaceRow("siren_and_light")).click();
      await expect.poll(() => requests.length).toBe(7);
      await respond(page, requests[6], {
        capabilities: {
          poe_class: "4",
          patterns: {
            siren: [
              {
                name: "Siren: Evac",
                intensity: { 4: { default: 2, possible: [1, 2, 3] } },
                priority: { default: 3, possible: [1, 2, 3] },
              },
            ],
          },
        },
        profiles: {
          Alarm: { id: "Alarm", description: "Loud", signals: { siren: {} } },
        },
        status: [
          {
            duration_left: 9,
            function: "siren",
            id: 1,
            profile: null,
            signal: { pattern: "Siren: Evac", intensity: 2, priority: 3 },
          },
        ],
      });
      const sirens = page.getByRole("dialog", {
        name: "siren_and_light",
      });
      await expect(
        sirens.getByRole("list", { name: "Running now" }),
      ).toBeVisible();
      await sirens.getByLabel("Pattern").selectOption("Siren: Evac");
      await expectAccessible(page, "siren and light details");
      await page.keyboard.press("Escape");

      await dialog
        .getByRole("button", interfaceRow("Siren and light configuration"))
        .click();
      await expect.poll(() => requests.length).toBe(8);
      await respond(page, requests[7], {
        0: {
          id: "0",
          functions: {
            Siren: {
              name: "Siren",
              function_class: "SIREN",
              health_check_supported: true,
              patterns: {
                Evac: { name: "Evac", intensities: [1, 2], priorities: [1] },
              },
              tasks: {
                3: { id: "3", pattern: "Evac", intensity: 2, duration_left: 9 },
              },
            },
            Light: {
              name: "Light",
              function_class: "LIGHT",
              beam_shape: { default: "Wide", shapes: ["Wide", "Narrow"] },
              patterns: {},
              tasks: {},
            },
          },
          maintenance_mode: { running: false, supported: true },
          profiles: {
            Alarm: {
              name: "Alarm",
              description: "Loud",
              functions: { Siren: { pattern: "Evac" } },
              resume_on_startup: false,
            },
          },
        },
      });
      const configured = page.getByRole("dialog", {
        name: "Siren and light configuration",
      });
      await expect(
        configured.getByRole("list", { name: "Running now" }),
      ).toBeVisible();
      const form = configured.getByRole("group", { name: "Start a pattern" });
      await form.getByLabel("Function").selectOption("Siren");
      await form.getByLabel("Pattern").selectOption("Evac");
      await expectAccessible(page, "siren and light configuration details");
      await configured
        .getByRole("button", { name: "Remove profile Alarm" })
        .click();
      await expectAccessible(page, "siren and light profile removal");
      // Escape answers the confirmation first, then closes the dialog.
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");

      await dialog.getByRole("button", { name: "Applications" }).click();
      await expect
        .poll(() =>
          requests.find((request) => request.type === "device/applications"),
        )
        .toBeTruthy();
      await respond(
        page,
        requests.find((request) => request.type === "device/applications"),
        [
          {
            name: "objectanalytics",
            nice_name: "Object Analytics",
            status: "Running",
            version: "2.0",
            vendor: "Axis",
            license_status: "Valid",
            configuration_page: "",
          },
        ],
      );
      await expect(
        dialog.getByRole("button", { name: /^Object Analytics/ }),
      ).toBeVisible();
      await expectAccessible(page, "Applications");

      await dialog.getByRole("button", { name: "Events" }).click();
      await expectAccessible(page, "Events");
    });
  });
}
