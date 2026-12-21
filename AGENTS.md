# AGENTS.md

## The team

This repo is worked on by three AI engineers and one owner.

| Who | Tool | Usual role |
|---|---|---|
| Nik (owner) | | Decides what gets built. The only one who merges to `main` or pushes. |
| Gemini 4 Neon | Antigravity CLI | Senior engineer: the hardest builds |
| GPT-6.3 Astra | Codex | Engineer: fast builds, tests, fixes |
| Claude Opus 5.5 | Claude Code | Engineer and reviewer: reviews the others' work |

Briefs are written in a separate product conversation and saved in `briefs/`. Roles can change per brief; the brief's header says who owns it.

## What this project is

Nik Malhotra's personal portfolio: a developer moving into forward deployed engineering. The audience is hiring managers and engineers at AI and e-commerce software companies, who skim fast and care about real, shipped work. Every claim on the site must be true. Never invent results, numbers, clients or testimonials. If content is missing, leave the section out or mark it `[Nik to fill]` and say so in your report.

## How to work a brief

1. Read the whole brief in `briefs/`, plus `DESIGN.md`.
2. Work only on your own branch, in your own worktree (created with `scripts/start-task.sh`). Never work on `main`.
3. Touch only the files the brief allows. If you need to go outside that, stop and say so in your report.
4. Do not add dependencies unless the brief allows them.
5. Run every check listed in the brief before you finish.
6. Write your report to `reports/<brief-id>-<engineer>.md` using `reports/TEMPLATE.md`, and commit it on your branch with your work.
7. Never merge, rebase `main`, push, deploy, or change git config.

## Who does what on design work

No one reviews their own work. On any UI job, three different engineers fill three roles:
- **Designer:** writes the direction (references, tokens, layout, what to cut) and judges the rendered screenshots. Does not write the production code.
- **Builder:** implements the approved direction. Does not approve their own work.
- **Reviewer:** reviews the builder's code and runs the checks. Is never the builder.
The brief's header names who holds each role.

## House rules

- Stack: Next.js (App Router) + TypeScript, plain CSS in `src/app/globals.css`. See the Next.js notes below before writing code: this Next.js version differs from older ones.
- UI and copy follow `DESIGN.md` (the direction) and the impeccable skill (`.claude/skills/impeccable`, `.agents/skills/impeccable`, `.agent/skills/impeccable`), which is the anti-slop filter. Its design hook gives early warnings on files you edit: fix what it flags, do not silence it. It misses many patterns written only in CSS (it does catch some, such as gradient text and overused fonts), so it is not the gate.
- Before finishing any UI change, run `npm run detect -- http://localhost:<port><path>` against `next start` for every page you changed, plus `npm run detect -- src/`, and include the real output in your report. (`npm run detect` runs the impeccable version committed in this repo, not whatever npm has latest.) The rendered scan is the gate. A change to a shared file (`src/app/globals.css`, `src/app/layout.tsx`, `src/components/SiteNav.tsx`) counts as changing every page: scan every route.
- No em dashes in any text you write.
- No secrets, tokens or personal data in code, commits or reports.
- Keep commits small, with clear messages.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

