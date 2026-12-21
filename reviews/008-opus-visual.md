# Review 008: Contact, visual verdict (opus, designer)

**Target:** `astra/008` (f05baaf), builder astra. Code review is neon's; this is the visual verdict only.
**Compared against:** `DESIGN.md` sections 3, 4, 5, 6, 7 (Contact), 9, 10, 11 and the approved mockup screens `docs/mockups/screens/contact-*`.
**Evidence:** astra's 36 shots in `reports/screens/008/`, plus my own from `next start` (port 3418) in astra's worktree, built from f05baaf: every state at 390, 768 and 1440 in both themes (48 shots), keyboard-path shots, and every no-JS outcome page at all three widths in both themes. The ones that back a finding are in `reviews/screens/008-opus/`.

**Verdict: not approved yet. The enhanced form is right at every width in both themes; two things must change first: keyboard focus draws an accent box around the sent and failed messages, and the no-JS outcome pages are a bare line of text that doesn't say what to do next.**

---

## The three questions

**Where does the eye land in the first second, and is that right?**
On the h1 `Contact` (112px Archivo 800 at 80% width), then down the field column to the filled `Send message` block. That is right: the title says where you are, the intro says what happens, the button is the one filled block. In the error state the eye goes to the pink field borders, with each message right under its field. In the failed and rate-limited states it goes to the pink `Your message didn't send.` just above the button. That is the order I intended. On the no-JS outcome pages the eye lands on `Contact` and then finds one small body line. The outcome has no weight there (must-change 2).

**What can be deleted without losing meaning?**
On the enhanced form, nothing: it ships exactly the mockup's parts (labels, three fields, one button, the state text) and no extras. No placeholders, no summary box, no spinner, no helper text, no character counter. On the no-JS outcome pages the link labelled `Contact` can go as it stands. It repeats the nav item and doesn't say it leads back to the form. Replace it, don't add a second link.

**If the logo were swapped, could this be any template?**
The form block alone is close to generic, and that is fine: a form should look like a form. What makes it Nik's is the system around it: the compressed Archivo title, square corners on fields and button, the one solid accent block that flips blue/white on dark and orange/black on light, the orange-on-dark / blue-on-light link and nav underline, and the pink-red error kept apart from the orange lead. No drawing, which is correct (section 11 bans drawings on Contact). It doesn't read as a template.

---

## Must change (ranked)

### 1. Focus ring boxes the sent and failed messages (keyboard path)
- **What:** after a keyboard submit (Enter on the button), focus moves to the `role="alert"` failure block or the `role="status"` sent block. Both are `tabIndex={-1}` and match `:focus-visible`, so the global ring draws a 2px `--focus` rectangle around the whole message: orange on dark, blue on light. Evidence: `reviews/screens/008-opus/kbd-dark-390-failed.png` (orange box around pink text), `kbd-light-390-sent.png`. Mouse users never see it, so astra's unfocused shots and the mockup don't show it.
- **Rules broken:** DESIGN.md section 10, "Nothing that is not clickable is underlined, accent-filled or outlined", and section 11, "borders around blocks". On the failed state it also puts the orange lead right against the pink `--error` heading, which section 4 keeps apart on purpose ("Pink-red so it is not confused with the orange lead").
- **Change:** no visible outline on the two programmatic focus targets: `.contact-failure:focus, .contact-sent:focus { outline: none; }` in `contact.css`. Keep the focus move and the roles: the move is for screen reader position, not a visible stop. Every real control (fields, button, links) keeps its ring. Re-shoot both with a keyboard submit at 390 and 1440 in both themes.

### 2. No-JS outcome pages: give the outcome a heading and a next step
- **What** (`/contact/result/[outcome]`, every shot in `reviews/screens/008-opus/nojs-*`): each page is the h1, one line in body text, and a link called `Contact` (`Send another message` on sent). Specifically:
  - `failed`: `Your message didn't send.` in plain body `--text`, with no next step. The enhanced form's failed state tells them to wait and retry or use LinkedIn; this page doesn't.
  - `limited`: only `Too many messages came from this connection in a short time.` It never says the message didn't send, which is the one thing the visitor needs to know.
  - `name`, `email`, `message`, `long`: the bare field message (for example `Enter your name.`) with no heading saying the message wasn't sent, so it reads as an instruction with nowhere to act on it.
  - Link label `Contact` repeats the nav item and doesn't say it goes back to the form.
- **Rules broken:** DESIGN.md section 7, Contact form states: sent is "h2-size `Message sent.`"; failed and rate limited are "h3-size `Your message didn't send.` in `--error`" with "Same block and placement". Section 3: the failed and rate-limited copy always opens with that heading and says what to do. Section 7 route contract: "a plain server response page (status line and a link back to `/contact`, in the site shell)". The page has to answer "did it send, and what now" as clearly as the enhanced form does.
- **Change (copy and styles are mine as designer; nothing in them is a claim):** reuse the enhanced states' classes so the pages look like the same states. The no-JS copy can't promise the draft is kept, so it doesn't.

  | Outcome | Heading | Line under it (body) | Link |
  |---|---|---|---|
  | `sent` | `Message sent.` (h2-size, `--text`) | `Thanks. I'll reply by email.` | `Send another message` |
  | `failed` | `Your message didn't send.` (h3-size, `--error`) | `Wait a minute, then send it again from the form. If it fails twice, message me on LinkedIn instead.` (LinkedIn is a link) | `Back to the form` |
  | `limited` | same as failed | `Too many messages came from this connection in a short time. Wait a few minutes, then send it again, or message me on LinkedIn.` (LinkedIn is a link) | `Back to the form` |
  | `name`, `email`, `message`, `long` | same as failed | The field's section 3 message unchanged (for example `Enter your name.`) | `Back to the form` |

  Spacing as the enhanced states: heading 40px under the intro position (where the form starts), line 8px under an h3-size heading (12px under h2-size), link 24px below. Max width 46ch. No intro line on these pages (the h1 stays). `Back to the form` is a text link to `/contact` (section 10), never a button: the one primary button stays on `/contact`.

---

## Should change (not blocking)

### 3. Let no-JS visitors get the browser's own field checks before they post
`noValidate` is in the server HTML, so without JavaScript an empty or malformed field posts and lands on an error page with the draft gone. If the server HTML carried `required` on the three fields (with `type="email"` and the existing `maxLength`) and only the hydrated form switched to `noValidate`, the browser would stop the post at the field instead. The four field-error pages would then be a backstop rather than the normal no-JS path. How to switch it without a hydration mismatch is for astra and neon; this changes behaviour, not looks, so I'm flagging it, not requiring it. Rule: DESIGN.md section 1 ("nothing broken"), the brief's "a message never silently disappears".

---

## Checked and matching (no change)

All measured on the running page at 390, 768 and 1440 in both themes unless noted. No horizontal overflow at any width or state (`scrollWidth` equals the viewport everywhere).

| Item | DESIGN.md | Built |
|---|---|---|
| Title to intro | 24 / 32 / 32px | 24 / 32 / 32 |
| Intro to form | 40 / 48 / 48px | 40 / 48 / 48 |
| Form width | full / 560 / 560 | 350 (full at 390) / 560 / 560 |
| Labels | 16px 600, above the field | 16px 600, label above input, 8px gap |
| Between fields | 28px | 28px |
| Inputs | transparent, 1px `--field-border`, radius 0, 12px 14px, min 48px, 18px text; textarea 180px, vertical resize; no placeholders | as specified (inputs render 51px tall from the 1.4 line height; no placeholders) |
| Button | option 1 fill: `--support` with `--on-support`, 600 16px, 16px 24px, min 48px, radius 0; full width at 390, auto from 640; 32px below the last field or the failed block | `#0A04BF`/white on dark, `#FF7200`/black on light; 350px at 390, 157px from 768; 32px |
| Field focus | 2px `--focus` ring, offset 0, border `--focus` | 2px ring offset 0, border `#FF7200` dark / `#0A04BF` light |
| Button focus | ring, offset 3px | 2px ring, offset 3px |
| Field errors | on submit, then live; 2px `--error` border; message 8px below, 15px 600 `--error`; `aria-describedby`; focus to first invalid; no summary box | all as specified. `#FF8A95` on `#0E0E12` (8.55:1), `#B0102A` on `#F6F7F9` (6.63:1) |
| Sending | `Sending…`, `aria-disabled`, cursor `progress`, fields readonly in `--muted`, `aria-busy`, no spinner, hover locked | all as specified; focus stays on the button |
| Sent | h2-size heading, thanks line with first name and email, `Send another message` text link, longest email wraps (`overflow-wrap: anywhere`) | matches the mockup at 390 and 1440 |
| Failed / rate limited | h3-size `--error` heading above the button, the exact section 3 bodies, LinkedIn as a text link, draft kept | matches the mockup, copy word for word |
| Colors | only `--error` as the extra hue, only in error states | yes; no other hue on the page |
| Banned list (section 11) | | none present: no gradients, shadows, radius, boxes, badges, mono, placeholders as labels, spinners or drawings |

Two notes I'm keeping for myself (DESIGN.md wording, not builder changes):
- A focused invalid field shows the 2px focus ring right outside the 2px error border (orange over pink on dark, blue over red on light; `reviews/screens/008-opus/contact-light-390-errors.png`, Name field). That's the right priority (the ring must show, the message under the field carries the error). DESIGN.md doesn't describe the combined state, and I'll add it.
- Sent wraps the longest email at its hyphen (`montgomery-` / `fitzgerald`), which can read as a soft hyphen. It matches the approved mockup and the section 3 rule, so it's not a builder issue. If Nik minds it, the change is mine to specify.

---

## Detect

`npm run detect -- src/` (in `../portfolio-astra-008`): exit 0, the regex-only notice ("18 files scanned with regex matching only ... findings are an undercount"), no findings.

`npm run detect -- --json http://localhost:3418/contact`: `[]`, exit 0. Plain URL scans of `/contact/result/sent`, `failed`, `limited`, `name`: no findings printed.

Both-theme and state scans through `--cdp` against Playwright Chromium: see below.

Run: `npm run --silent detect -- --json --cdp <port> --target <page>` from `../portfolio-astra-008` against Playwright Chromium on `next start`, each page set to the state first (route mocked with `page.route`), fonts settled. 38 scans, every one `[]`:

- Enhanced form, dark and light, 390 and 1440: `empty`, `errors`, `sending`, `failed`, `limited`, `sent` (24 scans): all `[]`.
- Outcome pages `/contact/result/` `sent`, `failed`, `limited`, `name`, `email`, `message`, `long`, dark and light at 1440 (14 scans): all `[]`. These were scanned with JavaScript on, because the scanner hangs in a JS-disabled context. The pages are server components with no client code, so the HTML is the same either way.

Harness note: a synchronous `execFileSync` call hangs every CDP scan, because it blocks the Node process that serves the `page.route` mock. An async call fixes it. astra reported the same thing.

The scans only catch patterns, not wrong spacing or misused focus. Neither must-change above is a pattern detect knows, so a clean scan doesn't close them.

---

## To approve
1. Must-changes 1 and 2 fixed, re-shot at 390, 768 and 1440 in both themes (keyboard submit for 1; every no-JS outcome for 2).
2. `npm run detect` clean on `/contact` and every `/contact/result/*` page in both themes.
3. I re-check the shots, then approve.
