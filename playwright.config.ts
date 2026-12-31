import { defineConfig } from "@playwright/test";

const databaseUrl = process.env.E2E_DATABASE_URL;
// The tests create and delete data, so only a database on this machine will do.
if (!databaseUrl || !/@(localhost|127\.0\.0\.1)[:/]/.test(databaseUrl)) {
  throw new Error("Set E2E_DATABASE_URL to a disposable Postgres on localhost. See CONTRIBUTING.md.");
}

const PORT = 3111;

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the Chrome already installed; set E2E_BROWSER_CHANNEL="" for Playwright's Chromium.
    channel: process.env.E2E_BROWSER_CHANNEL ?? "chrome",
    screenshot: "only-on-failure",
  },
  webServer: [
    { command: "node tests/e2e/fake-ai.mjs", url: "http://localhost:54330", reuseExistingServer: false },
    {
      command: `npx next dev -p ${PORT}`,
      url: `http://localhost:${PORT}/setup`,
      reuseExistingServer: false,
      timeout: 180_000,
      env: {
        E2E_FAKE_AUTH: "1",
        DATABASE_URL: databaseUrl,
        AI_PROVIDER: "openai",
        OPENAI_BASE_URL: "http://localhost:54330/v1",
        OPENAI_API_KEY: "",
        AI_MODEL: "fake",
      },
    },
  ],
});
