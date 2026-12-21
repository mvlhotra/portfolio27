# Brief 007 code recheck (fix round)

Reviewer: opus, standing in for astra on the code recheck. Target: `neon/007` at `9a9cbcb`, against astra's review of `30bb0b2` (`astra/review-neon-007:reviews/007-astra.md`). The fix round is six commits: `b427931`, `42e1c47`, `2dd0fc6`, `a2468f5`, `6efb826` and `9a9cbcb`. All checks and probes ran in `../portfolio-neon-007` against `next start` (port 3317 for probes, 3102 for the Playwright suite). I did not edit that worktree, and `git status --short` there stayed empty throughout. Probe scripts lived in a scratch directory outside both repos and are not committed.

**Merge verdict: Approve on code. All 7 findings are fixed and nothing regressed. It still needs Nik's copy sign-off, and a quick look at the two fix-round CSS changes, since the visual verdict predates them (see Open items).**

## Fix round

| # | Astra finding | Status | Fix |
|---|---|---|---|
| 1 | Failed filter chunk locks out six groups | Fixed | `b427931`, `a2468f5`: inline pre-hydration script in `src/app/cv/page.tsx` (capture-phase document `click` and `focusin`, toggles `aria-pressed` and `data-active`). `StackFilter` removes it in a layout effect and sets `data-stack-ready` |
| 2 | Rapid selections snap the height | Fixed | `42e1c47`: cleanup is scoped to the current height transition's `Animation` object (token plus `prevAnim` exclusion), with a `transitionend` fallback |
| 3 | Tab leaves focused label clipped | Fixed | `2dd0fc6`: `onFocus` scrolls the button into the strip (skipped during pointer down). At 1024 and up, a 10 px filter/track offset unclips the first outline |
| 4 | Forbidden-skills test misses whole labels | Fixed | `6efb826`: exact ordered per-group equality (hidden groups included), plus per-block regexes over individual labels and prose |
| 5 | Hidden no-JS lists and unscrollable strip pass | Fixed (small gap left, see N1) | `6efb826`: per-item `toBeVisible`, real `scrollLeft > 0` check at 390 and 1024, rendered-mark pixel checks, `#m-codex` reference check |
| 6 | Selected list replays without a click; reduced-motion underline transform | Fixed | `42e1c47`: `enter` is added only after a user selection and cleared when its animations finish. Under reduction, `.stack-ind` is `display: none` and the pressed `::after` paints the lead colour |
| 7 | Strip shifts during delayed hydration | Fixed | `b427931`: the inline script aligns the initial scroll before hydration (and again on `document.fonts.ready`). The `useState` initializer adopts any pre-hydration selection |

### Evidence per finding

All raw output below is copied from my probe runs (Playwright Chromium, production build).

**1. Blocked filter chunk.** I aborted only the chunk containing `data-ind-placed` (`3nbortslsu9mb.js`) and selected every group, alternating click, Enter and Space. Exactly one button stayed pressed, only the matching group was visible, all its names were visible, and the button stayed inside the strip.

```text
[blocked 390] chunk=3nbortslsu9mb.js htmljs=true initial= {"pressed":["languages"],"vis":["sg-languages"],"visNames":6,"ready":false,"placed":false}
  ai-and-automation via click: {"pressed":["ai-and-automation"],"vis":["sg-ai-and-automation"],"visNames":9,...} btnInStrip=true
  data-and-apis via Enter: {"pressed":["data-and-apis"],"vis":["sg-data-and-apis"],"visNames":9,...} btnInStrip=true
  languages via click: {"pressed":["languages"],"vis":["sg-languages"],"visNames":6,...} btnInStrip=true
  frameworks via Space: {"pressed":["frameworks"],"vis":["sg-frameworks"],"visNames":5,...} btnInStrip=true
  deployment-and-tools via click: {"pressed":["deployment-and-tools"],"vis":["sg-deployment-and-tools"],"visNames":7,...} btnInStrip=true
  content-creation via Enter: {"pressed":["content-creation"],"vis":["sg-content-creation"],"visNames":4,...} btnInStrip=true
  currently-learning via click: {"pressed":["currently-learning"],"vis":["sg-currently-learning"],"visNames":2,...} btnInStrip=true
```

1440 gave the same seven rows (6, 9, 9, 6, 5, 7, 4, 2 visible names, every `btnInStrip=true`). That adds up to all 42 items.

Fallback-to-hydration handoff, a new path I added: I held all chunks, clicked Content creation through the fallback, then released the chunks. The selection survived hydration, the indicator landed exactly under the button, and later React selections worked. A second run that logged console and page errors (Deployment and tools, last row) recorded none.

```text
[fallback->hydrate 390] before={"pressed":["content-creation"],"vis":["sg-content-creation"],"visNames":4,"ready":false,"placed":false}
  after={"pressed":["content-creation"],"vis":["sg-content-creation"],"visNames":4,"ready":true,"placed":true} ind={"indL":134,"indW":122,"btnL":134,"btnW":122}
  then frameworks={"pressed":["frameworks"],...,"ready":true,"placed":true}
  back to content={"pressed":["content-creation"],...,"ready":true,"placed":true}
[fallback->hydrate 1440] ... ind={"indL":735,"indW":122,"btnL":735,"btnW":122}
held chunks, Deployment clicked, released at 390: {"pressed":["deployment-and-tools"],"active":["sg-deployment-and-tools"],"scroll":396} console/page errors: none
```

**2. Rapid clicks.** From Languages, I clicked AI, then Currently learning about 95 to 100 ms later, sampling wrapper height every frame. There was no snap: after the second click the height holds for one frame, then eases down to the target, and the inline height and `.sizing` are cleared at the end. Before the fix, astra measured 137 to 48 px in 13 ms.

```text
[rapid 1440] gap=99ms second=mouse
  height changes: [[66,109],[82,120],[99,128],[149,106],[166,88],[183,75],[199,66],[216,60],[232,55],[250,53],[265,51],[283,50],[300,49],[316,48]]
  maxFrameJump=22px   final inline= ["","stack-groups"]
[rapid 1024] gap=100ms second=mouse
  height changes: [[65,109],[82,120],[99,128],[149,106],[166,88],[182,75],[199,66],[215,60],[232,55],[249,53],[266,51],[282,50],[299,49],[316,48]]
  maxFrameJump=22px   final inline= ["","stack-groups"]
[rapid 390] gap=99ms second=dispatch(offscreen)
  height changes: [[48,173],[66,196],[82,214],[99,227],[149,178],[166,139],[182,109],[199,88],[216,74],[232,65],[249,58],[266,54],[282,52],[299,50],[316,49],[332,48]]
  maxFrameJump=49px   final inline= ["","stack-groups"]
```

At 390 the Currently learning button is off-strip, so the second click was a dispatched click rather than a mouse click. The 49 px step is the first frame of the eased 260 ms descent from 227 px, not a snap. The suite's test at `tests/cv.spec.ts:342` now asserts an intermediate height after the cancel (`midSecond.height > target + 4`) and the eventual cleanup.

**3. Tab and Shift+Tab geometry.** I started from Download PDF without selecting anything. In the rows below, `clipL` and `clipR` are pixels of the focused button (including the outline) outside the strip, and `vpR` is pixels past the viewport. Selection stayed on Languages throughout.

```text
[tab 390]
  Tab ai 0/0/0 scroll 0 · data 0/0/0 scroll 0 · languages 0/0/0 scroll 19 · frameworks 0/0/0 scroll 130
      deployment 0/0/0 scroll 311 · content 0/0/0 scroll 453 · learning 0/0/0 scroll 604
  Shift+Tab content 0/0/0 604 · deployment 0/0/0 481 · frameworks 0/0/0 369 · languages 0/0/0 267
      data 0/0/0 143 · ai 0/0/0 0            pressed=languages on every row
[tab 1024]
  Tab: all seven 0/0/0, scroll 0 until learning (58) · Shift+Tab: all 0/0/0, back to 0 on ai
      pressed=languages on every row
```

(Condensed from the raw JSON rows, for example `{"cat":"frameworks","clipL":0,"clipR":0,"vpR":0,"scroll":130,"pressed":"languages"}`.) Before the fix, astra measured Frameworks 92 px out at 390 and Currently learning 58 px out at 1024.

**4. Forbidden-skill substitution.** I put a rewriting proxy in front of `next start` and ran neon's own test (`contains none of the forbidden names...`) through it, rewriting both the HTML and the client chunk so hydration stays consistent.

```text
control (no rewrite)                                  1 passed
first Frameworks item  Ruby on Rails -> Shopify       1 failed  > 946 | expect(audit.groups).toEqual(   - "Ruby on Rails", + "Shopify"
first Frameworks item  Ruby on Rails -> TypeScript    1 failed  (same assertion)
first Frameworks item  Ruby on Rails -> Next.js       1 failed  (same assertion)
hidden group item      Postman -> Shopify / TypeScript / Next.js   1 failed each (same assertion)
summary prose          "my own business" -> "my own Shopify business"   1 failed  > 961 no Shopify
experience bullet      "Ruby on Rails, React" -> "TypeScript, React"    1 failed  > 964 no TypeScript outside Currently learning
```

**5. No-JS visibility and the strip.** Direct probe with JS disabled:

```text
[jsoff 390]  {"names":42,"visible":42,"headings":7,"filterShown":"none","overflow":0}
[jsoff 1024] {"names":42,"visible":42,"headings":7,"filterShown":"none","overflow":0}
[jsoff 1440] {"names":42,"visible":42,"headings":7,"filterShown":"none","overflow":0}
```

Mutation runs of neon's tests through the proxy, with a stylesheet injected into `<head>`:

```text
@nojs  control                                 1 passed
@nojs  .stack-list .nm{visibility:hidden}      1 failed  > 1067 | await expect(names.nth(i)).toBeVisible();
@nojs  .stack-list{display:none}               1 failed  > 1062 | ul.stack-list toBeVisible
@nojs  .stack-list{opacity:0}                  1 passed   <- see N1
@nojs  .stack-list{color:transparent}          1 passed   <- see N1
strip  control                                 1 passed
strip  .stack-filter{overflow:clip!important}  1 failed  > 804 | lastRight <= filterRight
marks  control                                 1 passed
marks  .logo-mask{background:transparent}      1 failed  > 316 | maskStyles.capcut.matchesText
marks  Codex mask="url(#m-codex)" removed      1 failed  > 251 | codexRectMask toBe "url(#m-codex)"
```

**6. Enter replay and reduced motion.** Under reduced motion, I pressed AI and held the mouse down. Then I switched reduction off.

```text
[reduced] pressing {"btn":"none","active":true}
  after select {"ind":["none","none"],"pressedAfterBg":"rgb(10, 4, 191)","pressedAfterTransform":"none","liTransforms":["none"],"enter":"stack-group","anims":0}
  after reduce off +60ms {"running":0,"zeroOpacityRows":0,"cls":"stack-group"}
[normal] frameworks class at 30ms="stack-group enter" at 830ms="stack-group"
  back from Work +60ms {"pressed":"frameworks","cls":"stack-group","running":0,"zero":0}
```

That shows zero transforms while pressing and on the underline, no replay after switching reduction off, the `enter` class cleared after the reveal, and no replay on return from Work.

**7. Delayed hydration.** Fonts were settled and every chunk was held, then released. The strip scroll and the pressed label did not move, and at 320 the label sits inside the viewport (right edge 300 of 320).

```text
[hydrate 320] held={"scroll":89,"btnL":198,"btnR":300,"vw":320,"expY":968,"pressed":"languages","ready":false}
             after={"scroll":89,"btnL":198,"btnR":300,"vw":320,"expY":980,"pressed":"languages","ready":true}
[hydrate 390] held={"scroll":19,"btnL":268,"btnR":370,"vw":390,"expY":913,"pressed":"languages","ready":false}
             after={"scroll":19,"btnL":268,"btnR":370,"vw":390,"expY":925,"pressed":"languages","ready":true}
```

The 12 px `expY` change is not a layout shift. I traced it: `html` gains `rv-on` on hydration, and the below-fold Experience section takes the shared reveal `transform: translateY(12px)` from `src/app/globals.css:628-631` (a transform, so nothing reflows). That reveal predates this brief and is unchanged by it. Before the fix, astra measured a 19 px strip move at 390 and 89 px at 320.

## New findings

None block merge. Ranked:

**N1 (Low, tests). The no-JS visibility test still passes when lists are painted invisibly.** `tests/cv.spec.ts:1062-1068` relies on Playwright's `toBeVisible`, which treats `opacity: 0` and `color: transparent` as visible. Both mutations above passed. The common breakages (`display: none`, `visibility: hidden`) are caught, which is what astra's finding asked for. If you want it airtight, also assert computed `opacity` on `.stack-list` and its ancestors, and a non-transparent `color` on `.nm`.

**N2 (Nit, maintainability). The strip-scroll logic exists twice.** It lives once in the 3 KB minified string `stackInitScript` (`src/app/cv/page.tsx:17`) and once in `scrollButtonIntoView` (`src/components/cv/StackFilter.tsx`). The string is not type-checked or linted as code. A future change to padding or alignment has to be made in both places, or the pre-hydration and hydrated positions will disagree (that disagreement is exactly what finding 7 was). Worth a comment cross-referencing the two, or a shared constant for the 20 px pad.

**N3 (Nit, test robustness, plausible not observed). The rapid-click test depends on wall-clock waits.** `tests/cv.spec.ts:366,387` makes its mid-transition assertions after `waitForTimeout(85)` and `waitForTimeout(45)` inside a 260 ms transition. On a loaded CI machine, the click round-trips could push the second sample past the end of the transition, and `midSecond.sizing` would be false. It passed in all four projects in my run. Driving the time with `document.getAnimations()` / `currentTime` would remove the dependence.

## Checks and real output

`PRIVACY_EMAIL=<address read from public/Nik-Malhotra-Resume.pdf in memory, never printed> npm run check`, exit 0:

```text
✓ Types generated successfully
> tsc --noEmit
> eslint
✓ Compiled successfully in 122ms
✓ Generating static pages using 7 workers (6/6) in 147ms
Running 152 tests using 5 workers
  152 passed (18.1s)
```

That is up from 136 tests at `30bb0b2`.

- `git diff --check main...neon/007`: exit 0, no output.
- Fix-round paths (`git diff --name-only 30bb0b2..neon/007`): `reports/007-neon.md`, six `reports/screens/007/*.png` (two new focus captures), `src/app/cv/cv.css`, `src/app/cv/page.tsx`, `src/components/cv/StackFilter.tsx`, `tests/cv.spec.ts`. There are no shared CSS, layout, nav or dependency changes, and no em dashes in the fix-round diff (count 0).
- `npm run --silent detect -- src/`: exit 0 (the regex-only scan diagnostic, no findings).
- `npm run --silent detect -- http://127.0.0.1:3317/cv` against `next start`: exit 0, no output.

## Open items

- The visual verdict (`reviews/007-opus-visual.md`) was given on `30bb0b2`. The fix round changed two visible things: the 10 px left offset of the filter and track at 1024 and up (`cv.css:255-265`), and the reduced-motion underline, which now paints the pressed `::after` instead of the moving indicator. Text position is unchanged by the offset, by construction. I did not re-judge the screenshots for this code recheck, so a quick visual glance at `cv-stack-focus-dark-1024-first.png` and a 1440 capture is advisable.
- Nik's copy sign-off is still outstanding, as astra noted.
- No physical touch device was tested, only Chromium emulation.
