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
      sessionStorage.removeItem("__capture_first_frame");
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
      sessionStorage.removeItem("__capture_first_frame");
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

    // Seed the saved preference before navigating, and arm the first-frame
    // probe gated on sessionStorage so nothing leaks across reused pages.
    await page.evaluate((theme) => {
      localStorage.setItem("theme", theme);
      sessionStorage.setItem("__capture_first_frame", "1");
    }, savedTheme);

    await page.addInitScript(() => {
      try {
        if (sessionStorage.getItem("__capture_first_frame") !== "1") return;
      } catch {
        return;
      }

      const w = window as unknown as {
        __firstFrame?: {
          dataTheme: string | null;
          hasJsClass: boolean;
          htmlBg: string;
          bodyBg: string;
          flipLabel: string | null;
        };
      };

      const capture = () => {
        if (w.__firstFrame) return;
        if (!document.body || document.styleSheets.length === 0) {
          requestAnimationFrame(capture);
          return;
        }
        const flip = document.querySelector("button.theme-flip");
        w.__firstFrame = {
          dataTheme: document.documentElement.getAttribute("data-theme"),
          hasJsClass: document.documentElement.classList.contains("js"),
          htmlBg: getComputedStyle(document.documentElement).backgroundColor,
          bodyBg: getComputedStyle(document.body).backgroundColor,
          flipLabel: flip?.getAttribute("aria-label") ?? null,
        };
      };

      requestAnimationFrame(capture);
    });

    // Delay Next.js client bundles so the first paintable frame with a body is
    // sampled before React hydrates.
    const delayScripts = async (route: Parameters<Parameters<typeof page.route>[1]>[0]) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      await route.continue();
    };
    await page.route("**/_next/static/**/*.js", delayScripts);

    try {
      await page.goto("/work", { waitUntil: "load" });

      const firstFrame = await page.evaluate(() => {
        const w = window as unknown as {
          __firstFrame?: {
            dataTheme: string | null;
            hasJsClass: boolean;
            htmlBg: string;
            bodyBg: string;
            flipLabel: string | null;
          };
        };
        return w.__firstFrame ?? null;
      });

      expect(firstFrame).not.toBeNull();
      expect(firstFrame?.flipLabel).toBe("Switch theme");
      expect(firstFrame?.dataTheme).toBe(savedTheme);
      expect(firstFrame?.hasJsClass).toBe(true);
      expect(firstFrame?.htmlBg).toBe(BG[savedTheme]);
      expect(firstFrame?.bodyBg).toBe(BG[savedTheme]);

      // Confirm the hydrated page agrees with the first frame.
      await expect(page.locator("button.theme-flip")).toHaveAttribute(
        "aria-label",
        expectedLabel(savedTheme),
      );
      const hydrated = await page.evaluate(() => ({
        dataTheme: document.documentElement.getAttribute("data-theme"),
        htmlBg: getComputedStyle(document.documentElement).backgroundColor,
        bodyBg: getComputedStyle(document.body).backgroundColor,
      }));
      expect(hydrated.dataTheme).toBe(savedTheme);
      expect(hydrated.htmlBg).toBe(BG[savedTheme]);
      expect(hydrated.bodyBg).toBe(BG[savedTheme]);
    } finally {
      await page.unroute("**/_next/static/**/*.js", delayScripts);
    }
  });
});
