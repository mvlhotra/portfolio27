# Portfolio moodboard (Nik, 2026-12-20)

Goal: a bold, minimal, polished v1 that ships soon; project case studies are filled in later as projects ship. Don't over-deliberate: collect at most one or two more references, then settle the open decisions in one sitting and write the spec.

## What Nik has decided so far
- Positioning (the brief, not the headline copy): "Jack of all trades, master of a few."
- Style: bold and minimal, just polished. Large type, some line drawings, a little aesthetic motion.
- Accents: **#0A04BF** (deep blue) and **#FF7200** (orange), solid, with black/white where needed.
- Pages: Home, Work, CV, Contact.
- Avatar: a clay-style caricature that looks like Nik (he will send photos). Lower priority; v1 ships without it.

## Contrast facts for the accents (WCAG)
| | on black | on white |
|---|---|---|
| Blue #0A04BF | 1.8:1, fails: no blue text, lines or dots on dark | 11.8:1 |
| Orange #FF7200 | 7.7:1 | 2.7:1, fails for text |
White on blue 11.8:1. Black on orange 7.7:1. Orange on blue 4.3:1 (large text only).
So: on a dark base, blue can only appear as filled shapes with white text; on a light base, blue can be lines and text, and orange goes on fills.

## References
| Site | Take | Skip or adapt |
|---|---|---|
| https://decocode.cz/ (strongest fit) | Two accents with separate jobs (orange = loud: headline emphasis word, primary button; lime = signal: labels, dot, divider, tilted sticker). Huge tight display type (Inter Display ~112px, 600, about -10% tracking). Thin line drawings (big arc, long rules, outline buttons). Numbered sections ("01 / SELECTED WORK"). Near-black with a blue tint. | Our blue can't do lime's job on dark (see contrast). Mono labels: allowed only by a precise rule (nav, section index, project meta), never above every heading. |
| https://byintention.de/ | Type does the work (Suisse Int'l 72px, 600, slight negative tracking). One accent used sparingly. Black hero flipping to white sections. Big full-bleed work images with overlaid titles. Gentle fade-in on scroll. | Suisse is a paid font. |
| https://simibharaj.me/ | Unique look, animation, personality. | "It's a LOT": too maximal for v1. |
| https://www.joseadrianbuctuanon.dev/ | Clay caricature, color scheme, custom scrolling. | "A bit too much right now"; caricature idea saved for later. |
| https://jalovectadeas.cz/#brands | 8-bit branding (liked, not a direction). | |

## Decisions still open (settle in one sitting)
1. Base: dark (decocode) or light, or dark hero flipping to light sections (byintention)?
2. Typeface: free (e.g. a tight grotesk display face; note Inter/Space Grotesk etc. read as AI defaults unless used with intent) or paid (Suisse Int'l)?
3. Motion budget: subtle fade/slide on scroll plus one signature motion (e.g. a line drawing that draws itself), reduced-motion respected?
4. Work page v1: list the in-progress projects with status and one-liners, or hide Work until the first ships?
5. CV: web page from ~/career-pivot/resume/FACTS.md plus a PDF? Existing PDF or generated?
6. Domain, or the Vercel URL for Jan 1?
