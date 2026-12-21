# Brief 007: CV page and stack filter

**Owner:** neon (builder)
**Branch:** neon/007, from `main` after brief 005 is merged
**Code reviewer:** astra. **Visual verdict:** opus (designer). **Copy sign-off:** Nik reads the CV page before it merges. **Merges:** Nik.

## Why this matters
The CV is what a hiring manager actually reads. It must be accurate to the letter, scannable, and the stack filter at the top must feel good without ever hiding content or breaking for keyboard, reduced-motion or no-JavaScript visitors.

## Read first
`AGENTS.md`, `docs/PORTFOLIO-SPEC.md` (CV section, sections 6, 7 and **11**), `DESIGN.md` (CV layout, stack filter, logos, motion), the mockup's CV screen (its text is the source for the copy) and `docs/mockups/screens/cv-*`, `docs/mockups/logo-sources/README.md`.

## What to build
1. CV page in this order: title and summary with "Download PDF" (`/Nik-Malhotra-Resume.pdf`, already in `public/`), then **Stack**, then Experience, then Education. No Skills section.
2. Copy: exactly the mockup's CV text. Never name the provincial client; no number that is not in the resume PDF; no TypeScript or Next.js anywhere except the "Currently learning" group.
3. Stack data in `src/content/stack.ts`: the spec's seven groups, items and order (SQL included). Logos as one CV-only inline SVG sprite (never in the root layout), monochrome in the text color, hidden by clipping (not `display: none`); CapCut and Hermes as small PNG masks; REST APIs, Webhooks, API authentication and SQL as the fallback tile. Copy logo paths from the mockup, do not redraw.
4. Stack filter: seven real buttons with `aria-pressed`, default Languages; the sliding underline and staggered item reveal from `DESIGN.md`; the list height animates to fit the selected group (option B) and the inline height is cleared on finish, cancel, resize and reduced-motion change; no transforms under reduced motion. Without JavaScript the buttons are hidden and every group shows with its heading, using the `js` class from brief 005 (no `setState` in effects, no layout jump on load). On narrow screens the button strip scrolls inside itself; the page never scrolls sideways at any width (check 1024 too).
5. Page styles in `src/app/cv/cv.css`; do not edit `globals.css` (if something shared is missing, stop and say so).

## Out of scope
Shell and theme (005), Home (006), Contact (008), new dependencies.

## Allowed files
`src/app/cv/**`, `src/components/cv/**` (new), `src/content/stack.ts`, `src/content/cv.ts` (new, optional), `public/icons/**`, `tests/cv.spec.ts`, `reports/007-neon.md`, `reports/screens/007/**`.

## Dependencies
None.

## Done when
- Matches the mockup at 390, 768 and 1440 in both themes, plus one shot per category at 390 and 1440 (`reports/screens/007/` for opus).
- `tests/cv.spec.ts` covers: default Languages; click and keyboard switching; `aria-pressed` correct; with JavaScript disabled all seven groups show; reduced motion: no transition and no clipped list; no horizontal page scroll at 390, 1024 and 1440; Download PDF link points at the file; the page contains none of the forbidden names or skills.
- The copy matches the mockup word for word (the report lists any difference and why).

## Checks to run
- `npm run check` (all four Playwright projects).
- `npm run detect -- src/` and the rendered scan of `/cv` in both themes, including two non-default categories (spec section 11).
- Report every result, verbatim, in `reports/007-neon.md`.
