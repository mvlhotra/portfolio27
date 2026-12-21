# Pre-build Review: opus/design-v1 (portfolio v1 plan)

**Reviewer:** neon
**Target branch:** `opus/design-v1` at `f1e5950`, compared with `git diff main...opus/design-v1`
**Files reviewed:** `docs/PORTFOLIO-SPEC.md`, `DESIGN.md`, `docs/mockups/index.html`, `docs/mockups/screens/`, `docs/mockups/shoot.mjs`, `docs/mockups/logo-sources/README.md`, `public/Nik-Malhotra-Resume.pdf`, plus current `src/`, `next.config.ts`, `playwright.config.ts`, `tests/smoke.spec.ts`, and `node_modules/next/dist/docs/`.

## Summary

The visual direction, contrast table, copy discipline, and mockup are solid and build-ready on layout. Before code starts, there are **4 High** engineering/gate gaps (dual-theme `npm run detect` has no CLI flag, contact route contract/rate-limiting/Resend sender domain are under-specified, `PORTFOLIO-SPEC.md` section 10's parallel build split collides on `globals.css` and `smoke.spec.ts`, and no-JS stack filter hydration risks a large layout flash and React 19 lint errors), plus concrete Next.js 16.5.0 traps and spec/DESIGN/mockup mismatches listed below.

---

## Findings (ranked by severity)

### High

#### 1. Quality gate blocker: `npm run detect` cannot scan both themes out of the box
- **Where:** `docs/PORTFOLIO-SPEC.md:99` ("`` `npm run detect` on every rendered route in both themes: no anti-patterns. ``"), `DESIGN.md:382` (mockup used `?theme=dark` / `?theme=light`).
- **Why it fails:** Verified via `./.claude/skills/impeccable/scripts/impeccable detect --help`: the engine (`0.1.51`) has **no `--color-scheme` or `--theme` flag**. Against `next start`, `npm run detect -- http://localhost:<port><path>` only scans Chromium's default light color scheme. `?theme=` is explicitly marked mockup-only (`docs/mockups/index.html:14`).
- **Decision needed before Brief 005:** Either standardize scanning both themes via `impeccable detect --cdp <port>` attached to a Chromium tab after clicking the theme flip (e.g., via a small helper script), or approve a non-persisted `?theme=dark|light` override in the theme script.

#### 2. Ambiguity + runtime risk: Contact API route contract, Resend sender domain, and serverless rate limiting
- **Where:** `docs/PORTFOLIO-SPEC.md:28,80,107`, `DESIGN.md:257-269`.
- **Ambiguities a builder must guess:**
  - Route URL and payload format: `DESIGN.md:259` ("The form posts to a server-side route on Vercel that sends through Resend") names no path (assumed `/api/contact`), no content type (`application/json` vs `FormData`), and no no-JS fallback behavior.
  - Validation error codes: `DESIGN.md:264` ("`400` with `{ errors: { name?, email?, message? } }`, codes not prose") does not define the code strings or any client copy for over-`maxlength` (`100` / `254` / `5000`) rejections (`DESIGN.md:62` only has empty/invalid copy).
  - Env var names and dependency rule: `AGENTS.md` forbids adding dependencies unless allowed. Should the route call Resend's REST API (`POST https://api.resend.com/emails`) with built-in `fetch` (zero new dependencies) or install `resend`? Exact env var names (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`) are unnamed.
- **Operational/Next.js risks:**
  - **Resend without a custom domain:** `docs/PORTFOLIO-SPEC.md:28` says "A custom domain comes later." Without a verified domain, Resend's `onboarding@resend.dev` sender can only deliver to the Resend account owner's own verified email. Nik must confirm that inbox match (or verify a domain) before launch.
  - **Rate limiting on Vercel serverless:** An in-memory `Map` resets on cold starts and does not share state across concurrent Lambda instances. Decide before building whether best-effort in-memory limiting + Vercel WAF/Firewall rules is sufficient for v1 (zero deps), or if an external store (e.g., Upstash Redis) is required.
  - **Next.js 16.5.0 `cacheComponents: true`:** Per `node_modules/next/dist/docs/app/api-reference/file-conventions/route.md`, Route Handlers must NOT export `dynamic`, `revalidate`, `fetchCache`, or `runtime` when `cacheComponents` is enabled. Also set a server-side `AbortSignal.timeout` (< 15s client timeout) so slow Resend calls return `502` cleanly, strip CR/LF from header fields (`subject`, `reply_to`), never return env values or raw provider errors to the client, and never prefix secrets with `NEXT_PUBLIC_`.

#### 3. Parallel-build conflict: Spec section 10's build order collides on shared files and breaks `npm run check` mid-sequence
- **Where:** `docs/PORTFOLIO-SPEC.md:111-117` ("Steps 3 and 4 can run in parallel after step 1 merges", "Work (coming soon) + redirects and Contact: astra builds (small)").
- **Problems:**
  - **Step 1 breaks `npm run check`:** Updating `SiteNav.tsx` from `/projects` to `/work` before `/work` exists causes `tests/smoke.spec.ts` to fail on 404. Work + `/projects` redirects belong with the shell brief.
  - **Steps 3 and 4 touch the same files:** `AGENTS.md` specifies plain CSS in one shared `src/app/globals.css`, and all smoke tests live in `tests/smoke.spec.ts`. Running Work+Contact and CV in parallel will conflict on both files unless route-specific plain CSS (`src/app/cv/cv.css`, `src/app/contact/contact.css`) and per-route test files (`tests/cv.spec.ts`, `tests/contact.spec.ts`) are allowed.
  - **Contact is not "small":** A 6-state accessible client form + server-side Resend route + rate limiting + error-mapping tests is Medium work on its own and depends on Nik's Resend setup for live verification; Work + redirects is Small and has zero external dependencies.

#### 4. Next.js 16 / React 19 hydration + CLS + lint risk on the no-JS Stack filter
- **Where:** `DESIGN.md:214,233` ("The strip is `hidden` in the HTML and only JS shows it", "each non-selected group gets `hidden`"), `docs/mockups/index.html:785-830`.
- **Why it breaks in React 19 / Next.js 16.5:**
  - Rendering all 7 stack groups visible in SSR HTML and hiding 6 of them after hydration causes a ~1000px layout jump (Experience jumps up on load).
  - Enabling `filtering` via `setState` inside `useEffect` fails `npm run lint` under `eslint-config-next@16.5.0`'s `react-hooks/set-state-in-effect` rule (cited in `node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md`).
- **Fix for the builder:** Have the `<head>` blocking script also add a `js` class on `<html>` (with `suppressHydrationWarning`). Use CSS (`html.js .stack-filter { display: block }` and `html.js .stack-group:not([data-active="true"]) { display: none }`) so non-default groups hide **before first paint** when JS is on, while SSR HTML without JS shows all 7 groups with zero hydration mismatch and no `setState` in `useEffect`. Also check `matchMedia("(prefers-reduced-motion: reduce)").matches` dynamically on click (the mockup caches it once at `index.html:767`) and use `ResizeObserver` + `document.fonts.ready` for underline placement.

---

### Medium

#### 5. Next.js 16.5.0 theme script + Strict Mode dev remount + `ThemeToggle` hydration
- **Where:** `DESIGN.md:83,366` ("A blocking inline script in `<head>` sets `data-theme`", "The server renders `aria-label="Switch theme"`; the client sets the exact label on mount").
- **Next.js 16.5.0 risks (`node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md`):**
  - `<html>` MUST include `suppressHydrationWarning` and MUST NOT set a server default `data-theme` (so `@media (prefers-color-scheme: light)` applies when nothing is stored). Missing `suppressHydrationWarning` triggers a hydration error and fails Playwright's `expect(errors).toEqual([])`.
  - **Dev-only remount bug:** The Next.js 16 guide explicitly warns that React Strict Mode in `next dev` resets `<html>` attributes on remount, wiping `data-theme` set by the inline script. `ThemeToggle` must re-apply valid `localStorage.getItem("theme")` (`"light" | "dark"`) in `useLayoutEffect`.
  - **Lint/hydration trap on `aria-label`:** Do not read `localStorage`/`matchMedia` during render (hydration error) or call `setState` in `useEffect` (`react-hooks/set-state-in-effect`). Use `useSyncExternalStore` (server snapshot `null` -> `"Switch theme"`, client snapshot reading `data-theme` + `matchMedia`, subscribing to `matchMedia` change + custom toggle + `storage` events).
  - Keep `html { background: var(--bg); }` in `globals.css` (present in current `src/app/globals.css:17`, omitted in mockup) to prevent overscroll flash. Never use `cookies()` in `RootLayout` (breaks static prerendering under `cacheComponents: true`).

#### 6. Over-engineered 404 fix path in spec, plus missing 404 mockup and SVG `calc()` trap
- **Where:** `docs/PORTFOLIO-SPEC.md:83` ("The fix path is known from the earlier review: `src/proxy.ts` or a config change"), `DESIGN.md:271-276,289,302` ("The straight segment with a 48-unit gap at 50% width, the right half dropped 12 units lower", "Broken line (404): same approach, gap at 50%").
- **Next.js 16.5.0 reality (verified against `.next/server/app/_not-found.html` on this branch):**
  - Brief 001's blank 404 HTML only happened because `/projects/[slug]` was a dynamic segment calling `notFound()` under `cacheComponents: true`.
  - In v1, `/projects` and `/projects/[slug]` are deleted and redirected to `/work`. With no dynamic routes left, a root `src/app/not-found.tsx` (Server Component + `<Link>`s + exported `metadata`) statically prerenders full HTML (`/_not-found.html`) with HTTP 404 and zero client JS, without `src/proxy.ts` and without disabling `cacheComponents`. Per `not-found.md`, keep `not-found.tsx` free of Client Components because Next.js includes its bundle on every route. (`proxy.ts` or disabling `cacheComponents` will only matter in v2 when `/work/[slug]` returns.)
- **Mockup/SVG gap:** `docs/mockups/index.html` has no 404 screen. A builder must guess exact vertical spacing, copy role (`body` vs `lead-text`), link spacing/44px tap targets for `Home, Work, CV`, and how to draw the broken line: SVG `<line x2="...">` does not accept CSS `calc(50% - 24px)`. Use a CSS flex/grid row with two `<svg>` lines separated by a `48px` gap (second line offset `12px` down) or SVG percentage+viewBox math, and confirm with opus at verdict.

#### 7. Contradiction: Hero mobile line break and display `clamp()` math in `DESIGN.md` vs mockup
- **Where:** `DESIGN.md:153,156` vs `docs/mockups/index.html:160-168,469` and `docs/mockups/screens/home-dark-390.png`.
- **Two concrete mismatches:**
  - `DESIGN.md:156` says: `two lines (Hey, I'm / Nik.) below that.` The mockup (`index.html:469`) and screenshots render **`Hey,` / `I'm Nik.`** (`<span class="l1">Hey, </span><span class="l2">I'm Nik<span class="dot">.</span></span>`). Fix `DESIGN.md:156` to match the approved screenshot (`Hey,` / `I'm Nik.`).
  - `DESIGN.md:153` gives `clamp(76px, 13.5vw, 194px)` as an example "as long as the three checkpoints are hit within 4px." At 768px, `13.5vw` is `103.7px`, which is **24.3px** off the `128px` checkpoint. The mockup uses three breakpoint rules (`clamp(56px, 19.5vw, 124px)` / `16.67vw` / `min(13.5vw, 194px)`). Builders must follow the mockup's 3-step rules, not the `DESIGN.md:153` example.

#### 8. SVG sprite payload (97 KB, 60 KB for Hermes alone) and CapCut mask extraction trap
- **Where:** `DESIGN.md:519`, `docs/mockups/index.html:254,320-433`, `docs/mockups/logo-sources/capcut.png`.
- **Risks:**
  - Measured in `docs/mockups/index.html`: the inline `<svg class="vh">` sprite is **96,928 bytes**, and `#i-hermes` alone is **60,112 bytes** for one 24x24px icon. Never place this sprite in `RootLayout` (would add ~97 KB of unused SVG to Home, Work, Contact, and 404). Scope it strictly to `/cv` (or optionally ask opus/Nik if `#i-hermes` can use a ~1 KB 96px PNG CSS mask like CapCut).
  - Never hide the sprite with `display: none`: `#i-codex` uses `mask="url(#m-codex)"` referencing `<use href="#i-openai"/>`, which breaks under `display: none` (keep `.vh` clipping and verify in Safari as well as Chromium).
  - `DESIGN.md:519` says the CapCut mask "can be a file in `public/`." Note that `docs/mockups/logo-sources/capcut.png` (45 KB) is the raw white-on-black raster, NOT an alpha mask; the builder must decode the base64 PNG from `index.html:254` (`.logo-capcut`), not copy `logo-sources/capcut.png`.

#### 9. Quality-gate traps in Playwright and Next.js build
- **Playwright theme matrix & 768px:** `playwright.config.ts` only runs `desktop` (1440x900) and `phone` (390x844) with no `colorScheme` (light only). Update it to 4 projects (`desktop-dark`, `desktop-light`, `phone-dark`, `phone-light`) to satisfy `docs/PORTFOLIO-SPEC.md:98`.
- **Console error assertions on negative HTTP statuses:** `tests/smoke.spec.ts:24-28` asserts zero console errors in `afterEach`. Tests that trigger `404`, `400`, `429`, or `502` (404 page and Contact error states) must live outside that `afterEach` hook (as the existing 404 test does), and Contact UI tests should mock `**/api/contact` with `page.route()` so `npm run check` passes without `RESEND_API_KEY`.
- **Offline sandbox `next build`:** Verified in `/Users/nik/Projects/portfolio-opus-design-v1`: `next/font/google` (`Archivo`) fails `npm run build` without network access to `fonts.googleapis.com` (passed once network was allowed). Keep `display: "swap"` explicit in `layout.tsx`.
- **Section reveal (`Reveal`) on Next.js soft navigation + `content-hidden-at-rest`:** Never mark `.below` during SSR or on elements with `rect.top < innerHeight * 0.9` (otherwise `impeccable detect` flags `content-hidden-at-rest`). Keep `IntersectionObserver` `threshold` at `0` (a non-zero threshold fails to reveal tall sections like Experience ~1800px on an 844px phone). Re-run observation on route change via `usePathname()` after scroll resets.
- **Signature line overflow:** Preserve `width: calc(100% - 8px)` on `.sig svg` (so the `r="6"` end dot stays inside the viewport and does not fail Playwright's `scrollWidth <= clientWidth` check). Preserve `text-wrap: balance` on headings so `unbalanced-heading` stays clean.

---

### Low

#### 10. Minor ambiguities and contradictions across Spec, `DESIGN.md`, and Mockup
- **Unconfirmed Home intro copy:** `DESIGN.md:19,45` still marks the Home intro wording "Nik to confirm."
- **Page `<title>` convention:** Current `src/app/*/page.tsx` uses `"CV | Nik Malhotra"` (pipe), while `docs/mockups/index.html:846` uses `"CV, Nik Malhotra"` (comma). Pick one before building; also confirm `metadata.description` updates from the current Toronto summary in `src/app/layout.tsx:14`.
- **`Webhooks` capitalization:** `docs/PORTFOLIO-SPEC.md:67,73` writes lowercase `webhooks`; `DESIGN.md:360,485` and `index.html:553` write `Webhooks`. Align spec to `Webhooks`.
- **Stack outbound links:** `docs/PORTFOLIO-SPEC.md:64` mentions "an optional outbound link"; `DESIGN.md:359` and `index.html` make stack items non-interactive with no links. Confirm v1 ships no outbound links on stack items.
- **Header overhang & nav gap:** `DESIGN.md:187` says the theme flip target "overhangs by 10px" and only specifies `20px` between nav items; `index.html:117,126` uses `margin-right: -12px` and changes `.nav` gap to `32px` at `min-width: 640px`.
- **`/projects` redirect path matching:** Use `{ source: "/projects/:path*", destination: "/work", permanent: false }` in `next.config.ts` (covers `/projects`, `/projects/<slug>`, and nested paths with HTTP 307), and delete `src/app/projects/**` while keeping `src/content/projects.ts`.

#### 11. Repo hygiene & `impeccable doctor` findings on `opus/design-v1`
- **Em dashes in `docs/mockups/logo-sources/README.md:17-21`:** Five em dashes (`U+2014`) violate `AGENTS.md`'s house rule ("No em dashes in any text you write"). That file also has broken relative links (`logos/codex.png` instead of `codex.png`).
- **Stale `docs/mockups/shoot.mjs:27-28`:** Still loops `for (const h of ["a", "b"])` for round 7's removed option A height shots.
- **`impeccable doctor --json` warnings on `DESIGN.md`:** Flags `design-md-dead-path` (`logo-sources/...` missing `docs/mockups/` prefix), `design-md-sprawl` (57,929 bytes due to round 1-9 history), and `design-md-coverage` (`## 4. Color tokens` not recognized as a `Colors` heading). Non-fatal to `npm run detect`, worth tidying before build.
- **Spec section 9 numbering (`docs/PORTFOLIO-SPEC.md:107-109`):** Jumps from `1.` to `4.`, `5.`.
- **Brand terms confirmation (FYI, not reopening):** `docs/mockups/logo-sources/README.md` marks Codex and Veo "not allowed" and Ruby/Sass have CC attribution terms; `DESIGN.md:470,517` records Nik's round 4 acceptance. Mentioned only so Nik is aware the README text itself says "not allowed."

---

## Proposed Build Brief Split

### Prerequisites for Nik first
1. **Before Brief 005 starts (5 minutes of decisions):**
   - Confirm Home intro wording (`DESIGN.md:45`).
   - Confirm mobile hero wrap (`Hey,` / `I'm Nik.`), page `<title>` separator (`|` vs `,`), and dual-theme `npm run detect` method (`--cdp` vs `?theme=`).
   - Confirm whether co-located plain CSS files (`src/app/home.css`, `src/app/cv/cv.css`, `src/app/contact/contact.css`) and per-route test files (`tests/*.spec.ts`) are allowed so Briefs 006, 007, and 008 can run in parallel with zero merge conflicts (otherwise they must merge sequentially into `src/app/globals.css` and `tests/smoke.spec.ts`).
   - Confirm zero-dependency Resend `fetch` (recommended) vs adding `resend`, and best-effort in-memory rate limiting (+ Vercel WAF later) vs external store.
2. **Before Contact live verification / Vercel deploy (does not block building Briefs 005-008 locally):**
   - Create Resend account and confirm sending setup (`onboarding@resend.dev` to account owner email, or verified domain).
   - Create Vercel project and add server-only env vars (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`).
3. **Before Brief 007 (CV) merges:**
   - Nik reads and approves the web CV copy (`docs/PORTFOLIO-SPEC.md:77`) and confirms `public/Nik-Malhotra-Resume.pdf` (verified: 1 page, phone removed, email kept).

### Briefs

| Brief | Scope | Size | Roles (Builder / Reviewer / Verdict) | Allowed files | Parallelizable? |
|---|---|---|---|---|---|
| **005: Shell, themes, Work, redirects, 404** | Dark/light tokens, Archivo (`display: "swap"`), `<head>` no-flash + `js` script, `SiteNav` (`/work`), `ThemeToggle`, `Reveal`, new footer (GitHub/LinkedIn SVGs, remove `mailto:` everywhere including placeholder `/cv` & `/contact`), `/work` coming-soon page, `not-found.tsx` (static server 404), `/projects/:path*` -> `/work` redirects, delete `src/app/projects/**` (keep `src/content/projects.ts`), 4-project Playwright matrix + updated `smoke.spec.ts`. | **M** | neon / astra / opus | `next.config.ts`, `playwright.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/not-found.tsx`, `src/app/work/page.tsx`, `src/app/projects/**` (delete), `src/app/cv/page.tsx` (strip `mailto:` only), `src/app/contact/page.tsx` (strip `mailto:` only), `src/components/SiteNav.tsx`, `src/components/ThemeToggle.tsx`, `src/components/Reveal.tsx`, `tests/smoke.spec.ts` | **Must land first** (foundation). |
| **006: Home page** | Hero (`Hey, I'm Nik.`), tagline, animated no-viewBox signature line SVG (reduced-motion static), intro paragraph, primary `Read my CV` + secondary `Contact` buttons, `Reveal` wrapper, home e2e tests. | **S** | astra / neon / opus | `src/app/page.tsx`, `src/app/home.css`, `tests/home.spec.ts` | **Parallel** with 007 & 008 after 005 merges. |
| **007: CV page and Stack filter** | Web CV from `FACTS.md` + PDF (no Skills section, no provincial client name), `Download PDF` + `public/Nik-Malhotra-Resume.pdf`, `public/icons/capcut-mask.png`, `/cv`-scoped SVG logo sprite, `StackFilter` (default Languages, sliding underline, stagger, option B height transition, reduced motion, full no-JS fallback), CV e2e tests (including JS-off test). | **L** | neon / astra / opus (+ Nik copy review) | `src/app/cv/page.tsx`, `src/app/cv/cv.css`, `src/components/StackFilter.tsx`, `src/components/StackLogos.tsx`, `src/content/stack.ts`, `src/content/cv.ts`, `public/Nik-Malhotra-Resume.pdf`, `public/icons/capcut-mask.png`, `tests/cv.spec.ts` | **Parallel** with 006 & 008 after 005 merges. |
| **008: Contact page and Resend route** | Accessible 6-state Contact form (`Name`, `Email`, `Message`, honeypot `website`, 15s timeout, focus & live regions) + `POST /api/contact` route (client-matching validation + `maxlength` + CR/LF hygiene, silent honeypot `200`, rate limiting, Resend HTTP API via `fetch` with server timeout, zero secrets/email leaked), Contact e2e tests (mocked UI states + real API route validation/honeypot/502/429 tests). | **M** | astra / neon / opus | `src/app/contact/page.tsx`, `src/app/contact/contact.css`, `src/components/ContactForm.tsx`, `src/app/api/contact/route.ts`, `tests/contact.spec.ts` | **Parallel** with 006 & 007 after 005 merges. |

*Note on CSS rule:* If Nik prefers keeping strictly one stylesheet (`src/app/globals.css` only, no co-located route CSS), either move all route CSS classes into Brief 005 up front or run Briefs 006, 007, and 008 sequentially instead of in parallel.

---

## Checks Run (in `/Users/nik/Projects/portfolio-opus-design-v1`, read-only)

| Check | Result |
|---|---|
| `git diff --stat main...opus/design-v1` | 80 files changed (docs, mockups, screenshots, `public/Nik-Malhotra-Resume.pdf`); 0 changes in `src/`. |
| `npm run typecheck && npm run lint` | Exit 0, 0 errors, 0 warnings. |
| `npm run check` (with network for Google Fonts + local port binding) | Exit 0. `next build` generated 9/9 static pages (including static `/_not-found.html` with full server HTML); Playwright `12 passed (2.0s)`. Note: offline sandbox run failed at `next/font/google` fetching `Archivo`. |
| `npm run detect -- src/` | Exit 0 (10 files, regex-only, 0 findings). |
| `impeccable detect --json` on `docs/mockups/index.html` (static + rendered `file://` URLs at `390x844` and `1440x900`, dark & light, Home/Work/CV/Contact states) | Exit 0, `[]` (0 findings). |
| `impeccable doctor --json` | Exit 0; 3 findings on `DESIGN.md` (`design-md-dead-path`, `design-md-sprawl`, `design-md-coverage`). |
| `impeccable detect --help` | Confirmed no `--color-scheme` / `--theme` CLI flag exists (engine `0.1.51`). |
| Em/en dash scan across `opus/design-v1` text files | 0 in `DESIGN.md`, `PORTFOLIO-SPEC.md`, `MOODBOARD.md`, `index.html`; **5 em dashes** in `docs/mockups/logo-sources/README.md:17-21`. |
| SVG sprite & PDF inspection | Sprite = `96,928` bytes (`#i-hermes` = `60,112` bytes), 42 stack items match spec. `public/Nik-Malhotra-Resume.pdf` = 1 page, 74,105 bytes, phone number removed, email kept in header, no `tel:` links. |
| `git status` in `/Users/nik/Projects/portfolio-opus-design-v1` after checks | Clean (`nothing to commit, working tree clean`). |
