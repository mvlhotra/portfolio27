import { expect, test, type Page } from "@playwright/test";

const routes = [
  { path: "/", label: "Home" },
  { path: "/projects", label: "Projects" },
  { path: "/cv", label: "CV" },
  { path: "/contact", label: "Contact" },
];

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

  test("Main navigation follows each link and updates the current page", async ({ page }) => {
    await page.goto("/contact");
    for (const route of routes) {
      await mainNav(page).getByRole("link", { name: route.label }).click();
      await expectCurrentPage(page, route);
    }
  });
});

test("An unknown route returns 404", async ({ page }) => {
  const response = await page.goto("/unknown-route");
  expect(response?.status()).toBe(404);
});
