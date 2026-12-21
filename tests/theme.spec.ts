import { expect, test } from "@playwright/test";

const BG = {
  dark: "rgb(14, 14, 18)",
  light: "rgb(246, 247, 249)",
} as const;

function oppositeOf(theme: "dark" | "light"): "dark" | "light" {
  return theme === "dark" ? "light" : "dark";
}

function expectedLabel(activeTheme: "dark" | "light"): string {
  return activeTheme === "dark"
    ? "Switch to light theme"
    : "Switch to dark theme";
}

test.describe("Theme system and toggle", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.removeItem("theme");
      document.documentElement.removeAttribute("data-theme");
    });
  });

  test.afterEach(async ({ page }) => {
    const errors = (await page.consoleMessages())
      .filter((message) => message.type() === "error")
      .map((message) => message.text());
    expect(errors).toEqual([]);
    expect(await page.pageErrors()).toEqual([]);

    await page.emulateMedia({ colorScheme: null });
    await page.evaluate(() => {
      localStorage.removeItem("theme");
      document.documentElement.removeAttribute("data-theme");
    });
  });

  test("follows the system theme by default and responds to live OS changes", async ({
    page,
  }, testInfo) => {
    const systemTheme = testInfo.project.name.endsWith("-light")
      ? "light"
      : "dark";
    const otherTheme = oppositeOf(systemTheme);

    await page.goto("/work");

    const state = await page.evaluate(() => ({
      dataTheme: document.documentElement.getAttribute("data-theme"),
      hasJsClass: document.documentElement.classList.contains("js"),
      htmlBg: getComputedStyle(document.documentElement).backgroundColor,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));

    expect(state.dataTheme).toBeNull();
    expect(state.hasJsClass).toBe(true);
    expect(state.htmlBg).toBe(BG[systemTheme]);
    expect(state.bodyBg).toBe(BG[systemTheme]);

    const flip = page.locator("button.theme-flip");
    await expect(flip).toHaveAttribute("aria-label", expectedLabel(systemTheme));

    await page.emulateMedia({ colorScheme: otherTheme });
    await expect(flip).toHaveAttribute("aria-label", expectedLabel(otherTheme));
    const liveBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(liveBg).toBe(BG[otherTheme]);
  });

  test("flipping switches theme, updates label, and survives reload", async ({
    page,
  }, testInfo) => {
    const systemTheme = testInfo.project.name.endsWith("-light")
      ? "light"
      : "dark";
    const flippedTheme = oppositeOf(systemTheme);

    await page.goto("/work");
    const flip = page.locator("button.theme-flip");
    await expect(flip).toHaveAttribute("aria-label", expectedLabel(systemTheme));

    await flip.click();

    await expect(flip).toHaveAttribute(
      "aria-label",
      expectedLabel(flippedTheme),
    );
    const afterFlip = await page.evaluate(() => ({
      dataTheme: document.documentElement.getAttribute("data-theme"),
      saved: localStorage.getItem("theme"),
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));
    expect(afterFlip.dataTheme).toBe(flippedTheme);
    expect(afterFlip.saved).toBe(flippedTheme);
    expect(afterFlip.bodyBg).toBe(BG[flippedTheme]);

    await page.reload();

    await expect(flip).toHaveAttribute(
      "aria-label",
      expectedLabel(flippedTheme),
    );
    const afterReload = await page.evaluate(() => ({
      dataTheme: document.documentElement.getAttribute("data-theme"),
      saved: localStorage.getItem("theme"),
      htmlBg: getComputedStyle(document.documentElement).backgroundColor,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));
    expect(afterReload.dataTheme).toBe(flippedTheme);
    expect(afterReload.saved).toBe(flippedTheme);
    expect(afterReload.htmlBg).toBe(BG[flippedTheme]);
    expect(afterReload.bodyBg).toBe(BG[flippedTheme]);
  });

  test("first paint already has the saved theme background before hydration", async ({
    page,
  }, testInfo) => {
    const systemTheme = testInfo.project.name.endsWith("-light")
      ? "light"
      : "dark";
    const savedTheme = oppositeOf(systemTheme);

    await page.goto("/work");
    await page.locator("button.theme-flip").click();

    // Prevent all Next.js client scripts from running so only the blocking head
    // script and server HTML/CSS determine the first-painted theme.
    await page.route("**/_next/static/**/*.js", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: "",
      }),
    );

    await page.goto("/work", { waitUntil: "domcontentloaded" });

    const preHydration = await page.evaluate(() => ({
      dataTheme: document.documentElement.getAttribute("data-theme"),
      hasJsClass: document.documentElement.classList.contains("js"),
      htmlBg: getComputedStyle(document.documentElement).backgroundColor,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));

    expect(preHydration.dataTheme).toBe(savedTheme);
    expect(preHydration.hasJsClass).toBe(true);
    expect(preHydration.htmlBg).toBe(BG[savedTheme]);
    expect(preHydration.bodyBg).toBe(BG[savedTheme]);

    await page.unroute("**/_next/static/**/*.js");
  });
});
