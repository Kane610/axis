import { defineConfig } from "@playwright/test";

// Performance measurements run one at a time so they do not compete for CPU.
export default defineConfig({
  workers: 1,
  testDir: "./tests/perf",
  testMatch: "**/*.perf.js",
  use: { browserName: "chromium" },
});
