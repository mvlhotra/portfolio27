# Report 008: astra

**Branch:** astra/008
**Status:** done

## What I built

Replaced the Contact placeholder with the approved form. It validates on submit, rechecks corrections, moves focus to the first error, locks the controls while sending, and keeps the draft on failure or rate limiting. Success replaces the form and offers a fresh one. The native form posts to the same endpoint with JavaScript disabled.

The POST handler bounds the incoming stream, validates the fields, discards honeypot submissions and sends plain text through the [Resend HTTP API](https://resend.com/docs/api-reference/emails/send-email). The visitor is the reply address. Delivery tests replace fetch in the test process. No live email was sent.

## Files changed

- `src/app/contact/page.tsx`, `ContactForm.tsx`, `contact.css` and `result/[outcome]/page.tsx` under the same directory.
- `src/app/api/contact/route.ts`, `src/lib/contact/validation.ts`, `src/lib/contact/messages.ts` and the empty server settings in `.env.example`.
- `tests/contact-api.spec.ts` and `tests/contact-ui.spec.ts`.
- This report and [36 screenshots for opus](screens/008/). Each theme and width has the empty form and five named states.
- No shared file, dependency or configuration changes.

## Checks run and results

| Check | Final result |
| --- | --- |
| `npm run check` | Exit 0. Typecheck, lint and build passed. Playwright passed 180 tests in 12.9s across desktop and phone, light and dark, including the matching no-JS projects. |
| `npm run detect -- src/` and `npx impeccable detect src/` | Both exited 0 with the source scanner's regex-only warning. |
| Direct URL scans with npm and npx | Both exited 0 for Contact and all seven native outcomes. |
| Playwright Chromium and `npm run detect -- --cdp 9239 --target <url> --json` | 38 scans returned `[]`. Six states at 390 and 1440 in each theme plus seven outcome pages at 1440 in each theme. |
| Screenshot checks | Zero horizontal overflow at 390, 768 and 1440 in either theme. No uncaught page errors. |
| `git diff aae44ef --check` | Exit 0, no output before this report. |

Full command output follows the handoff notes. The privacy check used the supplied environment value. Private workstation paths in earlier failure traces are replaced by `<worktree>`. Terminal line endings and trailing whitespace are normalized.

## Decisions and trade-offs

- The body cap is 64 KiB, including for streamed requests. It allows percent-encoded native forms. Resend times out at 10 seconds, the client at 15 seconds. A successful provider response must include an ID.
- Five valid send attempts per five-minute window per [forwarded client IP](https://vercel.com/docs/headers/request-headers#x-forwarded-for) per warm instance. Requests without a forwarded address share a bucket. There is a 4,096-bucket cap. Cold starts reset the counters and separate instances do not coordinate.
- Native form posts use a 303 redirect to a server-rendered status page inside the shared layout. Only a fixed outcome code enters the URL. A validation failure identifies the first invalid field. Refreshing the result cannot resend the form. Draft retention on the page is an enhanced-form feature. The native status page never echoes the draft.
- The screenshot run used the mockup sample with a reserved example domain, waited for fonts and captured unfocused states to match the reference. Focus behavior is tested separately. The 390px error capture differed slightly from the stored PNG. The live mockup and built page measured the same positions and heights for visible fields, errors, button and footer in that state.

## What broke or surprised me

- The first typecheck of the UI test needed a form element type for requestSubmit. The first full browser run matched Next's route announcer alongside the form alert. Scoping to the form fixed all 16 locator failures. Another attempt found the configured Playwright port busy. The retry ran after it cleared.
- The direct scanner could not create its default temporary profile or launch multiprocess Chromium here. It passed with a writable temporary directory and the installed Playwright headless shell in single-process mode. The first synchronous CDP harness blocked Playwright and was stopped. The asynchronous run completed every scan. The npx commands used an offline temporary npm prefix pointing at the repo's pinned launcher, with no package installation.

## Open questions / [Nik to fill] items

No missing copy. Neon owns code review and opus owns the visual verdict. Before live delivery, Nik needs to set up Resend and supply the three server settings from `.env.example` in Vercel. Inbox delivery remains unverified.

## Command output

<details>
<summary>npm run check (final, exit 0)</summary>

```text

> portfolio@0.1.0 check
> npm run typecheck && npm run lint && npm run build && npm run test:e2e


> portfolio@0.1.0 pretypecheck
> next typegen

Generating route types...
✓ Types generated successfully

> portfolio@0.1.0 typecheck
> tsc --noEmit


> portfolio@0.1.0 lint
> eslint


> portfolio@0.1.0 build
> next build

▲ Next.js 16.5.0 (Turbopack)
✓ Running next.config.ts took 20ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 78ms
  Running TypeScript ...
  Finished TypeScript in 829ms ...
  Collecting page data using 9 workers ...
  Generating static pages using 9 workers (0/15) ...
  Generating static pages using 9 workers (3/15)
  Generating static pages using 9 workers (7/15)
  Generating static pages using 9 workers (11/15)
✓ Generating static pages using 9 workers (15/15) in 299ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/contact
├ ○ /contact
├   /contact/result/[outcome]
│ ├ ◐ /contact/result/[outcome]
│ ├ ○ /contact/result/name
│ ├ ○ /contact/result/email
│ └ ○ [+5 more paths]
├ ○ /cv
└ ○ /work


○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
ƒ  (Dynamic)            server-rendered on demand


> portfolio@0.1.0 test:e2e
> playwright test

[WebServer] (node:79880) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 180 tests using 5 workers

(node:79889) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:79886) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:79887) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:79890) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:79888) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓    5 [desktop-dark] › tests/contact-api.spec.ts:51:1 › sends once to Resend, strips header line breaks and preserves plain text (8ms)
  ✓    1 [desktop-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects answers 307 to /work without following (37ms)
  ✓    6 [desktop-dark] › tests/contact-api.spec.ts:77:1 › reports field codes, rejects non-strings and accepts the trimmed limits (24ms)
  ✓    8 [desktop-dark] › tests/contact-api.spec.ts:94:1 › limits actual body bytes without trusting Content-Length and handles malformed JSON (5ms)
  ✓    7 [desktop-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects/anything answers 307 to /work without following (7ms)
  ✓    9 [desktop-dark] › tests/contact-api.spec.ts:101:1 › honeypot succeeds silently before validation (2ms)
  ✓   10 [desktop-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects/nested/path answers 307 to /work without following (7ms)
  ✓   11 [desktop-dark] › tests/contact-api.spec.ts:107:1 › missing configuration, provider errors and unreadable replies fail privately (4ms)
  ✓   13 [desktop-dark] › tests/contact-api.spec.ts:124:1 › aborts Resend before the client deadline and returns 502 (7ms)
  ✓   14 [desktop-dark] › tests/contact-api.spec.ts:139:1 › limits attempts per connection and expires the window (10ms)
  ✓   15 [desktop-dark] › tests/contact-api.spec.ts:150:1 › production route rejects GET and accepts JSON without exposing settings (48ms)
  ✓   16 [desktop-dark] › tests/contact-api.spec.ts:157:1 › native posts return only an outcome code for delivery, rejection and throttling (5ms)
  ✓   12 [desktop-dark] › tests/routes.spec.ts:22:3 › Not found (404) › unknown path answers 404 and marks no nav link as current (124ms)
  ✓   17 [desktop-dark] › tests/contact-api.spec.ts:178:1 › native outcome HTML and RSC contain no private address or settings (207ms)
  ✓   18 [desktop-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › / loads and fits the viewport (123ms)
  ✓   20 [desktop-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /work loads and fits the viewport (71ms)
  ✓   21 [desktop-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /cv loads and fits the viewport (80ms)
  ✓   19 [desktop-dark] › tests/theme.spec.ts:43:3 › Theme system and toggle › follows the system theme by default and responds to live OS changes (158ms)
  ✓   22 [desktop-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /contact loads and fits the viewport (66ms)
  ✓    4 [desktop-dark] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (526ms)
  ✓   25 [desktop-dark] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (220ms)
  ✓   23 [desktop-dark] › tests/theme.spec.ts:76:3 › Theme system and toggle › flipping switches theme, updates label, and survives reload (375ms)
  ✓   26 [desktop-dark] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (143ms)
  ✓   24 [desktop-dark] › tests/smoke.spec.ts:46:3 › Portfolio pages › Main navigation follows each link and updates the current page (499ms)
  ✓   29 [desktop-dark] › tests/smoke.spec.ts:56:3 › Portfolio pages › Work page shows only the coming soon panel (70ms)
  ✓    3 [desktop-dark] › tests/reveal.spec.ts:44:3 › Section reveal › offscreen boundary hides only below-fold blocks and scroll reveals them (1.1s)
  ✓   30 [desktop-dark] › tests/smoke.spec.ts:64:3 › Portfolio pages › Footer has only GitHub and LinkedIn links and no mailto (71ms)
  ✓   28 [desktop-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (230ms)
  ✓   32 [desktop-dark] › tests/smoke.spec.ts:84:3 › Portfolio pages › Reduced motion disables reveals and animations (61ms)
  ✓   27 [desktop-dark] › tests/theme.spec.ts:121:3 › Theme system and toggle › first paint already has the saved theme background before hydration (423ms)
  ✓   33 [desktop-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (249ms)
  ✓   31 [desktop-dark] › tests/reveal.spec.ts:109:3 › Section reveal › focus reveals hidden and mid-fade blocks immediately with no transition (368ms)
(node:79934) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:79935) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   36 [desktop-light] › tests/contact-api.spec.ts:51:1 › sends once to Resend, strips header line breaks and preserves plain text (9ms)
  ✓   37 [desktop-light] › tests/contact-api.spec.ts:77:1 › reports field codes, rejects non-strings and accepts the trimmed limits (22ms)
  ✓   39 [desktop-light] › tests/contact-api.spec.ts:94:1 › limits actual body bytes without trusting Content-Length and handles malformed JSON (6ms)
  ✓   40 [desktop-light] › tests/contact-api.spec.ts:101:1 › honeypot succeeds silently before validation (2ms)
  ✓   41 [desktop-light] › tests/contact-api.spec.ts:107:1 › missing configuration, provider errors and unreadable replies fail privately (5ms)
  ✓   42 [desktop-light] › tests/contact-api.spec.ts:124:1 › aborts Resend before the client deadline and returns 502 (8ms)
  ✓   43 [desktop-light] › tests/contact-api.spec.ts:139:1 › limits attempts per connection and expires the window (9ms)
  ✓   35 [desktop-dark] › tests/reveal.spec.ts:227:3 › Section reveal › turning on reduced motion live reveals hidden blocks and clears rv-on (137ms)
  ✓   44 [desktop-light] › tests/contact-api.spec.ts:150:1 › production route rejects GET and accepts JSON without exposing settings (42ms)
  ✓   46 [desktop-light] › tests/contact-api.spec.ts:157:1 › native posts return only an outcome code for delivery, rejection and throttling (5ms)
  ✓   34 [desktop-dark] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (355ms)
  ✓   45 [desktop-dark] › tests/reveal.spec.ts:252:3 › Section reveal › fails open when IntersectionObserver is missing or observe throws (135ms)
  ✓   47 [desktop-light] › tests/contact-api.spec.ts:178:1 › native outcome HTML and RSC contain no private address or settings (108ms)
  ✓   48 [desktop-dark] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (151ms)
  ✓   38 [desktop-light] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (451ms)
(node:79940) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   51 [desktop-light] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (215ms)
  ✓   53 [desktop-light] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (148ms)
  ✓   54 [desktop-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (202ms)
  ✓   55 [desktop-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (198ms)
  ✓   49 [desktop-dark] › tests/reveal.spec.ts:308:3 › Section reveal › client navigation cleans up old targets and re-observes on return (1.2s)
  ✓    2 [desktop-dark] › tests/privacy.spec.ts:53:3 › Privacy › no mailto or private address appears in HTML, RSC payload, DOM, or emitted client JS (3.0s)
  ✓   57 [desktop-dark] › tests/reveal.spec.ts:365:3 › Section reveal › navigating to a route with zero reveal targets clears rv-on (190ms)
  ✓   56 [desktop-light] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (351ms)
(node:79944) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   59 [desktop-light] › tests/routes.spec.ts:11:5 › Redirects › /projects answers 307 to /work without following (35ms)
  ✓   60 [desktop-light] › tests/routes.spec.ts:11:5 › Redirects › /projects/anything answers 307 to /work without following (4ms)
  ✓   61 [desktop-light] › tests/routes.spec.ts:11:5 › Redirects › /projects/nested/path answers 307 to /work without following (3ms)
(node:79946) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   52 [desktop-light] › tests/reveal.spec.ts:44:3 › Section reveal › offscreen boundary hides only below-fold blocks and scroll reveals them (1.1s)
  ✓   58 [desktop-light] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (140ms)
  ✓   65 [desktop-light] › tests/theme.spec.ts:43:3 › Theme system and toggle › follows the system theme by default and responds to live OS changes (152ms)
  ✓   62 [desktop-light] › tests/routes.spec.ts:22:3 › Not found (404) › unknown path answers 404 and marks no nav link as current (143ms)
  ✓   64 [desktop-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › / loads and fits the viewport (141ms)
  ✓   66 [desktop-light] › tests/theme.spec.ts:76:3 › Theme system and toggle › flipping switches theme, updates label, and survives reload (200ms)
  ✓   67 [desktop-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /work loads and fits the viewport (88ms)
  ✓   69 [desktop-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /cv loads and fits the viewport (99ms)
  ✓   63 [desktop-light] › tests/reveal.spec.ts:109:3 › Section reveal › focus reveals hidden and mid-fade blocks immediately with no transition (514ms)
(node:79952) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   70 [desktop-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /contact loads and fits the viewport (111ms)
  ✓   72 [phone-dark] › tests/contact-api.spec.ts:51:1 › sends once to Resend, strips header line breaks and preserves plain text (10ms)
  ✓   74 [phone-dark] › tests/contact-api.spec.ts:77:1 › reports field codes, rejects non-strings and accepts the trimmed limits (26ms)
  ✓   75 [phone-dark] › tests/contact-api.spec.ts:94:1 › limits actual body bytes without trusting Content-Length and handles malformed JSON (9ms)
  ✓   76 [phone-dark] › tests/contact-api.spec.ts:101:1 › honeypot succeeds silently before validation (2ms)
  ✓   77 [phone-dark] › tests/contact-api.spec.ts:107:1 › missing configuration, provider errors and unreadable replies fail privately (4ms)
  ✓   78 [phone-dark] › tests/contact-api.spec.ts:124:1 › aborts Resend before the client deadline and returns 502 (8ms)
  ✓   79 [phone-dark] › tests/contact-api.spec.ts:139:1 › limits attempts per connection and expires the window (11ms)
  ✓   71 [desktop-light] › tests/reveal.spec.ts:227:3 › Section reveal › turning on reduced motion live reveals hidden blocks and clears rv-on (200ms)
  ✓   80 [phone-dark] › tests/contact-api.spec.ts:150:1 › production route rejects GET and accepts JSON without exposing settings (41ms)
  ✓   82 [phone-dark] › tests/contact-api.spec.ts:157:1 › native posts return only an outcome code for delivery, rejection and throttling (7ms)
  ✓   68 [desktop-light] › tests/theme.spec.ts:121:3 › Theme system and toggle › first paint already has the saved theme background before hydration (436ms)
  ✓   81 [desktop-light] › tests/reveal.spec.ts:252:3 › Section reveal › fails open when IntersectionObserver is missing or observe throws (166ms)
  ✓   83 [phone-dark] › tests/contact-api.spec.ts:178:1 › native outcome HTML and RSC contain no private address or settings (125ms)
(node:79983) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   73 [desktop-light] › tests/smoke.spec.ts:46:3 › Portfolio pages › Main navigation follows each link and updates the current page (555ms)
  ✓   87 [desktop-light] › tests/smoke.spec.ts:56:3 › Portfolio pages › Work page shows only the coming soon panel (70ms)
  ✓   88 [desktop-light] › tests/smoke.spec.ts:64:3 › Portfolio pages › Footer has only GitHub and LinkedIn links and no mailto (62ms)
  ✓   50 [desktop-light] › tests/privacy.spec.ts:53:3 › Privacy › no mailto or private address appears in HTML, RSC payload, DOM, or emitted client JS (2.9s)
  ✓   89 [desktop-light] › tests/smoke.spec.ts:84:3 › Portfolio pages › Reduced motion disables reveals and animations (76ms)
  ✓   86 [phone-dark] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (390ms)
(node:79987) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:79988) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   92 [phone-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects answers 307 to /work without following (35ms)
  ✓   93 [phone-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects/anything answers 307 to /work without following (3ms)
  ✓   94 [phone-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects/nested/path answers 307 to /work without following (3ms)
  ✓   90 [phone-dark] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (213ms)
  ✓   95 [phone-dark] › tests/routes.spec.ts:22:3 › Not found (404) › unknown path answers 404 and marks no nav link as current (97ms)
  ✓   96 [phone-dark] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (141ms)
  ✓   84 [desktop-light] › tests/reveal.spec.ts:308:3 › Section reveal › client navigation cleans up old targets and re-observes on return (1.2s)
  ✓   97 [phone-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › / loads and fits the viewport (88ms)
  ✓  100 [phone-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /work loads and fits the viewport (77ms)
  ✓   98 [phone-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (230ms)
  ✓  101 [phone-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /cv loads and fits the viewport (79ms)
  ✓   99 [desktop-light] › tests/reveal.spec.ts:365:3 › Section reveal › navigating to a route with zero reveal targets clears rv-on (208ms)
  ✓  103 [phone-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /contact loads and fits the viewport (85ms)
  ✓  102 [phone-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (211ms)
(node:79993) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  105 [phone-dark] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (363ms)
  ✓  104 [phone-dark] › tests/smoke.spec.ts:46:3 › Portfolio pages › Main navigation follows each link and updates the current page (481ms)
  ✓   91 [phone-dark] › tests/reveal.spec.ts:44:3 › Section reveal › offscreen boundary hides only below-fold blocks and scroll reveals them (1.0s)
  ✓  108 [phone-dark] › tests/smoke.spec.ts:56:3 › Portfolio pages › Work page shows only the coming soon panel (83ms)
  ✓  106 [phone-dark] › tests/theme.spec.ts:43:3 › Theme system and toggle › follows the system theme by default and responds to live OS changes (172ms)
  ✓  107 [phone-dark] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (171ms)
  ✓  110 [phone-dark] › tests/smoke.spec.ts:64:3 › Portfolio pages › Footer has only GitHub and LinkedIn links and no mailto (89ms)
  ✓  112 [phone-dark] › tests/smoke.spec.ts:84:3 › Portfolio pages › Reduced motion disables reveals and animations (89ms)
  ✓  109 [phone-dark] › tests/reveal.spec.ts:109:3 › Section reveal › focus reveals hidden and mid-fade blocks immediately with no transition (379ms)
  ✓  111 [phone-dark] › tests/theme.spec.ts:76:3 › Theme system and toggle › flipping switches theme, updates label, and survives reload (363ms)
(node:80001) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  115 [phone-light] › tests/contact-api.spec.ts:51:1 › sends once to Resend, strips header line breaks and preserves plain text (9ms)
  ✓  116 [phone-light] › tests/contact-api.spec.ts:77:1 › reports field codes, rejects non-strings and accepts the trimmed limits (31ms)
  ✓  117 [phone-light] › tests/contact-api.spec.ts:94:1 › limits actual body bytes without trusting Content-Length and handles malformed JSON (9ms)
  ✓  118 [phone-light] › tests/contact-api.spec.ts:101:1 › honeypot succeeds silently before validation (2ms)
  ✓  119 [phone-light] › tests/contact-api.spec.ts:107:1 › missing configuration, provider errors and unreadable replies fail privately (5ms)
(node:80002) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  120 [phone-light] › tests/contact-api.spec.ts:124:1 › aborts Resend before the client deadline and returns 502 (11ms)
  ✓  121 [phone-light] › tests/contact-api.spec.ts:139:1 › limits attempts per connection and expires the window (10ms)
  ✓  113 [phone-dark] › tests/reveal.spec.ts:227:3 › Section reveal › turning on reduced motion live reveals hidden blocks and clears rv-on (182ms)
  ✓  122 [phone-light] › tests/contact-api.spec.ts:150:1 › production route rejects GET and accepts JSON without exposing settings (41ms)
  ✓  125 [phone-light] › tests/contact-api.spec.ts:157:1 › native posts return only an outcome code for delivery, rejection and throttling (5ms)
  ✓  126 [phone-light] › tests/contact-api.spec.ts:178:1 › native outcome HTML and RSC contain no private address or settings (96ms)
  ✓  124 [phone-dark] › tests/reveal.spec.ts:252:3 › Section reveal › fails open when IntersectionObserver is missing or observe throws (132ms)
  ✓  114 [phone-dark] › tests/theme.spec.ts:121:3 › Theme system and toggle › first paint already has the saved theme background before hydration (501ms)
  ✓   85 [phone-dark] › tests/privacy.spec.ts:53:3 › Privacy › no mailto or private address appears in HTML, RSC payload, DOM, or emitted client JS (2.9s)
(node:80022) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  123 [phone-light] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (476ms)
(node:80036) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  131 [phone-light] › tests/routes.spec.ts:11:5 › Redirects › /projects answers 307 to /work without following (43ms)
  ✓  132 [phone-light] › tests/routes.spec.ts:11:5 › Redirects › /projects/anything answers 307 to /work without following (4ms)
  ✓  133 [phone-light] › tests/routes.spec.ts:11:5 › Redirects › /projects/nested/path answers 307 to /work without following (4ms)
  ✓  130 [phone-light] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (231ms)
  ✓  135 [phone-light] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (157ms)
  ✓  134 [phone-light] › tests/routes.spec.ts:22:3 › Not found (404) › unknown path answers 404 and marks no nav link as current (98ms)
  ✓  137 [phone-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › / loads and fits the viewport (67ms)
  ✓  138 [phone-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /work loads and fits the viewport (65ms)
  ✓  136 [phone-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (226ms)
  ✓  139 [phone-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /cv loads and fits the viewport (59ms)
  ✓  141 [phone-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /contact loads and fits the viewport (69ms)
  ✓  128 [phone-dark] › tests/reveal.spec.ts:308:3 › Section reveal › client navigation cleans up old targets and re-observes on return (1.2s)
  ✓  140 [phone-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (197ms)
  ✓  143 [phone-dark] › tests/reveal.spec.ts:365:3 › Section reveal › navigating to a route with zero reveal targets clears rv-on (165ms)
  ✓  144 [phone-light] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (316ms)
(node:80043) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  142 [phone-light] › tests/smoke.spec.ts:46:3 › Portfolio pages › Main navigation follows each link and updates the current page (458ms)
  ✓  129 [phone-light] › tests/reveal.spec.ts:44:3 › Section reveal › offscreen boundary hides only below-fold blocks and scroll reveals them (1.1s)
  ✓  146 [phone-light] › tests/smoke.spec.ts:56:3 › Portfolio pages › Work page shows only the coming soon panel (75ms)
  ✓  145 [phone-light] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (128ms)
  ✓  149 [phone-light] › tests/smoke.spec.ts:64:3 › Portfolio pages › Footer has only GitHub and LinkedIn links and no mailto (84ms)
  ✓  150 [phone-light] › tests/smoke.spec.ts:84:3 › Portfolio pages › Reduced motion disables reveals and animations (87ms)
  ✓  147 [phone-light] › tests/theme.spec.ts:43:3 › Theme system and toggle › follows the system theme by default and responds to live OS changes (172ms)
(node:80046) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  148 [phone-light] › tests/reveal.spec.ts:109:3 › Section reveal › focus reveals hidden and mid-fade blocks immediately with no transition (430ms)
(node:80047) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  153 [phone-light] › tests/reveal.spec.ts:227:3 › Section reveal › turning on reduced motion live reveals hidden blocks and clears rv-on (144ms)
  ✓  151 [phone-light] › tests/theme.spec.ts:76:3 › Theme system and toggle › flipping switches theme, updates label, and survives reload (400ms)
  ✓  155 [phone-light] › tests/reveal.spec.ts:252:3 › Section reveal › fails open when IntersectionObserver is missing or observe throws (154ms)
  ✓  154 [desktop-dark-nojs] › tests/routes.spec.ts:44:5 › Not found (404) › with JavaScript disabled @nojs › /missing answers 404 with heading and links in server HTML (112ms)
  ✓  158 [desktop-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › / shows full content with JavaScript disabled (70ms)
  ✓  159 [desktop-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /work shows full content with JavaScript disabled (65ms)
  ✓  152 [desktop-dark-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (489ms)
  ✓  160 [desktop-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /cv shows full content with JavaScript disabled (66ms)
  ✓  161 [desktop-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /contact shows full content with JavaScript disabled (58ms)
  ✓  156 [phone-light] › tests/theme.spec.ts:121:3 › Theme system and toggle › first paint already has the saved theme background before hydration (407ms)
(node:80053) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  127 [phone-light] › tests/privacy.spec.ts:53:3 › Privacy › no mailto or private address appears in HTML, RSC payload, DOM, or emitted client JS (2.9s)
(node:80055) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:80057) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:80059) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  163 [desktop-light-nojs] › tests/routes.spec.ts:44:5 › Not found (404) › with JavaScript disabled @nojs › /missing answers 404 with heading and links in server HTML (114ms)
  ✓  164 [desktop-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › / shows full content with JavaScript disabled (111ms)
  ✓  166 [desktop-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /work shows full content with JavaScript disabled (106ms)
  ✓  167 [desktop-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /cv shows full content with JavaScript disabled (82ms)
  ✓  157 [phone-light] › tests/reveal.spec.ts:308:3 › Section reveal › client navigation cleans up old targets and re-observes on return (1.2s)
  ✓  168 [desktop-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /contact shows full content with JavaScript disabled (88ms)
(node:80068) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  162 [desktop-light-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (624ms)
  ✓  169 [phone-light] › tests/reveal.spec.ts:365:3 › Section reveal › navigating to a route with zero reveal targets clears rv-on (262ms)
(node:80105) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  170 [phone-dark-nojs] › tests/routes.spec.ts:44:5 › Not found (404) › with JavaScript disabled @nojs › /missing answers 404 with heading and links in server HTML (106ms)
(node:80107) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  165 [phone-dark-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (622ms)
(node:80108) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  171 [phone-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › / shows full content with JavaScript disabled (89ms)
(node:80111) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  174 [phone-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /work shows full content with JavaScript disabled (78ms)
  ✓  176 [phone-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /cv shows full content with JavaScript disabled (68ms)
  ✓  173 [phone-light-nojs] › tests/routes.spec.ts:44:5 › Not found (404) › with JavaScript disabled @nojs › /missing answers 404 with heading and links in server HTML (87ms)
  ✓  177 [phone-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /contact shows full content with JavaScript disabled (76ms)
  ✓  175 [phone-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › / shows full content with JavaScript disabled (95ms)
  ✓  178 [phone-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /work shows full content with JavaScript disabled (68ms)
  ✓  179 [phone-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /cv shows full content with JavaScript disabled (64ms)
  ✓  172 [phone-light-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (426ms)
  ✓  180 [phone-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /contact shows full content with JavaScript disabled (65ms)

  180 passed (12.9s)
```

</details>

<details>
<summary>npm run detect -- src/ (exit 0)</summary>

```text

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect src/


18 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```

</details>

<details>
<summary>npx impeccable detect src/ (exit 0)</summary>

```text

18 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```

</details>

### Rendered checks

Served with `npm run start -- --hostname 127.0.0.1 --port 3108`. For each URL below, the direct scan loop ran `npm run detect -- URL` followed by `npx impeccable detect URL`. The latter was silent on success. The CDP log labels each viewport and state before the associated command. 768px entries are screenshot checks only.

<details>
<summary>Direct URL scans with npm and npx (exit 0)</summary>

```text
/contact

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect http://localhost:3108/contact

Both exit 0
/contact/result/name

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect http://localhost:3108/contact/result/name

Both exit 0
/contact/result/email

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect http://localhost:3108/contact/result/email

Both exit 0
/contact/result/message

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect http://localhost:3108/contact/result/message

Both exit 0
/contact/result/long

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect http://localhost:3108/contact/result/long

Both exit 0
/contact/result/sent

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect http://localhost:3108/contact/result/sent

Both exit 0
/contact/result/failed

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect http://localhost:3108/contact/result/failed

Both exit 0
/contact/result/limited

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect http://localhost:3108/contact/result/limited

Both exit 0
```

</details>

<details>
<summary>Playwright screenshot run and rendered CDP scans (exit 0)</summary>

```text
dark 390 empty overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 390 errors overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 390 sending overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 390 sent overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 390 failed overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 390 limited overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 768 empty overflow 0
dark 768 errors overflow 0
dark 768 sending overflow 0
dark 768 sent overflow 0
dark 768 failed overflow 0
dark 768 limited overflow 0
dark 1440 empty overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 1440 errors overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 1440 sending overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 1440 sent overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 1440 failed overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 1440 limited overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

dark 1440 name overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/name --json

[]

dark 1440 email overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/email --json

[]

dark 1440 message overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/message --json

[]

dark 1440 long overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/long --json

[]

dark 1440 sent overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/sent --json

[]

dark 1440 failed overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/failed --json

[]

dark 1440 limited overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/limited --json

[]

light 390 empty overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 390 errors overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 390 sending overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 390 sent overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 390 failed overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 390 limited overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 768 empty overflow 0
light 768 errors overflow 0
light 768 sending overflow 0
light 768 sent overflow 0
light 768 failed overflow 0
light 768 limited overflow 0
light 1440 empty overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 1440 errors overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 1440 sending overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 1440 sent overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 1440 failed overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 1440 limited overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact --json

[]

light 1440 name overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/name --json

[]

light 1440 email overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/email --json

[]

light 1440 message overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/message --json

[]

light 1440 long overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/long --json

[]

light 1440 sent overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/sent --json

[]

light 1440 failed overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/failed --json

[]

light 1440 limited overflow 0

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9239 --target http://localhost:3108/contact/result/limited --json

[]

Captured 36 screenshots. No uncaught page errors.
```

</details>

### Earlier checks and retries

<details>
<summary>npm run typecheck (exit 0)</summary>

```text

> portfolio@0.1.0 pretypecheck
> next typegen

Generating route types...
✓ Types generated successfully

> portfolio@0.1.0 typecheck
> tsc --noEmit

```

</details>

<details>
<summary>npm run lint (exit 0)</summary>

```text

> portfolio@0.1.0 lint
> eslint

```

</details>

<details>
<summary>npm run build (exit 0)</summary>

```text

> portfolio@0.1.0 build
> next build

▲ Next.js 16.5.0 (Turbopack)
✓ Running next.config.ts took 20ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 1278ms
  Running TypeScript ...
  Finished TypeScript in 1266ms ...
  Collecting page data using 9 workers ...
  Generating static pages using 9 workers (0/15) ...
  Generating static pages using 9 workers (3/15)
  Generating static pages using 9 workers (7/15)
  Generating static pages using 9 workers (11/15)
✓ Generating static pages using 9 workers (15/15) in 307ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/contact
├ ○ /contact
├   /contact/result/[outcome]
│ ├ ◐ /contact/result/[outcome]
│ ├ ○ /contact/result/name
│ ├ ○ /contact/result/email
│ └ ○ [+5 more paths]
├ ○ /cv
└ ○ /work


○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
ƒ  (Dynamic)            server-rendered on demand

```

</details>

<details>
<summary>npx playwright test tests/contact-api.spec.ts --project=desktop-dark (exit 0)</summary>

```text
[WebServer] (node:69513) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 8 tests using 1 worker

(node:69515) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [desktop-dark] › tests/contact-api.spec.ts:51:1 › sends once to Resend, strips header line breaks and preserves plain text (8ms)
  ✓  2 [desktop-dark] › tests/contact-api.spec.ts:77:1 › reports field codes, rejects non-strings and accepts the trimmed limits (19ms)
  ✓  3 [desktop-dark] › tests/contact-api.spec.ts:94:1 › limits actual body bytes without trusting Content-Length and handles malformed JSON (5ms)
  ✓  4 [desktop-dark] › tests/contact-api.spec.ts:101:1 › honeypot succeeds silently before validation (5ms)
  ✓  5 [desktop-dark] › tests/contact-api.spec.ts:107:1 › missing configuration, provider errors and unreadable replies fail privately (4ms)
  ✓  6 [desktop-dark] › tests/contact-api.spec.ts:124:1 › aborts Resend before the client deadline and returns 502 (6ms)
  ✓  7 [desktop-dark] › tests/contact-api.spec.ts:139:1 › limits attempts per connection and expires the window (8ms)
  ✓  8 [desktop-dark] › tests/contact-api.spec.ts:150:1 › production route rejects GET and accepts JSON without exposing settings (46ms)

  8 passed (858ms)
```

</details>

<details>
<summary>npm run check (test typing, exit 2)</summary>

```text

> portfolio@0.1.0 check
> npm run typecheck && npm run lint && npm run build && npm run test:e2e


> portfolio@0.1.0 pretypecheck
> next typegen

Generating route types...
✓ Types generated successfully

> portfolio@0.1.0 typecheck
> tsc --noEmit

tests/contact-ui.spec.ts(69,56): error TS2339: Property 'requestSubmit' does not exist on type 'SVGElement | HTMLElement'.
  Property 'requestSubmit' does not exist on type 'SVGElement'.
```

</details>

<details>
<summary>npm run check (ambiguous alert locator, exit 1)</summary>

```text

> portfolio@0.1.0 check
> npm run typecheck && npm run lint && npm run build && npm run test:e2e


> portfolio@0.1.0 pretypecheck
> next typegen

Generating route types...
✓ Types generated successfully

> portfolio@0.1.0 typecheck
> tsc --noEmit


> portfolio@0.1.0 lint
> eslint


> portfolio@0.1.0 build
> next build

▲ Next.js 16.5.0 (Turbopack)
✓ Running next.config.ts took 20ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 106ms
  Running TypeScript ...
  Finished TypeScript in 1398ms ...
  Collecting page data using 9 workers ...
  Generating static pages using 9 workers (0/15) ...
  Generating static pages using 9 workers (3/15)
  Generating static pages using 9 workers (7/15)
  Generating static pages using 9 workers (11/15)
✓ Generating static pages using 9 workers (15/15) in 503ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/contact
├ ○ /contact
├   /contact/result/[outcome]
│ ├ ◐ /contact/result/[outcome]
│ ├ ○ /contact/result/name
│ ├ ○ /contact/result/email
│ └ ○ [+5 more paths]
├ ○ /cv
└ ○ /work


○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
ƒ  (Dynamic)            server-rendered on demand


> portfolio@0.1.0 test:e2e
> playwright test

[WebServer] (node:71088) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 172 tests using 5 workers

(node:71093) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:71092) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:71091) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:71094) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:71090) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓    2 [desktop-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects answers 307 to /work without following (54ms)
  ✓    5 [desktop-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects/anything answers 307 to /work without following (5ms)
  ✓    6 [desktop-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects/nested/path answers 307 to /work without following (5ms)
  ✓    7 [desktop-dark] › tests/contact-api.spec.ts:51:1 › sends once to Resend, strips header line breaks and preserves plain text (12ms)
  ✓    9 [desktop-dark] › tests/contact-api.spec.ts:77:1 › reports field codes, rejects non-strings and accepts the trimmed limits (29ms)
  ✓   10 [desktop-dark] › tests/contact-api.spec.ts:94:1 › limits actual body bytes without trusting Content-Length and handles malformed JSON (5ms)
  ✓   11 [desktop-dark] › tests/contact-api.spec.ts:101:1 › honeypot succeeds silently before validation (2ms)
  ✓   12 [desktop-dark] › tests/contact-api.spec.ts:107:1 › missing configuration, provider errors and unreadable replies fail privately (6ms)
  ✓   13 [desktop-dark] › tests/contact-api.spec.ts:124:1 › aborts Resend before the client deadline and returns 502 (8ms)
  ✓   14 [desktop-dark] › tests/contact-api.spec.ts:139:1 › limits attempts per connection and expires the window (21ms)
  ✓   15 [desktop-dark] › tests/contact-api.spec.ts:150:1 › production route rejects GET and accepts JSON without exposing settings (78ms)
  ✓   16 [desktop-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › / loads and fits the viewport (472ms)
  ✓    8 [desktop-dark] › tests/routes.spec.ts:22:3 › Not found (404) › unknown path answers 404 and marks no nav link as current (515ms)
  ✓   17 [desktop-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /work loads and fits the viewport (233ms)
  ✓   18 [desktop-dark] › tests/theme.spec.ts:43:3 › Theme system and toggle › follows the system theme by default and responds to live OS changes (221ms)
  ✓   19 [desktop-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /cv loads and fits the viewport (108ms)
  ✓   21 [desktop-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /contact loads and fits the viewport (139ms)
  ✓    4 [desktop-dark] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (1.1s)
  ✓   20 [desktop-dark] › tests/theme.spec.ts:76:3 › Theme system and toggle › flipping switches theme, updates label, and survives reload (543ms)
  ✓   23 [desktop-dark] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (252ms)
  ✓   25 [desktop-dark] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (151ms)
  ✓    1 [desktop-dark] › tests/reveal.spec.ts:44:3 › Section reveal › offscreen boundary hides only below-fold blocks and scroll reveals them (1.5s)
  ✓   22 [desktop-dark] › tests/smoke.spec.ts:46:3 › Portfolio pages › Main navigation follows each link and updates the current page (634ms)
  ✓   28 [desktop-dark] › tests/smoke.spec.ts:56:3 › Portfolio pages › Work page shows only the coming soon panel (87ms)
  ✘   26 [desktop-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (157ms)
  ✓   24 [desktop-dark] › tests/theme.spec.ts:121:3 › Theme system and toggle › first paint already has the saved theme background before hydration (431ms)
  ✓   29 [desktop-dark] › tests/smoke.spec.ts:64:3 › Portfolio pages › Footer has only GitHub and LinkedIn links and no mailto (91ms)
  ✓   30 [desktop-dark] › tests/smoke.spec.ts:84:3 › Portfolio pages › Reduced motion disables reveals and animations (85ms)
(node:71153) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:71155) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   32 [desktop-light] › tests/contact-api.spec.ts:51:1 › sends once to Resend, strips header line breaks and preserves plain text (10ms)
  ✓   27 [desktop-dark] › tests/reveal.spec.ts:109:3 › Section reveal › focus reveals hidden and mid-fade blocks immediately with no transition (541ms)
  ✓   33 [desktop-light] › tests/contact-api.spec.ts:77:1 › reports field codes, rejects non-strings and accepts the trimmed limits (26ms)
  ✓   35 [desktop-light] › tests/contact-api.spec.ts:94:1 › limits actual body bytes without trusting Content-Length and handles malformed JSON (5ms)
  ✓   36 [desktop-light] › tests/contact-api.spec.ts:101:1 › honeypot succeeds silently before validation (2ms)
  ✓   37 [desktop-light] › tests/contact-api.spec.ts:107:1 › missing configuration, provider errors and unreadable replies fail privately (7ms)
  ✓   38 [desktop-light] › tests/contact-api.spec.ts:124:1 › aborts Resend before the client deadline and returns 502 (6ms)
  ✓   39 [desktop-light] › tests/contact-api.spec.ts:139:1 › limits attempts per connection and expires the window (10ms)
  ✓   40 [desktop-light] › tests/contact-api.spec.ts:150:1 › production route rejects GET and accepts JSON without exposing settings (68ms)
(node:71157) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   34 [desktop-dark] › tests/reveal.spec.ts:227:3 › Section reveal › turning on reduced motion live reveals hidden blocks and clears rv-on (248ms)
  ✓   43 [desktop-dark] › tests/reveal.spec.ts:252:3 › Section reveal › fails open when IntersectionObserver is missing or observe throws (271ms)
  ✘   31 [desktop-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (579ms)
  ✓   42 [desktop-light] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (534ms)
(node:71163) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   45 [desktop-light] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (216ms)
  ✓   47 [desktop-light] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (171ms)
  ✓    3 [desktop-dark] › tests/privacy.spec.ts:53:3 › Privacy › no mailto or private address appears in HTML, RSC payload, DOM, or emitted client JS (3.4s)
  ✘   48 [desktop-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (182ms)
(node:71175) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   44 [desktop-dark] › tests/reveal.spec.ts:308:3 › Section reveal › client navigation cleans up old targets and re-observes on return (1.2s)
  ✘   46 [desktop-dark] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (483ms)
(node:71176) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   50 [desktop-dark] › tests/reveal.spec.ts:365:3 › Section reveal › navigating to a route with zero reveal targets clears rv-on (231ms)
(node:71179) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:71181) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   53 [desktop-light] › tests/routes.spec.ts:11:5 › Redirects › /projects answers 307 to /work without following (42ms)
  ✓   54 [desktop-light] › tests/routes.spec.ts:11:5 › Redirects › /projects/anything answers 307 to /work without following (11ms)
  ✓   55 [desktop-light] › tests/routes.spec.ts:11:5 › Redirects › /projects/nested/path answers 307 to /work without following (12ms)
  ✘   51 [desktop-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (519ms)
  ✓   56 [desktop-light] › tests/routes.spec.ts:22:3 › Not found (404) › unknown path answers 404 and marks no nav link as current (142ms)
  ✓   57 [desktop-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › / loads and fits the viewport (91ms)
(node:71195) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   58 [desktop-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /work loads and fits the viewport (126ms)
  ✘   52 [desktop-dark] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (574ms)
  ✓   49 [desktop-light] › tests/reveal.spec.ts:44:3 › Section reveal › offscreen boundary hides only below-fold blocks and scroll reveals them (1.1s)
  ✓   60 [desktop-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /cv loads and fits the viewport (157ms)
  ✓   41 [desktop-light] › tests/privacy.spec.ts:53:3 › Privacy › no mailto or private address appears in HTML, RSC payload, DOM, or emitted client JS (3.0s)
(node:71227) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   62 [desktop-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /contact loads and fits the viewport (265ms)
(node:71242) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   65 [phone-dark] › tests/contact-api.spec.ts:51:1 › sends once to Resend, strips header line breaks and preserves plain text (9ms)
  ✓   61 [desktop-light] › tests/reveal.spec.ts:109:3 › Section reveal › focus reveals hidden and mid-fade blocks immediately with no transition (784ms)
  ✓   66 [phone-dark] › tests/contact-api.spec.ts:77:1 › reports field codes, rejects non-strings and accepts the trimmed limits (82ms)
  ✓   68 [phone-dark] › tests/contact-api.spec.ts:94:1 › limits actual body bytes without trusting Content-Length and handles malformed JSON (5ms)
  ✓   69 [phone-dark] › tests/contact-api.spec.ts:101:1 › honeypot succeeds silently before validation (5ms)
  ✓   70 [phone-dark] › tests/contact-api.spec.ts:107:1 › missing configuration, provider errors and unreadable replies fail privately (4ms)
  ✓   71 [phone-dark] › tests/contact-api.spec.ts:124:1 › aborts Resend before the client deadline and returns 502 (14ms)
  ✓   72 [phone-dark] › tests/contact-api.spec.ts:139:1 › limits attempts per connection and expires the window (9ms)
  ✓   63 [desktop-light] › tests/theme.spec.ts:43:3 › Theme system and toggle › follows the system theme by default and responds to live OS changes (276ms)
  ✘   59 [desktop-light] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (874ms)
  ✓   73 [phone-dark] › tests/contact-api.spec.ts:150:1 › production route rejects GET and accepts JSON without exposing settings (124ms)
  ✓   67 [desktop-light] › tests/reveal.spec.ts:227:3 › Section reveal › turning on reduced motion live reveals hidden blocks and clears rv-on (258ms)
  ✓   76 [desktop-light] › tests/reveal.spec.ts:252:3 › Section reveal › fails open when IntersectionObserver is missing or observe throws (248ms)
(node:71397) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   64 [desktop-light] › tests/smoke.spec.ts:46:3 › Portfolio pages › Main navigation follows each link and updates the current page (963ms)
  ✓   79 [desktop-light] › tests/smoke.spec.ts:56:3 › Portfolio pages › Work page shows only the coming soon panel (123ms)
  ✓   80 [desktop-light] › tests/smoke.spec.ts:64:3 › Portfolio pages › Footer has only GitHub and LinkedIn links and no mailto (125ms)
  ✓   81 [desktop-light] › tests/smoke.spec.ts:84:3 › Portfolio pages › Reduced motion disables reveals and animations (130ms)
  ✓   74 [desktop-light] › tests/theme.spec.ts:76:3 › Theme system and toggle › flipping switches theme, updates label, and survives reload (824ms)
  ✓   75 [phone-dark] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (752ms)
  ✘   78 [desktop-light] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (498ms)
  ✓   83 [phone-dark] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (225ms)
  ✓   82 [desktop-light] › tests/theme.spec.ts:121:3 › Theme system and toggle › first paint already has the saved theme background before hydration (472ms)
(node:71449) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   84 [phone-dark] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (154ms)
(node:71454) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘   86 [phone-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (153ms)
  ✓   87 [phone-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects answers 307 to /work without following (40ms)
  ✓   88 [phone-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects/anything answers 307 to /work without following (5ms)
  ✓   89 [phone-dark] › tests/routes.spec.ts:11:5 › Redirects › /projects/nested/path answers 307 to /work without following (5ms)
  ✓   77 [desktop-light] › tests/reveal.spec.ts:308:3 › Section reveal › client navigation cleans up old targets and re-observes on return (1.3s)
(node:71498) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   90 [phone-dark] › tests/routes.spec.ts:22:3 › Not found (404) › unknown path answers 404 and marks no nav link as current (132ms)
  ✓   91 [desktop-light] › tests/reveal.spec.ts:365:3 › Section reveal › navigating to a route with zero reveal targets clears rv-on (274ms)
(node:71501) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   93 [phone-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › / loads and fits the viewport (123ms)
  ✓   95 [phone-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /work loads and fits the viewport (124ms)
(node:71517) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   96 [phone-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /cv loads and fits the viewport (112ms)
  ✓   98 [phone-dark] › tests/smoke.spec.ts:32:5 › Portfolio pages › /contact loads and fits the viewport (77ms)
  ✓   97 [phone-dark] › tests/theme.spec.ts:43:3 › Theme system and toggle › follows the system theme by default and responds to live OS changes (141ms)
  ✘   92 [phone-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (493ms)
  ✓   85 [phone-dark] › tests/reveal.spec.ts:44:3 › Section reveal › offscreen boundary hides only below-fold blocks and scroll reveals them (1.1s)
  ✓   99 [phone-dark] › tests/smoke.spec.ts:46:3 › Portfolio pages › Main navigation follows each link and updates the current page (471ms)
(node:71527) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  102 [phone-dark] › tests/smoke.spec.ts:56:3 › Portfolio pages › Work page shows only the coming soon panel (87ms)
  ✓  100 [phone-dark] › tests/theme.spec.ts:76:3 › Theme system and toggle › flipping switches theme, updates label, and survives reload (391ms)
  ✓  104 [phone-dark] › tests/smoke.spec.ts:64:3 › Portfolio pages › Footer has only GitHub and LinkedIn links and no mailto (65ms)
  ✓  106 [phone-dark] › tests/smoke.spec.ts:84:3 › Portfolio pages › Reduced motion disables reveals and animations (61ms)
  ✓  101 [phone-dark] › tests/reveal.spec.ts:109:3 › Section reveal › focus reveals hidden and mid-fade blocks immediately with no transition (423ms)
  ✓  107 [phone-dark] › tests/reveal.spec.ts:227:3 › Section reveal › turning on reduced motion live reveals hidden blocks and clears rv-on (137ms)
(node:71530) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  109 [phone-light] › tests/contact-api.spec.ts:51:1 › sends once to Resend, strips header line breaks and preserves plain text (9ms)
  ✓  110 [phone-light] › tests/contact-api.spec.ts:77:1 › reports field codes, rejects non-strings and accepts the trimmed limits (27ms)
  ✓  111 [phone-light] › tests/contact-api.spec.ts:94:1 › limits actual body bytes without trusting Content-Length and handles malformed JSON (5ms)
  ✓  112 [phone-light] › tests/contact-api.spec.ts:101:1 › honeypot succeeds silently before validation (2ms)
  ✓  105 [phone-dark] › tests/theme.spec.ts:121:3 › Theme system and toggle › first paint already has the saved theme background before hydration (452ms)
  ✓  108 [phone-dark] › tests/reveal.spec.ts:252:3 › Section reveal › fails open when IntersectionObserver is missing or observe throws (167ms)
  ✘  103 [phone-dark] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (353ms)
  ✓  113 [phone-light] › tests/contact-api.spec.ts:107:1 › missing configuration, provider errors and unreadable replies fail privately (6ms)
  ✓  115 [phone-light] › tests/contact-api.spec.ts:124:1 › aborts Resend before the client deadline and returns 502 (8ms)
  ✓  116 [phone-light] › tests/contact-api.spec.ts:139:1 › limits attempts per connection and expires the window (12ms)
  ✓  117 [phone-light] › tests/contact-api.spec.ts:150:1 › production route rejects GET and accepts JSON without exposing settings (47ms)
(node:71546) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:71547) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘  119 [phone-dark] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (342ms)
  ✓  120 [phone-light] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (383ms)
(node:71598) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  121 [phone-light] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (248ms)
  ✓  114 [phone-dark] › tests/reveal.spec.ts:308:3 › Section reveal › client navigation cleans up old targets and re-observes on return (1.2s)
  ✓  122 [phone-light] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (198ms)
  ✓  124 [phone-dark] › tests/reveal.spec.ts:365:3 › Section reveal › navigating to a route with zero reveal targets clears rv-on (215ms)
  ✘  125 [phone-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (164ms)
  ✓   94 [phone-dark] › tests/privacy.spec.ts:53:3 › Privacy › no mailto or private address appears in HTML, RSC payload, DOM, or emitted client JS (3.0s)
(node:71601) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:71602) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  126 [phone-light] › tests/routes.spec.ts:11:5 › Redirects › /projects answers 307 to /work without following (39ms)
  ✓  128 [phone-light] › tests/routes.spec.ts:11:5 › Redirects › /projects/anything answers 307 to /work without following (5ms)
  ✓  129 [phone-light] › tests/routes.spec.ts:11:5 › Redirects › /projects/nested/path answers 307 to /work without following (4ms)
(node:71612) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  130 [phone-light] › tests/routes.spec.ts:22:3 › Not found (404) › unknown path answers 404 and marks no nav link as current (108ms)
  ✓  132 [phone-light] › tests/theme.spec.ts:43:3 › Theme system and toggle › follows the system theme by default and responds to live OS changes (231ms)
  ✓  131 [phone-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › / loads and fits the viewport (226ms)
  ✓  123 [phone-light] › tests/reveal.spec.ts:44:3 › Section reveal › offscreen boundary hides only below-fold blocks and scroll reveals them (1.1s)
  ✓  134 [phone-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /work loads and fits the viewport (109ms)
  ✘  127 [phone-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (593ms)
  ✓  136 [phone-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /cv loads and fits the viewport (116ms)
  ✓  137 [phone-light] › tests/smoke.spec.ts:32:5 › Portfolio pages › /contact loads and fits the viewport (121ms)
(node:71650) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  133 [phone-light] › tests/theme.spec.ts:76:3 › Theme system and toggle › flipping switches theme, updates label, and survives reload (555ms)
  ✓  135 [phone-light] › tests/reveal.spec.ts:109:3 › Section reveal › focus reveals hidden and mid-fade blocks immediately with no transition (501ms)
  ✓  141 [phone-light] › tests/reveal.spec.ts:227:3 › Section reveal › turning on reduced motion live reveals hidden blocks and clears rv-on (133ms)
  ✓  118 [phone-light] › tests/privacy.spec.ts:53:3 › Privacy › no mailto or private address appears in HTML, RSC payload, DOM, or emitted client JS (2.9s)
  ✓  142 [phone-light] › tests/reveal.spec.ts:252:3 › Section reveal › fails open when IntersectionObserver is missing or observe throws (160ms)
  ✓  138 [phone-light] › tests/smoke.spec.ts:46:3 › Portfolio pages › Main navigation follows each link and updates the current page (553ms)
  ✓  139 [phone-light] › tests/theme.spec.ts:121:3 › Theme system and toggle › first paint already has the saved theme background before hydration (445ms)
  ✓  144 [phone-light] › tests/smoke.spec.ts:56:3 › Portfolio pages › Work page shows only the coming soon panel (113ms)
(node:71702) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  145 [phone-light] › tests/smoke.spec.ts:64:3 › Portfolio pages › Footer has only GitHub and LinkedIn links and no mailto (109ms)
  ✘  140 [phone-light] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (473ms)
(node:71704) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  146 [phone-light] › tests/smoke.spec.ts:84:3 › Portfolio pages › Reduced motion disables reveals and animations (134ms)
(node:71712) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:71719) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  148 [desktop-dark-nojs] › tests/routes.spec.ts:44:5 › Not found (404) › with JavaScript disabled @nojs › /missing answers 404 with heading and links in server HTML (136ms)
  ✓  150 [desktop-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › / shows full content with JavaScript disabled (122ms)
  ✓  147 [desktop-dark-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (537ms)
(node:71729) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  151 [desktop-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /work shows full content with JavaScript disabled (92ms)
  ✓  153 [desktop-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /cv shows full content with JavaScript disabled (90ms)
  ✓  143 [phone-light] › tests/reveal.spec.ts:308:3 › Section reveal › client navigation cleans up old targets and re-observes on return (1.2s)
  ✘  149 [phone-light] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (480ms)
(node:71744) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  154 [desktop-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /contact shows full content with JavaScript disabled (178ms)
  ✓  155 [phone-light] › tests/reveal.spec.ts:365:3 › Section reveal › navigating to a route with zero reveal targets clears rv-on (239ms)
(node:71746) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:71747) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  156 [desktop-light-nojs] › tests/routes.spec.ts:44:5 › Not found (404) › with JavaScript disabled @nojs › /missing answers 404 with heading and links in server HTML (200ms)
(node:71749) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  152 [desktop-light-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (676ms)
  ✓  157 [desktop-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › / shows full content with JavaScript disabled (184ms)
(node:71761) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  160 [desktop-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /work shows full content with JavaScript disabled (173ms)
(node:71770) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  159 [phone-dark-nojs] › tests/routes.spec.ts:44:5 › Not found (404) › with JavaScript disabled @nojs › /missing answers 404 with heading and links in server HTML (151ms)
  ✓  162 [desktop-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /cv shows full content with JavaScript disabled (123ms)
  ✓  161 [phone-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › / shows full content with JavaScript disabled (121ms)
  ✓  164 [desktop-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /contact shows full content with JavaScript disabled (148ms)
  ✓  165 [phone-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /work shows full content with JavaScript disabled (175ms)
  ✓  158 [phone-dark-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (696ms)
  ✓  166 [phone-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /cv shows full content with JavaScript disabled (88ms)
(node:71852) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  167 [phone-dark-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /contact shows full content with JavaScript disabled (74ms)
(node:71854) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  168 [phone-light-nojs] › tests/routes.spec.ts:44:5 › Not found (404) › with JavaScript disabled @nojs › /missing answers 404 with heading and links in server HTML (89ms)
  ✓  163 [phone-light-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (478ms)
  ✓  169 [phone-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › / shows full content with JavaScript disabled (87ms)
  ✓  170 [phone-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /work shows full content with JavaScript disabled (72ms)
  ✓  171 [phone-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /cv shows full content with JavaScript disabled (64ms)
  ✓  172 [phone-light-nojs] › tests/smoke.spec.ts:117:5 › Pages without JavaScript @nojs › /contact shows full content with JavaScript disabled (64ms)


  1) [desktop-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Too')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')
        - locator resolved to <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div>
        - unexpected value "inactive"


      107 |       await send(page);
      108 |       const alert = page.getByRole("alert");
    > 109 |       await expect(alert).toBeFocused();
          |                           ^
      110 |       await expect(alert).toContainText("Your message didn't send.");
      111 |       await expect(alert).toContainText(status === 429 ? "Wait a few minutes" : "Wait a minute,");
      112 |       await expect(alert.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        at <worktree>/tests/contact-ui.spec.ts:109:27

    Error Context: test-results/contact-ui-Contact-form-pr-0b6a5-ains-429-and-allows-a-retry-desktop-dark/error-context.md

  2) [desktop-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      107 |       await send(page);
      108 |       const alert = page.getByRole("alert");
    > 109 |       await expect(alert).toBeFocused();
          |                           ^
      110 |       await expect(alert).toContainText("Your message didn't send.");
      111 |       await expect(alert).toContainText(status === 429 ? "Wait a few minutes" : "Wait a minute,");
      112 |       await expect(alert.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        at <worktree>/tests/contact-ui.spec.ts:109:27

    Error Context: test-results/contact-ui-Contact-form-pr-3f453-ains-502-and-allows-a-retry-desktop-dark/error-context.md

  3) [desktop-dark] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      137 |       await send(page);
      138 |       await expect.poll(() => index).toBe(i + 1);
    > 139 |       await expect(page.getByRole("alert")).toBeFocused();
          |                                             ^
      140 |       await expect(page.locator("textarea")).toHaveValue(visitor.message);
      141 |     }
      142 |   });
        at <worktree>/tests/contact-ui.spec.ts:139:45

    Error Context: test-results/contact-ui-Contact-form-ne-fb325-sponses-never-claim-success-desktop-dark/error-context.md

  4) [desktop-dark] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      149 |     await expect(page.getByText("Sending…")).toBeVisible();
      150 |     await page.clock.fastForward(15_000);
    > 151 |     await expect(page.getByRole("alert")).toBeFocused();
          |                                           ^
      152 |     await expect(page.locator("textarea")).toBeEditable();
      153 |     await expect(page.locator("textarea")).toHaveValue(visitor.message);
      154 |   });
        at <worktree>/tests/contact-ui.spec.ts:151:43

    Error Context: test-results/contact-ui-Contact-form-ti-4547d--the-message-still-editable-desktop-dark/error-context.md

  5) [desktop-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Too')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')
        - locator resolved to <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div>
        - unexpected value "inactive"


      107 |       await send(page);
      108 |       const alert = page.getByRole("alert");
    > 109 |       await expect(alert).toBeFocused();
          |                           ^
      110 |       await expect(alert).toContainText("Your message didn't send.");
      111 |       await expect(alert).toContainText(status === 429 ? "Wait a few minutes" : "Wait a minute,");
      112 |       await expect(alert.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        at <worktree>/tests/contact-ui.spec.ts:109:27

    Error Context: test-results/contact-ui-Contact-form-pr-0b6a5-ains-429-and-allows-a-retry-desktop-light/error-context.md

  6) [desktop-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      107 |       await send(page);
      108 |       const alert = page.getByRole("alert");
    > 109 |       await expect(alert).toBeFocused();
          |                           ^
      110 |       await expect(alert).toContainText("Your message didn't send.");
      111 |       await expect(alert).toContainText(status === 429 ? "Wait a few minutes" : "Wait a minute,");
      112 |       await expect(alert.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        at <worktree>/tests/contact-ui.spec.ts:109:27

    Error Context: test-results/contact-ui-Contact-form-pr-3f453-ains-502-and-allows-a-retry-desktop-light/error-context.md

  7) [desktop-light] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      137 |       await send(page);
      138 |       await expect.poll(() => index).toBe(i + 1);
    > 139 |       await expect(page.getByRole("alert")).toBeFocused();
          |                                             ^
      140 |       await expect(page.locator("textarea")).toHaveValue(visitor.message);
      141 |     }
      142 |   });
        at <worktree>/tests/contact-ui.spec.ts:139:45

    Error Context: test-results/contact-ui-Contact-form-ne-fb325-sponses-never-claim-success-desktop-light/error-context.md

  8) [desktop-light] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      149 |     await expect(page.getByText("Sending…")).toBeVisible();
      150 |     await page.clock.fastForward(15_000);
    > 151 |     await expect(page.getByRole("alert")).toBeFocused();
          |                                           ^
      152 |     await expect(page.locator("textarea")).toBeEditable();
      153 |     await expect(page.locator("textarea")).toHaveValue(visitor.message);
      154 |   });
        at <worktree>/tests/contact-ui.spec.ts:151:43

    Error Context: test-results/contact-ui-Contact-form-ti-4547d--the-message-still-editable-desktop-light/error-context.md

  9) [phone-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Too')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')
        - locator resolved to <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div>
        - unexpected value "inactive"


      107 |       await send(page);
      108 |       const alert = page.getByRole("alert");
    > 109 |       await expect(alert).toBeFocused();
          |                           ^
      110 |       await expect(alert).toContainText("Your message didn't send.");
      111 |       await expect(alert).toContainText(status === 429 ? "Wait a few minutes" : "Wait a minute,");
      112 |       await expect(alert.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        at <worktree>/tests/contact-ui.spec.ts:109:27

    Error Context: test-results/contact-ui-Contact-form-pr-0b6a5-ains-429-and-allows-a-retry-phone-dark/error-context.md

  10) [phone-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')
        - locator resolved to <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div>
        - unexpected value "inactive"


      107 |       await send(page);
      108 |       const alert = page.getByRole("alert");
    > 109 |       await expect(alert).toBeFocused();
          |                           ^
      110 |       await expect(alert).toContainText("Your message didn't send.");
      111 |       await expect(alert).toContainText(status === 429 ? "Wait a few minutes" : "Wait a minute,");
      112 |       await expect(alert.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        at <worktree>/tests/contact-ui.spec.ts:109:27

    Error Context: test-results/contact-ui-Contact-form-pr-3f453-ains-502-and-allows-a-retry-phone-dark/error-context.md

  11) [phone-dark] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      137 |       await send(page);
      138 |       await expect.poll(() => index).toBe(i + 1);
    > 139 |       await expect(page.getByRole("alert")).toBeFocused();
          |                                             ^
      140 |       await expect(page.locator("textarea")).toHaveValue(visitor.message);
      141 |     }
      142 |   });
        at <worktree>/tests/contact-ui.spec.ts:139:45

    Error Context: test-results/contact-ui-Contact-form-ne-fb325-sponses-never-claim-success-phone-dark/error-context.md

  12) [phone-dark] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      149 |     await expect(page.getByText("Sending…")).toBeVisible();
      150 |     await page.clock.fastForward(15_000);
    > 151 |     await expect(page.getByRole("alert")).toBeFocused();
          |                                           ^
      152 |     await expect(page.locator("textarea")).toBeEditable();
      153 |     await expect(page.locator("textarea")).toHaveValue(visitor.message);
      154 |   });
        at <worktree>/tests/contact-ui.spec.ts:151:43

    Error Context: test-results/contact-ui-Contact-form-ti-4547d--the-message-still-editable-phone-dark/error-context.md

  13) [phone-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Too')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')
        - locator resolved to <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div>
        - unexpected value "inactive"


      107 |       await send(page);
      108 |       const alert = page.getByRole("alert");
    > 109 |       await expect(alert).toBeFocused();
          |                           ^
      110 |       await expect(alert).toContainText("Your message didn't send.");
      111 |       await expect(alert).toContainText(status === 429 ? "Wait a few minutes" : "Wait a minute,");
      112 |       await expect(alert.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        at <worktree>/tests/contact-ui.spec.ts:109:27

    Error Context: test-results/contact-ui-Contact-form-pr-0b6a5-ains-429-and-allows-a-retry-phone-light/error-context.md

  14) [phone-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      107 |       await send(page);
      108 |       const alert = page.getByRole("alert");
    > 109 |       await expect(alert).toBeFocused();
          |                           ^
      110 |       await expect(alert).toContainText("Your message didn't send.");
      111 |       await expect(alert).toContainText(status === 429 ? "Wait a few minutes" : "Wait a minute,");
      112 |       await expect(alert.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        at <worktree>/tests/contact-ui.spec.ts:109:27

    Error Context: test-results/contact-ui-Contact-form-pr-3f453-ains-502-and-allows-a-retry-phone-light/error-context.md

  15) [phone-light] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      137 |       await send(page);
      138 |       await expect.poll(() => index).toBe(i + 1);
    > 139 |       await expect(page.getByRole("alert")).toBeFocused();
          |                                             ^
      140 |       await expect(page.locator("textarea")).toHaveValue(visitor.message);
      141 |     }
      142 |   });
        at <worktree>/tests/contact-ui.spec.ts:139:45

    Error Context: test-results/contact-ui-Contact-form-ne-fb325-sponses-never-claim-success-phone-light/error-context.md

  16) [phone-light] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable

    Error: expect(locator).toBeFocused() failed

    Locator: getByRole('alert')
    Expected: focused
    Error: strict mode violation: getByRole('alert') resolved to 2 elements:
        1) <div role="alert" tabindex="-1" class="contact-failure">…</div> aka getByText('Your message didn\'t send.Nothing is lost: it is still in the form above. Wait a')
        2) <div role="alert" aria-live="assertive" id="__next-route-announcer__"></div> aka locator('[id="__next-route-announcer__"]')

    Call log:
      - Expect "toBeFocused" getByRole('alert') with timeout 5000ms
      - waiting for getByRole('alert')


      149 |     await expect(page.getByText("Sending…")).toBeVisible();
      150 |     await page.clock.fastForward(15_000);
    > 151 |     await expect(page.getByRole("alert")).toBeFocused();
          |                                           ^
      152 |     await expect(page.locator("textarea")).toBeEditable();
      153 |     await expect(page.locator("textarea")).toHaveValue(visitor.message);
      154 |   });
        at <worktree>/tests/contact-ui.spec.ts:151:43

    Error Context: test-results/contact-ui-Contact-form-ti-4547d--the-message-still-editable-phone-light/error-context.md

  16 failed
    [desktop-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry
    [desktop-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry
    [desktop-dark] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success
    [desktop-dark] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable
    [desktop-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry
    [desktop-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry
    [desktop-light] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success
    [desktop-light] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable
    [phone-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry
    [phone-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry
    [phone-dark] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success
    [phone-dark] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable
    [phone-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry
    [phone-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry
    [phone-light] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success
    [phone-light] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable
  156 passed (17.6s)
```

</details>

<details>
<summary>npx playwright test tests/contact-ui.spec.ts (exit 0)</summary>

```text
[WebServer] (node:72121) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 32 tests using 5 workers

(node:72139) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:72136) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:72135) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:72137) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:72138) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   2 [desktop-dark-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (463ms)
  ✓   3 [desktop-dark] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (472ms)
  ✓   1 [desktop-light] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (473ms)
  ✓   5 [phone-light] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (473ms)
  ✓   4 [phone-dark] › tests/contact-ui.spec.ts:25:3 › Contact form › starts empty, validates on submit, then rechecks corrected fields (473ms)
  ✓   9 [phone-dark] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (248ms)
  ✓   6 [desktop-dark] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (250ms)
  ✓   7 [desktop-light] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (249ms)
  ✓   8 [phone-light] › tests/contact-ui.spec.ts:58:3 › Contact form › locks fields and blocks duplicate sends, then thanks and resets (249ms)
(node:72148) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  11 [desktop-dark] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (208ms)
  ✓  13 [phone-light] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (209ms)
  ✓  10 [phone-dark] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (210ms)
  ✓  12 [desktop-light] › tests/contact-ui.spec.ts:87:3 › Contact form › maps server field codes and puts focus on the first rejected field (211ms)
  ✓  17 [phone-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (239ms)
  ✓  15 [desktop-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (257ms)
  ✓  16 [phone-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (257ms)
  ✓  18 [desktop-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 429 and allows a retry (256ms)
  ✓  14 [desktop-light-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (397ms)
  ✓  19 [phone-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (231ms)
  ✓  22 [desktop-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (251ms)
  ✓  20 [desktop-dark] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (253ms)
  ✓  21 [phone-light] › tests/contact-ui.spec.ts:101:5 › Contact form › preserves input, explains 502 and allows a retry (255ms)
(node:72166) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  23 [phone-dark] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (384ms)
  ✓  25 [desktop-dark] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (380ms)
  ✓  24 [desktop-light] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (382ms)
  ✓  26 [phone-light] › tests/contact-ui.spec.ts:126:3 › Contact form › network and unreadable responses never claim success (379ms)
  ✓  28 [phone-dark] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (189ms)
  ✓  29 [desktop-dark] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (188ms)
  ✓  31 [phone-light] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (188ms)
  ✓  30 [desktop-light] › tests/contact-ui.spec.ts:144:3 › Contact form › times out after 15 seconds with the message still editable (193ms)
(node:72185) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  27 [phone-dark-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (459ms)
  ✓  32 [phone-light-nojs] › tests/contact-ui.spec.ts:157:1 › native form posts without a query and returns a server page @nojs (326ms)

  32 passed (3.9s)
```

</details>

<details>
<summary>npm run detect -- http://localhost:3108/contact (default profile, exit 1)</summary>

```text

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect http://localhost:3108/contact

Error: Failed to create a temporary browser profile: Operation not permitted (os error 1)
```

</details>

<details>
<summary>npx impeccable detect http://localhost:3108/contact (default profile, exit 1)</summary>

```text
Error: Failed to create a temporary browser profile: Operation not permitted (os error 1)
```

</details>

<details>
<summary>TMPDIR=/private/tmp npm run detect -- http://localhost:3108/contact (browser launch, exit 1)</summary>

```text

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect http://localhost:3108/contact

Error: Failed to launch the browser process! [1221/001110.266195:ERROR:base/power_monitor/thermal_state_observer_mac.mm:122] ThermalStateObserverMac unable to register to power notifications. Result: 9
[1221/001110.267544:ERROR:net/dns/dns_config_service_posix.cc:139] DNS config watch failed to start.
[1221/001110.268391:FATAL:base/apple/mach_port_rendezvous_mac.cc:159] Check failed: kr == KERN_SUCCESS. bootstrap_check_in org.chromium.Chromium.MachPortRendezvousServer.72485: Permission denied (1100)
```

</details>

<details>
<summary>Synchronous CDP attempt on port 9238 (interrupted, exit 1)</summary>

```text
dark 390 empty overflow 0
Error: scanned http://localhost:3108/contact but could not put it back as it was (Protocol error (Runtime.evaluate): Trying to work with closed connection); check its scroll position and any video it was playing.

> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9238 --target http://localhost:3108/contact --json


node:internal/errors:999
  const err = new Error(message);
              ^

Error: Command failed: npm run detect -- --cdp 9238 --target http://localhost:3108/contact --json
    at genericNodeError (node:internal/errors:999:15)
    at wrappedFn (node:internal/errors:544:14)
    at checkExecSyncError (node:child_process:942:11)
    at execFileSync (node:child_process:978:15)
    at check (file://<worktree>/[eval1]:30:22)
    at async file://<worktree>/[eval1]:53:7 {
  status: 1,
  signal: null,
  output: [
    null,
    '\n' +
      '> portfolio@0.1.0 detect\n' +
      '> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9238 --target http://localhost:3108/contact --json\n' +
      '\n',
    null
  ],
  pid: 74052,
  stdout: '\n' +
    '> portfolio@0.1.0 detect\n' +
    '> ./.claude/skills/impeccable/scripts/impeccable detect --cdp 9238 --target http://localhost:3108/contact --json\n' +
    '\n',
  stderr: null
}

Node.js v26.5.0
```

</details>

<details>
<summary>npm run check (port busy, exit 1)</summary>

```text

> portfolio@0.1.0 check
> npm run typecheck && npm run lint && npm run build && npm run test:e2e


> portfolio@0.1.0 pretypecheck
> next typegen

Generating route types...
✓ Types generated successfully

> portfolio@0.1.0 typecheck
> tsc --noEmit


> portfolio@0.1.0 lint
> eslint


> portfolio@0.1.0 build
> next build

▲ Next.js 16.5.0 (Turbopack)
✓ Running next.config.ts took 19ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 155ms
  Running TypeScript ...
  Finished TypeScript in 941ms ...
  Collecting page data using 9 workers ...
  Generating static pages using 9 workers (0/15) ...
  Generating static pages using 9 workers (3/15)
  Generating static pages using 9 workers (7/15)
  Generating static pages using 9 workers (11/15)
✓ Generating static pages using 9 workers (15/15) in 295ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/contact
├ ○ /contact
├   /contact/result/[outcome]
│ ├ ◐ /contact/result/[outcome]
│ ├ ○ /contact/result/name
│ ├ ○ /contact/result/email
│ └ ○ [+5 more paths]
├ ○ /cv
└ ○ /work


○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
ƒ  (Dynamic)            server-rendered on demand


> portfolio@0.1.0 test:e2e
> playwright test

Error: http://127.0.0.1:3102 is already used, make sure that nothing is running on the port/url or set reuseExistingServer:true in config.webServer.

```

</details>


## Fix round (neon)

**Branch:** neon/008 (started from astra/008 at `f05baaf`)
**Status:** ready for re-review (code review and opus visual verdict)

### What changed

1. **Static outcome routes and no-JS outcome copy/layout (M1 + Opus MC2):**
   - Deleted `src/app/contact/result/[outcome]/page.tsx` and replaced it with a shared server component `src/app/contact/result/ContactOutcome.tsx` plus seven static route pages (`sent`, `failed`, `limited`, `name`, `email`, `message`, `long`) under `src/app/contact/result/`.
   - Unknown `/contact/result/*` paths (including `/contact/result`) now fall straight through to the static root `not-found.tsx` with HTTP 404 on first hit, full server HTML without JS, and title `Page not found | Nik Malhotra`.
   - Matched Opus's outcome table word for word: h2-size `Message sent.` / `Thanks. I'll reply by email.` / `Send another message` on `sent`; h3-size `--error` `Your message didn't send.` with the specified body line, inline `LinkedIn` link on `failed` and `limited`, and `Back to the form` text link on all six failure/validation outcomes.
   - Reused `.contact-sent` and `.contact-failure` with `.contact-outcome` and direct-child `> .link` spacing (heading 40px below h1, line 12px under h2-size / 8px under h3-size, back link 24px below, 46ch measure).
   - Added JS-off Playwright tests for every outcome page and unknown `/contact/result/*` paths, plus a first-hit 404 HTML check in `tests/contact-api.spec.ts`.

2. **Programmatic focus targets without boxes (Opus MC1):**
   - Added `.contact-failure:focus, .contact-sent:focus { outline: none; }` in `src/app/contact/contact.css`, preserving focus moves and ARIA roles (`alert`, `status`) while keeping the 2px `--focus` ring on every real control (fields, button, links).
   - Added a keyboard-submit test verifying focus transfer, zero outline on status/alert blocks, and visible focus rings on `LinkedIn`, `Send message`, and `Send another message`.

3. **Rate-limit key selection and bounded eviction (M2):**
   - Extracted rate limiting to `src/lib/contact/rate-limit.ts` (`MAX_BUCKETS = 4096`, `rateLimitKey`, `rateLimited`, `resetRateLimit`).
   - Preferred `x-vercel-forwarded-for`, `x-nf-client-connection-ip`, and `x-real-ip` in order before falling back to `x-forwarded-for`, taking the rightmost non-empty comma-separated hop (handling leading/trailing commas cleanly).
   - Evicted the oldest entry when the map reaches 4,096 buckets instead of failing closed globally.
   - Added tests for spoofed leftmost `x-forwarded-for` hops, leading/trailing commas, trusted header precedence, and full-map eviction.

4. **Validation, oversized payload status, Resend cleanup, and test isolation (Low):**
   - Rejected CR/LF inside `email` as `400 { errors: { email: "invalid" } }` in `src/lib/contact/validation.ts` while continuing to strip CR/LF from `name` and server header fields.
   - Returned `413 { ok: false }` for oversized JSON bodies (both by `Content-Length` and by streamed byte count, cancelling the reader/body).
   - Cancelled non-ok Resend response bodies (`await response.body?.cancel().catch(() => {})`) before returning `502`.
   - Reset the module-level `attempts` map in `beforeEach` and `afterEach`, and added tests for `415`, a spoofed small `Content-Length` with an oversized streamed body, cancelled Resend error bodies, and production `400`/`415`/`413`/`502` responses never exposing settings or `PRIVACY_EMAIL`.

### Screenshots added in `reports/screens/008/`

- Keyboard-submit `sent` and `failed` at 390, 768 and 1440 in dark and light (12 files): `kbd-{dark,light}-{390,768,1440}-{sent,failed}.png`.
- All 7 no-JS outcome pages at 390, 768 and 1440 in dark and light (42 files): `nojs-{dark,light}-{390,768,1440}-{sent,failed,limited,name,email,message,long}.png`.
- All 54 new captures measured `0` horizontal overflow and zero page errors.

### Checks run and real output

| Check | Result |
| --- | --- |
| `npm run check` | Exit 0. `next typegen`, `tsc --noEmit`, `eslint`, `next build` (14/14 static pages, zero Partial Prerender routes), and `playwright test` (`208 passed` in 16.2s across all 4 JS and 4 `@nojs` projects). |
| `npm run detect -- src/` | Exit 0. 26 files scanned with regex-only notice, zero findings. |
| Direct URL scans (`npm run detect -- --json <url>`) | Exit 0. `/contact` and all 7 `/contact/result/*` routes returned `[]`. |
| CDP scans (`npm run detect -- --cdp 9248 --target <url> --json`) | Exit 0. 52/52 scans returned `[]` (24 `/contact` states across dark/light at 390 and 1440, plus 28 `/contact/result/*` pages across dark/light at 390 and 1440). |
| `git diff --check main` | Exit 0, no output. |

<details>
<summary>npm run check (exit 0)</summary>

```text
> portfolio@0.1.0 check
> npm run typecheck && npm run lint && npm run build && npm run test:e2e

> portfolio@0.1.0 pretypecheck
> next typegen

Generating route types...
✓ Types generated successfully

> portfolio@0.1.0 typecheck
> tsc --noEmit

> portfolio@0.1.0 lint
> eslint

> portfolio@0.1.0 build
> next build

▲ Next.js 16.5.0 (Turbopack)
✓ Running next.config.ts took 19ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 154ms
✓ Finished TypeScript in 824ms
✓ Collecting page data using 9 workers in 827ms
✓ Generating static pages using 9 workers (14/14) in 228ms
✓ Finalizing page optimization in 19ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/contact
├ ○ /contact
├ ○ /contact/result/email
├ ○ /contact/result/failed
├ ○ /contact/result/limited
├ ○ /contact/result/long
├ ○ /contact/result/message
├ ○ /contact/result/name
├ ○ /contact/result/sent
├ ○ /cv
└ ○ /work

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

> portfolio@0.1.0 test:e2e
> playwright test

Running 208 tests using 5 workers
  208 passed (16.2s)
```

</details>

<details>
<summary>npm run detect -- src/ (exit 0)</summary>

```text
> portfolio@0.1.0 detect
> ./.claude/skills/impeccable/scripts/impeccable detect src/


26 files scanned with regex matching only (.css, .ts, .tsx).
Rules that need a parsed page (tiny-text, low-contrast and other element rules) did not run on them; findings are an undercount, not a clean bill of health.
For the full check, scan the running dev server (npx impeccable detect http://localhost:PORT) or a static site's built .html.
```

</details>

<details>
<summary>Rendered scans and screenshot geometry checks (exit 0)</summary>

```text
=== Direct URL scans (npm run detect -- <url>) ===
/contact: []
/contact/result/sent: []
/contact/result/failed: []
/contact/result/limited: []
/contact/result/name: []
/contact/result/email: []
/contact/result/message: []
/contact/result/long: []

=== /contact keyboard-submit screenshots and CDP scans ===
cdp dark 390 /contact (empty): []
cdp dark 390 /contact (errors): []
shot kbd-dark-390-failed.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
cdp dark 390 /contact (kbd-failed): []
cdp dark 390 /contact (kbd-limited): []
cdp dark 390 /contact (sending): []
shot kbd-dark-390-sent.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
cdp dark 390 /contact (kbd-sent): []
shot kbd-dark-768-failed.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
shot kbd-dark-768-sent.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
cdp dark 1440 /contact (empty): []
cdp dark 1440 /contact (errors): []
shot kbd-dark-1440-failed.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
cdp dark 1440 /contact (kbd-failed): []
cdp dark 1440 /contact (kbd-limited): []
cdp dark 1440 /contact (sending): []
shot kbd-dark-1440-sent.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
cdp dark 1440 /contact (kbd-sent): []
cdp light 390 /contact (empty): []
cdp light 390 /contact (errors): []
shot kbd-light-390-failed.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
cdp light 390 /contact (kbd-failed): []
cdp light 390 /contact (kbd-limited): []
cdp light 390 /contact (sending): []
shot kbd-light-390-sent.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
cdp light 390 /contact (kbd-sent): []
shot kbd-light-768-failed.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
shot kbd-light-768-sent.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
cdp light 1440 /contact (empty): []
cdp light 1440 /contact (errors): []
shot kbd-light-1440-failed.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
cdp light 1440 /contact (kbd-failed): []
cdp light 1440 /contact (kbd-limited): []
cdp light 1440 /contact (sending): []
shot kbd-light-1440-sent.png {"active":true,"outlineStyle":"none","outlineWidth":"3px","overflow":0}
cdp light 1440 /contact (kbd-sent): []

=== No-JS outcome screenshots and geometry checks ===
shot nojs-dark-390-sent.png {"overflow":0,"h1ToH2":40,"h2ToP":12,"pToLink":24,"h2Color":"rgb(243, 241, 236)","h2Size":"26px"}
shot nojs-dark-390-failed.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"19px"}
shot nojs-dark-390-limited.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"19px"}
shot nojs-dark-390-name.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"19px"}
shot nojs-dark-390-email.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"19px"}
shot nojs-dark-390-message.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"19px"}
shot nojs-dark-390-long.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"19px"}
shot nojs-dark-1440-sent.png {"overflow":0,"h1ToH2":40,"h2ToP":12,"pToLink":24,"h2Color":"rgb(243, 241, 236)","h2Size":"36px"}
shot nojs-dark-1440-failed.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"20px"}
shot nojs-dark-1440-limited.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"20px"}
shot nojs-dark-1440-name.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"20px"}
shot nojs-dark-1440-email.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"20px"}
shot nojs-dark-1440-message.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"20px"}
shot nojs-dark-1440-long.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(255, 138, 149)","h2Size":"20px"}
shot nojs-light-390-sent.png {"overflow":0,"h1ToH2":40,"h2ToP":12,"pToLink":24,"h2Color":"rgb(17, 17, 22)","h2Size":"26px"}
shot nojs-light-390-failed.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"19px"}
shot nojs-light-390-limited.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"19px"}
shot nojs-light-390-name.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"19px"}
shot nojs-light-390-email.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"19px"}
shot nojs-light-390-message.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"19px"}
shot nojs-light-390-long.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"19px"}
shot nojs-light-1440-sent.png {"overflow":0,"h1ToH2":40,"h2ToP":12,"pToLink":24,"h2Color":"rgb(17, 17, 22)","h2Size":"36px"}
shot nojs-light-1440-failed.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"20px"}
shot nojs-light-1440-limited.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"20px"}
shot nojs-light-1440-name.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"20px"}
shot nojs-light-1440-email.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"20px"}
shot nojs-light-1440-message.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"20px"}
shot nojs-light-1440-long.png {"overflow":0,"h1ToH2":40,"h2ToP":8,"pToLink":24,"h2Color":"rgb(176, 16, 42)","h2Size":"20px"}

=== CDP scans of all 7 outcome pages in both themes ===
cdp dark 390 /contact/result/sent: []
cdp dark 390 /contact/result/failed: []
cdp dark 390 /contact/result/limited: []
cdp dark 390 /contact/result/name: []
cdp dark 390 /contact/result/email: []
cdp dark 390 /contact/result/message: []
cdp dark 390 /contact/result/long: []
cdp dark 1440 /contact/result/sent: []
cdp dark 1440 /contact/result/failed: []
cdp dark 1440 /contact/result/limited: []
cdp dark 1440 /contact/result/name: []
cdp dark 1440 /contact/result/email: []
cdp dark 1440 /contact/result/message: []
cdp dark 1440 /contact/result/long: []
cdp light 390 /contact/result/sent: []
cdp light 390 /contact/result/failed: []
cdp light 390 /contact/result/limited: []
cdp light 390 /contact/result/name: []
cdp light 390 /contact/result/email: []
cdp light 390 /contact/result/message: []
cdp light 390 /contact/result/long: []
cdp light 1440 /contact/result/sent: []
cdp light 1440 /contact/result/failed: []
cdp light 1440 /contact/result/limited: []
cdp light 1440 /contact/result/name: []
cdp light 1440 /contact/result/email: []
cdp light 1440 /contact/result/message: []
cdp light 1440 /contact/result/long: []
```

</details>
