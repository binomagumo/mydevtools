import { defineConfig, devices } from "@playwright/test";

const webServers = [
  {
    command: "npm run start -- --hostname 127.0.0.1 --port 3100",
    url: "http://127.0.0.1:3100/tools/json/formatter",
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGTERM" as const, timeout: 1_000 },
    timeout: 120_000,
  },
  {
    command:
      "dotnet ../backend/bin/Release/net10.0/Backend.dll --urls http://127.0.0.1:5183",
    url: "http://127.0.0.1:5183/api/health",
    reuseExistingServer: !process.env.CI,
    gracefulShutdown: { signal: "SIGTERM" as const, timeout: 1_000 },
    timeout: 120_000,
  },
];

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    permissions: ["clipboard-read", "clipboard-write"],
  },
  webServer: webServers,
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 5"] },
    },
  ],
});
