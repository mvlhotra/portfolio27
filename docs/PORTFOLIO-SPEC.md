# Portfolio v1 spec

**Status:** draft for team review. Nik approves before any build.
**Owner:** Nik. **Written by:** lead (orchestrator), from Nik's decisions on 2026-12-20.
**Design direction:** `DESIGN.md` (to be rewritten by the designer from this spec; this file says *what*, `DESIGN.md` says *how it looks*).
**Inspiration:** `docs/MOODBOARD.md` (decocode.cz is the closest fit; byintention.de second).

## 1. Goal
Ship a bold, minimal, polished personal site that Nik can put on his resume and LinkedIn before his Gorgias hiring manager interview on Jan 1. It must look finished today, even though the project case studies come later.

**Audience:** hiring managers and engineers at AI and e-commerce software companies. They skim in under a minute, on desktop and phone.

**Success looks like:** in 5 seconds a visitor knows who Nik is and how to reach him, and the site itself reads as careful, intentional work (no template feel, nothing broken on any screen size or theme).

## 2. Decisions made (do not reopen without Nik)
| Topic | Decision |
|---|---|
| Greeting | "Hey, I'm Nik." as the hero, with the tagline "Jack of all trades, master of a few." for now (Nik may change it later). |
| Style | Bold and minimal, just polished. Large type, a few thin line drawings, a nominal amount of motion. |
| Accents | Blue `#0A04BF` and orange `#FF7200`, solid colors, with black and white where needed. No gradients. Both accents appear on Home: the second accent fills the one primary button on each page (Nik picked option 1, 2026-12-20); the lead accent is for lines and colored text. No "currently building" banner. |
| Themes | Dark and light mode. Default to the visitor's system setting (`prefers-color-scheme`). One flip button (sun/moon icon) switches theme; once used, the choice is saved and wins over the system setting. |
| Font | A free font (no paid license). The designer picks and justifies it. |
| Motion | The signature line drawing plus a subtle reveal on sections (Nik's pick from the mockup). Fully off under `prefers-reduced-motion`. |
| Pages | Home, Work, CV, Contact. |
| Work | Only "Coming soon, stay tuned." for v1. Case studies are added later. |
| Stack | Lives on the CV page as a filtered list: one button per category, default "Languages", animated when switching (Nik, 2026-12-20). |
| CV | A web CV page written fresh (not a copy-paste of the resume) from verified facts only, plus a download of Nik's resume PDF (email kept in the PDF; phone removed). |
| Hosting | Vercel (Netlify is the fallback). Nik creates the account and owns deploys. A custom domain comes later. |
| Avatar | A clay-style caricature of Nik is wanted later. Not in v1. |

## 3. Color rules (contrast is non-negotiable)
Measured WCAG contrast:

| | on black | on white |
|---|---|---|
| Blue `#0A04BF` | 1.8:1, fails | 11.8:1 |
| Orange `#FF7200` | 7.7:1 | 2.7:1, fails for text |

Other pairs: white on blue 11.8:1, black on orange 7.7:1, orange on blue 4.3:1 (large text only).

Therefore each theme has a lead accent and a support accent:
- **Dark mode:** orange leads (text emphasis, links, lines, focus rings). Blue appears only as solid filled shapes carrying white text, never as text, thin lines or small dots on dark.
- **Light mode:** blue leads (text emphasis, links, lines, line drawings, focus rings). Orange appears only as solid fills carrying black text, or as large shapes; never as text on white.
- All text pairs meet WCAG AA (4.5:1 body, 3:1 large text and UI). The designer lists every token pair with its measured ratio in `DESIGN.md`.

## 4. Pages
### Site shell (every page)
- Top bar: "Nik Malhotra" (links home) and nav: Home, Work, CV, Contact. Current page marked (`aria-current="page"`).
- Theme flip (decided): a single sun/moon icon button. Default is the system setting; clicking flips light/dark and saves the choice. The first paint must already be in the right theme (no flash of the wrong theme). Accessible name says what it does (e.g. "Switch to light theme").
- Footer: GitHub (`https://github.com/mvlhotra`) and LinkedIn (`https://linkedin.com/in/mvlhotra`) as brand logo icons with accessible labels. Nik's email address is not shown anywhere on the site (see Contact). No newsletter.
- Fully usable by keyboard with visible focus; works at 390, 768 and 1440 wide with no horizontal scroll.

### Home `/`
- Hero: "Hey, I'm Nik." very large, with the tagline "Jack of all trades, master of a few." under it.
- A short intro after the signature drawing, adapted from the Professional Summary in Nik's resume (verified facts only: see section 6). No "currently building" line. Clear paths to CV and Contact.
- One signature line drawing or motion moment (designer's call), not more.

### Work `/work`
- Replaces `/projects`. For v1: only "Coming soon, stay tuned." Nothing about what is in progress, no stack.
- `/projects` and `/projects/<slug>` redirect to `/work` for v1 (a temporary redirect is fine). Keep `src/content/projects.ts` for later.

### CV `/cv`
- A scannable web CV, **rewritten for the web rather than copied from the resume**: same facts, tighter and more readable phrasing, built only from Nik's PDF and `~/career-pivot/resume/FACTS.md` (verified facts and naming rules, e.g. never name the provincial client; don't list TypeScript or Shopify as skills; no numbers that are not in those sources).
- **Stack on the CV page** (moved from Work, Nik 2026-12-20), placed **at the top of the CV page**, above Experience (Nik). A filtered list: a row of category buttons (one per group below), default **Languages**; choosing one shows that group's items with a short, pleasant transition (designer's call; fully off under `prefers-reduced-motion`). Buttons are real buttons with a pressed state (`aria-pressed`), keyboard usable. The list height animates smoothly to fit the selected group (option B, Nik 2026-12-20). Without JavaScript, every group is shown. Visual reference: simibharaj.me's "my stack" directory: items grouped by category with a heading per group; each item is a tidy row or tile with the official logo (monochrome or brand color, consistent across all items), the name, and an optional outbound link. Optional one-line note per group in Nik's voice. A search or category filter is allowed only if it stays simple and works without JavaScript showing everything.
- The stack list (Nik's, 2026-12-20), in this order:
  - AI and automation: Claude, Claude Code, Codex, ChatGPT/OpenAI, Gemini, Antigravity CLI, Cursor, MCP, n8n
  - Data and APIs: REST APIs, GraphQL, webhooks, API authentication, JSON, SQL, PostgreSQL, Postman, cURL
  - Languages: JavaScript, Python, Ruby, HTML, CSS, Sass
  - Frameworks: Ruby on Rails, React, React Native, Node.js, Express.js
  - Deployment and tools: GitHub, SemaphoreCI, Docker, Vercel, Netlify, Sentry, Jira
  - Content creation: CapCut, Google Veo, ElevenLabs, Hermes
  - Currently learning: TypeScript, Next.js (its own category; no extra note, Nik 2026-12-20)
- Every item gets a logo (Nik). Concepts with no official mark (REST APIs, webhooks, API authentication, SQL, and any product without a usable official logo) get one consistent designed fallback tile (for example a short text mark, as simibharaj.me does for "SQL"), never an invented logo.
- Logos: Simple Icons (CC0) or each brand's official mark; never redrawn.
- No Skills section on the CV page (Nik, 2026-12-20): the stack at the top carries the tools; the CV ends after Education.
- A "Download PDF" link to `public/Nik-Malhotra-Resume.pdf`: Nik's resume with the phone number redacted (Nik's call, 2026-12-20).
- Nik reads the CV page before it merges.

### Contact `/contact`
- A contact form (name, email, message) that delivers to Nik's inbox; his address is never shown or sent to the browser. Validation on client and server, a spam honeypot, rate limiting, and clear sending / sent / error states (on failure, tell the visitor plainly and keep their message). The email service is Resend, through a server-side route on Vercel. No phone number.

### 404
- A designed not-found page, rendered in the server HTML (not blank until JavaScript), with status 404 for unknown routes. The fix path is known from the earlier review: `src/proxy.ts` or a config change (see `reports/001-neon.md`, follow-up section).

## 5. Motion budget
- Allowed: one signature moment on Home (for example a line drawing that draws itself once), gentle reveal on scroll for sections, hover and focus transitions.
- Not allowed: parallax, cursor followers, looping or pulsing elements, scroll-jacking, anything that hides content if JavaScript fails.
- Everything respects `prefers-reduced-motion: reduce` (content shown immediately, no movement).
- No motion library unless the designer justifies it; CSS first.

## 6. Content rules
- Never invent results, numbers, clients or testimonials. Missing content is `[Nik to fill]`.
- Facts about Nik come only from `~/career-pivot/resume/FACTS.md` and his PDF.
- No em dashes in any copy. Copy follows the banned-copy list in the designer role (no "Get Started", "Learn More", "Unlock", "Seamless" and so on).

## 7. Quality gates (every build brief inherits these)
- `npm run check` passes (typecheck, lint, build, Playwright at desktop and phone).
- Playwright smoke tests updated for the new routes (`/work`, redirects) and run in **both themes**.
- `npm run detect` on every rendered route in both themes: no anti-patterns. Shared-file changes mean scanning every route.
- Screenshots at 390, 768 and 1440 wide, dark and light, for the designer's verdict.
- Roles: designer, builder and code reviewer are three different engineers. Nik merges and deploys.

## 8. Out of scope for v1
Project case studies, the clay avatar, a blog or writing section, analytics, a custom domain, i18n.

## 9. Open items for Nik
1. Before Contact goes live: create the Resend account with his own address (decided: messages arrive at that same address; no custom domain yet), then add the server-only settings in Vercel (section 11).
2. Read the CV page before it merges.
3. Later: a sharper tagline, and the clay avatar.
4. Note: Nik's address is already in this public repo's git history and in the resume PDF. Removing it from the live site still cuts casual scraping; the history stays as is.

## 11. Build decisions (from the pre-build reviews by neon and astra, settled 2026-12-20)
Nik's calls: per-page CSS and test files allowed so pages build in parallel; best-effort rate limiting for v1; Resend delivers to the address Nik signs up with; Home intro approved as in the mockup.
Lead's technical calls (both reviewers agreed):
- **Build order:** one foundation brief first (shell, themes, nav, footer, Work, redirects, 404, test matrix), because nav changes break the smoke tests unless Work and the redirects land together. Then Home, CV and Contact in parallel.
- **Per-page files:** `src/app/globals.css` holds tokens, shell and shared components only (owned by the foundation brief). Pages use co-located plain CSS (`src/app/home.css`, `src/app/cv/cv.css`, `src/app/contact/contact.css`) and their own Playwright files.
- **404 and redirects:** delete `src/app/projects/**` (keep `src/content/projects.ts`), temporary redirects `/projects` and `/projects/:path*` to `/work` in `next.config.ts`, and a root `src/app/not-found.tsx` server component. No `proxy.ts`; keep Cache Components.
- **Theme:** blocking inline script in the root head (per `node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md`) reads a validated saved `theme`, sets `data-theme` only when saved, and adds a `js` class; `suppressHydrationWarning` on `<html>` only; guard storage access; no `setState` in effects (use `useSyncExternalStore`).
- **No-JS behaviour via the `js` class:** the stack filter hides non-selected groups with CSS under `html.js`, so there is no layout jump and no hydration mismatch; without JS every group shows. Reveal-on-scroll only hides blocks fully below the first screen after the observer is set up, and fails open.
- **Contact route:** `POST /api/contact`, zero new dependencies (call Resend's HTTP API with `fetch` and a server-side timeout shorter than the client's), JSON from the enhanced form plus a real `method="post"` so it never falls back to GET; no-JS posts get a plain server response page. Shared validation (trimmed; name 100, email 254, message 5000), honeypot returns success and sends nothing, CR/LF stripped from header fields, Reply-To set to the visitor, plain text body. Best-effort per-instance rate limit returning the designed 429. Duplicate-submit guard on the client. Secrets and addresses only in server env vars (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`), never `NEXT_PUBLIC_`; responses carry status and field codes only. Tests mock Resend.
- **Privacy test:** a test asserts Nik's address appears in no HTML, RSC payload, client bundle or API response (the PDF is the only exception).
- **Logos:** a CV-only SVG sprite (never in the root layout); Hermes uses a small PNG mask like CapCut instead of its 60 KB SVG; sprite hidden by clipping, not `display: none` (Codex's mask references another symbol).
- **Quality gates:** Playwright runs four projects (desktop and phone, light and dark). Both-theme impeccable scans use `npm run detect -- --cdp <port> --target <url>` against Playwright-controlled Chromium on `next start`; no `?theme=` override in production code. Tests that expect 4xx/5xx live outside the no-console-errors hook.
- **Hero line break on phones:** "Hey," / "I'm Nik." as in the mockup; type sizes follow the mockup's three breakpoint rules.
- **Page titles:** "Page | Nik Malhotra" (pipe, as today).
- **Fonts:** `next/font/google` Archivo with `display: "swap"`; builds need network for the font (allowed for build jobs).

## 10. Build order
See section 11 and the briefs `briefs/005` to `briefs/008`:
1. **005 Foundation** (shell, themes, nav, footer, Work, redirects, 404, test matrix): neon builds, astra reviews code, opus gives the visual verdict. Must merge first.
2. In parallel after 005 merges: **006 Home** (astra builds, neon reviews), **007 CV and stack filter** (neon builds, astra reviews; Nik reads the CV), **008 Contact and Resend route** (astra builds, neon reviews). Opus gives the visual verdict on each.
3. Deploy to Vercel (Nik), with the server-only settings from section 11.

## 11. Build decisions (from the pre-build reviews by neon and astra, settled 2026-12-20)
Nik's calls: per-page CSS and test files allowed so pages build in parallel; best-effort rate limiting for v1; Resend delivers to the address Nik signs up with; Home intro approved as in the mockup.
Lead's technical calls (both reviewers agreed):
- **Build order:** one foundation brief first (shell, themes, nav, footer, Work, redirects, 404, test matrix), because nav changes break the smoke tests unless Work and the redirects land together. Then Home, CV and Contact in parallel.
- **Per-page files:** `src/app/globals.css` holds tokens, shell and shared components only (owned by the foundation brief). Pages use co-located plain CSS (`src/app/home.css`, `src/app/cv/cv.css`, `src/app/contact/contact.css`) and their own Playwright files.
- **404 and redirects:** delete `src/app/projects/**` (keep `src/content/projects.ts`), temporary redirects `/projects` and `/projects/:path*` to `/work` in `next.config.ts`, and a root `src/app/not-found.tsx` server component. No `proxy.ts`; keep Cache Components.
- **Theme:** blocking inline script in the root head (per `node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md`) reads a validated saved `theme`, sets `data-theme` only when saved, and adds a `js` class; `suppressHydrationWarning` on `<html>` only; guard storage access; no `setState` in effects (use `useSyncExternalStore`).
- **No-JS behaviour via the `js` class:** the stack filter hides non-selected groups with CSS under `html.js`, so there is no layout jump and no hydration mismatch; without JS every group shows. Reveal-on-scroll only hides blocks fully below the first screen after the observer is set up, and fails open.
- **Contact route:** `POST /api/contact`, zero new dependencies (call Resend's HTTP API with `fetch` and a server-side timeout shorter than the client's), JSON from the enhanced form plus a real `method="post"` so it never falls back to GET; no-JS posts get a plain server response page. Shared validation (trimmed; name 100, email 254, message 5000), honeypot returns success and sends nothing, CR/LF stripped from header fields, Reply-To set to the visitor, plain text body. Best-effort per-instance rate limit returning the designed 429. Duplicate-submit guard on the client. Secrets and addresses only in server env vars (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`), never `NEXT_PUBLIC_`; responses carry status and field codes only. Tests mock Resend.
- **Privacy test:** a test asserts Nik's address appears in no HTML, RSC payload, client bundle or API response (the PDF is the only exception).
- **Logos:** a CV-only SVG sprite (never in the root layout); Hermes uses a small PNG mask like CapCut instead of its 60 KB SVG; sprite hidden by clipping, not `display: none` (Codex's mask references another symbol).
- **Quality gates:** Playwright runs four projects (desktop and phone, light and dark). Both-theme impeccable scans use `npm run detect -- --cdp <port> --target <url>` against Playwright-controlled Chromium on `next start`; no `?theme=` override in production code. Tests that expect 4xx/5xx live outside the no-console-errors hook.
- **Hero line break on phones:** "Hey," / "I'm Nik." as in the mockup; type sizes follow the mockup's three breakpoint rules.
- **Page titles:** "Page | Nik Malhotra" (pipe, as today).
- **Fonts:** `next/font/google` Archivo with `display: "swap"`; builds need network for the font (allowed for build jobs).

## 10. Proposed build order (after Nik approves this spec and DESIGN.md)
1. **Theme and tokens + site shell** (both themes, toggle if approved, nav, footer, font): builder neon, code review astra, visual verdict opus.
2. **Home** (hero, intro, signature line drawing/motion) and **404**: same roles.
3. **(superseded by section 11 and the briefs in `briefs/005` to `briefs/008`).
4. **CV** from the PDF and FACTS.md: neon builds, astra reviews, Nik reads before merge.
5. Deploy to Vercel (Nik).
Steps 3 and 4 can run in parallel after step 1 merges.
