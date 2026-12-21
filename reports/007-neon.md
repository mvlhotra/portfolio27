# Report 007: neon

**Branch:** `neon/007`
**Status:** done

## What I built
1. **CapCut and Hermes 96px PNG masks (`public/icons/capcut.png`, `public/icons/hermes.png`):**
   - Decoded the prepared 96x96 alpha mask for CapCut directly from `docs/mockups/index.html` (`.logo-capcut` data URI) into `public/icons/capcut.png` (2,067 bytes).
   - Rasterized `docs/mockups/logo-sources/hermes-agent.svg` unchanged into a tight square 96x96 alpha mask (`public/icons/hermes.png`, 5,122 bytes, down from the 60 KB SVG) matching the mockup's trimmed bounds (`-3.93 157.53 5329.53 5329.53`). Both render via `.logo-mask` (`background: currentColor; mask: var(--m) center / contain no-repeat`) so they stay monochrome in both themes.
2. **Stack and CV content data (`src/content/stack.ts`, `src/content/cv.ts`):**
   - Added all seven stack groups in the spec's order (`AI and automation`, `Data and APIs`, `Languages`, `Frameworks`, `Deployment and tools`, `Content creation`, `Currently learning`) and all 42 items (including `SQL` and `ChatGPT/<wbr />OpenAI`), with `Languages` as `DEFAULT_STACK_CATEGORY`.
   - Added the CV summary, Experience entries (DUSQ Labs, Relay Platform, Lighthouse Labs, Accenture), Education entries (Lighthouse Labs, University of Alberta), and `/Nik-Malhotra-Resume.pdf` link, matching the mockup's CV text word for word (101/101 text nodes, 0 differences; no provincial client name, no Shopify, no TypeScript/Next.js outside Currently learning, no Skills section, no em dashes).
3. **CV-only SVG sprite (`src/components/cv/StackSprite.tsx`):**
   - Copied the 35 SVG `<symbol>` paths and `<mask id="m-codex">` verbatim from `docs/mockups/index.html` as JSX (excluding `#i-hermes`, which ships as `public/icons/hermes.png`), mounted only inside `/cv` and hidden by clipping (`.vh`), never `display: none`.
4. **Interactive stack filter (`src/components/cv/StackFilter.tsx`) and CV page (`src/app/cv/page.tsx`, `src/app/cv/cv.css`):**
   - Page order: title row (`CV` + primary `Download PDF` button pointing to `/Nik-Malhotra-Resume.pdf`), summary, `Stack`, `Experience`, `Education` (each section marked `.rv` for the layout-mounted `Reveal` observer from brief 005).
   - Server HTML holds all seven headed groups, all 42 items, and the seven category `<button type="button" aria-pressed aria-controls>` elements inside `role="group" aria-label="Stack category"`, defaulting to `Languages` (`aria-pressed="true"`, `data-active`).
   - Uses `html.js` / `html:not(.js)` CSS from brief 005 so without JS the filter strip is hidden and all seven groups render with headings and hairlines, and with JS the strip shows and inactive groups hide before hydration with no layout jump and no `setState` in effects.
   - Implements the sliding lead underline (`transform: translateX() scaleX()`), 30ms staggered item reveal on click (never on load), horizontal scroll-into-view inside `.stack-filter` (with 20px margin and 0px page overflow at 390, 1024, and 1440), and option B height animation on `.stack-groups` with inline height cleared on `transitionend`, `transitioncancel`, `resize`, and `prefers-reduced-motion: reduce` change (preference read at click time; no transforms or transitions under reduced motion).
   - Left `src/app/globals.css` untouched; all page rules live in `src/app/cv/cv.css` using brief 005 tokens.
5. **Playwright test suite (`tests/cv.spec.ts`):**
   - Covers section order, default `Languages`, click and keyboard (`Enter`/`Space`) switching, `aria-pressed`, CV-only clipped sprite, height transition settlement, reduced motion (no transitions/transforms, astra's 1440 -> AI -> 390 no-clip repro, and mid-transition reduced-motion toggle cleanup), 0px horizontal page overflow at 390, 1024, and 1440, `Download PDF` link + real PDF response + PNG mask responses, forbidden names/skills/em dashes, and the `@nojs` all-seven-groups fallback.

## Files changed
- `public/icons/capcut.png` (new)
- `public/icons/hermes.png` (new)
- `src/content/stack.ts` (new)
- `src/content/cv.ts` (new)
- `src/components/cv/StackSprite.tsx` (new)
- `src/components/cv/StackFilter.tsx` (new)
- `src/app/cv/cv.css` (new)
- `src/app/cv/page.tsx` (modified)
- `tests/cv.spec.ts` (new)
- `reports/screens/007/**` (new, 23 screenshots for opus)
- `reports/007-neon.md` (new)

## Checks run and results

### `PRIVACY_EMAIL=probe-example@invalid.test npm run check`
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
✓ Compiled successfully in 221ms
✓ Finished TypeScript in 1029ms
✓ Collecting page data using 7 workers in 269ms
✓ Generating static pages using 7 workers (6/6) in 144ms
  Finalizing page optimization in 11ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /contact
├ ○ /cv
└ ○ /work

○  (Static)  prerendered as static content

> portfolio@0.1.0 test:e2e
> playwright test

Running 136 tests using 5 workers
  136 passed (13.7s)
```

### Copy comparison against `docs/mockups/index.html` (`#s-cv` vs prerendered `.next/server/app/cv.html`)
```text
Mockup text nodes: 101 Built text nodes: 101
Total diffs: 0
```
No copy differences from the approved mockup.

### `npm run detect -- src/`
```text
> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect src/

17 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```
Exit code: `0` (0 findings).

### Rendered `impeccable detect` scans (`--cdp` against `next start`, both themes, default and non-default categories)
Executed via `npm run --silent detect -- --cdp 9227 --target http://127.0.0.1:3107/cv` against Playwright-controlled Chromium (`colorScheme: "dark"` and `colorScheme: "light"`, 1440x900) on `next start`:
```text
[dark] /cv (Languages, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /cv (AI and automation, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /cv (Data and APIs, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /cv (Content creation, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /cv (Currently learning, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[light] /cv (Languages, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /cv (AI and automation, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /cv (Data and APIs, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /cv (Content creation, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /cv (Currently learning, bg=rgb(246, 247, 249), exit=0): (clean, no output)
```

### Screenshots for opus (`reports/screens/007/`)
Captured against `next start` after `document.fonts.ready`:
```text
saved cv-dark-390.png (overflow=0px)
saved cv-dark-768.png (overflow=0px)
saved cv-dark-1440.png (overflow=0px)
saved cv-light-390.png (overflow=0px)
saved cv-light-768.png (overflow=0px)
saved cv-light-1440.png (overflow=0px)
saved cv-stack-dark-390-ai-and-automation.png (overflow=0px)
saved cv-stack-dark-390-data-and-apis.png (overflow=0px)
saved cv-stack-dark-390-languages.png (overflow=0px)
saved cv-stack-dark-390-frameworks.png (overflow=0px)
saved cv-stack-dark-390-deployment-and-tools.png (overflow=0px)
saved cv-stack-dark-390-content-creation.png (overflow=0px)
saved cv-stack-dark-390-currently-learning.png (overflow=0px)
saved cv-stack-dark-1440-ai-and-automation.png (overflow=0px)
saved cv-stack-dark-1440-data-and-apis.png (overflow=0px)
saved cv-stack-dark-1440-languages.png (overflow=0px)
saved cv-stack-dark-1440-frameworks.png (overflow=0px)
saved cv-stack-dark-1440-deployment-and-tools.png (overflow=0px)
saved cv-stack-dark-1440-content-creation.png (overflow=0px)
saved cv-stack-dark-1440-currently-learning.png (overflow=0px)
saved cv-stack-light-1440-content-creation.png (overflow=0px)
saved cv-stack-dark-390-nojs.png (overflow=0px)
saved cv-stack-dark-1440-nojs.png (overflow=0px)
```

## Decisions and trade-offs
- **Pre-hydration active underline handoff:** Before React hydrates, `.stack-track:not([data-ind-placed]) .stack-btn[aria-pressed="true"]::after` renders the 2px `--lead` underline under `Languages` at the exact same coordinates as `.stack-ind`. In `useLayoutEffect`, `StackFilter` measures `Languages`, sets `--x` and `--s` on `.stack-ind`, and adds `data-ind-placed` to `.stack-track` before adding `.ready` on a double `requestAnimationFrame`, preventing any underline flash or load-time slide while keeping transitions smooth from the first click.
- **Placing `<StackSprite />` inside `<section className="wrap page-top">`:** Kept the CV-only `<svg className="vh">` inside the page `.wrap` container so it never matches the `:where(main > :not(.wrap):not(:has(.wrap)))` fallback rule in `src/app/globals.css`.
- **Additional designer screenshots:** Included `cv-stack-light-1440-content-creation.png` and `cv-stack-dark-{390,1440}-nojs.png` alongside the required full-page and per-category dark shots so opus can verify the new 96px Hermes PNG mask in both themes and the no-JS layout.

## What broke or surprised me
- **Reduced-motion mid-transition test timing:** In Chromium, `page.emulateMedia({ reducedMotion: "reduce" })` dispatches `MediaQueryList` `change` events asynchronously on the next frame, so a synchronous `page.evaluate()` immediately afterward sampled the pre-event `.sizing` state. Asserting that `.sizing` and inline height started before `emulateMedia` and then polling within 150ms (shorter than the 260ms transition) verified the listener clears inline height immediately.
- **390px category screenshot hover artifact:** Clicking a stack button at 390px in Playwright left the pointer over the strip after horizontal scroll, triggering `:hover` on a neighboring button in the initial clip capture. Moving the pointer away and blurring focus after clicking produced clean category screenshots matching the mockup.

## Open questions / [Nik to fill] items
- Ready for code review by **astra**, visual verdict on `reports/screens/007/` (including the new 96px Hermes PNG mask in `cv-stack-dark-1440-content-creation.png` and `cv-stack-light-1440-content-creation.png`) by **opus**, and copy sign-off on `/cv` by **Nik** before merging.

## Fix round

Addressed all findings from `astra/review-neon-007:reviews/007-astra.md` while keeping CV copy unchanged and preserving visual parity with `opus/review-neon-007:reviews/007-opus-visual.md`.

### Changes made
1. **CV-local pre-hydration fallback and pre-paint initial scroll (`src/app/cv/page.tsx`, `src/components/cv/StackFilter.tsx`):**
   - Added a CV-local inline `<script>` after `<section className="wrap page-top">` (outside `.wrap` so `main .wrap` text nodes are unchanged) that sets `.stack-filter.scrollLeft` for `Languages` before first paint (and updates on `document.fonts.ready` unless the visitor has interacted), removing the delayed-hydration scroll shift at 390px and 320px.
   - Attached capture-phase `click` and `focusin` listeners on `document` that remain active whenever `.stack-filter` does not have `data-stack-ready`, so if the filter's JS chunk fails to download while `html.js` is set, every group and all 42 items stay reachable by click and keyboard (`Enter`/`Space`), with `aria-pressed`, `data-active`, and the `--lead` underline updating cleanly while keeping the designed `Languages` first paint.
   - Added a lazy `useState` initializer in `StackFilter` to stay synced if a button was pressed before hydration, and marked `data-stack-ready` plus detached the fallback listeners in `useLayoutEffect` on mount.
2. **Scoped height animation cleanup, transient `.enter` class, and reduced-motion underline (`src/components/cv/StackFilter.tsx`, `src/app/cv/cv.css`):**
   - Scoped height transition cleanup to the active height `CSSTransition` returned by `wrap.getAnimations()` (paired with a monotonic token ref) so cancelling an earlier transition during rapid clicks never clears the replacement transition.
   - Removed persistent `enter` class state and applied `.enter` only on user-triggered switches when reduced motion is off, clearing it via `Promise.allSettled(anims.map(a => a.finished))`, on reduced-motion changes, and on unmount/Activity hide so returning from Work or disabling reduced motion never replays animations.
   - Under `@media (prefers-reduced-motion: reduce)`, hid `.stack-ind` with `transform: none` and rendered the active underline via `.stack-btn[aria-pressed="true"]::after` (zero transforms).
3. **Keyboard focus visibility and first-button focus outline room (`src/components/cv/StackFilter.tsx`, `src/app/cv/cv.css`):**
   - Added `onFocus` horizontal scrolling (`scrollButtonIntoView`, guarded against pointer-down yanking) so Tab and Shift+Tab scroll every focused filter button fully into `.stack-filter` without changing selection.
   - Adjusted `@media (min-width: 1024px)` strip alignment (`margin: 0 0 0 -10px` on `.stack-filter`, `padding: 0 0 0 10px` on `.stack-track`, `left: 10px` on `.stack-track::after`) so the first button's 2px focus outline at `outline-offset: -2px` is unclipped on desktop while keeping text, underline, and hairline coordinates identical.
4. **Expanded Playwright regression coverage (`tests/cv.spec.ts`):**
   - Verified every group's ordered `.nm` list against the spec (including hidden groups) and audited every individual heading, paragraph, button, link, bullet, and stack item label separately for forbidden names, skills, and em dashes.
   - Added separate blocked-chunk test (aborting the chunk containing `data-ind-placed` while `html.js` is set), rapid-selection intermediate-height and cleanup assertions at 1440 and 390, Tab and Shift+Tab geometry and desktop first-outline checks at 390, 1024, and 1440 before `Enter`/`Space`, actual narrow-strip scrolling to the last button, delayed-hydration zero-shift checks at 390 and 320, live `:active` computed transform and `.enter` non-replay checks, visible item-name assertions for all 42 items under `@nojs`, and real PNG alpha + rendered pixel checks for CapCut, Hermes, and the Codex cutout.

### Checks run and results

#### `npm run check`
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
✓ Running next.config.ts took 18ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 94ms
✓ Finished TypeScript in 986ms
✓ Collecting page data using 7 workers in 219ms
✓ Generating static pages using 7 workers (6/6) in 132ms
  Finalizing page optimization in 10ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /contact
├ ○ /cv
└ ○ /work

○  (Static)  prerendered as static content

> portfolio@0.1.0 test:e2e
> playwright test

Running 152 tests using 5 workers
  152 passed (17.6s)
```

#### Copy check (`docs/mockups/index.html` `#s-cv` vs rendered `/cv` `main .wrap`)
```text
COPY CHECK: mockup=106 built=106 diffs=0
```

#### `git diff --check main...HEAD`
Exited `0` with no output.

#### `npm run detect -- src/`
```text
> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect src/

17 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```
Exit code: `0` (0 findings).

#### Rendered `impeccable detect` scans (`--cdp` against `next start`, both themes, default and non-default categories)
```text
[dark] /cv (Languages, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /cv (AI and automation, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /cv (Data and APIs, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /cv (Content creation, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /cv (Currently learning, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[light] /cv (Languages, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /cv (AI and automation, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /cv (Data and APIs, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /cv (Content creation, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /cv (Currently learning, bg=rgb(246, 247, 249), exit=0): (clean, no output)
```

#### Screenshots (`reports/screens/007/`)
All six full-page screenshots (`cv-{dark,light}-{390,768,1440}.png`), all 1440px stack category shots, and both no-JS shots remained byte-identical (`unchanged`). Updated 390px stack category shots and added two keyboard-focus shots (`cv-stack-focus-dark-1024-first.png`, `cv-stack-focus-dark-390-frameworks.png`) showing the unclipped first-button focus ring at 1024px and Tab focus scrolling at 390px without changing selection.
