# Review: chore/impeccable (impeccable migration and design roles)

**Reviewer:** neon
**Branch reviewed:** `chore/impeccable` at `a4fb899` (`8810d94`, `a4fb899`), compared with `git diff main...chore/impeccable`

## Summary
The migration cleanly removes antislop from all working files, installs `pbakaus/impeccable` 4.13.16 (engine `0.1.51`) for Claude Code, Codex and Antigravity, wires all three hook manifests (including `.agents/hooks.json`, whose `../.agent/...` paths are correct for Antigravity), adds no dependencies or personal data, and adds the designer, builder and reviewer roles plus the rendered-page gate to `AGENTS.md`. The main gap is that ESLint now lints the six vendored impeccable JavaScript files and emits 279 warnings on every `npm run lint` and `npm run check`.

## Findings (most severe first)

### 1. Medium: `npm run lint` now emits 279 warnings from vendored impeccable scripts
- **Where:** `eslint.config.mjs:9-15`, triggered by `.agent/skills/impeccable/scripts/live-browser.js`, `.agent/skills/impeccable/scripts/modern-screenshot.umd.js`, and their identical copies under `.agents/skills/impeccable/scripts/` and `.claude/skills/impeccable/scripts/`
- **What:** `globalIgnores` in `eslint.config.mjs` only excludes `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`. ESLint walks `.agent/`, `.agents/`, and `.claude/`, parsing three copies of `live-browser.js` (13,963 lines each) and `modern-screenshot.umd.js`, which produces `279 problems (0 errors, 279 warnings)` (`@typescript-eslint/no-unused-vars` and `@typescript-eslint/no-unused-expressions`) on every `npm run lint` and `npm run check`. It still exits 0 today, so CI will not fail immediately, but the output noise hides real warnings in `src/` and would break if `--max-warnings=0` is ever added.
- **Fix:** Add `.agent/**`, `.agents/**`, and `.claude/**` (or `**/skills/impeccable/**`) to `globalIgnores` in `eslint.config.mjs`.

### 2. Low: `README.md` still names only `npx impeccable detect src/` instead of the rendered-page gate
- **Where:** `README.md:27`
- **What:** Commit `a4fb899` updated `AGENTS.md:41-42` to make the rendered-page scan (`npx impeccable detect http://localhost:<port><path>` against `next start`) the UI gate because `detect src/` misses CSS-only and DOM-level patterns, but `README.md:27` still says only "`npx impeccable detect src/` runs its checks." That leaves `README.md` out of sync with `AGENTS.md`.
- **Fix:** Update `README.md:27` to mention scanning the rendered production pages alongside `src/`.

### 3. Low: `AGENTS.md` and `README.md` prescribe `npx impeccable detect` instead of the committed launchers
- **Where:** `AGENTS.md:42`, `README.md:27`
- **What:** `impeccable` is not in `package.json` (good, no new dependency). Because of that, `npx impeccable detect` queries `registry.npmjs.org` (`ENOTFOUND` in offline or network-restricted sandboxes, confirmed during this review) and resolves unpinned `latest` instead of the committed `4.13.16` / engine `0.1.51`. The repo already commits executable launchers at `.claude/skills/impeccable/scripts/impeccable`, `.agents/skills/impeccable/scripts/impeccable`, and `.agent/skills/impeccable/scripts/impeccable`, which run the pinned engine `0.1.51` directly from `~/.impeccable/bin/0.1.51` without hitting npm.
- **Fix:** Keep `npx impeccable detect` if Nik prefers a single tool-agnostic command, or document the committed launcher script as the pinned/offline equivalent.

### 4. Low: `AGENTS.md:41` slightly overstates what the hook misses in CSS
- **Where:** `AGENTS.md:41` ("It misses patterns written only in CSS, so it is not the gate.")
- **What:** Independent verification in a scratch copy confirmed the orchestrator's test: appending `.hero-test { background: linear-gradient(135deg, #6366f1, #a855f7); }` to `globals.css` produced 0 findings from `PostToolUse`, `Stop`, and `detect src/app/globals.css`, while `detect` on a rendered HTML page importing that stylesheet flagged `[ai-color-palette] Purple/violet accent colors detected` (exit 2). However, some CSS-only patterns *are* caught by regex matching on `.css` files (tested in scratch: `background-clip: text` + `linear-gradient(...)` triggered `[gradient-text]` on both `PostToolUse` and `detect`; `font-family: 'Inter'` triggered `[overused-font]` on `Stop` and `detect`).
- **Fix:** Narrow the phrasing to "It misses many patterns written only in CSS (and all rendered-page checks), so it is not the gate."

### 5. Nits
- `DESIGN.md:11-15`: still uses antislop's `dial ENERGY 2 / RHYTHM 2 / MOTION 1` notation. There is no mention of `antislop` itself and it reads cleanly as human direction, so keeping it is fine.
- `.agents/hooks.json:9,18` (upstream impeccable behavior): when Antigravity's `Stop` hook fires with cwd `.agents/`, the remediation hint in `reason` prints `'../.agent/skills/impeccable/scripts/impeccable' hooks ignore-value ...` (derived from `$0`), whereas agent shell commands run from repo root. Harmless.
- `.claude/skills/impeccable/reference/hooks.md:10-15` (upstream impeccable doc): lists Claude Code, Codex, Grok Build, GitHub Copilot, Hermes Agent, and Gemini, and does not document Antigravity's `.agents/hooks.json`. Wiring still works (verified below).
- Baseline rendered scan of `/projects/quiet-layer` emits 1 non-failing advisory (`[straggler]` on `"answers."`). Pre-existing page copy, not caused by this branch.

## Checklist verification

### 1. Antislop removal
- Deleted `antislop.md`, `.claude/skills/ANTISLOP-LICENSE`, and all `.claude/skills/antislop*` directories.
- `git grep -in "antislop"` across all tracked files on `chore/impeccable` returns zero hits in working files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `DESIGN.md`, `.claude/`, `.agents/`, `.agent/`, `.codex/`).
- The only remaining mentions are historical records: `briefs/001-project-pages.md:37`, `briefs/003-review.md:12`, and `reviews/001-opus.md:29,75`.

### 2. Impeccable install and hook wiring per tool
All three skill trees are `version: 4.13.16` with `scripts/VERSION` = `0.1.51`, and all three `scripts/impeccable` launchers exist and are executable (`-rwxr-xr-x`). `impeccable hooks status` in `../portfolio-chore-impeccable` reports `wiring .claude: wired`, `wiring .agents: wired`, and `wiring .agent: wired`.

| Hooks file | Tool that reads it | Evidence | Command path & cwd check |
|---|---|---|---|
| `.claude/settings.json` | Claude Code | `reference/hooks.md:10` ("shared `.claude/settings.json` honored in place") | Uses `"${CLAUDE_PROJECT_DIR}/.claude/skills/impeccable/scripts/impeccable" hook` on `SessionStart`, `PostToolUse` (`Edit\|Write`), and `Stop`. Resolves from repo root to an existing executable. Simulated `PostToolUse` returned valid `hookSpecificOutput` JSON. |
| `.codex/hooks.json` | Codex | `reference/hooks.md:11` (`.codex/hooks.json` or `$CODEX_HOME/hooks.json`) | Uses `".agents/skills/impeccable/scripts/impeccable" hook` (and `.cmd` on Windows) on `PostToolUse` (`Edit\|Write\|apply_patch`) and `Stop`. Both files exist relative to repo root. Simulated `PostToolUse` returned valid `hookSpecificOutput` JSON. |
| `.agents/hooks.json` | Antigravity | Antigravity's `agy-customizations` hooks doc (`docs/hooks.md`: hooks live in `.agents/hooks.json` under top-level named hook keys), Antigravity tool matchers (`write_file\|edit_file\|write_to_file\|replace_file_content\|multi_replace_file_content`), and `impeccable hooks status` (`wiring .agent: wired`) | **The `"../.agent/..."` paths are correct, not broken.** Per Antigravity's `docs/hooks.md`, hook commands run with cwd set to the directory containing `hooks.json` (`.agents/`), not the repo root. From `.agents/`, `../.agent/skills/impeccable/scripts/impeccable` resolves to `.agent/skills/impeccable/scripts/impeccable`, which exists and is executable. Tested directly from `.agents/` in a scratch copy: `PostToolUse` returned `{}` and recorded touched files under stdin `cwd`; `Stop` returned valid Antigravity `Stop` JSON (`{"decision":"continue","reason":"..."}`). |

Skill trees and helper agents:
- Claude Code: `.claude/skills/impeccable/` plus 5 agent definitions in `.claude/agents/impeccable-*.md`.
- Codex: `.agents/skills/impeccable/` plus 5 `.toml` definitions and `openai.yaml` in `.agents/skills/impeccable/agents/`.
- Antigravity: `.agent/skills/impeccable/` (discovered cleanly alongside `.agents/skills/impeccable` without hook collision, since `.agent/` has no `hooks.json`).

### 3. Secrets, personal data and hygiene
- Scanned all 234 added/modified files (`git diff --name-only --diff-filter=ACMR main...chore/impeccable`) for `/Users/`, `/home/`, `C:\Users`, email addresses, telemetry IDs, and secret token patterns.
- Zero personal paths, email addresses, secrets, tokens, or telemetry IDs committed. The only `/home/` matches are upstream container checks for `/home/oai` in `scripts/impeccable:205,402`.
- Zero em dashes (U+2014) in the edited project files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `DESIGN.md`, `.gitignore`, and the three hook JSON files).
- `package.json` and `package-lock.json` are unchanged. `.gitignore` adds only `/.impeccable/`.

### 4. `AGENTS.md` accuracy
- Design roles section (`AGENTS.md:30-36`) is clear and matches the separation-of-duties rule.
- Claim on CSS-only patterns and rendered-page gate (`AGENTS.md:41-42`) was tested in an isolated `/tmp` scratch copy (deleted afterward) and confirmed for a CSS purple hex gradient; see finding 4 for the minor phrasing nuance.

## Checks run and results
All checks were run in `../portfolio-chore-impeccable` (Node `v26.5.0`) without editing anything; `git status` was clean before and after, and no `.impeccable/` directory was created there.

| Command | Result |
|---|---|
| `npx tsc --noEmit` | **exit 0.** No output. |
| `npm run lint` | **exit 0.** 0 errors, **279 warnings**, all in the 6 vendored impeccable JS files (`live-browser.js` and `modern-screenshot.umd.js` under `.agent/`, `.agents/`, `.claude/`). Zero warnings in `src/`. |
| `npm run build` | **exit 0.** Next.js 16.5.0 (Turbopack), 9/9 static pages generated (`/`, `/_not-found`, `/contact`, `/cv`, `/projects`, `/projects/[slug]`, `/projects/quiet-layer`, `/projects/trading-command-center`). |
| `npm run check` | **exit 0** (outside sandbox; sandboxed run timed out waiting on `config.webServer` port binding). Typecheck, lint (279 warnings), build (9/9 pages), and Playwright e2e: **12 passed (2.3s)**. |
| `npx impeccable detect src/` | **exit 0** (outside sandbox; sandboxed run failed with `ENOTFOUND registry.npmjs.org`). `10 files scanned with regex matching only (.css, .ts, .tsx).` 0 anti-patterns found; warns that parsed-page rules did not run. |
| `npx impeccable detect http://localhost:3199/` (against `next start`) | **exit 0.** 0 anti-patterns found. |
| `npx impeccable detect http://localhost:3199/projects` | **exit 0.** 0 anti-patterns found. |
| `npx impeccable detect http://localhost:3199/projects/quiet-layer` | **exit 0.** 0 anti-patterns found; 1 advisory (`[straggler]` on `"answers."`). |
| `npx impeccable detect http://localhost:3199/cv` | **exit 0.** 0 anti-patterns found. |
| `npx impeccable detect http://localhost:3199/contact` | **exit 0.** 0 anti-patterns found. |
| `.claude/skills/impeccable/scripts/impeccable hooks status` | **exit 0.** `state: enabled`; `wiring .claude: wired`, `wiring .agents: wired`, `wiring .agent: wired`. |
| `.claude/skills/impeccable/scripts/impeccable doctor --json` | **exit 0.** `ruleRegistryAvailable: true`; 2 non-error `DESIGN.md` suggestions (`design-md-sprawl`, `design-md-coverage`), no hook or install errors. |

## Verdict
Merge after adding `.agent/**`, `.agents/**`, and `.claude/**` to `eslint.config.mjs` `globalIgnores` (finding 1) so `npm run lint` stays warning-free; everything else on `chore/impeccable` is verified and ready to merge.
