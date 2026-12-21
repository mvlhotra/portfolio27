# DESIGN.md

Direction for Nik Malhotra's portfolio, v1. The spec (`docs/PORTFOLIO-SPEC.md`) says *what*; this file says *how it looks*. Where they disagree, the spec wins and the designer fixes this file (spec section 11 holds the build decisions). impeccable is the anti-slop filter; `npm run detect` on the rendered page is the gate.

Status: ready to build (opus, designer, 2026-12-20). The approved mockup is `docs/mockups/index.html` (screenshots in `docs/mockups/screens/`, retaken with `node docs/mockups/shoot.mjs`); where this file and the mockup disagree, ask opus. Round-by-round history is in the changelog at the end.

---

## 1. Who it is for and the 5-second job

| | |
|---|---|
| Visitor | Hiring managers and engineers at AI and e-commerce software companies, arriving from a resume or LinkedIn link. Desktop and phone. They skim in under a minute. |
| Mode | Experience (impeccable): the person is the artifact; chrome recedes. |
| In 5 seconds they must get | 1. This is Nik ("Hey, I'm Nik."). 2. What he does (tagline + the two-sentence intro). 3. Where to go next: the CV, or the contact form. |
| Read of the site itself | Careful, intentional work: nothing misaligned, nothing broken at any width or in either theme. |
| What it must never feel like | A template. If the name were swapped, the hero wordmark, the signature line and the color logic must still make it Nik's. |

Settled by Nik: the tagline; one sun/moon theme flip (follows the system until clicked, then remembers); GitHub and LinkedIn as logo icons; the CV PDF at `/Nik-Malhotra-Resume.pdf` (phone removed, email kept in the PDF only); a contact form instead of a visible address; Work is only "Coming soon, stay tuned."; the stack with real logos as a filtered list at the top of the CV, default Languages; no Skills section; the list height animates to fit the group; the second accent fills the one primary button; motion = signature drawing + subtle section reveal; the Home intro as in the mockup. No phone number and no email address appear anywhere on the site.

---

## 2. References

| Site | Take | Reject |
|---|---|---|
| decocode.cz (closest) | Two accents with separate jobs. Huge, tight display type as the hero. Thin line drawings and long rules as the only ornament. Dark default with a theme toggle. | Numbered section labels ("01 / Selected work") on every block. Mono labels. Services-agency structure (disciplines, process steps). Studio renders as cards. |
| byintention.de (second) | Type does the work; one accent used sparingly. Plain nav, no decoration. | Paid font (Suisse). Looping client-logo strip. Dash-prefixed section labels. Cookie banner. Scroll fade-ins on every block. |
| simibharaj.me | Personality is allowed. | Maximal motion and layout ("It's a LOT"). |

---

## 3. Real content (lengths the layout must hold)

All copy is either already on the site, from `~/career-pivot/resume/FACTS.md`, or marked `[Nik to fill]`. No invented claims.

| Slot | Content | Length rule |
|---|---|---|
| Hero | `Hey, I'm Nik.` | Fixed. The period is the lead accent color. |
| Tagline | `Jack of all trades, master of a few.` (may change later) | Max 60 characters; the layout was tested at 60. |
| Intro (from the resume's Professional Summary; approved, spec section 11) | `I've spent 7+ years building B2B SaaS products, leading product engineering teams, and running my own AI-powered content marketing business for e-commerce brands. I do my best work where technology, problem-solving and people meet: understanding what a client needs, building the solution, and explaining it clearly to technical and business audiences.` | 2 sentences, 340 characters. Max 46ch per line below 1024, 58ch at 1024 and up. `e-commerce` is in `white-space: nowrap` (it broke at the hyphen at 390). |
| Work | `Coming soon, stay tuned.` | The whole page body. Nothing about what is in progress, no stack. |
| Stack (CV) | h2 `Stack`, the category buttons (seven, default `Languages`), then the seven groups in the spec's order and wording: AI and automation, Data and APIs, Languages, Frameworks, Deployment and tools, Content creation, Currently learning. Items exactly as spec section 4, same order. No group notes. | Longest item `API authentication` (18 chars) wraps to two lines at 390, allowed. `ChatGPT/OpenAI` breaks only after the slash (`<wbr>`). |
| Longest stack button | `Deployment and tools` (20 chars, about 160px at 16px 600) | Never wraps (`white-space: nowrap`); the strip scrolls instead (section 7, CV). |
| CV skills | None: no Skills section. The PDF's tool lines live in the stack; its Client-facing and Working with AI lines are cut. | The CV ends after Education. |
| Longest CV title | `Intermediate Software Developer, Team Lead` (42 chars) | Must not wrap mid-word at 390. |
| Longest CV org line | `Accenture, Business Integration Architecture Analyst` | Wraps at 390, no truncation. |
| CV client naming | "a provincial workers' compensation board" | Never name the client (FACTS.md). |
| CV summary | `I build software and I work with the people who use it. At Relay I was one of the first developers on the platform, then a team lead. At DUSQ Labs, my own business, I worked directly with brand owners and built the AI workflows behind the content.` | 3 sentences. Deliberately not the Home intro (Home: what kind of work; CV: where). Every clause traces to the PDF. Nik reads it with the whole CV page before the CV build merges. |
| CV body | Rewritten for the web from the PDF and FACTS.md: same facts and numbers, shorter sentences, one plain context line under DUSQ Labs and Relay. Full text in the mockup's CV screen; that text is the build source. | No number not in the PDF. Ranges written `10 to 100+`, `3 to 5` (no dashes). TypeScript and Next.js only under Currently learning; Shopify nowhere. |
| CV download | `/Nik-Malhotra-Resume.pdf` (in `public/`, phone removed) | Label `Download PDF`. |
| Email, phone | Not shown anywhere on the site, not in HTML, RSC payloads, client bundles or API responses. The PDF is the only exception (spec section 11 privacy test). | Contact is the form. |
| Links | GitHub `https://github.com/mvlhotra`, LinkedIn `https://linkedin.com/in/mvlhotra` | Brand logo icons with `aria-label="GitHub"` / `aria-label="LinkedIn"` (section 10). |
| Page titles | `Nik Malhotra` on Home; `Work | Nik Malhotra`, `CV | Nik Malhotra`, `Contact | Nik Malhotra`, `Page not found | Nik Malhotra` (pipe, spec section 11). | |
| Contact intro | `Send me a message here and I'll reply by email.` | One line at 1440, two at 390. |
| Form labels and button | `Name`, `Email`, `Message`, `Send message` (sending: `Sending…`) | |
| Field errors | `Enter your name.` / `Enter an email address I can reply to, like name@example.com.` / `Write a message before sending.` / message over 5000 characters: `Keep your message under 5000 characters.` | Under the field. |
| Send failed | Heading `Your message didn't send.` Body: `Nothing is lost: it is still in the form above. Wait a minute, then press Send message again. If it fails twice, message me on LinkedIn instead.` (LinkedIn is a link.) | |
| Rate limited | Heading `Your message didn't send.` Body: `Too many messages came from this connection in a short time. Nothing is lost: it is still in the form above. Wait a few minutes, then press Send message again, or message me on LinkedIn.` | Same block and placement as Send failed. |
| Sent | Heading `Message sent.` Body: `Thanks, <first name>. I'll reply to <their email>.` Link: `Send another message`. | Longest test values: name `Alexandra Montgomery-Fitzgerald`, email `alexandra.montgomery-fitzgerald@northwindcommerce.com` (`overflow-wrap: anywhere`). |
| 404 | h1 `Page not found.`, copy `This address doesn't lead anywhere.`, links `Home`, `Work`, `CV`. | |

---

## 4. Colors

Theme selection: `:root` holds dark values; light values apply under `@media (prefers-color-scheme: light)` when no choice is stored, and under `:root[data-theme="light"]` when stored. `:root[data-theme="dark"]` forces dark. `color-scheme` matches (`dark` / `light`). Keep `html { background: var(--bg); }` so overscroll never flashes.

First paint (spec section 11): a blocking inline script in the root `<head>` reads a validated saved `theme` (`light` or `dark`; storage access guarded), sets `data-theme` only when one is saved (so live system changes still apply otherwise), and adds the `js` class to `<html>`. `suppressHydrationWarning` on `<html>` only. `?theme=` exists in the mockup only; production has no URL override.

### Dark (default when the system is dark)

| Token | Hex | Job |
|---|---|---|
| `--bg` | `#0E0E12` | Page background (near-black, faint blue tint). |
| `--surface` | `#18181E` | Reserved (`<code>` if ever used). Not for cards. |
| `--text` | `#F3F1EC` | All body text, headings, nav. |
| `--muted` | `#B4B0A8` | Secondary text only: dates, footer meta, the tagline. Never body paragraphs. |
| `--rule` | `#3A3A42` | Hairline rules (decorative). |
| `--lead` | `#FF7200` | Lead accent, line and text only: links, hero period, signature line, current-nav underline, icon hover, focus ring. |
| `--on-lead` | `#000000` | Reserved: no element fills with `--lead`; kept so a future fill has a checked label color. |
| `--support` | `#0A04BF` | Support accent, solid fills only: the one primary button per page, the Work panel, text selection. |
| `--on-support` | `#FFFFFF` | Text on `--support` fills. |
| `--focus` | `#FF7200` | Focus ring. |
| `--error` | `#FF8A95` | Field error border and message, send-failed heading. Pink-red so it is not confused with the orange lead. |
| `--field-border` | `#B4B0A8` (= `--muted`) | 1px input and textarea border. |

### Light (default when the system is light)

| Token | Hex | Job |
|---|---|---|
| `--bg` | `#F6F7F9` | Cool near-white mirroring the dark theme's blue tint (warm cream was rejected as the reflex AI surface). |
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

### Measured contrast (WCAG 2.x relative luminance, computed)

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
| `--field-border` on `--bg` | 8.91 | 7.02 | Input boundary (3:1 UI component: passes) |
| `--support` on `--bg` | 1.64 | 2.56 | **Fills only, never text or lines.** The primary button is identified by its label and solid block, so its edge has no 3:1 duty (WCAG 1.4.11). |
| `--rule` on `--bg` | 1.71 | 1.50 | **Decorative only.** Never the sole boundary of anything clickable. |
| `--lead` on `--support` | 4.30 | 4.30 | **Banned.** |
| `--text` on `--lead` | 2.43 | 1.60 | **Banned.** Use `--on-lead`. |
| Button hover: `--bg` on `--text` | 18.60 | 18.82 | Primary and secondary button hover |

Spec reference values, re-measured: blue on black 1.78, orange on white 2.74, orange on blue 4.30.

### Color rules
- Dark: orange is the only colored text or line. Blue appears only as a solid fill carrying white text, or as `::selection` background. Never blue text, lines, dots or borders on dark.
- Light: blue is the only colored text or line. Orange appears only as a solid fill carrying black text, or as `::selection` background. Never orange text, lines or dots on light.
- One rule for the builder: a filled block is `--support`; a stroke or colored text is `--lead`.
- Per page, the lead accent appears on at most: links, the hero period (Home), one drawing, the current-nav underline, icon hover. Everything else is `--text` or `--muted`.
- `--error` is the only other hue, only in the form's error and failed states. Every error also has a text message.
- Solid colors only. No gradients, no opacity tints of the accents, no `rgba()` hairlines (use `--rule`).

---

## 5. Typography

**Family: Archivo (Google Fonts, SIL OFL), variable, weights 400 to 800, width axis `wdth` 62 to 125.** Loaded with `next/font/google`: `subsets: ["latin"]`, `axes: ["wdth"]`, `display: "swap"`. No second family. Reason: the hero is the identity and must run very large and tight; the width axis lets "Hey, I'm Nik." sit on one line at 1440 at about 194px without stretched letterforms, and the same family at normal width and 400 is a plain, readable grotesque for CV body text. It is not one of the default AI picks, and keeping it makes the change the system, not a font swap.

| Role | Size 390 | Size 768 | Size 1440 | Weight | Width (`font-stretch`) | Tracking | Line height |
|---|---|---|---|---|---|---|---|
| Display (Home hero only) | 76px | 128px | 194px | 800 | 80% | -0.04em | 0.9 |
| h1 (page title) | 52px | 80px | 112px | 800 | 80% | -0.03em | 0.95 |
| h2 (CV sections, Work panel line) | 26px | 30px | 36px | 700 | 90% | -0.015em | 1.15 |
| h3 (CV role title) | 19px | 20px | 20px | 700 | 100% | -0.005em | 1.3 |
| Lead (Home intro, tagline, Contact intro, 404 copy) | 20px | 22px | 22px | 400 | 100% | 0 | 1.4 |
| Body | 18px | 18px | 18px | 400 | 100% | 0 | 1.55 |
| Small (meta, dates, field errors) | 15px | 15px | 15px | 400 | 100% | 0.005em | 1.45 |
| Button / nav | 16px | 16px | 16px | 600 | 100% | 0 | 1 |

Display size: use the mockup's three breakpoint rules, not one `clamp()` (a single clamp misses the 768 checkpoint by 24px):
- below 640: `font-size: clamp(56px, 19.5vw, 124px)` (76px at 390)
- 640 to 1023: `font-size: 16.67vw` (128px at 768)
- 1024 and up: `font-size: min(13.5vw, 194px)`, `margin-left: -0.04em`, `white-space: nowrap` (194px at 1440)

h1, h2, h3 and lead step at 640 and 1024 to the table values.

Rules:
- Hero: two lines below 1024, `Hey,` / `I'm Nik.` (`<span>Hey, </span><span class="l2">I'm Nik<span class="dot">.</span></span>`, `.l2` is `display: block` below 1024 and `inline` from 1024); one line at 1024 and up. Never three lines, never a hyphen.
- Nothing smaller than 15px. Body measure max 64ch; Home intro max 46ch below 1024 and 58ch at 1024 and up (40ch pushed the buttons below the fold at 1440x900). Lead stays 22px at 1440 for the same reason.
- Form labels 16px 600. Input text 18px 400 (also stops iOS zoom on focus).
- Sentence case everywhere. No uppercase headings, no `text-transform: uppercase`.
- Headings use `text-wrap: balance`.
- CV dates use `font-variant-numeric: tabular-nums`.
- **No mono in v1.** If a code sample ever ships, the system mono stack inside `<code>` only.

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
| Page top (h1 or hero below header) | 40px | 64px | 80px |

Radius: `0` everywhere. Shadows: none. Borders: only the `--rule` hairlines named in section 7 and button outlines.

---

## 7. Page layouts

### Site shell
| | 390 | 768 | 1440 |
|---|---|---|---|
| Header | Grid, row 1: "Nik Malhotra" (16px 700, 44px min height) left, theme flip right with `margin-right: -12px` so its 24px icon sits at the gutter edge and the 44px target overhangs. Row 2: nav Home, Work, CV, Contact, left aligned, 44px tap height, `gap: 20px`. Padding 12px top. | One row: name, nav, flip (`grid-template-columns: 1fr auto auto`), `column-gap: 20px`; nav `gap: 32px`. Padding 24px top. | Same, `column-gap: 28px`, padding 32px top. |
| Current page | 2px `--lead` underline, 6px below the baseline, full word width. `aria-current="page"`. Text stays `--text`. Only exact route matches are current (`/work/missing` marks nothing). | same | same |
| Non-current nav | `--text` (not muted). | same | same |
| Footer | 1px `--rule` line across the content width. Below it GitHub and LinkedIn icons, 8px apart, the first pulled `-10px` so its mark meets the gutter. Nothing else. Padding 24px top, 32px bottom. | same | Padding 40px top, 48px bottom. |
| Page height | `body` is a column flex at `min-height: 100dvh`, `main` grows, so the footer sits at the bottom of short pages. | same | same |

### Home `/`
Vertical order: hero, tagline, signature line, intro, buttons. No "currently building" line.

| | 390 | 768 | 1440 |
|---|---|---|---|
| Hero | 2 lines, page top 40px. | 2 lines, 64px. | 1 line, 80px. |
| Tagline | `--muted`, lead size, 12px below hero. | 16px below. | 20px below. |
| Signature line | Full content width, 32px below tagline. | 40px | 40px |
| Intro | Lead size, `--text`, 28px below line, max 46ch. | same | 32px below line, max 58ch. |
| Buttons | Stacked, full width: primary "Read my CV" (`/cv`), secondary "Contact" (`/contact`). 32px below. | Side by side, left aligned. | Side by side, 40px below. |
| Page bottom | 64px before footer. | 96px | 128px |

At 1440x900 the first screen shows everything without scrolling (buttons end at y 848). At 390x844 hero, tagline, line and most of the intro are above the fold.

### Work `/work`
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title | h1 "Work", page top. | | |
| Panel | Full-bleed block of `--support` fill, padding 64px 20px, 48px below the title. Inside: h2-size `Coming soon, stay tuned.` in `--on-support` (a `<p>`), then the unfinished line (section 8) in `--on-support`, 48px below. Nothing else. | Padding 80px 32px, 64px below the title. | Content width (not full-bleed), padding 96px 64px; text in cols 1 to 8. |

Nothing else on the page.

### CV `/cv`
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title row | h1 "CV", then primary "Download PDF" below it, full width. | h1 left, button right, baseline aligned. | same as 768 |
| Summary | The CV summary (section 3), body size, 32px below. | cols 1 to 6 | cols 1 to 8 |
| Sections | Stack, Experience, Education, nothing after. Each starts with a 1px `--rule` line, 24px above the h2. | 32px | 48px |
| Role entry | Stacked: dates (small, `--muted`, tabular), org line (`--muted`), h3 title, then for DUSQ Labs and Relay one context line (body, `--text`, 4px below the title), bullets (body). 32px between entries. | same | Two columns: cols 1 to 3 dates + org; cols 4 to 11 title, context, bullets. 48px between entries. |
| Stack section | First section, under the summary. h2 `Stack`, the filter strip, then the selected group's items 20px below. | 24px | 32px |
| Filter strip | Full-bleed (negative gutter margin, inner padding = gutter so the first label lines up with the text). One row that scrolls sideways inside itself: `overflow-x: auto`, scrollbar hidden, `overscroll-behavior-x: contain`. A label cut at the edge is the cue there is more. On load and every change the pressed button is scrolled fully into the strip (20px margin). A 1px `--rule` runs under the whole strip. | Same (the seven need about 940px). | Content width, no bleed, but **still `overflow-x: auto`**: at 1024 the content is 896px, so the strip scrolls inside itself until all seven fit; the page never scrolls sideways at any width (checked at 1024 in both themes: 0px). At 1440 it fits (ends near 944px of 1312). |
| Items | 2 columns, 16px gap. No reserved height. | 3 columns, 24px gap. | 4 columns, full content width, 32px gap. |
| Stack item | One row: logo (24px), 12px gap, name (body 18px, `--text`, line height 1.3). Min height 48px, 6px vertical padding, centered. Names may wrap to 2 lines. | same | same |
| No JS (all groups) | Every group in order, each with a 1px `--rule` on top and its name as an h3 (20px padding above, 32px between groups), 2 columns. | 3 columns, 24px padding. | Group name cols 1 to 3, items cols 4 to 12 as 3 columns, 48px between groups. |

The stack replaces the PDF's tool lists (same tools, shown better); with no Skills heading, TypeScript and Next.js under Currently learning never sit under one. Switching groups resizes the list, so Experience moves with it instead of sitting under a reserved gap.

**No-JS and hydration (spec section 11).** The server HTML holds all seven headed groups and all 42 items, the strip and its buttons, with Languages as the default (`aria-pressed="true"` on its button, `data-active` on its group). CSS does the rest:
- without `html.js`: the strip is `display: none` and every group shows with its h3;
- with `html.js` (set by the head script before first paint): the strip shows, group h3s are visually hidden (still read by screen readers), and every group without `data-active` is `display: none`.

So there is no layout jump and no hydration mismatch; React only moves `data-active` and `aria-pressed` on click (no `setState` in an effect).

**List height (fits the group).** On a switch the wrapper animates its height from the current height to the new group's (260ms, `cubic-bezier(0.22, 1, 0.36, 1)`, same as the underline), `overflow: hidden` only while it runs; everything below moves with it. A switch mid-animation starts from the current height. On load nothing animates. The inline height is cleared (back to `auto`) on `transitionend`, on `transitioncancel`, on every resize and when the reduced-motion preference changes, so no font load, resize or preference change leaves a stale height (astra's repro: 1440, turn on reduced motion, pick AI, resize to 390: the wrapper now matches its 251px content). Reduced motion is read at click time, not cached: under it the height changes instantly. Checked in Playwright at 390: Experience moves 900, 952, 991, 1000, 1005, 1006px over about 240ms, then stays.

Content comes only from Nik's PDF and FACTS.md. No email address in the page text.

### Contact `/contact`
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title | h1 "Contact", page top. | | |
| Intro | Lead size, 24px below title. | 32px | 32px |
| Form | 40px below intro, full width. Label above input, 28px between fields. | 48px below intro, max 560px wide. | same (cols 1 to 6) |
| Submit | Primary `Send message`, full width, 32px below the last field (or the failed message). | Auto width, left aligned. | same |
| Social | None on the page: the footer icons sit directly below. | | |

Form states (all in the mockup, `?form=` or the control):

| State | What the visitor sees |
|---|---|
| Empty | Labels, empty fields (no placeholders), `Send message`. |
| Field errors | On submit only, then live as they fix it (including re-checking a field corrected and then cleared). Border 2px `--error`; message 8px under the field, 15px 600 `--error`, linked by `aria-describedby`; `aria-invalid="true"`; focus to the first invalid field. No summary box. |
| Sending | Label `Sending…`, `aria-disabled="true"` (not `disabled`, so it keeps focus), cursor `progress`. Fields `readonly`, text `--muted`. Form `aria-busy="true"`. No spinner. A second submit while sending does nothing. |
| Sent | The form is replaced by h2-size `Message sent.` and the thanks line (`role="status"`, focus moves to it), then the text link `Send another message`, which restores the empty form. |
| Failed | Everything typed stays. Above the button: h3-size `Your message didn't send.` in `--error`, then the failed body. `role="alert"`, focus moves to it. Button stays `Send message`. |
| Rate limited | Same as Failed, with the rate-limited body. |

Not visible: a honeypot field `website` (off-screen, `tabindex="-1"`, `aria-hidden`).

**Route contract (spec section 11).** The form is `<form method="post" action="/api/contact">`, so before hydration it can never fall back to GET; a no-JS post gets a plain server response page (status line and a link back to `/contact`, in the site shell). Once hydrated, the form sends JSON to `POST /api/contact` with a 15s client timeout. The route:
- validates exactly like the client (trimmed; name 1 to 100, email valid and up to 254, message 1 to 5000) and answers status and field codes only, never prose, env values or provider errors;
- strips CR and LF from header fields, sets Reply-To to the visitor, sends a plain text body;
- calls Resend's HTTP API with `fetch` (no new dependency) and a server timeout shorter than the client's;
- reads only server env vars `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (never `NEXT_PUBLIC_`); Nik's address lives only there;
- rate-limits best-effort per instance.

| Server outcome | Response | State shown | Notes |
|---|---|---|---|
| In flight | (none yet) | Sending | Client timeout 15s, then Failed. |
| Validation error | `400` `{ errors: { name?, email?, message? } }`, each `required`, `invalid` or `too_long` | Field errors | The client shows its own section 3 message for each named field (`too_long` on message shows the 5000 line; on name or email, the field's usual message). |
| Honeypot filled | `200` `{ ok: true }`, nothing sent | Sent | Silent on purpose. |
| Rate limited | `429` (optional `Retry-After`) | Rate limited | Copy says "a few minutes", no countdown. |
| Provider failure (Resend error, missing key, timeout) | `502` | Failed | Logged on the server as a sanitized code. |
| Network error, other `5xx`, unreadable response | (anything else) | Failed | Same copy. |
| Sent | `200` `{ ok: true }` | Sent | The thanks line uses the name and email the visitor typed. |

### 404 (any unknown path)
| | 390 | 768 | 1440 |
|---|---|---|---|
| Title | h1 `Page not found.` (period in `--lead`), page top 40px. | 64px | 80px |
| Broken line | Full content width, 32px below the h1, 24px tall. | 48px below | 64px below |
| Copy | `This address doesn't lead anywhere.` Lead size, `--text`, max 46ch, 24px below the line. | 32px below | 32px below |
| Links | Text links (section 10) `Home`, `Work`, `CV` in one row, `gap: 24px`, each `inline-flex` with 44px min height; 8px below the copy (the 44px targets carry the rest). | same | same |
| Page bottom | 64px before footer. | 96px | 128px |

Rendering: a root `not-found.tsx` server component in `src/app/`, statically prerendered, HTTP 404, full HTML without JS, no client components. No `proxy.ts`; Cache Components stays on. No reveal on this page. `/projects` and `/projects/:path*` are temporary (307) redirects to `/work`, not 404s.

---

## 8. Line drawings

Single SVG strokes: `fill: none`, `stroke: var(--lead)`, `stroke-linecap: round`, `stroke-linejoin: round`, `vector-effect: non-scaling-stroke`, `aria-hidden="true"`. No illustrations, icons or filled shapes, except the one end dot.

| Drawing | Where | Description | Motion |
|---|---|---|---|
| Signature line | Home only | "Jack of all trades, master of a few": a loose stroke that loops three times on the left, then runs straight and taut to the right edge, ending in a filled dot (`fill: var(--lead)`). | Draws once on load (section 9). |
| Unfinished line | Work panel | The straight segment stopping at 60% of the width, ending in an open circle (r 6, stroke only), in `--on-support`. "Not finished yet" without saying what. | Static. |
| Broken line | 404 | Two straight segments with a 48px gap centered at 50%, the right one 12px lower. | Static. |
| Hairline rules | Footer top, CV section tops, under the stack strip | 1px `--rule`. Not drawings; listed so nothing else gets one. | Static. |

Construction: the SVGs have **no viewBox**, so user units are pixels, the loops and dots keep a fixed size, and only the straight runs stretch.

- Signature SVG: `width: calc(100% - 8px)` (keeps the end dot inside the viewport), `overflow: visible`, height 120px at 1024 and up, 72px below.
- Loops: one `<path pathLength="1">` in a `<g>`, scaled `0.6` below 1024:
```
M4 72 C 30 20, 96 18, 104 58 C 110 94, 62 102, 58 72 C 54 40, 112 26, 146 50 C 172 68, 156 92, 138 84 C 118 74, 150 44, 196 54 C 236 62, 262 60, 300 60
```
- Straight run: `<line pathLength="1" x1="300" y1="60" x2="100%" y2="60">` at 1024 and up; `x1="180" y1="36"` below (two elements, one shown per breakpoint).
- End dot: `<circle cx="100%">`, `cy` 60 / 36, `r` 6 at 1024 and up, 5 below.
- Unfinished line (Work): 24px tall, `<line x1="3" x2="60%">` and an open `<circle cx="60%" r="6">` nudged `translateX(6px)` so the line meets its edge. 60% of the panel's text column.
- Broken line (404): SVG attributes do not take `calc()`, so build it as **two SVGs in a flex row**: a `<div>` with `display: flex; gap: 48px; padding: 0 2px` (keeps the round caps inside the content box), holding two `<svg>` each `flex: 1; height: 24px; overflow: visible`. Left: `<line x1="0" y1="6" x2="100%" y2="6">`. Right: `<line x1="0" y1="18" x2="100%" y2="18">`. The gap sits at 50% at every width.

The designer re-checks the rendered drawings at the verdict; the builder may not redraw them.

| Stroke width | Dark | Light |
|---|---|---|
| Signature, unfinished, broken (1024 and up) | 2px | 2.5px (blue on off-white reads lighter) |
| Same, below 1024 | 1.5px | 2px |
| Hairline rules | 1px | 1px |

---

## 9. Motion budget

Everything is CSS. No motion library; JS only adds classes. Nothing hides content if CSS or JS fails.

| What moves | Duration | Easing | Trigger |
|---|---|---|---|
| Signature loops draw (`pathLength="1"`, `stroke-dasharray: 1`, `stroke-dashoffset` 1 to 0) | 550ms, 250ms delay | `cubic-bezier(0.5, 0, 0.75, 0.6)` | Page load, once. Optionally not again on client-side navigation back to Home in the same session (if not trivial, accept replay). |
| Signature straight run draws | 850ms, starts at 800ms | `cubic-bezier(0.25, 0.7, 0.3, 1)` | Same |
| Signature end dot (opacity 0 to 1) | 200ms, starts at 1650ms | `ease-out` | Same |
| Link underline 1px to 2px | 150ms | `ease-out` | Hover |
| Button fill change | 150ms | `ease-out` | Hover |
| Button press (`translateY(1px)`) | 80ms | `ease-out` | Active |
| Stack underline slides (`transform: translateX() scaleX()` on one 2px bar, origin left; never `left` or `width`) | 260ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Click or Enter/Space. No transition on first placement (added a frame later). Re-placed on resize and after `document.fonts.ready`. |
| New group's items: opacity 0 to 1, `translateY(8px)` to 0, 30ms stagger by index (`--i`) | 220ms each; 9 items in 460ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Same click. The old group swaps out instantly, so fast clicks never queue. Not on load or scroll. |
| Stack list height (section 7 CV) | 260ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Same click. JS sets start and end heights in px; `height` on the wrapper alone is the one layout animation on the site. Not on load. |
| Section reveal (opacity 0 to 1, `translateY(12px)` to 0) | 500ms | opacity `ease-out`, transform `cubic-bezier(0.22, 1, 0.36, 1)` | IntersectionObserver, `rootMargin: 0px 0px -10% 0px`, `threshold: 0`, once per block |

Section reveal rules (spec section 11):
- Blocks that may reveal: the Home intro + buttons (one block), the Work panel, each CV section, the contact form. Never the hero, header, footer, single lines or list items one by one.
- The page ships fully visible. Only after the observer is set up does JS add `rv-on` to `<html>` and mark as `below` (hidden) the blocks whose top is at or below the bottom of the viewport, i.e. **fully offscreen**. Anything that starts on the first screen is never hidden. Which blocks reveal depends on the width; follow the geometry (at 1440x900 nothing on Home, Work or Contact does; the Home intro starts on the first screen at 390 too, so it does not).
- Fails open: no JS, no IntersectionObserver, or an error, and nothing is hidden. A hidden block that receives focus reveals at once.
- Observers are scoped to the active page, re-run on client-side navigation and disconnected when the page goes away (Cache Components keeps hidden DOM).

Not in v1: page transitions, theme-change transitions, parallax, cursor effects, looping or pulsing anything, scroll-jacking.

`@media (prefers-reduced-motion: reduce)`: `animation: none` and `transition: none` on everything; **no pressed transform** on buttons or stack buttons (`:active { transform: none }`); the signature renders fully drawn with the dot visible; JS does not add `rv-on`, and CSS forces `.rv` visible anyway. The stack filter still works with no slide, stagger or height animation. JS reads the preference when it acts, not once at load.

---

## 10. Components (the complete set)

Nothing outside this list ships. Focus ring for every interactive element: `outline: 2px solid var(--focus); outline-offset: 3px;` on `:focus-visible` only.

| Component | Default | Hover | Focus-visible | Active | Notes |
|---|---|---|---|---|---|
| Text link (in copy) | `--lead`, underline 1px, `text-underline-offset: 0.2em` | underline 2px | ring | color `--text` | The only link style in body copy. |
| Nav link | `--text`, no underline; current: 2px `--lead` bar | 2px `--text` underline (non-current) | ring | | 44px min tap height. |
| Icon button (theme flip, GitHub, LinkedIn) | 24px mark, `--text`, in a 44x44 target, no border, no fill | color `--lead` | ring | | The only interactive icons on the site. |
| Stack filter button (the ghost button) | Text only: `--text`, 600 16px, padding 0 10px (first one pulled -10px), min height 48px, no fill, no border, `white-space: nowrap`. Pressed: the shared 2px `--lead` underline on the strip's 1px `--rule`. | 2px `--text` underline (not pressed) | ring, `outline-offset: -2px` (the scrolling strip cannot clip it) | `translateY(1px)` (none under reduced motion) | `<button type="button" aria-pressed aria-controls="sg-<category>">` in a `role="group"` with `aria-label="Stack category"`. Tab moves between them; Enter or Space selects. Exactly one is pressed; pressing it again does nothing. Appears only here; it sits on its own hairline, the nav has none. |
| Stack logo | 24x24, `fill: currentColor` (= `--text`), `aria-hidden` | not interactive | | | Monochrome in both themes. |
| Stack fallback tile | 24x24 square, 1.5px `currentColor` outline, radius 0, the item's initial centered: Archivo 800, 80% width, 15px | | | | Only REST APIs, Webhooks, API authentication, SQL (section 12). |
| Input / textarea | Transparent, 1px `--field-border`, radius 0, padding 12px 14px, min height 48px (textarea 180px, vertical resize), 18px text | | ring with offset 0, border `--focus` | | Error: 2px `--error` border. Readonly: text `--muted`. Never filled. |
| Primary button | Fill `--support`, label `--on-support`, 600 16px, padding 16px 24px, min height 48px, radius 0, no border | Fill `--text`, label `--bg` | ring | `translateY(1px)` (none under reduced motion or when busy) | Max one per page: Home "Read my CV", CV "Download PDF", Contact "Send message". Busy: `aria-disabled`, no hover change. |
| Secondary button | Transparent, label `--text`, 1.5px `--text` border, same size | Fill `--text`, label `--bg` | ring | as primary | Home "Contact" only. |
| Theme flip | One `<button type="button">`. Shows the theme you switch **to**: moon in light, sun in dark. `aria-label` `Switch to dark theme` / `Switch to light theme`. | color `--lead` | ring | | Below. |

Theme flip behavior:
- No stored choice: follow `prefers-color-scheme`, live.
- Click: switch from the effective theme to the other, set `data-theme`, store `light` or `dark` under `theme` (guarded). The stored choice then wins; no UI path back to "system" (clearing site data resets it).
- First paint: the head script (section 4). The icon is chosen by CSS (`--show-sun` / `--show-moon`), so it is right before JS. The server renders `aria-label="Switch theme"`; the client syncs the exact label with `useSyncExternalStore` (no `setState` in effects).
- Icons drawn for this site: 24x24 viewBox, stroke `currentColor` 1.75, round caps and joins. Sun: circle r 4.25 and eight 2.25-unit rays. Moon: one crescent path. Copy the mockup's paths; no icon library.
- In the header at every width: the one spot on screen at first paint on every page.

Brand icons: GitHub's official Invertocat (`mark-github`, 16x16) and LinkedIn's "in" bug, single-color `currentColor` fills, never brand colors, never redrawn. Filled while the sun/moon is stroked on purpose: brand marks stay as their owners draw them. Each is an `<a>` with `aria-label` and the SVG `aria-hidden`, same tab.

Stack logos:
- Every item has a mark. Official marks only: Simple Icons (CC0) first, else the brand's own file. Never redrawn, recolored per brand, outlined, cropped or combined, with one documented exception: the Codex tile (section 12).
- **One treatment: monochrome `--text`**, never `--lead`. Brand colors were rejected: eight marks are black (invisible on dark) and JavaScript, n8n and Node fail 3:1 on light.
- The fallback tile is the one designed mark: plainly not a logo, the item's first letter, uppercase.
- Optically equal size: Simple Icons fill a 24 box; press-kit files get their viewBox trimmed to the mark (whitespace only).
- Raster marks (CapCut, Hermes): a prepared PNG mask filled with `currentColor` (`background: currentColor; mask: url(...) center / contain no-repeat`), so it follows the theme. Prepare once: alpha from the mark, cropped square to its bounds, 96px. Never traced or redrawn.
- The SVG sprite of `<symbol>`s is **CV only**, never in the root layout. Hide it by clipping (the `.vh` pattern: `position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)`), never `display: none`, because the Codex mask references another symbol. Symbol and mask IDs are unique and referenced locally; paths are copied as JSX, no raw SVG injection, no SVG optimizer.

Buttons and links never look alike: buttons are filled or outlined blocks; links are underlined text. Nothing that is not clickable is underlined, accent-filled or outlined.

Copy labels (final): `Read my CV`, `Contact`, `Download PDF`, `Send message`, `Send another message`.

---

## 11. Banned on this site

From the designer role:
- Gradients anywhere, gradient text, glow, neon edges, background grids, blobs, waves.
- Glass, backdrop blur, shadows, rounded corners, borders around blocks, boxes inside boxes, a colored stripe on one side of anything.
- Small all-caps labels, numbered section labels, pills and badges ("NEW", "AI", "Open to work"), "available" or "live" dots, emoji, any icon other than the three in section 10 and the CV stack logos, monospace.
- Card grids, three equal feature columns, testimonial blocks, logo strips, metric cards, skill bars or ratings, stack items in cards or bordered tiles, brand-colored stack logos, invented or redrawn logos, logos anywhere except the CV stack and the footer.
- Copy: "Get Started", "Learn More", "Unlock", "Seamless", "Powerful", "Leverage", "Hire me", "Let's build something", "passionate". Any number not in FACTS.md. Em dashes.
- Motion: reveals beyond section 9's blocks, staggered reveals (the one stagger is the stack items on click), typewriter or cycling hero text, blinking cursors, scroll-down arrows, spinners, anything looping.
- Fonts: any family other than Archivo.

Specific to this site:
- Blue text, lines or small shapes on dark. Orange text, lines or small shapes on light.
- More than one animated drawing. Any drawing on CV or Contact.
- More than one primary button per page.
- Nik's address anywhere in the site's HTML, text, links, RSC payload, bundles or API responses.
- A "currently building" line or any list of in-progress work.
- Placeholder text as a label. Placeholder avatar, initials circle or photo.
- Muted gray for body paragraphs or nav.
- TypeScript and Next.js outside the Currently learning group. A Skills section. Any stack on Work.
- A `?theme=` or other URL override of the theme in production.

---

## 12. Stack logo sources

Checked 2026-12-20 against Simple Icons 16.41.0 (CC0), OpenAI's brand page and, for the five products Simple Icons lacks, the official files in `docs/mockups/logo-sources/` (its `README.md` lists each source URL and terms). The mockup's paths are those files, unchanged except where noted. Nik accepts the brand-terms risk, including the README's "not allowed" verdicts for Codex and Veo, and no credit or licence line ships (his call); the notices stay in `docs/mockups/logo-sources/`.

| Group | Item | Mark | Source |
|---|---|---|---|
| AI and automation | Claude | Claude | Simple Icons `claude` |
| | Claude Code | Claude Code | Simple Icons `claudecode` |
| | Codex | Codex app tile: a solid `currentColor` rounded square (rx 5.5 of 24) with the OpenAI Blossom knocked out (mask `#m-codex`) | `docs/mockups/logo-sources/codex.png` is OpenAI's Codex app icon; its mark is the same Blossom as ChatGPT/OpenAI. The tile shape is OpenAI's and tells the two rows apart. The one constructed mark (accepted exception): the official Blossom path, 15 of 24 units, centered, cut out of the tile. |
| | ChatGPT/OpenAI | OpenAI Blossom | OpenAI brand kit `OAI_OpenAI-Blossom_Black.svg` (viewBox trimmed). |
| | Gemini | Google Gemini | Simple Icons `googlegemini` |
| | Antigravity CLI | Google Antigravity | `docs/mockups/logo-sources/antigravity.svg`, Google's one-color press-kit icon. Fill `currentColor`, viewBox trimmed. |
| | Cursor | Cursor | Simple Icons `cursor` |
| | MCP | Model Context Protocol | Simple Icons `modelcontextprotocol` |
| | n8n | n8n | Simple Icons `n8n` |
| Data and APIs | REST APIs | **Fallback `R`** | A concept. |
| | GraphQL | GraphQL | Simple Icons `graphql` |
| | Webhooks | **Fallback `W`** | A concept. |
| | API authentication | **Fallback `A`** | A concept. |
| | JSON | JSON | Simple Icons `json` |
| | SQL | **Fallback `S`** | A language standard with no owner or mark. |
| | PostgreSQL | PostgreSQL | Simple Icons `postgresql` |
| | Postman | Postman | Simple Icons `postman` |
| | cURL | curl | Simple Icons `curl` |
| Languages | JavaScript | JavaScript | Simple Icons `javascript` (MIT) |
| | Python | Python | Simple Icons `python` |
| | Ruby | Ruby | Simple Icons `ruby` (CC BY-SA 2.5; no credit line, Nik's call) |
| | HTML | HTML5 | Simple Icons `html5` |
| | CSS | CSS | Simple Icons `css` |
| | Sass | Sass | Simple Icons `sass` (CC BY-NC-SA 3.0; personal portfolio, no credit line, Nik's call) |
| Frameworks | Ruby on Rails | Ruby on Rails | Simple Icons `rubyonrails` |
| | React | React | Simple Icons `react` |
| | React Native | React | Simple Icons `react` (Simple Icons lists React Native under the same mark) |
| | Node.js | Node.js | Simple Icons `nodedotjs` |
| | Express.js | Express | Simple Icons `express` |
| Deployment and tools | GitHub | GitHub | Simple Icons `github` |
| | SemaphoreCI | Semaphore CI | Simple Icons `semaphoreci` |
| | Docker | Docker | Simple Icons `docker` |
| | Vercel | Vercel | Simple Icons `vercel` |
| | Netlify | Netlify | Simple Icons `netlify` |
| | Sentry | Sentry | Simple Icons `sentry` |
| | Jira | Jira | Simple Icons `jira` |
| Content creation | CapCut | CapCut | `docs/mockups/logo-sources/capcut.png` (ByteDance's white-on-black PNG; no vector exists). PNG mask (section 10). |
| | Google Veo | Veo play-and-sparkle | `docs/mockups/logo-sources/veo.svg` (DeepMind's Veo nav icon). Gradient fill replaced with `currentColor`, path unchanged, viewBox trimmed. |
| | ElevenLabs | ElevenLabs | Simple Icons `elevenlabs` |
| | Hermes | Hermes Agent (Nous Research) | `docs/mockups/logo-sources/hermes-agent.svg` (the Nous brand-kit file). **Shipped as a PNG mask like CapCut** (spec section 11): the 60 KB SVG is rasterized unchanged to a 96px alpha mask, filled with `currentColor`. Drawn black-on-transparent, so on dark it reads as a negative; accepted under the one-treatment rule. |
| Currently learning | TypeScript | TypeScript | Simple Icons `typescript` |
| | Next.js | Next.js | Simple Icons `nextdotjs` |

42 items: 38 real marks (31 Simple Icons slugs with React used twice, OpenAI's Blossom, the five official files), 4 fallback tiles. The marks name tools Nik uses; nothing implies endorsement.

For the builder: copy `#i-antigravity`, `#i-veo` and `#i-codex` with its mask `#m-codex` from the mockup's sprite, and the `.logo-mask` rule. Do not re-derive them from the source files. CapCut: decode the prepared mask from the mockup's `.logo-capcut` data URI into a file in `public/` (`docs/mockups/logo-sources/capcut.png` is the raw white-on-black raster, not a mask). Hermes: make the 96px mask from `hermes-agent.svg` as above and show it to opus at the verdict.

---

## 13. Cut list (today's site, before anything is restyled)

| Today | Action |
|---|---|
| `/projects` and `/projects/[slug]` routes, "Projects" nav label | Delete `src/app/projects/**` (keep `src/content/projects.ts`); temporary redirects to `/work` (section 7, 404). |
| `.project-*` CSS, the `::after { inset: -9px 0 }` hit-area hacks, `cursor: pointer` overrides | Delete with the project pages. |
| Orange period as the current-nav marker (`::after { content: "." }`) | Replace with the 2px underline. The period stays only in the hero and 404 title. |
| Muted gray nav links and link underlines (`border-bottom: 1px solid var(--muted)`) | Replace with section 10. |
| `--accent: #ff6a1a` | Replace with `--lead` / `--support` per theme. |
| Single dark theme (`--bg #0b0b0a`, `--text #f2eee8`, `--muted #9c968e`) | Replace with section 4. |
| `rgba(242, 238, 232, 0.14)` hairlines | Replace with `--rule`. |
| `@media (max-width: 560px)` one-off breakpoint | Replace with 640 / 1024. |
| Reduced-motion block that only kills `transition` | Section 9 reduced motion. |
| CV page "coming soon" copy | Replace with the web CV. |
| Footer with email only, every `mailto:` link | Replace with the footer spec; remove Nik's address and every `mailto:` from the site. |
| Body `font-size: 18px` without a scale | Replace with section 5. |

---

## 14. Checks and mockup controls

Gate for the build (spec section 11): Playwright runs desktop and phone in light and dark. Both-theme impeccable scans use `npm run detect -- --cdp <port> --target <url>` against Playwright-controlled Chromium on `next start`, every route including the 404, plus `npm run detect -- src/`. The designer's verdict screenshots are taken in both themes at 390, 768 and 1440 after fonts settle.

Mockup controls (not part of the design): `?form=empty|errors|sending|sent|failed|limited` with `#contact` (with `failed` or `limited` every send ends that way; otherwise a valid send succeeds after 1.2s); `?stack=<category>` with `#cv`; `?theme=dark|light`; `?shot=1` hides the grey control bar. Screenshots in `docs/mockups/screens/`: one per page, theme and width, the CV stack per category at 390 and 1440 (plus no-JS), the Contact states, and the Home fold shots.

---

## Changelog

All 2026-12-20, opus (designer).
- Round 1: direction, tokens, layouts, mockup.
- Round 2 (Nik's mockup feedback): the second accent's job, intro from the resume summary, one-button theme flip, Work copy, section reveal, contact form, logo icons.
- Round 3 (spec update): stack with logos, CV rewritten for the web, the form's server responses. Mockup scan, 24 rendered scans plus states: `[]` after fixing three unbalanced role titles with `text-wrap: balance`.
- Round 4 (Nik): the support color fills the primary button; every product shows its real logo; brand-terms risk accepted, no credit line.
- Round 5: stack moved from Work to a filtered CV list, default Languages; Work is only "Coming soon, stay tuned.". 12 scans `[]`.
- Round 6: Stack is the first CV section. 6 scans `[]`.
- Round 7: SQL added to Data and APIs with the fallback tile. Height options A and B mocked.
- Round 8: no Skills section on the CV.
- Round 9: option B (list height fits the group); option A and its control removed. 12 scans `[]`.
- Pre-build cleanup (from neon's and astra's reviews and spec section 11): hero phone break `Hey,` / `I'm Nik.` and the three display-size rules; header nav gap and flip overhang as in the mockup; theme script with the `js` class; CSS-only no-JS stack filter; reveal hides only fully offscreen blocks and fails open; filter height cleared on cancel, resize and preference change; no pressed transform under reduced motion; strip scrolls inside itself at 1024 (mockup fixed to match); 404 layout and the two-SVG broken line; contact route contract; Hermes as a PNG mask; CV-only sprite hidden by clipping; pipe page titles; detect via `--cdp`; Nik's address literal removed from this file; color heading renamed; history condensed here.
