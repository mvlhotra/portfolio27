# Review 001: neon/001 (project pages)

**Reviewer:** opus
**Branch reviewed:** `neon/001` at `78e6c00`, compared with `git diff main...neon/001`
**Report reviewed:** `reports/001-neon.md`

## Summary
The branch does what brief 001 asks. It stays inside the allowed files, adds no dependencies, and uses only the facts in the brief. All three brief checks pass on my run. One real issue: the 404 page for an unknown project slug has no server-rendered HTML, so it only appears once JavaScript runs (finding 1). The rest are small.

## Findings (most severe first)

### 1. Medium: the unknown-slug 404 page is blank without JavaScript
- **Where:** `src/app/projects/[slug]/page.tsx:29` (`ensureStatic = "navigation"`) and `:60` (`notFound()`), rendering `src/app/projects/[slug]/not-found.tsx`.
- **What:** `/projects/does-not-exist` correctly returns HTTP 404, but the response is a `<html id="__next_error__">` shell with an empty `<body>`. The "Project not found" content, the `<title>`, `lang="en"` and the viewport meta tag exist only in the React flight data and are rendered by client JavaScript.
- **Evidence:** In Chromium with JavaScript on, the page renders fine at 390px and 1440px (title "Project not found | Nik Malhotra", h1 present, no overflow). With JavaScript off, the same URL gives an empty title, no h1, no `lang`, no viewport meta and a transparent body background.
- **Cause:** This looks like how Next 16.5 with `cacheComponents: true` handles `notFound()` in a dynamic segment, not a coding slip. In a scratch copy I removed the `ensureStatic` line: the first request then returned **200** (as Neon's report says) and the second returned 404 with the same empty shell. So `ensureStatic` fixes the status code, and the empty HTML happens either way.
- **Impact:** Low for real visitors, since almost all browsers run JavaScript. It matters for no-JS clients and for any check that reads raw HTML. The brief's "`/projects/does-not-exist` shows the 404 page" is met in a normal browser.

### 2. Low: project links use a different underline style from the rest of the site
- **Where:** `src/app/globals.css:228-258` (`.page a.project-link`, `.project-back-link`, `.project-ext-link`).
- **What:** Existing `.page a` links (CV, Contact) use `border-bottom`. These new rules switch project links to `text-decoration: underline`. Neon's reason is that wrapped titles underline more cleanly at 390px, which is fair, but now the site has two link styles. The brief puts "new visual styles beyond what the project pages need" out of scope. This is a judgement call for Nik, not a bug. No existing rule was edited; the new rules only add selectors.

### 3. Low: Trading Command Center summary is in first person
- **Where:** `src/content/projects.ts:40`
- **What:** The brief says "a personal trading app Nik built and uses every day, now being made production ready". The branch says "A personal trading app I built and use every day, which I am now making production ready." The facts match and the first-person voice matches the home, CV and Contact pages. Mentioned only because it differs from the brief's wording.

### 4. Nits
- `src/app/projects/[slug]/page.tsx:97` and `:112`: React keys are `link.url` and the stack item text. Two links with the same URL, or a repeated stack entry, would give duplicate keys. There is no data like that today.
- `src/app/projects/page.tsx:12`: the "No projects listed yet." empty state can't currently show (there are two projects). It's harmless and meets the antislop empty-state rule.
- Not from this branch: `src/components/SiteNav.tsx:25` uses `pathname.startsWith(href)`, so on `/projects/<slug>` the "Projects" nav link gets `aria-current="page"`, even though the detail page is not the Projects page. Brief 001 says not to touch the nav, so this is for a later brief if Nik cares.

## Scope and content check
- **Files changed:** `src/content/projects.ts` (new), `src/app/projects/page.tsx`, `src/app/projects/[slug]/page.tsx` (new), `src/app/projects/[slug]/not-found.tsx` (new), `src/app/page.tsx` (only the "Currently building" link), `src/app/globals.css` (appended only), `reports/001-neon.md`. All are on the allowed list. No `package.json` change.
- **`Project` type:** has the required fields and every optional section the brief lists. `status` is limited to `"In progress" | "Shipped"`.
- **Seed content:** Quiet Layer's summary and `next` match the brief's facts. Trading Command Center has only its summary. No other sections, numbers, links or stack entries were added. I found nothing invented.
- **Detail page:** sections render in the brief's order (problem, approach, architecture, decisions, what broke, results, next, links, stack), each with an `h2`, and only when non-empty. Quiet Layer shows only "Next". Trading Command Center shows no section headings.
- **Home link:** points to `/projects/quiet-layer` with the exact text "Quiet Layer, a K-beauty store with an AI support agent".
- **Em dashes:** none in the diff (searched for U+2014 and U+2013).
- **Code comments:** none added.
- **DESIGN.md:** no cards, shadows, radius, gradients or new colours. Accent appears only on link hover and the existing focus outline. Dividers are 1px off-white at 14% opacity.

## Checks run and results
All run in `../portfolio-neon-001` without editing tracked files. `npm run build` wrote only to the git-ignored `.next/`. `git status` afterwards showed only `?? package-lock.json`, which was already there.

| Command | Result |
|---|---|
| `npx tsc --noEmit` | exit 0, no output |
| `npm run lint` | exit 0, no warnings |
| `npm run build` | exit 0. 9/9 static pages. Routes: `/`, `/_not-found`, `/contact`, `/cv`, `/projects`, `/projects/[slug]` (partial prerender) with `/projects/quiet-layer` and `/projects/trading-command-center` static |

Extra checks I ran:
- **HTTP status** (`next start` on the neon build, curl): `/` 200, `/projects` 200, `/projects/quiet-layer` 200, `/projects/trading-command-center` 200, `/projects/does-not-exist` 404 on the first request and on a repeat, `/nope` 404.
- **Chromium (Playwright 1.66.1)** on `/projects`, both detail pages and the unknown slug, at 390px and 1440px: `scrollWidth - clientWidth` = 0 on all of them. Titles were set per project. No console errors on real pages; the 404 page logged only the expected "Failed to load resource: 404". With JavaScript off, the three real pages render fully and the 404 page is blank (finding 1).
- **Keyboard focus:** tabbing on `/projects` at 390px reaches both project links. Each shows a 2px solid `#FF6A1A` outline and is 44px tall.
- **Together with astra/002:** I wrote the result of `git merge-tree --write-tree neon/001 astra/002` (no conflicts) into a scratch folder in `/tmp`, ran `npm ci` there, then `npm run check`. It passed: typecheck, lint, build and 12/12 Playwright tests. That folder is deleted. No git refs or worktrees were touched.

## Before merging, Nik should
1. Decide whether a 404 page that needs JavaScript is acceptable (finding 1). If not, it needs a follow-up brief; I'd guess this is framework behaviour that will be hard to change.
2. Choose between the underline style on project links and the `border-bottom` style used elsewhere (finding 2).
3. Confirm the first-person Trading Command Center summary (finding 3).
4. Fill the `[Nik to fill]` sections Neon lists in the report (problem, approach, results and so on) when there is real content. Until then the detail pages are short on purpose.

## Re-review: follow-up at `5481102`
**Compared:** `git diff 78e6c00..neon/001` (commits `1f86bb8`, `5481102`)

### What changed
- `src/app/globals.css`: project links (`.project-link`, `.project-back-link`, `.project-ext-link`) drop the `text-decoration` underline and now inherit `.page a`'s `border-bottom: 1px solid var(--muted)` and hover colour. `.project-back-link` and `.project-ext-link` get an invisible `::after` (`inset: -9px 0`) to keep a 44px touch area. `.project-links` row gap goes from 8px to 18px. The `.project-link` padding and `inline-block`, and the `.project-item .status { margin-top: 0 }` rule, are removed.
- `reports/001-neon.md`: a "Follow-up fixes" section explaining finding 1 and listing the CSS change. No change to `page.tsx` or `not-found.tsx`.

### Findings (most severe first)

#### 1. Low: the project titles on `/projects` lost their 44px tap target
- **Where:** `src/app/globals.css:224-234`. The `::after` hit area was added only to `.project-back-link` and `.project-ext-link`. `.project-link` lost its `padding: 7px 0; display: inline-block` and got nothing in its place.
- **Evidence:** in Chromium at 390px and 1440px, each `.project-link` is now 27px tall with no `::after`. At `78e6c00` it was 45px (I reproduced that by re-adding the old two rules on the current build). The back link's `::after` measures 45.9px, as Neon's report says.
- **Why it matters:** the antislop mobile rule asks for 44 x 44px touch areas, and these are the main links on the page. Neon's report covers the touch area for the other two link types but doesn't mention this one. Note that the site's existing plain `.page a` links (CV, Contact) are also about 21px, so this is in line with the rest of the site, not worse than it.

#### 2. Info: removing `.project-item .status { margin-top: 0 }` is correct, and the layout change is small
- That rule only offset the old 7px padding under `.project-link`. With the padding gone, keeping it would put the status line 0px under the title text. Removing it restores the site's default `.status` margin (`4px 0 12px`).
- **Measured change on `/projects`:** the gap from the title text to the status line goes from about 7.5px to 4px, and each project item is about 11px shorter (390px: 219.7 to 208.7 and 188.9 to 177.9; 1440px: 163.9 to 152.9 and 169.0 to 158.0). No overflow at either width. It was not asked for but follows from the asked-for change, and Neon lists it in the report.

#### 3. Info: the 404 explanation holds up
I checked Neon's claims against `node_modules/next/dist/docs/` and the cited source in `../portfolio-neon-001`:
- `route-segment-config/dynamicParams.md` ("With Cache Components") and `guides/migrating-to-cache-components.md` both say `dynamicParams` is not available with `cacheComponents`, and unlisted paths are handled at request time with `notFound()`. `next.config.ts` sets `cacheComponents: true`, and that file is outside brief 001's allowed list.
- `file-conventions/loading.md#status-codes` says a 404 needs the check to run before streaming starts and names Proxy as the way to do it ("you can check the slug in Proxy, then rewrite it to a not-found route or return a 404 response"). Proxy means a new `src/proxy.ts`, also outside the allowed list.
- The source references are accurate: `getErrorRSCPayload(..., shouldRenderMetadataAndViewport)` is at `app-render.js:1275`, the empty `<html id="__next_error__">` shell is built at `:1313-1314`, and the recovery path calls it with `false` near `:6194`. That matches what I saw in review 1: a 404 status with an empty body until JavaScript runs.
- One step is Neon's inference, not documented: "React's server HTML renderer does not run Error Boundaries" is true of React, but the docs don't say this is why the not-found UI is missing from the HTML. The conclusion doesn't depend on it, because the docs alone show the clean fix needs `next.config.ts` or `src/proxy.ts`.
- So: it can't be fixed properly inside brief 001's files. Both of Neon's proposed fixes match the docs. This needs a small follow-up brief if Nik wants server-rendered 404 HTML.

#### 4. Resolved
- Review 1 finding 2 (two link styles): fixed. All project links now compute to `border-bottom: 1px solid` with `text-decoration-line: none`, the same as the CV page link.

### Checks run and results
Run in `../portfolio-neon-001` at `5481102` without editing tracked files. `git status` afterwards showed only the pre-existing `?? package-lock.json`.

| Command | Result |
|---|---|
| `npx tsc --noEmit` | exit 0, no output |
| `npm run lint` | exit 0, no warnings |
| `npm run build` | exit 0. 9/9 static pages. `/projects/quiet-layer` and `/projects/trading-command-center` static, `/projects/[slug]` partial prerender |

Extra checks: `next start` on that build, then curl: `/`, `/projects`, both project pages 200; `/projects/does-not-exist` 404. Chromium (Playwright 1.66.1 from the astra worktree) at 390px and 1440px on `/projects`, both detail pages and `/cv`: horizontal overflow 0 everywhere, no console errors. I stopped the server afterwards.

### Verdict
Mergeable. Finding 1 is a small regression Nik can accept or send back as a one-rule fix. The JavaScript-only 404 needs its own brief.
