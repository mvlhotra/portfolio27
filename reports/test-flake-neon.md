# Report test-flake: neon

**Branch:** `neon/test-flake`
**Status:** done

## What I built
- Replaced the wall-clock `waitForTimeout(85)` / `waitForTimeout(45)` sleeps in `"rapid selections animate smoothly after cancellation and clear inline height"` in `tests/cv.spec.ts` with deterministic Web Animations control via `document.getAnimations()`.
- Added a scoped `MutationObserver` on `.stack-groups` inside the test to pause each new `height` `CSSTransition` in the commit microtask as soon as `StackFilter` starts it, preventing slow machines or parallel workers from advancing the 260 ms transition past completion (or past `midFirst.height` before the second click fires).
- Preserved and tightened what the test proves at both 1440 and 390 wide:
  1. First click (`Languages` to `AI and automation`) creates a `height` `CSSTransition` on `.stack-groups` with `.sizing` and inline height set; scrubbing `currentTime = 85` places the height strictly between `startHeight` and the AI target height.
  2. Second click (`AI and automation` to `Currently learning`) while the first transition is paused cancels the first transition (`playState === "idle"`) and starts a new `height` transition. After flushing two animation frames so queued cancellation work settles, the second transition remains active, starts at `midFirst.height` (never snapping), and at `currentTime = 45` animates smoothly downward (`> targetHeight + 4` and `< midFirst.height - 1`).
  3. Resuming the second transition (`play()`) completes normally and clears inline `height` and `.sizing` with `heightDiff === 0`.
- Left the Codex cutout pixel floor (`>= 32`, commit `3593b61`) untouched as requested. No app code was modified.

## Files changed
- `tests/cv.spec.ts`
- `reports/test-flake-neon.md`

## Checks run and results

### `npx playwright test tests/cv.spec.ts --repeat-each=5`
```text
Running 220 tests using 5 workers
  220 passed (38.6s)
```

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
✓ Compiled successfully in 168ms
✓ Finished TypeScript in 853ms
✓ Collecting page data using 9 workers in 304ms
✓ Generating static pages using 9 workers (14/14) in 229ms
✓ Finalizing page optimization in 12ms

> portfolio@0.1.0 test:e2e
> playwright test

Running 284 tests using 5 workers
  284 passed (24.7s)
```

## Decisions and trade-offs
- Pausing the newly created `CSSTransition` in a `MutationObserver` microtask on `.stack-groups` keeps real Playwright `.click()` calls intact while removing the IPC race between clicking and calling `document.getAnimations()` in a subsequent `page.evaluate`.
- Left the Codex cutout pixel floor at `>= 32` since it already handles Linux CI anti-aliasing cleanly while still proving the SVG mask punches through the filled tile.

## What broke or surprised me
- The original local failure (`midSecond.height 136.98 vs expected < 121.61`) had two wall-clock causes: a slow run could finish a 260 ms transition before sampling, and even when it did not finish, the first growing transition kept advancing during the Playwright IPC roundtrip between sampling `midFirst` and dispatching the second click. Holding the first transition paused at `currentTime = 85` eliminates both races.

## Open questions / [Nik to fill] items
- None.
