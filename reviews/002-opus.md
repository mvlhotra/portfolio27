# Review 002: astra/002 (quality gates)

**Reviewer:** opus
**Branch reviewed:** `astra/002` at `8a9399a`, compared with `git diff main...astra/002`
**Report reviewed:** `reports/002-astra.md`

## Summary
The branch does what brief 002 asks. `npm run check` passes on my run, and when I break the site on purpose the tests fail, so they catch real problems. Files and dependencies are within the brief. The one thing I'd change before relying on CI is that the workflow doesn't install Chromium's system libraries (finding 1). It can't be confirmed until the repo is on GitHub.

## Findings (most severe first)

### 1. Medium (unverified risk): CI installs Chromium without its system libraries
- **Where:** `.github/workflows/checks.yml:22` (`npx playwright install chromium`)
- **What:** Playwright's docs recommend `npx playwright install --with-deps chromium` on CI, so the Linux libraries Chromium needs get installed too. Without `--with-deps`, the job depends on `ubuntu-latest` already having them. If it doesn't, the first PR fails with a "host system is missing dependencies" error. `--with-deps chromium` still installs only Chromium, so it fits the brief.
- **Status:** Not verified. Workflows can't run until the repo is on GitHub, which the brief expects.

### 2. Low: the shared Playwright config has a branch for the Codex sandbox
- **Where:** `playwright.config.ts:5`, `:19-20`
- **What:** When `CODEX_SANDBOX=seatbelt`, Chromium runs as a single process and reuses one browser context. Otherwise it uses defaults. I confirmed `reuseContext` is a typed Playwright option, and tsc passes. This is harmless for Nik, CI and the other engineers. Still, it ties shared config to one agent's sandbox, and with reused contexts the tests aren't fully isolated inside Codex. Keep it or remove it: Nik's call.

### 3. Low: Node version differs between CI and local runs
- **Where:** `.github/workflows/checks.yml:19` (`node-version: 24`). Astra's local run and mine used Node v26.5.0. `package.json` has no `engines` field.
- **What:** No failure seen. It's only a gap between what was tested locally and what CI will run.

### 4. Nits
- `.github/workflows/checks.yml:16-17`: `actions/checkout@v6` and `actions/setup-node@v6` are pinned to major tags, not commit SHAs. `permissions: contents: read` is set, which is good.
- `package.json:10`: `pretypecheck` runs `next typegen` before `tsc`. The brief doesn't ask for it, but it's a script (allowed) and Astra explains why: a fresh checkout needs the generated route types. Fine.
- `tests/smoke.spec.ts:55-57`: the 404 test checks only the status code, which is all the brief asks for. It skips the console-error check, with a stated reason: Chromium logs the 404 resource load as an error.
- `README.md:20`: `npm run test:e2e` runs against the last build, and the README says so. On a fresh checkout it needs a build first.

## Scope check
- **Files changed:** `package.json` (scripts and one dev dependency), `package-lock.json`, `playwright.config.ts`, `tests/smoke.spec.ts`, `.github/workflows/checks.yml`, `.gitignore` (only `/test-results/` and `/playwright-report/`), `README.md` (only a new "Checks" section), `reports/002-astra.md`. All allowed. Nothing in `src/`.
- **Dependencies:** compared with the untracked `package-lock.json` on main, the committed lockfile adds exactly three packages: `@playwright/test`, `playwright` and `playwright-core`, all at 1.66.1. Every other package keeps its version.
- **Brief coverage:**
  - Scripts `typecheck`, `test:e2e` and `check` (typecheck, then lint, build, e2e): present.
  - Tests run against `next start` on a production build, in Chromium at 1440x900 and 390x844: present.
  - `/`, `/projects`, `/cv`, `/contact` return 200 and show an `h1`: covered.
  - Every nav link clicked, destination checked, exactly one `aria-current="page"` link with the right label and href: covered.
  - No horizontal scroll at phone size: covered (also at desktop).
  - Unknown route returns 404: covered.
  - No console errors or page errors on the four pages: covered in `afterEach`.
  - Workflow runs `npm ci` and `npm run check` on every pull request and on push to `main`: present.
  - README "Checks" section: present.
- **Project detail pages:** not tested, as the brief says.
- **Em dashes:** none in the diff (searched for U+2014 and U+2013). The README uses "×" in sizes, which is fine.

## Checks run and results
Run in `../portfolio-astra-002` without editing anything. Build and test output went to git-ignored folders, and `git status` was clean before and after.

`npm run check` (Node v26.5.0): **exit 0.**
- `pretypecheck` (`next typegen`), `typecheck` and `lint` passed with no errors.
- `build` produced 6/6 static pages (`/`, `/_not-found`, `/contact`, `/cv`, `/projects`).
- `test:e2e`: **12 passed (2.1s).** That's 4 page tests, 1 nav test and 1 404 test, each at desktop and phone.

I had no Chromium permission problems. Astra's single-process workaround is off outside Codex, and the browser launched normally.

Extra checks I ran in a scratch folder in `/tmp` (deleted afterwards; no git refs or worktrees touched):
- **`npm ci` from the committed lockfile, with neon/001 merged in** (via `git merge-tree`; no conflicts): `npm ci` exit 0, 340 packages added. It printed peer-dependency warnings from `eslint-config-next`; Astra reports these too, and they come from the existing ESLint setup. `npm run check` then passed: 9/9 static pages and **12/12 tests**. So brief 002's gates still pass after brief 001 lands.
- **Do the tests catch problems?** I made two deliberate breakages in the scratch copy:
  - Removed `aria-current` from the nav: 10 failed, 2 passed (only the two 404 tests passed, as expected).
  - With `aria-current` restored, added `.page h1 { min-width: 520px; }`: the phone tests for `/projects`, `/cv` and `/contact` failed with "Expected: <= 0, Received: 146". The desktop tests and `/` passed, which is correct because `/` doesn't use `.page`. Result: 3 failed, 9 passed.

## Before merging, Nik should
1. Consider changing `.github/workflows/checks.yml:22` to `npx playwright install --with-deps chromium` before the repo goes on GitHub, or watch the first CI run closely (finding 1).
2. Decide whether to keep the `CODEX_SANDBOX` branch in `playwright.config.ts` (finding 2).
3. Note that this branch commits `package-lock.json`. Every worktree, this one included, currently has it as an untracked file. Once merged, other branches will see it as tracked, and their untracked copies may need deleting before they rebase or merge.
4. After merging both branches, run `npm run check` on main once. My scratch run of the combined tree passed, but main itself hasn't been tested.

## Re-review: follow-up at `1cfc674`
**Compared:** `git diff 8a9399a..astra/002` (one commit, `1cfc674`)

### What changed
- `.github/workflows/checks.yml:22` now runs `npx playwright install --with-deps chromium`. That is the only code change, and it is exactly what finding 1 asked for. Still Chromium only, step order unchanged (`npm ci`, install, `npm run check`).
- `reports/002-astra.md` gains a "Follow-up fix" section. It says Astra's own `npm run check` exited 1 because the test server could not listen in the Codex sandbox (`listen EPERM ... 127.0.0.1:3102`), so no tests ran on their side. That is reported honestly.

### Findings (most severe first)
1. **Low (unverified until GitHub):** finding 1 is fixed in the file, but the workflow has still never run. The first CI run on GitHub is the real test.
2. Findings 2 (`CODEX_SANDBOX` branch in `playwright.config.ts`) and 3 (Node 24 in CI vs 26 locally) are unchanged. They were Nik's calls and were not part of this follow-up.

No new problems found.

### Checks run and results
Run in `../portfolio-astra-002` at `1cfc674` without editing anything; `git status` was clean before and after.

| Command | Result |
|---|---|
| `npm run check` (Node v26.5.0) | **exit 0.** typecheck and lint passed, build produced `/`, `/_not-found`, `/contact`, `/cv`, `/projects`, then **12 passed (2.1s)** in Playwright. The local server started without any permission problem here. |

### Verdict
Ready to merge: the follow-up does exactly what was asked and the full check passes locally.
