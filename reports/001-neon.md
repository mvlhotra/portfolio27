# Report 001: neon

**Branch:** `neon/001`
**Status:** done

## What I built
1. Added `src/content/projects.ts` with typed `Project`, `ProjectStatus`, `ProjectLink`, and `ProjectSectionContent` definitions, seeded with only the brief's facts for Quiet Layer (`quiet-layer`) and Trading Command Center (`trading-command-center`), plus `getProjectBySlug`.
2. Updated `/projects` (`src/app/projects/page.tsx`) to render all projects from the data module with title, status, and summary, each linking to `/projects/<slug>`, plus an empty-state fallback.
3. Built `/projects/[slug]` (`src/app/projects/[slug]/page.tsx`) with `generateStaticParams`, `export const ensureStatic = "navigation"`, per-project `generateMetadata`, `notFound()` for unknown slugs, and ordered optional sections (`problem`, `approach`, `architecture`, `decisions`, `whatBroke`, `results`, `next`, `links`, `stack`) rendered only when present.
4. Added `src/app/projects/[slug]/not-found.tsx` styled to match `DESIGN.md` with a link back to `/projects`.
5. Updated the "Currently building" link in `src/app/page.tsx` to point to `/projects/quiet-layer` with the text "Quiet Layer, a K-beauty store with an AI support agent".
6. Appended scoped project list, detail, and 404 styles to `src/app/globals.css` without modifying any existing rules.

## Files changed
- `src/content/projects.ts` (new)
- `src/app/projects/page.tsx` (modified)
- `src/app/projects/[slug]/page.tsx` (new)
- `src/app/projects/[slug]/not-found.tsx` (new)
- `src/app/page.tsx` (modified, "Currently building" line only)
- `src/app/globals.css` (modified, appended scoped classes only)
- `reports/001-neon.md` (new)

Note: `package-lock.json` was left untracked and uncommitted as instructed.

## Checks run and results

### `npx tsc --noEmit`
```text
(exit code 0, no output)
```

### `npm run lint`
```text
> portfolio@0.1.0 lint
> eslint
(exit code 0)
```

### `npm run build`
```text
> portfolio@0.1.0 build
> next build

▲ Next.js 16.5.0 (Turbopack)
✓ Running next.config.ts took 19ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 147ms
  Finished TypeScript in 913ms
  Collecting page data using 8 workers in 285ms
✓ Generating static pages using 8 workers (9/9) in 231ms
  Finalizing page optimization in 11ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /contact
├ ○ /cv
├ ○ /projects
└   /projects/[slug]
  ├ ◐ /projects/[slug]
  ├ ○ /projects/quiet-layer
  └ ○ /projects/trading-command-center


○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
```

### Additional runtime and UI checks (`next start` + headless Chrome + contrast checker)
- Contrast (`contrast-check.py` against `#0B0B0A`): `#F2EEE8` 17.04:1 PASS, `#9C968E` 6.72:1 PASS, `#FF6A1A` 6.87:1 PASS.
- HTTP status codes on production server: `/` 200, `/projects` 200, `/projects/quiet-layer` 200, `/projects/trading-command-center` 200, `/projects/does-not-exist` 404 (on first request), `/projects/brand-new-missing-slug` 404 (on first request).
- Headless Chrome layout check at 390px, 768px, and 1280px: `scrollWidth === innerWidth` (`overflow=false`) on all five routes; all project links and back links measure 44px height; zero console or page errors.
- Click-through: home "Currently building" link navigates to `/projects/quiet-layer` (`Quiet Layer | Nik Malhotra`), "All projects" navigates to `/projects` (`Projects | Nik Malhotra`), and "Trading Command Center" navigates to `/projects/trading-command-center` (`Trading Command Center | Nik Malhotra`).
- Em dash check across all created/modified files: none found.

## Decisions and trade-offs
- **Prose section type (`string | readonly string[]`):** Accepts a single string today (like Quiet Layer's `next`) and naturally supports multi-paragraph writeups as projects ship, while trimming and hiding blank entries so empty headings never render.
- **`export const ensureStatic = "navigation"` on `/projects/[slug]`:** Next.js 16.5.0 with `cacheComponents: true` does not allow `export const dynamicParams = false`. Using `ensureStatic = "navigation"` with `generateStaticParams` keeps the route statically validated and ensures unknown slugs wait for prerendering and return HTTP 404 on the very first request instead of streaming an initial 200 shell.
- **Scoped `src/app/projects/[slug]/not-found.tsx`:** Next.js's default 404 UI follows the OS `prefers-color-scheme` rather than the site palette (`#0B0B0A`). Providing a scoped `not-found.tsx` keeps 404 responses on-brand, WCAG AA compliant, and gives visitors a direct link back to `/projects`.
- **Link underlines and 44px tap targets:** Scoped `.page a.project-link`, `.page a.project-back-link`, and `.page a.project-ext-link` use `text-decoration: underline` with `padding` / `min-height: 44px` instead of `border-bottom`, so multi-line wrapped titles on 390px viewports underline cleanly while keeping a 44px touch target and preserving the existing `.page a` rule untouched.
- **First-person summary for Trading Command Center:** Phrased in first person ("A personal trading app I built and use every day, which I am now making production ready.") to match the existing first-person voice on `/`, `/cv`, and `/contact`, using only the facts from the brief.

## What broke or surprised me
- With `cacheComponents: true` enabled in `next.config.ts`, `dynamicParams = false` is unsupported (documented in `node_modules/next/dist/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams.md`). On our first live test without `ensureStatic = "navigation"`, the first request to `/projects/does-not-exist` returned HTTP 200 (streaming shell) before caching the 404 for subsequent requests. Adding `export const ensureStatic = "navigation"` and returning a fallback title from `generateMetadata` fixed it so unknown slugs return HTTP 404 immediately on the first request with `<title>Project not found | Nik Malhotra</title>`.
- `next/font/google` fetches Archivo from `fonts.googleapis.com` during `npm run build`, which requires network access outside the default offline sandbox.

## Open questions / [Nik to fill] items
- **Quiet Layer (`src/content/projects.ts`):** `[Nik to fill]` optional sections left omitted for now: `problem`, `approach`, `architecture`, `decisions`, `whatBroke`, `results`, `links`, and `stack`.
- **Trading Command Center (`src/content/projects.ts`):** `[Nik to fill]` optional sections left omitted for now: `problem`, `approach`, `architecture`, `decisions`, `whatBroke`, `results`, `next`, `links`, and `stack`.

## Follow-up fixes

### Finding 1: Server HTML on `/projects/does-not-exist` (not changed; framework limit within allowed files)
- **Why this happens in Next.js 16.5.0:**
  1. `next.config.ts` (outside Brief 001's allowed files) enables `cacheComponents: true` and `partialPrefetching: true`. Under `cacheComponents: true`, `export const dynamicParams = false` is unsupported (`node_modules/next/dist/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams.md` and `guides/migrating-to-cache-components.md`), so unknown slugs cannot be rejected at routing time to serve the static `/_not-found` HTML. They always route into `src/app/projects/[slug]/page.tsx` and call `notFound()`.
  2. Keeping `export const ensureStatic = "navigation"` ensures the first request to an unlisted slug waits for prerendering (`route-segment-config/ensureStatic.md`, `guides/incremental-static-regeneration-cache-components.md`) so `notFound()` runs before streaming starts and preserves HTTP 404 (`file-conventions/loading.md#status-codes`). Removing it makes the first request return HTTP 200 while still caching the same empty shell.
  3. `not-found.tsx` is wired into the component tree through `HTTPAccessFallbackBoundary`, a React class Error Boundary (`getting-started/project-structure.md#component-hierarchy`, `node_modules/next/dist/client/components/http-access-fallback/error-boundary.js`). React's server HTML renderer does not run Error Boundaries (`getDerivedStateFromError`) during SSR or prerendering. When `notFound()` throws `NEXT_HTTP_ERROR_FALLBACK;404`, the HTML prerender aborts into Next.js's recovery path (`node_modules/next/dist/server/app-render/app-render.js:6087-6365`), which sets HTTP 404 and builds `getErrorRSCPayload(..., shouldRenderMetadataAndViewport = false)` (`app-render.js:1313, 6194`). That recovery shell is `<html id="__next_error__"><head>...<meta name="robots" content="noindex"/></head><body><script>...Flight...</script></body></html>` with header `x-next-prelude-metadata: 0`, so `"Project not found"`, `<title>`, `lang="en"`, and the viewport meta tag only appear once client JavaScript hydrates the inlined Flight stream.
- **How to resolve cleanly outside Brief 001's allowed files:**
  - Keep `cacheComponents: true` and add `src/proxy.ts` (as documented in `file-conventions/loading.md#status-codes` and `file-conventions/proxy.md`) to check `/projects/:slug` against known slugs and rewrite unknown slugs to a static 404 route (or `/_not-found` with a styled `src/app/not-found.tsx`); or
  - Disable `cacheComponents` in `next.config.ts`, export `dynamicParams = false` on `/projects/[slug]`, and style `src/app/not-found.tsx` so unknown slugs serve the static `/_not-found` HTML directly with HTTP 404.
- **Not hacked around:** No changes were made to `src/app/projects/[slug]/page.tsx` or `not-found.tsx`.

### Finding 2: Project link underline style (`src/app/globals.css`)
- Updated only the scoped project classes added in Brief 001 (`.page a.project-link`, `.page a.project-back-link`, `.page a.project-ext-link`, `.project-links`, and removed `.project-item .status`). No existing rules were modified.
- Removed the `border-bottom: none` and `text-decoration: underline` overrides so project links inherit `.page a`'s `border-bottom: 1px solid var(--muted)` and hover `border-color: var(--accent)`, with matching `:active` styling and `cursor: pointer`.
- Added an invisible `::after` touch area (`inset: -9px 0`) on `.project-back-link` and `.project-ext-link` (with `gap: 18px 24px` on `.project-links`) so standalone links keep a >= 44px touch target without detaching `border-bottom` from the text.

### Follow-up checks run and results
- `npx tsc --noEmit`: exit 0, no output.
- `npm run lint`: exit 0, no warnings.
- `npm run build`: exit 0, 9/9 static pages generated cleanly.
- `curl` against `next start`: `/` 200, `/projects` 200, `/projects/quiet-layer` 200, `/projects/trading-command-center` 200, `/projects/does-not-exist` 404 (`x-nextjs-cache: MISS`, `x-next-prelude-metadata: 0`, `<html id="__next_error__">` with inlined Flight payload).
- Headless Chrome at 390px: `/cv`, `/projects`, `/projects/quiet-layer`, `/projects/trading-command-center`, and `/projects/does-not-exist` all reported `overflow: false`, matching `borderBottom: "1px solid rgb(156, 150, 142)"` and `textDecorationLine: "none"`, `::after` height `45.8906px` on `.project-back-link`, zero console errors, and working navigation between `/projects`, `/projects/quiet-layer`, and `/projects/trading-command-center`.
