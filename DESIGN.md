# DESIGN.md

Direction for Nik Malhotra's portfolio, v1. The spec (`docs/PORTFOLIO-SPEC.md`) says *what*; this file says *how it looks*. Where this file and the spec disagree, the spec wins and the designer fixes this file. impeccable is the anti-slop filter; `npm run detect` on the rendered page is the gate.

Status: design round 9, ready for team review. Written by opus (designer) on 2026-12-20; updated the same day with Nik's answers (tagline, toggle, links, CV PDF), then with his mockup feedback (round 2: second accent job, intro from the resume summary, one-button theme flip, Work copy, section reveal, contact form, logo icons), then with the updated spec (round 3: Nik's stack on Work with logos, the CV rewritten for the web, the contact form's server responses), then with Nik's final calls (round 4: the second accent fills the primary button, and every product in the stack gets its real logo), then with the stack move (round 5: the stack leaves Work and becomes a filtered list on the CV page; Work is only "Coming soon, stay tuned."), then with the stack at the top (round 6: Stack is the first CV section, under the summary and Download PDF, above Experience; everything else from round 5 is unchanged), then round 7 (SQL added to Data and APIs with the fallback tile), round 8 (no Skills section on the CV) and round 9 (Nik picked option B: the stack list height animates to fit the selected group, section 7 CV). A throwaway mockup is at `docs/mockups/index.html` (screenshots in `docs/mockups/screens/`). Nothing here is built in `src/` yet.

---

## 1. Who it is for and the 5-second job

| | |
|---|---|
| Visitor | Hiring managers and engineers at AI and e-commerce software companies, arriving from a resume or LinkedIn link. Desktop and phone. They skim in under a minute. |
| Mode | Experience (impeccable): the person is the artifact; chrome recedes. |
| In 5 seconds they must get | 1. This is Nik ("Hey, I'm Nik."). 2. What he does (tagline + the two-sentence intro). 3. Where to go next: the CV, or the contact form. |
| Read of the site itself | Careful, intentional work: nothing misaligned, nothing broken at any width or in either theme. |
| What it must never feel like | A template. If the name were swapped, the hero wordmark, the signature line and the color logic must still make it Nik's. |

Settled by Nik (2026-12-20): the tagline, a single sun/moon theme flip (defaults to the system setting, remembers the choice once clicked), the GitHub and LinkedIn URLs shown as logo icons, the CV PDF at `/Nik-Malhotra-Resume.pdf` (phone number removed, email kept in the PDF), a contact form instead of a visible email address, Work as only "Coming soon, stay tuned." (round 5), the stack with logos as a filtered list on the CV page, default Languages (round 5), at the top of the CV (round 6), no Skills section on the CV (round 8), the stack list height animating to fit the selected group (round 9, option B), and motion = signature drawing + subtle section reveal. No phone number and no email address appear anywhere on the site. Also settled in round 4: the second accent fills the one primary button on every page (section 4), and every product in the stack shows its real logo, including the ones without a Simple Icons entry (section 14). Still open: the intro wording (section 3, Nik to confirm).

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
| Intro (adapted from the resume's Professional Summary, Nik to confirm) | `I've spent 7+ years building B2B SaaS products, leading product engineering teams, and running my own AI-powered content marketing business for e-commerce brands. I do my best work where technology, problem-solving and people meet: understanding what a client needs, building the solution, and explaining it clearly to technical and business audiences.` | 2 sentences, 340 characters. Max 46ch per line below 1024, 58ch at 1024 and up. `e-commerce` is wrapped in `white-space: nowrap` (it broke at the hyphen at 390). Changes from the PDF: first person, "leading e-commerce brands" became "e-commerce brands" (the adjective is not in FACTS.md), "crafting solutions" became "building the solution". |
| Work | `Coming soon, stay tuned.` | The whole page body. Nothing about what is in progress, no stack (round 5). |
| Stack (CV) | h2 `Stack`, then the category buttons (same seven names, same order; default `Languages`), then Nik's seven groups in the spec's order and wording: AI and automation, Data and APIs, Languages, Frameworks, Deployment and tools, Content creation, Currently learning. Items exactly as listed in spec section 4, same order. | Longest item name: `API authentication` (18 chars); it wraps to two lines at 390, which is allowed. `ChatGPT/OpenAI` breaks only after the slash (`<wbr>`). |
| Stack group notes | None. Currently learning has no note either (Nik, round 5): its name says it. | |
| Longest stack button | `Deployment and tools` (20 chars, about 160px at 16px 600) | Never wraps (`white-space: nowrap`); the strip scrolls instead (section 7, CV). |
| CV skills | None (round 8, Nik): the CV has no Skills section. The PDF's tool lines live in the stack; its Client-facing and Working with AI lines are cut from the page. | The CV ends after Education. |
| Longest CV title | `Intermediate Software Developer, Team Lead` (42 chars) | Must not wrap mid-word at 390. |
| Longest CV org line | `Accenture, Business Integration Architecture Analyst` | Wraps at 390, no truncation. |
| CV client naming | "a provincial workers' compensation board" | Never name the client (FACTS.md). |
| Email | Not shown anywhere on the site, not in the HTML, not sent to the browser. | Contact is the form. |
| Links | GitHub `https://github.com/mvlhotra`, LinkedIn `https://linkedin.com/in/mvlhotra` | Brand logo icons with `aria-label="GitHub"` / `aria-label="LinkedIn"` (section 10). |
| Contact intro | `Send me a message here and I'll reply by email.` | One line at 1440, two at 390. |
| Form labels and button | `Name`, `Email`, `Message`, `Send message` (sending: `Sending…`) | |
| Field errors | `Enter your name.` / `Enter an email address I can reply to, like name@example.com.` / `Write a message before sending.` | Shown under the field. |
| Send failed | Heading `Your message didn't send.` Body: `Nothing is lost: it is still in the form above. Wait a minute, then press Send message again. If it fails twice, message me on LinkedIn instead.` (LinkedIn is a link.) | |
| Sent | Heading `Message sent.` Body: `Thanks, <first name>. I'll reply to <their email>.` Link: `Send another message`. | Longest test values: name `Alexandra Montgomery-Fitzgerald`, email `alexandra.montgomery-fitzgerald@northwindcommerce.com` (wraps with `overflow-wrap: anywhere`). |
| CV download | `/Nik-Malhotra-Resume.pdf` (in `public/`, phone number removed) | Label `Download PDF`. |
| Phone | None, anywhere. | |
| CV summary | `I build software and I work with the people who use it. At Relay I was one of the first developers on the platform, then a team lead. At DUSQ Labs, my own business, I worked directly with brand owners and built the AI workflows behind the content.` | 3 sentences. Deliberately not the Home intro: Home says what kind of work Nik does; the CV summary says where he did it. Every clause traces to the PDF (one of the first developers, team lead, brand owners, agentic AI workflows). Nik reads it with the whole CV page before the CV build merges (spec section 4). |
| CV body | Rewritten for the web from the PDF and FACTS.md (round 3): same facts and the same numbers, shorter sentences, one plain context line under the two roles a reader may not know (DUSQ Labs, Relay). Full text in the mockup's CV screen; that text is the source for the build. | No number that is not in the PDF. Ranges written `10 to 100+` and `3 to 5` (no dashes). Never name the provincial client. No Skills section (round 8); the tools live once, in the stack. TypeScript and Next.js appear only under the Currently learning button; Shopify nowhere. |
| Rate limited | Heading `Your message didn't send.` Body: `Too many messages came from this connection in a short time. Nothing is lost: it is still in the form above. Wait a few minutes, then press Send message again, or message me on LinkedIn.` | Same block and placement as Send failed. |

---

## 4. Color tokens

Theme selection: `:root` holds dark values; light values apply under `@media (prefers-color-scheme: light)` when no choice is stored, and under `:root[data-theme="light"]` when stored. `:root[data-theme="dark"]` forces dark. A blocking inline script in `<head>` sets `data-theme` from `localStorage` before first paint, so there is no flash of the wrong theme. `color-scheme` is set to match (`dark` / `light`).

### Dark (default when the system is dark)

| Token | Hex | Job |
|---|---|---|
| `--bg` | `#0E0E12` | Page background (near-black, faint blue tint, a nod to the blue accent). |
| `--surface` | `#18181E` | Reserved (`<code>` if ever used). Not for cards. |
| `--text` | `#F3F1EC` | All body text, headings, nav. |
| `--muted` | `#B4B0A8` | Secondary text only: dates, footer meta, the tagline. Never body paragraphs. |
| `--rule` | `#3A3A42` | Hairline rules (decorative, see note). |
| `--lead` | `#FF7200` | Lead accent, line and text only: links, hero period, signature line, current-nav underline, icon hover, focus ring. |
| `--on-lead` | `#000000` | Reserved. No element fills with `--lead` (the primary button takes `--support`); kept so a future fill has a checked label color. |
| `--support` | `#0A04BF` | Support accent, solid fills only: the one primary button on every page, the Work panel, text selection. |
| `--on-support` | `#FFFFFF` | Text on `--support` fills. |
| `--focus` | `#FF7200` | Focus ring. |
| `--error` | `#FF8A95` | Field error border and message, send-failed heading. Pink-red on purpose, so it is not confused with the orange lead. |
| `--field-border` | `#B4B0A8` (= `--muted`) | 1px input and textarea border. |

### Light (default when the system is light)

| Token | Hex | Job |
|---|---|---|
| `--bg` | `#F6F7F9` | Page background: a cool near-white that mirrors the dark theme's faint blue tint, and still keeps the orange fill from vibrating against pure white. (Was `#FAF8F4`; impeccable flagged warm cream as the reflex AI surface, and it was.) |
| `--surface` | `#E9EBEF` | Same limited job as dark. |
| `--text` | `#111116` | All body text, headings, nav. |
| `--muted` | `#53545C` | Secondary text only. |
| `--rule` | `#C9CCD3` | Hairline rules (decorative). |
| `--lead` | `#0A04BF` | Lead accent, line and text only (same jobs as dark). |
| `--on-lead` | `#FFFFFF` | Reserved (same as dark). |
| `--support` | `#FF7200` | Support accent, solid fills only (same jobs as dark). |
| `--on-support` | `#000000` | Text on `--support` fills. |
| `--focus` | `#0A04BF` | Focus ring. |
| `--error` | `#B0102A` | Same job as dark. |
| `--field-border` | `#53545C` (= `--muted`) | Same job as dark. |

### Measured contrast (WCAG 2.x relative luminance, computed, not estimated)

| Pair | Dark | Light | Use allowed |
|---|---|---|---|
| `--text` on `--bg` | 17.06 | 17.56 | All text |
| `--text` on `--surface` | 15.66 | 15.77 | All text |
| `--muted` on `--bg` | 8.91 | 7.02 | All text (kept well above 4.5 on purpose) |
| `--muted` on `--surface` | 8.18 | 6.31 | All text |
| `--lead` on `--bg` | 7.03 | 10.99 | All text, lines, focus ring |
| `--lead` on `--surface` | 6.45 | 9.87 | All text, focus ring |
| `--on-lead` on `--lead` | 7.66 (black on orange) | 11.78 (white on blue) | Reserved; no `--lead` fill ships |
| `--on-support` on `--support` | 11.78 (white on blue) | 7.66 (black on orange) | Primary button labels, all text in the Work panel |
| `--error` on `--bg` | 8.55 | 6.63 | Error text and the 2px error border |
| `--error` on `--surface` | 7.84 | not used | |
| `--field-border` on `--bg` | 8.91 | 7.02 | Input boundary (needs 3:1 as a UI component: passes) |
| `--support` on `--bg` | 1.64 | 2.56 | **Fills only, never text or lines.** A fill carries no information by its edge; the primary button is identified by its label (11.78 / 7.66) and its solid block, so its edge has no 3:1 duty (WCAG 1.4.11 exempts it). Checked in the screenshots: the blue button on near-black reads clearly as a block. |
| `--rule` on `--bg` | 1.71 | 1.50 | **Decorative only.** Never the sole boundary of anything clickable. |
| `--lead` on `--support` | 4.30 | 4.30 | **Banned** (fails body text; not worth the large-text exception). |
| `--text` on `--lead` | 2.43 (dark text token on orange is light) | 1.60 | **Banned.** Use `--on-lead`. |
| Button hover fill: `--bg` on `--text` | `#000000` on `#F3F1EC` = 18.60 | `#FFFFFF` on `#111116` = 18.82 | Primary button hover |

Spec reference values, re-measured: blue on black 1.78, orange on white 2.74, orange on blue 4.30.

### Color rules
- Dark: orange is the only colored text or line. Blue appears only as a solid fill carrying white text, or as `::selection` background (white text). Never blue text, blue lines, blue dots, blue borders on dark.
- Light: blue is the only colored text or line. Orange appears only as a solid fill carrying black text, or as `::selection` background (black text). Never orange text, orange lines, orange dots on light.
- Lead = lines and text. Support = solid fills (settled by Nik, round 4). Nothing on the site breaks this split, so the builder has one rule: if it is a filled block, it is `--support`; if it is a stroke or colored text, it is `--lead`.
- Per page, the lead accent appears on at most: links, the hero period (Home), one drawing, the current-nav underline, icon hover. Everything else is `--text` or `--muted`.
- `--error` is the only other hue, and only in the contact form's error and failed states. Errors never rely on color alone: every error has a text message.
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
| Lead (Home intro, tagline, Contact intro) | 20px | 22px | 22px | 400 | 100% | 0 | 1.4 |
| Body | 18px | 18px | 18px | 400 | 100% | 0 | 1.55 |
| Small (meta, dates, field errors) | 15px | 15px | 15px | 400 | 100% | 0.005em | 1.45 |
| Button / nav | 16px | 16px | 16px | 600 | 100% | 0 | 1 |

Implementation: `clamp()` between the 390 and 1440 values is allowed (e.g. display `clamp(76px, 13.5vw, 194px)`) as long as the three checkpoints are hit within 4px.

Rules:
- Hero: one line at widths of 1024px and up; two lines (`Hey, I'm` / `Nik.`) below that. Never three lines, never a hyphen. `I'm` and `Nik.` never split from their neighbor (`white-space: nowrap` on `I'm Nik.` at 1024 and up).
- Nothing smaller than 15px. Body measure max 64ch; Home intro max 46ch below 1024 and 58ch at 1024 and up (the intro is now 2 sentences from the resume; 40ch made it 9 lines and pushed the buttons below the fold at 1440x900). Lead size stays 22px at 1440 for the same reason.
- Form labels: 16px, 600. Input text: 18px, 400 (18px also stops iOS zooming on focus).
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
| Header | Row 1: "Nik Malhotra" (16px, 700) left, theme flip right (its icon aligned to the gutter edge, the 44px target overhangs by 10px). Row 2: nav Home, Work, CV, Contact, left aligned, 44px tap height, 20px between items. Padding 12px top. | One row: name left; nav, then the theme flip, right. 20px between nav and flip. Padding 24px top. | Same as 768, 28px between nav and flip, padding 32px top. |
| Current page | 2px `--lead` underline, 6px below the baseline, full word width. `aria-current="page"`. Text stays `--text`. | same | same |
| Non-current nav | `--text` (not muted). | same | same |
| Footer | 1px `--rule` line across the content width. Below it: GitHub and LinkedIn icons in a row, 8px apart, the first icon's mark aligned to the gutter. Nothing else. Padding 24px top, 32px bottom. | same | Padding 40px top, 48px bottom. |
| Page height | `body` is a column flex at `min-height: 100dvh`, `main` grows, so the footer sits at the bottom of short pages (Work, Contact sent). | same | same |
| Theme flip | In the header at every width (section 10). | | |

### Home `/`
Vertical order: hero, tagline, signature line, intro, buttons. No "currently building" line.

| | 390 | 768 | 1440 |
|---|---|---|---|
| Hero | 2 lines, starts 40px below header. | 2 lines, 64px below header. | 1 line, 80px below header, `margin-left: -0.04em` optical alignment. |
| Tagline | `--muted`, lead size, 12px below hero. | same, 16px below. | same, 20px below. |
| Signature line | Full content width, 32px below tagline. | 40px below. | 40px below. |
| Intro | Lead size, `--text`, 28px below line, max 46ch. | same | 32px below line, max 58ch. |
| Buttons | Stacked, full width: primary "Read my CV" (`/cv`), secondary "Contact" (`/contact`). 32px below. | Side by side, left aligned. | Side by side, left aligned, 40px below. |
| Page bottom | 64px before footer. | 96px | 128px |

The whole first screen at 1440x900 shows hero, tagline, line, intro and buttons without scrolling (checked: buttons end at y 848). At 390x844 hero, tagline, line and most of the intro are above the fold; the buttons are one short scroll down.

### Work `/work`
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title | h1 "Work", 40px below header. | 64px | 80px |
| Panel | Full-bleed (edge to edge, ignores gutter) block of `--support` fill, padding 64px 20px, 48px below the title. Inside: h2-size line `Coming soon, stay tuned.` in `--on-support` (a `<p>`, not a heading), then the static "unfinished line" drawing (section 8) in `--on-support`, 48px below. Nothing else in the panel. | Padding 80px 32px, 64px below the title. | Spans content width (not full-bleed), padding 96px 64px; text in cols 1 to 8. |

Nothing else on the page (round 5): the stack moved to the CV. The footer sits at the bottom of the viewport (site shell, page height).

### CV `/cv`
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title row | h1 "CV", then primary button "Download PDF" below it, full width. | h1 left, button right, baseline aligned. | same as 768. |
| Summary | The CV summary from section 3 (not the PDF's Professional Summary, which Home already uses), body size, 32px below. | cols 1 to 6. | cols 1 to 8. |
| Sections | In this order: h2 Stack, Experience, Education, and nothing after (round 8: no Skills section; round 6: the stack is first, directly under the summary and the Download PDF button). Each section starts with a 1px `--rule` line, 24px above the h2. | same, 32px | same, 48px |
| Role entry | Stacked: dates (small, `--muted`, tabular), org line (`--muted`), h3 title, then for DUSQ Labs and Relay one context line (body, `--text`, 4px below the title), bullets (body). 32px between entries. | same | Two columns: cols 1 to 3 dates + org; cols 4 to 11 title, context line, bullets. 48px between entries. |
| Stack section | The first section, directly under the summary, above Experience (round 6), same section rule and h2 spacing. h2 `Stack`, then the filter strip, then the selected group's items 20px below. | items 24px below | items 32px below |
| Filter strip | Full-bleed (ignores the gutter), one row that **scrolls sideways inside itself** (`overflow-x: auto`, scrollbar hidden, `overscroll-behavior-x: contain`); the page never scrolls sideways (checked: 0px overflow). Inner padding = gutter, so the first label lines up with the text. A label cut off at the screen edge is the cue that there is more. On load and on every change the pressed button is scrolled fully into the strip (20px margin), so the default Languages is visible at 390. A 1px `--rule` line runs under the whole strip, edge to edge. | Same (all seven need about 940px; 768 shows five and a half). | Fits in one row inside the content width (ends at about 944px of 1312), no scrolling, no bleed. |
| Items | 2 columns (16px gap). No reserved height: the list fits the selected group (list height, below). | 3 columns, 24px gap. | 4 columns across the full content width, 32px gap. |
| Stack item | One row: logo (24px), 12px gap, name (body 18px, `--text`, line height 1.3). Min height 48px, 6px vertical padding, vertically centered. Names may wrap to 2 lines; the logo stays centered on the name. | same | same |
| Without JavaScript | The strip is `hidden` in the HTML and only JS shows it. Every group is listed in order, each with a 1px `--rule` on top and its name as an h3 (20px padding above, 32px between groups), 2 columns. | 3 columns, 24px padding. | Group name in cols 1 to 3, items in cols 4 to 12 as 3 columns (the CV's two-column pattern), 48px between groups. |

**Why here (one line):** the stack replaces the PDF's tool lists, because they named the same tools and the stack shows them better (logos, Nik's grouping); there is no Skills heading on the page (round 8), so TypeScript and Next.js under Currently learning never sit under one (FACTS.md). It sits at the top (Nik, round 6) so the tools are the first thing a skimming reader sees after the summary; switching groups resizes the list smoothly (below), so Experience moves with it instead of sitting under a reserved gap.

**List height (settled by Nik, round 9: option B, fits the group):** no reserved height. On a switch the list wrapper animates its height from the old group's to the new one's (260ms, `cubic-bezier(0.22, 1, 0.36, 1)`, the underline's duration and easing, so both settle together), with `overflow: hidden` only while it runs; Experience and everything below move with it. A switch mid-animation starts from the current height, so nothing jumps. When it ends the inline height is removed (back to `auto`, so a resize or font load never leaves a stale height). On page load nothing animates. Reduced motion: the height changes instantly. Checked in Playwright: Languages to AI and automation at 390 moves Experience 900, 952, 991, 1000, 1005, 1006px over about 240ms, then stays; under reduced motion it lands at once. Why it works: the strip sits above the list, so the button under the finger never moves, and there is no gap under Languages (the default, what every visitor sees first).

With JS on, the group h3s become visually hidden (still read by screen readers, so the list keeps its name), each non-selected group gets `hidden`, and the strip shows. Filter behavior is in section 10 (stack filter button) and the motion in section 9.

Content comes only from Nik's PDF and FACTS.md. Not listed as skills: TypeScript, Next.js, Shopify. Headings use `text-wrap: balance` (the rendered scan flagged three role titles wrapping with one short word at 390). No email address in the page text (the PDF itself still carries it; see section 13).

### Contact `/contact`
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title | h1 "Contact". | | |
| Intro | `Send me a message here and I'll reply by email.` Lead size, 24px below title. | 32px | 32px |
| Form | 40px below intro, full width. Fields stacked: label above input, 28px between fields. | 48px below intro, max 560px wide. | same (fits cols 1 to 6). |
| Submit | Primary button `Send message`, full width, 32px below the last field (or below the failed message). | Auto width, left aligned. | same |
| Social | None on the page: the footer icons sit directly below. | | |

Form states (all designed in the mockup, `?form=` or the control):

| State | What the visitor sees |
|---|---|
| Empty | Labels, empty fields (no placeholders), `Send message`. |
| Field errors | On submit only (then live as they fix it). The field border turns 2px `--error`; the message sits 8px under the field, 15px 600 `--error`, linked by `aria-describedby`; `aria-invalid="true"`; focus moves to the first invalid field. No summary box: three fields do not need one. |
| Sending | Button label `Sending…`, `aria-disabled="true"` (not `disabled`, so it keeps focus), cursor `progress`. Fields `readonly`, text drops to `--muted`. Form `aria-busy="true"`. No spinner (nothing loops). |
| Sent | The form is replaced by h2-size `Message sent.` and `Thanks, <first name>. I'll reply to <their email>.` (`role="status"`, focus moves to it), then the text link `Send another message`, which clears and restores the empty form. |
| Rate limited | Same as Failed (block, placement, `role="alert"`, focus, kept text), with the rate-limited body from section 3. |
| Failed | Everything they typed stays. Above the button: h3-size `Your message didn't send.` in `--error`, then body `Nothing is lost: it is still in the form above. Wait a minute, then press Send message again. If it fails twice, message me on LinkedIn instead.` `role="alert"`, focus moves to it. The button stays `Send message`. |

Not visible: a honeypot field (`website`, off-screen, `tabindex="-1"`, `aria-hidden`); a filled honeypot is accepted silently and dropped. Server-side: the same three checks, `maxlength` 100 / 254 / 5000, and rate limiting (spec section 4).

**Server responses to states (round 3).** The form posts to a server-side route on Vercel that sends through Resend. Nik's address and the Resend key live only in Vercel's environment settings; neither reaches the browser, and the route never echoes them back. The route answers with one of these, and the client maps each to exactly one designed state. Status codes are the design's suggestion; the builder may change them as long as the mapping holds.

| Server outcome | Suggested response | State shown | Notes |
|---|---|---|---|
| Request in flight | (none yet) | Sending | Client timeout 15s, then treated as Failed. |
| Validation error (empty name or message, bad email, over a max length) | `400` with `{ errors: { name?, email?, message? } }`, codes not prose | Field errors | The client shows its own messages from section 3 for each field the server names, so wording stays in one place. The client should catch these first; this path covers a bypassed client check. |
| Honeypot filled | `200` `{ ok: true }`, nothing sent | Sent | Silent on purpose: a bot learns nothing. |
| Rate limited | `429` (optionally `Retry-After`) | Rate limited | Copy says "a few minutes", not a countdown. |
| Provider failure (Resend error, missing or wrong key, Resend down) | `502` | Failed | Logged on the server with Resend's error; the visitor sees only the plain message. |
| Network error, timeout, any other `5xx` or unreadable response | (anything else) | Failed | Same copy as provider failure. |
| Sent | `200` `{ ok: true }` | Sent | The thank-you uses the name and email the visitor typed (from the form, not from the server). |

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
| Unfinished line | Work panel | The same straight segment, stopping at 60% of the width, ending in an open circle (r 6, stroke only). Stroke color `--on-support`. It says "not finished yet" without saying what. | Static. |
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

Everything is CSS. No motion library, no JavaScript-driven animation (JS only adds classes for the reveal), nothing that hides content if CSS or JS fails.

| What moves | Duration | Easing | Trigger |
|---|---|---|---|
| Signature loops draw (`pathLength="1"`, `stroke-dasharray: 1`, `stroke-dashoffset` 1 to 0) | 550ms, 250ms delay | `cubic-bezier(0.5, 0, 0.75, 0.6)` (speeds up into the run) | Page load, once. Not on client-side navigation back to Home if it already ran in this session (optional; if not trivial, accept replay). |
| Signature straight run draws (same technique) | 850ms, starts at 800ms | `cubic-bezier(0.25, 0.7, 0.3, 1)` (settles at the end) | Same as above |
| Signature end dot appears (opacity 0 to 1) | 200ms, starts at 1650ms | `ease-out` | Same as above |
| Link underline thickness 1px to 2px | 150ms | `ease-out` | Hover |
| Button fill change | 150ms | `ease-out` | Hover |
| Button press (`translateY(1px)`) | 80ms | `ease-out` | Active |

| Stack filter underline slides to the pressed button (`transform: translateX() scaleX()` on one 2px bar, origin left; never animates `left` or `width`) | 260ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Click or Enter/Space on a stack button. No transition on first placement (added a frame later), so nothing slides on page load. |
| Stack items of the newly selected group: opacity 0 to 1, `translateY(8px)` to 0, 30ms stagger by item index (`--i`) | 220ms each; 9 items finish in 460ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Same click. The old group is swapped out instantly (no exit animation), so fast repeated clicks never queue or overlap. Not on page load, not on scroll. |
| Section reveal (opacity 0 to 1, `translateY(12px)` to 0) | 500ms | opacity `ease-out`, transform `cubic-bezier(0.22, 1, 0.36, 1)` | A block scrolls into view (IntersectionObserver, `rootMargin: 0px 0px -10% 0px`), once per block |

Section reveal (Nik's pick), the rules that keep it subtle and safe:
- Blocks that reveal: the Home intro + buttons (as one block), the Work panel, each CV section (Stack, Experience, Education), the contact form. Nothing else; never the hero, header, footer, single lines or list items one by one (no stagger).
- The hiding is added by JavaScript only: the page ships fully visible. On load, JS adds `rv-on` to `<html>`, then marks only blocks whose top is below 90% of the viewport as `below` (hidden); blocks already on screen are never hidden, so nothing on the first screen blinks. If JS fails, or there is no IntersectionObserver, nothing is ever hidden.
- Each block reveals once and is then left alone.
- In practice at 1440x900 nothing on Home or Contact reveals, and on Work nothing does; at 390 the Home intro and the CV sections do. That is the intended amount.
- On client-side navigation, the check re-runs for the new page.

| Stack list height (section 7 CV), old group's to new group's | 260ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Same click. JS sets the start and end heights in px; the transition is on `height` of the list wrapper alone, the one layout animation on the site (one short wrapper, once per click; `transform` cannot move the content below). Not on load. |

Not in v1: page transitions, theme-change transitions (theme switches instantly), parallax, cursor effects, looping or pulsing anything, scroll-jacking.

`@media (prefers-reduced-motion: reduce)`: `animation: none` and `transition: none` on everything; the signature line renders fully drawn with the dot visible; JS does not add `rv-on`, and CSS also forces `.rv` visible in case it was added. The stack filter still works, with no slide, no stagger and no height animation: the underline jumps and the new items are simply there.

---

## 10. Components (the complete set)

Nothing outside this list ships. Focus ring for every interactive element: `outline: 2px solid var(--focus); outline-offset: 3px;` on `:focus-visible` only.

| Component | Default | Hover | Focus-visible | Active | Notes |
|---|---|---|---|---|---|
| Text link (in copy) | `--lead`, underline 1px, `text-underline-offset: 0.2em` | underline 2px | ring | color `--text` | The only link style in body copy. |
| Nav link | `--text`, no underline; current: 2px `--lead` bar | 2px `--text` underline (non-current) | ring | | 44px min tap height. |
| Icon button (theme flip, GitHub, LinkedIn) | 24px mark, `--text`, in a 44x44 target, no border, no fill | color `--lead` | ring | | The only interactive icons on the site. |
| Stack filter button (the ghost button) | Text only: label `--text`, 600 16px, padding 0 10px (first one pulled -10px so its label meets the gutter), min height 48px, no fill, no border, `white-space: nowrap`. Pressed: the shared 2px `--lead` underline under the label, on the strip's 1px `--rule`. | 2px `--text` underline under the label (not pressed) | ring, `outline-offset: -2px` (inside, so the scrolling strip cannot clip it) | `translateY(1px)` | `<button type="button" aria-pressed aria-controls="sg-<category>">` in a `role="group"` with `aria-label="Stack category"`. Tab moves between them; Enter or Space selects. Exactly one is pressed; pressing the pressed one does nothing. This is the third button type (primary, secondary, ghost) and appears only here. It cannot be confused with the nav: it sits in the page body on its own hairline, and the nav has no hairline. |
| Stack logo | 24x24, `fill: currentColor` (= `--text`), `aria-hidden` (the name beside it is the text) | none (not interactive) | | | Monochrome in both themes; see the Stack section below. |
| Stack fallback tile | 24x24 square, 1.5px `currentColor` outline, radius 0, the item's initial centered: Archivo 800, 80% width, 15px | none | | | Only for concepts and languages with no product, so no mark exists: REST APIs, Webhooks, API authentication, SQL (section 14). |
| Input / textarea | Transparent, 1px `--field-border`, radius 0, padding 12px 14px, min height 48px (textarea 180px, vertical resize), 18px text | | ring with offset 0, border `--focus` | | Error: 2px `--error` border. Readonly (sending): text `--muted`. Never filled, so it cannot be mistaken for a button. |
| Primary button | Fill `--support`, label `--on-support`, 600 16px, padding 16px 24px, min height 48px, radius 0, no border | Fill `--text`, label `--bg` (18.6 / 18.8:1) | ring | `translateY(1px)` | Max one per page: Home "Read my CV", CV "Download PDF", Contact "Send message". Busy: `aria-disabled`, no hover change. |
| Secondary button | Transparent, label `--text`, 1.5px `--text` border, same size as primary | Fill `--text`, label `--bg` | ring | `translateY(1px)` | Home "Contact" only. |
| Theme flip | One `<button type="button">` (icon button). Shows the theme you will switch **to**: a moon in light, a sun in dark. `aria-label` = `Switch to dark theme` / `Switch to light theme`. | color `--lead` | ring | | See below. |

Theme flip behavior:
- No stored choice: follow `prefers-color-scheme`, and keep following it live if the system changes.
- Click: switch to the other theme, set `data-theme` on `<html>`, store `light` or `dark` in `localStorage` (`theme` key). From then on the stored choice wins. There is no way back to "follow the system" in the UI (Nik asked for one button); clearing site data resets it.
- First paint: the blocking inline script in `<head>` (section 4) applies the stored choice, so there is no flash. The icon itself is chosen by CSS from the same tokens (`--show-sun` / `--show-moon`), so it is right before any JS runs. The server renders `aria-label="Switch theme"`; the client sets the exact label on mount.
- Icons: drawn for this site, 24x24 viewBox, stroke `currentColor` 1.75, round caps and joins. Sun: a circle r 4.25 and eight 2.25-unit rays. Moon: a single crescent path. Paths are in the mockup; copy them, do not swap in an icon library.
- Placement: header, at every width. Reason (one line): it is the only spot that is on screen at first paint on every page at 390 and 1440, and at 390 it fills the empty right side of the name row instead of adding a row.

Brand icons:
- GitHub: the official Invertocat mark (GitHub's 16x16 `mark-github` path). LinkedIn: the official "in" bug (LinkedIn's square mark). Both single-color `currentColor` fills, never in brand colors, never redrawn or outlined. Paths are in the mockup.
- They are filled while the sun/moon is stroked. That is deliberate, not mixed icon styles: brand marks must stay as their owners draw them; the site's own icons are line drawings like the signature.
- Each is an `<a>` with `aria-label` (`GitHub`, `LinkedIn`) and the SVG `aria-hidden`. They open in the same tab.

Stack logos (round 3):
- Every item has a mark. Official marks only: Simple Icons (CC0) first, otherwise the brand's own press-kit file. Never redrawn, recolored per brand, outlined, cropped or combined. Paths are copied into the build as-is (the mockup keeps them in one inline SVG sprite of `<symbol>`s; the build can do the same or inline each SVG).
- **One treatment: monochrome in `--text`.** Brand colors were checked and rejected: Express, Vercel, Next.js, Cursor, JSON, MCP, ElevenLabs and Netlify are black (invisible on the dark background), and JavaScript's yellow, n8n's pink and Node's green fail 3:1 on the light background. Keeping some in color and others mono would break the one-treatment rule, and 41 brand colors next to Nik's two accents would bury them.
- Logos are text color, never `--lead`: the accents keep their jobs (section 4).
- The fallback tile is the one designed mark. It is plainly not a logo (an outlined initial, the same for every such item), so it can never pass for an invented brand. Rule for the letter: the first letter of the item's own name, uppercase. Round 4: only the three concepts use it; every product has its real mark. Round 7: SQL also uses it (`S`), because SQL is a language standard with no owner and no official logo, not a product.
- Each mark is optically the same size: Simple Icons paths already fill a 24 box; press-kit files get their viewBox trimmed to the mark's bounds (whitespace only, the mark is untouched).
- Raster-only marks (CapCut ships no vector): the official PNG becomes a CSS mask filled with `currentColor` (`background: currentColor; mask: url(...) center / contain no-repeat`), so it follows the theme like the SVGs. Prepare the mask once: luminance to alpha, cropped square to the mark's bounds, 96px. Never traced or redrawn.

Buttons and links never look alike: buttons are filled or outlined blocks; links are underlined text. Nothing that is not clickable is underlined, filled with an accent or outlined.

Copy labels (final): `Read my CV`, `Contact`, `Download PDF`, `Send message`, `Send another message`. Banned labels in section 11.

---

## 11. Banned on this site

From the designer role, applied here:
- Gradients anywhere (backgrounds, buttons, text), gradient text, glow, neon edges, background grids, blobs, waves.
- Glass, backdrop blur, shadows, rounded corners, borders around blocks, boxes inside boxes, a colored stripe on one side of anything.
- Small all-caps labels, numbered section labels ("01 / ..."), pills and badges ("NEW", "AI", "Open to work"), "available" or "live" dots, emoji, any icon other than the three in section 10 (theme flip, GitHub, LinkedIn) and the stack logos on the CV, monospace.
- Card grids, three equal feature columns, testimonial blocks, logo strips, metric cards, skill bars or ratings, stack items in cards or bordered tiles, brand-colored stack logos, invented or redrawn logos, logos anywhere except the CV stack and the footer.
- Copy: "Get Started", "Learn More", "Unlock", "Seamless", "Powerful", "Leverage", "Hire me", "Let's build something", "passionate". Any number not in FACTS.md. Em dashes.
- Motion: reveals beyond the blocks listed in section 9, staggered reveals (the one stagger is the stack filter's items on click, section 9), typewriter or cycling hero text, blinking cursors, scroll-down arrows, spinners, anything looping.
- Fonts: any family other than Archivo.

Specific to this site:
- Blue text, blue lines or blue small shapes on dark. Orange text, orange lines or orange small shapes on light.
- More than one line drawing that animates. Any drawing on CV or Contact.
- More than one primary button per page.
- Nik's email address anywhere in the site's HTML, text or links (the contact form replaces it).
- A "currently building" line or band, or any list of in-progress work, in v1.
- Placeholder text used as a label in the form.
- Placeholder avatar, initials circle, or a photo (the clay avatar is out of scope for v1).
- Muted gray for body paragraphs or nav.
- Learning items shown as skills: TypeScript and Next.js appear only in the stack's Currently learning group, never in the Experience text. No Skills section on the CV (round 8).
- Any stack on Work (round 5).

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
| Footer with email only | Replace with the footer spec (GitHub and LinkedIn icons only). Remove `[email removed]` and every `mailto:` link from the site. |
| Body `font-size: 18px` without a scale | Replace with section 5. |

`npm run detect -- src/` on today's code (2026-12-20): no findings, regex-only scan (10 files); the rendered-page scan was not run for this direction doc.

Round 9 mockup scan (2026-12-20), after locking option B and removing the height control, served locally (`python3 -m http.server`): `npm run detect -- --json --viewport <WxH>` on the CV (`#cv`), `?theme=dark` and `?theme=light`, at 390x844, 768x1024 and 1440x900, each with `stack=languages` and `stack=currently-learning` (12 scans), plus the file itself: all `[]`. Playwright at 390: the control bar has only the form-state select; switching Languages to AI and automation animates the list (`sizing` on), moves Experience from 989px to 1096px, clears the inline height, 0px sideways overflow.

Round 7 (history; option A and its control were removed in round 9) mockup scan (2026-12-20), after adding SQL and the height control, served locally (`python3 -m http.server`): `npm run detect -- --json --viewport <WxH>` on the CV, `?theme=dark`, at 390x844 and 1440x900, with `height=a` and `height=b`, each with `stack=languages` and `stack=data-and-apis` (8 scans), plus 768x1024 default, plus the file itself: all `[]`. No sideways overflow. Playwright: A keeps Experience fixed across all seven groups at 390 and 1440 (after the 252px fix); B animates and clears its inline height; both instant under reduced motion.

Round 6 mockup scan (2026-12-20), after moving Stack to the top of the CV, served locally (`python3 -m http.server`): `npm run detect -- --json --viewport <w>` on the CV, `?theme=dark` and `?theme=light`, at 390x844, 768x1024 and 1440x900 (6 scans), plus CV at 390 with `?stack=ai-and-automation` and `?stack=currently-learning`, plus the file itself: all `[]`. No sideways overflow in any CV shot.

Round 5 mockup scan (2026-12-20), served locally (`python3 -m http.server`): `npm run detect -- --json --viewport <w>` on CV and Work, dark and light, at 390x844, 768x1024 and 1440x900 (12 scans), plus CV at 390 with `?stack=ai-and-automation` and `?stack=currently-learning`, plus the file itself: all `[]`. Behavior checked in Playwright at 390 and 1440: click and keyboard (Shift+Tab, Enter) both switch the group and `aria-pressed`, the focus ring shows, the underline lands under the pressed label, the items carry the `stack-in` animation, it is `none` under reduced motion, and the page has 0px sideways overflow.

Round 3 mockup scan (2026-12-20), served locally: `impeccable detect --json --viewport <w>` on Home, Work, CV and Contact, dark and light, at 390x844, 768x1024 and 1440x900 (24 scans), plus Contact in the errors, sending, failed, rate-limited and sent states, plus the file itself: all `[]`. The first pass flagged three CV role titles as unbalanced headings at 390 (advisory); fixed with `text-wrap: balance` and re-scanned clean.

---

## 13. Settled: the second accent's job (round 4)

Nik chose option 1: the support color fills the one primary button on every page ("Read my CV" on Home, "Download PDF" on CV, "Send message" on Contact). Blue with white text on dark, orange with black text on light. Option 2 (a support block behind "master of a few") is dropped, and the mockup's accent control is gone. The rule this gives the builder is in section 4: a filled block is `--support`, a stroke or colored text is `--lead`.

The mockup's one control (the grey dashed bar at the top, not part of the design) is the contact form state. The round 7 stack list height control is gone (round 9: B is settled and is the only behavior in the mockup).

Mockup stack list height: screenshots `screens/cv-height-dark-{390,1440}.png` (full CV page, Languages pressed, list fits the group).

Mockup stack state: `?stack=<category>` with `#cv` (for example `?stack=frameworks#cv`) opens the CV with that category pressed; screenshots `screens/cv-stack-dark-{390,1440}-<category>.png`, plus `-nojs` for the no-JavaScript list.

Mockup states for the form: `?form=empty|errors|sending|sent|failed|limited` plus `#contact`. With `form=failed` or `form=limited`, every send in the mockup ends that way, so the failure path can be clicked through; otherwise a valid send succeeds after 1.2s.

Also for Nik:
- Resolved (spec section 2, CV): the downloadable PDF keeps `[email removed]` in its header (only the phone number is removed). The site's own text and HTML never show the address.
- Resolved in round 3: the CV summary no longer repeats the Home intro (section 3).
- Resolved in round 7: SQL is in Data and APIs, right before PostgreSQL (spec updated).
- Resolved in round 8: no Skills section on the CV (spec updated); the Client-facing and Working with AI lines are gone and the CV ends after Education.
- Resolved in round 9: the stack list height fits the selected group and animates (option B, spec updated); option A and its mockup control are gone.
- The CV summary wording: Nik reads it with the whole CV page before the CV build merges (spec section 4). (Hermes is Hermes Agent by Nous Research, confirmed by Nik in round 4.)
- Still with Nik, from spec section 9: Resend account and sending setup (the key only in Vercel), a sharper tagline later, the clay avatar later, and whether to rewrite the git history that holds `[email removed]`.

---

## 14. Stack logo sources (round 4)

Checked 2026-12-20 against Simple Icons 16.41.0 (CC0; `npm pack simple-icons` into a temp folder, nothing installed), OpenAI's brand page (`openai.com/brand`, official logo kits) and, for the five products Simple Icons lacks, the official files in `docs/mockups/logo-sources/` (its `README.md` lists each source URL). The SVG paths in the mockup are those files, unchanged except where the table says so. Nik accepts the brand-terms risk of showing these marks on a personal portfolio (round 4), and no credit or licence line ships (his call).

| Group | Item | Mark | Source |
|---|---|---|---|
| AI and automation | Claude | Claude | Simple Icons `claude` |
| | Claude Code | Claude Code | Simple Icons `claudecode` |
| | Codex | Codex app tile: a solid `currentColor` rounded square (rx 5.5 of 24) with the OpenAI Blossom knocked out of it | `logo-sources/codex.png` is OpenAI's own Codex app icon, and its mark is the same Blossom used for ChatGPT/OpenAI. Keeping the app-tile shape is why: it is the shape OpenAI ships for Codex, and it tells the two rows apart without a made-up mark. The Blossom inside is the same official path (15 of 24 units, centered), cut out with an SVG mask so it shows the page through it in both themes. |
| | ChatGPT/OpenAI | OpenAI Blossom | OpenAI brand kit, `OAI_OpenAI-Blossom_Black.svg` (viewBox trimmed to the mark). Not in Simple Icons. |
| | Gemini | Google Gemini | Simple Icons `googlegemini` |
| | Antigravity CLI | Google Antigravity | `logo-sources/antigravity.svg`, Google's one-color press-kit icon (covers the CLI). Fill set to `currentColor`, viewBox trimmed to the mark. |
| | Cursor | Cursor | Simple Icons `cursor` |
| | MCP | Model Context Protocol | Simple Icons `modelcontextprotocol` |
| | n8n | n8n | Simple Icons `n8n` |
| Data and APIs | REST APIs | **Fallback `R`** | A concept, no mark. |
| | GraphQL | GraphQL | Simple Icons `graphql` |
| | Webhooks | **Fallback `W`** | A concept, no mark. |
| | API authentication | **Fallback `A`** | A concept, no mark. |
| | JSON | JSON | Simple Icons `json` |
| | SQL | **Fallback `S`** | A language standard, no owner, no official mark. |
| | PostgreSQL | PostgreSQL | Simple Icons `postgresql` |
| | Postman | Postman | Simple Icons `postman` |
| | cURL | curl | Simple Icons `curl` |
| Languages | JavaScript | JavaScript | Simple Icons `javascript` (MIT) |
| | Python | Python | Simple Icons `python` |
| | Ruby | Ruby | Simple Icons `ruby` (CC BY-SA 2.5; no credit line ships, Nik's call in round 4, see below) |
| | HTML | HTML5 | Simple Icons `html5` |
| | CSS | CSS | Simple Icons `css` |
| | Sass | Sass | Simple Icons `sass` (CC BY-NC-SA 3.0, non-commercial; a personal portfolio, and no credit line ships, Nik's call in round 4, see below) |
| Frameworks | Ruby on Rails | Ruby on Rails | Simple Icons `rubyonrails` |
| | React | React | Simple Icons `react` |
| | React Native | React | Simple Icons `react` (Simple Icons lists React Native as using the same official mark) |
| | Node.js | Node.js | Simple Icons `nodedotjs` |
| | Express.js | Express | Simple Icons `express` |
| Deployment and tools | GitHub | GitHub | Simple Icons `github` |
| | SemaphoreCI | Semaphore CI | Simple Icons `semaphoreci` |
| | Docker | Docker | Simple Icons `docker` |
| | Vercel | Vercel | Simple Icons `vercel` |
| | Netlify | Netlify | Simple Icons `netlify` |
| | Sentry | Sentry | Simple Icons `sentry` |
| | Jira | Jira | Simple Icons `jira` |
| Content creation | CapCut | CapCut | `logo-sources/capcut.png` (ByteDance's white-on-black PNG; no vector exists). Rendered as a CSS mask filled with `currentColor` (section 10, raster-only marks). |
| | Google Veo | Veo play-and-sparkle | `logo-sources/veo.svg` (DeepMind's Veo nav icon). Its blue gradient fill is replaced with `currentColor` so it matches the monochrome row; the path is unchanged. viewBox trimmed to the mark. |
| | ElevenLabs | ElevenLabs | Simple Icons `elevenlabs` |
| | Hermes | Hermes Agent (Nous Research) | `logo-sources/hermes-agent.svg` (the Nous brand-kit file Hermes Agent's icon generator uses). Single path, fill `currentColor`, viewBox trimmed; Inkscape metadata dropped and coordinates rounded to whole units (1 unit = 0.005px at 24px), which halves the file without a visible change. It is drawn black-on-transparent, so on dark it reads as a negative; that is the one-treatment rule, accepted. |
| Currently learning | TypeScript | TypeScript | Simple Icons `typescript` |
| | Next.js | Next.js | Simple Icons `nextdotjs` |

42 items: 38 real marks (31 Simple Icons slugs with React used twice, OpenAI's Blossom, and the five official files above), 4 fallback tiles (REST APIs, Webhooks, API authentication, SQL). Trademark note: the marks name tools Nik uses; nothing implies endorsement. No credit or licence line ships (Nik's call, round 4); the source files and their notes stay in `docs/mockups/logo-sources/` for the record.

For the builder: copy the five new marks from the mockup's sprite (`#i-antigravity`, `#i-veo`, `#i-hermes`, `#i-codex` with its mask `#m-codex`) and the `.logo-mask` / `.logo-capcut` rule (the CapCut mask is an inline data URI; in the build it can be a file in `public/`). Do not re-derive them from the source files.
