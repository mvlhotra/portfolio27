import { expect, test, type Locator, type Page } from "@playwright/test";

const CATEGORIES = [
  {
    id: "ai-and-automation",
    label: "AI and automation",
    items: [
      "Claude",
      "Claude Code",
      "Codex",
      "ChatGPT/OpenAI",
      "Gemini",
      "Antigravity CLI",
      "Cursor",
      "MCP",
      "n8n",
    ],
  },
  {
    id: "data-and-apis",
    label: "Data and APIs",
    items: [
      "REST APIs",
      "GraphQL",
      "Webhooks",
      "API authentication",
      "JSON",
      "SQL",
      "PostgreSQL",
      "Postman",
      "cURL",
    ],
  },
  {
    id: "languages",
    label: "Languages",
    items: ["JavaScript", "Python", "Ruby", "HTML", "CSS", "Sass"],
  },
  {
    id: "frameworks",
    label: "Frameworks",
    items: [
      "Ruby on Rails",
      "React",
      "React Native",
      "Node.js",
      "Express.js",
    ],
  },
  {
    id: "deployment-and-tools",
    label: "Deployment and tools",
    items: [
      "GitHub",
      "SemaphoreCI",
      "Docker",
      "Vercel",
      "Netlify",
      "Sentry",
      "Jira",
    ],
  },
  {
    id: "content-creation",
    label: "Content creation",
    items: ["CapCut", "Google Veo", "ElevenLabs", "Hermes"],
  },
  {
    id: "currently-learning",
    label: "Currently learning",
    items: ["TypeScript", "Next.js"],
  },
] as const;

async function inspectRenderedMarkPixels(page: Page, locator: Locator) {
  const pngBuffer = await locator.screenshot();
  const base64 = pngBuffer.toString("base64");

  return page.evaluate(async (b64) => {
    const parseRgb = (cssColor: string): [number, number, number] => {
      const match = cssColor.match(/\d+/g);
      if (!match || match.length < 3) return [0, 0, 0];
      return [Number(match[0]), Number(match[1]), Number(match[2])];
    };

    const bodyStyle = getComputedStyle(document.body);
    const bg = parseRgb(bodyStyle.backgroundColor);
    const fg = parseRgb(bodyStyle.color);

    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: "image/png" });
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0);
    const { data } = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
    bitmap.close();

    const dist = (r: number, g: number, b: number, t: [number, number, number]) =>
      Math.abs(r - t[0]) + Math.abs(g - t[1]) + Math.abs(b - t[2]);

    let fgPixels = 0;
    let bgPixels = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (dist(r, g, b, fg) < 60) fgPixels += 1;
      if (dist(r, g, b, bg) < 60) bgPixels += 1;
    }

    return {
      width: canvas.width,
      height: canvas.height,
      fgPixels,
      bgPixels,
    };
  }, base64);
}

test.describe("CV page and stack filter", () => {
  test.afterEach(async ({ page }) => {
    const errors = (await page.consoleMessages())
      .filter((message) => message.type() === "error")
      .map((message) => message.text());
    expect(errors).toEqual([]);
    expect(await page.pageErrors()).toEqual([]);
  });

  test("renders section order, spec groups, CV-only sprite, Download PDF, and rendered marks", async ({
    page,
    request,
  }) => {
    const response = await page.goto("/cv");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("CV | Nik Malhotra");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("CV");

    // Section order: summary, In progress, Stack, Experience, Education; no Skills section.
    const h2Texts = await page.locator("main h2").allTextContents();
    expect(h2Texts).toEqual([
      "In progress",
      "Stack",
      "Experience",
      "Education",
    ]);

    const blockOrder = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll("main .summary, main .cv-section > h2"),
      ).map((el) =>
        el.classList.contains("summary")
          ? "summary"
          : (el.textContent ?? "").trim(),
      ),
    );
    expect(blockOrder).toEqual([
      "summary",
      "In progress",
      "Stack",
      "Experience",
      "Education",
    ]);

    const inProgressItems = page.locator(
      'main section[aria-labelledby="in-progress"] li',
    );
    await expect(inProgressItems).toHaveText([
      "Claude Forward Deployed Engineering learning path, Anthropic Partner Network",
      "CCDV-F certification",
    ]);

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

    // Raster mask assets are non-blank 96x96 PNG alpha masks (both opaque and transparent pixels).
    for (const iconPath of ["/icons/capcut.png", "/icons/hermes.png"]) {
      const iconRes = await request.get(iconPath);
      expect(iconRes.status()).toBe(200);
      expect(iconRes.headers()["content-type"] ?? "").toContain("image/png");
      const bytes = await iconRes.body();
      expect(bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe(
        true,
      );

      const alphaStats = await page.evaluate(async (b64) => {
        const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        const bitmap = await createImageBitmap(
          new Blob([raw], { type: "image/png" }),
        );
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(bitmap, 0, 0);
        const { data } = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
        bitmap.close();
        let opaque = 0;
        let transparent = 0;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] >= 200) opaque += 1;
          else if (data[i] === 0) transparent += 1;
        }
        return { width: canvas.width, height: canvas.height, opaque, transparent };
      }, bytes.toString("base64"));

      expect(alphaStats.width).toBe(96);
      expect(alphaStats.height).toBe(96);
      expect(alphaStats.opaque).toBeGreaterThan(200);
      expect(alphaStats.transparent).toBeGreaterThan(200);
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

    // Every group (including hidden groups) has the exact ordered spec item names.
    for (const cat of CATEGORIES) {
      const names = await page
        .locator(`#sg-${cat.id} .stack-list .nm`)
        .allTextContents();
      expect(names).toEqual([...cat.items]);
      if (cat.id === "languages") {
        await expect(page.locator(`#sg-${cat.id}`)).toBeVisible();
      } else {
        await expect(page.locator(`#sg-${cat.id}`)).toBeHidden();
      }
    }

    // Inline SVG sprite is present on /cv, clipped (not display: none), and Codex references #m-codex + #i-openai.
    const spriteInfo = await page.evaluate(() => {
      const codex = document.getElementById("i-codex");
      const mask = document.getElementById("m-codex");
      const openai = document.getElementById("i-openai");
      const svg = codex?.closest("svg");
      const display = svg ? getComputedStyle(svg).display : null;
      const clipPath = svg ? getComputedStyle(svg).clipPath : null;
      const codexRectMask =
        codex?.querySelector("rect")?.getAttribute("mask") ?? null;
      const maskCutoutHref =
        mask?.querySelector("use")?.getAttribute("href") ?? null;
      const openaiPathCount = openai?.querySelectorAll("path").length ?? 0;
      return {
        hasCodex: Boolean(codex),
        hasCodexMask: Boolean(mask),
        hasHermesSymbol: Boolean(document.getElementById("i-hermes")),
        display,
        clipPath,
        codexRectMask,
        maskCutoutHref,
        openaiPathCount,
      };
    });
    expect(spriteInfo.hasCodex).toBe(true);
    expect(spriteInfo.hasCodexMask).toBe(true);
    expect(spriteInfo.hasHermesSymbol).toBe(false);
    expect(spriteInfo.display).not.toBe("none");
    expect(spriteInfo.clipPath).toContain("inset(50%)");
    expect(spriteInfo.codexRectMask).toBe("url(#m-codex)");
    expect(spriteInfo.maskCutoutHref).toBe("#i-openai");
    expect(spriteInfo.openaiPathCount).toBeGreaterThan(0);

    // Check rendered Codex cutout pixels under AI and automation.
    await group
      .getByRole("button", { name: "AI and automation", exact: true })
      .click();
    await expect(page.locator("#sg-ai-and-automation")).toBeVisible();
    await expect
      .poll(async () =>
        page.evaluate(
          () =>
            !document
              .querySelector("#sg-ai-and-automation")
              ?.classList.contains("enter"),
        ),
      )
      .toBe(true);

    const codexLogo = page.locator(
      '#sg-ai-and-automation li:has(.nm:text-is("Codex")) svg.logo',
    );
    await expect(codexLogo).toBeVisible();
    const codexUseHref = await codexLogo.locator("use").getAttribute("href");
    expect(codexUseHref).toBe("#i-codex");
    const codexPixels = await inspectRenderedMarkPixels(page, codexLogo);
    expect(codexPixels.fgPixels).toBeGreaterThan(40);
    // The cutout shows the page background through the tile. Linux CI anti-aliasing
    // renders it at exactly 40 px (macOS renders more), so the floor sits a little lower.
    expect(codexPixels.bgPixels).toBeGreaterThanOrEqual(32);

    // Check real mask references and rendered marks for CapCut and Hermes under Content creation.
    await group
      .getByRole("button", { name: "Content creation", exact: true })
      .click();
    await expect(page.locator("#sg-content-creation")).toBeVisible();
    await expect
      .poll(async () =>
        page.evaluate(
          () =>
            !document
              .querySelector("#sg-content-creation")
              ?.classList.contains("enter"),
        ),
      )
      .toBe(true);

    const maskStyles = await page.evaluate(() => {
      const textColor = getComputedStyle(document.body).color;
      const capcut = document.querySelector(
        "#sg-content-creation .logo-capcut",
      ) as HTMLElement;
      const hermes = document.querySelector(
        "#sg-content-creation .logo-hermes",
      ) as HTMLElement;
      const readMask = (el: HTMLElement) => {
        const s = getComputedStyle(el);
        return {
          maskImage: s.maskImage || s.webkitMaskImage,
          backgroundColor: s.backgroundColor,
          matchesText: s.backgroundColor === textColor,
        };
      };
      return { capcut: readMask(capcut), hermes: readMask(hermes) };
    });
    expect(maskStyles.capcut.maskImage).toContain("/icons/capcut.png");
    expect(maskStyles.capcut.matchesText).toBe(true);
    expect(maskStyles.hermes.maskImage).toContain("/icons/hermes.png");
    expect(maskStyles.hermes.matchesText).toBe(true);

    const capcutPixels = await inspectRenderedMarkPixels(
      page,
      page.locator("#sg-content-creation .logo-capcut"),
    );
    expect(capcutPixels.fgPixels).toBeGreaterThan(30);
    expect(capcutPixels.bgPixels).toBeGreaterThan(30);

    const hermesPixels = await inspectRenderedMarkPixels(
      page,
      page.locator("#sg-content-creation .logo-hermes"),
    );
    expect(hermesPixels.fgPixels).toBeGreaterThan(30);
    expect(hermesPixels.bgPixels).toBeGreaterThan(30);

    // Sprite is CV-only (not in the root layout).
    await page.goto("/work");
    const hasSpriteOnWork = await page.evaluate(() =>
      Boolean(document.getElementById("i-codex")),
    );
    expect(hasSpriteOnWork).toBe(false);
  });

  test("rapid selections animate smoothly after cancellation and clear inline height", async ({
    page,
  }) => {
    type HeightTransitionCtrl = {
      armPause: () => void;
      findHeightTransition: () => CSSTransition | null;
      getFirstAnim: () => CSSTransition | null;
      disconnect: () => void;
    };
    type WindowWithHeightCtrl = Window & {
      __cvHeightTest?: HeightTransitionCtrl;
    };

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/cv");
      await page.evaluate(() => document.fonts.ready);

      const group = page.getByRole("group", { name: "Stack category" });
      const aiBtn = group.getByRole("button", {
        name: "AI and automation",
        exact: true,
      });
      const learningBtn = group.getByRole("button", {
        name: "Currently learning",
        exact: true,
      });

      const startHeight = await page.evaluate(() => {
        const wrap = document.querySelector(".stack-groups") as HTMLElement;
        const findHeightTransition = (): CSSTransition | null =>
          (document.getAnimations().find((anim) => {
            const target =
              anim.effect instanceof KeyframeEffect ? anim.effect.target : null;
            return (
              target === wrap &&
              "transitionProperty" in anim &&
              (anim as CSSTransition).transitionProperty === "height"
            );
          }) as CSSTransition | undefined) ?? null;

        let shouldPauseNext = false;
        let lastCaptured: CSSTransition | null = null;
        let firstAnim: CSSTransition | null = null;

        const observer = new MutationObserver(() => {
          if (!shouldPauseNext) return;
          const anim = findHeightTransition();
          if (anim && anim !== lastCaptured) {
            anim.pause();
            if (!firstAnim) firstAnim = anim;
            lastCaptured = anim;
            shouldPauseNext = false;
          }
        });
        observer.observe(wrap, {
          attributes: true,
          attributeFilter: ["class", "style"],
        });

        (window as WindowWithHeightCtrl).__cvHeightTest = {
          armPause() {
            shouldPauseNext = true;
          },
          findHeightTransition,
          getFirstAnim: () => firstAnim,
          disconnect() {
            observer.disconnect();
          },
        };

        return wrap.getBoundingClientRect().height;
      });

      try {
        // First click: Languages -> AI and automation (grows wrapper).
        // Pause the height CSSTransition as soon as it starts so machine load
        // cannot advance the 260ms transition past completion before sampling.
        await page.evaluate(() => {
          (window as WindowWithHeightCtrl).__cvHeightTest!.armPause();
        });
        await aiBtn.click();

        const midFirst = await page.evaluate(() => {
          const ctrl = (window as WindowWithHeightCtrl).__cvHeightTest!;
          const wrap = document.querySelector(".stack-groups") as HTMLElement;
          const active = document.querySelector(
            "#sg-ai-and-automation",
          ) as HTMLElement;
          const anim = ctrl.findHeightTransition();
          if (anim) {
            anim.pause();
            anim.currentTime = 85;
          }
          return {
            hasAnim: Boolean(anim),
            playState: anim?.playState ?? null,
            height: wrap.getBoundingClientRect().height,
            targetHeight: active.getBoundingClientRect().height,
            inlineHeight: wrap.style.height,
            sizing: wrap.classList.contains("sizing"),
          };
        });

        expect(midFirst.hasAnim).toBe(true);
        expect(midFirst.playState).toBe("paused");
        expect(midFirst.sizing).toBe(true);
        expect(midFirst.inlineHeight).not.toBe("");
        expect(midFirst.height).toBeGreaterThan(startHeight);
        expect(midFirst.height).toBeLessThan(midFirst.targetHeight);

        // Second click while the first transition is held mid-flight:
        // AI and automation -> Currently learning (shrinks wrapper).
        await page.evaluate(() => {
          (window as WindowWithHeightCtrl).__cvHeightTest!.armPause();
        });
        await learningBtn.click();
        await expect(learningBtn).toHaveAttribute("aria-pressed", "true");
        await expect(page.locator("#sg-currently-learning")).toBeVisible();

        // Flush animation frames so any queued cancellation from the first
        // transition settles while the second height transition stays paused.
        const secondStates = await page.evaluate(async () => {
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          );

          const ctrl = (window as WindowWithHeightCtrl).__cvHeightTest!;
          const wrap = document.querySelector(".stack-groups") as HTMLElement;
          const active = document.querySelector(
            "#sg-currently-learning",
          ) as HTMLElement;
          const firstAnim = ctrl.getFirstAnim();
          const anim = ctrl.findHeightTransition();

          if (anim) {
            anim.pause();
            anim.currentTime = 0;
          }
          const atStart = wrap.getBoundingClientRect().height;

          if (anim) {
            anim.currentTime = 45;
          }
          const atMid = wrap.getBoundingClientRect().height;

          return {
            firstPlayState: firstAnim?.playState ?? null,
            hasSecondAnim: Boolean(anim),
            isNewAnim: Boolean(anim && anim !== firstAnim),
            secondPlayState: anim?.playState ?? null,
            atStart,
            atMid,
            targetHeight: active.getBoundingClientRect().height,
            inlineHeight: wrap.style.height,
            sizing: wrap.classList.contains("sizing"),
          };
        });

        expect(secondStates.firstPlayState).toBe("idle");
        expect(secondStates.hasSecondAnim).toBe(true);
        expect(secondStates.isNewAnim).toBe(true);
        expect(secondStates.secondPlayState).toBe("paused");
        expect(secondStates.sizing).toBe(true);
        expect(secondStates.inlineHeight).not.toBe("");
        // Cancelled first transition never snapped: the second starts at midFirst.height.
        expect(
          Math.abs(secondStates.atStart - midFirst.height),
        ).toBeLessThanOrEqual(1);
        // Second transition animates smoothly downward without snapping to target.
        expect(secondStates.atMid).toBeGreaterThan(
          secondStates.targetHeight + 4,
        );
        expect(secondStates.atMid).toBeLessThan(midFirst.height - 1);

        // Resume the second transition and verify inline height and .sizing clear on completion.
        await page.evaluate(() => {
          (window as WindowWithHeightCtrl).__cvHeightTest!
            .findHeightTransition()
            ?.play();
        });

        await expect
          .poll(async () =>
            page.evaluate(() => {
              const wrap = document.querySelector(
                ".stack-groups",
              ) as HTMLElement;
              const active = document.querySelector(
                "#sg-currently-learning",
              ) as HTMLElement;
              return {
                inlineHeight: wrap.style.height,
                sizing: wrap.classList.contains("sizing"),
                heightDiff: Math.abs(
                  wrap.getBoundingClientRect().height -
                    active.getBoundingClientRect().height,
                ),
              };
            }),
          )
          .toEqual({ inlineHeight: "", sizing: false, heightDiff: 0 });
      } finally {
        await page.evaluate(() => {
          const w = window as WindowWithHeightCtrl;
          w.__cvHeightTest?.disconnect();
          delete w.__cvHeightTest;
        });
      }
    }
  });

  test("keyboard Tab and Shift+Tab keep every focused button unclipped without changing selection, then Enter and Space select", async ({
    page,
  }) => {
    for (const width of [390, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/cv");
      await page.evaluate(() => document.fonts.ready);

      const downloadLink = page.getByRole("link", { name: "Download PDF" });
      await downloadLink.focus();

      const assertFocusedButtonGeometry = async (expectedId: string) => {
        const info = await page.evaluate(() => {
          const active = document.activeElement as HTMLElement | null;
          const filter = document.querySelector(".stack-filter") as HTMLElement;
          const pressed = Array.from(
            document.querySelectorAll('.stack-btn[aria-pressed="true"]'),
          ).map((b) => b.getAttribute("data-cat"));
          const btnRect = active?.getBoundingClientRect();
          const filterRect = filter.getBoundingClientRect();
          const style = active ? getComputedStyle(active) : null;
          return {
            cat: active?.getAttribute("data-cat") ?? null,
            pressed,
            btnLeft: btnRect?.left ?? -1,
            btnRight: btnRect?.right ?? -1,
            filterLeft: filterRect.left,
            filterRight: filterRect.right,
            viewportWidth: window.innerWidth,
            scrollX: window.scrollX,
            outlineStyle: style?.outlineStyle ?? "",
            outlineWidth: style?.outlineWidth ?? "",
            outlineOffset: style?.outlineOffset ?? "",
          };
        });

        expect(info.cat, `focused cat at ${width}px`).toBe(expectedId);
        expect(info.pressed).toEqual(["languages"]);
        expect(info.scrollX).toBe(0);
        expect(info.btnLeft).toBeGreaterThanOrEqual(info.filterLeft - 0.5);
        expect(info.btnRight).toBeLessThanOrEqual(info.filterRight + 0.5);
        expect(info.btnLeft).toBeGreaterThanOrEqual(-0.5);
        expect(info.btnRight).toBeLessThanOrEqual(info.viewportWidth + 0.5);
        if (expectedId === "ai-and-automation") {
          expect(info.outlineStyle).toBe("solid");
          expect(info.outlineWidth).toBe("2px");
          expect(info.outlineOffset).toBe("-2px");
        }
      };

      // Tab forward across all 7 buttons without activating any.
      for (const cat of CATEGORIES) {
        await page.keyboard.press("Tab");
        await assertFocusedButtonGeometry(cat.id);
      }

      // Shift+Tab backward all the way to the first button without activating any.
      for (let i = CATEGORIES.length - 2; i >= 0; i -= 1) {
        await page.keyboard.press("Shift+Tab");
        await assertFocusedButtonGeometry(CATEGORIES[i].id);
      }

      // Now activate with Enter (AI and automation, currently focused) and Space (Data and APIs).
      await page.keyboard.press("Enter");
      await expect(
        page.locator('.stack-btn[data-cat="ai-and-automation"]'),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#sg-ai-and-automation")).toBeVisible();

      await page.keyboard.press("Tab");
      await page.keyboard.press("Space");
      await expect(
        page.locator('.stack-btn[data-cat="data-and-apis"]'),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#sg-data-and-apis")).toBeVisible();
      await expect(
        page.locator("#sg-data-and-apis .logo.fallback"),
      ).toHaveText(["R", "W", "A", "S"]);
    }

    // Also verify the first button's left focus outline is unclipped at 1440.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/cv");
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole("link", { name: "Download PDF" }).focus();
    await page.keyboard.press("Tab");
    const firstAt1440 = await page.evaluate(() => {
      const btn = document.activeElement as HTMLElement;
      const filter = document.querySelector(".stack-filter") as HTMLElement;
      const style = getComputedStyle(btn);
      return {
        cat: btn.getAttribute("data-cat"),
        btnLeft: btn.getBoundingClientRect().left,
        filterLeft: filter.getBoundingClientRect().left,
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineOffset: style.outlineOffset,
      };
    });
    expect(firstAt1440.cat).toBe("ai-and-automation");
    expect(firstAt1440.btnLeft).toBeGreaterThanOrEqual(
      firstAt1440.filterLeft - 0.5,
    );
    expect(firstAt1440.outlineStyle).toBe("solid");
    expect(firstAt1440.outlineWidth).toBe("2px");
    expect(firstAt1440.outlineOffset).toBe("-2px");
  });

  test("reduced motion uses zero transforms while pressing and for underline, never clips on resize, and does not replay enter", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/cv");
      await page.evaluate(() => document.fonts.ready);

      const group = page.getByRole("group", { name: "Stack category" });
      const aiBtn = group.getByRole("button", {
        name: "AI and automation",
        exact: true,
      });

      // Press and hold mouse down to verify computed :active transform is "none".
      await aiBtn.scrollIntoViewIfNeeded();
      const box = await aiBtn.boundingBox();
      expect(box).not.toBeNull();
      await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
      await page.mouse.down();
      const activePress = await page.evaluate(() => {
        const btn = document.querySelector(
          '.stack-btn[data-cat="ai-and-automation"]',
        ) as HTMLElement;
        return {
          isActive: btn.matches(":active"),
          transform: getComputedStyle(btn).transform,
        };
      });
      await page.mouse.up();
      expect(activePress.isActive).toBe(true);
      expect(activePress.transform).toBe("none");

      await expect(page.locator("#sg-ai-and-automation")).toBeVisible();

      const afterSwitch = await page.evaluate(() => {
        const wrap = document.querySelector(".stack-groups") as HTMLElement;
        const ind = document.querySelector(".stack-ind") as HTMLElement;
        const pressedBtn = document.querySelector(
          '.stack-btn[aria-pressed="true"]',
        ) as HTMLElement;
        const afterStyle = getComputedStyle(pressedBtn, "::after");
        const activeGroup = document.querySelector(
          "#sg-ai-and-automation",
        ) as HTMLElement;
        const firstLi = activeGroup.querySelector("li") as HTMLElement;
        return {
          inlineHeight: wrap.style.height,
          sizing: wrap.classList.contains("sizing"),
          hasEnter: activeGroup.classList.contains("enter"),
          wrapTransition: getComputedStyle(wrap).transitionDuration,
          indDisplay: getComputedStyle(ind).display,
          indTransform: getComputedStyle(ind).transform,
          afterTransform: afterStyle.transform,
          afterBg: afterStyle.backgroundColor,
          liAnimation: getComputedStyle(firstLi).animationName,
          liTransform: getComputedStyle(firstLi).transform,
        };
      });

      expect(afterSwitch.inlineHeight).toBe("");
      expect(afterSwitch.sizing).toBe(false);
      expect(afterSwitch.hasEnter).toBe(false);
      expect(afterSwitch.wrapTransition).toBe("0s");
      expect(afterSwitch.indDisplay).toBe("none");
      expect(afterSwitch.indTransform).toBe("none");
      expect(afterSwitch.afterTransform).toBe("none");
      expect(afterSwitch.afterBg).not.toBe("rgba(0, 0, 0, 0)");
      expect(afterSwitch.liAnimation).toBe("none");
      expect(afterSwitch.liTransform).toBe("none");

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

      // Turn reduced motion off: no stagger animations should replay on the already-selected group.
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.waitForTimeout(60);

      const afterRestoreMotion = await page.evaluate(() => {
        const activeGroup = document.querySelector(
          "#sg-ai-and-automation",
        ) as HTMLElement;
        const running = activeGroup
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === "running").length;
        const opacities = Array.from(activeGroup.querySelectorAll("li")).map(
          (li) => getComputedStyle(li).opacity,
        );
        return {
          hasEnter: activeGroup.classList.contains("enter"),
          running,
          opacities,
        };
      });

      expect(afterRestoreMotion.hasEnter).toBe(false);
      expect(afterRestoreMotion.running).toBe(0);
      expect(afterRestoreMotion.opacities.every((o) => o === "1")).toBe(true);
    } finally {
      await page.emulateMedia({ reducedMotion: null });
    }
  });

  test("clears enter class after reveal and does not replay when returning from Work", async ({
    page,
  }) => {
    await page.goto("/cv");
    await page.evaluate(() => document.fonts.ready);

    const group = page.getByRole("group", { name: "Stack category" });
    await group
      .getByRole("button", { name: "AI and automation", exact: true })
      .click();
    await expect(page.locator("#sg-ai-and-automation")).toBeVisible();

    // Wait for the staggered reveal to finish and clear .enter.
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const active = document.querySelector(
            "#sg-ai-and-automation",
          ) as HTMLElement;
          return active.classList.contains("enter");
        }),
      )
      .toBe(false);

    // Navigate to Work and return via site nav links.
    await page.getByRole("link", { name: "Work", exact: true }).click();
    await expect(page).toHaveURL(/\/work$/);
    await page.getByRole("link", { name: "CV", exact: true }).click();
    await expect(page).toHaveURL(/\/cv$/);
    await page.waitForTimeout(60);

    const afterReturn = await page.evaluate(() => {
      const active = document.querySelector(
        ".stack-group[data-active]",
      ) as HTMLElement;
      const running = active
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === "running").length;
      const opacities = Array.from(active.querySelectorAll("li")).map(
        (li) => getComputedStyle(li).opacity,
      );
      return {
        hasEnter: active.classList.contains("enter"),
        running,
        opacities,
      };
    });

    expect(afterReturn.hasEnter).toBe(false);
    expect(afterReturn.running).toBe(0);
    expect(afterReturn.opacities.every((o) => o === "1")).toBe(true);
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

  test("no horizontal page scroll at 390, 1024, and 1440 and strip actually scrolls to last control at narrow widths", async ({
    page,
  }) => {
    await page.goto("/cv");

    for (const width of [390, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const metrics = await page.evaluate(async () => {
        await document.fonts.ready;
        const root = document.documentElement;
        const filter = document.querySelector(".stack-filter") as HTMLElement;
        const lastBtn = document.querySelector(
          '.stack-btn[data-cat="currently-learning"]',
        ) as HTMLElement;

        let scrolledLeft = 0;
        if (filter.scrollWidth > filter.clientWidth) {
          filter.scrollLeft = filter.scrollWidth;
          scrolledLeft = filter.scrollLeft;
        }
        const filterRect = filter.getBoundingClientRect();
        const lastRect = lastBtn.getBoundingClientRect();

        return {
          pageOverflow: root.scrollWidth - root.clientWidth,
          scrollX: window.scrollX,
          filterScrollWidth: filter.scrollWidth,
          filterClientWidth: filter.clientWidth,
          scrolledLeft,
          lastLeft: lastRect.left,
          lastRight: lastRect.right,
          filterLeft: filterRect.left,
          filterRight: filterRect.right,
        };
      });

      expect(metrics.pageOverflow, `page overflow at ${width}px`).toBeLessThanOrEqual(
        0,
      );
      expect(metrics.scrollX, `window.scrollX at ${width}px`).toBe(0);
      expect(metrics.lastLeft).toBeGreaterThanOrEqual(metrics.filterLeft - 0.5);
      expect(metrics.lastRight).toBeLessThanOrEqual(metrics.filterRight + 0.5);
      if (width < 1440) {
        expect(
          metrics.filterScrollWidth,
          `filter strip should overflow internally at ${width}px`,
        ).toBeGreaterThan(metrics.filterClientWidth);
        expect(
          metrics.scrolledLeft,
          `filter strip must actually scroll at ${width}px`,
        ).toBeGreaterThan(0);
      }
    }
  });

  test("sets initial strip scroll before paint so delayed hydration does not shift on phones", async ({
    page,
  }) => {
    for (const width of [390, 320]) {
      let releaseChunks!: () => void;
      const chunksHeld = new Promise<void>((resolve) => {
        releaseChunks = resolve;
      });
      let heldCount = 0;

      const handler = async (route: Parameters<Parameters<Page["route"]>[1]>[0]) => {
        heldCount += 1;
        await chunksHeld;
        await route.continue();
      };

      await page.route("**/_next/static/chunks/*.js", handler);
      try {
        await page.setViewportSize({ width, height: 844 });
        await page.goto("/cv", { waitUntil: "domcontentloaded" });
        await page.evaluate(() => document.fonts.ready);

        const beforeHydration = await page.evaluate(() => {
          const stack = document.querySelector("#stack") as HTMLElement;
          const filter = document.querySelector(".stack-filter") as HTMLElement;
          const langBtn = document.querySelector(
            '.stack-btn[data-cat="languages"]',
          ) as HTMLElement;
          const expSection = document
            .querySelector("#exp")!
            .closest("section") as HTMLElement;
          const filterRect = filter.getBoundingClientRect();
          const btnRect = langBtn.getBoundingClientRect();
          return {
            hasJs: document.documentElement.classList.contains("js"),
            stackReady: filter.hasAttribute("data-stack-ready"),
            scrollLeft: filter.scrollLeft,
            btnLeft: btnRect.left,
            btnRight: btnRect.right,
            filterLeft: filterRect.left,
            filterRight: filterRect.right,
            stackBottom: stack.offsetTop + stack.offsetHeight,
            expOffsetTop: expSection.offsetTop,
          };
        });

        expect(heldCount).toBeGreaterThan(0);
        expect(beforeHydration.hasJs).toBe(true);
        expect(beforeHydration.stackReady).toBe(false);
        expect(beforeHydration.scrollLeft).toBeGreaterThan(0);
        expect(beforeHydration.btnLeft).toBeGreaterThanOrEqual(
          beforeHydration.filterLeft - 0.5,
        );
        expect(beforeHydration.btnRight).toBeLessThanOrEqual(
          beforeHydration.filterRight + 0.5,
        );

        releaseChunks();
        await expect(page.locator(".stack-filter")).toHaveAttribute(
          "data-stack-ready",
          "",
        );
        await page.evaluate(
          () =>
            new Promise<void>((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
            ),
        );

        const afterHydration = await page.evaluate(() => {
          const stack = document.querySelector("#stack") as HTMLElement;
          const filter = document.querySelector(".stack-filter") as HTMLElement;
          const expSection = document
            .querySelector("#exp")!
            .closest("section") as HTMLElement;
          return {
            scrollLeft: filter.scrollLeft,
            stackBottom: stack.offsetTop + stack.offsetHeight,
            expOffsetTop: expSection.offsetTop,
          };
        });

        expect(
          Math.abs(afterHydration.scrollLeft - beforeHydration.scrollLeft),
        ).toBeLessThanOrEqual(1);
        expect(
          Math.abs(afterHydration.stackBottom - beforeHydration.stackBottom),
        ).toBeLessThanOrEqual(1);
        expect(
          Math.abs(afterHydration.expOffsetTop - beforeHydration.expOffsetTop),
        ).toBeLessThanOrEqual(1);
      } finally {
        releaseChunks();
        await page.unroute("**/_next/static/chunks/*.js", handler);
      }
    }
  });

  test("contains none of the forbidden names, skills, or em dashes across individual labels and prose blocks", async ({
    page,
  }) => {
    await page.goto("/cv");

    const audit = await page.evaluate(() => {
      const wrap = document.querySelector("main .wrap")!;
      const readBlocks = (selector: string) =>
        Array.from(wrap.querySelectorAll(selector)).map((el) => ({
          text: (el.textContent ?? "").trim(),
          inLearning: Boolean(el.closest("#sg-currently-learning")),
        }));

      const groups = Array.from(wrap.querySelectorAll(".stack-group")).map(
        (section) => ({
          id: section.id,
          items: Array.from(section.querySelectorAll(".stack-list .nm")).map(
            (el) => (el.textContent ?? "").trim(),
          ),
        }),
      );

      return {
        headings: readBlocks("h1, h2, h3"),
        proseAndControls: readBlocks(
          "p, button, a, .in-progress-list li, .entry li, .stack-list .nm",
        ),
        groups,
      };
    });

    // Exact ordered spec list for every group (including hidden groups).
    expect(audit.groups).toEqual(
      CATEGORIES.map((c) => ({ id: `sg-${c.id}`, items: [...c.items] })),
    );

    const allBlocks = [...audit.headings, ...audit.proseAndControls];
    expect(allBlocks.length).toBeGreaterThan(50);

    let sawProvincialPlatform = false;
    for (const block of allBlocks) {
      expect(block.text, "no em dashes").not.toContain("\u2014");
      expect(block.text, "no WCB").not.toMatch(/\bWCB\b/i);
      expect(block.text, "no WCB Alberta").not.toMatch(/WCB[\s-]+Alberta/i);
      expect(block.text, "no Alberta board").not.toMatch(
        /workers['’]?\s+compensation\s+board[\s,-]+alberta/i,
      );
      expect(block.text, "no Shopify").not.toMatch(/\bshopify\b/i);

      if (!block.inLearning) {
        expect(block.text, "no TypeScript outside Currently learning").not.toMatch(
          /\btypescript\b/i,
        );
        expect(block.text, "no Next.js outside Currently learning").not.toMatch(
          /\bnext\.js\b/i,
        );
      }

      if (block.text.includes("a provincial workers' compensation platform")) {
        sawProvincialPlatform = true;
      }
    }
    expect(sawProvincialPlatform).toBe(true);

    for (const heading of audit.headings) {
      expect(heading.text, "no Skills heading").not.toMatch(/\bskills\b/i);
    }
  });
});

test.describe("CV stack filter when JS chunk fails to load", () => {
  test("keeps designed first paint and lets every group be reached when the filter chunk is blocked", async ({
    page,
  }) => {
    let blockedFilterChunk = false;

    await page.route("**/_next/static/chunks/*.js", async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (body.includes("data-ind-placed")) {
        blockedFilterChunk = true;
        await route.abort("failed");
        return;
      }
      await route.fulfill({ response, body });
    });

    await page.goto("/cv");
    await page.evaluate(() => document.fonts.ready);

    expect(blockedFilterChunk).toBe(true);
    await expect(page.locator("html")).toHaveClass(/\bjs\b/);
    await expect(page.locator(".stack-filter")).not.toHaveAttribute(
      "data-stack-ready",
      "",
    );

    // First paint stays as designed: Languages active, others hidden.
    const group = page.getByRole("group", { name: "Stack category" });
    await expect(
      group.getByRole("button", { name: "Languages", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#sg-languages")).toBeVisible();
    await expect(page.locator("#sg-ai-and-automation")).toBeHidden();

    // Every group and all 42 items remain reachable via click and keyboard without hydration.
    for (const [index, cat] of CATEGORIES.entries()) {
      const btn = group.getByRole("button", { name: cat.label, exact: true });
      if (index === 1) {
        await btn.focus();
        await page.keyboard.press("Enter");
      } else if (index === 5) {
        await btn.focus();
        await page.keyboard.press("Space");
      } else {
        await btn.click();
      }

      await expect(btn).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(`#sg-${cat.id}`)).toBeVisible();
      const itemNames = page.locator(`#sg-${cat.id} .stack-list .nm`);
      await expect(itemNames).toHaveCount(cat.items.length);
      for (let i = 0; i < cat.items.length; i += 1) {
        await expect(itemNames.nth(i)).toBeVisible();
        await expect(itemNames.nth(i)).toHaveText(cat.items[i]);
      }
    }
  });
});

test.describe("CV page without JavaScript @nojs", () => {
  test("hides filter buttons and shows all seven groups with visible headings and all 42 visible item names", async ({
    page,
  }) => {
    const response = await page.goto("/cv");
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).not.toHaveClass(/\bjs\b/);

    // Filter strip is hidden without JS.
    await expect(page.locator(".stack-filter")).toBeHidden();

    // All seven groups, headings, lists, and all 42 item names are actually visible.
    let visibleItems = 0;
    for (const cat of CATEGORIES) {
      const section = page.locator(`#sg-${cat.id}`);
      await expect(section).toBeVisible();
      await expect(section.locator("h3.stack-gh")).toBeVisible();
      await expect(section.locator("h3.stack-gh")).toHaveText(cat.label);
      await expect(section.locator("ul.stack-list")).toBeVisible();

      const names = section.locator(".stack-list .nm");
      await expect(names).toHaveCount(cat.items.length);
      for (let i = 0; i < cat.items.length; i += 1) {
        await expect(names.nth(i)).toBeVisible();
        await expect(names.nth(i)).toHaveText(cat.items[i]);
        visibleItems += 1;
      }
    }

    expect(visibleItems).toBe(42);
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
