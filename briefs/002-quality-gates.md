# Brief 002: Quality gates

**Owner:** astra
**Branch:** astra/002 (create with `scripts/start-task.sh astra 002`)
**Reviewer:** opus

## Why this matters
Three engineers will be changing this site in parallel. Nothing should reach `main` unless it type-checks, lints, builds and still works in a real browser on desktop and phone. These checks are also what lets the owner trust the team's work without reading every line.

## What to build
1. npm scripts: `typecheck` (`tsc --noEmit`), `test:e2e` (Playwright), and `check` (runs typecheck, lint, build, then e2e).
2. Playwright smoke tests against the production build (`next build` + `next start`), run in Chromium at desktop (1440x900) and phone (390x844) sizes:
   - `/`, `/projects`, `/cv`, `/contact` each load with status 200 and show an `h1`.
   - Each top-nav link goes to the right page, and the current page is marked with `aria-current="page"`.
   - No horizontal scroll on any of those pages at phone size.
   - An unknown route returns 404.
   - No console errors on any of those pages.
3. A GitHub Actions workflow that runs `npm ci` and `npm run check` on every pull request and push to `main`. It won't run until the repo is on GitHub; that's expected.
4. A short "Checks" section in `README.md` explaining how to run them.

## Out of scope
Anything in `src/`. Unit tests. Visual or screenshot comparisons. Deployment.

## Allowed files
- `package.json`, `package-lock.json` (scripts and dev dependencies only)
- `playwright.config.ts`, `tests/**`
- `.github/workflows/**`
- `.gitignore` (Playwright output folders only)
- `README.md` (the Checks section only)
- `reports/002-astra.md`

## Dependencies
`@playwright/test` as a dev dependency. Install only the Chromium browser. Nothing else.

## Done when
- `npm run check` passes locally from a clean worktree, and the report includes its actual output.
- Tests are written against routes that exist today. Brief 001 is building project detail pages in parallel; do not test those.

## Checks to run
- `npm run check`
