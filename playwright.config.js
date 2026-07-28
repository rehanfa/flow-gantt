import { defineConfig, devices } from "@playwright/test";

const chromeDesktop = {
  ...devices["Desktop Chrome"],
  channel: "chrome",
  viewport: { width: 1680, height: 900 },
};

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    viewport: { width: 1680, height: 900 },
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "smoke",
      testMatch: "**/smoke/**/*.spec.js",
      use: chromeDesktop,
    },
    {
      name: "regression",
      testMatch: "**/e2e/**/*.spec.js",
      use: chromeDesktop,
    },
  ],
});
