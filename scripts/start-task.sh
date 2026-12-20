#!/usr/bin/env bash
# Usage: scripts/start-task.sh <engineer> <brief-id>
# Example: scripts/start-task.sh neon 001
# Creates a separate worktree next to this repo, on branch <engineer>/<brief-id>, from main.
set -euo pipefail
engineer="${1:?engineer name, e.g. neon, astra, opus}"
brief="${2:?brief id, e.g. 001}"
root="$(git rev-parse --show-toplevel)"
dir="$(dirname "$root")/portfolio-${engineer}-${brief}"
branch="${engineer}/${brief}"
git -C "$root" worktree add "$dir" -b "$branch" main
echo
echo "Worktree ready: $dir (branch $branch)"
echo "Next:"
echo "  cd \"$dir\" && npm install"
echo "  then start the engineer there and tell it: Do briefs/${brief}-*.md"
