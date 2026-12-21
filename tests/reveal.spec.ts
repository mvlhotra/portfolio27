import { expect, test, type Page } from "@playwright/test";

async function waitForHydration(page: Page) {
  await expect(page.locator("button.theme-flip")).toHaveAttribute(
    "aria-label",
    /^Switch to (light|dark) theme$/,
  );
}

async function measureWorkPanelTop(page: Page, width: number): Promise<number> {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/work");
  await waitForHydration(page);
  return page.evaluate(async () => {
    await document.fonts.ready;
    const panel = document.querySelector(".panel");
    if (!panel) throw new Error("Missing .panel on /work");
    return panel.getBoundingClientRect().top;
  });
}

test.describe("Section reveal", () => {
  test.afterEach(async ({ page }, testInfo) => {
    const errors = (await page.consoleMessages())
      .filter((message) => message.type() === "error")
      .map((message) => message.text());
    expect(errors).toEqual([]);
    expect(await page.pageErrors()).toEqual([]);

    await page.emulateMedia({ reducedMotion: null });
    await page.evaluate(() => {
      sessionStorage.removeItem("__rv_fail_mode");
      const w = window as { __rvStripObserver?: MutationObserver };
      w.__rvStripObserver?.disconnect();
      delete w.__rvStripObserver;
    });

    const defaultViewport = testInfo.project.use.viewport;
    if (defaultViewport) {
      await page.setViewportSize(defaultViewport);
    }
  });

  test("offscreen boundary hides only below-fold blocks and scroll reveals them", async ({
    page,
  }, testInfo) => {
    const width = testInfo.project.use.viewport?.width ?? 1440;
    const panelTop = await measureWorkPanelTop(page, width);

    // 2px taller than panelTop: block starts on screen, must never hide.
    await page.setViewportSize({ width, height: Math.ceil(panelTop) + 2 });
    await page.goto("/work");
    await waitForHydration(page);

    const onScreen = await page.evaluate(() => {
      const panel = document.querySelector(".panel");
      const styles = panel ? getComputedStyle(panel) : null;
      return {
        hasRvOn: document.documentElement.classList.contains("rv-on"),
        hasBelow: panel?.classList.contains("below") ?? false,
        hasIn: panel?.classList.contains("in") ?? false,
        opacity: styles?.opacity,
        transform: styles?.transform,
      };
    });
    expect(onScreen.hasRvOn).toBe(true);
    expect(onScreen.hasBelow).toBe(false);
    expect(onScreen.hasIn).toBe(true);
    expect(onScreen.opacity).toBe("1");
    expect(onScreen.transform).toBe("none");

    // 2px shorter than panelTop: block starts fully offscreen and hides.
    await page.setViewportSize({ width, height: Math.floor(panelTop) - 2 });
    await page.goto("/work");
    await waitForHydration(page);

    const offScreen = await page.evaluate(() => {
      const panel = document.querySelector(".panel");
      const styles = panel ? getComputedStyle(panel) : null;
      return {
        hasRvOn: document.documentElement.classList.contains("rv-on"),
        hasBelow: panel?.classList.contains("below") ?? false,
        hasIn: panel?.classList.contains("in") ?? false,
        opacity: styles?.opacity,
        transform: styles?.transform,
      };
    });
    expect(offScreen.hasRvOn).toBe(true);
    expect(offScreen.hasBelow).toBe(true);
    expect(offScreen.hasIn).toBe(false);
    expect(offScreen.opacity).toBe("0");
    expect(offScreen.transform).not.toBe("none");

    // Scrolling brings the block past the -10% rootMargin and reveals it.
    await page.evaluate((y) => window.scrollTo(0, y), Math.ceil(panelTop));
    await expect(page.locator(".panel")).toHaveClass(/\bin\b/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const panel = document.querySelector(".panel");
          if (!panel) return null;
          const s = getComputedStyle(panel);
          return { opacity: s.opacity, transform: s.transform };
        }),
      )
      .toEqual({ opacity: "1", transform: "none" });
  });

  test("focus reveals hidden and mid-fade blocks immediately with no transition", async ({
    page,
  }, testInfo) => {
    const width = testInfo.project.use.viewport?.width ?? 1440;
    const panelTop = await measureWorkPanelTop(page, width);
    const shortHeight = Math.max(180, Math.floor(panelTop) - 40);

    // Case 1: focus lands inside a hidden block.
    await page.setViewportSize({ width, height: shortHeight });
    await page.goto("/work");
    await waitForHydration(page);
    await expect(page.locator(".panel")).toHaveClass(/\bbelow\b/);

    const fromHidden = await page.evaluate(() => {
      const panel = document.querySelector<HTMLElement>(".panel");
      if (!panel) throw new Error("Missing .panel");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Focus probe";
      panel.appendChild(btn);

      const opacityBefore = getComputedStyle(panel).opacity;
      btn.focus();
      const after = getComputedStyle(panel);

      return {
        opacityBefore,
        activeIsBtn: document.activeElement === btn,
        opacityAfter: after.opacity,
        transformAfter: after.transform,
        transitionDurationAfter: after.transitionDuration,
        hasBelowAfter: panel.classList.contains("below"),
        hasInAfter: panel.classList.contains("in"),
      };
    });

    expect(fromHidden.opacityBefore).toBe("0");
    expect(fromHidden.activeIsBtn).toBe(true);
    expect(fromHidden.opacityAfter).toBe("1");
    expect(fromHidden.transformAfter).toBe("none");
    expect(fromHidden.transitionDurationAfter).toBe("0s");
    expect(fromHidden.hasBelowAfter).toBe(false);
    expect(fromHidden.hasInAfter).toBe(true);

    // Blurring leaves the block revealed.
    const afterBlur = await page.evaluate(() => {
      const active = document.activeElement;
      if (active instanceof HTMLElement) active.blur();
      const panel = document.querySelector<HTMLElement>(".panel");
      const s = panel ? getComputedStyle(panel) : null;
      return { opacity: s?.opacity, transform: s?.transform };
    });
    expect(afterBlur).toEqual({ opacity: "1", transform: "none" });

    // Case 2: focus lands mid-fade during a scroll reveal.
    await page.goto("/work");
    await waitForHydration(page);
    await expect(page.locator(".panel")).toHaveClass(/\bbelow\b/);

    const midFade = await page.evaluate(
      (scrollY) =>
        new Promise<{
          hadBelowBeforeFocus: boolean;
          opacityBeforeFocus: number;
          opacityAfterFocus: string;
          transformAfterFocus: string;
          transitionDurationAfterFocus: string;
          hasBelowAfterFocus: boolean;
          hasInAfterFocus: boolean;
        }>((resolve, reject) => {
          const panel = document.querySelector<HTMLElement>(".panel");
          if (!panel) {
            reject(new Error("Missing .panel"));
            return;
          }
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = "Mid-fade probe";
          panel.appendChild(btn);

          const mo = new MutationObserver(() => {
            if (!panel.classList.contains("in")) return;
            mo.disconnect();
            requestAnimationFrame(() => {
              const before = getComputedStyle(panel);
              const hadBelowBeforeFocus = panel.classList.contains("below");
              const opacityBeforeFocus = parseFloat(before.opacity);

              btn.focus();

              const after = getComputedStyle(panel);
              resolve({
                hadBelowBeforeFocus,
                opacityBeforeFocus,
                opacityAfterFocus: after.opacity,
                transformAfterFocus: after.transform,
                transitionDurationAfterFocus: after.transitionDuration,
                hasBelowAfterFocus: panel.classList.contains("below"),
                hasInAfterFocus: panel.classList.contains("in"),
              });
            });
          });

          mo.observe(panel, { attributes: true, attributeFilter: ["class"] });
          window.scrollTo(0, scrollY);
        }),
      Math.ceil(panelTop),
    );

    expect(midFade.hadBelowBeforeFocus).toBe(true);
    expect(midFade.opacityBeforeFocus).toBeLessThan(1);
    expect(midFade.opacityAfterFocus).toBe("1");
    expect(midFade.transformAfterFocus).toBe("none");
    expect(midFade.transitionDurationAfterFocus).toBe("0s");
    expect(midFade.hasBelowAfterFocus).toBe(false);
    expect(midFade.hasInAfterFocus).toBe(true);
  });

  test("turning on reduced motion live reveals hidden blocks and clears rv-on", async ({
    page,
  }, testInfo) => {
    const width = testInfo.project.use.viewport?.width ?? 1440;
    const panelTop = await measureWorkPanelTop(page, width);
    const shortHeight = Math.max(180, Math.floor(panelTop) - 40);

    await page.setViewportSize({ width, height: shortHeight });
    await page.goto("/work");
    await waitForHydration(page);
    await expect(page.locator("html")).toHaveClass(/\brv-on\b/);
    await expect(page.locator(".panel")).toHaveClass(/\bbelow\b/);

    await page.emulateMedia({ reducedMotion: "reduce" });

    await expect(page.locator("html")).not.toHaveClass(/\brv-on\b/);
    await expect(page.locator(".panel")).not.toHaveClass(/\bbelow\b/);
    const state = await page.evaluate(() => {
      const panel = document.querySelector(".panel");
      const s = panel ? getComputedStyle(panel) : null;
      return { opacity: s?.opacity, transform: s?.transform };
    });
    expect(state).toEqual({ opacity: "1", transform: "none" });
  });

  test("fails open when IntersectionObserver is missing or observe throws", async ({
    page,
  }, testInfo) => {
    const width = testInfo.project.use.viewport?.width ?? 1440;
    const panelTop = await measureWorkPanelTop(page, width);
    const shortHeight = Math.max(180, Math.floor(panelTop) - 40);

    await page.addInitScript(() => {
      let mode: string | null = null;
      try {
        mode = sessionStorage.getItem("__rv_fail_mode");
      } catch {
        return;
      }
      if (mode === "missing") {
        delete (window as { IntersectionObserver?: unknown })
          .IntersectionObserver;
      } else if (mode === "throw" && "IntersectionObserver" in window) {
        const originalObserve = IntersectionObserver.prototype.observe;
        IntersectionObserver.prototype.observe = function (target: Element) {
          if (target instanceof Element && target.classList.contains("rv")) {
            throw new Error("Simulated IntersectionObserver.observe failure");
          }
          return originalObserve.call(this, target);
        };
      }
    });

    await page.setViewportSize({ width, height: shortHeight });

    for (const mode of ["missing", "throw"] as const) {
      await page.evaluate((m) => {
        sessionStorage.setItem("__rv_fail_mode", m);
      }, mode);

      await page.goto("/work");
      await waitForHydration(page);

      const state = await page.evaluate(() => {
        const panel = document.querySelector(".panel");
        const s = panel ? getComputedStyle(panel) : null;
        return {
          hasRvOn: document.documentElement.classList.contains("rv-on"),
          hasBelow: panel?.classList.contains("below") ?? false,
          opacity: s?.opacity,
          transform: s?.transform,
        };
      });

      expect(state.hasRvOn, `mode=${mode} must not leave rv-on`).toBe(false);
      expect(state.hasBelow, `mode=${mode} must not leave .below`).toBe(false);
      expect(state.opacity).toBe("1");
      expect(state.transform).toBe("none");
    }
  });

  test("client navigation cleans up old targets and re-observes on return", async ({
    page,
  }, testInfo) => {
    const width = testInfo.project.use.viewport?.width ?? 1440;
    const panelTop = await measureWorkPanelTop(page, width);
    const shortHeight = Math.max(180, Math.floor(panelTop) - 40);

    await page.setViewportSize({ width, height: shortHeight });
    await page.goto("/");
    await waitForHydration(page);

    const nav = page.getByRole("navigation", { name: "Main" });

    // Home -> Work: sets rv-on and hides offscreen panel.
    await nav.getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL("/work");
    await expect(page.locator("html")).toHaveClass(/\brv-on\b/);
    await expect(page.locator(".panel")).toHaveClass(/\bbelow\b/);

    const workPanel = await page.locator(".panel").elementHandle();
    expect(workPanel).not.toBeNull();

    try {
      // Work -> CV: teardown must clear .below on the old Work target
      // regardless of whether CV has its own .rv targets.
      await nav.getByRole("link", { name: "CV" }).click();
      await expect(page).toHaveURL("/cv");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("CV");
      await expect
        .poll(() =>
          workPanel!.evaluate((el) => el.classList.contains("below")),
        )
        .toBe(false);
    } finally {
      await workPanel?.dispose();
    }

    // CV -> Work: re-observes and reveals on scroll.
    await nav.getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL("/work");
    await expect(page.locator("html")).toHaveClass(/\brv-on\b/);
    await expect(page.locator(".panel")).toHaveClass(/\bbelow\b/);

    await page.evaluate((y) => window.scrollTo(0, y), Math.ceil(panelTop));
    await expect(page.locator(".panel")).toHaveClass(/\bin\b/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const panel = document.querySelector(".panel");
          if (!panel) return null;
          const s = getComputedStyle(panel);
          return { opacity: s.opacity, transform: s.transform };
        }),
      )
      .toEqual({ opacity: "1", transform: "none" });
  });

  test("navigating to a route with zero reveal targets clears rv-on", async ({
    page,
  }, testInfo) => {
    const width = testInfo.project.use.viewport?.width ?? 1440;
    const panelTop = await measureWorkPanelTop(page, width);
    const shortHeight = Math.max(180, Math.floor(panelTop) - 40);

    await page.setViewportSize({ width, height: shortHeight });
    await page.goto("/work");
    await waitForHydration(page);
    await expect(page.locator("html")).toHaveClass(/\brv-on\b/);
    await expect(page.locator(".panel")).toHaveClass(/\bbelow\b/);

    const workPanel = await page.locator(".panel").elementHandle();
    expect(workPanel).not.toBeNull();

    // Strip .rv from any incoming targets on the destination route before
    // Reveal's effect runs, so this test stays independent of future CV targets.
    await page.evaluate(() => {
      const main = document.querySelector("main");
      const currentWorkPanel = document.querySelector(".panel");
      if (!main) throw new Error("Missing <main>");

      const stripOtherTargets = () => {
        for (const el of main.querySelectorAll(".rv")) {
          if (el !== currentWorkPanel) {
            el.classList.remove("rv");
          }
        }
      };

      stripOtherTargets();
      const mo = new MutationObserver(stripOtherTargets);
      mo.observe(main, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"],
      });
      (window as { __rvStripObserver?: MutationObserver }).__rvStripObserver =
        mo;
    });

    try {
      const nav = page.getByRole("navigation", { name: "Main" });
      await nav.getByRole("link", { name: "CV" }).click();
      await expect(page).toHaveURL("/cv");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("CV");

      const visibleTargets = await page.evaluate(
        () =>
          Array.from(document.querySelectorAll("main .rv")).filter(
            (el) => el.getClientRects().length > 0,
          ).length,
      );
      expect(visibleTargets).toBe(0);

      await expect(page.locator("html")).not.toHaveClass(/\brv-on\b/);
      await expect
        .poll(() =>
          workPanel!.evaluate((el) => el.classList.contains("below")),
        )
        .toBe(false);
    } finally {
      await page.evaluate(() => {
        const w = window as { __rvStripObserver?: MutationObserver };
        w.__rvStripObserver?.disconnect();
        delete w.__rvStripObserver;
      });
      await workPanel?.dispose();
    }
  });
});
