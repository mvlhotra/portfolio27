# Brief 007 code review

Reviewed `git diff main...neon/007` at `30bb0b2` against brief 007, the CV mockup, DESIGN.md and spec sections 4 to 7 and 11. Checks ran in the target worktree. Only this review changed on `astra/review-neon-007`.

**Merge verdict: Hold for the script failure fallback, interrupted height animation, keyboard visibility and regression coverage, then get Opus's visual verdict and Nik's copy sign-off.**

## Findings by severity

### High

1. **A failed filter download locks out six groups.** `src/app/cv/cv.css:102-104,197-215`, `src/components/cv/StackFilter.tsx:217-228`. I blocked only the JS chunk containing `data-ind-placed` and reloaded production Chromium. The inline head script still set `html.js`. All seven buttons appeared, but clicking AI left Languages pressed and only six of 42 items readable. Disabling JS completely works. Section 11 prescribes the initial CSS, while spec section 5 also requires content to remain available if JS fails. Keep the initial selection for first paint and provide a CV-local way to reach all groups independent of hydration, such as a native disclosure available until the filter is ready. Test a failed chunk separately from JS off.

### Medium

2. **Rapid selections make Experience jump.** `src/components/cv/StackFilter.tsx:132-140,148-151,163-164`, `tests/cv.spec.ts:156-167,202-223`. Start at Languages, click AI, then Currently learning before 260 ms elapse. Removing `sizing` cancels the first transition. Its queued event runs after the new height is set, so the shared handler clears the replacement too. At 1440, two real clicks 95 ms apart snapped the wrapper from 137 to 48 px in 13 ms. Reproduced at 390 and 1024 too. Scope cleanup to the current height transition, for example by tracking its Animation object. Assert an intermediate height after the first cancellation and eventual cleanup. The current polls accept an immediate snap.

3. **Tab can leave most of the focused label clipped.** `src/components/cv/StackFilter.tsx:91-103,217-228`, `src/app/cv/cv.css:151-157,254-261`, `tests/cv.spec.ts:179-195`. Tab from Download PDF without selecting. At 390, Frameworks starts at x=370 and extends 92 px outside the strip. At 1024, Currently learning extends 58 px past the right edge. Chromium leaves partially visible targets in place until activation. The first button's left focus edge is also clipped by 10 px on desktop. Scroll the focused control into view within the strip without changing selection, allow room for the first outline, and test Tab and Shift+Tab geometry before Enter or Space. Direct `.focus()` and post-selection checks miss this.

4. **The forbidden-skills test misses whole labels.** `tests/cv.spec.ts:405-432`. `textContent` joins adjacent list items without separators, defeating the word boundaries. In separate detached DOM clones I replaced the first Frameworks name with each restricted skill. All three regex checks missed it. Check individual rendered labels and prose blocks, including hidden groups, and compare every group's ordered names with the approved list. The current counts and unused `sample` fields also let substitutions through.

5. **Hidden no-JS lists and an unscrollable strip can pass.** `tests/cv.spec.ts:372-397,451-460`. With a browser-only stylesheet hiding every list, I still got seven visible sections, seven visible headings, 42 matching items and zero page overflow. Zero items were visible. With `overflow: clip` on the strip, the width assertions still held at 390 and 1024 while `scrollLeft` stayed zero. Assert visible item names with JS disabled and exercise scrolling to the last control at both narrow widths. The asset checks at lines 67-72, 105-124 and 199-200 similarly accept blank masks or a missing Codex cutout. Check the actual mask references and rendered marks.

### Low

6. **The selected list replays without a click.** `src/components/cv/StackFilter.tsx:159-161,243-245`, `src/app/cv/cv.css:238-241`. The active group keeps `enter` indefinitely. Select AI under reduced motion, then turn reduction off. After 60 ms, nine animations were running and seven rows had opacity zero. Returning from Work also replayed the selected group's reveal. Limit the class to a user-triggered reveal and clear it on completion or cancellation. Under reduction itself the button and items had no transforms or movement. The underline still used a static positioning matrix at `cv.css:190`. To meet the brief's literal zero-transform rule, reuse the pressed pseudo-element under reduction. Test computed styles while pressing instead of searching stylesheets at `tests/cv.spec.ts:293-321`.

7. **The strip shifts during delayed hydration on phones.** `src/components/cv/StackFilter.tsx:91-103`. With fonts settled and external scripts held, Languages was selected throughout and Experience stayed put. Releasing scripts moved the strip 19 px at 390 and 89 px at 320. At 320 the label initially extended beyond the viewport. Give the strip its initial scroll position before paint if possible and test with delayed hydration. There was no all-groups flash or effect-driven state update.

## Checks and evidence

`git diff --check main...neon/007` exited 0 with no output. All 33 paths are allowed, including 23 screenshots. No shared CSS, layout or dependency changes. The target worktree remained clean.

`npm run check` exited 0. I supplied the PDF address to the privacy check in memory. The placeholder used at `reports/007-neon.md:39` cannot establish that the actual address is absent. Selected output follows.

```text
✓ Types generated successfully
> tsc --noEmit
> eslint
✓ Compiled successfully in 162ms
✓ Generating static pages using 7 workers (6/6) in 251ms
Running 136 tests using 5 workers
  136 passed (12.8s)
```

`npm run detect -- src/` exited 0 with this diagnostic.

```text
17 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```

`npm run --silent detect -- --cdp 9237 --target http://127.0.0.1:3217/cv --json` against `next start` at 1440x900. Each row gives theme, selection, exit code and output.

```text
dark Languages 0 []
dark AI and automation 0 []
dark Content creation 0 []
light Languages 0 []
light AI and automation 0 []
light Content creation 0 []
```

Production Chromium probes included the following raw results. Each click event records time in ms, wrapper height and inline height. The resize and motion rows record group, height, inline height, sizing flag, running wrapper animations and content height.

```text
real clicks [["click",1421,96,"144px"],["transitionrun",1429,96,"144px"],["click",1516,137,"48px"],["transitioncancel",1529,48,""],["transitionrun",1529,48,""],["transitioncancel",1545,48,""]]
before resize ["sg-ai-and-automation",122,"144px",true,1,144]
resize ["sg-ai-and-automation",251,"",false,0,251]
before reduce ["sg-currently-learning",94,"48px",true,1,48]
reduce ["sg-currently-learning",48,"",false,0,48]
cancel alone [["144px",true,144],["",false,144]]
normal [["48px",true,81],["",false,48]]
```

- Normal finish, standalone cancellation, 1440 to 390 resize and enabling reduced motion mid-transition all restored natural height. Enter and Space selected all seven groups with exactly one pressed button and matching visible group. Languages was the default.
- Page overflow was 0 px for every selection at 320, 360, 390, 768, 1024 and 1440. Strip client/scroll widths were 390/994, 896/954 and 1312/1312 at the required widths. Synthesized Chromium touch at 390 moved the strip from 0 to 255 px with page x=0. A vertical swipe moved page y from 186 to 472. No physical device test.
- JS off at 390, 1024 and 1440 showed seven headings, seven groups and all 42 items with no buttons or horizontal page overflow. The PDF link and response passed.
- Mockup `#s-cv` versus production `main .wrap` gave 106 nonempty text nodes each, zero differences after whitespace normalization. Dates, ranges and quantities checked against the PDF. No named provincial client, Shopify or Skills section. TypeScript and Next.js occur only under Currently learning. All groups and items match in order, including SQL. `src/content/stack.ts:64` uses “Webhooks” as in the mockup and brief where spec section 4 uses lowercase.
- All 35 symbols and the Codex mask matched the mockup after whitespace normalization. The sprite uses `inset(50%)` and was absent on direct loads of Home, Work, Contact and 404. Client navigation to Work retained the hidden cached CV as expected. Both themes showed the Codex cutout and both 96x96 PNG masks. CapCut matched the prepared bytes. Hermes alpha differed from a fresh raster of the supplied SVG by a mean of 1.58 on a 0 to 255 scale. The four required fallback tiles are present.
