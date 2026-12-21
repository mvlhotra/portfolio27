import { defineConfig } from "@playwright/test";

const port = 3102;
const baseURL = `http://127.0.0.1:${port}`;
const singleProcess = process.env.CODEX_SANDBOX === "seatbelt";

const desktop = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };

const matrix = [
  {
    name: "desktop-dark",
    use: {
      viewport: desktop,
      colorScheme: "dark" as const,
    },
  },
  {
    name: "desktop-light",
    use: {
      viewport: desktop,
      colorScheme: "light" as const,
    },
  },
  {
    name: "phone-dark",
    use: {
      viewport: phone,
      isMobile: true,
      hasTouch: true,
      colorScheme: "dark" as const,
    },
  },
  {
    name: "phone-light",
    use: {
      viewport: phone,
      isMobile: true,
      hasTouch: true,
      colorScheme: "light" as const,
    },
  },
];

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
    ...matrix.map(({ name, use }) => ({
      name,
      grepInvert: /@nojs/,
      use,
    })),
    ...matrix.map(({ name, use }) => ({
      name: `${name}-nojs`,
      grep: /@nojs/,
      use: {
        ...use,
        javaScriptEnabled: false,
      },
    })),
  ],
});
