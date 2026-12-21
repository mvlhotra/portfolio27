# Review 007: visual verdict (opus, designer)

**Target:** `neon/007` at `30bb0b2` (builder: neon). Diffed with `git diff main...neon/007`.
**Judged against:** `DESIGN.md` (sections 4 to 12, CV layout, stack filter, logos, motion), brief 007, and the approved mockup `docs/mockups/index.html` (rendered live, not only its stored screenshots).
**Scope:** `/cv` only: layout and order, the filter strip, underline, stagger, option B height, every logo, fallback tiles, both themes at 390, 768 and 1440, 1024 overflow, no-JS, reduced motion, keyboard focus. Copy wording is Nik's sign-off and the code is astra's review; I only checked the copy rules that show on screen.

**Verdict: approve.** Nothing on the banned list remains, the rendered impeccable scan is clean in 18 of 18 runs (both themes, three widths, three categories), and the page matches the live mockup to the pixel in every category at 390 and 1440. There is nothing on the must-change list. Three non-blocking notes follow, one of them mine to fix.

---

## How I checked

Everything ran against `next start -p 3707` in `../portfolio-neon-007` (its existing build, newer than every file under `src/` and `public/`), with Playwright Chromium. I did not edit that worktree; `git status --short` there is empty after the run. Scripts lived in `/tmp`, not in either repo.

1. **Builder screenshots are honest.** I re-shot `/cv` full page in dark and light at 390x844, 768x1024 and 1440x900 after `document.fonts.ready`. All six of neon's `reports/screens/007/cv-*-{390,768,1440}.png` are byte-identical to my renders.
2. **Build vs live mockup, measured.** DOM boxes for the h1, Download PDF, summary, each h2, the strip, every button, the first five items and the first role entry, in both themes at all three widths: **0px difference on every value** except the strip's initial scroll at 390 (note 1 below). Document heights match (3819 / 2923 / 3009).
3. **Option B height per category**, build vs mockup (`#stack` height / Experience h2 top):

| Category | 390 | 1440 |
|---|---|---|
| AI and automation | 406 / 1019, same | 362 / 984, same |
| Data and APIs | 406 / 1019, same | 362 / 984, same |
| Languages (default) | 299 / 913, same | 314 / 936, same |
| Frameworks | 299 / 913, same | 314 / 936, same |
| Deployment and tools | 347 / 961, same | 314 / 936, same |
| Content creation | 251 / 865, same | 266 / 888, same |
| Currently learning | 203 / 817, same | 266 / 888, same |

4. **Motion, sampled every frame** at 390 (Languages to AI and automation, motion allowed):
   - Underline: one 2px bar, `matrix(0.82 … 297)` to `matrix(1.33 … 20)`, i.e. `translateX` + `scaleX` only, settled by about 250ms. On load the bar is already placed and `.ready` arrives after two frames: no slide on load.
   - Height: Experience h2 moves 913, 983, 1010, 1017, 1019, then stays; `overflow: hidden` only during the run; the inline height is cleared at about 298ms (`style.height` empty, class back to `stack-groups`).
   - Stagger: nine items reach full opacity in index order, the last at about 350 to 460ms, matching section 9 (220ms each, 30ms steps). Not on load.
5. **Reduced motion** (1440, light): after a switch the list has no inline height, items have `animation: none`, opacity 1, `transform: none`; the underline's transition is `0s`; `:active` on a stack button computes `transform: none`; all `.rv` blocks are opacity 1 with no transform.
6. **Overflow at 1024**: 0px page overflow after clicking each of the seven buttons, in both themes. 0px at 390, 768 and 1440 too.
7. **No-JS** at 390, 768, 1440: strip `display: none`; 7 groups and 42 items visible with their h3s; 2, 3 and 3 columns; at 1440 the group name sits in cols 1 to 3 (64, 304px wide) and the items in cols 4 to 12 (400, 976px wide). Every `.rv` is opacity 1. No-JS stack heights match the mockup's no-JS shots (1856 at 390, 1403 at 1440).
8. **Keyboard**: focus Frameworks, Enter selects it; the ring is 2px solid `--focus` at `outline-offset: -2px`, fully visible inside the scrolling strip (`reviews/screens/007-opus/focus-390.png`).
9. **Logos at 3x, both themes, every category** (`reviews/screens/007-opus/logos-*.png`): all 42 items have a mark, 24x24, colored `--text` (`#F3F1EC` dark, `#111116` light), never `--lead`. 38 sprite references all resolve; the sprite is CV-only, 35 symbols plus `#m-codex`, hidden by `position: absolute; 1px; clip-path: inset(50%)`, not `display: none`.
   - **Codex tile**: solid rounded square with the Blossom knocked out, clearly separate from the ChatGPT/OpenAI row. Correct.
   - **CapCut mask**: my render is byte-identical to the mockup's in both themes.
   - **Hermes mask**: renders the same as the mockup's at 4x in both themes (bytes differ by under 10, no visible difference: `hermes-site-dark.png` vs `hermes-mock-dark.png`). It reads as a negative on dark, which DESIGN.md section 12 accepts. **Approved** as the shipped Hermes mark.
   - **Fallback tiles** R, W, A, S: 1.5px outline, square corners, Archivo 800 at 80% width, used only on REST APIs, Webhooks, API authentication and SQL.
10. **Copy rules on screen** (rendered HTML, scripts stripped): no em or en dash, no "Skills", no banned copy words, no `mailto:`, no address. TypeScript and Next.js each appear exactly once, inside "Currently learning".
11. **impeccable**
    - `npm run detect -- src/` in `../portfolio-neon-007`: no findings, exit 0 (regex-only scan, as the tool says).
    - Rendered: `impeccable detect --cdp 9237 --target <url>` on Playwright Chromium, after scrolling the page so revealed blocks are visible. 18 runs: dark and light (confirmed `bg` `rgb(14, 14, 18)` / `rgb(246, 247, 249)`) x 390, 768, 1440 x Languages, AI and automation, Content creation. **All 18: exit 0, no output.**
    - Positive control, so "clean" means something: the same command on the same page with gradient text and a 10px grey line injected reported `[gradient-text]` and `[undersized-ui-text]`, exit 2.

## The three questions (CV page)

**Where does the eye land in the first second, and is that right?**
At 1440 the 112px "CV" title, then straight across to the blue Download PDF block (the only filled shape on the page), then the summary. At 390 it is the title, then the full-width button directly under it. That is right for this visitor: a hiring manager either takes the PDF or starts reading, and both are in the first screen. The orange or blue underline under "Languages" is the third accent hit and pulls the eye into the Stack next, which is the order DESIGN.md asks for.

**What can be deleted without losing meaning?**
Nothing that shipped. The cuts the brief asked for are already made: no Skills section, no reserved stack height, no group headings with JavaScript on, no cards or borders around items, no badge or count on the filter. The one candidate I weighed is the big "CV" h1 (the nav already marks CV as current), but it is the site-wide page-title pattern and the anchor for the button's baseline, so it stays.

**If the logo were swapped, could this be any template?**
The dates-left, role-right experience block is the standard resume layout, on purpose: a CV should read like a CV. What makes it Nik's is the condensed Archivo title, the accent logic that inverts between themes (blue fill and orange line on dark, orange fill and blue line on light), and the stack strip with monochrome marks on a single hairline. No template ships a filter like that. Not a template.

## Must change (ranked)

None.

## Non-blocking notes

1. **Strip scroll on first load at 390 sits 8px off the mockup.** The build scrolls the strip 19px so the pressed Languages button box ends 20px from the edge; the mockup scrolls 27px. Both meet DESIGN.md section 7 ("pressed button is scrolled fully into the strip (20px margin)"), and the cut label at the left edge still shows there is more. No change needed; recorded so nobody chases it later.
2. **Mine (designer): stale mockup screenshots.** Some committed `docs/mockups/screens/cv-stack-*` files predate option B (for example `cv-stack-dark-1440-content-creation.png` is 410px tall; the live mockup and the build both give 314). The live mockup is right. I will retake them with `node docs/mockups/shoot.mjs cv-stack` in a later pass so the next builder does not compare against old images. Not a defect in `neon/007`.
3. **Hermes at 1x on dark** is a dense light silhouette at 24px. Accepted in DESIGN.md section 12 under the one-treatment rule; I am noting it only so Nik sees it at copy sign-off and can veto the mark if he dislikes it.

## Banned-list sweep (rendered page)

No gradients, glow, glass, shadows, rounded corners (the only radius is inside the Codex mark itself), no borders around blocks or items, no side stripes, no all-caps labels, no pills or badges, no emoji, no monospace, no uppercase headings, one primary button, links and buttons distinct, no muted body paragraphs, no motion on load or scroll beyond the section reveal, reduced motion honored, Archivo only. Clean.

**One line:** approve `neon/007`: the CV matches the approved mockup to the pixel in both themes at every checked width and category, every logo including Hermes, CapCut and the Codex tile is right, no-JS and reduced motion behave, and impeccable is clean 18 of 18.
