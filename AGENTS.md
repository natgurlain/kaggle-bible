# AGENTS.md — standard ticket-driven agent workflow

This file is the entry point every agent reads before touching this repository.
It codifies the standard process the maintainer requires for every work item.
Read it first, then follow the detailed companions listed at the end.

## The standard process

Every work item moves through this loop, and the loop repeats until the ticket
is completed and its pull request is merged into `main`:

1. **Ticket.** Every work item starts as a GitHub issue with a title,
   acceptance criteria, and references to the evidence it rests on. No ticket,
   no work.
2. **Author agent.** The lead spawns ONE author agent per ticket. The author
   works in an isolated worktree on its own branch — create it with
   `scripts/new-worktree.sh` (`.worktrees/<dir>` plus the shared `node_modules`
   symlink) — and never edits the main checkout. Branch naming follows the
   ticket: `ticket/<issue>-<short-slug>`, or a category prefix carrying the
   issue number (for example `content/cleanup-158`).
3. **Reviewer agent.** A DIFFERENT agent performs the independent exact-head
   review. Reviewer identity is recorded: reviewer subagent name plus model
   route. The policy route is **qwen4-35b-a3b** at high reasoning effort (PR
   #164); any deviation is recorded explicitly on the PR. The reviewer
   examines the exact PR head against the ticket, checks regressions and
   evidence integrity, and returns `APPROVE` or `REQUEST_CHANGES` with
   actionable findings. Record model, reasoning effort, reviewed commit, and
   verdict on the PR.
4. **Loop.** `REQUEST_CHANGES` goes back to the author agent: fix, push, and
   re-review. Every new commit invalidates the previous review; the reviewer
   must return a verdict on the new exact head. `APPROVE` at the exact head
   unlocks the merge. Merge only on that approval, or on a recorded
   post-APPROVE disposition (below).

## The lead's role

The lead orchestrates and does not implement ticket content itself:

- Spawns author and reviewer agents per ticket; keeps one author per ticket.
- Applies ONLY mechanical post-APPROVE flips on an approved head: publication
  flips (statuses, reviewer receipts, overlay row, guide-card count), rebase
  unions, and typo fixes named by the reviewer. Every such commit gets a
  recorded disposition comment; `scripts/audit-review-dispositions.mjs`
  classifies merged PRs as exact-head, post-approve, or FLAGGED.
- Never merges without `APPROVE` at the exact head or a recorded post-APPROVE
  disposition. A missing verdict, stale review, or failed check is not
  approval.

## Conventions that already prove themselves

### Draft convention for content records

New Level 2 records ship with `status: draft`, `editorial_status: in-review`,
and null `reviewed_by`/`reviewed_at`. The publication flip — `status` and
`editorial_status` to `published`, reviewer receipts and dates, solution
statuses, the overlay row in `data/competition-editorial.csv`, and the
guide-card published count in `scripts/guide-card-policy.test.mjs` — is the
editorial lead's mechanical post-APPROVE commit on the approved head.
Precedents: SIIM-ISIC Melanoma Classification (draft 385b062, flip 317d9a8);
Humpback Whale Identification (draft 23bd818, flip c766fb5).

### Review receipt grammar

A non-empty `reviewed_by` receipt must be one of:

- the current grammar: `review-<name> subagent <route> (policy-named <model> unavailable)`;
- the post-policy bare form: `review-<name> subagent qwen4-35b-a3b` (no
  deviation parenthetical, since the policy itself names that route);
- an allow-listed historical route: `Claude Sonnet high-effort`, `GPT-6 Luna Max`.

`pnpm check-content` enforces the grammar on records, editorial overlay rows,
and catalog rows (catalog-row receipt validation runs under `CHECK_BUILT_CONTENT=1`),
and names any malformed receipt. Never rewrite historical
receipts or deviation strings; they stay as history.

### Gate set

Run every gate on the review head with `ASTRO_TELEMETRY_DISABLED=1` and
`DO_NOT_TRACK=1` set, and capture each result:

| # | Gate | Command |
| - | ---- | ------- |
| 1 | Content + exercise checks | `node scripts/generate-catalog-json.mjs && node scripts/check-content.mjs && node scripts/check-exercises.mjs` |
| 2 | Test suite | `node scripts/generate-catalog-json.mjs && node --test` on the exact `test:content` file list in `package.json`; capture `TEST_EXIT` (must be 0) |
| 3 | Schema/TypeScript checks | `node scripts/generate-catalog-json.mjs && ./node_modules/.bin/astro check` |
| 4 | Production build | `node scripts/generate-catalog-json.mjs && ./node_modules/.bin/astro build && node scripts/normalize-built-catalog.mjs && node scripts/strip-sitemap-noindex.mjs` |
| 5 | Built-content check | `CHECK_BUILT_CONTENT=1 node scripts/check-content.mjs` |

Gates 1, 2, 3 and 4 equal `pnpm check-content`, `pnpm test:content`, `pnpm check` and `pnpm build`.
For visible site changes, also serve the build locally with `pnpm preview` and
review affected pages at 1280px desktop and 390px narrow width.

### Catalog and inventory regeneration

Regenerate `data/competition-inventory.csv` ONLY via the documented command in
`docs/competition-inventory.md`: `python3 scripts/build_competition_inventory.py`
among its documented flags (`--source` or `--existing-inventory`, `--output`,
`--snapshot-date`, `--editorial-overlay`, plus the CI freshness gate's
`--source-version`, `--source-updated-at`, `--manifest`, `--catalog-json-output`,
and `--catalog-only`).

`public/data/competition-catalog.json` is derived and gitignored (not committed).
Generate it locally or in CI via `node scripts/generate-catalog-json.mjs`
(aliased as `gen:catalog` in `package.json`, and run automatically before `dev`,
`start`, `build`, `check`, and `test:content`). Never hand-edit generated
inventory or catalog output.

### Ticket references: Closes vs Refs

Every PR that delivers ticket work references its issue, and the reference
must target an **issue** (issues and PRs share numbering, so a mis-targeted
reference silently points at unrelated work):

- Full delivery → `Closes #<issue>`; the merge closes the issue.
- Partial delivery → `Refs #<issue>` plus a `Disposition (ticket-state)`
  comment recording what was delivered, the residual scope, and the follow-up.
- `Refs` must never target a pull request; if mis-targeted, post a correction
  disposition comment.

`scripts/check-ticket-links.mjs` enforces this: it fails when a Closes/Refs
reference targets a PR, or when a merged PR references a still-open issue
without a ticket-state disposition comment.

### Deployed-site verification

Before reporting done, verify the deployed site at
`https://kaggle-bible.vercel.app/` reflects the change (deployment is automated
on merge to `main`). Deployment is not a review or acceptance gate.

### Worktree hygiene

After each merge, delete the remote head branch, remove the local worktree
(`git worktree remove --force`) and delete the local branch (`git branch -D`),
or run `scripts/prune-merged.sh` — dry-run by default, prints a KEEP/PRUNE line
per branch, `--apply` executes — for every remote branch whose PR is merged.
The script never touches `main`, `ticket/*`, `epic/*` branches, branches with
an open PR, dirty worktrees, or the branch it runs on. Create new worktrees
with `scripts/new-worktree.sh`.

## Detailed companions

- `docs/delivery-workflow.md` — ticket delivery, exact-head review flow,
  Closes/Refs enforcement, worktree hygiene, review-disposition audit.
- `docs/editorial-workflow.md` — content pipeline, publication gate, draft
  convention, corrections, learning-project publishing.
- `docs/coverage-levels.md` — completeness Levels 1–3, status and downgrade
  rules, reader-facing labels.
- `docs/content-model.md` — record schema and references, receipt grammar,
  validation contract and project readiness.