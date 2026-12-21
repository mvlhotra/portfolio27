# Report 005: neon

**Branch:** `neon/005`
**Status:** done

## What I built
1. **Tokens and shared styles (`src/app/globals.css`):** Replaced the old single-theme styles, `--accent`, `rgba()` hairlines, `560px` breakpoint, orange-period nav marker, and `.project-*` rules with the dark and light token sets from `DESIGN.md` (dark default on `:root`, light under `@media (prefers-color-scheme: light)` when `data-theme="dark"` is not set and under `:root[data-theme="light"]`), spacing scale (`--space-1` through `--space-11`), responsive layout tokens (`--gutter`, `--cols`, `--gap`, `--section` at 640px and 1024px), Archivo type scale (`.display`, `.h1`, `.h2`, `.h3`, `.lead-text`, `.small`), focus ring, `.link`, `.icon-btn`, `.btn` / `.btn-primary` / `.btn-secondary`, header/footer shell, 404 layout and broken line, shared section reveal rules (`.rv-on .rv.below`), and `prefers-reduced-motion: reduce` overrides.
2. **Theme (`src/app/layout.tsx`, `src/components/ThemeFlip.tsx`):** Added the blocking inline `<head>` script that adds the `js` class to `<html>` and reads a validated saved `theme` (`light` or `dark`, guarded with `try/catch`) to set `data-theme` only when saved, with `suppressHydrationWarning` on `<html>` only and no URL query override. Built `ThemeFlip` with `useSyncExternalStore` (no `setState` in effects) so server HTML renders `aria-label="Switch theme"` and the client syncs `"Switch to light theme"` / `"Switch to dark theme"` and responds live to `prefers-color-scheme` changes when no choice is stored. Included a `useLayoutEffect` guard to re-apply saved attributes after React Strict Mode dev remounts per the Next.js guide.
3. **Shell (`src/components/SiteNav.tsx`, `src/app/layout.tsx`, `src/app/cv/page.tsx`, `src/app/contact/page.tsx`):** Updated the header to "Nik Malhotra", nav links Home (`/`), Work (`/work`), CV (`/cv`), and Contact (`/contact`) with exact-match `aria-current="page"` (`pathname === href`, so `/work/missing` marks nothing), and `ThemeFlip` in the header. Updated the footer to the 1px `--rule` divider with only the GitHub (`https://github.com/mvlhotra`) and LinkedIn (`https://linkedin.com/in/mvlhotra`) SVG marks. Removed every `mailto:` link and visible email address from `layout.tsx`, `cv/page.tsx`, and `contact/page.tsx`.
4. **Reveal (`src/components/Reveal.tsx`):** Built the shared section reveal observer mounted once in `RootLayout`. It watches `usePathname()`, skips hidden Cache Components `<Activity>` DOM (`getClientRects().length === 0`), only adds `rv-on` to `<html>` and `.below` to `.rv` blocks whose `top >= window.innerHeight` after the `IntersectionObserver` (`rootMargin: "0px 0px -10% 0px"`, `threshold: 0`) is set up, reveals immediately on `focusin`, stays off (and un-hides dynamically) under `prefers-reduced-motion: reduce`, fails open without JS or on error, and disconnects/cleans up on route changes.
5. **Work (`src/app/work/page.tsx`, `src/app/work/work.css`):** Built `/work` with title `Work | Nik Malhotra`, h1 `Work`, and the `--support` panel containing only `Coming soon, stay tuned.` and the static unfinished line SVG in `--on-support`.
6. **Redirects and 404 (`next.config.ts`, `src/app/not-found.tsx`, deleted `src/app/projects/**`):** Deleted `src/app/projects/**` while keeping `src/content/projects.ts`. Added temporary (`permanent: false`, HTTP 307) redirects for `/projects` and `/projects/:path*` to `/work` in `next.config.ts`. Added root server component `src/app/not-found.tsx` (no client components, no reveal, statically prerendered `/_not-found` with HTTP 404, title `Page not found | Nik Malhotra`, h1 `Page not found.` with lead period, two-SVG broken line, copy, and `Home` / `Work` / `CV` links visible with JS off).
7. **Minimal Home update (`src/app/page.tsx`):** Replaced only the old "Currently building" link pointing to the deleted `/projects/quiet-layer` route so Home stays minimal for brief 006 and has no broken link.
8. **Playwright test matrix and suites (`playwright.config.ts`, `tests/**`):** Expanded Playwright to four projects (`desktop-dark`, `desktop-light`, `phone-dark`, `phone-light`). Updated `tests/smoke.spec.ts` (nav, routes, Work panel, footer links, reduced motion, no-JS full content) and added `tests/theme.spec.ts` (system default + live OS change, flip + reload persistence, no-flash pre-hydration check), `tests/routes.spec.ts` (307 redirects without following, 404 with JS off, 404 exact-nav and 0-overflow check, outside the no-console-errors hook), and `tests/privacy.spec.ts` (asserts no `mailto:` and, when `CONTACT_TO_EMAIL` or `PRIVACY_EMAIL` is set, no occurrence of the address in HTML, RSC payloads, DOM, or loaded client JS).

## Files changed
- `next.config.ts` (modified)
- `playwright.config.ts` (modified)
- `src/app/globals.css` (modified)
- `src/app/layout.tsx` (modified)
- `src/app/page.tsx` (modified)
- `src/app/cv/page.tsx` (modified)
- `src/app/contact/page.tsx` (modified)
- `src/app/not-found.tsx` (new)
- `src/app/work/page.tsx` (new)
- `src/app/work/work.css` (new)
- `src/app/projects/page.tsx` (deleted)
- `src/app/projects/[slug]/page.tsx` (deleted)
- `src/app/projects/[slug]/not-found.tsx` (deleted)
- `src/components/SiteNav.tsx` (modified)
- `src/components/ThemeFlip.tsx` (new)
- `src/components/Reveal.tsx` (new)
- `tests/smoke.spec.ts` (modified)
- `tests/theme.spec.ts` (new)
- `tests/routes.spec.ts` (new)
- `tests/privacy.spec.ts` (new)
- `reports/screens/005/**` (new, 18 screenshots for opus)
- `reports/005-neon.md` (new)

## Checks run and results

### `npm run check`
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
✓ Running next.config.ts took 20ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 216ms
✓ Finished TypeScript in 902ms
✓ Collecting page data using 7 workers in 273ms
✓ Generating static pages using 7 workers (6/6) in 141ms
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

Running 84 tests using 5 workers
  84 passed (8.2s)
```

### Privacy test env-var path check
```text
CONTACT_TO_EMAIL=probe-example@invalid.test npx playwright test tests/privacy.spec.ts --project=desktop-dark
Running 1 test using 1 worker
  ✓  1 [desktop-dark] › tests/privacy.spec.ts:28:3 › Privacy › no mailto or private address appears in HTML, RSC payload, or client scripts (3.0s)
  1 passed (3.8s)
```

### `npm run detect -- src/`
```text
> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect src/

12 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```
Exit code: `0` (0 findings).

### Rendered `impeccable detect` scans (`--cdp` against `next start`, both themes, every route)
Executed via `npm run --silent detect -- --cdp 9225 --target http://127.0.0.1:3105<route>` against Playwright-controlled Chromium (`colorScheme: "dark"` and `colorScheme: "light"`, 1440x900) on `next start`:
```text
[dark] / (HTTP 200, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /work (HTTP 200, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /cv (HTTP 200, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /contact (HTTP 200, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /missing (HTTP 404, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[light] / (HTTP 200, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /work (HTTP 200, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /cv (HTTP 200, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /contact (HTTP 200, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /missing (HTTP 404, bg=rgb(246, 247, 249), exit=0): (clean, no output)
```

### Screenshots for opus (`reports/screens/005/`)
Captured at 390x844, 768x1024, and 1440x900 in both dark and light themes after `document.fonts.ready`:
```text
saved home-dark-390.png (overflow=0px)
saved work-dark-390.png (overflow=0px)
saved 404-dark-390.png (overflow=0px)
saved home-dark-768.png (overflow=0px)
saved work-dark-768.png (overflow=0px)
saved 404-dark-768.png (overflow=0px)
saved home-dark-1440.png (overflow=0px)
saved work-dark-1440.png (overflow=0px)
saved 404-dark-1440.png (overflow=0px)
saved home-light-390.png (overflow=0px)
saved work-light-390.png (overflow=0px)
saved 404-light-390.png (overflow=0px)
saved home-light-768.png (overflow=0px)
saved work-light-768.png (overflow=0px)
saved 404-light-768.png (overflow=0px)
saved home-light-1440.png (overflow=0px)
saved work-light-1440.png (overflow=0px)
saved 404-light-1440.png (overflow=0px)
```

## Decisions and trade-offs
- **Layout-mounted `Reveal` (`src/components/Reveal.tsx`):** Mounted once inside `RootLayout` so pages remain pure Server Components and simply add `className="rv"` to revealable blocks (matching `docs/mockups/index.html` and `DESIGN.md` section 9). Briefs 006, 007, and 008 do not need to wrap sections in a client boundary.
- **Temporary placeholder selectors in `src/app/globals.css`:** Because `src/app/page.tsx`, `src/app/cv/page.tsx`, and `src/app/contact/page.tsx` remain minimal placeholders until briefs 006, 007, and 008 land, scoped `.home` and `.page` rules built on the new tokens remain in `globals.css` so those routes render cleanly and pass `impeccable detect` today without colliding with `.wrap` / `.page-top` or co-located page CSS in briefs 006 to 008.
- **No-flash test approach (`tests/theme.spec.ts`):** After saving the opposite theme to `localStorage`, the test fulfills `/_next/static/**/*.js` with empty JS and checks `data-theme`, `html.js`, and computed `html`/`body` background colors at `domcontentloaded`. This proves the blocking inline `<head>` script sets the theme before React hydrates and avoids Chromium network-abort console errors.
- **Privacy test env var (`tests/privacy.spec.ts`):** Always asserts zero `mailto:` across HTML, RSC payloads, DOM, and client scripts on all routes, and reads `CONTACT_TO_EMAIL` (with `PRIVACY_EMAIL` fallback) from the environment when provided so Nik's address is never hard-coded in the repository.

## What broke or surprised me
- **404 broken-line SVG overflow at 390px:** Two `<svg>` elements without explicit `width` attributes inside `.not-found-line { display: flex; gap: 48px; }` used the browser's 300px intrinsic SVG width (`min-width: auto`), causing a 280px horizontal overflow at 390px (`648px` vs `350px` content width). Setting `flex: 1 1 0; min-width: 0; width: 0;` on `.not-found-line svg` fixed the overflow to `0px` at all widths, and an overflow assertion on `/work/missing` was added to `tests/routes.spec.ts`.
- **Network requirement for build and scans:** `next/font/google` (Archivo) requires network access during `npm run build`, and Playwright / `impeccable detect --cdp` require local port binding and access to the cached impeccable engine.

## Open questions / [Nik to fill] items
- Ready for code review by **astra** and visual verdict on `reports/screens/005/` by **opus**.
- Note for future briefs (006, 007, 008): mark revealable blocks with `className="rv"` (`<Reveal />` is already mounted in `RootLayout`).


---

## Fix round

Addressed all findings from `reviews/005-astra.md` (code review) and `reviews/005-opus-visual.md` (visual follow-up on placeholder CSS):

### Changes made
1. **Privacy test hardened (`tests/privacy.spec.ts`):** Requires `PRIVACY_EMAIL` from the environment and fails immediately when missing or blank (never hard-coded). Recursively reads and scans every emitted client JS file under `.next/static` (all 11 `.js` files: 8 chunks + 3 manifests) in addition to HTML, RSC payloads, DOM, and runtime JS responses for `/`, `/work`, `/cv`, `/contact`, and `/missing`. Fails on unexpected statuses or unreadable payloads (no swallowed read errors; URLs are only marked verified after a successful read). Uses boolean-only assertions (`expect(hasAddress, ...).toBe(false)`) so failures never print the configured address or response body.
2. **Isolated JavaScript-disabled Playwright projects (`playwright.config.ts`, `tests/routes.spec.ts`, `tests/smoke.spec.ts`):** Removed per-describe `test.use({ javaScriptEnabled: false })` overrides and split `@nojs` tests into four dedicated projects (`desktop-dark-nojs`, `desktop-light-nojs`, `phone-dark-nojs`, `phone-light-nojs`) while the four JS-enabled projects use `grepInvert: /@nojs/`. JS-disabled workers never share a context with JS-enabled workers, including under `CODEX_SANDBOX=seatbelt` (`--single-process` and `reuseContext: true`).
3. **Immediate focus reveal, `rv-on` teardown, and short-viewport Reveal suite (`src/components/Reveal.tsx`, `src/app/globals.css`, `tests/reveal.spec.ts`, `tests/smoke.spec.ts`):**
   - `Reveal` now catches `focusin` on any `.rv.below` (including mid-fade `.rv.below.in`), strips `.below` immediately, adds `.in`, and unobserves; CSS also adds `.rv-on .rv.below:focus-within { opacity: 1; transform: none; transition: none; }` so focused controls appear at `opacity: 1` and `transform: none` in 0ms even mid-fade.
   - `Reveal` clears `rv-on` from `<html>` on teardown and when a route has zero `.rv` targets.
   - Added `tests/reveal.spec.ts` exercising a short viewport across all 4 projects: exact offscreen boundary (`panelTop + 2` visible vs `panelTop - 2` hidden), scroll reveal, focus reveal from hidden and mid-fade, live `prefers-reduced-motion` toggle, missing `IntersectionObserver` and throwing `observe()`, and client navigation (`/ -> /work -> /cv -> /work`) with `rv-on` teardown verification.
   - Updated the reduced-motion check in `tests/smoke.spec.ts` to wait for hydration before sampling.
4. **Removed temporary `.home` and `.page` layout rules (`src/app/globals.css`):** Deleted lines 629 to 717 (`.home`, `.page`, and their heading/paragraph overrides) so `globals.css` contains only shared rules and never collides with briefs 006 to 008. Added a zero-specificity shared fallback (`:where(main > :not(.wrap):not(:has(.wrap)))`) providing the standard `--gutter` / `1312px` container padding for unwrapped placeholder routes so `/` passes `impeccable detect` (`body-text-viewport-edge`) without affecting any page that uses `.wrap`.
5. **Theme first-frame test and no-JS theme button hiding (`tests/theme.spec.ts`, `src/app/globals.css`, `tests/smoke.spec.ts`, `tests/routes.spec.ts`):**
   - Updated the pre-hydration test in `tests/theme.spec.ts` to seed `localStorage.theme` before navigation, delay `/_next/static/**/*.js` by 300ms, sample the first paintable frame with a `<body>` and loaded stylesheets via `requestAnimationFrame` while `aria-label` is still `"Switch theme"` (pre-hydration), and verify the hydrated page matches.
   - Added `html:not(.js) .theme-flip { visibility: hidden; pointer-events: none; }` in `src/app/globals.css` so the button is hidden and removed from tab order without `html.js` while keeping its 44x44 header grid box intact. Asserted both `toBeHidden()` and the preserved 44x44 bounding box in the `@nojs` tests.

### Checks run and real results

#### `PRIVACY_EMAIL=probe-example@invalid.test npm run check` (unfiltered)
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
✓ Running next.config.ts took 20ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 161ms
✓ Finished TypeScript in 879ms
✓ Collecting page data using 7 workers in 580ms
✓ Generating static pages using 7 workers (6/6) in 162ms
  Finalizing page optimization in 18ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /contact
├ ○ /cv
└ ○ /work

○  (Static)  prerendered as static content

> portfolio@0.1.0 test:e2e
> playwright test

Running 104 tests using 5 workers
  104 passed (12.4s)
```

#### `CODEX_SANDBOX=seatbelt PRIVACY_EMAIL=probe-example@invalid.test npm run test:e2e` (single-process Chromium + `reuseContext: true`)
```text
> portfolio@0.1.0 test:e2e
> playwright test

Running 104 tests using 5 workers
  104 passed (11.9s)
```

#### Privacy test negative checks
1. Missing `PRIVACY_EMAIL` (`npx playwright test tests/privacy.spec.ts --project=desktop-dark`, exit 1):
```text
    Error: PRIVACY_EMAIL must be set and non-blank to run the privacy check

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false
```
2. Synthetic leak probe (`PRIVACY_EMAIL="Coming soon" npx playwright test tests/privacy.spec.ts --project=desktop-dark`, exit 1, confirming boolean failure never prints the value or body):
```text
    Error: HTML / must not contain the configured private address

    expect(received).toBe(expected) // Object.is equality

    Expected: false
    Received: true
```

#### `npm run detect -- src/`
```text
> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect src/

12 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```
Exit code: `0` (0 findings).

#### Rendered `impeccable detect` scans (`--cdp` against `next start`, both themes, every route)
```text
[dark] / (HTTP 200, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /work (HTTP 200, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /cv (HTTP 200, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /contact (HTTP 200, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[dark] /missing (HTTP 404, bg=rgb(14, 14, 18), exit=0): (clean, no output)
[light] / (HTTP 200, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /work (HTTP 200, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /cv (HTTP 200, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /contact (HTTP 200, bg=rgb(246, 247, 249), exit=0): (clean, no output)
[light] /missing (HTTP 404, bg=rgb(246, 247, 249), exit=0): (clean, no output)
```

#### Screenshots (`reports/screens/005/`)
Compared all 18 renders against existing files by SHA-256 and updated only the 6 Home placeholder renders that changed after removing `.home` from `src/app/globals.css` (all 12 `work-*` and `404-*` renders are byte-identical):
```text
UPDATED home-dark-390.png (overflow=0px)
UNCHANGED work-dark-390.png (overflow=0px)
UNCHANGED 404-dark-390.png (overflow=0px)
UPDATED home-dark-768.png (overflow=0px)
UNCHANGED work-dark-768.png (overflow=0px)
UNCHANGED 404-dark-768.png (overflow=0px)
UPDATED home-dark-1440.png (overflow=0px)
UNCHANGED work-dark-1440.png (overflow=0px)
UNCHANGED 404-dark-1440.png (overflow=0px)
UPDATED home-light-390.png (overflow=0px)
UNCHANGED work-light-390.png (overflow=0px)
UNCHANGED 404-light-390.png (overflow=0px)
UPDATED home-light-768.png (overflow=0px)
UNCHANGED work-light-768.png (overflow=0px)
UNCHANGED 404-light-768.png (overflow=0px)
UPDATED home-light-1440.png (overflow=0px)
UNCHANGED work-light-1440.png (overflow=0px)
UNCHANGED 404-light-1440.png (overflow=0px)
```

### Open note for CI
- Because `tests/privacy.spec.ts` now fails when `PRIVACY_EMAIL` is missing or blank, `.github/workflows/checks.yml` (outside brief 005 allowed files) will need `PRIVACY_EMAIL` supplied from a repository secret/env var so GitHub Actions `npm run check` passes.

---

## Fix round 2

Addressed both remaining items from `reviews/005-astra.md` ("Re-review"):

### Changes made
1. **Reveal navigation tests decoupled from future Home/CV targets (`tests/reveal.spec.ts`):**
   - Updated the client navigation test (`client navigation cleans up old targets and re-observes on return`) so it no longer assumes Home (`/`) or CV (`/cv`) have zero `.rv` targets. It holds an element handle to the Work `.panel` before leaving `/work` and asserts `.below` is stripped on teardown regardless of whether `/cv` sets `rv-on`, then verifies returning to `/work` re-observes and reveals on scroll.
   - Added a separate controlled zero-target test (`navigating to a route with zero reveal targets clears rv-on`) that installs a `MutationObserver` on `main` to strip `.rv` from incoming targets on the destination route before `Reveal`'s effect runs, asserts zero visible `.rv` targets, and verifies `rv-on` is removed from `<html>` alongside `.below` cleanup on the old Work target.
2. **CI privacy secret wiring (`.github/workflows/checks.yml`):**
   - Passed `PRIVACY_EMAIL: ${{ secrets.PRIVACY_EMAIL }}` in `env:` on the `npm run check` step without weakening `tests/privacy.spec.ts` or putting any address in the repository. A missing or blank secret still fails the privacy test.

### Checks run and real results

#### `npm run check` (`PRIVACY_EMAIL` supplied via environment)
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
✓ Compiled successfully in 87ms
✓ Finished TypeScript in 777ms
✓ Collecting page data using 7 workers in 230ms
✓ Generating static pages using 7 workers (6/6) in 135ms
✓ Finalizing page optimization in 10ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /contact
├ ○ /cv
└ ○ /work

○  (Static)  prerendered as static content

> portfolio@0.1.0 test:e2e
> playwright test

Running 108 tests using 5 workers
  108 passed (12.7s)
```

#### `CODEX_SANDBOX=seatbelt npm run test:e2e`
```text
> portfolio@0.1.0 test:e2e
> playwright test

Running 108 tests using 5 workers
  108 passed (10.2s)
```

#### Missing/blank `PRIVACY_EMAIL` negative check (`PRIVACY_EMAIL="" npx playwright test tests/privacy.spec.ts --project=desktop-dark`, exit 1)
```text
    Error: PRIVACY_EMAIL must be set and non-blank to run the privacy check

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

  1 failed
    [desktop-dark] › tests/privacy.spec.ts:53:3 › Privacy › no mailto or private address appears in HTML, RSC payload, DOM, or emitted client JS
```

#### Simulated briefs 006/007 `.rv` target probe (HTML and RSC responses for `/` and `/cv` rewritten in-memory to add `.rv`)
```text
Probe A (Home & CV with .rv): {"homeHasRvOn":true,"cvHasRvTarget":true,"cvHasRvOn":true,"oldWorkPanelStillHasBelow":false}
Probe B (CV with .rv stripped by observer): {"visibleTargets":0,"htmlHasRvOn":false,"oldWorkPanelStillHasBelow":false}
```

### Open note for repository settings
- Ensure the `PRIVACY_EMAIL` repository secret is configured in GitHub Actions before merging so the `Checks` workflow supplies a non-blank value to `npm run check`.
