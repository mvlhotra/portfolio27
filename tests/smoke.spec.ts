import { expect, test, type Page } from "@playwright/test";

const routes = [
  { path: "/", label: "Home" },
  { path: "/work", label: "Work" },
  { path: "/cv", label: "CV" },
  { path: "/contact", label: "Contact" },
] as const;

function mainNav(page: Page) {
  return page.getByRole("navigation", { name: "Main" });
}

async function expectCurrentPage(page: Page, route: (typeof routes)[number]) {
  await expect(page).toHaveURL(route.path);
  await expect(page.locator("h1:visible")).toBeVisible();
  const current = mainNav(page).locator('a[aria-current="page"]');
  await expect(current).toHaveText([route.label]);
  await expect(current).toHaveAttribute("href", route.path);
}

test.describe("Portfolio pages", () => {
  test.afterEach(async ({ page }) => {
    const errors = (await page.consoleMessages())
      .filter((message) => message.type() === "error")
      .map((message) => message.text());
    expect(errors).toEqual([]);
    expect(await page.pageErrors()).toEqual([]);
  });

  for (const route of routes) {
    test(`${route.path} loads and fits the viewport`, async ({ page }) => {
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expectCurrentPage(page, route);

      const overflow = await page.evaluate(async () => {
        await document.fonts.ready;
        const root = document.documentElement;
        return root.scrollWidth - root.clientWidth;
      });
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("Main navigation follows each link and updates the current page", async ({
    page,
  }) => {
    await page.goto("/contact");
    for (const route of routes) {
      await mainNav(page).getByRole("link", { name: route.label }).click();
      await expectCurrentPage(page, route);
    }
  });

  test("Work page shows only the coming soon panel", async ({ page }) => {
    const response = await page.goto("/work");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("Work | Nik Malhotra");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Work");
    await expect(page.locator(".panel")).toHaveText("Coming soon, stay tuned.");
  });

  test("Footer has only GitHub and LinkedIn links and no mailto", async ({
    page,
  }) => {
    await page.goto("/");
    const footer = page.locator("footer.site-footer");
    const links = footer.getByRole("link");
    await expect(links).toHaveCount(2);

    const github = footer.getByRole("link", { name: "GitHub" });
    await expect(github).toHaveAttribute("href", "https://github.com/mvlhotra");

    const linkedin = footer.getByRole("link", { name: "LinkedIn" });
    await expect(linkedin).toHaveAttribute(
      "href",
      "https://linkedin.com/in/mvlhotra",
    );

    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  });

  test("Reduced motion disables reveals and animations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    try {
      await page.goto("/work");
      await expect(page.locator("button.theme-flip")).toHaveAttribute(
        "aria-label",
        /^Switch to (light|dark) theme$/,
      );

      const state = await page.evaluate(() => {
        const root = document.documentElement;
        const panel = document.querySelector(".panel");
        const styles = panel ? getComputedStyle(panel) : null;
        return {
          hasRvOn: root.classList.contains("rv-on"),
          opacity: styles?.opacity,
          animationName: styles?.animationName,
          transitionDuration: styles?.transitionDuration,
        };
      });

      expect(state.hasRvOn).toBe(false);
      expect(state.opacity).toBe("1");
      expect(state.animationName).toBe("none");
      expect(state.transitionDuration).toBe("0s");
    } finally {
      await page.emulateMedia({ reducedMotion: null });
    }
  });
});

test.describe("Pages without JavaScript @nojs", () => {
  test("Head links to the SVG, fallback and Apple icons and each returns 200", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    for (const [rel, path] of [
      ["icon", "/favicon.ico"],
      ["icon", "/icon.svg"],
      ["apple-touch-icon", "/apple-icon.png"],
    ]) {
      const link = page.locator(`head link[rel="${rel}"][href^="${path}"]`);
      await expect(link).toHaveCount(1);
      const href = await link.evaluate((el: HTMLLinkElement) => el.href);
      const response = await request.get(href);
      expect(response.status(), href).toBe(200);
    }
  });

  for (const route of routes) {
    test(`${route.path} shows full content with JavaScript disabled`, async ({
      page,
    }) => {
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).not.toHaveClass(/\bjs\b/);
      await expect(page.locator("h1:visible")).toBeVisible();
      await expect(
        page.locator("footer.site-footer").getByRole("link", { name: "GitHub" }),
      ).toBeVisible();

      const flip = page.locator("button.theme-flip");
      await expect(flip).toBeHidden();
      const flipBox = await flip.boundingBox();
      expect(flipBox?.width).toBe(44);
      expect(flipBox?.height).toBe(44);

      if (route.path === "/work") {
        await expect(page.locator(".panel")).toBeVisible();
        await expect(page.locator(".panel")).toHaveText(
          "Coming soon, stay tuned.",
        );
      }

      const hiddenReveals = await page.evaluate(() => {
        return Array.from(document.querySelectorAll(".rv")).filter(
          (el) => parseFloat(getComputedStyle(el).opacity) < 1,
        ).length;
      });
      expect(hiddenReveals).toBe(0);
    });
  }
});
