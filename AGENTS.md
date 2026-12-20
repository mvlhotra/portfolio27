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

## House rules

- Stack: Next.js (App Router) + TypeScript, plain CSS in `src/app/globals.css`. See the Next.js notes below before writing code: this Next.js version differs from older ones.
- UI and copy follow `DESIGN.md` and the antislop rules (`antislop.md`, `.claude/skills/`). The owner's antislop mode for this repo is **during**.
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

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read `DESIGN.md` for direction, then `antislop.md` (core) as the filter, then the skill for the task:
- UI / visual: `.claude/skills/antislop-ui/SKILL.md`
- Copy & text: `.claude/skills/antislop-copywriting/SKILL.md`
- People: `.claude/skills/antislop-human/SKILL.md`
- Mobile / responsive: `.claude/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `.claude/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `.claude/skills/antislop-pixel/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: run `npx antislop-ai --update`, or copy the new release's `skills/` folders into `.claude/skills/` and its `antislop.md` into the repo root.
<!-- antislop:end -->
