# Report 002: astra

**Branch:** `astra/002`
**Status:** done

## What I built

`npm run check` runs TypeScript, ESLint, a production build and Playwright in order. GitHub Actions runs the same command on every pull request and every push to `main`.

Chromium visits `/`, `/projects`, `/cv` and `/contact` at 1440×900 and 390×844. Each page must return 200, show an h1 and fit the viewport once fonts load. The tests click every main navigation link, verify the destination and check that only the matching link has `aria-current="page"`. Console errors and uncaught exceptions fail these tests. A separate test expects a 404 for an unknown route.

## Files changed

- `package.json` and `package-lock.json` add the scripts and pin the dependency tree, including Playwright Test 1.66.1.
- `playwright.config.ts` and `tests/smoke.spec.ts` configure Chromium and exercise the production site.
- `.gitignore` excludes Playwright results and reports.
- `.github/workflows/checks.yml` runs the checks on Ubuntu with Node 24.
- `README.md` adds the Checks section.
- `reports/002-astra.md` records this run.

## Checks run and results

I ran `npm run check` from a clean worktree at `d965f27` with Node 26.5.0 and npm 11.17.0. It exited with code 0.

```text
$ npm run check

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
✓ Running next.config.ts took 29ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 222ms
  Running TypeScript ...
  Finished TypeScript in 1129ms ...
  Collecting page data using 7 workers ...
  Generating static pages using 7 workers (0/6) ...
  Generating static pages using 7 workers (1/6)
  Generating static pages using 7 workers (2/6)
  Generating static pages using 7 workers (4/6)
✓ Generating static pages using 7 workers (6/6) in 166ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /contact
├ ○ /cv
└ ○ /projects


○  (Static)  prerendered as static content


> portfolio@0.1.0 test:e2e
> playwright test

[WebServer] (node:48996) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 12 tests using 2 workers

(node:48999) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:49000) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   1 [desktop] › tests/smoke.spec.ts:32:5 › Portfolio pages › / loads and fits the viewport (254ms)
  ✓   2 [phone] › tests/smoke.spec.ts:32:5 › Portfolio pages › / loads and fits the viewport (254ms)
  ✓   4 [phone] › tests/smoke.spec.ts:32:5 › Portfolio pages › /projects loads and fits the viewport (95ms)
  ✓   3 [desktop] › tests/smoke.spec.ts:32:5 › Portfolio pages › /projects loads and fits the viewport (96ms)
  ✓   6 [desktop] › tests/smoke.spec.ts:32:5 › Portfolio pages › /cv loads and fits the viewport (61ms)
  ✓   5 [phone] › tests/smoke.spec.ts:32:5 › Portfolio pages › /cv loads and fits the viewport (63ms)
  ✓   8 [phone] › tests/smoke.spec.ts:32:5 › Portfolio pages › /contact loads and fits the viewport (67ms)
  ✓   7 [desktop] › tests/smoke.spec.ts:32:5 › Portfolio pages › /contact loads and fits the viewport (68ms)
  ✓   9 [phone] › tests/smoke.spec.ts:46:3 › Portfolio pages › Main navigation follows each link and updates the current page (456ms)
  ✓  10 [desktop] › tests/smoke.spec.ts:46:3 › Portfolio pages › Main navigation follows each link and updates the current page (456ms)
  ✓  11 [phone] › tests/smoke.spec.ts:55:1 › An unknown route returns 404 (60ms)
  ✓  12 [desktop] › tests/smoke.spec.ts:55:1 › An unknown route returns 404 (59ms)

  12 passed (2.0s)
```

I also checked the lockfile without reinstalling the existing dependencies.

```text
$ npm ci --dry-run --no-audit --no-fund --loglevel=error

up to date in 327ms
```

I parsed the workflow locally and confirmed both triggers and the order of the steps. GitHub Actions has yet to run.

## Decisions and trade-offs

- `pretypecheck` runs `next typegen` so a fresh checkout has the layout's generated `LayoutProps` before `tsc --noEmit` runs.
- Playwright starts its own production server on 127.0.0.1:3102 and refuses to reuse an existing server. This avoids testing another worktree by mistake.
- The overflow check runs at both widths. The 404 test runs separately because Chromium can log a failed request for the expected 404.

## What broke or surprised me

The first run passed type-checking, lint and build, then all 12 tests failed at browser launch. The macOS sandbox denied Chromium's Mach port registration. Only when `CODEX_SANDBOX=seatbelt`, Playwright runs Chromium in one process and reuses the browser context because closing the first context otherwise terminates that process. CI and ordinary local runs keep separate contexts and Chromium's default process model.

npm warned about existing ESLint peer dependency ranges. I left those dependencies unchanged. The color warnings in the successful run came from Node processes. Neither browser viewport logged a console error on the four routes.

## Open questions / [Nik to fill] items

None.

## Documentation review

- R-02 and R-05 PASS. The Checks heading matches the README and the instructions use plain sentences without em dashes.
- R-15 and R-16 PASS. Each instruction names the command and what it runs.
- R-17, R-18, R-36 and R-38 PASS. The sizes match the Playwright projects and the transcript supports the local results. I make no claim of a hosted CI pass.
- R-35 and C-5 PASS. The full command exited successfully and the output above includes the warnings.
- Copywriting checklist PASS. The README gives setup and rerun instructions in the same direct tone as the local run section.
- Untouched blocks outside the documentation edit are N/A.

## Follow-up fix

CI now runs `npx playwright install --with-deps chromium` to install Chromium and its system libraries. I verified the command and step order in the workflow YAML. GitHub Actions has yet to run.

`npm run check` exited with code 1. TypeScript, lint and the production build passed. The test server failed to start with `listen EPERM: operation not permitted 127.0.0.1:3102`, so no Playwright tests ran.
