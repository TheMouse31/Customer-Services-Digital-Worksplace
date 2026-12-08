import { defineConfig, devices } from "@playwright/test";

const PORT_WEB = 5173;
const PORT_API = 4000;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT_WEB}`,
    trace: "on-first-retry",
  },
  webServer: [
    {
      command: "npm run start -w @airbus-workplace/api",
      url: `http://127.0.0.1:${PORT_API}/api/health`,
      reuseExistingServer: !process.env.CI,
      cwd: "../..",
      env: {
        ...process.env,
        AUTH_MODE: "demo",
        CATALOG_MODE: "demo",
        API_PORT: String(PORT_API),
        API_HOST: "127.0.0.1",
        CORS_ORIGIN: `http://127.0.0.1:${PORT_WEB}`,
        SESSION_SECRET: "playwright-session-secret-32c",
        COOKIE_SECURE: "false",
      },
      timeout: 120_000,
    },
    {
      // Dev server proxies /api → API (preview does not)
      command: "npm run dev -w @airbus-workplace/web -- --host 127.0.0.1 --port 5173",
      url: `http://127.0.0.1:${PORT_WEB}`,
      reuseExistingServer: !process.env.CI,
      cwd: "../..",
      timeout: 120_000,
    },
  ],
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
