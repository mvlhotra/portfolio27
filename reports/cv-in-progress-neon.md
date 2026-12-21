# Report cv-in-progress: neon

**Branch:** `neon/cv-in-progress`
**Status:** done

## What I built
- Added `CV_IN_PROGRESS` in `src/content/cv.ts` with the two exact items:
  1. `Claude Forward Deployed Engineering learning path, Anthropic Partner Network`
  2. `CCDV-F certification`
- Added the `In progress` section (`<section className="cv-section rv" aria-labelledby="in-progress">`) in `src/app/cv/page.tsx` directly below the summary and above `Stack`.
- Styled `.in-progress-list` in `src/app/cv/cv.css` using only existing CV patterns and tokens (`padding-left: 1.1em`, `max-width: 64ch`, `var(--space-2)` item spacing, `var(--muted)` list markers). Did not touch `src/app/globals.css`.
- Updated `tests/cv.spec.ts` to assert exact block order (`summary`, `In progress`, `Stack`, `Experience`, `Education`), both exact `In progress` lines, and content audit coverage on `.in-progress-list li`. Also adjusted two existing stack tests whose viewport geometry assumed `Stack` stayed above the fold (`scrollIntoViewIfNeeded()` before mouse press at 1440x900; layout `offsetTop + offsetHeight` instead of transform-affected `getBoundingClientRect().bottom` on the delayed-hydration phone check).

## Files changed
- `src/content/cv.ts`
- `src/app/cv/page.tsx`
- `src/app/cv/cv.css`
- `tests/cv.spec.ts`
- `reports/screens/cv-in-progress/cv-dark-390.png`
- `reports/screens/cv-in-progress/cv-dark-1440.png`
- `reports/screens/cv-in-progress/cv-light-390.png`
- `reports/screens/cv-in-progress/cv-light-1440.png`
- `reports/cv-in-progress-neon.md`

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
✓ Compiled successfully in 173ms
✓ Finished TypeScript in 1125ms
✓ Generating static pages using 9 workers (14/14) in 250ms

> portfolio@0.1.0 test:e2e
> playwright test

Running 284 tests using 5 workers
  284 passed (24.8s)
```

### `npm run detect -- src/`
```text
> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect src/

33 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```
Exit code: `0` (0 findings).

### Rendered `npm run detect` on `/cv` against `next start` (both themes)
```text
[direct] http://127.0.0.1:3117/cv (exit=0): (clean, no output)
[dark] /cv (bg=rgb(14, 14, 18), exit=0): (clean, no output)
[light] /cv (bg=rgb(246, 247, 249), exit=0): (clean, no output)
```

### Screenshots (`reports/screens/cv-in-progress/`)
```text
saved cv-dark-1440.png (overflow=0px)
saved cv-dark-390.png (overflow=0px)
saved cv-light-1440.png (overflow=0px)
saved cv-light-390.png (overflow=0px)
```

## Decisions and trade-offs
- Rendered `In progress` as a simple bulleted list aligned with the reading column (`max-width: 64ch`, matching `.summary` and `.entry ul`) rather than two-column Education rows, since the items have no dates or org metadata to occupy the left column on desktop.

## What broke or surprised me
- Pushing `Stack` below the fold shifted two existing tests in `tests/cv.spec.ts`: the reduced-motion mouse-press test needed `scrollIntoViewIfNeeded()` before reading `boundingBox()`, and the delayed-hydration phone test saw `Reveal`'s offscreen `translateY(12px)` transform via `getBoundingClientRect().bottom`. Measuring `stack.offsetTop + stack.offsetHeight` preserves the layout-shift assertion without coupling to `Reveal`'s offscreen transform.

## Open questions / [Nik to fill] items
- Ready for designer verdict on `reports/screens/cv-in-progress/` and code review.
