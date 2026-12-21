# Brief 006 code review

Reviewed `git diff main...astra/006` at `a61f9b1` against `briefs/006-home.md`, `docs/PORTFOLIO-SPEC.md` (sections 2 to 7 and 11), `DESIGN.md`, and `docs/mockups/index.html`. All checks and browser probes ran against `/Users/nik/Projects/portfolio-astra-006` without modifying that worktree.

**Merge verdict:** Approve to merge pending Opus's visual verdict; production code has no bugs and only non-blocking test-strength gaps remain in `tests/home.spec.ts`.

## Findings by severity

### High

None.

### Medium

1. **Normal JS load never checks intro copy or `.rv` opacity.** `tests/home.spec.ts:3-38, 64-82`.
   The JS-enabled tests assert the hero heading and tagline (`tests/home.spec.ts:7-11`), then click `"Read my CV"` and `"Contact"` (`tests/home.spec.ts:30-38`). They never assert that the approved intro paragraph renders, and `expectStaticHome` (`tests/home.spec.ts:64-69`, which checks `.home .rv` opacity) runs only under reduced motion and `@nojs`. Because Playwright's `toBeVisible()` and `click()` both pass on elements inside an `opacity: 0` ancestor, a regression in `Reveal` or CSS that hid `.home .rv` on initial JS load at 390 or 1440 would still pass the entire Home suite. Assert the intro text and `expect(page.locator(".home .rv")).toHaveCSS("opacity", "1")` on normal JS load too. (Verified manually in the probes below: `.home .rv` gets `.rv.in` at `opacity: 1` on initial load at 390x844, 390x667, and 1440x900.)

2. **Signature tests would still pass if the draw animation or stretching layout broke.** `tests/home.spec.ts:15-23, 40-62`.
   - `"the signature draws once and stays drawn"` (`tests/home.spec.ts:53-62`) checks only that `getTiming().iterations` is `[1, 1, 1]` and that the settled state has `stroke-dashoffset: 0px` and `.end` `opacity: 1`. It never verifies that the animation starts hidden (`stroke-dashoffset: 1px` on `path` and active `line`, `opacity: 0` on `.end`), so a no-op keyframe (for example `0` to `0`) would still pass.
   - `expectDrawnSignature` (`tests/home.spec.ts:40-51`) checks `stroke-dashoffset` on `path` without checking that `path` has a non-zero bounding box, so `path { display: none; }` would still compute `stroke-dashoffset: 0px` and pass. Checking `circle:visible` with `toBeVisible()` also passes if `circle` itself has `opacity: 0`.
   - The dot-position check (`tests/home.spec.ts:15-23`) asserts only `dotRight <= contentRight`. A collapsed straight segment (for example a 10px line) would satisfy `dotRight <= contentRight` without stretching across the content width or meeting the end of the loops.
   (Verified manually in the probes below: frame captures at 0, 500, 1200, 1750, and 1900ms confirm the progressive draw and dot fade-in; geometry measurements from 320px to 1600px confirm fixed-size loops/dot and seamless stretching.)

### Low

3. **Home tests omit button focus-state and console/page-error checks.** `tests/home.spec.ts:1-82`.
   Neither `"Read my CV"` nor `"Contact"` has a keyboard `:focus-visible` outline test in `tests/home.spec.ts`, and unlike `tests/smoke.spec.ts:22-28`, the file does not assert zero console or page errors during Home interactions and reduced-motion emulation. (Verified manually in the probes below: both buttons receive `2px solid` `--focus` outlines with `3px` offset in both themes at 390 and 1440, with zero console or page errors.)

## Verified areas

- **Allowed files and scope:** `git diff --stat main...astra/006` touches only `src/app/page.tsx`, `src/app/home.css`, `src/components/Signature.tsx`, `tests/home.spec.ts`, `reports/006-astra.md`, and the six screenshots under `reports/screens/006/`. `globals.css`, `layout.tsx`, `SiteNav.tsx`, `Reveal.tsx`, and `package.json` are untouched. No new dependencies. `git diff --check main...astra/006` exited 0 with no output. No em dashes appear in any diffed text file.
- **Copy and markup (`src/app/page.tsx:5-38`):** Hero (`Hey, I'm Nik.` with `.dot` and `.l2` phone break), tagline (`Jack of all trades, master of a few.`), intro copy (word-for-word match with `docs/mockups/index.html` and `DESIGN.md` section 3, including `<span className="nw">e-commerce</span>`), and both CTA labels/targets (`Read my CV` -> `/cv`, `Contact` -> `/contact`) match the approved mockup. All six screenshots in `reports/screens/006/` are byte-identical to `docs/mockups/screens/home-*.png`.
- **Hydration and SSR (`src/app/page.tsx`, `src/components/Signature.tsx`):** Both components are pure Server Components with no client state or browser-only branches. Home prerenders statically (`○ /`) with `cacheComponents: true` and `partialPrefetching: true`. Zero hydration warnings, console errors, or page errors observed.
- **Signature SVG (`src/components/Signature.tsx:1-20`, `src/app/home.css:13-127`):** No `viewBox`, `aria-hidden="true"`, `focusable="false"`, exact loop path from `DESIGN.md` section 8. Loops stay fixed (`177.6 x 36.1px` below 1024 via `scale(0.6)`, `296 x 60.2px` at 1024+), end dot stays fixed (`10 x 10px` below 1024, `12 x 12px` at 1024+), straight segment stretches from the loop endpoint (`pathRight === lineLeft` at every tested width from 320 to 1600) to the dot center, and the dot stays inside the content column with `0px` horizontal overflow (`dotRight: 367 <= contentRight: 370` at 390). Animating `<g className="loops">`, `<g className="run">`, and `<g className="end">` prevents breakpoint resizing across 1024px from restarting the draw. Animation is gated on `html.js` and disabled cleanly under `prefers-reduced-motion: reduce` (on load and live toggle) and with JavaScript disabled.
- **Reveal usage (`src/app/page.tsx:18`):** One `.rv` wrapper around intro and actions; hero, tagline, and signature remain outside `.rv`. Above the fold on load at 390x844, 390x667, and 1440x900 (`.rv.in`, `opacity: 1`); only hides when fully below the fold on an artificially short viewport (`390x420`, `rvTop: 461 > 420`).
- **Focus states:** Tabbing to `"Read my CV"` and `"Contact"` in dark and light themes at 390 and 1440 applies `:focus-visible` with `2px solid` outline and `3px` offset in `--focus` (`rgb(255, 114, 0)` dark, `rgb(10, 4, 191)` light), unclipped.
- **Slow and aborted fonts:** Delaying or aborting `**/*.woff2` produces `0px` horizontal overflow across 390, 639, 768, 1024, and 1440, keeps `h1.scrollWidth === h1.clientWidth`, and leaves `.rv` visible at `opacity: 1`.

## Checks run and real output

### `npm run check` in `/Users/nik/Projects/portfolio-astra-006` (with `PRIVACY_EMAIL` set)

Exited 0. All 132 Playwright tests passed across the four viewport/theme projects and their `@nojs` counterparts.

```text
> portfolio@0.1.0 check
> npm run typecheck && npm run lint && npm run build && npm run test:e2e

> portfolio@0.1.0 pretypecheck
> next typegen

Generating route types...
✓ Types generated successfully

> portfolio@0.1.0 typecheck
> tsc --noEmit

> portfolio@0.1.0 lint
> eslint

> portfolio@0.1.0 build
> next build

▲ Next.js 16.5.0 (Turbopack)
✓ Running next.config.ts took 19ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 133ms
  Finished TypeScript in 845ms
  Collecting page data using 7 workers in 301ms
✓ Generating static pages using 7 workers (6/6) in 176ms
  Finalizing page optimization in 13ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /contact
├ ○ /cv
└ ○ /work

○  (Static)  prerendered as static content

> portfolio@0.1.0 test:e2e
> playwright test

Running 132 tests using 5 workers
...
  132 passed (15.1s)
```

### Impeccable source and rendered scans

`npm run detect -- src/` exited 0:

```text
> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect src/


14 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```

Rendered scans against `next start --hostname 127.0.0.1 --port 3186` (both standalone and CDP dark/light at 390 and 1440) exited 0 with empty findings:

```text
$ npm run detect -- http://127.0.0.1:3186/ --json
[]

detect dark 390 (bg=rgb(14, 14, 18)): []
detect dark 1440 (bg=rgb(14, 14, 18)): []
detect light 390 (bg=rgb(246, 247, 249)): []
detect light 1440 (bg=rgb(246, 247, 249)): []
```

### Screenshot comparison against `docs/mockups/screens/`

```text
home-dark-390.png: byte-identical
home-dark-768.png: byte-identical
home-dark-1440.png: byte-identical
home-light-390.png: byte-identical
home-light-768.png: byte-identical
home-light-1440.png: byte-identical
```

### Stress probes (Playwright against `next start` on port 3186)

```text
=== 1. SLOW FONTS TEST ===
VP 390x844 (interceptedFonts=1):
  BEFORE fonts: {"fontLoaded":"loading","overflowClient":0,"overflowInner":0,"h1FontSize":"76.05px","h1RectWidth":350,"h1ScrollWidth":350,"h1LinesApprox":2,"rvOpacity":"1","rvClasses":"rv in","rvTop":449,"actionsBottom":871}
  AFTER  fonts: {"fontLoaded":"loaded","overflowClient":0,"overflowInner":0,"h1FontSize":"76.05px","h1RectWidth":350,"h1ScrollWidth":350,"h1LinesApprox":2,"rvOpacity":"1","rvClasses":"rv in","rvTop":449,"actionsBottom":871}
VP 768x1024 (interceptedFonts=1):
  BEFORE fonts: {"fontLoaded":"loading","overflowClient":0,"overflowInner":0,"h1FontSize":"128.026px","h1RectWidth":704,"h1ScrollWidth":704,"h1LinesApprox":2,"rvOpacity":"1","rvClasses":"rv in","rvTop":549,"actionsBottom":847}
  AFTER  fonts: {"fontLoaded":"loaded","overflowClient":0,"overflowInner":0,"h1FontSize":"128.026px","h1RectWidth":704,"h1ScrollWidth":704,"h1LinesApprox":2,"rvOpacity":"1","rvClasses":"rv in","rvTop":549,"actionsBottom":847}
VP 1024x900 (interceptedFonts=1):
  BEFORE fonts: {"fontLoaded":"loading","overflowClient":0,"overflowInner":0,"h1FontSize":"138.24px","h1RectWidth":901.5,"h1ScrollWidth":902,"h1LinesApprox":1,"rvOpacity":"1","rvClasses":"rv in","rvTop":523,"actionsBottom":798}
  AFTER  fonts: {"fontLoaded":"loaded","overflowClient":0,"overflowInner":0,"h1FontSize":"138.24px","h1RectWidth":901.5,"h1ScrollWidth":902,"h1LinesApprox":1,"rvOpacity":"1","rvClasses":"rv in","rvTop":523,"actionsBottom":798}
VP 1440x900 (interceptedFonts=1):
  BEFORE fonts: {"fontLoaded":"loading","overflowClient":0,"overflowInner":0,"h1FontSize":"194px","h1RectWidth":1319.8,"h1ScrollWidth":1320,"h1LinesApprox":1,"rvOpacity":"1","rvClasses":"rv in","rvTop":573,"actionsBottom":848}
  AFTER  fonts: {"fontLoaded":"loaded","overflowClient":0,"overflowInner":0,"h1FontSize":"194px","h1RectWidth":1319.8,"h1ScrollWidth":1320,"h1LinesApprox":1,"rvOpacity":"1","rvClasses":"rv in","rvTop":573,"actionsBottom":848}

=== ABORTED FONTS CHECK ===
aborted-fonts 390x844: {"overflow":0,"h1ScrollW":350,"h1ClientW":350,"textRight":370,"viewportW":390,"h1Lines":5,"l2Rects":3,"rvOpacity":"1"}
aborted-fonts 768x1024: {"overflow":0,"h1ScrollW":704,"h1ClientW":704,"textRight":736,"viewportW":768,"h1Lines":5,"l2Rects":3,"rvOpacity":"1"}
aborted-fonts 1024x900: {"overflow":0,"h1ScrollW":902,"h1ClientW":902,"textRight":745.5,"viewportW":1024,"h1Lines":6,"l2Rects":3,"rvOpacity":"1"}
aborted-fonts 1440x900: {"overflow":0,"h1ScrollW":1320,"h1ClientW":1320,"textRight":1020.3,"viewportW":1440,"h1Lines":6,"l2Rects":3,"rvOpacity":"1"}

=== 2. SIGNATURE GEOMETRY ACROSS WIDTHS ===
w=320:  {"svgW":272,"svgH":72,"pathW":177.6,"pathH":36.1,"pathRight":200,"lineCount":1,"lineLeft":200,"lineRight":292,"lineW":92,"circleCount":1,"circleW":10,"circleH":10,"circleCenterX":292,"circleRight":297,"contentRight":300,"overflow":0}
w=390:  {"svgW":342,"svgH":72,"pathW":177.6,"pathH":36.1,"pathRight":200,"lineCount":1,"lineLeft":200,"lineRight":362,"lineW":162,"circleCount":1,"circleW":10,"circleH":10,"circleCenterX":362,"circleRight":367,"contentRight":370,"overflow":0}
w=768:  {"svgW":696,"svgH":72,"pathW":177.6,"pathH":36.1,"pathRight":212,"lineCount":1,"lineLeft":212,"lineRight":728,"lineW":516,"circleCount":1,"circleW":10,"circleH":10,"circleCenterX":728,"circleRight":733,"contentRight":736,"overflow":0}
w=1024: {"svgW":888,"svgH":120,"pathW":296,"pathH":60.2,"pathRight":364,"lineCount":1,"lineLeft":364,"lineRight":952,"lineW":588,"circleCount":1,"circleW":12,"circleH":12,"circleCenterX":952,"circleRight":958,"contentRight":960,"overflow":0}
w=1440: {"svgW":1304,"svgH":120,"pathW":296,"pathH":60.2,"pathRight":364,"lineCount":1,"lineLeft":364,"lineRight":1368,"lineW":1004,"circleCount":1,"circleW":12,"circleH":12,"circleCenterX":1368,"circleRight":1374,"contentRight":1376,"overflow":0}
w=1600: {"svgW":1304,"svgH":120,"pathW":296,"pathH":60.2,"pathRight":444,"lineCount":1,"lineLeft":444,"lineRight":1448,"lineW":1004,"circleCount":1,"circleW":12,"circleH":12,"circleCenterX":1448,"circleRight":1454,"contentRight":1456,"overflow":0}

=== 3. SIGNATURE ANIMATION STATE CHECK ===
vp=390  t=0ms:    {"animCount":3,"pathDashOffset":"1px","lineDashOffset":"1px","endOpacity":"0"}
vp=390  t=500ms:  {"animCount":3,"pathDashOffset":"0.803969px","lineDashOffset":"1px","endOpacity":"0"}
vp=390  t=1200ms: {"animCount":3,"pathDashOffset":"0px","lineDashOffset":"0.112543px","endOpacity":"0"}
vp=390  t=1750ms: {"animCount":3,"pathDashOffset":"0px","lineDashOffset":"0px","endOpacity":"0.684643"}
vp=390  t=1900ms: {"animCount":3,"pathDashOffset":"0px","lineDashOffset":"0px","endOpacity":"1"}
vp=1440 t=0ms:    {"animCount":3,"pathDashOffset":"1px","lineDashOffset":"1px","endOpacity":"0"}
vp=1440 t=500ms:  {"animCount":3,"pathDashOffset":"0.803969px","lineDashOffset":"1px","endOpacity":"0"}
vp=1440 t=1200ms: {"animCount":3,"pathDashOffset":"0px","lineDashOffset":"0.112543px","endOpacity":"0"}
vp=1440 t=1750ms: {"animCount":3,"pathDashOffset":"0px","lineDashOffset":"0px","endOpacity":"0.684643"}
vp=1440 t=1900ms: {"animCount":3,"pathDashOffset":"0px","lineDashOffset":"0px","endOpacity":"1"}

=== 4. FOCUS STATES ON BUTTONS ===
dark  390x844:  Read my CV & Contact -> matchesFocusVisible: true, outline: 2px solid rgb(255, 114, 0), offset: 3px
dark  1440x900: Read my CV & Contact -> matchesFocusVisible: true, outline: 2px solid rgb(255, 114, 0), offset: 3px
light 390x844:  Read my CV & Contact -> matchesFocusVisible: true, outline: 2px solid rgb(10, 4, 191), offset: 3px
light 1440x900: Read my CV & Contact -> matchesFocusVisible: true, outline: 2px solid rgb(10, 4, 191), offset: 3px

=== 5. REVEAL BOUNDARY, REDUCED MOTION LIVE TOGGLE, AND JS DISABLED ===
vp=390x844: {"rvTop":449,"innerHeight":844,"rvClasses":"rv in","htmlRvOn":true,"opacity":"1"}
vp=390x667: {"rvTop":449,"innerHeight":667,"rvClasses":"rv in","htmlRvOn":true,"opacity":"1"}
vp=390x420: {"rvTop":461,"innerHeight":420,"rvClasses":"rv below","htmlRvOn":true,"opacity":"0"}
Reduced motion live toggle: Before {"anims":3} -> After {"anims":0,"pathOffset":"0px","lineOffset":"0px","endOpacity":"1"}
JS disabled (dark/light, 390/1440): hasJsClass=false, anims=0, pathOffset="0px", lineOffset="0px", endOpacity="1", circleVisible=true, rvOpacity="1", overflow=0
```
