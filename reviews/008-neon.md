# Brief 008 code review

Reviewed `git diff main...astra/008` at `f05baaf` against `briefs/008-contact.md`, `docs/PORTFOLIO-SPEC.md` (sections 4, 6, 7 and 11) and `DESIGN.md`. All checks and adversarial probes ran against `/Users/nik/Projects/portfolio-astra-008` without editing it.

**Hold the merge until `/contact/result/[outcome]` stops serving first-hit 200 / blank-without-JS 404s for unknown slugs and `rateLimited` stops trusting the leftmost `x-forwarded-for` hop.**

## Security and contract checklist

The core contact handler and client form are well built and hold up under most break tests:

- **POST only:** `src/app/api/contact/route.ts` exports only `POST` (no `dynamic`/`revalidate`/`fetchCache`/`runtime` exports under Cache Components). Live `next start` returned `405` for `GET`, `HEAD`, `PUT`, `PATCH` and `DELETE`, and `204` (`Allow: OPTIONS, POST`) for `OPTIONS`.
- **Real POST form (never falls back to GET):** `src/app/contact/ContactForm.tsx:140` renders `<form method="post" action="/api/contact" noValidate ...>` in SSR HTML. Verified with JavaScript disabled in Playwright: valid and invalid submits both send `POST /api/contact` with no query string.
- **Shared, bounded validation and body cap:** `src/lib/contact/validation.ts` is shared by client and server (`100` / `254` / `5000` trimmed limits, non-strings rejected, linear non-backtracking email regex). `src/app/api/contact/route.ts:4-34` caps streamed UTF-8 bytes at 64 KiB (`65536` allowed, `65537` rejected, chunked >70 KiB without `Content-Length` rejected, invalid UTF-8 and non-object JSON rejected).
- **Honeypot:** `src/app/api/contact/route.ts:104` returns `200 {"ok":true}` (JSON) or `303 /contact/result/sent` (native) before validation, rate limiting or sending. Verified zero outbound Resend calls in live mock-Resend probes.
- **CR/LF stripped and Reply-To set from visitor:** `singleLine` (`src/lib/contact/validation.ts:8-10`) strips `\r` and `\n` from `name`, `email`, `CONTACT_FROM_EMAIL` and `CONTACT_TO_EMAIL`. Verified live with mock Resend: `subject` and `reply_to` contained no `\r` or `\n`, `reply_to` matched the visitor, body was plain text only, and `redirect: "error"` was set.
- **Server timeout shorter than client timeout:** `10_000` ms server (`src/app/api/contact/route.ts:60`) vs `15_000` ms client (`src/app/contact/ContactForm.tsx:74`). Verified live: a hanging mock Resend aborted at `10004ms` and returned `502 {"ok":false}` with sanitized log `contact_timeout`.
- **Codes only, no secrets or `NEXT_PUBLIC_`:** JSON responses return only `{ ok: boolean }` or `{ errors: ... }`; native redirects use only fixed slugs; server logs emit only four static codes (`contact_config_missing`, `contact_provider_rejected`, `contact_timeout`, `contact_provider_error`). Zero `NEXT_PUBLIC_` variables in the diff, `.env.example` values are empty, and live provider 500 / HTML / missing-id / timeout responses leaked nothing.
- **Duplicate submit and draft retention:** `pending` ref (`src/app/contact/ContactForm.tsx:50,65,71,97`) synchronously blocks concurrent submits while `aria-disabled="true"` keeps button focus and `readOnly` locks fields. The form remains mounted across `empty`, `errors`, `sending`, `failed` and `limited`, preserving all typed input.
- **Scope:** All 47 changed files are within brief 008's allowed list, with zero dependency changes and zero edits to `globals.css`, `layout.tsx` or `SiteNav.tsx`. Visual sign-off stays with opus.

## Findings by severity

### High

None.

### Medium

1. **Dynamic `/contact/result/[outcome]` breaks the 404 contract for unknown slugs.** `src/app/contact/result/[outcome]/page.tsx:1-26`. Under `cacheComponents: true`, the dynamic `[outcome]` segment builds as a Partial Prerender (`◐ /contact/result/[outcome]`) with an empty 0-byte `[outcome].html` fallback shell. Probing `next start` showed three regressions against `docs/PORTFOLIO-SPEC.md` section 4 and `DESIGN.md` section 7 ("rendered in the server HTML (not blank until JavaScript), with status 404 for unknown routes"):
   - On the first request to a fresh unknown slug (`/contact/result/never-seen-before-123`), `next start` returned **HTTP 200** with `<html id="__next_error__">` and no `<main>`.
   - On subsequent requests to unknown slugs (`/contact/result/bogus`, `/contact/result/toString`, `/contact/result/__proto__`), status became `404`, but the server HTML remained `<html id="__next_error__">` with no `<main>`: in Playwright with JavaScript disabled, `/contact/result/bogus` rendered a completely blank page (`title: ""`, `bodyText: ""`).
   - With JavaScript enabled, `/contact/result/bogus` rendered `Page not found.`, but kept `<title>Contact | Nik Malhotra</title>` from the static `metadata` export instead of `Page not found | Nik Malhotra`.

   Because there are only seven fixed outcome slugs (`name`, `email`, `message`, `long`, `sent`, `failed`, `limited`), replace `[outcome]/page.tsx` with seven static route files delegating to a shared server component under `src/app/contact/result/`. Every unknown `/contact/result/*` path will then fall straight through to the static root `not-found.tsx` (HTTP 404 on first hit, full server HTML without JS, and the 404 page title).

2. **Rate limiting trusts the leftmost `x-forwarded-for` entry and fails closed globally at 4,096 buckets.** `src/app/api/contact/route.ts:37-49`. Line 39 extracts `request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local"`, and line 47 returns `true` (HTTP 429) for all new IPs once `attempts.size >= 4096`. On Vercel directly, Vercel Edge overwrites `x-forwarded-for` with the client IP, which mitigates direct spoofing there. However, on Netlify (listed as the fallback host in `docs/PORTFOLIO-SPEC.md` section 2), behind any appending proxy/CDN, or on standalone `next start`, the leftmost value is client-controlled:
   - Rotating the leftmost entry while keeping the rightmost proxy-appended IP constant (`10.0.0.0, 198.51.100.40` through `10.0.0.6, 198.51.100.40`) bypassed the 5-attempt limit on every request (`[502,502,502,502,502,502,502]`).
   - Sending rotating leftmost entries (`198.18.a.b, 203.0.113.99`) against `next start` with mocked Resend delivered `4092` requests before hitting the 4,096-bucket cap, after which a fresh legitimate IP (`192.0.2.250`) immediately received `429 {"ok":false}` for up to 5 minutes.
   - Sending a leading comma (`", 198.51.100.50"`) produced an empty first segment and fell back to `"local"`, allowing one caller to exhaust the shared `"local"` bucket across distinct rightmost IPs.

   Prefer platform-overwritten single-IP headers first (`x-vercel-forwarded-for`, `x-nf-client-connection-ip`, `x-real-ip`), and when falling back to `x-forwarded-for`, take the rightmost non-empty hop rather than `[0]`.

### Low

3. **Targeted test gaps in `tests/contact-api.spec.ts`.**
   - Unsupported `Content-Type` (`src/app/api/contact/route.ts:101`, HTTP `415`) has no test; deleting line 101 would not fail the suite.
   - `tests/contact-api.spec.ts:94-99` ("limits actual body bytes without trusting Content-Length") omits `Content-Length` rather than sending a spoofed small `Content-Length` alongside an oversized streamed body (the streaming cap is still exercised, but the header-spoof case is not).
   - `tests/contact-api.spec.ts:150-155` ("production route rejects GET and accepts JSON without exposing settings") only sends a honeypot request (`200 { ok: true }`) to `next start`; it does not assert that production `400`, `415` or unconfigured `502` responses exclude settings and `PRIVACY_EMAIL`.
   - No test requests an unknown `/contact/result/<invalid>` path (which is how finding 1 slipped through).
   - `tests/contact-api.spec.ts:145-146` mocks `Date.now` to `now + 301_000` and inserts a bucket expiring at `now + 601_000` into the shared module-level `attempts` map without resetting it after `mock.restoreAll()`. Later tests only stay isolated because each increments `connection`.

4. **CR/LF stripping runs before email validation.** `src/lib/contact/validation.ts:31`. Stripping `\r` and `\n` from `email` before running `validate` silently rewrites `"a@example.test\r\n.evil.test"` into `"a@example.test.evil.test"` and accepts it (confirmed live against `next start`), rather than rejecting an email containing line breaks as `"invalid"`. No CR or LF reaches Resend, so this is not header injection, and `tests/contact-api.spec.ts:58` currently expects `" visi\ntor@example.test "` to succeed. Rejecting CR/LF in `email` while continuing to strip CR/LF from `name` and env headers would be stricter.

5. **Oversized bodies return `400` instead of `413`, and rejected Resend bodies stay uncancelled.** `src/app/api/contact/route.ts:103` returns `400 { errors: {} }` for payloads over 64 KiB (same as malformed JSON) instead of `413 Payload Too Large` (`{ ok: false }`). In `send()` (`src/app/api/contact/route.ts:72`), when `response.ok` is false, calling `await response.body?.cancel()` releases the underlying undici socket cleanly.

6. **No-JS failure and rate-limit outcome pages omit the LinkedIn fallback.** `src/app/contact/result/[outcome]/page.tsx:18-22`. `/contact/result/failed` shows only `Your message didn't send.` plus a `Contact` link, and `/contact/result/limited` shows only `Too many messages came from this connection in a short time.` plus a `Contact` link. This meets the letter of `DESIGN.md` ("status line and a link back to `/contact`, in the site shell"), but adding the LinkedIn fallback link on `failed` and `limited` avoids sending a no-JS visitor back into a failing form with no alternative path.

## Checks and adversarial probes

### Required suite in `/Users/nik/Projects/portfolio-astra-008`

Typecheck, lint and build ran inside the sandbox; Playwright (`npm run test:e2e`) and `impeccable detect` ran outside the sandbox because `next start` binds localhost port 3102 and the impeccable launcher reads its binary cache outside the workspace. `PRIVACY_EMAIL` was set in the environment. Target worktree `git status` remained clean throughout.

| Command | Result |
| --- | --- |
| `npm run typecheck && npm run lint && npm run build` (via `npm run check` step 1-3) | Exit 0: `next typegen`, `tsc --noEmit`, `eslint`, and `next build` (15/15 static pages) all passed. |
| `npm --prefix /Users/nik/Projects/portfolio-astra-008 run test:e2e` | Exit 0: `180 passed (15.1s)` across all 4 JS and 4 `@nojs` projects. |
| `npm --prefix /Users/nik/Projects/portfolio-astra-008 run detect -- src/` | Exit 0: 18 files scanned with regex-only notice, zero findings. |
| `git diff --check main...astra/008` | Exit 0, no output. |

### Live production break tests against `next start`

All scripts ran from the review scratch directory against the compiled build in `/Users/nik/Projects/portfolio-astra-008` (never touching real `api.resend.com`).

<details>
<summary>HTTP method, Content-Type, oversized body, CRLF, honeypot, rate-limit and outcome probes</summary>

```text
=== 1. HTTP Methods on /api/contact ===
GET: 405 allow= body=""
HEAD: 405 allow= body=""
PUT: 405 allow= body=""
PATCH: 405 allow= body=""
DELETE: 405 allow= body=""
OPTIONS: 204 allow=OPTIONS, POST body=""

=== 2. SSR HTML of /contact ===
GET /contact: 200, hasPostForm=true
hasNextPublic=false

=== 3. Content-Type checks ===
CT=null: 415 {"ok":false}
CT=text/plain: 415 {"ok":false}
CT=multipart/form-data; boundary=x: 415 {"ok":false}
CT=application/json; charset=utf-8: 200 {"ok":true}
CT=APPLICATION/JSON: 200 {"ok":true}

=== 4. Oversized body & malformed payloads ===
Exact 65536 bytes: 200 {"ok":true}
Over 65537 bytes: 400 {"errors":{}}
Chunked >70KB (no CL): 400 {"errors":{}}
Invalid UTF-8 JSON: 400 {"errors":{}}
Malformed JSON (<empty>): 400 {"errors":{}}
Malformed JSON ({): 400 {"errors":{}}
Malformed JSON ([]): 400 {"errors":{}}
Malformed JSON ("hello"): 400 {"errors":{}}
Malformed JSON (123): 400 {"errors":{}}
Malformed JSON (null): 400 {"errors":{}}
Native oversized: 303 loc=/contact/result/failed

=== 5. CRLF injection tests ===
email CRLF Bcc: 400 {"errors":{"email":"invalid"}}
email LF dot-domain: 502 {"ok":false}
name CRLF Bcc: 502 {"ok":false}
name CR only: 502 {"ok":false}

=== 6. Honeypot tests (JSON + Native) ===
JSON honeypot ("spam"): 200 {"ok":true}
JSON honeypot (" "): 200 {"ok":true}
JSON honeypot (true): 200 {"ok":true}
JSON honeypot (1): 200 {"ok":true}
Native honeypot: 303 loc=/contact/result/sent cc=no-store

=== 7. Rapid repeats & Rate limiting + X-Forwarded-For spoofing ===
7 rapid requests same IP: [502,502,502,502,502,429,429]
7 rapid requests rotating leftmost XFF (same rightmost 198.51.100.40): [502,502,502,502,502,502,502]
6 requests with leading comma XFF (distinct rightmost IPs): [502,502,502,502,502,429]
```

</details>

<details>
<summary>Mock-Resend production probes (CRLF payload, provider errors, real 10s timeout, 4096-map DoS, server log leak scan)</summary>

```text
=== 1. Valid send + CRLF stripping in real production server ===
CRLF JSON response: 200 {"ok":true} clean: true
Resend call count: 1
Resend payload: {"subject":"Contact: AliceBcc: evil@example.testSubject: Pwned","reply_to":"alice@example.test","text":"AliceBcc: evil@example.testSubject: Pwned <alice@example.test>\n\nHello\r\nWorld","redirect":"error","hasSignal":true,"hasCRLFInSubject":false,"hasCRLFInReplyTo":false}

=== 2. Honeypot sends ZERO calls to Resend ===
Honeypot JSON: 200 {"ok":true} resend calls: 0

=== 3. Native form valid post + CRLF normalization ===
Native valid: 303 loc= /contact/result/sent calls= 1
Native Resend body: {"from":"secret-from@example.test","to":["secret-inbox@example.test"],"reply_to":"native@example.test","subject":"Contact: NativeUser","text":"NativeUser <native@example.test>\n\nLine1\nLine2"}

=== 4. Provider errors (500, badjson, noid) leak check ===
Mode error500: status=502 body={"ok":false} clean=true
Mode badjson: status=502 body={"ok":false} clean=true
Mode noid: status=502 body={"ok":false} clean=true

=== 5. Real 10s server-side provider timeout ===
Provider hang: status=502 elapsed=10004ms body={"ok":false} clean=true

=== 6. Map cap (4096 entries) DoS via rotating X-Forwarded-For ===
4096-map cap hit at batch idx=4092; fresh legitimate IP status=429 body={"ok":false}; total Resend sends=4092

=== 7. Server logs leak check ===
Server logs clean of all secrets: true
Logged error codes: [
  'contact_provider_rejected',
  'contact_provider_error',
  'contact_provider_rejected',
  'contact_timeout'
]
```

</details>

<details>
<summary>Playwright browser probes for JS-off submit and unknown /contact/result/* slugs</summary>

```text
never-seen-before-123: 200 hasMain= false hasNextError= true len= 17495

=== 1. /contact/result/bogus with JS OFF ===
JS-off /contact/result/bogus: { status: 404, title: '', bodyText: '""', htmlId: '__next_error__' }

=== 2. /contact/result/bogus with JS ON ===
JS-on /contact/result/bogus: {
  status: 404,
  title: 'Contact | Nik Malhotra',
  h1: 'Page not found.',
  bodyText: `"Nik Malhotra\nHome\nWork\nCV\nContact\nPage not found.\n\nThis address doesn't lead anywhere.\n\nHome\nWork\nCV"`
}

=== 3. Full JS-off valid submission -> 303 -> /contact/result/sent ===
JS-off valid submit: {
  methods: [ { method: 'POST', url: 'http://127.0.0.1:3192/api/contact' } ],
  finalUrl: 'http://127.0.0.1:3192/contact/result/sent',
  mainText: 'Contact Message sent. Send another message'
}

=== 4. Check JS-off /contact/result/failed & /contact/result/limited copy ===
/contact/result/failed mainText: "Contact Your message didn't send. Contact"
/contact/result/limited mainText: "Contact Too many messages came from this connection in a short time. Contact"
```

</details>
