import { expect, test } from "@playwright/test";
import { openApp } from "./helpers.js";

test("reloads the page when the server comes back with a new web client", async ({
  page,
}) => {
  await page.clock.install();
  const { sockets, tokens, server } = await openApp(page);
  let loads = 0;
  page.on("load", () => loads++);

  sockets[0].close({ code: 1001 });
  await page.clock.fastForward(2100);
  await expect.poll(() => tokens.length).toBe(2);
  await expect(page.getByRole("button", { name: "Discover" })).toBeVisible();
  expect(loads).toBe(0);

  server.build = "second-build";
  sockets[1].close({ code: 1001 });
  await page.clock.fastForward(2100);
  await expect.poll(() => loads).toBe(1);
  await expect.poll(() => tokens.length).toBe(4);
  await expect(page.getByRole("button", { name: "Discover" })).toBeVisible();
  expect(loads).toBe(1);
});
