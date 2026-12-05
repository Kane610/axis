import { defineConfig } from "@playwright/test";

export default defineConfig({
  fullyParallel: true,
  workers: 6,
  testDir: "./tests",
  testMatch: "**/*.spec.js",
  use: { browserName: "chromium" },
});
