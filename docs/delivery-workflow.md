# Delivery roadmap and review flow

## Where to start

The site shell and the full competition catalog are in place. Delivery now runs as waves of ticket-scoped changes: each change lands on `main` through its own feature branch and pull request, reviewed at the exact head before merge. There is no standing epic integration branch.

### Epic 1 — Evidence-backed pilot (delivered)

The first delivery slice used Home Credit Default Risk and M5 Forecasting, subject to the source eligibility checks in [research.md](research.md). It delivered:

- Two Level 2 evidence maps, with two independently sourced solution records per competition.
- Structured source and claim references, with source-reported results kept distinct from reproduction and editorial interpretation.
- Two practice pages connected to pilot evidence: validation and compute/resource planning. Unknown resource details stay unknown.
- A content pipeline that validates references and publication status, renders reviewed guides, and links them from the catalog.
- A self-contained local acceptance review that checks source traceability, navigation, keyboard use, and narrow screens without recruited readers, outside reviewers, hosted previews, or third-party services.

The pilot was the format and workflow gate, and it passed: [Epic #1: Publish the Home Credit + M5 evidence pilot](https://github.com/natgurlain/kaggle-bible/issues/1) closed on 2026-09-24, and both guides are published. Do not raise an entry to Level 3 unless it meets the full-guide requirements in [coverage-levels.md](coverage-levels.md).

### After the pilot

Use the pilot review to settle schema and authoring friction. The proposal's initial release target (six reviewed competition guides, at least twelve solution records, eight practice guides, and the beginner-to-advanced path) has been met and exceeded: the current state is 26 published competition guides, 62 solution records, and 13 practice guides, with the beginner-to-advanced learning path in place. Grow in source-qualified batches; keep the completeness levels honest and let missing task coverage and documented source gaps determine the order. See [proposal.md](proposal.md) for the acceptance gates and deferred work.

## Ticket delivery

Work lands on `main` through short-lived feature branches. Ticket-scoped work keeps the ticket branch naming convention: name the branch for its ticket, either `ticket/<issue>-<short-slug>` or a category prefix carrying the issue number (for example `content/cleanup-158`):

1. Create the branch from the current `main` when implementation starts.
2. Keep the branch within its ticket's acceptance criteria. Open a pull request against `main`. Link the issue with `Refs #<issue>`, or `Closes #<issue>` when the merge delivers the ticket, and state the checks or preview needed for review.
3. Run the checks required by the ticket. For visible site changes, run `pnpm build` on the current head, then serve that build locally with `pnpm preview` and review affected pages at 1280px desktop and 390px narrow width. Hosted previews are not part of review.
4. Request an independent review using **qwen4-35b-a3b** with reasoning effort **high** as a subagent. The reviewer examines the exact PR head against the ticket, checks regressions and evidence integrity, and returns `APPROVE` or `REQUEST_CHANGES` with actionable findings. Record the model, reasoning effort, and reviewed commit in the PR. Any new commit invalidates that review; rerun it on the new head.
5. Merge the PR into `main` only after the qwen4-35b-a3b reviewer at high reasoning effort explicitly returns `APPROVE` for the exact current head, required checks pass, and no blocking finding remains unresolved. Record a disposition for any non-blocking review notes. A `REQUEST_CHANGES`, missing verdict, stale review, or failed check is not merge approval. Deployment is automated and is not a review or acceptance gate.

The qwen4-35b-a3b review is an independent subagent review step, not a third-party account assignment. The agent may merge only after the exact-head approval and required local/CI checks pass. Content publication follows the same evidence and exact-head review gate in [editorial-workflow.md](editorial-workflow.md); no separate human approval or participant study is required.

## Ticket references: Closes vs Refs

Every PR that delivers ticket work must reference its ticket, and the reference must target an **issue**. Issues and pull requests share numbering, so a mis-targeted reference silently points at unrelated work.

- **Full delivery → `Closes #<issue>`.** The merge closes the issue, and the default-branch state reflects delivery.
- **Partial delivery → `Refs #<issue>` plus a disposition comment.** The PR stays linked without closing, and a **ticket-state disposition comment** records why the issue stays open: what was delivered, the residual scope, and the follow-up (open PR, sweep, or deferred item). Post it on the issue or on the PR, starting with the marker `Disposition (ticket-state)`.
- **Refs must target an issue, never a pull request.** If a reference was mis-targeted, record the correction: post a `Disposition (ticket-state)` comment on the PR noting the mis-link and the intended target.

Enforcement: `scripts/check-ticket-links.mjs` (wired into `.github/workflows/content-checks.yml`) fails when a Closes/Refs/Fixes/Resolves reference targets a pull request, or when a merged PR references an issue that is still open without a ticket-state disposition comment on the issue or the PR. Merged PRs with no ticket reference warn only (content PRs from before the convention predate it). The check needs `gh` authentication; without it, it warns and passes. Regression coverage lives in `scripts/ticket-links.test.mjs`.

## Multi-ticket waves

A larger goal may group several tickets into a wave, but each ticket still lands separately: its own branch, its own pull request against `main`, and its own exact-head review before merge. Run the full content checks and production build on each merge head, and review integration effects across related tickets in the affected PRs. Do not stack unrelated tickets on one branch or hold a wave on an integration branch waiting for a final merge. If scope changes, update the affected tickets and their acceptance criteria before implementing the extra work.

## Post-merge branch and worktree hygiene

Merging a pull request leaves two leftovers behind: the remote head branch and, when the work happened in an isolated worktree, the local worktree plus its local branch. These accumulate quickly (each agent worktree in `scripts/new-worktree.sh` keeps a branch and a directory under `.worktrees/`), so prune them after every merge wave instead of letting them pile up.

Policy, applied after a PR is merged into its base:

1. Delete the remote head branch of the merged PR.
2. Remove the local worktree for that branch (`git worktree remove --force`) and delete the local branch (`git branch -D`).
3. Run `scripts/prune-merged.sh` to do this automatically for every remote branch whose PR is merged. The script is **dry-run by default** and prints a KEEP/PRUNE line per branch; pass `--apply` to execute the deletions. Run the dry run first, check the plan, then apply.

The script never touches:

- `main`, `ticket/*`, and `epic/*` branches;
- any branch with an open pull request;
- any dirty worktree, which is treated as in-flight agent work;
- the branch the script is currently running on.

Detached-HEAD review worktrees are removed only when they are clean, their HEAD is not the head of an open PR, and their commit is already fully merged into `main` (older than the current wave). Create new worktrees with `scripts/new-worktree.sh`, which symlinks the shared `node_modules` and verifies the worktree is untracked and ignored.

## Review record

Each reviewed PR should make these items easy to find:

- Ticket links, scope completed, and any scope deliberately left for later.
- Commands/checks and their results; for UI changes, local preview dimensions and pages reviewed.
- qwen4-35b-a3b model, high reasoning effort, reviewed commit SHA, explicit verdict, and disposition of every finding.
- Content evidence-review identity/date and the exact qwen4-35b-a3b high-effort subagent verdict and reviewed commit for publishable changes.
- Any known limitation, unknown evidence, or follow-up issue.

Receipts recorded before this amendment keep their historical deviation strings (`policy-named Claude Sonnet unavailable`) as history and are not rewritten.

## Review-disposition audit

`scripts/audit-review-dispositions.mjs` is a **manual audit step, not a CI gate**. On demand it lists every merged PR (`gh pr list --state merged --limit 200`), fetches each PR's comments, head SHA, and merge date via the gh API, parses the review-disposition comments, and classifies each PR:

- **(a) exact-head** — a recorded `APPROVE/PASS at [exact head] <sha>` (or `APPROVE-approved head <sha>`, `content verified at <sha>`) matches the merged `headRefOid`.
- **(b) post-approve** — a comment records a disposition for a mechanical commit made after the APPROVE head (mechanical rebase, publish flip, record commit, hotfix), or records content verified at a sha whose head was mechanically merged onto it.
- **(c) pre-convention** — merged before the disposition convention landed and carries no parseable current-format disposition. The convention landed with PR #159, merged 2026-12-07T09:17:43Z — the first merged PR of the post-gap sequence (#140–#158 are issues, not PRs) — so the pre-convention merged PRs are exactly #12–#139: 85 PRs with no current-format record. That is historical record, not a violation.
- **(d) FLAGGED** — a post-convention PR with no parseable review disposition: a genuine violation to investigate.

```bash
node scripts/audit-review-dispositions.mjs
```

The script prints a table (PR number, title, head sha, verdict class, reviewed sha) and exits non-zero only when a PR is FLAGGED — a post-convention violation. That exit code is a signal for the manual audit, never a merge blocker. On the current state the run classifies every merged PR with 0 FLAGGED: the 85 pre-convention PRs (#12–#139) are classified pre-convention, and every PR merged from #159 onward carries an exact-head or post-approve record. Older-format review records (such as `APPROVE final integration head <sha>` or `Decision: APPROVE` with a separate `Exact head: <sha>` line) are not current-format dispositions: pre-cutoff merges carrying them stay pre-convention, post-cutoff merges carrying them are FLAGGED. Bot comments are ignored, and an exact-head match always wins over a post-APPROVE signal. The parser is covered by the fixture test in `scripts/audit-review-dispositions.test.mjs` (canned gh-API-shaped comments, including the pre-convention class, the PASS/verified-at wordings, and the cutoff boundary), which runs under `pnpm test:content`.
