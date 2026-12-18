# Disaster Tweets private-input package (blocked candidate)

Authorized competition files have been obtained, but no actual-data result exists: the package rejected them (see [Recorded attempt](#recorded-attempt-2026-10-26-blocked-by-duplicate-policy)). Generated-fixture tests establish the self-contained software package acceptance for [#71](https://github.com/natgurlain/kaggle-bible/issues/71), without establishing actual-data execution or actual-data verified readiness. Authorized private inputs are required only if a reader chooses an optional actual-data run; they are not a software acceptance prerequisite. The published word-pair fixture remains separate and unchanged. Keep the candidate draft and blocked until a duplicate-aware input policy, access and successful safe execution evidence have been reviewed.

## Recorded attempt (2026-10-26): blocked by duplicate policy

The repository owner's Kaggle account accepted the competition rules on 2026-10-26 and downloaded the official, unmodified `train.csv` and `test.csv` through the Kaggle API. The pinned package (Python 3.12.13, standard library only, Darwin arm64) refused the official training file before scoring any fold:

> Non-empty unique token-normalized texts required; no silent deduplication. Review a separate duplicate-aware input policy.

The cause is that Kaggle's `train.csv` contains texts that become identical after the tokenizer's normalization (lowercase ASCII letters/digits only). This is the designed behaviour described in [Declare duplicate handling before scoring](#declare-duplicate-handling-before-scoring), not a defect, and the runner is intentionally unchanged. No receipt, diagnostic or safe-review candidate was produced, and nothing from the attempt is published.

**Next step:** design and review a documented duplicate-aware input policy before any rerun. It must define input identity, whether colliding texts are grouped into one fold or selected, and how collisions with conflicting labels are handled, without silently deleting examples. Implement it as a new pinned package version, then run script and notebook on the authorized files and compare them exactly before readiness can change.

## Authorized private setup

For an optional actual-data run, the reader must inspect the current official [data page](https://www.kaggle.com/competitions/nlp-getting-started/data) and [rules](https://www.kaggle.com/competitions/nlp-getting-started/rules), obtain authorized files and use private paths. This package does not acquire files, accept terms, contact a service or upload a submission. A fingerprint proves consistency, not origin or permission.

Copy four pinned files together outside Git, `public` and `dist`: `nlp-actual-data.py`, `nlp-actual-data.ipynb`, `nlp-actual-data-environment.txt`, and unchanged `nlp-word-pairs.py`. Use Python 3.12.13 and its standard library. Metadata pins all four hashes; the runner verifies and compiles the helper's exact bytes without cached bytecode. Do not use the legacy helper's `--csv` main for public evidence: it writes normalized raw input. The notebook delegates to the same runner, with no saved text outputs.

Training CSV needs canonical unique non-negative-integer `id`, non-empty tokenizable `text`, and binary `target` 0/1. Optional test CSV needs unique `id` and `text`, excludes `target`, and has no training IDs or exact token-normalized texts. Extra input columns such as keyword/location are ignored. The original tokenizer keeps lowercase ASCII letters/digits; punctuation, non-ASCII tokens and context may be lost. Encoding is UTF-8 with optional BOM. Inputs and all outputs, including paths resolved through symlinks, must remain outside Git and web roots. Use a fresh attempt directory and retain previous failures or unfavorable results.

Replace these example paths with authorized private locations:

```sh
export NLP_TRAIN_CSV=/private/learner-data/tweets/train.csv
export NLP_TEST_CSV=/private/learner-data/tweets/test.csv
export NLP_OUTPUT_DIR=/private/learner-runs/nlp-attempt-1
export NLP_DATA_KIND=competition-data
python3 nlp-actual-data.py --acknowledge-authorized-data
```

Omit `NLP_TEST_CSV` if unavailable. CLI alternatives are `--train-csv`, `--test-csv`, `--output-dir`, `--data-kind`. Declaring `competition-data` does not authenticate provenance or authorize access. Generated software tests must declare `generated-test-data`, which cannot satisfy actual-data acceptance. Launch the notebook from the same private package folder and environment, with a different attempt directory. Compare fold/aggregate metrics and all fingerprints exactly; resource observations may differ between executions.

## Official file-description receipt

On 2026-10-02, a direct web open of the official data route returned a title with no readable body. Search retrieval exposed indexed text from the official [Disaster Tweets data page](https://www.kaggle.com/competitions/nlp-getting-started/data), reported as crawled four days earlier. `What files do I need?` names `train.csv`, `test.csv` and `sample_submission.csv`; `Columns` identifies `id`, `text`, optional/blank `location` and `keyword`, and training-only binary `target` (one for a real disaster, zero otherwise). `Metadata > License` says data is subject to competition rules. This supports the package's intended file roles, not current access permission, rules inspection, duplicate absence or a successful run. Its stricter token-normalized duplicate policy remains an experiment constraint requiring private input inspection.

## Declare duplicate handling before scoring

The fixed primary comparison rejects exact **token-normalized duplicates** within either input and exact normalized train/test overlap. It does not silently drop, relabel or group rows. Blank/token-empty texts and fewer than five training examples of either class also reject the attempt. If authorized files contain duplicates, preserve the originals and the failure; a separate, reviewed selection/grouping policy must define its input identity and scope before any claimed score. Do not delete examples merely to make the runner pass.

Near-duplicate and template leakage remains unresolved. A declared warning heuristic masks numeric tokens and counts how many held-out rows share that template with training. It preserves all rows and the original stratified folds; it is neither a general semantic similarity detector nor a grouped split. Event, user and temporal overlap are not controlled. An optional duplicate-aware sensitivity analysis must be a separate experiment, retaining this primary comparison and its limitations.

## Same-fold text comparison and diagnostics

The shared helper fixes seed 17, five target-stratified folds, unigram Naive Bayes versus adjacent word pairs, add-one feature smoothing and an unchanged prediction rule (positive only when its log score is strictly larger; ties predict zero). Fit vocabulary, class counts, document priors and feature totals using each training fold only. Held-out features absent from its fitted vocabulary are ignored. Every training row validates once per method; neither held-out labels nor test data enter fitting.

The declared metric is positive-class F1: `2 TP / (2 TP + FP + FN)`, with zero when that denominator is zero. The receipt aggregate is unweighted mean fold F1, distinct from pooled OOF F1 and hidden competition test F1. Both configurations and worse fold results remain recorded. Public confusion counts help identify false positives and negatives; they do not explain individual text errors or prove real-world transfer.

Each input is read into one byte snapshot. Its hash, byte count and parsed rows derive from those same bytes. Detected changes after evaluation reject the attempt; manifests remain bound to the parsed snapshot if files change immediately after the final check.

- `local-errors.csv` stays private. It records each wrong method prediction with id, fold, target, prediction, error type and raw text. A row may appear once for each method if both are wrong. An empty file body is valid when no errors occur. Inspect a bounded few false positives/negatives locally, then report only aggregate interpretation and limitations; do not post excerpts, source text, IDs or location fields.
- Optional `submission.csv` stays private, with exactly `id,target`, every test ID once in input order and binary predictions. The runner validates it locally; `--validate-submission` plus the declared private test file can check another candidate. It never uploads.
- `safe-review/` contains four JSON candidates: fingerprint-only manifest, execution receipt and two aggregate diagnostics. They contain fold differences/membership hashes/template-overlap counts and aggregate OOF confusion/pooled F1, with no raw text, IDs, token examples, template strings or private filenames/paths. Pooled F1 is labeled diagnostic; it does not replace mean fold F1.

The candidates require independent privacy, source/access and exact-head review before publication or readiness promotion. Traced Python allocations are not process RSS, and elapsed time covers only this local run/output preparation. No actual learner compute budget, historical solution reproduction or comprehension result is established here.

## Recovery

| Failure | Recovery |
| --- | --- |
| Missing authorized data/access evidence | Keep the optional actual-data run blocked until private paths and reviewed provenance are available. |
| Git/web-root path or existing output folder | Move to private folders and select a fresh attempt; preserve prior artifacts. |
| Helper fingerprint mismatch | Restore the exact pinned helper/environment; never bypass validation. |
| Duplicate/token-empty text | Keep originals and the failure. Define a separate reviewed input/grouping policy without silent deletion. |
| Header, ID, label or class-count error | Inspect the private original; document any necessary source correction rather than silently changing labels or dropping rows. |
| Input changes | Freeze the files and rerun into a new private folder. |
| Submission identity/shape/value mismatch | Validate against the declared test CSV locally; correct without uploading. |

Next experiment: freeze a duplicate-aware grouped split before fitting and compare these same methods as a separate sensitivity analysis. Its result requires separate authorized data and execution evidence.

## Duplicate-aware v2 policy

To resolve the collision blocker without modifying or silently deleting rows in the pinned v1 package (`nlp-actual-data.py`), a standalone standard-library runner is provided at `/exercises/nlp-actual-data-v2.py` (Python 3.12+, zero external dependencies). The v1 package and `exercise-nlp-actual-data.json` remain `draft` and `blocked` until an authorized v2 run is executed and independently reviewed.

### Supported `--duplicate-policy` options

- **`group` (default):** keeps every row and assigns normalized-text groups (lowercase ASCII alphanumeric tokens) deterministically to the same fold (`GroupKFold`-style largest-group-first assignment balancing dominant class and fold size). Identical normalized texts never cross train/validation boundaries.
- **`dedup-drop-conflicts`:** drops every row belonging to a normalized-text group with conflicting labels, collapses consistent duplicate groups to one deterministic representative row (first occurrence in file order), records exact `rows_dropped` and `rows_deduped` counts, and then runs deterministic target-stratified splitting.

Both policies compare the same inside-fold `unigrams` Naive Bayes baseline against `unigrams-and-pairs` (adjacent bigrams) with identical add-one smoothing and strict `>` decision threshold.

### Exact CLI commands

Run against your private, authorized Kaggle `train.csv` (kept outside Git, `public/`, and `dist/`):

```sh
# 1. Audit duplicates and verify zero normalized-text overlap without fitting models
python3 public/exercises/nlp-actual-data-v2.py \
  --input-csv /private/learner-data/tweets/train.csv \
  --duplicate-policy group \
  --verify-only

# 2. Evaluate with grouped folds (default policy)
python3 public/exercises/nlp-actual-data-v2.py \
  --input-csv /private/learner-data/tweets/train.csv \
  --output-json /private/learner-runs/nlp-v2-group.json \
  --duplicate-policy group \
  --seed 17 \
  --acknowledge-authorized-data

# 3. Evaluate with conflict dropping + consistent deduplication
python3 public/exercises/nlp-actual-data-v2.py \
  --input-csv /private/learner-data/tweets/train.csv \
  --output-json /private/learner-runs/nlp-v2-dedup.json \
  --duplicate-policy dedup-drop-conflicts \
  --seed 17 \
  --acknowledge-authorized-data
```

### Emitted sanitized diagnostics

The emitted JSON contains aggregate diagnostics only — **zero raw tweet text, zero tweet IDs, zero token vocabularies, and zero input/output file paths**:

- Fingerprints & metadata: `script_sha256`, `input_sha256`, `duplicate_policy`, `seed`, `n_folds`, `python_version`, `platform`, `authorized_input_acknowledged`.
- Duplicate & row accounting: `raw_row_count`, `unique_normalized_text_count`, `collision_group_count`, `conflicting_label_group_count`, `rows_dropped`, `rows_deduped`, `evaluated_row_count`.
- Validation integrity: `zero_train_val_text_overlap` (asserted `true`), `fold_sizes` (train/val sizes and positive counts), and evaluate-mode-only per-fold integer-only `split_sha256` (omitted in `--verify-only`).
- Metrics: per-fold `tp`, `fp`, `fn`, `tn`, `precision`, `recall`, `f1`, and `f1_delta`; fold `mean` and sample `std` across folds per method; `pooled_oof_diagnostic`.
- Resources & limits: `runtime_seconds`, `memory_scope` (`process-peak-rss` or `traced-python-allocations`), `peak_memory_bytes`, and `limitations`.

Note: unlike v1 (which restricts `id` to canonical non-negative decimal integers), v2 accepts any unique non-empty `id` string for validation while never emitting IDs in diagnostic JSON. Both `--input-csv` and `--output-json` enforce v1's symlink-resolved private-path guard (outside `.git`, `public`, and `dist`) and v2 refuses to overwrite an existing `--output-json`.

### Unblocking `exercise-nlp-actual-data.json`

To promote `exercise-nlp-actual-data.json` from `draft`/`blocked` in a future PR, the maintainer should:

1. Run both `--duplicate-policy group` and `--duplicate-policy dedup-drop-conflicts` on the authorized private `train.csv`.
2. Inspect the two sanitized JSON reports locally and verify zero train/val overlap, row accounting, and absence of any private strings.
3. Submit a separate reviewed PR pinning the v2 script SHA-256, attaching the sanitized diagnostic artifact(s), updating the exercise record and review receipts, and flipping readiness only after independent exact-head `APPROVE`.
