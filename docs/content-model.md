# Content model and validation contract

This is the version-1 authoring contract. Astro schemas are implemented in `src/content.config.ts`, `src/content/schemas.ts`, and `src/content/taxonomy.ts`; `pnpm check-content` enforces cross-record evidence and publication rules. Templates remain draft examples. Field names below match the templates.

## Entities and relations

| Entity | File | Owns | References |
| --- | --- | --- | --- |
| Competition | `src/content/competitions/competition-<slug>.md` | Problem/data/metric metadata and cross-solution synthesis | Solutions, practices, sources |
| Solution | `src/content/solutions/solution-<id>.yaml` | One team's documented system, scores, validation, resources, and claims | One competition, sources, reproductions |
| Practice | `src/content/practices/practice-<slug>.md` | A conditional recommendation and procedure | Exact solution/competition claims, sources |
| Source | `src/content/sources/source-<id>.yaml` | URL, authorship, revision, access history, license notes | No required parent |
| Reproduction | `src/content/reproductions/reproduction-<id>.yaml` | Scope, pinned inputs/code, environment, execution, artifacts, comparison | Solution and claim IDs |

Embed claims in the competition, solution, or practice that owns them. A claim reference is `<owner-id>#<claim-id>`; claim IDs are unique within their owner. Practice-to-competition backlinks are generated through evidence claims. Competition solution lists must agree with each solution's `competition_id`.

There is no standalone claims collection: the shared claim schema is embedded in its owning record so evidence does not acquire a second source of truth. The Astro content entry ID is derived from the filename; use the same stable prefixed value in the record's `id` field. Cross-collection references in frontmatter point to those entry IDs. `pnpm check-content` enforces filename/record-ID agreement, collection references, and embedded claim references.

Use globally unique lowercase kebab-case IDs with prefixes (`competition-`, `solution-`, `practice-`, `source-`, `reproduction-`). Slugs determine public competition/practice URLs; IDs remain stable if titles change. Store schema version `1` in every record. Dates are quoted ISO `YYYY-MM-DD`; unknown scalar values are YAML `null`, never zero or an invented estimate. Empty arrays mean no recorded entries, not evidence that nothing happened. Claim `conditions` and `limitations` are explicit prose strings; use an empty string only when there is genuinely nothing to record.

Common published content fields: `schema_version`, `id`, `status`, `title`, `summary`, `reviewed_by`, and `reviewed_at`. These record evidence/content review; this project uses qwen4-35b-a3b high-effort subagent review on the exact pull-request head. Publication requires valid evidence review, complete required fields and references, and published status. There is no separate human-approval receipt. Sources and reproductions use their own status fields described below. Receipts recorded before this amendment keep their historical deviation strings (`policy-named Claude Sonnet unavailable`) as history and are not rewritten. A `reviewed_by` receipt must match the current grammar `review-<name> subagent <route> (policy-named <model> unavailable)` or an allow-listed historical route (`Claude Sonnet high-effort`, `GPT-6 Luna Max`), or the post-policy bare form `review-<name> subagent qwen4-35b-a3b` (no deviation parenthetical, since the policy itself names that route); `pnpm check-content` enforces the grammar on records, editorial overlay rows, and catalog rows and names any malformed receipt.

The common editorial `status` applies to competition, solution, and practice records. A source instead records access with `access_status` and whether its content was reviewed with `content_reviewed`; neither field means the source or claims are editorially published. A claim's `kind` labels its evidence basis. A reproduction's `status` tracks execution (`planned | running | completed | failed | blocked`), not page review.

## Competition

Required fields: common content fields, `slug`, `kaggle_slug`, `competition_url`, `end_date` (nullable until verified), `coverage`, `modalities`, `tasks`, `dataset_characteristics`, `metrics`, `solution_ids`, `practice_ids`, `source_ids`, `claims`, `kaggle_bible_completeness_level`, `kaggle_bible_completeness_label`, `editorial_status`.

`coverage` is `partial | reviewed`. A published partial guide is permitted after launch and displays its gaps prominently; initial MVP selection requires two reviewed solutions per guide. Catalog discovery candidates remain in the research queue, outside public content collections.

`kaggle_bible_completeness_level` is `1 | 2 | 3` and follows [the completeness contract](coverage-levels.md): Catalog, Evidence map, or Full guide. `kaggle_bible_completeness_label` is the corresponding machine-readable ID: `catalog | evidence-map | full-guide`. The schema has no default completeness value: authors must set the earned level explicitly. `editorial_status` is `unstarted | queued | in-progress | blocked | in-review | published`. Completeness is cumulative evidence depth, not a quality score or rank. Inventory rows use the same concept in CSV columns named `completeness_level` and `completeness_label`.

Each metric has `id`, `name`, `direction` (`minimize | maximize`), `aggregation`, and `source_id`. Explain weighting and special evaluation behavior in prose. Multiple metrics are permitted; identify the official ranking metric in prose. Metric scores are only comparable within a compatible competition/evaluation setting.

## Solution

Required fields: common content fields, `competition_id`, `team`, `authors`, `source_ids`, `rank`, `scores`, `validation`, `techniques`, `resources`, `reproducibility`, `claims`, `unsuccessful_attempts`, `transfer_limits`.

- `rank`: nullable `value`, `basis` (`unknown | author-report | official-final | official-final-private`), and `source_id`. Do not promote an author's claimed rank to independently verified rank. Use `official-final` when the competition has no public/private split — for example, simulation competitions whose rules state there is no Private Leaderboard — and `official-final-private` only where a private split exists.
- `scores[]`: `metric_id`, numeric `value`, `split` (`local-cv | public-lb | private-lb | final-leaderboard`), `configuration`, nullable `fold_summary`, and `claim_id`. A score needs a source-backed or reproduction-backed claim. Never present a public score as final private performance; use `final-leaderboard` for scores from a single aggregate leaderboard with no split.
- `validation`: nullable `strategy`, `details`, `source_ids`. Missing split details are unknown, even when training code exists.
- `resources[]`: separate configurations, each with `id`, `scope` (`training | inference | full-pipeline`), `hardware_class` (`cpu-only | single-gpu | multi-gpu | tpu | unknown`), nullable `accelerator_model`, `accelerator_count`, `vram_gb_per_device`, `ram_gb`, `wall_hours`, `accelerator_hours`, `basis` (`source-reported | reproduced | unknown`), and `claim_id`. Unknown basis permits a null claim. Known basis requires supporting evidence.
- `reproducibility`: `code_url`, `code_revision`, `status` (`not-assessed | code-available | attempted | partial | reproduced | blocked`), `reproduction_ids`, and `notes`. A repository link alone never implies successful reproduction.
- `unsuccessful_attempts[]`: `description`, `claim_id`, and `conditions`; do not infer failure from absence in the final model.

Resource classes describe recorded runs, not universal feasibility or dollar cost. Do not infer memory, total experiments, or runtime from accelerator count. If a source reports runtime without saying how many models it covers, retain that limitation. Keep editorial budget adaptations in labeled prose until measured.

## Claim and evidence

Every claim record contains:

- `id`, `statement`, `kind` (`source-reported | reproduced | editorial-inference`).
- `evidence[]`, each with `source_id`, precise `locator` (heading, comment, table, or pinned file/lines), and an original `support_summary`.
- `supports_claim_refs[]` for the prior claims an inference draws on.
- `reproduction_ids[]`, `conditions`, and `limitations`.

`source-reported` requires at least one direct inspected source. `reproduced` requires a completed reproduction record and artifacts supporting this exact statement, not just another claim about the solution. `editorial-inference` requires evidence or referenced claims plus an explanation of reasoning and limits. Reproducing a single model does not reproduce an ensemble, final rank, or all claims on a page.

Use body markers such as `[claim:gain-01]` immediately after substantive claims. The Sätteri Markdown plugin turns them into links to the guide's evidence cards, and `pnpm check-content` rejects markers without a matching local claim. Cross-record evidence links live in frontmatter as canonical references. Keep source-based facts such as data counts in claims too; a bibliography alone is insufficient.

Public competition guide routes are generated only for reviewed Level 2 evidence maps and Level 3 guides. Level 1 records stay in the catalog and do not receive a guide page.

Numeric gains must state metric, split, baseline, changed configuration, and whether it was an isolated comparison. Report absolute versus relative changes correctly. Contradictory sources remain separate claims with a visible note until resolved. Do not average incompatible results or let a generic confidence score hide disagreements.

## Practice

Required fields: common content fields, `slug`, `topic`, `evidence_scope`, `modalities`, `tasks`, `dataset_characteristics`, `techniques`, `evidence_claim_refs`, `source_ids`, `claims`.

`evidence_scope` is `single-case | recurring | foundational`. `recurring` requires evidence from at least two independent competitions; reviewers still assess the strength and applicability. `foundational` can cite primary technical references, with competition examples illustrating the application. Repeated write-ups by the same team about the same experiment are not independent evidence.

`pnpm check-content` reconciles the declared scope with the evidence (issue #147): a claim reference counts toward a competition when its owner is that competition or a solution of it, and only published competitions count. A practice whose `evidence_claim_refs` span at least two distinct published competitions must therefore declare `evidence_scope: recurring`, or carry a `single_case_rationale` of at least 40 characters that names every spanning competition by record ID or slug, recording why the evidence is not recurring. Conversely, a practice labeled `recurring` whose references span fewer than two published competitions fails. `single_case_rationale` is meaningful only for `single-case` practices; `foundational` practices are exempt from the reconciliation because competition examples illustrate rather than ground the recommendation.

Required body sections: decision, use when, avoid/adapt when, procedure, diagnostics, evidence and disagreements, cost, and next experiment. Link any measured performance claim to its underlying experiment; a general practice does not inherit all score gains of systems that used it.

## Source and reproduction records

Sources contain `schema_version`, `id`, `title`, `url`, `kind` (`official-competition | author-writeup | code | paper | documentation | discovery-index`), `authors`, nullable `published_at`, `accessed_at`, `revision`, `locator_notes`, `access_status` (`accessible | login-required | unavailable | unchecked`), optional nullable `access_note`, `content_reviewed`, `license`, and `notes`. `access_note` records a dated access gate (bot block, CAPTCHA, Cloudflare challenge, dead page) and the fallback or mirror used for it; it is present only on gated or dead sources and never replaces `locator_notes` or `access_status`. A source reachable through a rendering proxy while direct fetch is gated stays `accessible` with a dual-path note (issue #168 convention); `pnpm check-content` warns (never errors) when a note records a gate without a fallback or mirror.

A search result or index is a discovery lead. It is not sufficient evidence for a detailed solution claim. `content_reviewed: true` means the relevant content was inspected; it does not itself mean an independent reproduction occurred. Sources behind login remain explicitly access-limited and are not treated as inspected evidence unless their relevant contents are available for review.

Reproductions contain `schema_version`, `id`, `solution_id`, `claim_ids`, `status` (`planned | running | completed | failed | blocked`), `scope`, `code`, `data`, `environment`, `command`, `expected`, `observed`, `artifacts`, `executed_by`, `executed_at`, `limitations`. Completed runs require a pinned revision plus either a source URL or a durable local snapshot reference also listed in `artifacts`, data identification, environment details, executable command, metric/split, expected result and tolerance chosen before comparison, actual result, and durable run artifacts. An execution can complete without matching the expected result; only supported claims receive the reproduced label.

## Controlled vocabulary

Initial values and their labels, aliases, and definitions live in `src/content/taxonomy.ts`. Extend this registry in the same PR as any new controlled value:

| Field | Initial values |
| --- | --- |
| modalities | `tabular`, `text`, `image`, `audio`, `video`, `multimodal`, `simulation` |
| tasks | `binary-classification`, `multiclass-classification`, `multilabel-classification`, `regression`, `forecasting`, `ranking`, `segmentation`, `detection`, `retrieval`, `question-answering`, `sequential-decision-making` |
| dataset_characteristics | `temporal`, `grouped-entities`, `hierarchical`, `imbalanced`, `high-cardinality`, `sparse`, `distribution-shift`, `small-labeled-set`, `external-data` |
| validation.strategy | `random-kfold`, `stratified-kfold`, `group-kfold`, `temporal-holdout`, `rolling-origin`, `custom`, null |
| topic | `validation`, `leakage`, `feature-engineering`, `modeling`, `ensembling`, `experiment-tracking`, `compute-efficiency`, `submissions` |
| technique | `convolutional-network`, `dense-neural-network`, `recurrent-network`, `training-augmentation`, `tf-idf`, `linear-classifier`, `transformer`, `regularized-linear-regression`, `pca`, `support-vector-machine`, `adaptive-boosting`, `logistic-regression`, `random-forest`, `out-of-fold`, `gradient-boosting`, `target-encoding`, `test-time-augmentation`, `groupby-aggregation`, `rank-averaging`, `stacking`, `blending`, `hierarchical-reconciliation`, `stratified-cross-validation`, `knowledge-distillation`, `parameter-efficient-fine-tuning`, `pseudo-labeling`, `probability-calibration`, `prediction-clipping`, `reinforcement-learning`, `imitation-learning`, `weight-quantization`, `post-processing`, `threshold-tuning`, `metric-learning`, `embedding-retrieval`, `retrieve-and-rerank`, `synthetic-data`, `feature-selection`, `tabular-neural-network`, `object-detection`, `semantic-segmentation`, `sound-event-detection`, `portfolio-construction`, `data-deduplication` |

Forecasting is a task; temporal is a data characteristic. Allow arrays so a competition can be both tabular and text, or temporal and grouped. Metric IDs are scoped to their competition. Technique IDs use the registry above. Each taxonomy entry has an ID, display name, aliases, and definition. Define terms before using subjective tags such as "small"; avoid guessed dataset-size or difficulty categories.

## Validation commands and guarantees

- `pnpm test:content` exercises the publication policy, including a complete Level 2 fixture, draft/in-review exclusion, and the toolchain pin-consistency gate (`.node-version` vs the CI node pin, the engines floor vs the CI pin, `packageManager` vs the CI pnpm pin, and the README requirement line vs the engines floors).
- `pnpm check-content` rejects duplicate IDs, filename/ID mismatches, broken collection and claim references, unsupported claim-evidence shapes, unreviewed sources in published records, incomplete Level 2/3 review states, publication dependencies on drafts, malformed review receipts, and overlay rows with malformed quoting or oversized notes.
- `pnpm check` runs Astro's schema and TypeScript checks for required fields, controlled values, dates, URLs, and resource bounds.
- `pnpm build` verifies the static site compiles. After the build, `CHECK_BUILT_CONTENT=1 pnpm check-content` checks that draft/in-review record IDs and guide routes are absent from public output, that catalog guide links resolve only to publishable guides, that catalog rows carry well-formed review receipts, and that same-page anchors and cross-route internal links — including fragments such as `/path/#lesson-titanic` — resolve to built pages and ids on the target page.

The pull-request workflow installs the exact checked-in pnpm version, uses Node 22.20.0 (above the repository's 22.18.0 engines minimum), installs with a frozen lockfile, and runs these checks without Kaggle credentials, network scraping, or paid services. Automated checks establish structural consistency; the qwen4-35b-a3b high-effort subagent checks whether claims, rankings, metric interpretation, applicability, contradictions, and source attribution are supported on the exact PR head. No participant study, outside reviewer, paid service, or hosted deployment is required. External link checks remain separate future work; a 403 or rate limit is not a reason to delete historical evidence or block every unrelated PR.

## Learning project readiness (incremental version-1 extension)

`exercises` remains separate from competition completeness, editorial publication, solution reproduction and learner evidence. `project` is an optional extension for existing version-1 records; the five existing exercises are explicitly backfilled as **runnable generated teaching fixtures**. Their scripts, measured fixture receipts and evidence labels remain unchanged. Three projects are currently actual-data verified under this contract, each for one recorded run: Titanic group rules ([setup and run record](titanic-actual-data-setup.md)), House Prices neighborhood smoothing ([setup and run record](house-actual-data-setup.md)) and bounded M5 forecasting ([setup and run record](m5-actual-data-setup.md)). The Disaster Tweets package remains blocked ([setup and blocker](nlp-actual-data-setup.md)).

A project declares `outcome`, nonempty `prerequisites`, `access` (`instructions`, HTTP `provenance_url`, `authorization`, `redistribution: public-input | private-input`), a pinned `package`, `baseline`, `controlled_change`, nonempty `diagnostics`, `troubleshooting` symptom/recovery pairs, and `next_lesson` (`title`, site-local `url`, `experiment`). The existing exercise fields own fixed `split_definition`, `seed`, `expected_splits`, metric/direction, command and execution environment. Baseline and change run on the same frozen splits; a worse measured result still completes an experiment.

`project.readiness` is independent of `status` and `data_scope`:

- `planned`: contract is recorded, executable availability is not established. No execution claim or download is shown.
- `runnable`: notebook, shared script and environment files exist and match their SHA-256 pins. A receipt is optional for a newly runnable generated-fixture project; a recorded fixture run remains a fixture. A nonfixture runnable scope must provide a safe receipt and matching fingerprint-only public manifest before publication.
- `actual-data-verified`: all runnable requirements plus the successful actual-data receipt below. Fixtures cannot earn this state.
- `blocked`: `blocker.reason`, `blocker.owner` (named or explicitly unassigned), and `blocker.next_action` explain recovery. No readiness claim follows from partial artifacts.

`readiness_history` is an ordered sequence of state snapshots, ending in current readiness, with no invented dates or prior events. A migration can start at `runnable` when an existing execution demonstrates it. It cannot start verified. Planned moves to runnable or blocked; runnable moves to verified or blocked; blocked recovers to planned or runnable before verification; verified moves back to runnable or blocked when evidence becomes stale. Repeated snapshots are allowed. Checks validate the declared transitions and current evidence; history alone never establishes verification. On executable/package changes, demote readiness and rerun before claiming verified again.

Nonfixture planned/blocked records, including drafts, must omit `data_path` and `receipt_path`: these states have no accepted execution artifacts. Any declared input/receipt references are nevertheless loaded and checked, in drafts and legacy records as well, so a fixture label cannot hide actual-data evidence or bypass scope/privacy checks. They may describe a future private input and pinned runner package without publishing an input artifact or receipt. Planned/blocked records may omit the package until its artifacts exist. Runnable/verified records require it. The package contains `notebook_path`, `environment_path` and `script_sha256`, `notebook_sha256`, `environment_sha256`. Assets must be local `/exercises/` files. The notebook has exactly one executable wrapper cell: `import runpy, sys`, optional literal `sys.argv = [...]`, then `runpy.run_path("shared-script.py", run_name="__main__")`. The notebook frontend is optional; all computation lives in the downloadable script. The environment file records the exact Python/dependency/platform pins; the existing fixture scripts use Python standard library only. Notebook wrapper execution is not a new measured competition run.

An actual-data receipt retains all existing receipt requirements: identity, data/script hash, valid execution date, Python/platform/dependencies, seed/split, expected split counts, finite per-method metric values and aggregates, measured runtime and memory scope, and explicit limits. It additionally requires `execution_status: succeeded`, `evidence_type: actual-data`, matching `provenance_url`, an explicit `authorization` statement, `code_fingerprints` with all three package hashes, `configuration` matching the project's `baseline` and `controlled_change`, and `diagnostics[]` covering every declared diagnostic question with a local artifact `path` and SHA-256. Each diagnostic artifact is JSON with only nonempty `summary` text and nonempty string arrays `observations` and `limitations`. Diagnostic outputs are durable public summaries, never restricted rows, labels, predictions tied to identifiable records, credentials or private paths.

For actual data, `data_path` points to a public **fingerprint-only manifest**, not the dataset: `{ "kind": "fingerprint-only", "files": [{ "name": "train.csv", "sha256": "<64 hex>", "bytes": 123 }] }`. Use safe basenames and positive file sizes. The receipt's `input_manifest` is exactly the same manifest; `data_sha256` fingerprints its serialized artifact bytes, while each file's hash fingerprints the authorized private input. Keep datasets outside the repository and public build, including when a runner emits private intermediate artifacts. Record source/license and authorization limits; source accessibility does not grant redistribution. No automated data download or submission is implied by this contract.

This privacy boundary applies before runnable-state checks can return: every actual-data receipt or runnable nonfixture scope requires the fingerprint-only artifact and canonical equality with the receipt's manifest, with matching evidence/scope labels. Referenced diagnostic artifacts must retain their closed summary/observations/limitations shape even while the project is only runnable. A matching raw-file hash does not make a row-bearing artifact safe to publish. Generated-fixture legacy records and planned/blocked candidates without execution artifacts remain valid.

`pnpm check-content` validates project transitions, references, pinned wrappers and receipt artifacts using the same policy as the build's `learningLibrary()`. `CHECK_BUILT_CONTENT=1 pnpm check-content` also checks distributed package/diagnostic files. Missing or stale evidence fails publication/build checks; draft records do not enter public routes. No passing software check establishes historical reproduction or reader comprehension.

The legacy fixture scripts' optional `--csv` mode emits a local normalized-row `*-data.json` and labels it `reader-provided-data`. Keep that raw artifact private. Actual-data ports must construct the fingerprint-only public manifest and safe diagnostic summaries, set the declared evidence scope honestly, and bind the successful receipt to those artifacts; relabeling an old fixture receipt is insufficient. Hash validation proves artifact consistency, not that a self-declared input originated from the claimed dataset or that access was authorized. Source/provenance inspection and exact-head review must establish those claims before publication.

Actual-data receipts use a closed field contract: the existing identity/environment/split/metric/resource fields plus `execution_status`, `evidence_type`, `input_manifest`, `provenance_url`, `authorization`, `code_fingerprints`, `configuration` and `diagnostics`. `hardware_scope` is optional text. Unknown fields are rejected, including raw-row extras at the receipt root or inside diagnostic references, manifests/files, configurations, code fingerprints or split results. Limitations contain only text; split metrics and aggregates contain exactly the two named finite baseline/change method values. Diagnostic references contain only `question`, `path` (local JSON) and `sha256`; their artifacts retain the closed summary/observations/limitations shape. These checks also apply to any published runnable project's actual-data receipt; legacy fixture receipts remain valid.

A shared computation helper may be pinned with the optional package pair `helper_path` and `helper_sha256`. Both fields must be declared together, the local Python helper must exist and match its hash, and an actual-data receipt must then include the matching `code_fingerprints.helper_sha256`. That fingerprint is rejected when no helper is declared. Other code-fingerprint fields remain exactly `script_sha256`, `notebook_sha256` and `environment_sha256`; arbitrary nested objects or extra fields are not permitted. The runner must use the declared helper, and review must inspect that relationship. Alternatively, a runner can enforce its helper hash itself and record that pin in the already-pinned environment file.
