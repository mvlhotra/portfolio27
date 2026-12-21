# Review 008: Contact fix round recheck (opus)

**Verdict: approved. All four fix-round items are fixed and nothing visible or security-relevant regressed; no blocking findings.**

**Target:** `neon/008` at `b8ba359`, the commits after `f05baaf` (report section "Fix round (neon)" in `reports/008-astra.md`).
**Scope:** timeboxed recheck, blocking issues only. Ran in `../portfolio-neon-008` with `next build` then `next start -p 3481` (the worktree was not edited; `git status` clean afterwards).

---

## 1. Seven static outcome pages, real 404

- `next build` route table lists `○ /contact/result/{email,failed,limited,long,message,name,sent}` as static, and there's no dynamic `[outcome]` route anymore.
- `curl` (no JS): all seven return `200`, title `Contact | Nik Malhotra`. `/contact/result/x`, `/contact/result` and `/contact/result/result/../x` return `404` with the full server-rendered `Page not found | Nik Malhotra` page.
- Copy: the `limited` HTML matches my table word for word (`Your message didn't send.` as h3-size, the line plus the LinkedIn link, `Back to the form`). `ContactOutcome.tsx` uses the same copy as the table for `sent`, `failed` and the four field pages.
- Spacing: neon's measurements give h1 to heading 40, heading to line 12 (h2-size) and 8 (h3-size), line to link 24, with 0 overflow at 390, 768 and 1440 in both themes. That matches the table. I looked at `nojs-light-390-limited.png` and it agrees.

## 2. No outline on programmatic focus targets

- `contact.css`: `.contact-failure:focus, .contact-sent:focus { outline: none; }`. At specificity (0,2,0) it beats the global `:focus-visible` rule (0,1,0), and it only matches those two containers. Fields (`.contact-field :focus-visible`), the button and links keep the 2px ring.
- The keyboard-submit test asserts `outline-style: none` on the alert and status blocks, and a 2px solid ring on LinkedIn, `Send message` and `Send another message`. It passed in my run (below). I looked at `kbd-dark-390-failed.png` and there's no box around the message.

## 3. Rate-limit key and eviction

Live checks against `next start`:
- I sent 7 valid posts with `x-forwarded-for: 10.0.0.<n>, 5.5.5.5`, changing the leftmost hop each time. Results: `502 ×5, 429, 429` (502 because no Resend config is set). The spoofed leftmost hop no longer resets the bucket. A different IP still got `502`, not `429`.
- I filled the map with 4,200 distinct `x-real-ip` keys (over `MAX_BUCKETS` 4096). All got 502, and a fresh IP afterwards also got `502`, not `429`. So a full map no longer locks everyone out; it evicts the oldest bucket instead.

## 4. CR/LF in email, 413, no settings or address in responses

- JSON emails with `\r\n`, `\n` or a trailing `\r` all return `400 {"errors":{"email":"invalid"}}`. A native post with `%0D%0A` in the email gets `303` to `/contact/result/email`.
- A 70 KB JSON body returns `413 {"ok":false}` both with `Content-Length` and with `Transfer-Encoding: chunked`. An oversized native post gets `303` to `/contact/result/failed`.
- Every response body I saw was `{"ok":false}`, `{"errors":{...}}` or empty with a 303: the 400, 413, 415 and 502 responses. None of them contained a setting, the key, a provider message or an address. `send()` returns only a boolean.

## Checks run

| Check | Result |
|---|---|
| `npx next build` in `../portfolio-neon-008` | Succeeded, 14/14 static pages, route table as above |
| `curl` probes against `next start` (sections 1, 3, 4) | As stated above |
| `npx playwright test tests/contact-ui.spec.ts tests/contact-api.spec.ts` | `100 passed (6.8s)` |

I did not rerun the full `npm run check` or `npm run detect` in this timebox. Neon's report shows both clean.

---

## Blocking

None.

## Later

- **Header trust depends on the host.** `rateLimitKey` tries `x-vercel-forwarded-for`, then `x-nf-client-connection-ip`, `x-real-ip` and `x-forwarded-for`. On Vercel (the brief's target) the first one is set by the platform, so this is fine there. On any other host, a client can send `x-vercel-forwarded-for` themselves and rotate it to get around the limit. If the site ever moves off Vercel, use only that platform's own header.
- **Nav state on outcome pages.** On `/contact/result/*` the `Contact` nav item has no current-page underline (see `nojs-light-390-limited.png`), unlike `/contact`. This is cosmetic and doesn't block.
- **Duplicate sanitising.** `send()` re-runs `singleLine(email)`, but validation already rejects any email with CR/LF. It's harmless, so it can stay as defence in depth.
