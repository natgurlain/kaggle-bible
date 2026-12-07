# Delivery roadmap and review flow

## Where to start

The site shell and the full competition catalog are in place. The next goal is to prove that Kaggle Bible can turn primary sources into useful, traceable guidance before expanding coverage.

### Epic 1 — Evidence-backed pilot

The first delivery slice uses Home Credit Default Risk and M5 Forecasting, subject to the source eligibility checks in [research.md](research.md). It should deliver:

- Two Level 2 evidence maps, with two independently sourced solution records per competition.
- Structured source and claim references, with source-reported results kept distinct from reproduction and editorial interpretation.
- Two practice pages connected to pilot evidence: validation and compute/resource planning. Unknown resource details stay unknown.
- A content pipeline that validates references and publication status, renders reviewed guides, and links them from the catalog.
- A self-contained local acceptance review that checks source traceability, navigation, keyboard use, and narrow screens without recruited readers, outside reviewers, hosted previews, or third-party services.

This pilot is a format and workflow gate. If either competition fails the documented source criteria, record why and select a replacement using the research rubric before drafting it. Do not raise an entry to Level 3 unless it meets the full-guide requirements in [coverage-levels.md](coverage-levels.md).

Track the work in [Epic #1: Publish the Home Credit + M5 evidence pilot](https://github.com/natgurlain/kaggle-bible/issues/1). Its checklist links the nine tickets in dependency order.

### After the pilot

Use the pilot review to settle schema and authoring friction, then build toward the proposal's initial release target: six reviewed competition guides, at least twelve solution records, eight practice guides, and the beginner-to-advanced path. Grow in source-qualified batches; keep the completeness levels honest and let missing task coverage and documented source gaps determine the order. See [proposal.md](proposal.md) for the acceptance gates and deferred work.

## Ticket delivery

Use one integration branch for the epic and one short-lived branch per ticket:

```text
main
└── epic/evidence-pilot
    ├── ticket/<issue>-source-audit
    ├── ticket/<issue>-content-model
    └── ticket/<issue>-guide-rendering
```

1. Create `epic/evidence-pilot` from the current `main` when implementation starts.
2. Create each `ticket/<issue>-<short-slug>` branch from the latest `epic/evidence-pilot`.
3. Keep a ticket branch within its issue's acceptance criteria. Open a pull request with the ticket branch as the head and `epic/evidence-pilot` as the base. Link the issue with `Refs #<issue>` and state the checks or preview needed for review.
4. Run the checks required by the ticket. For visible site changes, run `pnpm build` on the current ticket head, then serve that build locally with `pnpm preview` and review affected pages at 1280px desktop and 390px narrow width. Hosted previews are not part of review.
5. Request an independent review using **qwen4-35b-a3b** with reasoning effort **high** as a subagent. The reviewer examines the exact PR head against the ticket, checks regressions and evidence integrity, and returns `APPROVE` or `REQUEST_CHANGES` with actionable findings. Record the model, reasoning effort, and reviewed commit in the PR. Any new commit invalidates that review; rerun it on the new head.
6. Merge the ticket PR into `epic/evidence-pilot` only after the qwen4-35b-a3b reviewer at high reasoning effort explicitly returns `APPROVE` for the exact current head, required checks pass, and no blocking finding remains unresolved. Record a disposition for any non-blocking review notes. A `REQUEST_CHANGES`, missing verdict, stale review, or failed check is not merge approval. Update the epic checklist. Keep issue references as `Refs` on these PRs; close the child issues in the final PR to `main` so their status reflects the delivered default-branch state.

The qwen4-35b-a3b review is an independent subagent review step, not a third-party account assignment. The agent may merge only after the exact-head approval and required local/CI checks pass. Content publication follows the same evidence and exact-head review gate in [editorial-workflow.md](editorial-workflow.md); no separate human approval or participant study is required.

## Epic integration

When every ticket is complete, open one pull request from `epic/evidence-pilot` to `main`.

- Summarize the complete outcome and list all child issues with `Closes #<issue>` references.
- Run the full content checks and production build on the final epic head. Run that build locally with `pnpm preview` and confirm the catalog-to-guide and practice-to-evidence paths at 1280px desktop and 390px narrow width.
- Have the qwen4-35b-a3b subagent at high reasoning effort review the exact final diff, including integration effects across tickets. Record the reviewed SHA and verdict. Rerun the review if the epic branch changes afterward.
- Merge the epic PR only after the qwen4-35b-a3b reviewer at high reasoning effort explicitly returns `APPROVE` for the exact current head, required checks pass, and no blocking finding remains unresolved. Record a disposition for any non-blocking review notes. A `REQUEST_CHANGES`, missing verdict, stale review, or failed check is not merge approval. Verify the merge is present on `main`, then close the epic. Deployment is automated and is not a review or acceptance gate.

Do not merge ticket branches directly to `main` or put unrelated tickets on the epic branch. If scope changes, update the epic and affected acceptance criteria before implementing the extra work.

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

- Ticket and epic links, scope completed, and any scope deliberately left for later.
- Commands/checks and their results; for UI changes, local preview dimensions and pages reviewed.
- qwen4-35b-a3b model, high reasoning effort, reviewed commit SHA, explicit verdict, and disposition of every finding.
- Content evidence-review identity/date and the exact qwen4-35b-a3b high-effort subagent verdict and reviewed commit for publishable changes.
- Any known limitation, unknown evidence, or follow-up issue.

Receipts recorded before this amendment keep their historical deviation strings (`policy-named Claude Sonnet unavailable`) as history and are not rewritten.
