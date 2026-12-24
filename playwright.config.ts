import { defineConfig, devices } from "@playwright/test";

// Tests run against the built site (dist/), so run `npm run build` first.
// `npm test` does both.
//
// They drive the browsers already installed on the machine (Chrome and Edge)
// instead of Playwright's own downloads, so `npx playwright install` is not
// needed. Run one browser with e.g. `npm run e2e -- --project=desktop-edge`.
const port = 4322;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1280, height: 800 } } },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" } },
    { name: "desktop-edge", use: { ...devices["Desktop Edge"], channel: "msedge", viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: "node tests/serve.mjs",
    env: { PORT: String(port) },
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
});
