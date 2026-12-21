# Brief 006: Home

**Owner:** astra (builder)
**Branch:** astra/006, from `main` after brief 005 is merged
**Code reviewer:** neon. **Visual verdict:** opus (designer). **Merges:** Nik.

## Why this matters
Home is the first five seconds: who Nik is, the signature line, and the way to the CV and Contact. It has to look exactly like the approved mockup in both themes and at every width.

## Read first
`AGENTS.md`, `docs/PORTFOLIO-SPEC.md` (sections 2 to 7 and **11**), `DESIGN.md` (Home, signature line, motion), the mockup's Home screen and `docs/mockups/screens/home-*`.

## What to build
1. Hero "Hey, I'm Nik." with the accent period, the phone break "Hey," / "I'm Nik.", and the type sizes from the mockup's three breakpoint rules.
2. Tagline "Jack of all trades, master of a few."
3. The signature line (loops, then the straight line to the dot) as inline SVG with the fixed-size loops and dot and the stretching straight segment, drawing itself once on load; fully drawn and static under reduced motion and without JavaScript. Keep the end dot inside the page width at 390.
4. The approved intro (from the mockup, word for word) and the two buttons: primary "Read my CV" (`/cv`, second-accent fill per option 1) and secondary "Contact".
5. Sections use the shared `Reveal` from brief 005 where `DESIGN.md` says so.
6. Page styles in `src/app/home.css` only; shared tokens and components come from `globals.css` (do not edit it; if something shared is missing, stop and say so in the report).

## Out of scope
Shell, nav, footer, theme (005), other pages, new dependencies.

## Allowed files
`src/app/page.tsx`, `src/app/home.css`, `src/components/Signature.tsx` (new), `tests/home.spec.ts`, `reports/006-astra.md`, `reports/screens/006/**`.

## Dependencies
None.

## Done when
- Matches the mockup at 390, 768 and 1440 in both themes (screenshots in `reports/screens/006/` for opus).
- Signature draws once, never causes horizontal scroll, and is static under reduced motion and without JavaScript.
- `tests/home.spec.ts` covers: hero and tagline visible, buttons go to `/cv` and `/contact`, no horizontal scroll at 390, reduced motion leaves no running animation.

## Checks to run
- `npm run check` (all four Playwright projects).
- `npm run detect -- src/` and the rendered scan of `/` in both themes (spec section 11).
- Report every result, verbatim, in `reports/006-astra.md`.
