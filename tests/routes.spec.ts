import { expect, test } from "@playwright/test";

// Tests expecting 3xx/4xx responses intentionally live outside the
// no-console-errors hook.
test.describe("Redirects", () => {
  for (const source of [
    "/projects",
    "/projects/anything",
    "/projects/nested/path",
  ]) {
    test(`${source} answers 307 to /work without following`, async ({
      request,
    }) => {
      const response = await request.get(source, { maxRedirects: 0 });
      expect(response.status()).toBe(307);
      expect(response.headers()["location"]).toBe("/work");
    });
  }
});

test.describe("Not found (404)", () => {
  test("unknown path answers 404 and marks no nav link as current", async ({
    page,
  }) => {
    const response = await page.goto("/work/missing");
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle("Page not found | Nik Malhotra");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Page not found.",
    );
    await expect(
      page.getByRole("navigation", { name: "Main" }).locator("a[aria-current]"),
    ).toHaveCount(0);

    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test.describe("with JavaScript disabled @nojs", () => {
    test("/missing answers 404 with heading and links in server HTML", async ({
      page,
    }) => {
      const response = await page.goto("/missing");
      expect(response?.status()).toBe(404);
      await expect(page).toHaveTitle("Page not found | Nik Malhotra");
      await expect(page.locator("html")).not.toHaveClass(/\bjs\b/);
      await expect(page.locator("button.theme-flip")).toBeHidden();

      const heading = page.getByRole("heading", {
        level: 1,
        name: "Page not found.",
      });
      await expect(heading).toBeVisible();
      await expect(
        page.getByText("This address doesn't lead anywhere."),
      ).toBeVisible();

      const links = page.locator(".not-found-links");
      await expect(links.getByRole("link", { name: "Home" })).toHaveAttribute(
        "href",
        "/",
      );
      await expect(links.getByRole("link", { name: "Work" })).toHaveAttribute(
        "href",
        "/work",
      );
      await expect(links.getByRole("link", { name: "CV" })).toHaveAttribute(
        "href",
        "/cv",
      );
    });
  });
});
