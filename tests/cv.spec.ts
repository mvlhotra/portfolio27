import { expect, test } from "@playwright/test";

const CATEGORIES = [
  {
    id: "ai-and-automation",
    label: "AI and automation",
    count: 9,
    sample: "Claude Code",
  },
  { id: "data-and-apis", label: "Data and APIs", count: 9, sample: "SQL" },
  { id: "languages", label: "Languages", count: 6, sample: "JavaScript" },
  { id: "frameworks", label: "Frameworks", count: 5, sample: "Ruby on Rails" },
  {
    id: "deployment-and-tools",
    label: "Deployment and tools",
    count: 7,
    sample: "SemaphoreCI",
  },
  {
    id: "content-creation",
    label: "Content creation",
    count: 4,
    sample: "Hermes",
  },
  {
    id: "currently-learning",
    label: "Currently learning",
    count: 2,
    sample: "TypeScript",
  },
] as const;

test.describe("CV page and stack filter", () => {
  test.afterEach(async ({ page }) => {
    const errors = (await page.consoleMessages())
      .filter((message) => message.type() === "error")
      .map((message) => message.text());
    expect(errors).toEqual([]);
    expect(await page.pageErrors()).toEqual([]);
  });

  test("renders section order, default Languages group, CV-only sprite, and Download PDF link", async ({
    page,
    request,
  }) => {
    const response = await page.goto("/cv");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("CV | Nik Malhotra");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("CV");

    // Section order: Stack, Experience, Education; no Skills section.
    const h2Texts = await page.locator("main h2").allTextContents();
    expect(h2Texts).toEqual(["Stack", "Experience", "Education"]);

    // Download PDF link points at the real file in public/.
    const downloadLink = page.getByRole("link", { name: "Download PDF" });
    await expect(downloadLink).toHaveAttribute(
      "href",
      "/Nik-Malhotra-Resume.pdf",
    );
    await expect(downloadLink).toHaveAttribute("download", "");

    const pdfRes = await request.get("/Nik-Malhotra-Resume.pdf");
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"] ?? "").toContain("pdf");

    // Raster mask assets resolve cleanly.
    for (const iconPath of ["/icons/capcut.png", "/icons/hermes.png"]) {
      const iconRes = await request.get(iconPath);
      expect(iconRes.status()).toBe(200);
      expect(iconRes.headers()["content-type"] ?? "").toContain("image/png");
    }

    // Seven filter buttons in exact order; Languages pressed by default.
    const group = page.getByRole("group", { name: "Stack category" });
    const buttons = group.getByRole("button");
    await expect(buttons).toHaveCount(7);
    await expect(buttons).toHaveText(CATEGORIES.map((c) => c.label));

    for (const cat of CATEGORIES) {
      const btn = group.getByRole("button", { name: cat.label, exact: true });
      await expect(btn).toHaveAttribute(
        "aria-pressed",
        cat.id === "languages" ? "true" : "false",
      );
      await expect(btn).toHaveAttribute("aria-controls", `sg-${cat.id}`);
    }

    // Only Languages group is visible by default.
    await expect(page.locator("#sg-languages")).toBeVisible();
    await expect(page.locator("#sg-languages li")).toHaveText([
      "JavaScript",
      "Python",
      "Ruby",
      "HTML",
      "CSS",
      "Sass",
    ]);
    for (const cat of CATEGORIES) {
      if (cat.id !== "languages") {
        await expect(page.locator(`#sg-${cat.id}`)).toBeHidden();
      }
    }

    // Inline SVG sprite is present on /cv and hidden by clipping (not display: none).
    const spriteInfo = await page.evaluate(() => {
      const symbol = document.getElementById("i-codex");
      const mask = document.getElementById("m-codex");
      const svg = symbol?.closest("svg");
      const display = svg ? getComputedStyle(svg).display : null;
      const clipPath = svg ? getComputedStyle(svg).clipPath : null;
      return {
        hasCodex: Boolean(symbol),
        hasCodexMask: Boolean(mask),
        hasHermesSymbol: Boolean(document.getElementById("i-hermes")),
        display,
        clipPath,
      };
    });
    expect(spriteInfo.hasCodex).toBe(true);
    expect(spriteInfo.hasCodexMask).toBe(true);
    expect(spriteInfo.hasHermesSymbol).toBe(false);
    expect(spriteInfo.display).not.toBe("none");
    expect(spriteInfo.clipPath).toContain("inset(50%)");

    // Sprite is CV-only (not in the root layout).
    await page.goto("/work");
    const hasSpriteOnWork = await page.evaluate(() =>
      Boolean(document.getElementById("i-codex")),
    );
    expect(hasSpriteOnWork).toBe(false);
  });

  test("click and keyboard switching update aria-pressed, visible group, and clear inline height", async ({
    page,
  }) => {
    await page.goto("/cv");
    await page.evaluate(() => document.fonts.ready);

    const group = page.getByRole("group", { name: "Stack category" });

    // Click switch to AI and automation.
    const aiBtn = group.getByRole("button", {
      name: "AI and automation",
      exact: true,
    });
    await aiBtn.click();
    await expect(aiBtn).toHaveAttribute("aria-pressed", "true");
    await expect(
      group.getByRole("button", { name: "Languages", exact: true }),
    ).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#sg-ai-and-automation")).toBeVisible();
    await expect(page.locator("#sg-ai-and-automation li")).toHaveCount(9);
    await expect(page.locator("#sg-languages")).toBeHidden();

    // After the height transition settles, inline height and .sizing are cleared.
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const wrap = document.querySelector(".stack-groups") as HTMLElement;
          return {
            inlineHeight: wrap.style.height,
            sizing: wrap.classList.contains("sizing"),
          };
        }),
      )
      .toEqual({ inlineHeight: "", sizing: false });

    // Clicking the already-pressed button does nothing (keeps aria-pressed="true").
    await aiBtn.click();
    await expect(aiBtn).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#sg-ai-and-automation")).toBeVisible();

    // Keyboard switch with Enter to Data and APIs (includes SQL fallback tile).
    const dataBtn = group.getByRole("button", {
      name: "Data and APIs",
      exact: true,
    });
    await dataBtn.focus();
    await page.keyboard.press("Enter");
    await expect(dataBtn).toHaveAttribute("aria-pressed", "true");
    await expect(aiBtn).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#sg-data-and-apis")).toBeVisible();
    await expect(page.locator("#sg-data-and-apis")).toContainText("SQL");
    await expect(
      page.locator("#sg-data-and-apis .logo.fallback"),
    ).toHaveText(["R", "W", "A", "S"]);

    // Keyboard switch with Space to Content creation (CapCut + Hermes PNG masks).
    const contentBtn = group.getByRole("button", {
      name: "Content creation",
      exact: true,
    });
    await contentBtn.focus();
    await page.keyboard.press("Space");
    await expect(contentBtn).toHaveAttribute("aria-pressed", "true");
    await expect(dataBtn).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#sg-content-creation")).toBeVisible();
    await expect(page.locator("#sg-content-creation .logo-capcut")).toBeVisible();
    await expect(page.locator("#sg-content-creation .logo-hermes")).toBeVisible();

    // Switch to Currently learning and verify height settles cleanly.
    const learningBtn = group.getByRole("button", {
      name: "Currently learning",
      exact: true,
    });
    await learningBtn.click();
    await expect(learningBtn).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#sg-currently-learning li")).toHaveText([
      "TypeScript",
      "Next.js",
    ]);
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const wrap = document.querySelector(".stack-groups") as HTMLElement;
          return {
            inlineHeight: wrap.style.height,
            sizing: wrap.classList.contains("sizing"),
          };
        }),
      )
      .toEqual({ inlineHeight: "", sizing: false });
  });

  test("reduced motion disables transitions/transforms and never clips the list on resize", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/cv");
      await page.evaluate(() => document.fonts.ready);

      const group = page.getByRole("group", { name: "Stack category" });
      await group
        .getByRole("button", { name: "AI and automation", exact: true })
        .click();
      await expect(page.locator("#sg-ai-and-automation")).toBeVisible();

      const afterSwitch = await page.evaluate(() => {
        const wrap = document.querySelector(".stack-groups") as HTMLElement;
        const ind = document.querySelector(".stack-ind") as HTMLElement;
        const firstLi = document.querySelector(
          "#sg-ai-and-automation li",
        ) as HTMLElement;
        return {
          inlineHeight: wrap.style.height,
          sizing: wrap.classList.contains("sizing"),
          wrapTransition: getComputedStyle(wrap).transitionDuration,
          indTransition: getComputedStyle(ind).transitionDuration,
          liAnimation: getComputedStyle(firstLi).animationName,
        };
      });

      expect(afterSwitch).toEqual({
        inlineHeight: "",
        sizing: false,
        wrapTransition: "0s",
        indTransition: "0s",
        liAnimation: "none",
      });

      // Astra's repro: 1440 -> reduced motion -> AI -> resize to 390: list must not clip.
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => document.fonts.ready);

      const at390 = await page.evaluate(() => {
        const wrap = document.querySelector(".stack-groups") as HTMLElement;
        const activeGroup = document.querySelector(
          "#sg-ai-and-automation",
        ) as HTMLElement;
        const wrapRect = wrap.getBoundingClientRect();
        const groupRect = activeGroup.getBoundingClientRect();
        return {
          inlineHeight: wrap.style.height,
          sizing: wrap.classList.contains("sizing"),
          overflowY: getComputedStyle(wrap).overflowY,
          wrapHeight: wrapRect.height,
          groupHeight: groupRect.height,
          clipped: wrap.scrollHeight - wrap.clientHeight,
        };
      });

      expect(at390.inlineHeight).toBe("");
      expect(at390.sizing).toBe(false);
      expect(at390.overflowY).toBe("visible");
      expect(at390.clipped).toBeLessThanOrEqual(1);
      expect(Math.abs(at390.wrapHeight - at390.groupHeight)).toBeLessThanOrEqual(
        1,
      );

      // Reduced-motion stylesheet disables :active transform on .stack-btn.
      const hasReducedBtnActiveNone = await page.evaluate(() => {
        for (const sheet of Array.from(document.styleSheets)) {
          let rules: CSSRuleList;
          try {
            rules = sheet.cssRules;
          } catch {
            continue;
          }
          for (const rule of Array.from(rules)) {
            if (
              rule instanceof CSSMediaRule &&
              rule.conditionText.includes("prefers-reduced-motion")
            ) {
              for (const inner of Array.from(rule.cssRules)) {
                if (
                  inner instanceof CSSStyleRule &&
                  inner.selectorText.includes(".stack-btn:active") &&
                  inner.style.transform === "none"
                ) {
                  return true;
                }
              }
            }
          }
        }
        return false;
      });
      expect(hasReducedBtnActiveNone).toBe(true);
    } finally {
      await page.emulateMedia({ reducedMotion: null });
    }
  });

  test("toggling reduced motion mid-transition clears inline height immediately", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/cv");
    await page.evaluate(() => document.fonts.ready);

    const group = page.getByRole("group", { name: "Stack category" });
    await group
      .getByRole("button", { name: "AI and automation", exact: true })
      .click();

    // Confirm the height animation actually started.
    const started = await page.evaluate(() => {
      const wrap = document.querySelector(".stack-groups") as HTMLElement;
      return {
        inlineHeight: wrap.style.height,
        sizing: wrap.classList.contains("sizing"),
      };
    });
    expect(started.sizing).toBe(true);
    expect(started.inlineHeight).not.toBe("");

    await page.emulateMedia({ reducedMotion: "reduce" });
    try {
      await expect
        .poll(
          async () =>
            page.evaluate(() => {
              const wrap = document.querySelector(
                ".stack-groups",
              ) as HTMLElement;
              return {
                inlineHeight: wrap.style.height,
                sizing: wrap.classList.contains("sizing"),
              };
            }),
          { timeout: 150 },
        )
        .toEqual({ inlineHeight: "", sizing: false });
    } finally {
      await page.emulateMedia({ reducedMotion: null });
    }
  });

  test("no horizontal page scroll at 390, 1024, and 1440", async ({ page }) => {
    await page.goto("/cv");

    for (const width of [390, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const metrics = await page.evaluate(async () => {
        await document.fonts.ready;
        const root = document.documentElement;
        const filter = document.querySelector(".stack-filter") as HTMLElement;
        return {
          pageOverflow: root.scrollWidth - root.clientWidth,
          filterScrollWidth: filter.scrollWidth,
          filterClientWidth: filter.clientWidth,
        };
      });

      expect(metrics.pageOverflow, `page overflow at ${width}px`).toBeLessThanOrEqual(
        0,
      );
      if (width < 1440) {
        expect(
          metrics.filterScrollWidth,
          `filter strip should scroll internally at ${width}px`,
        ).toBeGreaterThan(metrics.filterClientWidth);
      }
    }
  });

  test("contains none of the forbidden names, skills, or em dashes", async ({
    page,
  }) => {
    await page.goto("/cv");

    const textAudit = await page.evaluate(() => {
      const main = document.querySelector("main")!;
      const fullText = main.textContent ?? "";
      const clone = main.cloneNode(true) as HTMLElement;
      clone.querySelector("#sg-currently-learning")?.remove();
      const textOutsideLearning = clone.textContent ?? "";
      return { fullText, textOutsideLearning };
    });

    // No em dashes anywhere on the page.
    expect(textAudit.fullText).not.toContain("\u2014");

    // Never name the provincial workers' compensation client.
    expect(textAudit.fullText).not.toMatch(/\bWCB\b/i);
    expect(textAudit.fullText).not.toMatch(/WCB[\s-]+Alberta/i);
    expect(textAudit.fullText).not.toMatch(
      /workers['’]?\s+compensation\s+board[\s,-]+alberta/i,
    );
    expect(textAudit.fullText).toContain(
      "a provincial workers' compensation platform",
    );

    // No Shopify anywhere on the CV.
    expect(textAudit.fullText).not.toMatch(/\bshopify\b/i);

    // TypeScript and Next.js appear only under Currently learning.
    expect(textAudit.textOutsideLearning).not.toMatch(/\btypescript\b/i);
    expect(textAudit.textOutsideLearning).not.toMatch(/\bnext\.js\b/i);

    // No Skills heading.
    const headings = await page.locator("main h1, main h2, main h3").allTextContents();
    expect(headings.some((h) => /\bskills\b/i.test(h))).toBe(false);
  });
});

test.describe("CV page without JavaScript @nojs", () => {
  test("hides filter buttons and shows all seven groups with headings and all 42 items", async ({
    page,
  }) => {
    const response = await page.goto("/cv");
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).not.toHaveClass(/\bjs\b/);

    // Filter strip is hidden without JS.
    await expect(page.locator(".stack-filter")).toBeHidden();

    // All seven groups and their headings are visible.
    for (const cat of CATEGORIES) {
      const section = page.locator(`#sg-${cat.id}`);
      await expect(section).toBeVisible();
      await expect(section.locator("h3.stack-gh")).toBeVisible();
      await expect(section.locator("h3.stack-gh")).toHaveText(cat.label);
      await expect(section.locator("li")).toHaveCount(cat.count);
    }

    await expect(page.locator(".stack-list li")).toHaveCount(42);
    await expect(page.getByRole("link", { name: "Download PDF" })).toHaveAttribute(
      "href",
      "/Nik-Malhotra-Resume.pdf",
    );

    // No horizontal overflow at current project width.
    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
