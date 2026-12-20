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
