import { defineConfig } from "@playwright/test";

// e2e against the production build: `npm run build` first, and `npm run build:fixtures` for the blog, whose tests run on a
// second build with sample posts (tests/fixtures/notes). Set CHROME to use a local Chromium.
const site = process.env.BASE || "http://127.0.0.1:3200";
const notes = process.env.NOTES_BASE || "http://127.0.0.1:3201";
const serve = (url: string, env: Record<string, string> = {}) => ({ command: `npx next start -p ${new URL(url).port}`, url: `${url}/robots.txt`, reuseExistingServer: true, timeout: 60_000, env });

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  fullyParallel: true,
  reporter: "list",
  use: {
    viewport: { width: 1440, height: 900 },
    launchOptions: process.env.CHROME ? { executablePath: process.env.CHROME } : {},
  },
  projects: [
    { name: "site", testIgnore: /notes\.spec/, use: { baseURL: site } },
    { name: "notes", testMatch: /notes\.spec/, use: { baseURL: notes } },
  ],
  webServer: [...(process.env.BASE ? [] : [serve(site)]), ...(process.env.NOTES_BASE ? [] : [serve(notes, { CONTENT: "fixtures" })])],
});
