# Portfolio v1 pre-build review | Astra

Reviewed `main...opus/design-v1` at `f1e5950`. **Revise the first brief and Contact contract before building.** S = docs/PORTFOLIO-SPEC.md, D = DESIGN.md, H = docs/mockups/index.html. Numbers below are lines.

## High

1. **Shell first breaks navigation.** S112 puts “nav” before S114 “Work (coming soon) + redirects”. Work would 404 and `tests/smoke.spec.ts:5,32-50` still expects Projects. Ship Work, nav, redirects, Home's old link removal and smoke updates together. S117 “can run in parallel” overlooks shared `globals.css`.

2. **Contact can leak submissions or send twice.** H689 `<form class="form rv" id="contact-form" novalidate>` defaults to GET before hydration. Give it a real POST action and define the no-JS response or disable submission until ready with a visible fallback. D263 “Client timeout 15s” doesn't prove delivery failed. Guard repeat submits, reuse an idempotency key on unchanged retries and distinguish uncertain delivery. D257 “rate limiting” needs a trusted client identifier, quota, window and outage policy. Use shared atomic counters or host enforcement returning the designed 429, never per-instance memory.

   Use POST in `src/app/api/contact/route.ts`. Bound payloads and share validation for types, trimmed fields and 100/254/5000 limits. D265 “nothing sent” requires success for a filled trap. H882 silently stalls instead. Keep Resend fetch, fixed sender, recipient and key server-only. Use validated Reply-To and plain text. Return status/field codes only, log sanitized codes and mock the provider. Verify draft retention on timeout, 400, 429 and 502. H897 also misses revalidation after correcting then clearing a field.

3. **Privacy needs an explicit test boundary.** S80 “never shown or sent to the browser” conflicts with S27 “email kept in the PDF”. The public PDF contains extractable email even before a link ships. Treat that download as the sole exception. Remove mail links from layout, CV and Contact before release. Check HTML, RSC, client bundles and API errors using a sentinel. S109 and D428/458/464 also repeat the address in new public docs. Remove those literals before merge.

## Medium

4. **The old 404 bug concerned dynamic slugs.** S83 “`src/proxy.ts` or a config change” misses a simpler path. Remove `src/app/projects/`, retain the content file and configure temporary redirects from `/projects` and `/projects/:slug` to `/work`. Assert 307 and Location without following, including unknown slugs. Use root `app/not-found.tsx` for unmatched paths. Verify cold 404 status and visible heading/links without JS on `/missing` and `/projects/a/b`. A late streamed `notFound()` can return 200. Skip Proxy and keep Cache Components, required by `partialPrefetching`. Replace SiteNav's prefix match so `/work/missing` has no current item.

5. **CV clips on preference changes.** D231 “inline height is removed” relies on `transitionend` (H767,791-825). In Chromium, load at 1440, enable reduced motion, select AI, resize to 390. The wrapper stayed 144px for 251px of content. Clear height/overflow on cancel, resize and preference changes. H148/282 still move pressed buttons 1px under reduce. Disable those transforms too. D224 “no scrolling” at 1024 leaves 896px for roughly 940px of labels. With fallback fonts I measured 19px page overflow in both themes. Keep overflow inside the strip until it fits.

6. **Enhance visible HTML.** D227 “every group is listed” requires seven headed groups, 42 items and hidden controls in SSR and initial React output. Enable Languages and one pressed button after mount. Test keyboard switching, interrupted height transitions and direct no-JS loads. `shoot.mjs:51-52` manually unhides CV. D333 “already on screen are never hidden” conflicts with the 90% cutoff. Only hide fully offscreen blocks after observer setup. Reveal on focus, fail open and clean up on route hide. Cache Components preserves hidden DOM and state. Scope observers to the active page.

7. **Theme and scans need separate coverage.** D366 “blocking inline script” matches Next 16.5's pre-paint guide. Read validated `theme` synchronously in the root head. Guard storage access and limit `suppressHydrationWarning` to html. Leave `data-theme` absent for live system changes. Flip from the effective theme and persist. CSS selects icons. Hydrate the generic label, then sync the destination label. Test denied storage and saved override on reload with hydration scripts delayed.

   Cross desktop/phone with light/dark in Playwright. H17 “?theme= forces a theme” is mock-only. Detect has no theme flag. Use `npm run detect -- --cdp <port> --target <url>` on each verified Playwright-controlled Chromium page against `next start`, including 404. Run source detect too. Capture both themes at 390/768/1440 after fonts settle. Test normal motion separately from reduced screenshots.

## Lower severity and visual decisions

- D156 “Hey, I'm” / “Nik.” conflicts with H469 and the 390/768 screens. Follow the approved “Hey,” / “I'm Nik.” D153's example gives 104px at 768 instead of 128px. Use H158-168. D335 expects a phone reveal despite the intro starting above the cutoff. Follow geometry. No 404 reference screen exists. Use D271-277 for Opus's verdict.
- S74 “never redrawn” and D376 “cropped or combined” need an explicit exception for D476's constructed Codex tile. The source README flags Codex and Veo despite D470's accepted risk. Document the accepted exceptions or use S73 fallbacks. Preserve notices. Copy reviewed paths as JSX with unique symbol/mask IDs, local references, `currentColor`, decorative SVGs and the prepared CapCut mask. No raw SVG injection or SVG optimizer opt-in.

## Proposed briefs

Allow the listed paths and each brief’s own report. Opus judges screenshots. Neon and Astra review each other's builds. **A then B then D then E** own `src/app/globals.css` in sequence. **C** can run alongside B or D with a frozen request/response contract. E needs C. Each brief inherits S96-101.

| Brief | Builder | Scope and other allowed files |
|---|---|---|
| A · L | Neon | Shell, themes, shared reveal, Work and routing. `src/app/{layout,page,work/page}.tsx`, `src/app/projects/**`, `src/components/{SiteNav,ThemeFlip,Reveal}.tsx`, `next.config.ts`, `playwright.config.ts`, `tests/{smoke,theme,routes}.spec.ts` |
| B · M | Neon | Home, signature and 404. `src/app/{page,not-found}.tsx`, `tests/home.spec.ts` |
| C · M | Astra | Delivery, validation, limits and mocked provider tests. `src/app/api/contact/**`, `src/lib/contact/**`, `tests/contact-api.spec.ts` |
| D · L | Neon | Verified CV, PDF link, sprite, filter and motion. `src/app/cv/**`, `src/components/cv/**`, `public/capcut-mask.png`, `tests/cv.spec.ts` |
| E · M | Astra | Form, accessible states and integration. `src/app/contact/**`, `tests/contact-ui.spec.ts` |

**Nik** approves spec, direction and intro first. Before live delivery tests, provision Vercel, verified Resend sending setup, private sender/recipient/key settings and limiter resources. Before D, confirm mark exceptions and access to FACTS.md. Read CV before merge. Nik owns deployment.

## Evidence

On Opus's clean tree, `npm run check` passed typegen, tsc and lint, then failed fetching Archivo from Google Fonts. No production Playwright or rendered app scans ran. Allow font access or separately scope local Archivo. Playwright listed 12 tests without a theme matrix. `npm run detect -- src/` reported no findings across 10 regex-only files. Static mockup detect returned `[]`. Rendered mockup detect was blocked by Chromium launch permissions. Standalone single-process Playwright with fallback fonts verified system changes and saved flip, and reproduced the CV and form issues above.

Next 16.5 sources in `node_modules/next/dist/docs/app/` include guides `preventing-flash-before-hydration`, `preserving-ui-state`, `backend-for-frontend`, route handlers and API references for not-found, loading, Proxy, redirects, partialPrefetching and Image.
