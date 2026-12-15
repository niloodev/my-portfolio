import { defineConfig } from "@playwright/test";

// e2e against the production build: `npm run build` first. Set CHROME to use a local Chromium.
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: process.env.BASE || "http://127.0.0.1:3200",
    viewport: { width: 1440, height: 900 },
    launchOptions: process.env.CHROME ? { executablePath: process.env.CHROME } : {},
  },
  webServer: process.env.BASE
    ? undefined
    : { command: "npx next start -p 3200", url: "http://127.0.0.1:3200/robots.txt", reuseExistingServer: true, timeout: 60_000 },
});
