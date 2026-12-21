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

test("the signature joins the loops to the dot at the content edge", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const layout = await page.locator(".signature circle:visible").evaluate((circle) => {
    const svg = circle.closest("svg")!;
    const path = svg.querySelector("path")!;
    // Include the phone scale when comparing the endpoint with viewport boxes.
    const end = path.getPointAtLength(path.getTotalLength())
      .matrixTransform(path.getScreenCTM()!);
    // Horizontal SVG lines have zero height, so :visible excludes the active one.
    const lines = Array.from(svg.querySelectorAll("line"))
      .map((line) => line.getBoundingClientRect())
      .filter((rect) => rect.width > 0);
    const dot = circle.getBoundingClientRect();
    return {
      loopX: end.x,
      loopY: end.y,
      lines: lines.map(({ left, right, top, height }) => ({ left, right, top, height })),
      dotX: dot.left + dot.width / 2,
      dotY: dot.top + dot.height / 2,
      dotRight: dot.right,
      contentRight: document.querySelector(".home .tagline")!.getBoundingClientRect().right,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  expect(layout.lines).toHaveLength(1);
  const [line] = layout.lines;
  expect(line.left).toBeCloseTo(layout.loopX);
  expect(line.top).toBeCloseTo(layout.loopY);
  expect(line.height).toBe(0);
  expect(line.right).toBeCloseTo(layout.dotX);
  expect(line.top).toBeCloseTo(layout.dotY);
  // DESIGN.md section 8 reserves 8px for the dot beyond the SVG viewport.
  expect(layout.contentRight - line.right).toBeCloseTo(8);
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
  const path = signature.locator("path");
  await expect(path).toBeVisible();
  await expect(path).toHaveCSS("stroke-dashoffset", "0px");
  // A horizontal SVG line has zero height, so :visible excludes it.
  const offsets = await signature.locator("line").evaluateAll((lines) =>
    lines
      .filter((line) => line.getBoundingClientRect().width > 0)
      .map((line) => getComputedStyle(line).strokeDashoffset),
  );
  expect(offsets).toEqual(["0px"]);
  await expect(signature.locator(".end")).toHaveCSS("opacity", "1");
  const dot = signature.locator("circle:visible");
  await expect(dot).toBeVisible();
  await expect(dot).toHaveCSS("opacity", "1");
  await expect(dot).toHaveCSS("fill-opacity", "1");
  await expect(dot).toHaveCSS("fill", await path.evaluate((el) => getComputedStyle(el).stroke));
}

test("the signature draws once and stays drawn", async ({ page }) => {
  await page.goto("/");
  const draw = await page.locator(".signature").evaluate(async (svg) => {
    const animations = svg.getAnimations({ subtree: true });
    const path = svg.querySelector("path")!;
    const line = Array.from(svg.querySelectorAll("line"))
      .find((el) => el.getBoundingClientRect().width > 0)!;
    const dot = svg.querySelector(".end")!;
    // Seek synchronously to each stroke's draw window, independent of load time.
    function sample(ms: number) {
      for (const animation of animations) animation.currentTime = ms;
      return {
        loops: parseFloat(getComputedStyle(path).strokeDashoffset),
        run: parseFloat(getComputedStyle(line).strokeDashoffset),
        dot: getComputedStyle(dot).opacity,
      };
    }
    const duringLoops = sample(500);
    const duringRun = sample(1200);
    await Promise.all(animations.map((animation) => animation.finished));
    return {
      duringLoops,
      duringRun,
      iterations: animations.map((animation) => animation.effect?.getTiming().iterations),
    };
  });
  expect(draw.iterations).toEqual([1, 1, 1]);
  expect(draw.duringLoops.loops).toBeGreaterThan(0);
  expect(draw.duringLoops.loops).toBeLessThan(1);
  expect(draw.duringLoops.run).toBe(1);
  expect(draw.duringLoops.dot).toBe("0");
  expect(draw.duringRun.loops).toBe(0);
  expect(draw.duringRun.run).toBeGreaterThan(0);
  expect(draw.duringRun.run).toBeLessThan(1);
  expect(draw.duringRun.dot).toBe("0");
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
