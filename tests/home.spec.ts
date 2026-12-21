import { expect, test, type Page } from "@playwright/test";

test.afterEach(async ({ page }) => {
  const errors = (await page.consoleMessages())
    .filter((message) => message.type() === "error")
    .map((message) => message.text());
  expect(errors).toEqual([]);
  expect(await page.pageErrors()).toEqual([]);
});

test("Home shows the greeting, tagline and approved intro on load", async ({ page }) => {
  await page.goto("/");
  const hero = page.getByRole("heading", { level: 1, name: "Hey, I'm Nik." });
  await expect(hero).toBeVisible();
  await expect(
    page.getByText("Jack of all trades, master of a few.", { exact: true }),
  ).toBeVisible();
  const intro = page.locator(".home .intro");
  await expect(intro).toBeVisible();
  await expect(intro).toHaveText(
    "I've spent 7+ years building B2B SaaS products, leading product engineering teams, " +
      "and running my own AI-powered content marketing business for e-commerce brands. " +
      "I do my best work where technology, problem-solving and people meet: understanding " +
      "what a client needs, building the solution, and explaining it clearly to technical and business audiences.",
    { useInnerText: true },
  );
  // Wait for Reveal to run so the server-rendered opacity cannot pass early.
  const reveal = page.locator(".home .rv");
  await expect(reveal).toHaveClass(/\bin\b/);
  await expect(reveal).toHaveCSS("opacity", "1");
});

test("Tab shows a focus ring on both Home actions", async ({ page, colorScheme }) => {
  await page.goto("/");
  const focus = colorScheme === "dark" ? "rgb(255, 114, 0)" : "rgb(10, 4, 191)";
  await page.getByRole("banner").getByRole("button").focus();
  for (const name of ["Read my CV", "Contact"]) {
    await page.keyboard.press("Tab");
    const link = page.getByRole("main").getByRole("link", { name, exact: true });
    await expect(link).toBeFocused();
    expect(await link.evaluate((el) => el.matches(":focus-visible"))).toBe(true);
    await expect(link).toHaveCSS("outline-style", "solid");
    await expect(link).toHaveCSS("outline-width", "2px");
    await expect(link).toHaveCSS("outline-color", focus);
    await expect(link).toHaveCSS("outline-offset", "3px");
  }
});

test("the signature stays inside the content width", async ({ page }) => {
  await page.goto("/");
  // The phone projects run at 390px. Check the desktop layout here too.
  await page.evaluate(() => document.fonts.ready);
  const layout = await page
    .locator(".signature circle:visible")
    .evaluate((dot) => ({
      dotRight: dot.getBoundingClientRect().right,
      contentRight: document.querySelector(".tagline")!.getBoundingClientRect().right,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
  expect(layout.dotRight).toBeLessThanOrEqual(layout.contentRight);
  expect(layout.overflow).toBe(0);
});

for (const [name, path] of [
  ["Read my CV", "/cv"],
  ["Contact", "/contact"],
]) {
  test(`Home link "${name}" opens ${path}`, async ({ page }) => {
    await page.goto("/");
    const link = page.getByRole("main").getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("href", path);
    await link.click();
    await expect(page).toHaveURL(path);
  });
}

async function expectDrawnSignature(page: Page) {
  const signature = page.locator(".signature");
  await expect(signature.locator("path")).toHaveCSS("stroke-dashoffset", "0px");
  // A horizontal SVG line has zero height, so :visible excludes it.
  const offsets = await signature.locator("line").evaluateAll((lines) =>
    lines
      .filter((line) => line.getBoundingClientRect().width > 0)
      .map((line) => getComputedStyle(line).strokeDashoffset),
  );
  expect(offsets).toEqual(["0px"]);
  await expect(signature.locator(".end")).toHaveCSS("opacity", "1");
  await expect(signature.locator("circle:visible")).toBeVisible();
}

test("the signature draws once and stays drawn", async ({ page }) => {
  await page.goto("/");
  const iterations = await page.locator(".signature").evaluate(async (svg) => {
    const animations = svg.getAnimations({ subtree: true });
    await Promise.all(animations.map((animation) => animation.finished));
    return animations.map((animation) => animation.effect?.getTiming().iterations);
  });
  expect(iterations).toEqual([1, 1, 1]);
  await expectDrawnSignature(page);
});

async function expectStaticHome(page: Page) {
  await page.goto("/");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expectDrawnSignature(page);
  await expect(page.locator(".home .rv")).toHaveCSS("opacity", "1");
}

test("reduced motion shows the complete Home without animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  try {
    await expectStaticHome(page);
  } finally {
    await page.emulateMedia({ reducedMotion: null });
  }
});

test("Home stays drawn without JavaScript @nojs", async ({ page }) => {
  await expectStaticHome(page);
});
