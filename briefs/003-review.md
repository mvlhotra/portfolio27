# Brief 003: Review briefs 001 and 002

**Owner:** opus
**Where:** the main repo folder (`~/Projects/portfolio`), read only. Do not edit code or switch branches.

## Why this matters
Each engineer's work gets reviewed by a different model before the owner merges it. A second model family catches different mistakes, and the owner needs a clear, honest summary to decide on each branch.

## What to do
For each branch, once its report exists (`git show <branch>:reports/<id>-<engineer>.md`):
1. Compare `git diff main...<branch>` against its brief: scope, allowed files, acceptance criteria.
2. Look for bugs, security or privacy issues, invented content, antislop or `DESIGN.md` violations, and em dashes.
3. Run the brief's checks yourself in that branch's worktree if it exists (`../portfolio-<engineer>-<id>`), without editing anything.
4. Write `reviews/<id>-opus.md` with: findings ranked by severity (each with file and line), checks you ran and their results, and anything the owner should look at before deciding. The owner decides whether to merge.

Branches: `neon/001` (brief 001), `astra/002` (brief 002).

## Out of scope
Fixing anything yourself, merging, pushing.
