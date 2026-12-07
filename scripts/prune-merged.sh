#!/usr/bin/env bash
#
# prune-merged.sh — post-merge branch and worktree hygiene.
#
# For every remote branch whose pull request is MERGED:
#   * delete the remote head branch,
#   * remove its local worktree (`git worktree remove --force`) when one
#     exists and is clean, and delete the local branch (`git branch -D`).
#
# Detached-HEAD worktrees are removed only when they are clean, their HEAD
# is not the head of an open pull request, and their commit is already a
# strict ancestor of origin/main (i.e. fully merged and older than the
# current wave).
#
# Never touched:
#   * main (the default branch),
#   * ticket/* and epic/* branches,
#   * any branch with an open pull request,
#   * any dirty worktree (treated as in-flight agent work),
#   * the branch the script is currently running on,
#   * local branches or worktrees with commits not fully on main (their
#     remote ref is still deleted, since the merged PR makes it a leftover).
#
# Usage:
#   scripts/prune-merged.sh            # dry run (default): print the plan
#   scripts/prune-merged.sh --apply    # execute the deletions
#
# Requires git and an authenticated gh CLI. Fetches and pushes over HTTPS
# with the gh credential helper, so a broken SSH remote is not a problem
# (same origin rewriting as scripts/new-worktree.sh).

set -euo pipefail

apply=0
for arg in "$@"; do
	case "$arg" in
		--apply) apply=1 ;;
		-h | --help)
			sed -n '3,26p' "$0"
			exit 0
			;;
		*)
			echo "error: unknown option '$arg' (use --apply or --help)" >&2
			exit 2
			;;
	esac
done

repo_root="$(git rev-parse --show-toplevel)"
cd "$repo_root"

origin_url="$(git remote get-url origin)"
case "$origin_url" in
	git@github.com:*) https_url="https://github.com/${origin_url#git@github.com:}" ;;
	https://github.com/*) https_url="$origin_url" ;;
	*)
		echo "error: unsupported origin remote '$origin_url'; expected an SSH or HTTPS GitHub URL" >&2
		exit 1
		;;
esac

run_with_gh_creds() {
	git -c credential.helper='!gh auth git-credential' "$@"
}

if [ "$apply" -eq 1 ]; then
	echo "mode: APPLY (deletions will be executed)"
else
	echo "mode: dry run (nothing is deleted; re-run with --apply to execute)"
fi

echo
echo "== fetching origin over HTTPS, pruning stale remote-tracking refs =="
run_with_gh_creds fetch "$https_url" '+refs/heads/*:refs/remotes/origin/*' --prune

# PR state as "<head-branch> #<number>" lines (most recent first).
open_prs="$(gh pr list --state open --limit 500 --json number,headRefName --jq '.[] | "\(.headRefName) #\(.number)"')"
merged_prs="$(gh pr list --state merged --limit 500 --json number,headRefName --jq '.[] | "\(.headRefName) #\(.number)"')"

pr_for() {
	# $1 = pr list, $2 = branch name; prints first "#N" or nothing.
	awk -v b="$2" '$1 == b { print $2; exit }' <<<"$1"
}

# Worktree inventory: parallel arrays of path and branch ("" = detached HEAD).
wt_paths=()
wt_branches=()
cur_wt=""
while IFS= read -r line; do
	case "$line" in
		'worktree '*) cur_wt="${line#worktree }" ;;
		'branch '*) wt_paths+=("$cur_wt"); wt_branches+=("${line#branch refs/heads/}") ;;
		'detached'*) wt_paths+=("$cur_wt"); wt_branches+=("") ;;
	esac
done <<<"$(git worktree list --porcelain)"

worktree_for_branch() {
	local i
	for i in "${!wt_paths[@]}"; do
		if [ "${wt_branches[$i]}" = "$1" ]; then
			printf '%s' "${wt_paths[$i]}"
			return 0
		fi
	done
	return 1
}

is_dirty() {
	[ -n "$(git -C "$1" status --porcelain 2>/dev/null)" ]
}

do_or_plan() {
	if [ "$apply" -eq 1 ]; then
		"$@"
	else
		printf '  would run: %s\n' "$*"
	fi
}

current_branch="$(git rev-parse --abbrev-ref HEAD)"

n_remote=0
n_wt=0
n_branch=0

echo
echo "== remote branches =="
remote_branches="$(git for-each-ref --format='%(refname:strip=3)' 'refs/remotes/origin' | grep -vx 'HEAD' || true)"

while IFS= read -r branch; do
	[ -n "$branch" ] || continue
	case "$branch" in
		main)
			echo "KEEP   $branch (default branch)"
			continue
			;;
		ticket/* | epic/*)
			echo "KEEP   $branch (ticket/epic branch)"
			continue
			;;
	esac
	if [ "$branch" = "$current_branch" ]; then
		echo "KEEP   $branch (current branch)"
		continue
	fi
	open="$(pr_for "$open_prs" "$branch")"
	if [ -n "$open" ]; then
		echo "KEEP   $branch (open PR $open)"
		continue
	fi
	merged="$(pr_for "$merged_prs" "$branch")"
	if [ -z "$merged" ]; then
		echo "KEEP   $branch (no merged PR; not a merge leftover)"
		continue
	fi
	wt="$(worktree_for_branch "$branch" || true)"
	if [ -n "$wt" ]; then
		if is_dirty "$wt"; then
			echo "KEEP   $branch (worktree $wt is dirty; in-flight work protected)"
			continue
		fi
		if git merge-base --is-ancestor "refs/heads/$branch" origin/main 2>/dev/null; then
			echo "PRUNE  $branch (merged $merged): remove worktree, delete local branch, delete remote ref"
			n_remote=$((n_remote + 1))
			n_wt=$((n_wt + 1))
			n_branch=$((n_branch + 1))
			do_or_plan git worktree remove --force "$wt"
			do_or_plan git branch -D "$branch"
			do_or_plan run_with_gh_creds push "$https_url" --delete "$branch"
		else
			echo "KEEP   $branch (worktree $wt clean, but local commits are not on main; deleting remote ref only)"
			n_remote=$((n_remote + 1))
			do_or_plan run_with_gh_creds push "$https_url" --delete "$branch"
		fi
	else
		echo "PRUNE  $branch (merged $merged): delete remote ref"
		n_remote=$((n_remote + 1))
		if git show-ref --verify --quiet "refs/heads/$branch"; then
			if git merge-base --is-ancestor "refs/heads/$branch" origin/main 2>/dev/null; then
				echo "         (also deleting leftover local branch $branch)"
				n_branch=$((n_branch + 1))
				do_or_plan git branch -D "$branch"
			else
				echo "         (leftover local branch $branch kept: commits are not on main)"
			fi
		fi
		do_or_plan run_with_gh_creds push "$https_url" --delete "$branch"
	fi
done <<<"$remote_branches"

echo
echo "== detached worktrees (prune only when stale: clean, not an open-PR head, fully merged into main) =="
main_sha="$(git rev-parse origin/main)"
for i in "${!wt_paths[@]}"; do
	branch="${wt_branches[$i]}"
	[ -z "$branch" ] || continue # branch worktrees were handled above
	wt="${wt_paths[$i]}"
	if is_dirty "$wt"; then
		echo "KEEP   $wt (dirty; in-flight work protected)"
		continue
	fi
	head_sha="$(git -C "$wt" rev-parse HEAD)"
	protected=""
	while IFS= read -r line; do
		[ -n "$line" ] || continue
		open_branch="${line%% *}"
		open_sha="$(git rev-parse --verify --quiet "refs/remotes/origin/$open_branch" || true)"
		if [ -n "$open_sha" ] && [ "$open_sha" = "$head_sha" ]; then
			protected="$open_branch (${line#* })"
			break
		fi
	done <<<"$open_prs"
	if [ -n "$protected" ]; then
		echo "KEEP   $wt @ ${head_sha:0:7} (review worktree for open PR head $protected)"
		continue
	fi
	if git merge-base --is-ancestor "$head_sha" origin/main && [ "$head_sha" != "$main_sha" ]; then
		echo "PRUNE  $wt @ ${head_sha:0:7} (stale: commit already on main, older than current wave)"
		n_wt=$((n_wt + 1))
		do_or_plan git worktree remove --force "$wt"
	else
		echo "KEEP   $wt @ ${head_sha:0:7} (not older than current wave)"
	fi
done

echo
if [ "$apply" -eq 1 ]; then
	echo "== applied: $n_remote remote refs deleted, $n_wt worktrees removed, $n_branch local branches deleted =="
else
	echo "== dry run: $n_remote remote refs would be deleted, $n_wt worktrees would be removed, $n_branch local branches would be deleted =="
	echo "re-run with --apply to execute."
fi