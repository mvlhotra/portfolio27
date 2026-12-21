# Review 005: visual verdict (opus, designer)

**Target:** `neon/005` at `0a73563` (builder: neon). Diffed with `git diff main...neon/005`.
**Judged against:** `DESIGN.md` (sections 4 to 10) and the approved mockup `docs/mockups/index.html` with its screenshots.
**Scope:** Work and 404 in full; the shared shell (tokens, type, header, footer, focus, theme flip, reveal) on every route. Home, CV and Contact are placeholders until briefs 006 to 008; only their shell is judged.

**Verdict: approve.** Nothing on the banned list remains, the rendered impeccable scan is clean on every route in both themes, and Work matches the approved mockup. No required changes. Four non-blocking follow-ups are listed below for later briefs and for me.

---

## How I checked

All against `next start` from `../portfolio-neon-005` (build from after the last commit), port 3155, with Playwright Chromium. I did not edit that worktree; `git status` there is clean after the run.

1. **Builder screenshots vs the real site.** I re-shot Home, Work and 404 at 390x844, 768x1024 and 1440x900 in dark and light (full page, after `document.fonts.ready`). All 18 of neon's files in `reports/screens/005/` are byte-identical to my renders, so the screenshots are honest.
2. **Work vs the mockup.** My Work renders against `docs/mockups/screens/work-*.png`: 5 of 6 are byte-identical; `work-light-768` differs in bytes but not visibly (side by side, same geometry and color).
3. **Measured geometry** (bounding boxes from the DOM; every value below matched DESIGN.md):

| Check | 390 | 768 | 1440 | DESIGN.md |
|---|---|---|---|---|
| Page top (header bottom to h1) | 40 | 64 | 80 | section 6 |
| h1 size / width | 52px / 80% | 80px | 112px | section 5 |
| Work panel below h1 | 48 | 64 | 64 | section 7 Work |
| Work panel padding | 64 / 20, full-bleed | 80 / 32, full-bleed | 96 / 64, content width, text 864px (cols 1 to 8) | section 7 Work |
| Panel line (h2 size) | 26px | 30px | 36px | section 5 |
| Unfinished line 48 below text, circle at 60% + 6px | yes | yes | yes | section 8 |
| Unfinished stroke dark / light | 1.5 / 2 | 1.5 / 2 | 2 / 2.5 | section 8 |
| 404 broken line below h1 | 32 | 48 | 64 | section 7 404 |
| 404 gap 48px, centered at 50%, right segment 12px lower | yes (gap centre 195 of 390) | yes | yes | section 8 |
| 404 copy below line / links below copy | 24 / 8 | 32 / 8 | 32 / 8 | section 7 404 |
| 404 copy measure | one line | 580px (46ch) | 580px | section 7 404 |
| Header nav to flip gap | (two rows) | 20 | 28 | section 7 shell |
| Flip overhang | 44px target, 24px mark at the gutter | same | same | section 7 shell |
| Footer first icon mark at the gutter, padding | 24 / 32 | 24 / 32 | 40 / 48 | section 7 shell |
| Horizontal overflow | 0 | 0 | 0 | |

4. **Behaviour** (scripted):
   - System dark, click flip: background `#0E0E12` to `#F6F7F9`, `data-theme="light"`, `localStorage.theme = "light"`, label `Switch to light theme` to `Switch to dark theme`, moon shown. System light, click: dark, stored, survives reload with the system still light.
   - No stored choice, system switched dark to light live: page follows, label and icon follow.
   - **No flash:** with a saved `light` under a dark system and every `/_next/static/**/*.js` bundle replaced by an empty file, the document at `domcontentloaded` already has `data-theme="light"`, class `js`, light background and the moon icon. The head script does the work, not React.
   - Nav: `aria-current="page"` only on the exact route; `/missing` and `/work/missing` mark nothing (both HTTP 404). Current bar is `--lead`, 2px, full word width, its top about 7px below the measured baseline (spec 6px; same rule as the mockup). Hover on a non-current link draws the 2px `--text` bar; hover on the flip turns it `--lead`.
   - Focus: every tab stop (name, four nav links, flip, the three 404 links, GitHub, LinkedIn) shows `2px solid --focus`, offset 3px; orange on dark, blue on light. Nothing is clipped at 390 (the footer GitHub ring sits 5px from the viewport edge).
   - Reveal: at 390x844 and 1440x900 the Work panel starts on screen, so it is never hidden (`rv-on` set, zero `.below`). At 390x220 the panel starts off screen: `below`, opacity 0, then on scroll `in`, 0.5s transition, opacity 1. Same after client-side navigation Home to Work, 404 to Work, and Work to CV to Work. Reduced motion: no `rv-on`, panel opacity 1. JavaScript off: panel visible, light theme from the system, moon shown by CSS. 404 never sets `rv-on`.
   - Redirects: `/projects` and `/projects/x` answer 307 to `/work`.

## Checks run (real output)

`npm run detect -- src/` in `../portfolio-neon-005`:
```text
12 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```
Exit 0, no findings.

Rendered scans, `npm run --silent detect -- --cdp 9333 --target <url>` against Playwright Chromium on `next start`, each page opened with the given color scheme and viewport:
```text
[dark 390] / HTTP 200 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 390] /work HTTP 200 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 390] /missing HTTP 404 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 390] /cv HTTP 200 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 390] /contact HTTP 200 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 768] / HTTP 200 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 768] /work HTTP 200 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 768] /missing HTTP 404 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 1440] / HTTP 200 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 1440] /work HTTP 200 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 1440] /missing HTTP 404 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 1440] /cv HTTP 200 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[dark 1440] /contact HTTP 200 bg=rgb(14, 14, 18) exit=0: (clean, no output)
[light 390] / HTTP 200 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 390] /work HTTP 200 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 390] /missing HTTP 404 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 390] /cv HTTP 200 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 390] /contact HTTP 200 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 768] / HTTP 200 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 768] /work HTTP 200 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 768] /missing HTTP 404 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 1440] / HTTP 200 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 1440] /work HTTP 200 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 1440] /missing HTTP 404 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 1440] /cv HTTP 200 bg=rgb(246, 247, 249) exit=0: (clean, no output)
[light 1440] /contact HTTP 200 bg=rgb(246, 247, 249) exit=0: (clean, no output)
```
To be sure a clean result means something, I ran the same `--cdp` scan on `/work` after injecting gradient text on the h1 and a rounded, shadowed, blurred panel with a 4px left border: exit 2, `[gradient-text]` and `[side-tab]` reported. The detector is live; the clean results are real.

I did not run `npm run check` or the Playwright suites; that is astra's code review.

---

## The three questions

### Work
- **Where does the eye land in the first second, and is that right?** On the solid `--support` panel (blue on dark, orange on light), then "Coming soon, stay tuned." inside it, then up to the h1. Right: the panel line is the page's whole message and the h1 only names the page. The h1 at 112px is big enough to compete at 1440, but it reads as a label because it is neutral `--text` next to a saturated block.
- **What can be deleted without losing meaning?** Nothing. The page is an h1, one sentence and one line. The unfinished line is the only ornament and it carries the meaning ("not finished yet") without words.
- **Logo swap: could this be any template?** No. A "coming soon" box alone would be generic; here the fill swaps hue with the theme (blue block on dark, orange block on light) as the site's color logic, the line stops at 60% in an open circle, and the type is condensed Archivo 800 with no radius, shadow or border anywhere. It reads as one system with the signature line on Home.

### 404
- **Where does the eye land in the first second, and is that right?** On "Page not found." and its `--lead` period, then the broken line directly under it, then the copy and links. Right: the visitor learns the state, sees it drawn, and gets three ways out.
- **What can be deleted without losing meaning?** Nothing required. The three links repeat part of the header nav, but they are the spec'd way out (DESIGN.md section 3 and 7) and they sit as plain underlined text, not buttons, so they do not read as duplicate calls to action.
- **Logo swap: could this be any template?** No. The broken line (two strokes, 48px gap at the centre, right side dropped 12px) is the site's drawing language and nothing a template ships; the accent period ties it to the Home hero.

---

## Ranked list of what must change

**None.** No finding breaks a rule in DESIGN.md or the banned list.

## Non-blocking follow-ups (not a condition of approval)

1. **Temporary placeholder rules in `src/app/globals.css` (lines 629 to 717: `.home`, `.page`).** They re-declare the h1 and display type outside the type roles. Neon documented why (placeholders must render until 006 to 008). Brief 005 item 1 says "only shared rules here", and DESIGN.md section 5 defines the type once. Owner: the 006, 007 and 008 builders delete the matching block when their page lands; the 008 reviewer confirms the block is gone.
2. **Home placeholder content must not ship.** The placeholder's last line is a sentence in `--muted` (DESIGN.md section 11: "Muted gray for body paragraphs or nav" is banned), and its intro is the old copy ("4+ years in B2B software and 3 years working with e-commerce brands"), not the approved section 3 intro. Both pre-date or sit inside brief 005's "Home stays minimal" scope, so this is not neon's to fix. Nik: do not deploy `main` between merging 005 and merging 006.
3. **DESIGN.md says the button hover label is `--bg`; the mockup and this build use `--hover-label` (`#000000` on dark, `#FFFFFF` on light).** The build follows the approved mockup, and both values contrast more than the documented 18.60 and 18.82, since pure black and white are further from `--text` than `--bg` is. This is a doc fix for me (designer) in section 4's contrast table and section 10, not a builder change. No button ships in 005, so nothing renders it yet.
4. **Current-nav bar measures about 7px below the baseline, against "6px" in section 7.** It uses the mockup's exact rule (`top: calc(50% + 0.5em + 6px - 2px)`) and renders identically to the mockup; my baseline measure is approximate. No change; I will word section 7 as "about 6px" when I next touch DESIGN.md.

## Left open
- Hermes mask, signature line and stack logos are not in 005; I judge them at the 006 and 007 verdicts.
- `npm run check` and the code paths (for example the `useLayoutEffect` in `ThemeFlip.tsx`) are astra's review, not part of this verdict.
