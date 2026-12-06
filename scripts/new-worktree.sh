#!/usr/bin/env bash
#
# Create an isolated git worktree for a new branch with the shared
# node_modules symlinked in.
#
# Usage:
#   scripts/new-worktree.sh <branch-name> [worktree-dir-name] [base-ref]
#
#   branch-name        Branch to create, e.g. chore/process-hardening.
#   worktree-dir-name  Directory under .worktrees/; defaults to the branch
#                      name with "/" replaced by "-".
#   base-ref           Starting ref; defaults to origin/main. Must be a
#                      branch that exists on origin (it is fetched first).
#
# What it does:
#   1. Fetches the base branch from origin over HTTPS; the SSH remote URL
#      is rewritten to its HTTPS form for the fetch only and the remote
#      configuration is not modified. If the base repository requires
#      GitHub credentials, configure a credential helper first (for
#      example, run `gh auth setup-git` once); public repositories need
#      no credentials.
#   2. Creates .worktrees/<dir> with a new branch at the base ref.
#   3. Symlinks ../../node_modules into the worktree so tooling resolves
#      without a second install.
#   4. Verifies node_modules is not tracked (git ls-files is empty) and is
#      ignored by .gitignore.
#
# Warning: `git add -A` inside a worktree stages the node_modules symlink
# as a plain file unless .gitignore covers the file form. The current
# .gitignore entry `node_modules` (no trailing slash) matches both the
# directory and the symlink; if it is ever narrowed to `node_modules/`,
# `git add -A` in a worktree becomes unsafe and this script warns.

set -euo pipefail

branch="${1:-}"
if [ -z "$branch" ]; then
	echo "usage: scripts/new-worktree.sh <branch-name> [worktree-dir-name] [base-ref]" >&2
	exit 2
fi
dir="${2:-${branch//\//-}}"
base="${3:-origin/main}"
base_branch="${base#origin/}"

repo_root="$(git rev-parse --show-toplevel)"
cd "$repo_root"

# Rewrite the SSH origin remote to its HTTPS form for the fetch; the remote
# configuration itself is not changed.
origin_url="$(git remote get-url origin)"
case "$origin_url" in
	git@github.com:*) https_url="https://github.com/${origin_url#git@github.com:}" ;;
	https://github.com/*) https_url="$origin_url" ;;
	*)
		echo "error: unsupported origin remote '$origin_url'; expected an SSH or HTTPS GitHub URL" >&2
		exit 1
		;;
esac

git fetch "$https_url" "refs/heads/$base_branch:refs/remotes/origin/$base_branch"

wt_path=".worktrees/$dir"
if [ -e "$wt_path" ]; then
	echo "error: worktree path already exists: $wt_path" >&2
	exit 1
fi

git worktree add "$wt_path" -b "$branch" "$base"
ln -s ../../node_modules "$wt_path/node_modules"

if [ -n "$(git -C "$wt_path" ls-files node_modules)" ]; then
	echo "error: node_modules is tracked in the repository index; untrack it before using worktrees" >&2
	exit 1
fi

if git -C "$wt_path" check-ignore -q node_modules; then
	echo "OK: node_modules symlink is untracked and ignored (.gitignore covers the file form)."
else
	echo "warning: .gitignore does not cover the node_modules file form;" >&2
	echo "         'git add -A' in this worktree would stage the symlink." >&2
fi

echo "Worktree ready: $wt_path on branch $branch at $base"
