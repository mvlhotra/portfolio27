# DESIGN.md

Direction for Nik Malhotra's portfolio, v1. The spec (`docs/PORTFOLIO-SPEC.md`) says *what*; this file says *how it looks*. Where this file and the spec disagree, the spec wins and the designer fixes this file. impeccable is the anti-slop filter; `npm run detect` on the rendered page is the gate.

Status: draft for Nik's approval. Written by opus (designer) on 2026-12-20; updated the same day with Nik's answers (tagline, toggle, links, CV PDF) and with what the mockup showed. A throwaway mockup is at `docs/mockups/index.html` (screenshots in `docs/mockups/screens/`). Nothing here is built in `src/` yet.

---

## 1. Who it is for and the 5-second job

| | |
|---|---|
| Visitor | Hiring managers and engineers at AI and e-commerce software companies, arriving from a resume or LinkedIn link. Desktop and phone. They skim in under a minute. |
| Mode | Experience (impeccable): the person is the artifact; chrome recedes. |
| In 5 seconds they must get | 1. This is Nik ("Hey, I'm Nik."). 2. What he does (tagline + one-line intro). 3. Where to go next: the CV, or email. |
| Read of the site itself | Careful, intentional work: nothing misaligned, nothing broken at any width or in either theme. |
| What it must never feel like | A template. If the name were swapped, the hero wordmark, the signature line and the color logic must still make it Nik's. |

Settled by Nik (2026-12-20): the tagline, the theme toggle (defaults to the system setting, remembers the choice), the GitHub and LinkedIn URLs, and the CV PDF at `/Nik-Malhotra-Resume.pdf` (phone number removed). No phone number appears anywhere on the site. Still open: the intro wording and the Trading Command Center one-liner.

---

## 2. References

| Site | Take | Reject |
|---|---|---|
| decocode.cz (closest) | Two accents with separate jobs. Huge, tight display type as the hero. Thin line drawings and long rules as the only ornament. Dark default with a theme toggle. | Numbered section labels ("01 / Selected work") on every block. Mono labels. Services-agency structure (disciplines, process steps). Studio renders as cards. |
| byintention.de (second) | Type does the work; one accent used sparingly. Plain nav, no decoration. | Paid font (Suisse). Looping client-logo strip. Dash-prefixed section labels. Cookie banner. Scroll fade-ins on every block. |
| simibharaj.me | Personality is allowed. | Maximal motion and layout ("It's a LOT"). |

---

## 3. Real content (lengths the layout must hold)

All copy below is either already on the site, from `~/career-pivot/resume/FACTS.md`, or marked `[Nik to fill]`. No invented claims.

| Slot | Content | Length rule |
|---|---|---|
| Hero | `Hey, I'm Nik.` | Fixed. The period is the lead accent color. |
| Tagline | `Jack of all trades, master of a few.` (Nik, 2026-12-20; may change later) | Max 60 characters; the layout was also tested at 60. |
| Intro (today's copy, Nik to confirm) | `Full-stack developer with 4+ years in B2B software and 3 years working with e-commerce brands. I build integrations and AI workflows, based in Toronto.` | Max 3 sentences, max 40ch per line on Home. |
| Currently building | `Currently building: Quiet Layer, a K-beauty store with an AI support agent` | One line at 1440, wraps at 390. Links to `/work`. |
| Work line | `In progress: Quiet Layer, a K-beauty store with an AI support agent, and Trading Command Center [Nik to fill: one-line description].` | No results, no numbers. |
| Longest CV title | `Intermediate Software Developer, Team Lead` (42 chars) | Must not wrap mid-word at 390. |
| Longest CV org line | `Accenture, Business Integration Architecture Analyst` | Wraps at 390, no truncation. |
| CV client naming | "a provincial workers' compensation board" | Never name the client (FACTS.md). |
| Email | `[email removed]` | |
| Links | GitHub `https://github.com/mvlhotra`, LinkedIn `https://linkedin.com/in/mvlhotra` | Text links labelled `GitHub` and `LinkedIn`, no icons. |
| CV download | `/Nik-Malhotra-Resume.pdf` (in `public/`, phone number removed) | Label `Download PDF`. |
| Phone | None, anywhere. | |
| CV body | The PDF text, verbatim, with the CV page's own sentence-case skill labels. | Never name the provincial client (the PDF already doesn't). |

---

## 4. Color tokens

Theme selection: `:root` holds dark values; light values apply under `@media (prefers-color-scheme: light)` when no choice is stored, and under `:root[data-theme="light"]` when stored. `:root[data-theme="dark"]` forces dark. A blocking inline script in `<head>` sets `data-theme` from `localStorage` before first paint, so there is no flash of the wrong theme. `color-scheme` is set to match (`dark` / `light`).

### Dark (default when the system is dark)

| Token | Hex | Job |
|---|---|---|
| `--bg` | `#0E0E12` | Page background (near-black, faint blue tint, a nod to the blue accent). |
| `--surface` | `#18181E` | Only behind the theme toggle's selected option and `<code>` if ever used. Not for cards. |
| `--text` | `#F3F1EC` | All body text, headings, nav. |
| `--muted` | `#B4B0A8` | Secondary text only: dates, footer meta, the tagline. Never body paragraphs. |
| `--rule` | `#3A3A42` | Hairline rules (decorative, see note). |
| `--lead` | `#FF7200` | Lead accent: links, hero period, signature line, current-nav underline, primary button fill. |
| `--on-lead` | `#000000` | Text on `--lead` fills. |
| `--support` | `#0A04BF` | Support accent: large solid fills only (Work panel, text selection). |
| `--on-support` | `#FFFFFF` | Text on `--support` fills. |
| `--focus` | `#FF7200` | Focus ring. |

### Light (default when the system is light)

| Token | Hex | Job |
|---|---|---|
| `--bg` | `#F6F7F9` | Page background: a cool near-white that mirrors the dark theme's faint blue tint, and still keeps the orange fill from vibrating against pure white. (Was `#FAF8F4`; impeccable flagged warm cream as the reflex AI surface, and it was.) |
| `--surface` | `#E9EBEF` | Same limited job as dark. |
| `--text` | `#111116` | All body text, headings, nav. |
| `--muted` | `#53545C` | Secondary text only. |
| `--rule` | `#C9CCD3` | Hairline rules (decorative). |
| `--lead` | `#0A04BF` | Lead accent: links, hero period, signature line, current-nav underline, primary button fill. |
| `--on-lead` | `#FFFFFF` | Text on `--lead` fills. |
| `--support` | `#FF7200` | Support accent: large solid fills only (Work panel, text selection). |
| `--on-support` | `#000000` | Text on `--support` fills. |
| `--focus` | `#0A04BF` | Focus ring. |

### Measured contrast (WCAG 2.x relative luminance, computed, not estimated)

| Pair | Dark | Light | Use allowed |
|---|---|---|---|
| `--text` on `--bg` | 17.06 | 17.56 | All text |
| `--text` on `--surface` | 15.66 | 15.77 | All text |
| `--muted` on `--bg` | 8.91 | 7.02 | All text (kept well above 4.5 on purpose) |
| `--muted` on `--surface` | 8.18 | 6.31 | All text |
| `--lead` on `--bg` | 7.03 | 10.99 | All text, lines, focus ring |
| `--lead` on `--surface` | 6.45 | 9.87 | All text, focus ring |
| `--on-lead` on `--lead` | 7.66 (black on orange) | 11.78 (white on blue) | Button labels |
| `--on-support` on `--support` | 11.78 (white on blue) | 7.66 (black on orange) | All text in the Work panel |
| `--support` on `--bg` | 1.64 | 2.56 | **Fills only, never text or lines.** A fill this size has no 3:1 duty: it carries no information by its edge. |
| `--rule` on `--bg` | 1.71 | 1.50 | **Decorative only.** Never the sole boundary of anything clickable. |
| `--lead` on `--support` | 4.30 | 4.30 | **Banned** (fails body text; not worth the large-text exception). |
| `--text` on `--lead` | 2.43 (dark text token on orange is light) | 1.60 | **Banned.** Use `--on-lead`. |
| Button hover fill: `--bg` on `--text` | `#000000` on `#F3F1EC` = 18.60 | `#FFFFFF` on `#111116` = 18.82 | Primary button hover |

Spec reference values, re-measured: blue on black 1.78, orange on white 2.74, orange on blue 4.30.

### Color rules
- Dark: orange is the only colored text or line. Blue appears only as a solid fill carrying white text, or as `::selection` background (white text). Never blue text, blue lines, blue dots, blue borders on dark.
- Light: blue is the only colored text or line. Orange appears only as a solid fill carrying black text, or as `::selection` background (black text). Never orange text, orange lines, orange dots on light.
- Per page, the lead accent appears on at most: links, the hero period (Home), one drawing, the current-nav underline, one primary button. Everything else is `--text` or `--muted`.
- Solid colors only. No gradients, no opacity tints of the accents, no `rgba()` hairlines (use `--rule`).

---

## 5. Typography

**Family: Archivo (Google Fonts, SIL Open Font License), variable, weights 400 to 800, width axis `wdth` 62 to 125.** Already loaded via `next/font/google` in `src/app/layout.tsx`, so it costs no new dependency. Reason: the hero is the identity, and it has to run very large and tight. Archivo's width axis lets "Hey, I'm Nik." sit on one line at 1440 at about 194px without the letterforms looking stretched, and the same family at normal width and 400 weight is a plain, readable grotesque for CV body text. It is a sturdy grotesque in the decocode lane without being one of the default AI picks (Inter, Space Grotesk, Geist and the rest), and keeping it means the change is the system, not a font swap.

Load: `subsets: ["latin"]`, `axes: ["wdth"]`, `display: "swap"`. No second family.

| Role | Size 390 | Size 768 | Size 1440 | Weight | Width (`font-stretch`) | Tracking | Line height |
|---|---|---|---|---|---|---|---|
| Display (Home hero only) | 76px | 128px | 194px | 800 | 80% | -0.04em | 0.9 |
| h1 (page title) | 52px | 80px | 112px | 800 | 80% | -0.03em | 0.95 |
| h2 (CV sections, Work panel line) | 26px | 30px | 36px | 700 | 90% | -0.015em | 1.15 |
| h3 (CV role title) | 19px | 20px | 20px | 700 | 100% | -0.005em | 1.3 |
| Lead (Home intro) | 20px | 22px | 24px | 400 | 100% | 0 | 1.4 |
| Body | 18px | 18px | 18px | 400 | 100% | 0 | 1.55 |
| Small (meta, footer, dates, toggle) | 15px | 15px | 15px | 400 | 100% | 0.005em | 1.45 |
| Button / nav | 16px | 16px | 16px | 600 | 100% | 0 | 1 |

Implementation: `clamp()` between the 390 and 1440 values is allowed (e.g. display `clamp(76px, 13.5vw, 194px)`) as long as the three checkpoints are hit within 4px.

Rules:
- Hero: one line at widths of 1024px and up; two lines (`Hey, I'm` / `Nik.`) below that. Never three lines, never a hyphen. `I'm` and `Nik.` never split from their neighbor (`white-space: nowrap` on `I'm Nik.` at 1024 and up).
- Nothing smaller than 15px. Body measure max 64ch; Home intro max 40ch.
- Sentence case everywhere. No uppercase headings, no `text-transform: uppercase` anywhere.
- CV dates use `font-variant-numeric: tabular-nums`.
- **Mono: not used in v1.** No mono labels, nav, buttons or numbers. If a code sample ever ships, it uses the system mono stack inside `<code>` only.

---

## 6. Spacing, grid, widths

Spacing scale (use only these): `--space-1` 4px, `--space-2` 8px, `--space-3` 12px, `--space-4` 16px, `--space-5` 24px, `--space-6` 32px, `--space-7` 48px, `--space-8` 64px, `--space-9` 96px, `--space-10` 128px, `--space-11` 192px.

| | 390 (0 to 639px) | 768 (640 to 1023px) | 1440 (1024px and up) |
|---|---|---|---|
| Columns | 4 | 8 | 12 |
| Column gap | 16px | 24px | 32px |
| Side gutter (`--gutter`) | 20px | 32px | 64px |
| Max content width | 100% | 100% | 1312px, centered |
| Reading column | full width | 6 of 8 cols | cols 1 to 8 (max 64ch) |
| Section gap | 64px | 96px | 128px |

Radius: `0` everywhere. Shadows: none. Borders: only `--rule` hairlines named in section 7 and button outlines.

---

## 7. Page layouts

### Site shell
| | 390 | 768 | 1440 |
|---|---|---|---|
| Header | Row 1: "Nik Malhotra" (16px, 700). Row 2: nav Home, Work, CV, Contact, left aligned, 44px tap height, 20px between items. Padding 16px top. | One row: name left, nav right. Padding 24px top. | Same as 768, padding 32px top. |
| Current page | 2px `--lead` underline, 6px below the baseline, full word width. `aria-current="page"`. Text stays `--text`. | same | same |
| Non-current nav | `--text` (not muted). | same | same |
| Footer | 1px `--rule` line across the content width. Below it, stacked: `[email removed]`, GitHub, LinkedIn (links, small size), then the theme toggle. Padding 32px top, 32px bottom. | One row: links left, toggle right. | Same as 768, padding 48px. |
| Theme toggle | Text-only segmented control: `System  Light  Dark`, see section 10. | | |

### Home `/`
Vertical order: hero, tagline, signature line, intro, currently-building line, buttons.

| | 390 | 768 | 1440 |
|---|---|---|---|
| Hero | 2 lines, starts 48px below header. | 2 lines, 64px below header. | 1 line, 96px below header, `margin-left: -0.04em` optical alignment. |
| Tagline | `--muted`, lead size, 12px below hero. | same, 16px below. | same, 24px below, cols 1 to 8. |
| Signature line | Full content width, 32px below tagline. | 48px below. | 64px below. |
| Intro | Lead size, `--text`, 32px below line. | cols 1 to 6. | cols 1 to 6, 48px below line. |
| Currently building | Small size; the project name is a link. 24px below intro. | same | same |
| Buttons | Stacked, full width: primary "Read my CV" (`/cv`), secondary "Contact" (`/contact`). 32px below. | Side by side, left aligned. | Side by side, left aligned, 48px below. |
| Page bottom | 64px before footer. | 96px | 128px |

The whole first screen at 1440x900 shows hero, tagline, line, intro and buttons without scrolling. At 390x844 hero, tagline, line and intro are above the fold.

### Work `/work`
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title | h1 "Work", 48px below header. | 64px | 96px |
| Panel | Full-bleed (edge to edge, ignores gutter) block of `--support` fill, padding 48px 20px. Inside: h2-size line `Coming soon, stay tuned.` in `--on-support`, then the Work line (body size, `--on-support`). Then the static "unfinished line" drawing (section 8) in `--on-support`. | Padding 64px 32px. | Spans content width (not full-bleed), padding 96px 64px; text in cols 1 to 8. |
| Below | Small `--muted` line: `Want the details now? Email [email removed].` (email is a link). 32px below panel. | same | same |

### CV `/cv`
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title row | h1 "CV", then primary button "Download PDF" below it, full width. | h1 left, button right, baseline aligned. | same as 768. |
| Summary | 2 to 3 sentences from FACTS.md, body size, 32px below. | cols 1 to 6. | cols 1 to 8. |
| Sections | h2 Experience, Education, Skills. Each section starts with a 1px `--rule` line, 24px above the h2. | same, 32px | same, 48px |
| Role entry | Stacked: dates (small, `--muted`, tabular), h3 title, org line (`--muted`), bullets (body). 32px between entries. | same | Two columns: cols 1 to 3 dates + org; cols 4 to 11 title + bullets. 48px between entries. |
| Skills | Plain comma-separated lines grouped by label (e.g. "Languages and frameworks: ..."). No bars, chips, logos or ratings. | same | cols 4 to 11. |

Content comes only from Nik's PDF and FACTS.md. Not listed as skills: TypeScript, Next.js, Shopify.

### Contact `/contact`
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title | h1 "Contact". | | |
| Email | `[email removed]` as a link at h2 size, `--lead`, underlined. 32px below title. | 48px | 48px |
| Line | `Email is the fastest way to reach me.` body, 16px below. | | |
| Links | GitHub, LinkedIn as text links (URLs in section 3), one per line, 32px below. | One row, 32px apart. | same |

### 404
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title | h1 `Page not found.` (period in `--lead`). | | |
| Drawing | The "broken line" (section 8), full content width, 32px below. | 48px | 64px |
| Copy | `This address doesn't lead anywhere.` then links: Home, Work, CV. | | |
| Rendering | Server-rendered HTML, status 404. | | |

---

## 8. Line drawings

What they are: single SVG strokes, `fill: none`, `stroke: var(--lead)`, `stroke-linecap: round`, `stroke-linejoin: round`, `vector-effect: non-scaling-stroke`, `aria-hidden="true"`. No illustrations, icons or filled shapes, except the one end dot.

| Drawing | Where | Description | Motion |
|---|---|---|---|
| Signature line | Home only (the one signature) | "Jack of all trades, master of a few": a loose stroke that loops three times on the left, then runs straight and taut to the right edge, ending in a filled dot (r 6 in viewBox units, `fill: var(--lead)`). | Draws once on load (section 9). |
| Unfinished line | Work panel | The same straight segment, stopping at 60% of the width, ending in an open circle (r 6, stroke only). Stroke color `--on-support`. | Static. |
| Broken line | 404 | The straight segment with a 48-unit gap at 50% width, the right half dropped 12 units lower. | Static. |
| Hairline rules | Footer top, CV section tops | 1px `--rule`. Not drawings; listed so nothing else gets one. | Static. |

Construction (revised after the mockup). One scaled viewBox made the loops and the end dot shrink with the screen: at 390 the dot was under 2px. So the SVG has **no viewBox**: user units are pixels, the loops keep a fixed size, and only the straight run stretches.

- SVG: `width: calc(100% - 8px)`, `overflow: visible`, height 120px at 1024 and up, 72px below.
- Loops: one `<path pathLength="1">` in a `<g>`, scaled `0.6` below 1024 (`vector-effect: non-scaling-stroke` so the stroke width does not shrink with it):
```
M4 72 C 30 20, 96 18, 104 58 C 110 94, 62 102, 58 72 C 54 40, 112 26, 146 50 C 172 68, 156 92, 138 84 C 118 74, 150 44, 196 54 C 236 62, 262 60, 300 60
```
- Straight run: `<line pathLength="1" x1="300" y1="60" x2="100%" y2="60">` at 1024 and up; `x1="180" y1="36"` below (two elements, one shown per breakpoint).
- End dot: `<circle cx="100%">`, `cy` 60 / 36, `r` 6 at 1024 and up, 5 below.
- Unfinished line (Work): same no-viewBox approach, 24px tall: `<line x1="3" x2="60%">` and an open `<circle cx="60%" r="6">` nudged `translateX(6px)` so the line meets its edge. 60% of the panel's text column, not the panel.
- Broken line (404): same approach, gap at 50%.

The designer re-checks the rendered loops at the verdict; the builder may not redraw them.

| Stroke width | Dark | Light |
|---|---|---|
| Signature, unfinished, broken (at 1024 and up) | 2px (orange on near-black reads heavier, so no thicker) | 2.5px (blue on off-white reads lighter) |
| Same, below 1024 | 1.5px | 2px |
| Hairline rules | 1px | 1px |

---

## 9. Motion budget

Everything is CSS. No motion library, no JavaScript-driven animation, nothing that hides content if CSS or JS fails.

| What moves | Duration | Easing | Trigger |
|---|---|---|---|
| Signature loops draw (`pathLength="1"`, `stroke-dasharray: 1`, `stroke-dashoffset` 1 to 0) | 550ms, 250ms delay | `cubic-bezier(0.5, 0, 0.75, 0.6)` (speeds up into the run) | Page load, once. Not on client-side navigation back to Home if it already ran in this session (optional; if not trivial, accept replay). |
| Signature straight run draws (same technique) | 850ms, starts at 800ms | `cubic-bezier(0.25, 0.7, 0.3, 1)` (settles at the end) | Same as above |
| Signature end dot appears (opacity 0 to 1) | 200ms, starts at 1650ms | `ease-out` | Same as above |
| Link underline thickness 1px to 2px | 150ms | `ease-out` | Hover |
| Button fill change | 150ms | `ease-out` | Hover |
| Button press (`translateY(1px)`) | 80ms | `ease-out` | Active |

Not in v1: scroll reveals (the spec allows them; the designer cuts them because Home is one screen and the CV must be scannable at once; Nik to confirm), page transitions, theme-change transitions (theme switches instantly), parallax, cursor effects, looping or pulsing anything, scroll-jacking.

`@media (prefers-reduced-motion: reduce)`: `animation: none` and `transition: none` on everything; the signature line renders fully drawn with the dot visible.

---

## 10. Components (the complete set)

Nothing outside this list ships. Focus ring for every interactive element: `outline: 2px solid var(--focus); outline-offset: 3px;` on `:focus-visible` only.

| Component | Default | Hover | Focus-visible | Active | Notes |
|---|---|---|---|---|---|
| Text link (in copy) | `--lead`, underline 1px, `text-underline-offset: 0.2em` | underline 2px | ring | color `--text` | The only link style in body copy. |
| Nav link | `--text`, no underline; current: 2px `--lead` bar | 2px `--text` underline (non-current) | ring | | 44px min tap height. |
| Footer link | `--text`, small, underline 1px `--text` | underline 2px | ring | color `--lead` | |
| Primary button | Fill `--lead`, label `--on-lead`, 600 16px, padding 16px 24px, min height 48px, radius 0, no border | Fill `--text`, label `--bg` (18.6 / 18.8:1) | ring | `translateY(1px)` | Max one per page: Home "Read my CV", CV "Download PDF". |
| Secondary button | Transparent, label `--text`, 1.5px `--text` border, same size as primary | Fill `--text`, label `--bg` | ring | `translateY(1px)` | Home "Contact" only. |
| Theme toggle | `role="radiogroup"` `aria-label="Theme"`; three text buttons `System` `Light` `Dark` (small size, `--text`), 44px tap height. Selected: `--surface` fill + 2px `--lead` underline, `aria-checked="true"`. | underline 1px | ring | | Defaults to `System` (follows `prefers-color-scheme`). Stores Light or Dark in `localStorage` and restores it before first paint; `System` clears it. Arrow keys move between options. Lives in the footer (placement is an open question, section 13). |

Buttons and links never look alike: buttons are filled or outlined blocks; links are underlined text. Nothing that is not clickable is underlined, filled with an accent or outlined.

Copy labels (final): `Read my CV`, `Contact`, `Download PDF`. Banned labels in section 11.

---

## 11. Banned on this site

From the designer role, applied here:
- Gradients anywhere (backgrounds, buttons, text), gradient text, glow, neon edges, background grids, blobs, waves.
- Glass, backdrop blur, shadows, rounded corners, borders around blocks, boxes inside boxes, a colored stripe on one side of anything.
- Small all-caps labels, numbered section labels ("01 / ..."), pills and badges ("NEW", "AI", "Open to work"), "available" or "live" dots, emoji, icons of any kind (including social icons), monospace.
- Card grids, three equal columns, testimonial blocks, logo strips, metric cards, skill bars, tech-stack icon rows.
- Copy: "Get Started", "Learn More", "Unlock", "Seamless", "Powerful", "Leverage", "Hire me", "Let's build something", "passionate". Any number not in FACTS.md. Em dashes.
- Motion: scroll fade-ins, typewriter or cycling hero text, blinking cursors, scroll-down arrows, anything looping.
- Fonts: any family other than Archivo.

Specific to this site:
- Blue text, blue lines or blue small shapes on dark. Orange text, orange lines or orange small shapes on light.
- More than one line drawing that animates. Any drawing on CV or Contact.
- More than one primary button per page.
- Placeholder avatar, initials circle, or a photo (the clay avatar is out of scope for v1).
- Muted gray for body paragraphs or nav.

---

## 12. Cut list (today's site, before anything is restyled)

| Today | Action |
|---|---|
| `/projects` and `/projects/[slug]` routes, "Projects" nav label | Replace with `/work` and redirects (spec). Keep `src/content/projects.ts`. |
| All `.project-*` CSS, the `::after { inset: -9px 0 }` hit-area hacks, `cursor: pointer` overrides | Delete with the project pages. |
| Orange period as the current-nav marker (`::after { content: "." }`) | Replace with the 2px underline. The period stays only in the hero and 404 title. |
| Muted gray nav links and muted link underlines (`border-bottom: 1px solid var(--muted)`) | Replace with the link and nav specs in section 10. |
| `--accent: #ff6a1a` | Replace with `--lead` / `--support` per theme (`#FF7200`, `#0A04BF`). |
| Single dark theme, `--bg #0b0b0a` / `--text #f2eee8` / `--muted #9c968e` | Replace with the two token sets in section 4. |
| `rgba(242, 238, 232, 0.14)` hairlines | Replace with `--rule`. |
| `@media (max-width: 560px)` one-off breakpoint | Replace with 640 / 1024 breakpoints. |
| Reduced-motion block that only kills `transition` | Extend to `animation` and render the signature line fully drawn. |
| CV page "coming soon" copy | Replace with the web CV (spec step 4). |
| Footer with email only | Replace with the footer spec (email, links, toggle). |
| Body `font-size: 18px` without a scale | Replace with section 5. |

`npm run detect -- src/` on today's code (2026-12-20): no findings, regex-only scan (10 files); the rendered-page scan was not run for this direction doc.

---

## 13. Open questions for Nik (compare them in the mockup)

Open `docs/mockups/index.html` in a browser. The grey dashed bar at the top is the mockup's own controls, not part of the design. Each choice is in the URL, so a link reproduces a view.

| Question | A (as written above) | B |
|---|---|---|
| Second accent (`?accent=`) | `a`: the support color fills the Work panel and the text selection only. | `b`: also fills the Home "Currently building" line as a solid band (full-bleed below 1024, the intro's width at 1440). Why this job: the support color then means "work in progress" everywhere it appears, so the Home band and the Work panel read as the same thing, and Home gets a second color without adding a new element. Text stays `--on-support` (11.78 / 7.66). |
| Theme toggle placement (`?toggle=`) | `footer` | `header`: after the nav at 1024 and up; still in the footer below 1024. |
| Motion (`?motion=`) | `signature`: only the signature line moves. | `reveal`: plus a 500ms fade and 12px rise on the Work panel and CV sections as they scroll in. Added by JavaScript only, so nothing hides without it; off under reduced motion. |

Designer's recommendation: B for the accent, footer for the toggle (the header stays to four words; the toggle is a set-once control), and signature-only motion (the CV must scan in one pass).
