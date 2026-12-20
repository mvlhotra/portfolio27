# Brief 004: Team orchestrator

**Owner:** opus
**Branch:** opus/004 (create with `scripts/start-task.sh opus 004`)
**Reviewer:** the owner (Nik) for this one

## Why this matters
The owner runs three AI engineers (Claude Code with Opus 5.5, Codex with GPT-6.3 Astra, Antigravity CLI with Gemini 4 Neon). Today that means three terminal tabs, creating each engineer's worktree by hand, starting each tool and pasting the brief. The owner wants one command that recruits an engineer onto a brief and runs it in the background, plus a way to see what everyone is doing. It must be small, reliable, and ready to use today, not a platform.

## What to build
A zero-dependency Node.js CLI at `scripts/team.mjs`, run as `npm run team -- <command>`:

- `recruit <engineer> <brief-id>`: checks the brief exists in `briefs/` and the engineer is in the config; creates the worktree and branch the same way `scripts/start-task.sh` does (reuse it if it already exists); runs `npm install` there if `node_modules` is missing; then starts that engineer's CLI in non-interactive mode in that worktree, with the prompt "Read AGENTS.md, then do briefs/<brief file>". Runs in the background and returns immediately.
- `status`: a table of jobs: engineer, brief, branch, state (running, done, failed), start time, elapsed, exit code, and whether `reports/<id>-<engineer>.md` exists on the branch.
- `logs <engineer> <brief-id>`: prints that job's log (with `-f` to follow).
- `stop <engineer> <brief-id>`: stops a running job. Its worktree and work are kept.
- When a job ends, show a macOS notification with the engineer, brief and result.

Engineers are defined in `team.config.json` (name -> executable, argument list, model). Find the correct non-interactive invocation, model flag and permission or sandbox mode for each tool by running its own `--help` (and the docs it points to). Use each tool's mode that lets it edit files and run commands inside its working folder without prompting, but keeps its sandbox and does not skip permission checks globally. Do not use any "dangerously skip permissions" style flag. Use subscription logins; never set or require API keys.

Job state and logs go in `.team/` (add it to `.gitignore`).

## Rules
- Spawn processes with argument arrays. Never build a shell string from a brief, a config value or a job's output.
- Validate engineer names and brief IDs against the config and `briefs/` before doing anything.
- One running job per engineer per brief.
- Never merge, push, or touch `main`.

## Allowed files
`scripts/team.mjs`, `team.config.json`, `package.json` (the `team` script only), `.gitignore`, `README.md` (a short "Team" section), `reports/004-opus.md`

## Dependencies
None. Node built-ins only.

## Done when
- `npm run team -- recruit <engineer> <id>` works for all three engineers. Prove it with a tiny throwaway brief (for example `briefs/900-hello.md`: "add one line to reports/900-<engineer>.md and commit it"), and include in your report the exact command and arguments the orchestrator used for each engineer, plus which model each tool reports it ran.
- `status`, `logs` and `stop` work; the notification shows.
- An unknown engineer or brief is rejected with a clear message.
- The report says plainly anything that could not be verified (for example a tool with no reliable non-interactive mode).

## Checks to run
- `node --check scripts/team.mjs`
- The throwaway brief run above, for all three engineers.
