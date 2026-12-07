# Editorial and contribution workflow

## Discover and select

Maintain a small queue in `docs/research.md` initially. Record competition URL, candidate solution URLs, modality/task, distinctive lesson, source-access gaps, and next action. At scale, move the queue into structured records without exposing unreviewed summaries as guides.

Use official competition material for the task, metric, rules, and standings; author write-ups and pinned repositories for solution details; and primary papers/documentation for technique explanations. Aggregator lists help discovery but do not establish ranks, gains, or reproducibility.

Prioritize candidates with two independently authored detailed solutions, a useful validation or modeling lesson, and readable primary evidence. Record historical data access separately from source readability. Do not download competition datasets merely to write a guide.

## Extract, synthesize, and review

Publication is self-contained: a content record may be published when its evidence review is complete, its required fields and references validate, and `status` plus `editorial_status` are `published`. The `reviewed_by` and `reviewed_at` fields record the content/evidence review; for this project, the independent release review is performed by a qwen4-35b-a3b high-effort subagent on the exact pull-request head. There is no separate human sign-off receipt. Receipts recorded before this amendment keep their historical deviation strings (`policy-named Claude Sonnet unavailable`) as history and are not rewritten.

1. **Register sources.** Use the source template. Record author, access date, revision when available, exact relevant location, and whether the content was inspected. A blocked page stays a research lead until its relevant content is available to the reviewer.
2. **Extract atomic claims.** Preserve the author's split, model configuration, conditions, resource scope, and limitations. Separate official rank verification from author attribution. Make missing information explicit.
3. **Write solution records.** Capture scores and training/inference resources separately. Link each numerical result or proposed decisive technique to its supporting claim. Distinguish a component's presence from an isolated improvement.
4. **Write competition synthesis.** Compare compatible evidence, explain disagreements, and identify transferable hypotheses. Mark synthesis as editorial inference and link the exact supporting claims. Avoid attributing an ensemble score to its simplest component.
5. **Connect practices.** Add or amend conditional guidance with backlinks to specific competition evidence. Single-case observations do not become universal rules.
6. **Review.** The qwen4-35b-a3b subagent at high reasoning effort checks evidence, factual claims, missing information, applicability, and rendered behavior on the exact PR head. Record its verdict and reviewed commit. Any later change requires a fresh review.
7. **Publish.** Move `draft` to `in-review` to `published` only after the exact-head review approves, evidence and content checks pass, and required fields and references validate. The common `reviewed_by` and `reviewed_at` fields record the content/evidence review. No separate human approval receipt or recruited reviewer is required. Templates and drafts never enter public routes or search.

New Level 2 records ship with `status: draft`, `editorial_status: in-review`, and null `reviewed_by`/`reviewed_at`. That shape is forced by the mandatory gates: `scripts/check-content.mjs` runs `validateLevel2Readiness` for any non-draft record at completeness level 2 or above, and `src/content/publication-policy.js` requires a named reviewer and a valid review date, so while receipts are null no non-draft Level 2 record can pass the checks. Solution records at `status: draft` are the project's convention — the Humpback 23bd818 shape — not a gate requirement: `src/content/publication-policy.js` only forbids draft solutions under a non-draft record (and requires published solutions under a published record), and SIIM-ISIC Melanoma Classification's draft commit 385b062 shipped its four solution records at `status: in-review` under a draft competition. The publication flip — `status` and `editorial_status` to `published`, reviewer receipts and dates, solution statuses, the overlay row in `data/competition-editorial.csv`, and the guide-card published count in `scripts/guide-card-policy.test.mjs` — is the editorial lead's mechanical post-APPROVE commit on the approved head. Precedents: SIIM-ISIC Melanoma Classification (draft 385b062, flip 317d9a8) and Humpback Whale Identification (draft 23bd818, flip c766fb5).

AI can propose extractions and prose with citations, but cannot silently upgrade an author report into a reproduction or substitute a confident summary for inaccessible evidence. Every generated draft follows the same publication gate.

## Reproduction, when useful

Prioritize small, instructive claims whose verification changes a recommendation. Use the reproduction template before starting: specify scope, expected metric and tolerance, data/split identity, pinned code, environment, hardware, and commands. Record actual outcomes and retain failed attempts. Never claim that running a notebook reproduces a leaderboard placement.

Reproduction is not required for every entry. Mark code as available when it is only available; mark a run partial if only part of the system was tested. Link artifacts stored outside the content repository when they are large. Dataset files, credentials, and model weights do not belong in editorial templates.

## Contributions and corrections

Use one PR for one guide, one practice, or one focused correction. Copy templates as described in [template instructions](../templates/README.md), register primary sources first, then attach claims. Include what changed, evidence inspected, gaps, and relevant validation in the PR description.

A correction should identify the record/claim ID, the disputed text, the primary source, and a proposed correction. Preserve a short correction note for changes that affect recommendations or results. Flag disputed claims immediately; after review, update dependent practices and related summaries rather than only fixing one page.

Summarize sources in original wording, attribute authors, and link to originals. Record source/code license information if available; a public repository is not automatically permission to copy code. Select licenses for original project prose and future application code before public release. Do not copy whole write-ups or relicense third-party material.

## Review checklist

- Can each substantive result be traced to a precise inspected source or reproduction artifact?
- Are ranks and local/public/private scores labeled accurately?
- Are metric direction, baseline, split, and configuration preserved?
- Is the claimed gain isolated, combined, or unknown?
- Are unknown resources and undocumented unsuccessful attempts explicit?
- Is any proposed low-cost adaptation visibly distinguished from a measured run?
- Do practices state applicability, failure modes, and limitations?
- Are disagreements retained and resolved only when the evidence warrants it?
- Are source authors credited, review dates set, and publication dependencies complete?

## Maintenance cadence

Run external link checks weekly once automation exists; triage repeated failures monthly. Review primary-source accessibility and high-use guides quarterly. Reassess runnable instructions after dependency changes or reader failure reports. Automated link checks update access status, not factual review dates. The source-access sweep (`scripts/sweep-source-urls.mjs`, committed report `docs/source-access-sweep.md`) classifies every recorded source URL for non-browser clients — reachable, render-blocked, rate-limited, dead, or dual-path — using direct fetch plus a rendering-proxy fallback. Its results are advisory: they add dated `access_note` entries and mirrors, and never delete historical evidence or rewrite factual review dates (issue #185).

If a source disappears, retain its bibliographic record and label the access problem. Prefer an author-provided replacement or a legitimately accessible archived revision; do not rewrite the claim as verified without evidence. If support becomes insufficient, flag or withdraw the claim and update dependent practices.

Track source gaps, unresolved corrections, review age, and local acceptance failures. Keep the queue small enough to finish exact-head reviews; pause coverage expansion if corrections accumulate.

## Publishing learning projects

Use the [project readiness contract](content-model.md#learning-project-readiness-incremental-version-1-extension) independently of guide completeness. Inspect authorization and public artifact contents before publication: restricted data and private paths must never enter receipts, diagnostic summaries, Git or the built site. Planned/blocked projects name missing access, its owner and next action. A fixture receipt can support runnable workflow availability only. Actual-data verified requires a successful durable actual-data receipt, every pinned package/input fingerprint, fixed split/configuration, measured metrics/resources and diagnostic artifacts. Retain worse results and limits. If code or package pins change, demote readiness and rerun; never treat a stale receipt or self-reported completion as verification. Exact-head independent review remains the release gate.
