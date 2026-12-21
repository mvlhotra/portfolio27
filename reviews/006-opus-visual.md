# Review 006: visual verdict (opus, designer)

**Target:** `astra/006` at `a61f9b1` (builder: astra). Diffed with `git diff main...astra/006`.
**Judged against:** `DESIGN.md` (sections 3 to 9, Home) and the approved mockup `docs/mockups/index.html` with `docs/mockups/screens/home-*`.
**Scope:** Home `/` only, both themes, at 390x844, 768x1024 and 1440x900. Shell, CV and Contact are out of scope.

**Verdict: approve with fixes.** Home matches the approved mockup pixel for pixel, every measured value matches DESIGN.md, nothing from the banned list is on the page, and the rendered impeccable scans are clean (6 of 6 `[]`). The one fix is a copy wrap at 768 that the mockup has too, so it is my miss, not a builder error: a one-line change, below.

---

## How I checked

All checks ran against `next start` in `../portfolio-astra-006` (fresh `npm run build` from `a61f9b1`, port 3216) with Playwright Chromium. I did not edit that worktree.

1. **Astra's screenshots are honest.** The six files in `reports/screens/006/` have the same SHA-1 as the six `docs/mockups/screens/home-*.png` (for example `home-dark-1440` both `04071e73…`). Astra shot them with reduced motion, as the mockup's shooter does. My own reduced-motion fold shot at 1440 dark differs from the mockup's fold shot by **0 pixels**. My full-page shots taken *after the animation finished* (motion on) differ by 22 to 30 pixels each, all inside the 12px end dot: antialiasing from the dot's finished opacity animation, not geometry. Zoomed side by side, the dot is the same size and place.
2. **Measured geometry** (bounding boxes from the DOM, both themes identical unless noted):

| Check | 390 | 768 | 1440 | DESIGN.md |
|---|---|---|---|---|
| Page top (header bottom to hero) | 40 | 64 | 80 | 6, 7 Home |
| Hero size, lines | 76.05px, 2 (`Hey,` / `I'm Nik.`) | 128.03px, 2 | 194px, 1, `margin-left -0.04em` | 5 |
| Hero period color | `#FF7200` dark, `#0A04BF` light | same | same | 3, 4 |
| Tagline: gap, size, color | 12, 20px, `--muted` | 16, 22px | 20, 22px | 7 Home, 5 |
| Tagline text | `Jack of all trades, master of a few.` | | | 3 |
| Signature: gap below tagline, height | 32, 72 | 40, 72 | 40, 120 | 7 Home, 8 |
| Signature width | 342 (content 350 minus 8) | 696 | 1304 | 8 |
| Loops box | 178 x 36 (scale 0.6) | 178 x 36 | 296 x 60 | 8 |
| Run and dot | `.sm`: x1 180, y 36, r 5 | `.sm` | `.lg`: x1 300, y 60, r 6 | 8 |
| End dot right edge / content right | 367 / 370 | 733 / 736 | 1374 / 1376 | 8 |
| Stroke dark / light | 1.5 / 2 | 1.5 / 2 | 2 / 2.5 | 8 |
| Stroke and dot color | `--lead` both themes (orange dark, blue light) | | | 4 color rules |
| Intro: gap, size, measure, color | 28, 20px, full width (30ch), `--text` | 28, 22px, 46ch | 32, 22px, 58ch | 7 Home, 5 |
| Buttons: gap, layout | 32, stacked full width | 32, side by side | 40, side by side | 7 Home |
| Buttons bottom | 871 | 847 | **848** (spec: 848 at 1440x900) | 7 Home |
| Buttons to footer rule | 64 | 96 | 128 | 7 Home |
| Horizontal overflow | 0 | 0 | 0 | |

3. **Intro copy, word for word.** The rendered text equals the DESIGN.md section 3 string exactly (compared as strings, whitespace collapsed). `e-commerce` sits in `.nw`.
4. **Buttons (option 1 fill).** Primary `Read my CV` to `/cv`: fill `--support` (`#0A04BF` with white label on dark, `#FF7200` with black label on light), no border, radius 0, no shadow, 600 16px, 48px min height. Secondary `Contact` to `/contact`: transparent, `--text` label and 1.5px `--text` border (Chrome draws it at 1px on a 1x screen), radius 0. Hover on either: fill `--hover-fill`, label `--hover-label`. One primary on the page.
5. **Signature motion (scripted, motion on).** Computed: loops `550ms`, delay `250ms`, `cubic-bezier(0.5, 0, 0.75, 0.6)`; run `850ms`, delay `800ms`, `cubic-bezier(0.25, 0.7, 0.3, 1)`; dot `200ms`, delay `1650ms`, `ease-out`; all `iterations 1`, fill `both`. Sampled every ~170ms: loops start drawing at ~250ms and are done by ~800ms, the run goes from `1` to `0` between ~800 and ~1650ms, the dot fades in by ~1900ms, then everything stays drawn. Frames: `reviews/screens/006/signature-light-390-draw-frames.png` (at about 500ms, 1200ms and the end state). Astra animates the three `<g>` groups instead of each element, so crossing the 1024 breakpoint mid-draw (swapping `.sm` and `.lg`) does not restart the draw. Better than the mockup.
6. **Reduced motion:** `document.getAnimations()` is empty, every stroke's `stroke-dashoffset` is `0px`, the dot group's opacity is `1`, `rv-on` is not added. **No JS:** no `js` class, same fully drawn state. All 6 width and theme combinations checked in both modes.
7. **Reveal.** Intro and buttons are one `.rv` block; hero, tagline and signature are outside it. At 390x844, 768x1024 and 1440x900 the block starts on the first screen and is never hidden (`rv in`, opacity 1). At 1440x500, where it starts offscreen, it is marked `below` (opacity 0) and reveals on scroll (`below in`, opacity 1). Matches section 9.
8. **Client-side navigation** Home to Work and back replays the draw. Section 9 accepts replay.
9. **impeccable.** `npm run detect -- src/`: exit 0, no findings (14 files, regex only). Rendered scans with `impeccable detect --json --cdp 9343 --target http://localhost:3216/` on a Playwright page with the viewport and `prefers-color-scheme` set for each run (background checked before each scan: `rgb(14, 14, 18)` dark, `rgb(246, 247, 249)` light):

| | 390x844 | 768x1024 | 1440x900 |
|---|---|---|---|
| dark | `[]` exit 0 | `[]` exit 0 | `[]` exit 0 |
| light | `[]` exit 0 | `[]` exit 0 | `[]` exit 0 |

10. **Banned list, by eye at every width and theme:** no gradient, glow, grid, blob, glass, shadow, radius, boxed block, side stripe, all-caps label, pill, badge, dot indicator, emoji, mono, or stock copy. One drawing on the page, animated once. The lead accent appears only on the hero period, the signature, and the current-nav bar.

---

## The three questions (Home)

- **Where does the eye land in the first second, and is that right?** On "Hey, I'm Nik." It is the largest thing on the page by far, and its accent period sends the eye on to the signature line. The line runs from the loops on the left to the dot at the right edge, then the eye drops to the intro and the filled "Read my CV". At 1440x900 all of it is on one screen; at 390 the primary button is above the fold too (top at 761 of 844). That is the order section 1 asks for: who, what, where next. Right.
- **What can be deleted without losing meaning?** Nothing. There are five elements, each doing one job. The tagline and the signature say the same thing twice on purpose: the line *is* the tagline drawn ("loops three times, then runs taut"), and the line is the only ornament on the page. The intro is long (10 lines at 390) but it is Nik's settled copy (section 1).
- **If the logo were swapped, could this be any template?** The top half, no: a condensed Archivo 800 greeting set as a wordmark, the looped signature line, and the accents trading jobs with the theme (orange line and blue button on dark, blue line and orange button on light) are this site's own. The bottom half (a paragraph and two buttons) is a common shape on its own, but square, with no radius or shadow and a fill colour that flips with the theme, it reads as part of the same system. Not a template.

---

## Ranked list of what must change

1. **Intro breaks at hyphens at 768 (both themes): "my own AI-" / "powered" and "technology, problem-" / "solving".** See `reviews/screens/006/intro-dark-768-hyphen-breaks.png`. It breaks section 1 ("nothing broken at any width") and applies the reason section 3 already gives for `e-commerce` ("it broke at the hyphen at 390") to two more words. The approved mockup breaks the same way, so the build is faithful and this is my fix to the direction. **Fix (astra, `src/app/page.tsx` only):** wrap `AI-powered` and `problem-solving` in `<span className="nw">` like `e-commerce`. I checked it live by injecting the spans: 768 becomes "…running my own" / "AI-powered content marketing business for e-commerce" / "brands. I do my best work where technology," / "problem-solving and people meet…", still 7 lines, buttons still end at 847. At 390, 1024 and 1440 the wrap is unchanged (10, 6, 6 lines; buttons end at 871 / 797 / 848). I will add both words to section 3's `nowrap` rule and to the mockup.

Nothing else must change.

## Non-blocking follow-ups (not a condition of approval; owner: opus unless named)

1. **DESIGN.md section 6 says "use only these" spacing values, yet section 7 Home asks for 20, 28 and 40px.** Astra built them as local `calc()` sums of scale tokens (`--home-space-20/28/40`), which is honest and renders exactly. Doc fix: name 20, 28 and 40 as Home's allowed in-between steps (the mockup uses them too).
2. **Button hover label is still `--bg` in DESIGN.md sections 4 and 10; the mockup and build use `--hover-label` (`#000000` dark, `#FFFFFF` light).** Carried over from review 005, item 3, still not fixed in the doc. Contrast is higher than documented, so no build change.
3. **Stacked buttons at 390 are 48px and 50px tall** (the secondary's border adds to its height; the primary has none). This comes from the shared button in `globals.css` (brief 005) and matches the mockup. A 2px mismatch is not visible at a glance. If CV or Contact ever stacks two buttons, give the primary a transparent border of the same width; not for this brief.
4. **Secondary border is 1.5px in source and Chrome draws 1px on 1x screens** (1.5px on 2x). Intended weight on the 2x screens most visitors use; no change.
5. **Review 005, item 1 is closed:** the temporary `.home` and `.page` placeholder rules are no longer in `globals.css`, so no stale Home rule competes with `home.css`.

## Left open

- I could not run `tests/home.spec.ts` myself: `playwright.config.ts` hard-codes port 3102 with `reuseExistingServer: false`, and a process I did not start already holds that port. I left it running. Astra's report shows `npm run check` passing (132 tests); confirming that, and reviewing the code itself, is neon's job as code reviewer. My scripted checks above cover the same behaviour (hero, tagline, links, overflow, dot inside, draw once, reduced motion, no JS).
- The fix in must-change 1 needs a re-shot of 768 in both themes from astra. I will re-check those two shots and the 768 rendered scan, nothing else.
