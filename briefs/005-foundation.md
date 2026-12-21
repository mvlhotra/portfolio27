# Brief 005: Foundation (shell, themes, Work, redirects, 404, test matrix)

**Owner:** neon (builder)
**Branch:** neon/005 (the orchestrator creates the worktree)
**Code reviewer:** astra. **Visual verdict:** opus (designer). **Merges:** Nik.

## Why this matters
Everything else in portfolio v1 sits on this: both themes with no flash, the new nav and footer, and the routes. It must land first and keep every check green, because Home, CV and Contact are then built in parallel on top of it.

## Read first
`AGENTS.md`, `docs/PORTFOLIO-SPEC.md` (sections 2 to 7 and **11**, which overrides anything older), `DESIGN.md`, the mockup `docs/mockups/index.html` and its screenshots, and the Next.js guides named in spec section 11 under `node_modules/next/dist/docs/`.

## What to build
1. **Tokens and shared styles** in `src/app/globals.css`: the dark and light token sets from `DESIGN.md` (dark by `prefers-color-scheme` and `[data-theme]`), type scale, spacing, focus ring, links, the two button styles, the shared reveal styles. Only shared rules here; page layouts come in later briefs. Remove the old rules this replaces.
2. **Theme:** the blocking inline head script and the sun/moon flip exactly as spec section 11 and `DESIGN.md` describe (system default, saved choice, no flash, `js` class, accessible label naming the destination theme). Component: `src/components/ThemeFlip.tsx`.
3. **Shell:** header with "Nik Malhotra" and nav Home, Work, CV, Contact (`aria-current` only on exact matches, so `/work/missing` marks nothing), theme flip in the header; footer with the GitHub and LinkedIn marks only (accessible labels, URLs from the spec). Remove every `mailto:` and every visible instance of Nik's address from the site, including the current CV and Contact placeholders.
4. **Reveal:** `src/components/Reveal.tsx`, the shared section reveal per `DESIGN.md` and spec section 11 (never hides anything that is on screen at load, fails open without JS, off under reduced motion, re-observes on route change).
5. **Work:** `src/app/work/page.tsx`, only "Coming soon, stay tuned." in the designed panel.
6. **Redirects and 404:** delete `src/app/projects/**` (keep `src/content/projects.ts`), add temporary redirects for `/projects` and `/projects/:path*` to `/work` in `next.config.ts`, and add `src/app/not-found.tsx` (server component, layout per `DESIGN.md`, status 404 with the heading and links in the server HTML).
7. **Home stays minimal:** in `src/app/page.tsx`, only replace the old "Currently building" link (it points at a deleted route) so nothing breaks. Brief 006 builds the real Home.
8. **Tests:** `playwright.config.ts` runs four projects (desktop 1440x900 and phone 390x844, each in light and dark). Update `tests/smoke.spec.ts` for the new nav and routes, and add `tests/theme.spec.ts` (system default, flip, saved choice survives reload, no flash: the first paint already has the right background) and `tests/routes.spec.ts` (`/projects` and `/projects/anything` answer 307 to `/work` without following; `/missing` answers 404 with the heading visible with JavaScript disabled). Tests that expect 4xx must not run under the no-console-errors hook. Add a privacy test: Nik's address appears in no HTML or client script on any route (read the address from an environment variable in the test, never hard-code it in the repo).

## Out of scope
Home hero and signature (006), CV and stack (007), Contact form and API (008), new dependencies, deployment.

## Allowed files
`src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx` (item 7 only), `src/app/not-found.tsx`, `src/app/work/**`, `src/app/projects/**` (delete), `src/app/cv/page.tsx` and `src/app/contact/page.tsx` (only to remove the address and `mailto:`), `src/components/**`, `next.config.ts`, `playwright.config.ts`, `tests/**`, `reports/005-neon.md`, `reports/screens/005/**`.

## Dependencies
None.

## Done when
- Both themes match `DESIGN.md` tokens; first paint is in the right theme; the flip works and is remembered.
- `/work`, the redirects and the 404 behave as above; nav marks only exact routes.
- Nik's address and `mailto:` appear nowhere on the site.
- Reduced motion disables all motion; with JavaScript off, every page shows its full content.
- Screenshots of Home, Work and 404 at 390, 768 and 1440 in both themes in `reports/screens/005/` for opus.

## Checks to run
- `npm run check` (all four Playwright projects).
- `npm run detect -- src/` and the rendered scan of every route in both themes, per spec section 11 (`--cdp` against `next start`).
- Report every result, verbatim, in `reports/005-neon.md`.
