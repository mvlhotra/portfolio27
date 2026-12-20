import { defineConfig } from "@playwright/test";

const port = 3102;
const baseURL = `http://127.0.0.1:${port}`;
const singleProcess = process.env.CODEX_SANDBOX === "seatbelt";

export default defineConfig({
  testDir: "./tests",
  forbidOnly: !!process.env.CI,
  reporter: "list",
  webServer: {
    command: `npm run start -- --hostname 127.0.0.1 --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
  },
  use: {
    baseURL,
    browserName: "chromium",
    launchOptions: { args: singleProcess ? ["--single-process"] : [] },
    reuseContext: singleProcess,
  },
  projects: [
    {
      name: "desktop",
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "phone",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
