# Brief 008: Contact form and Resend route

**Owner:** astra (builder)
**Branch:** astra/008, from `main` after brief 005 is merged
**Code reviewer:** neon. **Visual verdict:** opus (designer). **Merges:** Nik.

## Why this matters
Visitors reach Nik without his address ever being exposed, and a message never silently disappears. This is the "design for failure" piece: every outcome has a clear state, and nothing secret reaches the browser.

## Read first
`AGENTS.md`, `docs/PORTFOLIO-SPEC.md` (Contact, sections 6, 7 and **11**, which defines the route contract), `DESIGN.md` (Contact layout, form states, server response mapping), the mockup's Contact screen with every `?form=` state, and `node_modules/next/dist/docs/` on route handlers (with Cache Components on, do not export `dynamic`, `revalidate`, `fetchCache` or `runtime`).

## What to build
1. **Route** `src/app/api/contact/route.ts`, `POST` only, per spec section 11: shared validation (trimmed; name up to 100, email up to 254, message up to 5000 characters; body size bounded), honeypot returns success and sends nothing, CR and LF stripped from header fields, Reply-To set to the visitor, plain-text body, Resend's HTTP API called with `fetch` and a server-side timeout shorter than the client's, best-effort per-instance rate limit returning 429. Responses carry status and field codes only, never provider errors or settings. Server-only env vars: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (document them in `.env.example` with empty values; never commit real values).
2. **Form** on `/contact`: name, email, message and the hidden honeypot; `method="post"` with a real action so it never falls back to GET; JavaScript enhances it to fetch JSON. States from `DESIGN.md`: empty, field errors (focus moves to the first; fields revalidate after correction), sending (fields locked, duplicate submits blocked), sent, rate limited, failed (keeps everything typed, says what to do). Without JavaScript, the post returns a plain server page with the outcome and a way back.
3. Page styles in `src/app/contact/contact.css`; do not edit `globals.css` (if something shared is missing, stop and say so).

## Out of scope
Shell (005), Home (006), CV (007), creating the Resend account or Vercel settings (Nik does that), new dependencies.

## Allowed files
`src/app/contact/**`, `src/app/api/contact/**`, `src/lib/contact/**` (new), `.env.example` (new), `tests/contact-api.spec.ts`, `tests/contact-ui.spec.ts`, `reports/008-astra.md`, `reports/screens/008/**`.

## Dependencies
None (no `resend` package; use `fetch`).

## Done when
- API tests (Resend mocked, no real key needed): valid message sends once with the right fields; each invalid field returns its code; over-long fields rejected; honeypot returns success and sends nothing; CR/LF stripped; provider error and timeout return 502; rate limit returns 429; no response ever contains Nik's address, the key or a provider message.
- UI tests (route mocked with `page.route`): every state appears as designed, the typed message survives failure, duplicate submit is blocked, the form posts (never GET) with JavaScript off.
- Screenshots of every state at 390 and 1440 in both themes in `reports/screens/008/` for opus.

## Checks to run
- `npm run check` (all four Playwright projects).
- `npm run detect -- src/` and the rendered scan of `/contact` in both themes and in the error and failed states (spec section 11).
- Report every result, verbatim, in `reports/008-astra.md`.
