# Brief 005 code review

Reviewed `git diff main...neon/005` at `0a73563` against brief 005, the portfolio spec through section 7 and section 11, and DESIGN.md. Checks ran in the target worktree. No implementation changes.

**Hold the merge until the privacy check covers the address and all bundles, the full check passes, and focused controls appear immediately.**

## Findings by severity

### High

1. **The privacy test passes without checking the address.** `tests/privacy.spec.ts:5-25,38-52,67-69`. Both environment variables were absent in the default run. All four privacy cases passed with only the `mailto:` check active. I exercised the assertion helper with a synthetic marker in the body. It accepted the marker with no variable and rejected it when configured. A plain address leak would pass the default check. Even with the variable set, replaying the five visits with `networkidle` read only 6 of 8 emitted JS chunks. The listener also marks URLs seen before reading them, swallows read failures and only requires one successful read. Require a nonblank address for the privacy gate, scan every emitted client JS file, and fail on unreadable payloads. Assert a boolean so a failed comparison cannot print the address or response body. The current build passed an independent scan below.

2. **The required combined check fails in the review environment.** `tests/routes.spec.ts:43-49`, `tests/smoke.spec.ts:111-118`, `playwright.config.ts:5,19-20`. Each project failed at the first JS-disabled case in both files, before navigation. The new suites switch context settings inside workers that use the existing single-process Chromium and context reuse settings under Seatbelt. The same cases passed when run separately. A single-project routes rerun reproduced the setup timeout. Isolate the JS-disabled suites in fresh workers or browsers in this configuration and verify the unfiltered command. The evidence points to test setup, with no observed 404 or Home rendering failure.

### Medium

3. **Keyboard focus can land on invisible content.** `src/components/Reveal.tsx:39-51`, `src/app/globals.css:616-627`. Focus adds the same `.in` class as scrolling, so the parent and its focus outline fade in over 500 ms. At 1024x300 I appended a button to the hidden Work panel in the browser only and focused it. The button was active at parent opacity `0`, still only `0.355366` after 120 ms. Work has no such control today. Home actions, stack buttons and form fields will use this behavior. Skip the transition on focus, including during an existing fade, and assert immediate opacity 1 and no transform as required by DESIGN.md line 352.

4. **No test exercises a normal offscreen reveal.** `tests/smoke.spec.ts:56-62,84-107,125-137`. Removing the observer would leave the panel visible and satisfy these assertions. Both standard viewports start with the panel on screen. Use a short viewport to verify the boundary, scroll, focus, live reduced motion, observer failure and client navigation. Wait for initialization before checking the reduced-motion state. The current code passed the geometry and fallback probes below.

5. **Page layouts remain in the shared stylesheet.** `src/app/globals.css:629-717`. Brief 005 item 1 and spec section 11 reserve this file for shared styles. For example, `.home .intro` sets a 32px top margin where the phone design calls for 28px, and `.page p` adds 24px to every paragraph. Both outrank single-class page styles if those wrappers are reused. Briefs 006, 007 and 008 all forbid editing this file. Remove the temporary layouts in 005 and let the placeholders inherit shared defaults. If the wrappers must survive until replacement, document a separate cleanup owner and keep the new pages off these selectors.

### Low

6. **The first-paint test samples too late to exclude a flash.** `tests/theme.spec.ts:127-152`. Blocking Next chunks is useful, but a late inline script could correct a wrong frame before `DOMContentLoaded`. The initial click also lacks the hydration wait used at line 84. Seed the saved value before navigation and capture the first frame with a body while delaying hydration. I found no flash with the current head script.

7. **Without JS the theme button remains an inert tab stop.** `src/components/ThemeFlip.tsx:96-109`, `src/app/globals.css:465-468`. All six tested paths exposed an enabled, focusable “Switch theme” button with no working handler. Content and the system theme still work. Consider hiding the control without `html.js` while preserving header spacing.

8. **Reveal leaves its root class behind.** `src/components/Reveal.tsx:70-72,108-116`. After Work to CV, then switching to reduced motion, `rv-on` was still set with zero running animations. Cleanup removes the listener and the next route has no candidates. Clear the class on teardown so a page without targets starts clean.

## Checks and evidence

`npm run check` exited 1. Selected output from the combined run follows. The first error occurred seven times and the setup timeout once.

```text
✓ Types generated successfully
> tsc --noEmit
> eslint
✓ Compiled successfully in 169ms
✓ Generating static pages using 7 workers (6/6) in 138ms
Running 84 tests using 5 workers
Error: browserContext.newPage: Target page, context or browser has been closed
Test timeout of 30000ms exceeded while setting up "page".
8 failed
76 passed (36.0s)
```

| Rerun | Output |
| --- | --- |
| `npm run test:e2e -- tests/routes.spec.ts --project=desktop-dark --timeout=5000` | `Test timeout of 5000ms exceeded while setting up "page".` at line 46, `1 failed`, `4 passed (6.0s)` |
| `npm run test:e2e -- --grep 'with JavaScript disabled\|without JavaScript'` | `20 passed (3.0s)` |
| Same pattern with `--grep-invert` | `64 passed (7.4s)` |
| `npm run test:e2e -- tests/privacy.spec.ts` with `PRIVACY_EMAIL` supplied in memory from the removed link | `4 passed (4.0s)` |

Independent probes used Playwright Chromium against `next start` on port 3235.

- **Privacy.** Zero matches for the removed address, its URL-encoded form or `mailto:` in HTML and final `text/x-component` responses for the four pages and both missing paths. Also zero matches across 13 static files, 42 server app files and 12 source files scanned by text extension. No contact API exists in 005. Its response coverage belongs to 008.
- **Routing and accessibility.** Without following redirects, `/projects`, `/projects/anything` and `/projects/x/y` each returned `307 /work`. With JS off, `/missing` and `/work/missing` returned 404 with the heading, three recovery links and no current nav item. The four real pages returned 200 with exact current links. All 11 tab stops on the hydrated nested 404 had a solid 2px outline with 3px offset. No horizontal overflow at 768 in either theme.
- **Theme.** With client scripts delayed 300 ms, the first sampled frame with a body and the hydrated page agreed on both backgrounds, `rgb(14, 14, 18)` and `rgb(246, 247, 249)`. Invalid storage fell back to the system. No hydration errors surfaced. With storage access throwing, the flip and destination label worked through normal client navigation. A fresh document reverted to the system as expected.
- **Reveal.** At width 1024 the Work panel started at y=326.390625. At height 327 it stayed visible. At 326 it hid. At 300 it re-registered after Work to CV to Work and reached opacity 1 on scroll. Missing IntersectionObserver, a throwing `observe()`, reduced motion on load and enabling reduced motion while hidden all left opacity 1.
- **Scope.** All 39 changed paths are allowed, including all 18 requested screenshots. The placeholder edits are limited to the link and address replacements. Project content remains, dependencies are unchanged and `git diff --check main...neon/005` exited 0 with no output. Visual sign-off remains with Opus.

`npm run detect -- src/` exited 0 with this warning.

```text
12 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```

`npm run --silent detect -- --cdp 9437 --target <url>` at 1440x900 produced the following results. The last two columns are stdout and stderr.

```text
dark / 200 rgb(14, 14, 18) exit 0 "" ""
dark /work 200 rgb(14, 14, 18) exit 0 "" ""
dark /cv 200 rgb(14, 14, 18) exit 0 "" ""
dark /contact 200 rgb(14, 14, 18) exit 0 "" ""
dark /missing 404 rgb(14, 14, 18) exit 0 "" ""
light / 200 rgb(246, 247, 249) exit 0 "" ""
light /work 200 rgb(246, 247, 249) exit 0 "" ""
light /cv 200 rgb(246, 247, 249) exit 0 "" ""
light /contact 200 rgb(246, 247, 249) exit 0 "" ""
light /missing 404 rgb(246, 247, 249) exit 0 "" ""
```
