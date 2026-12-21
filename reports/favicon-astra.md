# Favicon report by astra

**Branch** `astra/favicon-build`

**Status** Done

## What I built

Copied option A unchanged and rendered both raster icons from it in Chromium. Added one smoke test that checks all three head links without JavaScript and requests each generated URL, expecting HTTP 200.

## Files changed

`src/app/icon.svg`, `src/app/apple-icon.png`, `src/app/favicon.ico`, `tests/smoke.spec.ts` and this report.

## Checks run and results

Follow-up rendered the preview’s 140×140 SVG centered on the opaque 180×180 dark Apple tile with 20 px padding. `npm run check` exited 0 with `288 passed (21.8s)`. All 24 rendered scans returned `[]` and the source scan reported `33 files scanned with regex matching only (.css, .ts, .tsx).`
`npm run check` exited 0. TypeScript and ESLint passed. Selected output follows.

```text
✓ Compiled successfully in 1399ms
✓ Generating static pages using 9 workers (17/17) in 260ms
Running 288 tests using 5 workers
  288 passed (28.4s)
```

`git show opus/favicon:docs/favicon/option-a.svg | cmp - src/app/icon.svg` exited 0. Pixel checks passed for both palettes and every Apple tile pixel was opaque.

```text
file src/app/apple-icon.png src/app/favicon.ico
src/app/apple-icon.png: PNG image data, 180 x 180, 8-bit/color RGB, non-interlaced
src/app/favicon.ico:    MS Windows icon resource - 1 icon, 32x32, 32 bits/pixel

npm run detect -- src/
33 files scanned with regex matching only (.css, .ts, .tsx).
```

The source scan skips rendered rules. Against `next start`, `npm run detect -- --cdp 9327 --target http://localhost:3198<path> --json` returned `[]` and exit 0 on all 24 runs. Both themes had three icon links on `/`, `/work`, `/cv`, `/contact`, `/missing` (404) and `/contact/result/{email,failed,limited,long,message,name,sent}`.

## Decisions and trade-offs

Used the light ICO for browsers that request `/favicon.ico` directly. The SVG follows the system color scheme. Home captures at 390 and 1440 in both themes stayed in memory because screenshot files were outside the allowed list.

## What broke or surprised me

No default favicon was present.

## Open questions

None. Design and code review remain with the assigned reviewers.
